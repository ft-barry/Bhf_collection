-- ============================================================
-- BHF COLLECTION
-- Migration: Audit Fixes & Database Hardening
-- ============================================================

BEGIN;

-- ------------------------------------------------------------
-- 1. Harden create_checkout_order RPC:
--    - Verify selected currency is active
--    - Sort p_items deterministically before hashing & locking
--    - Return currency_code and subtotal on idempotent retry
--    - Snapshot primary product image_url into order_items
-- ------------------------------------------------------------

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
    v_existing_currency_code text;
    v_existing_subtotal numeric;
    v_existing_total numeric;
    v_existing_hash text;

    v_sorted_items jsonb;
    v_request_hash text;

    v_line jsonb;
    v_product_id uuid;
    v_variant_id uuid;
    v_quantity integer;

    v_product_name text;
    v_variant_name text;
    v_sku text;
    v_primary_image_url text;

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

    IF NOT EXISTS (
        SELECT 1
        FROM public.currencies AS c
        WHERE c.code = p_currency_code
          AND c.is_active = true
    ) THEN
        RAISE EXCEPTION 'Selected currency is unavailable';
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


    -- C. Validate item structures, reject duplicates, and sort deterministically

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

    SELECT jsonb_agg(
        item.value
        ORDER BY
            item.value ->> 'product_id',
            COALESCE(item.value ->> 'variant_id', '')
    )
    INTO v_sorted_items
    FROM jsonb_array_elements(p_items) AS item(value);


    -- D. Calculate canonical request fingerprint

    v_request_hash := md5(
        jsonb_build_object(
            'currency', p_currency_code,
            'channel', p_sales_channel,
            'items', v_sorted_items,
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
        o.currency_code,
        o.subtotal,
        o.total_amount,
        cr.request_hash
    INTO
        v_existing_order_id,
        v_existing_order_number,
        v_existing_status,
        v_existing_currency_code,
        v_existing_subtotal,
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
            'currency_code', v_existing_currency_code,
            'subtotal', v_existing_subtotal,
            'total_amount', v_existing_total
        );
    END IF;


    -- F. Validate products, variants and authoritative prices

    FOR v_line IN
        SELECT value
        FROM jsonb_array_elements(v_sorted_items)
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


    -- H. Create order items and reserve stock in deterministic lock order

    FOR v_line IN
        SELECT value
        FROM jsonb_array_elements(v_sorted_items)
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

        SELECT pi.image_url
        INTO v_primary_image_url
        FROM public.product_images AS pi
        WHERE pi.product_id = v_product_id
        ORDER BY pi.is_primary DESC, pi.display_order ASC
        LIMIT 1;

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
            v_primary_image_url,
            v_quantity,
            p_currency_code,
            v_unit_price,
            v_line_total,
            p_sales_channel
        )
        RETURNING id INTO v_order_item_id;


        -- Lock inventory in sorted order and verify available stock.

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


-- ------------------------------------------------------------
-- 2. Move internal_notes out of orders & shipments into
--    dedicated staff-only tables with staff-only RLS
-- ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.order_internal_notes (
    order_id uuid PRIMARY KEY
        REFERENCES public.orders(id) ON DELETE CASCADE,
    notes text NOT NULL,
    updated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.shipment_internal_notes (
    shipment_id uuid PRIMARY KEY
        REFERENCES public.shipments(id) ON DELETE CASCADE,
    notes text NOT NULL,
    updated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- Preserve any existing notes before removing columns from public tables.
DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'orders'
          AND column_name = 'internal_notes'
    ) THEN
        INSERT INTO public.order_internal_notes (order_id, notes)
        SELECT id, internal_notes
        FROM public.orders
        WHERE internal_notes IS NOT NULL
          AND btrim(internal_notes) <> ''
        ON CONFLICT (order_id) DO UPDATE
        SET notes = EXCLUDED.notes, updated_at = now();

        ALTER TABLE public.orders DROP COLUMN internal_notes;
    END IF;

    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'shipments'
          AND column_name = 'internal_notes'
    ) THEN
        INSERT INTO public.shipment_internal_notes (shipment_id, notes)
        SELECT id, internal_notes
        FROM public.shipments
        WHERE internal_notes IS NOT NULL
          AND btrim(internal_notes) <> ''
        ON CONFLICT (shipment_id) DO UPDATE
        SET notes = EXCLUDED.notes, updated_at = now();

        ALTER TABLE public.shipments DROP COLUMN internal_notes;
    END IF;
END;
$$;

ALTER TABLE public.order_internal_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipment_internal_notes ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.order_internal_notes
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON TABLE public.shipment_internal_notes
FROM PUBLIC, anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
ON TABLE public.order_internal_notes TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
ON TABLE public.shipment_internal_notes TO authenticated;

GRANT ALL PRIVILEGES ON TABLE public.order_internal_notes TO service_role;
GRANT ALL PRIVILEGES ON TABLE public.shipment_internal_notes TO service_role;

CREATE POLICY order_internal_notes_staff_select
ON public.order_internal_notes
FOR SELECT TO authenticated
USING (
    public.has_staff_role(
        ARRAY['owner', 'manager', 'fulfilment']::public.staff_role[]
    )
);

