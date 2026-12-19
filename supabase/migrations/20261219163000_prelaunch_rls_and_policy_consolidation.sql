-- ============================================================
-- BHF COLLECTION
-- Migration: Pre-Launch Security & RLS Performance Hardening
--   1. Revoke EXECUTE on public.rls_auto_enable() from anon/auth
--   2. Remove public SELECT listing on storage.objects for
--      product-images (direct public URLs still work) & restrict
--      bucket MIME types to image/jpeg, image/png, image/webp (5MB)
--   3. Replace WITH CHECK (true) on contact_submissions with
--      explicit non-empty field checks
--   4. Ensure public.has_staff_role(...) is enforced at the top
--      of all 6 admin RPCs (including manage_staff_member and
--      admin_set_primary_product_image MIME tightening)
--   5. Consolidate duplicate multiple_permissive_policies on
--      products, product_images, and product_prices
-- ============================================================

BEGIN;

-- ------------------------------------------------------------
-- 1. Revoke EXECUTE on public.rls_auto_enable() from anon/auth
-- ------------------------------------------------------------

DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM pg_proc AS p
        JOIN pg_namespace AS n ON n.oid = p.pronamespace
        WHERE n.nspname = 'public'
          AND p.proname = 'rls_auto_enable'
          AND pg_get_function_identity_arguments(p.oid) = ''
    ) THEN
        REVOKE EXECUTE ON FUNCTION public.rls_auto_enable()
        FROM PUBLIC, anon, authenticated;
    END IF;
END;
$$;


-- ------------------------------------------------------------
-- 2. Harden product-images Storage bucket & remove public
--    bucket listing (SELECT on storage.objects)
--    Note: public = true on storage.buckets keeps direct public
--    object URLs (/storage/v1/object/public/product-images/...)
--    working without exposing list() enumeration to anon/auth.
-- ------------------------------------------------------------

UPDATE storage.buckets
SET
    public = true,
    file_size_limit = 5242880,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp']
WHERE id = 'product-images';

DROP POLICY IF EXISTS product_images_public_select ON storage.objects;

DROP POLICY IF EXISTS product_images_staff_insert ON storage.objects;
CREATE POLICY product_images_staff_insert
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'product-images'
    AND public.has_staff_role(
        ARRAY['owner', 'manager', 'catalogue_inventory']::public.staff_role[]
    )
);

DROP POLICY IF EXISTS product_images_staff_update ON storage.objects;
CREATE POLICY product_images_staff_update
ON storage.objects
FOR UPDATE
TO authenticated
USING (
    bucket_id = 'product-images'
    AND public.has_staff_role(
        ARRAY['owner', 'manager', 'catalogue_inventory']::public.staff_role[]
    )
)
WITH CHECK (
    bucket_id = 'product-images'
    AND public.has_staff_role(
        ARRAY['owner', 'manager', 'catalogue_inventory']::public.staff_role[]
    )
);

DROP POLICY IF EXISTS product_images_staff_delete ON storage.objects;
CREATE POLICY product_images_staff_delete
ON storage.objects
FOR DELETE
TO authenticated
USING (
    bucket_id = 'product-images'
    AND public.has_staff_role(
        ARRAY['owner', 'manager', 'catalogue_inventory']::public.staff_role[]
    )
);


-- ------------------------------------------------------------
-- 3. Replace WITH CHECK (true) on contact_submissions
-- ------------------------------------------------------------

DROP POLICY IF EXISTS "Anyone can submit contact enquiries"
    ON public.contact_submissions;

CREATE POLICY "Anyone can submit contact enquiries"
ON public.contact_submissions
FOR INSERT
TO anon, authenticated
WITH CHECK (
    char_length(btrim(name)) BETWEEN 2 AND 100
    AND char_length(btrim(email)) BETWEEN 3 AND 254
    AND btrim(email) ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    AND char_length(btrim(message)) BETWEEN 10 AND 5000
    AND (subject IS NULL OR char_length(btrim(subject)) <= 120)
    AND (order_reference IS NULL OR char_length(btrim(order_reference)) <= 50)
);


-- ------------------------------------------------------------
-- 4. Consolidate multiple_permissive_policies for SELECT on
--    products, product_images, and product_prices
--    (Single policy per role: one for anon, one for authenticated)
-- ------------------------------------------------------------

-- 4a. public.products
DROP POLICY IF EXISTS "Public can view active products" ON public.products;
DROP POLICY IF EXISTS products_staff_select ON public.products;
DROP POLICY IF EXISTS products_anon_select ON public.products;
DROP POLICY IF EXISTS products_authenticated_select ON public.products;

CREATE POLICY products_anon_select
ON public.products
FOR SELECT
TO anon
USING (status = 'active');

