-- ============================================================
-- BHF COLLECTION
-- Migration: Protected Staff / Admin Operations (RLS & RPCs)
-- ============================================================

BEGIN;

-- 1. Staff SELECT visibility for catalogue management & customer enquiries
DROP POLICY IF EXISTS products_staff_select ON public.products;
CREATE POLICY products_staff_select
ON public.products
FOR SELECT TO authenticated
USING (
    public.has_staff_role(
        ARRAY['owner', 'manager', 'catalogue_inventory']::public.staff_role[]
    )
);

DROP POLICY IF EXISTS product_prices_staff_select ON public.product_prices;
CREATE POLICY product_prices_staff_select
ON public.product_prices
FOR SELECT TO authenticated
USING (
    public.has_staff_role(
        ARRAY['owner', 'manager', 'catalogue_inventory']::public.staff_role[]
    )
);

DROP POLICY IF EXISTS product_images_staff_select ON public.product_images;
CREATE POLICY product_images_staff_select
ON public.product_images
FOR SELECT TO authenticated
USING (
    public.has_staff_role(
        ARRAY['owner', 'manager', 'catalogue_inventory']::public.staff_role[]
    )
);

GRANT SELECT ON TABLE public.contact_submissions TO authenticated;

DROP POLICY IF EXISTS contact_submissions_staff_select ON public.contact_submissions;
CREATE POLICY contact_submissions_staff_select
ON public.contact_submissions
FOR SELECT TO authenticated
USING (
    public.has_staff_role(
        ARRAY['owner', 'manager', 'fulfilment']::public.staff_role[]
    )
);

