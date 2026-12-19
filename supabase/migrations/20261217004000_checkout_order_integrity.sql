
-- ============================================================
-- BHF COLLECTION
-- MIGRATION 5: CHECKOUT & ORDER INTEGRITY
-- ============================================================

-- 1. Checkout idempotency records

CREATE TABLE public.checkout_requests (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id uuid NOT NULL
        REFERENCES auth.users(id) ON DELETE RESTRICT,
    idempotency_key text NOT NULL,
    request_hash text NOT NULL,
    order_id uuid NOT NULL
        REFERENCES public.orders(id) ON DELETE RESTRICT,
    created_at timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT checkout_requests_key_length
        CHECK (char_length(idempotency_key) BETWEEN 8 AND 128),

    CONSTRAINT checkout_requests_hash_length
        CHECK (char_length(request_hash) = 32),

    CONSTRAINT checkout_requests_customer_key_unique
        UNIQUE (customer_id, idempotency_key),

    CONSTRAINT checkout_requests_order_unique
        UNIQUE (order_id)
);

ALTER TABLE public.checkout_requests ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.checkout_requests
FROM PUBLIC, anon, authenticated, service_role;


-- 2. Secure checkout function

CREATE OR REPLACE FUNCTION public.create_checkout_order(
    p_idempotency_key text,
    p_currency_code text,
    p_sales_channel text,
    p_items jsonb,
    p_shipping_address jsonb,
    p_billing_address jsonb DEFAULT NULL,
    p_customer_phone text DEFAULT NULL,
    p_customer_notes text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
    v_customer_id uuid;
    v_customer_email text;

    v_existing_order_id uuid;
    v_existing_order_number text;
    v_existing_status text;
    v_existing_total numeric;
    v_existing_hash text;

    v_request_hash text;

    v_line jsonb;
    v_product_id uuid;
    v_variant_id uuid;
    v_quantity integer;

    v_product_name text;
    v_variant_name text;
    v_sku text;

    v_unit_price numeric;
    v_minimum_quantity integer;
    v_line_total numeric;

    v_subtotal numeric := 0;

    v_order_id uuid;
    v_order_number text;
    v_order_item_id uuid;

    v_quantity_on_hand integer;
    v_quantity_reserved integer;
    v_available integer;
BEGIN
    -- A. Authentication

    v_customer_id := auth.uid();

    IF v_customer_id IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    SELECT u.email
    INTO v_customer_email
    FROM auth.users AS u
    WHERE u.id = v_customer_id;

    IF v_customer_email IS NULL THEN
        RAISE EXCEPTION 'A valid customer email is required';
    END IF;


    -- B. Validate request

    IF p_idempotency_key IS NULL
       OR char_length(p_idempotency_key) NOT BETWEEN 8 AND 128 THEN
        RAISE EXCEPTION 'Invalid checkout idempotency key';
    END IF;

    IF p_currency_code IS NULL
       OR p_sales_channel IS NULL
       OR p_sales_channel NOT IN ('retail', 'wholesale') THEN
        RAISE EXCEPTION 'Invalid currency or sales channel';
    END IF;

    IF p_items IS NULL
       OR jsonb_typeof(p_items) <> 'array'
       OR jsonb_array_length(p_items) NOT BETWEEN 1 AND 50 THEN
        RAISE EXCEPTION 'Invalid checkout items';
    END IF;

    IF p_shipping_address IS NULL
       OR jsonb_typeof(p_shipping_address) <> 'object' THEN
        RAISE EXCEPTION 'A valid shipping address is required';
    END IF;

    IF p_billing_address IS NOT NULL
       AND jsonb_typeof(p_billing_address) <> 'object' THEN
        RAISE EXCEPTION 'Invalid billing address';
    END IF;

    IF p_sales_channel = 'wholesale'
       AND NOT public.is_approved_wholesale_customer() THEN
        RAISE EXCEPTION 'An approved wholesale account is required';
    END IF;


    -- C. Validate item structures and reject duplicates

    IF EXISTS (
        SELECT 1
        FROM jsonb_array_elements(p_items) AS item(value)
        WHERE jsonb_typeof(item.value) <> 'object'
           OR item.value ->> 'product_id' IS NULL
           OR item.value ->> 'quantity' IS NULL
    ) THEN
        RAISE EXCEPTION 'Invalid checkout item structure';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM jsonb_array_elements(p_items) AS item(value)
        GROUP BY
            item.value ->> 'product_id',
            COALESCE(item.value ->> 'variant_id', '')
        HAVING count(*) > 1
    ) THEN
        RAISE EXCEPTION 'Duplicate product or variant entries are not allowed';
    END IF;


    -- D. Calculate request fingerprint

    v_request_hash := md5(
        jsonb_build_object(
            'currency', p_currency_code,
            'channel', p_sales_channel,
            'items', p_items,
            'shipping_address', p_shipping_address,
            'billing_address', p_billing_address,
            'phone', p_customer_phone,
            'notes', p_customer_notes
        )::text
    );

    -- Serialize requests using the same customer/key.

    PERFORM pg_advisory_xact_lock(
        hashtextextended(
            v_customer_id::text || ':' || p_idempotency_key,
            0
        )
    );


    -- E. Return an existing order for a genuine retry

    SELECT
        cr.order_id,
        o.order_number,
        o.status,
        o.total_amount,
        cr.request_hash
    INTO
        v_existing_order_id,
        v_existing_order_number,
        v_existing_status,
        v_existing_total,
        v_existing_hash
    FROM public.checkout_requests AS cr
    JOIN public.orders AS o
      ON o.id = cr.order_id
    WHERE cr.customer_id = v_customer_id
      AND cr.idempotency_key = p_idempotency_key;

    IF FOUND THEN
        IF v_existing_hash IS DISTINCT FROM v_request_hash THEN
            RAISE EXCEPTION
                'This checkout key has already been used for a different request';
        END IF;

        RETURN jsonb_build_object(
            'success', true,
            'duplicate', true,
            'order_id', v_existing_order_id,
            'order_number', v_existing_order_number,
            'status', v_existing_status,
            'total_amount', v_existing_total
        );
    END IF;


    -- F. Validate products, variants and authoritative prices

    FOR v_line IN
        SELECT value
        FROM jsonb_array_elements(p_items)
    LOOP
        v_product_id := (v_line ->> 'product_id')::uuid;
        v_variant_id := NULLIF(v_line ->> 'variant_id', '')::uuid;
        v_quantity := (v_line ->> 'quantity')::integer;

        IF v_quantity IS NULL
           OR v_quantity NOT BETWEEN 1 AND 10000 THEN
            RAISE EXCEPTION 'Invalid product quantity';
        END IF;

        SELECT p.name
        INTO v_product_name
        FROM public.products AS p
        WHERE p.id = v_product_id
          AND p.status = 'active'
        FOR SHARE;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'Product is unavailable';
        END IF;

        v_variant_name := NULL;
        v_sku := NULL;

        IF v_variant_id IS NOT NULL THEN
            SELECT pv.name, pv.sku
            INTO v_variant_name, v_sku
            FROM public.product_variants AS pv
            WHERE pv.id = v_variant_id
              AND pv.product_id = v_product_id
              AND pv.is_active = true
            FOR SHARE;

            IF NOT FOUND THEN
                RAISE EXCEPTION 'Product variant is unavailable';
            END IF;
        END IF;

        SELECT pp.amount, pp.minimum_quantity
        INTO v_unit_price, v_minimum_quantity
        FROM public.product_prices AS pp
        WHERE pp.product_id = v_product_id
          AND pp.currency_code = p_currency_code
          AND pp.sales_channel = p_sales_channel
          AND (
              pp.variant_id IS NULL
              OR pp.variant_id = v_variant_id
          )
        ORDER BY
            CASE
                WHEN pp.variant_id = v_variant_id THEN 0
                ELSE 1
            END
        LIMIT 1
        FOR SHARE;

        IF NOT FOUND THEN
            RAISE EXCEPTION
                'No valid price exists for product % in the selected currency and channel',
                v_product_name;
        END IF;

        IF p_sales_channel = 'wholesale'
           AND v_quantity < v_minimum_quantity THEN
            RAISE EXCEPTION
                'Wholesale minimum quantity for % is %',
                v_product_name,
                v_minimum_quantity;
        END IF;

        v_subtotal := v_subtotal + (v_unit_price * v_quantity);
    END LOOP;


    -- G. Create the order

    v_order_number := public.generate_order_number();

    INSERT INTO public.orders (
        order_number,
        customer_id,
        customer_email,
        customer_phone,
        currency_code,
        status,
        subtotal,
        shipping_amount,
        discount_amount,
        tax_amount,
        total_amount,
        sales_channel,
        shipping_address,
        billing_address,
        customer_notes
    )
    VALUES (
        v_order_number,
        v_customer_id,
        v_customer_email,
        p_customer_phone,
        p_currency_code,
        'pending',
        v_subtotal,
        0,
        0,
        0,
        v_subtotal,
        p_sales_channel,
        p_shipping_address,
        p_billing_address,
        p_customer_notes
    )
    RETURNING id INTO v_order_id;


    -- H. Create order items and reserve stock

    FOR v_line IN
        SELECT value
        FROM jsonb_array_elements(p_items)
    LOOP
        v_product_id := (v_line ->> 'product_id')::uuid;
        v_variant_id := NULLIF(v_line ->> 'variant_id', '')::uuid;
        v_quantity := (v_line ->> 'quantity')::integer;

        SELECT p.name
        INTO v_product_name
        FROM public.products AS p
        WHERE p.id = v_product_id
          AND p.status = 'active';

        v_variant_name := NULL;
        v_sku := NULL;

        IF v_variant_id IS NOT NULL THEN
            SELECT pv.name, pv.sku
            INTO v_variant_name, v_sku
            FROM public.product_variants AS pv
            WHERE pv.id = v_variant_id
              AND pv.product_id = v_product_id
              AND pv.is_active = true;
        END IF;

        SELECT pp.amount
        INTO v_unit_price
        FROM public.product_prices AS pp
        WHERE pp.product_id = v_product_id
          AND pp.currency_code = p_currency_code
          AND pp.sales_channel = p_sales_channel
          AND (
              pp.variant_id IS NULL
              OR pp.variant_id = v_variant_id
          )
        ORDER BY
            CASE
                WHEN pp.variant_id = v_variant_id THEN 0
                ELSE 1
            END
        LIMIT 1;

        v_line_total := v_unit_price * v_quantity;

        INSERT INTO public.order_items (
            order_id,
            product_id,
            variant_id,
            product_name,
            variant_name,
            sku,
            image_url,
            quantity,
            currency_code,
            unit_price,
            line_total,
            sales_channel
        )
        VALUES (
            v_order_id,
            v_product_id,
            v_variant_id,
            v_product_name,
            v_variant_name,
            v_sku,
            NULL,
            v_quantity,
            p_currency_code,
            v_unit_price,
            v_line_total,
            p_sales_channel
        )
        RETURNING id INTO v_order_item_id;


        -- Lock inventory and calculate available stock.

        SELECT
            i.quantity_on_hand,
            i.quantity_reserved
        INTO
            v_quantity_on_hand,
            v_quantity_reserved
        FROM public.inventory AS i
        WHERE i.product_id = v_product_id
          AND i.variant_id IS NOT DISTINCT FROM v_variant_id
        FOR UPDATE;

        IF NOT FOUND THEN
            RAISE EXCEPTION
                'Inventory has not been configured for product %',
                v_product_name;
        END IF;

        v_available :=
            v_quantity_on_hand - v_quantity_reserved;

        IF v_available < v_quantity THEN
            RAISE EXCEPTION
                'Insufficient stock for %. Available: %, requested: %',
                v_product_name,
                v_available,
                v_quantity;
        END IF;


        -- Existing SECURITY DEFINER trigger applies reservation.

        INSERT INTO public.inventory_movements (
            product_id,
            variant_id,
            movement_type,
            quantity_delta,
            reserved_delta,
            order_id,
            order_item_id,
            actor_id,
            reason
        )
        VALUES (
            v_product_id,
            v_variant_id,
            'reservation',
            0,
            v_quantity,
            v_order_id,
            v_order_item_id,
            v_customer_id,
            'Checkout stock reservation'
        );
    END LOOP;


    -- I. Save the idempotency record

    INSERT INTO public.checkout_requests (
        customer_id,
        idempotency_key,
        request_hash,
        order_id
    )
    VALUES (
        v_customer_id,
        p_idempotency_key,
        v_request_hash,
        v_order_id
    );

    RETURN jsonb_build_object(
        'success', true,
        'duplicate', false,
        'order_id', v_order_id,
        'order_number', v_order_number,
        'status', 'pending',
        'currency_code', p_currency_code,
        'subtotal', v_subtotal,
        'total_amount', v_subtotal
    );
END;
$function$;


-- 3. Restrict execution

REVOKE ALL ON FUNCTION public.create_checkout_order(
    text,
    text,
    text,
    jsonb,
    jsonb,
    jsonb,
    text,
    text
) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.create_checkout_order(
    text,
    text,
    text,
    jsonb,
    jsonb,
    jsonb,
    text,
    text
) TO authenticated;
