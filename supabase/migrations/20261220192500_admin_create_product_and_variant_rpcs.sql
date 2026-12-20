-- ============================================================
-- BHF COLLECTION
-- Migration: Staff-Guarded Product & Variant Creation RPCs
--   - public.admin_create_product(...)
--   - public.admin_create_variant(...)
-- Both enforce public.has_staff_role(ARRAY['owner','manager','catalogue_inventory'])
-- at the top with SECURITY DEFINER and SET search_path = ''.
-- ============================================================

BEGIN;

-- ------------------------------------------------------------
-- 1. public.admin_create_product
-- ------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.admin_create_product(
    p_name text,
    p_slug text,
    p_category_id uuid,
    p_brand text DEFAULT NULL,
    p_origin text DEFAULT NULL,
    p_description text DEFAULT NULL,
    p_variant_label text DEFAULT 'Standard',
    p_sku text DEFAULT NULL,
    p_quantity_on_hand integer DEFAULT 0,
    p_retail_price numeric DEFAULT 0,
    p_wholesale_price numeric DEFAULT NULL,
    p_wholesale_min_qty integer DEFAULT 3,
    p_is_featured boolean DEFAULT false
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
    v_actor_id uuid;
    v_name text;
    v_slug text;
    v_brand text;
    v_origin text;
    v_description text;
    v_short_description text;
    v_variant_label text;
    v_sku text;
    v_qty integer;
    v_retail numeric(12,2);
    v_wholesale numeric(12,2);
    v_min_qty integer;
    v_product_id uuid;
    v_variant_id uuid;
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

    v_name := btrim(COALESCE(p_name, ''));
    v_slug := lower(btrim(COALESCE(p_slug, '')));
    v_brand := NULLIF(btrim(COALESCE(p_brand, '')), '');
    v_origin := NULLIF(upper(btrim(COALESCE(p_origin, ''))), '');
    v_description := NULLIF(btrim(COALESCE(p_description, '')), '');
    v_short_description := CASE
        WHEN v_description IS NOT NULL THEN left(v_description, 220)
        ELSE NULL
    END;
    v_variant_label := COALESCE(NULLIF(btrim(COALESCE(p_variant_label, '')), ''), 'Standard');
    v_sku := NULLIF(btrim(COALESCE(p_sku, '')), '');
    v_qty := COALESCE(p_quantity_on_hand, 0);
    v_min_qty := GREATEST(1, LEAST(10000, COALESCE(p_wholesale_min_qty, 3)));

    IF char_length(v_name) NOT BETWEEN 2 AND 200 THEN
        RAISE EXCEPTION 'Product name must be between 2 and 200 characters';
    END IF;

    IF v_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' OR char_length(v_slug) > 160 THEN
        RAISE EXCEPTION 'Slug must contain lowercase letters, numbers, and hyphens only';
    END IF;

    IF p_category_id IS NULL OR NOT EXISTS (
        SELECT 1
        FROM public.categories AS c
        WHERE c.id = p_category_id
    ) THEN
        RAISE EXCEPTION 'A valid category is required';
    END IF;

    IF v_origin IS NOT NULL AND v_origin NOT IN ('USA_CANADA', 'NIGERIA') THEN
        RAISE EXCEPTION 'Origin must be USA_CANADA, NIGERIA, or empty';
    END IF;

    IF v_description IS NOT NULL AND char_length(v_description) > 10000 THEN
        RAISE EXCEPTION 'Description exceeds maximum length';
    END IF;

    IF char_length(v_variant_label) NOT BETWEEN 1 AND 150 THEN
        RAISE EXCEPTION 'Initial shade/size label must be between 1 and 150 characters';
    END IF;

    IF v_sku IS NOT NULL AND char_length(v_sku) > 80 THEN
        RAISE EXCEPTION 'SKU must be 80 characters or fewer';
    END IF;

    IF v_qty < 0 OR v_qty > 100000 THEN
        RAISE EXCEPTION 'Initial stock must be between 0 and 100000';
    END IF;

    IF p_retail_price IS NULL OR p_retail_price <= 0 OR p_retail_price > 10000000 THEN
        RAISE EXCEPTION 'Retail KES price must be greater than 0';
    END IF;
    v_retail := round(p_retail_price::numeric, 2);

    IF p_wholesale_price IS NOT NULL THEN
        IF p_wholesale_price <= 0 OR p_wholesale_price > 10000000 THEN
            RAISE EXCEPTION 'Wholesale KES price must be greater than 0';
        END IF;
        v_wholesale := round(p_wholesale_price::numeric, 2);
    ELSE
        v_wholesale := NULL;
    END IF;

    -- Create active product
    INSERT INTO public.products (
        category_id,
        name,
        slug,
        short_description,
        description,
        brand,
        origin,
        status,
        is_featured
    )
    VALUES (
        p_category_id,
        v_name,
        v_slug,
        v_short_description,
        v_description,
        v_brand,
        v_origin,
        'active',
        COALESCE(p_is_featured, false)
    )
    RETURNING id INTO v_product_id;

    -- Create initial variant (shade/size/pack)
    INSERT INTO public.product_variants (
        product_id,
        sku,
        name,
        attributes,
        is_active,
        display_order
    )
    VALUES (
        v_product_id,
        v_sku,
        v_variant_label,
        jsonb_build_object('label', v_variant_label),
        true,
        1
    )
    RETURNING id INTO v_variant_id;

    -- Create base + variant retail KES prices
    INSERT INTO public.product_prices (
        product_id, variant_id, currency_code, sales_channel, amount, minimum_quantity
    )
    VALUES
        (v_product_id, NULL, 'KES', 'retail', v_retail, 1),
        (v_product_id, v_variant_id, 'KES', 'retail', v_retail, 1);

    -- Optional base + variant wholesale KES prices
    IF v_wholesale IS NOT NULL THEN
        INSERT INTO public.product_prices (
            product_id, variant_id, currency_code, sales_channel, amount, minimum_quantity
        )
        VALUES
            (v_product_id, NULL, 'KES', 'wholesale', v_wholesale, v_min_qty),
            (v_product_id, v_variant_id, 'KES', 'wholesale', v_wholesale, v_min_qty);
    END IF;

    -- Initialize inventory for both base and initial variant
    IF v_qty > 0 THEN
        INSERT INTO public.inventory_movements (
            product_id, variant_id, movement_type,
            quantity_delta, reserved_delta, actor_id, reason
        )
        VALUES
            (v_product_id, NULL, 'receipt', v_qty, 0, v_actor_id, 'Initial product stock'),
            (v_product_id, v_variant_id, 'receipt', v_qty, 0, v_actor_id, 'Initial variant stock');
    ELSE
        INSERT INTO public.inventory (
            product_id, variant_id, quantity_on_hand, quantity_reserved
        )
        VALUES
            (v_product_id, NULL, 0, 0),
            (v_product_id, v_variant_id, 0, 0)
        ON CONFLICT DO NOTHING;
    END IF;

    RETURN jsonb_build_object(
        'success', true,
        'product_id', v_product_id,
        'variant_id', v_variant_id,
        'slug', v_slug
    );
END;
$function$;

REVOKE ALL ON FUNCTION public.admin_create_product(
    text, text, uuid, text, text, text, text, text, integer, numeric, numeric, integer, boolean
) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.admin_create_product(
    text, text, uuid, text, text, text, text, text, integer, numeric, numeric, integer, boolean
) TO authenticated;


-- ------------------------------------------------------------
-- 2. public.admin_create_variant
-- ------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.admin_create_variant(
    p_product_id uuid,
    p_name text,
    p_sku text DEFAULT NULL,
    p_quantity_on_hand integer DEFAULT 0,
    p_retail_price numeric DEFAULT 0,
    p_wholesale_price numeric DEFAULT NULL,
    p_wholesale_min_qty integer DEFAULT 3
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
    v_actor_id uuid;
    v_name text;
    v_sku text;
    v_qty integer;
    v_retail numeric(12,2);
    v_wholesale numeric(12,2);
    v_min_qty integer;
    v_next_order integer;
    v_variant_id uuid;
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

    IF p_product_id IS NULL OR NOT EXISTS (
        SELECT 1
        FROM public.products AS p
        WHERE p.id = p_product_id
    ) THEN
        RAISE EXCEPTION 'Product not found';
    END IF;

    v_name := btrim(COALESCE(p_name, ''));
    v_sku := NULLIF(btrim(COALESCE(p_sku, '')), '');
    v_qty := COALESCE(p_quantity_on_hand, 0);
    v_min_qty := GREATEST(1, LEAST(10000, COALESCE(p_wholesale_min_qty, 3)));

    IF char_length(v_name) NOT BETWEEN 1 AND 150 THEN
        RAISE EXCEPTION 'Shade or variant label must be between 1 and 150 characters';
    END IF;

    IF v_sku IS NOT NULL AND char_length(v_sku) > 80 THEN
        RAISE EXCEPTION 'SKU must be 80 characters or fewer';
    END IF;

    IF v_qty < 0 OR v_qty > 100000 THEN
        RAISE EXCEPTION 'Initial stock must be between 0 and 100000';
    END IF;

    IF p_retail_price IS NULL OR p_retail_price <= 0 OR p_retail_price > 10000000 THEN
        RAISE EXCEPTION 'Retail KES price must be greater than 0';
    END IF;
    v_retail := round(p_retail_price::numeric, 2);

    IF p_wholesale_price IS NOT NULL THEN
        IF p_wholesale_price <= 0 OR p_wholesale_price > 10000000 THEN
            RAISE EXCEPTION 'Wholesale KES price must be greater than 0';
        END IF;
        v_wholesale := round(p_wholesale_price::numeric, 2);
    ELSE
        v_wholesale := NULL;
    END IF;

    SELECT COALESCE(MAX(pv.display_order), 0) + 1
    INTO v_next_order
    FROM public.product_variants AS pv
    WHERE pv.product_id = p_product_id;

    INSERT INTO public.product_variants (
        product_id,
        sku,
        name,
        attributes,
        is_active,
        display_order
    )
    VALUES (
        p_product_id,
        v_sku,
        v_name,
        jsonb_build_object('label', v_name),
        true,
        v_next_order
    )
    RETURNING id INTO v_variant_id;

    INSERT INTO public.product_prices (
        product_id, variant_id, currency_code, sales_channel, amount, minimum_quantity
    )
    VALUES (
        p_product_id, v_variant_id, 'KES', 'retail', v_retail, 1
    );

    IF v_wholesale IS NOT NULL THEN
        INSERT INTO public.product_prices (
            product_id, variant_id, currency_code, sales_channel, amount, minimum_quantity
        )
        VALUES (
            p_product_id, v_variant_id, 'KES', 'wholesale', v_wholesale, v_min_qty
        );
    END IF;

    IF v_qty > 0 THEN
        INSERT INTO public.inventory_movements (
            product_id, variant_id, movement_type,
            quantity_delta, reserved_delta, actor_id, reason
        )
        VALUES (
            p_product_id, v_variant_id, 'receipt', v_qty, 0, v_actor_id, 'Initial variant stock'
        );
    ELSE
        INSERT INTO public.inventory (
            product_id, variant_id, quantity_on_hand, quantity_reserved
        )
        VALUES (
            p_product_id, v_variant_id, 0, 0
        )
        ON CONFLICT DO NOTHING;
    END IF;

    RETURN jsonb_build_object(
        'success', true,
        'product_id', p_product_id,
        'variant_id', v_variant_id,
        'name', v_name
    );
END;
$function$;

REVOKE ALL ON FUNCTION public.admin_create_variant(
    uuid, text, text, integer, numeric, numeric, integer
) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.admin_create_variant(
    uuid, text, text, integer, numeric, numeric, integer
) TO authenticated;

COMMIT;