-- 2. Controlled RPC: Update order status & reconcile pending stock reservation
CREATE OR REPLACE FUNCTION public.admin_update_order_status(
    p_order_id uuid,
    p_new_status text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
    v_actor_id uuid;
    v_old_status text;
    v_item record;
BEGIN
    v_actor_id := auth.uid();

    IF v_actor_id IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    IF NOT public.has_staff_role(
        ARRAY['owner', 'manager', 'fulfilment']::public.staff_role[]
    ) THEN
        RAISE EXCEPTION 'Insufficient staff permissions';
    END IF;

    IF p_new_status NOT IN (
        'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'
    ) THEN
        RAISE EXCEPTION 'Invalid order status';
    END IF;

    SELECT o.status
    INTO v_old_status
    FROM public.orders AS o
    WHERE o.id = p_order_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Order not found';
    END IF;

    IF v_old_status = p_new_status THEN
        RETURN jsonb_build_object('success', true, 'order_id', p_order_id, 'status', p_new_status);
    END IF;

    UPDATE public.orders
    SET
        status = p_new_status,
        confirmed_at = CASE WHEN p_new_status = 'confirmed' AND confirmed_at IS NULL THEN now() ELSE confirmed_at END,
        shipped_at = CASE WHEN p_new_status = 'shipped' AND shipped_at IS NULL THEN now() ELSE shipped_at END,
        delivered_at = CASE WHEN p_new_status = 'delivered' AND delivered_at IS NULL THEN now() ELSE delivered_at END,
        cancelled_at = CASE WHEN p_new_status = 'cancelled' AND cancelled_at IS NULL THEN now() ELSE cancelled_at END,
        updated_at = now()
    WHERE id = p_order_id;

    IF v_old_status = 'pending' AND p_new_status = 'cancelled' THEN
        FOR v_item IN
            SELECT oi.id, oi.product_id, oi.variant_id, oi.quantity
            FROM public.order_items AS oi
            WHERE oi.order_id = p_order_id
        LOOP
            INSERT INTO public.inventory_movements (
                product_id, variant_id, movement_type,
                quantity_delta, reserved_delta,
                order_id, order_item_id, actor_id, reason
            )
            VALUES (
                v_item.product_id, v_item.variant_id, 'reservation_release',
                0, -v_item.quantity,
                p_order_id, v_item.id, v_actor_id, 'Staff cancelled pending order'
            );
        END LOOP;
    ELSIF v_old_status = 'pending'
      AND p_new_status IN ('confirmed', 'processing', 'shipped', 'delivered')
      AND NOT EXISTS (
          SELECT 1
          FROM public.inventory_movements AS im
          WHERE im.order_id = p_order_id
            AND im.movement_type = 'sale'
      ) THEN
        FOR v_item IN
            SELECT oi.id, oi.product_id, oi.variant_id, oi.quantity
            FROM public.order_items AS oi
            WHERE oi.order_id = p_order_id
        LOOP
            INSERT INTO public.inventory_movements (
                product_id, variant_id, movement_type,
                quantity_delta, reserved_delta,
                order_id, order_item_id, actor_id, reason
            )
            VALUES (
                v_item.product_id, v_item.variant_id, 'sale',
                -v_item.quantity, -v_item.quantity,
                p_order_id, v_item.id, v_actor_id, 'Staff confirmed order sale'
            );
        END LOOP;
    END IF;

    RETURN jsonb_build_object(
        'success', true,
        'order_id', p_order_id,
        'previous_status', v_old_status,
        'status', p_new_status
    );
END;
$function$;

-- 3. Controlled RPC: Adjust inventory via append-only inventory_movements
CREATE OR REPLACE FUNCTION public.admin_adjust_inventory(
    p_product_id uuid,
    p_quantity_delta integer,
    p_reason text DEFAULT NULL,
    p_variant_id uuid DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
    v_actor_id uuid;
    v_movement_type text;
    v_on_hand integer;
    v_reserved integer;
BEGIN
    v_actor_id := auth.uid();

    IF v_actor_id IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    IF NOT public.has_staff_role(
        ARRAY['owner', 'manager', 'catalogue_inventory']::public.staff_role[]
    ) THEN
        RAISE EXCEPTION 'Insufficient staff permissions';
    END IF;

    IF p_quantity_delta IS NULL OR p_quantity_delta = 0 OR p_quantity_delta NOT BETWEEN -10000 AND 10000 THEN
        RAISE EXCEPTION 'Quantity adjustment must be a non-zero integer between -10000 and 10000';
    END IF;

    v_movement_type := CASE WHEN p_quantity_delta > 0 THEN 'receipt' ELSE 'adjustment' END;

    INSERT INTO public.inventory_movements (
        product_id,
        variant_id,
        movement_type,
        quantity_delta,
        reserved_delta,
        actor_id,
        reason
    )
    VALUES (
        p_product_id,
        p_variant_id,
        v_movement_type,
        p_quantity_delta,
        0,
        v_actor_id,
        COALESCE(NULLIF(btrim(p_reason), ''), 'Staff inventory update')
    );

    SELECT i.quantity_on_hand, i.quantity_reserved
    INTO v_on_hand, v_reserved
    FROM public.inventory AS i
    WHERE i.product_id = p_product_id
      AND i.variant_id IS NOT DISTINCT FROM p_variant_id;

    RETURN jsonb_build_object(
        'success', true,
        'product_id', p_product_id,
        'quantity_on_hand', v_on_hand,
        'quantity_reserved', v_reserved
    );
END;
$function$;

-- 4. Controlled RPC: Upsert product retail or wholesale price
CREATE OR REPLACE FUNCTION public.admin_upsert_product_price(
    p_product_id uuid,
    p_sales_channel text,
    p_amount numeric,
    p_minimum_quantity integer DEFAULT 1,
    p_currency_code text DEFAULT 'KES',
    p_variant_id uuid DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    IF NOT public.has_staff_role(
        ARRAY['owner', 'manager', 'catalogue_inventory']::public.staff_role[]
    ) THEN
        RAISE EXCEPTION 'Insufficient staff permissions';
    END IF;

    IF p_sales_channel NOT IN ('retail', 'wholesale') THEN
        RAISE EXCEPTION 'Invalid sales channel';
    END IF;

    IF p_amount IS NULL OR p_amount < 0 THEN
        RAISE EXCEPTION 'Price amount must be zero or greater';
    END IF;

    IF p_minimum_quantity IS NULL OR p_minimum_quantity < 1 THEN
        RAISE EXCEPTION 'Minimum quantity must be at least 1';
    END IF;

    INSERT INTO public.product_prices (
        product_id,
        variant_id,
        currency_code,
        sales_channel,
        amount,
        minimum_quantity
    )
    VALUES (
        p_product_id,
        p_variant_id,
        p_currency_code,
        p_sales_channel,
        p_amount,
        p_minimum_quantity
    )
    ON CONFLICT (product_id, variant_id, currency_code, sales_channel)
    DO UPDATE SET
        amount = EXCLUDED.amount,
        minimum_quantity = EXCLUDED.minimum_quantity,
        updated_at = now();

    RETURN jsonb_build_object(
        'success', true,
        'product_id', p_product_id,
        'sales_channel', p_sales_channel,
        'currency_code', p_currency_code,
        'amount', p_amount,
        'minimum_quantity', p_minimum_quantity
    );
END;
$function$;

-- 5. Controlled RPC: Set primary product image (retaining previous photos as gallery items)
CREATE OR REPLACE FUNCTION public.admin_set_primary_product_image(
    p_product_id uuid,
    p_image_url text,
    p_alt_text text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
    v_image_id uuid;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    IF NOT public.has_staff_role(
        ARRAY['owner', 'manager', 'catalogue_inventory']::public.staff_role[]
    ) THEN
        RAISE EXCEPTION 'Insufficient staff permissions';
    END IF;

    IF p_image_url IS NULL OR char_length(btrim(p_image_url)) < 5 THEN
        RAISE EXCEPTION 'Valid image URL is required';
    END IF;

    UPDATE public.product_images
    SET
        is_primary = false,
        display_order = display_order + 1
    WHERE product_id = p_product_id
      AND is_primary = true;

    INSERT INTO public.product_images (
        product_id,
        image_url,
        alt_text,
        display_order,
        is_primary
    )
    VALUES (
        p_product_id,
        btrim(p_image_url),
        NULLIF(btrim(p_alt_text), ''),
        0,
        true
    )
    RETURNING id INTO v_image_id;

    RETURN jsonb_build_object(
        'success', true,
        'image_id', v_image_id,
        'product_id', p_product_id,
        'image_url', btrim(p_image_url)
    );
END;
$function$;

-- 6. Controlled RPC: Update product status / featured flag
CREATE OR REPLACE FUNCTION public.admin_update_product_status(
    p_product_id uuid,
    p_status text,
    p_is_featured boolean DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    IF NOT public.has_staff_role(
        ARRAY['owner', 'manager', 'catalogue_inventory']::public.staff_role[]
    ) THEN
        RAISE EXCEPTION 'Insufficient staff permissions';
    END IF;

    IF p_status NOT IN ('draft', 'active', 'archived') THEN
        RAISE EXCEPTION 'Invalid product status';
    END IF;

    UPDATE public.products
    SET
        status = p_status,
        is_featured = COALESCE(p_is_featured, is_featured),
        updated_at = now()
    WHERE id = p_product_id;

    RETURN jsonb_build_object(
        'success', true,
        'product_id', p_product_id,
        'status', p_status
    );
END;
$function$;

-- 7. Lock down execution privileges to authenticated only
REVOKE ALL ON FUNCTION public.admin_update_order_status(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_update_order_status(uuid, text) TO authenticated;

REVOKE ALL ON FUNCTION public.admin_adjust_inventory(uuid, integer, text, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_adjust_inventory(uuid, integer, text, uuid) TO authenticated;

REVOKE ALL ON FUNCTION public.admin_upsert_product_price(uuid, text, numeric, integer, text, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_upsert_product_price(uuid, text, numeric, integer, text, uuid) TO authenticated;

REVOKE ALL ON FUNCTION public.admin_set_primary_product_image(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_primary_product_image(uuid, text, text) TO authenticated;

REVOKE ALL ON FUNCTION public.admin_update_product_status(uuid, text, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_update_product_status(uuid, text, boolean) TO authenticated;

COMMIT;