CREATE POLICY products_authenticated_select
ON public.products
FOR SELECT
TO authenticated
USING (
    status = 'active'
    OR public.has_staff_role(
        ARRAY['owner', 'manager', 'catalogue_inventory']::public.staff_role[]
    )
);

-- 4b. public.product_images
DROP POLICY IF EXISTS "Public can view active product images" ON public.product_images;
DROP POLICY IF EXISTS product_images_staff_select ON public.product_images;
DROP POLICY IF EXISTS product_images_anon_select ON public.product_images;
DROP POLICY IF EXISTS product_images_authenticated_select ON public.product_images;

CREATE POLICY product_images_anon_select
ON public.product_images
FOR SELECT
TO anon
USING (
    EXISTS (
        SELECT 1
        FROM public.products AS p
        WHERE p.id = product_images.product_id
          AND p.status = 'active'
    )
);

CREATE POLICY product_images_authenticated_select
ON public.product_images
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.products AS p
        WHERE p.id = product_images.product_id
          AND p.status = 'active'
    )
    OR public.has_staff_role(
        ARRAY['owner', 'manager', 'catalogue_inventory']::public.staff_role[]
    )
);

-- 4c. public.product_prices
DROP POLICY IF EXISTS "Public can view active retail prices" ON public.product_prices;
DROP POLICY IF EXISTS "Public can view active wholesale prices" ON public.product_prices;
DROP POLICY IF EXISTS "Approved customers can view wholesale prices" ON public.product_prices;
DROP POLICY IF EXISTS product_prices_staff_select ON public.product_prices;
DROP POLICY IF EXISTS product_prices_anon_select ON public.product_prices;
DROP POLICY IF EXISTS product_prices_authenticated_select ON public.product_prices;

CREATE POLICY product_prices_anon_select
ON public.product_prices
FOR SELECT
TO anon
USING (
    sales_channel IN ('retail', 'wholesale')
    AND EXISTS (
        SELECT 1
        FROM public.products AS p
        WHERE p.id = product_prices.product_id
          AND p.status = 'active'
    )
    AND (
        product_prices.variant_id IS NULL
        OR EXISTS (
            SELECT 1
            FROM public.product_variants AS pv
            WHERE pv.id = product_prices.variant_id
              AND pv.product_id = product_prices.product_id
              AND pv.is_active = true
        )
    )
);

CREATE POLICY product_prices_authenticated_select
ON public.product_prices
FOR SELECT
TO authenticated
USING (
    (
        sales_channel IN ('retail', 'wholesale')
        AND EXISTS (
            SELECT 1
            FROM public.products AS p
            WHERE p.id = product_prices.product_id
              AND p.status = 'active'
        )
        AND (
            product_prices.variant_id IS NULL
            OR EXISTS (
                SELECT 1
                FROM public.product_variants AS pv
                WHERE pv.id = product_prices.variant_id
                  AND pv.product_id = product_prices.product_id
                  AND pv.is_active = true
            )
        )
    )
    OR public.has_staff_role(
        ARRAY['owner', 'manager', 'catalogue_inventory']::public.staff_role[]
    )
);


-- ------------------------------------------------------------
-- 5. Confirm public.has_staff_role(...) at top of all 6 admin
--    RPCs:
--      - admin_adjust_inventory (already enforced)
--      - admin_update_order_status (already enforced)
--      - admin_update_product_status (already enforced)
--      - admin_upsert_product_price (already enforced)
--      - admin_set_primary_product_image (tighten extensions to jpg/jpeg/png/webp)
--      - manage_staff_member (align to public.has_staff_role(ARRAY['owner']))
-- ------------------------------------------------------------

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
    v_clean_url text;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    IF NOT public.has_staff_role(
        ARRAY['owner', 'manager', 'catalogue_inventory']::public.staff_role[]
    ) THEN
        RAISE EXCEPTION 'Insufficient staff permissions';
    END IF;

    v_clean_url := btrim(COALESCE(p_image_url, ''));

    IF char_length(v_clean_url) NOT BETWEEN 5 AND 2048
       OR v_clean_url LIKE '%..%'
       OR v_clean_url ~ E'[\\r\\n\\0]'
       OR NOT (
           v_clean_url ~ '^/images/[a-zA-Z0-9/_-]+\.(webp|jpg|jpeg|png)$'
           OR v_clean_url ~ '^https://[a-z0-9.-]+\.supabase\.co/storage/v1/object/public/product-images/'
       ) THEN
        RAISE EXCEPTION 'Image URL must be a valid local /images/ path or Supabase product-images HTTPS URL';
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
        v_clean_url,
        NULLIF(left(btrim(COALESCE(p_alt_text, '')), 300), ''),
        0,
        true
    )
    RETURNING id INTO v_image_id;

    RETURN jsonb_build_object(
        'success', true,
        'image_id', v_image_id,
        'product_id', p_product_id,
        'image_url', v_clean_url
    );
END;
$function$;