CREATE POLICY order_internal_notes_staff_insert
ON public.order_internal_notes
FOR INSERT TO authenticated
WITH CHECK (
    public.has_staff_role(
        ARRAY['owner', 'manager', 'fulfilment']::public.staff_role[]
    )
);

CREATE POLICY order_internal_notes_staff_update
ON public.order_internal_notes
FOR UPDATE TO authenticated
USING (
    public.has_staff_role(
        ARRAY['owner', 'manager', 'fulfilment']::public.staff_role[]
    )
)
WITH CHECK (
    public.has_staff_role(
        ARRAY['owner', 'manager', 'fulfilment']::public.staff_role[]
    )
);

CREATE POLICY order_internal_notes_staff_delete
ON public.order_internal_notes
FOR DELETE TO authenticated
USING (
    public.has_staff_role(
        ARRAY['owner', 'manager', 'fulfilment']::public.staff_role[]
    )
);

CREATE POLICY shipment_internal_notes_staff_select
ON public.shipment_internal_notes
FOR SELECT TO authenticated
USING (
    public.has_staff_role(
        ARRAY['owner', 'manager', 'fulfilment']::public.staff_role[]
    )
);

CREATE POLICY shipment_internal_notes_staff_insert
ON public.shipment_internal_notes
FOR INSERT TO authenticated
WITH CHECK (
    public.has_staff_role(
        ARRAY['owner', 'manager', 'fulfilment']::public.staff_role[]
    )
);

CREATE POLICY shipment_internal_notes_staff_update
ON public.shipment_internal_notes
FOR UPDATE TO authenticated
USING (
    public.has_staff_role(
        ARRAY['owner', 'manager', 'fulfilment']::public.staff_role[]
    )
)
WITH CHECK (
    public.has_staff_role(
        ARRAY['owner', 'manager', 'fulfilment']::public.staff_role[]
    )
);

CREATE POLICY shipment_internal_notes_staff_delete
ON public.shipment_internal_notes
FOR DELETE TO authenticated
USING (
    public.has_staff_role(
        ARRAY['owner', 'manager', 'fulfilment']::public.staff_role[]
    )
);


-- ------------------------------------------------------------
-- 3. Restore authenticated SELECT privilege on inventory_movements
--    (RLS policy restricts visible rows to authorised staff)
-- ------------------------------------------------------------

GRANT SELECT ON TABLE public.inventory_movements TO authenticated;


-- ------------------------------------------------------------
-- 4. Add SELECT RLS policy on staff_members
-- ------------------------------------------------------------

CREATE POLICY staff_members_self_or_manager_select
ON public.staff_members
FOR SELECT
TO authenticated
USING (
    user_id = (SELECT auth.uid())
    OR public.has_staff_role(
        ARRAY['owner', 'manager']::public.staff_role[]
    )
);


-- ------------------------------------------------------------
-- 5. Add missing set_updated_at() triggers
-- ------------------------------------------------------------

DROP TRIGGER IF EXISTS categories_updated_at_trigger ON public.categories;
CREATE TRIGGER categories_updated_at_trigger
BEFORE UPDATE ON public.categories
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS products_updated_at_trigger ON public.products;
CREATE TRIGGER products_updated_at_trigger
BEFORE UPDATE ON public.products
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS product_variants_updated_at_trigger ON public.product_variants;
CREATE TRIGGER product_variants_updated_at_trigger
BEFORE UPDATE ON public.product_variants
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS product_prices_updated_at_trigger ON public.product_prices;
CREATE TRIGGER product_prices_updated_at_trigger
BEFORE UPDATE ON public.product_prices
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS profiles_updated_at_trigger ON public.profiles;
CREATE TRIGGER profiles_updated_at_trigger
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS addresses_updated_at_trigger ON public.addresses;
CREATE TRIGGER addresses_updated_at_trigger
BEFORE UPDATE ON public.addresses
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS wholesale_applications_updated_at_trigger ON public.wholesale_applications;
CREATE TRIGGER wholesale_applications_updated_at_trigger
BEFORE UPDATE ON public.wholesale_applications
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS order_internal_notes_updated_at_trigger ON public.order_internal_notes;
CREATE TRIGGER order_internal_notes_updated_at_trigger
BEFORE UPDATE ON public.order_internal_notes
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS shipment_internal_notes_updated_at_trigger ON public.shipment_internal_notes;
CREATE TRIGGER shipment_internal_notes_updated_at_trigger
BEFORE UPDATE ON public.shipment_internal_notes
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();


-- ------------------------------------------------------------
-- 6. Add missing FK and query indexes
-- ------------------------------------------------------------

CREATE INDEX IF NOT EXISTS products_category_id_idx
    ON public.products(category_id);

CREATE INDEX IF NOT EXISTS products_status_created_at_idx
    ON public.products(status, created_at DESC);

CREATE INDEX IF NOT EXISTS categories_parent_id_idx
    ON public.categories(parent_id);

CREATE INDEX IF NOT EXISTS categories_active_display_order_idx
    ON public.categories(is_active, display_order);

CREATE INDEX IF NOT EXISTS product_variants_product_active_idx
    ON public.product_variants(product_id, is_active);

CREATE INDEX IF NOT EXISTS inventory_movements_order_item_id_idx
    ON public.inventory_movements(order_item_id);

COMMIT;
