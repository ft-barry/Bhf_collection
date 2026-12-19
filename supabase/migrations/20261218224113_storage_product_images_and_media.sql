-- ============================================================
-- BHF COLLECTION
-- Migration: Product Images Supabase Storage Bucket + RLS
--            & Dedicated Nails / Skincare Category Photography
-- ============================================================

BEGIN;

-- 1. Create public product-images Storage bucket (5 MB limit, modern image MIME types)
INSERT INTO storage.buckets (
    id,
    name,
    public,
    file_size_limit,
    allowed_mime_types
)
VALUES (
    'product-images',
    'product-images',
    true,
    5242880,
    ARRAY['image/webp', 'image/jpeg', 'image/png', 'image/avif']
)
ON CONFLICT (id) DO UPDATE
SET
    public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

-- 2. Storage RLS policies for product-images (public read, authorised staff write)
DROP POLICY IF EXISTS product_images_public_select ON storage.objects;
CREATE POLICY product_images_public_select
ON storage.objects
FOR SELECT
TO anon, authenticated
USING (bucket_id = 'product-images');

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

-- 3. Separate nails and skincare category covers & product thumbnails
UPDATE public.categories
SET image_url = '/images/products/nails-gel.webp', updated_at = now()
WHERE slug = 'nails'
  AND (image_url IS NULL OR image_url = '/images/products/nails-skincare.webp');

UPDATE public.categories
SET image_url = '/images/products/skincare-serum.webp', updated_at = now()
WHERE slug = 'skincare'
  AND (image_url IS NULL OR image_url = '/images/products/nails-skincare.webp');

UPDATE public.product_images AS pi
SET
    image_url = '/images/products/nails-gel.webp',
    alt_text = 'Glossy luxury gel nail polish bottles on warm travertine stone'
FROM public.products AS p
WHERE pi.product_id = p.id
  AND p.slug = 'la-girl-gel-glow-blacklight-nail-polish'
  AND pi.is_primary = true
  AND pi.image_url = '/images/products/nails-skincare.webp';

UPDATE public.product_images AS pi
SET
    image_url = '/images/products/skincare-serum.webp',
    alt_text = 'Minimalist frosted glass hyaluronic facial serum dropper bottle on alabaster stone'
FROM public.products AS p
WHERE pi.product_id = p.id
  AND p.slug = 'amuse-youth-goddess-hyaluronic-serum'
  AND pi.is_primary = true
  AND pi.image_url = '/images/products/nails-skincare.webp';

COMMIT;