REVOKE ALL ON FUNCTION public.admin_set_primary_product_image(uuid, text, text)
    FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_primary_product_image(uuid, text, text)
    TO authenticated;


CREATE OR REPLACE FUNCTION public.manage_staff_member(
    p_target_user_id uuid,
    p_action text,
    p_role public.staff_role DEFAULT NULL,
    p_reason text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
    v_actor_id uuid;
    v_old_role public.staff_role;
    v_old_active boolean;
    v_new_active boolean;
BEGIN
    v_actor_id := auth.uid();

    IF v_actor_id IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    IF NOT public.has_staff_role(ARRAY['owner']::public.staff_role[]) THEN
        RAISE EXCEPTION 'Only an active owner can manage staff';
    END IF;

    IF p_target_user_id IS NULL THEN
        RAISE EXCEPTION 'Target user is required';
    END IF;

    IF p_action NOT IN (
        'create',
        'change_role',
        'activate',
        'deactivate'
    ) THEN
        RAISE EXCEPTION 'Invalid staff action';
    END IF;

    IF p_target_user_id = v_actor_id
       AND p_action IN ('deactivate', 'change_role') THEN
        RAISE EXCEPTION 'Owners cannot change their own access';
    END IF;

    SELECT sm.role, sm.is_active
    INTO v_old_role, v_old_active
    FROM public.staff_members AS sm
    WHERE sm.user_id = p_target_user_id
    FOR UPDATE;

    IF p_action = 'create' THEN
        IF FOUND THEN
            RAISE EXCEPTION 'User is already a staff member';
        END IF;

        IF p_role IS NULL THEN
            RAISE EXCEPTION 'A staff role is required';
        END IF;

        INSERT INTO public.staff_members (user_id, role, is_active)
        VALUES (p_target_user_id, p_role, true);

        v_new_active := true;

        INSERT INTO public.staff_audit_logs (
            target_user_id, performed_by, action,
            old_role, new_role, old_is_active, new_is_active, reason
        )
        VALUES (
            p_target_user_id, v_actor_id, 'staff_created',
            NULL, p_role, NULL, true, p_reason
        );

    ELSIF p_action = 'change_role' THEN
        IF NOT FOUND THEN
            RAISE EXCEPTION 'Staff member not found';
        END IF;

        IF p_role IS NULL THEN
            RAISE EXCEPTION 'A new staff role is required';
        END IF;

        IF v_old_role = 'owner' AND p_role <> 'owner' THEN
            RAISE EXCEPTION 'Owner accounts cannot be demoted through this function';
        END IF;

        UPDATE public.staff_members
        SET role = p_role
        WHERE user_id = p_target_user_id;

        v_new_active := v_old_active;

        INSERT INTO public.staff_audit_logs (
            target_user_id, performed_by, action,
            old_role, new_role, old_is_active, new_is_active, reason
        )
        VALUES (
            p_target_user_id, v_actor_id, 'role_changed',
            v_old_role, p_role, v_old_active, v_new_active, p_reason
        );

    ELSIF p_action = 'activate' THEN
        IF NOT FOUND THEN
            RAISE EXCEPTION 'Staff member not found';
        END IF;

        UPDATE public.staff_members
        SET is_active = true
        WHERE user_id = p_target_user_id;

        v_new_active := true;

        INSERT INTO public.staff_audit_logs (
            target_user_id, performed_by, action,
            old_role, new_role, old_is_active, new_is_active, reason
        )
        VALUES (
            p_target_user_id, v_actor_id, 'staff_activated',
            v_old_role, v_old_role, v_old_active, true, p_reason
        );

    ELSIF p_action = 'deactivate' THEN
        IF NOT FOUND THEN
            RAISE EXCEPTION 'Staff member not found';
        END IF;

        IF v_old_role = 'owner' THEN
            RAISE EXCEPTION 'Owner accounts cannot be deactivated through this function';
        END IF;

        UPDATE public.staff_members
        SET is_active = false
        WHERE user_id = p_target_user_id;

        v_new_active := false;

        INSERT INTO public.staff_audit_logs (
            target_user_id, performed_by, action,
            old_role, new_role, old_is_active, new_is_active, reason
        )
        VALUES (
            p_target_user_id, v_actor_id, 'staff_deactivated',
            v_old_role, v_old_role, v_old_active, false, p_reason
        );
    END IF;

    RETURN jsonb_build_object(
        'success', true,
        'target_user_id', p_target_user_id,
        'action', p_action,
        'role', COALESCE(p_role, v_old_role),
        'is_active', v_new_active
    );
END;
$function$;

REVOKE ALL ON FUNCTION public.manage_staff_member(
    uuid, text, public.staff_role, text
) FROM PUBLIC, anon, service_role;

GRANT EXECUTE ON FUNCTION public.manage_staff_member(
    uuid, text, public.staff_role, text
) TO authenticated;

COMMIT;
