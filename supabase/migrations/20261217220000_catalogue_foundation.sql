-- =========================================================
-- BHF COLLECTION
-- Migration: Verified catalogue foundation
-- Date: 2026-12-17
--
-- Seeds the 42-product catalogue as DRAFT listings.
-- Product images are intentionally not seeded until original
-- BHF product photographs have been retrieved and verified.
--
-- Wholesale prices remain protected by the existing RLS policies.
-- =========================================================

BEGIN;

-- 1. Add structured catalogue metadata without replacing existing fields.
ALTER TABLE public.products
    ADD COLUMN IF NOT EXISTS origin text,
    ADD COLUMN IF NOT EXISTS subcategory text,
    ADD COLUMN IF NOT EXISTS finish text;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'products_origin_check'
          AND conrelid = 'public.products'::regclass
    ) THEN
        ALTER TABLE public.products
            ADD CONSTRAINT products_origin_check
            CHECK (origin IS NULL OR origin IN ('USA_CANADA', 'NIGERIA'));
    END IF;
END;
$$;

CREATE INDEX IF NOT EXISTS products_origin_idx
    ON public.products(origin);

CREATE INDEX IF NOT EXISTS products_subcategory_idx
    ON public.products(subcategory);

CREATE INDEX IF NOT EXISTS products_finish_idx
    ON public.products(finish);

-- 2. Main shop categories.
INSERT INTO public.categories (name, slug, description, display_order)
VALUES
    ('Face', 'face', 'Foundation, concealer, primer, powders, blush and complexion essentials.', 1),
    ('Eyes', 'eyes', 'Eyeshadow, mascara, brows, eyeliner, glitter and eye makeup essentials.', 2),
    ('Lips', 'lips', 'Lip gloss, lipstick, lip balm, lip primer and lip care.', 3),
    ('Nails', 'nails', 'Nail colour and nail finishing essentials.', 4),
    ('Skincare', 'skincare', 'Skincare and facial treatment essentials.', 5),
    ('Hair & Wig Care', 'hair-wig-care', 'Lace, wig installation and hair-care essentials.', 6),
    ('Tools & Accessories', 'tools-accessories', 'Makeup brushes, application tools and beauty accessories.', 7),
    ('Bundles & Deals', 'bundles-deals', 'Curated beauty bundles and promotional offers.', 8),
    ('Wholesale Hub', 'wholesale-hub', 'Products and pack offers for approved resellers and makeup artists.', 9)
ON CONFLICT (slug) DO UPDATE
SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    display_order = EXCLUDED.display_order,
    is_active = true,
    updated_at = now();

-- 3. Verified product catalogue.
-- All listings remain draft until pricing, imagery and listing details are confirmed.
WITH catalogue (
    slug, name, category_slug, brand, product_type, origin,
    subcategory, finish, short_description, description
) AS (
    VALUES
    ('josephines-second-skin-foundation', 'Second Skin Longwear Foundation', 'face', 'Josephine''s Collection', 'foundation', 'NIGERIA', 'Foundation', 'Natural', '30 mL longwear foundation in five listed shades.', 'Listed shades: Cameroon, 07 Nigeria, 08 Ethiopia, 09 Ghana and 10 Kenya. A three-piece wholesale offer is recorded separately.'),
    ('milani-screen-queen-foundation', 'Screen Queen Natural Finish Foundation', 'face', 'Milani', 'foundation', 'USA_CANADA', 'Foundation', 'Natural', '30 mL foundation in two listed shades.', 'Listed shades: 410 Warm Tawny and 480 Spiced Toffee.'),
    ('loreal-infallible-total-cover-foundation', 'Infallible Total Cover 24HR Foundation', 'face', 'L''Oréal Paris', 'foundation', 'USA_CANADA', 'Foundation', NULL, '30 mL foundation in three listed shade codes.', 'Listed shade codes: 309, 310 and 312.'),
    ('avour-invisible-coverage-liquid-concealer', 'Invisible Coverage Liquid Concealer', 'face', 'Avour Beauty', 'concealer', 'NIGERIA', 'Concealer', NULL, 'Liquid concealer; a three-piece wholesale offer is listed.', 'Three-piece wholesale offer: KES 1,800 total, equivalent to KES 600 per unit.'),
    ('beauty-creations-flawless-stay-concealer', 'Flawless Stay Full Coverage Concealer', 'face', 'Beauty Creations', 'concealer', 'USA_CANADA', 'Concealer', NULL, 'Full coverage concealer.', NULL),
    ('milani-prime-shield-primer', 'Prime Shield Mattifying + Pore-Minimizing Face Primer', 'face', 'Milani', 'primer', 'USA_CANADA', 'Primer', 'Matte', '20 mL oil-free mattifying and pore-minimizing primer.', 'Oil-free, 20 mL.'),
    ('beauty-creations-cucumber-setting-spray', 'Cucumber Setting Spray', 'face', 'Beauty Creations', 'setting_spray', 'USA_CANADA', 'Setting Spray', NULL, '120 mL setting spray.', '120 mL.'),
    ('beauty-creations-banana-setting-powder', 'Banana Setting Powder', 'face', 'Beauty Creations', 'setting_powder', 'USA_CANADA', 'Setting Powder', NULL, 'Setting powder in Banana shade.', 'Shade: Banana.'),
    ('amuse-smoothie-skin-translucent-baking-powder', 'Smoothie Skin Translucent Baking Powder', 'face', 'Amuse Cosmetics', 'setting_powder', 'USA_CANADA', 'Setting Powder', NULL, 'Translucent baking powder in three listed shades.', 'Listed shades: Dreamy Coconut, Ginger and Cinnamon.'),
    ('beauty-creations-rose-petals-blush-duo', 'Rose Petals Blush Duo', 'face', 'Beauty Creations', 'blush', 'USA_CANADA', 'Blush', 'Shimmer', 'Two-tone blush duo.', 'Colours: Coral Pink and Rose Pink.'),
    ('bella-forever-four-colors-blush-palette', 'Forever Blusher 4-Colors Blush Palette', 'face', 'Bella Forever', 'blush_palette', 'USA_CANADA', 'Blush', NULL, 'Four-colour blush palette.', NULL),
    ('milani-baked-blush-highlight-palette-juicy', 'Baked Blush / Highlight Palette', 'face', 'Milani', 'blush_highlight_palette', 'USA_CANADA', 'Blush & Highlight', NULL, 'Baked blush and highlight palette in Juicy shade.', 'Listed shade: Juicy.'),
    ('beauty-creations-bare-with-me-eyeshadow-palette', 'Bare With Me Eyeshadow Palette', 'eyes', 'Beauty Creations', 'eyeshadow_palette', 'USA_CANADA', 'Eyeshadow', 'Neutral', '12-pan neutral nude eyeshadow palette.', '12-pan neutral nude palette.'),
    ('beauty-creations-angelic-eyeshadow-palette', 'Angelic Eyeshadow Palette', 'eyes', 'Beauty Creations', 'eyeshadow_palette', 'USA_CANADA', 'Eyeshadow', NULL, 'Book-style eyeshadow palette.', 'Book palette.'),
    ('beauty-creations-splash-of-hues-palette', 'Splash of Hues 9-Pan Eyeshadow Palette', 'eyes', 'Beauty Creations', 'eyeshadow_palette', 'USA_CANADA', 'Eyeshadow', 'Colorful', 'Nine-pan palette with blue, teal and yellow tones.', '9-pan palette.'),
    ('beauty-creations-18-pan-face-eye-book-palette', '18-Pan Face & Eye Book Palette', 'eyes', 'Beauty Creations', 'face_eye_palette', 'USA_CANADA', 'Eyeshadow & Face', NULL, '18-pan palette with 15 eyeshadows and three blush/highlight pans.', '15 eyeshadows plus three blush/highlight pans.'),
    ('beauty-creations-storybook-boudoir-palettes', 'Storybook / Boudoir Multi-Pan Eyeshadow Palettes', 'eyes', 'Beauty Creations', 'eyeshadow_palette', 'USA_CANADA', 'Eyeshadow', NULL, 'Multi-pan Storybook / Boudoir eyeshadow palettes.', 'Storybook / Boudoir palette styles.'),
    ('kleancolor-gold-ombre-eyeshadow-palette', 'Gold Ombre 12-Pan Eyeshadow Palette', 'eyes', 'KleanColor', 'eyeshadow_palette', 'USA_CANADA', 'Eyeshadow', 'Shimmer', '12-pan gold ombre eyeshadow palette.', '12 pans.'),
    ('la-girl-four-play-eyeshadow-palettes', '4 Play Eyeshadow Palette', 'eyes', 'L.A. Girl', 'eyeshadow_palette', 'USA_CANADA', 'Eyeshadow', NULL, 'Four-pan eyeshadow palettes in multiple quad options.', 'Multiple 4-pan quad options are listed.'),
    ('covergirl-exhibitionist-liquid-glitter-eyeshadow', 'Exhibitionist Liquid Glitter Eyeshadow', 'eyes', 'CoverGirl', 'liquid_eyeshadow', 'USA_CANADA', 'Liquid Eyeshadow', 'Glitter', 'Liquid glitter eyeshadow in gold/champagne tones.', 'Listed colour family: gold/champagne.'),
    ('milani-liquid-metallic-iridescent-eyeshadow', 'Liquid Metallic / Iridescent Eyeshadow', 'eyes', 'Milani', 'liquid_eyeshadow', 'USA_CANADA', 'Liquid Eyeshadow', 'Metallic', 'Liquid eyeshadow in multiple metallic and iridescent tones.', 'Listed tones: gold, iridescent blue/lilac and rose gold.'),
    ('covergirl-lash-blast-fusion-waterproof-mascara', 'Lash Blast Fusion Waterproof Mascara', 'eyes', 'CoverGirl', 'mascara', 'USA_CANADA', 'Mascara', NULL, 'Waterproof mascara in black.', 'Colour: Black.'),
    ('beauty-creations-brow-pomade', 'Brow Pomade', 'eyes', 'Beauty Creations', 'brow_pomade', 'USA_CANADA', 'Brows', NULL, 'Brow pomade in Dark Brown.', 'Shade: Dark Brown.'),
    ('amuse-two-in-one-pencil-liquid-eyeliner', '2-in-1 Pencil & Liquid Eyeliner', 'eyes', 'Amuse Cosmetics', 'eyeliner', 'USA_CANADA', 'Eyeliner', NULL, 'Dual-format pencil and liquid eyeliner in black.', 'Colour: Black.'),
    ('assorted-colorful-eye-lip-liner-pencils', 'Assorted Colorful Eye / Lip Liner Pencils', 'eyes', NULL, 'liner_pencils', NULL, 'Liner Pencils', 'Matte', 'Assorted rainbow/pastel wooden pencils and a six-shade neutral/red matte lip liner set.', 'Catalogue includes 15+ rainbow/pastel wooden pencils and a six-shade neutral/red matte lip liner set.'),
    ('avour-beauty-matte-lipgloss', 'Matte Lipgloss', 'lips', 'Avour Beauty', 'lip_gloss', 'NIGERIA', 'Lip Gloss', 'Matte', 'Matte lipgloss with Vitamins E and C.', 'Contains Vitamin E and C. Wholesale price listed at KES 699 each; minimum order quantity is not yet confirmed.'),
    ('milani-highly-rated-diamond-lip-gloss', 'Highly Rated Diamond Lip Gloss', 'lips', 'Milani', 'lip_gloss', 'USA_CANADA', 'Lip Gloss', 'Glossy', 'Ultra-clear diamond lip gloss.', 'Ultra-clear finish.'),
    ('covergirl-exhibitionist-cream-lipstick', 'Exhibitionist Cream Lipstick', 'lips', 'CoverGirl', 'lipstick', 'USA_CANADA', 'Lipstick', 'Cream', 'Cream lipstick in nude peach.', 'Colour: Nude peach.'),
    ('kleancolor-adorbs-matte-lipstick', 'Adorbs Matte Lipstick', 'lips', 'KleanColor', 'lipstick', 'USA_CANADA', 'Lipstick', 'Matte', 'Matte lipstick in two listed rose shades.', 'Listed shades: #LS902-08 Desire Rose and #LS902-10 Baroque Rose.'),
    ('kleancolor-sugar-kiss-lip-primer', 'Sugar Kiss Lip Primer Matte', 'lips', 'KleanColor', 'lip_primer', 'USA_CANADA', 'Lip Primer', 'Matte', 'Matte lip primer.', NULL),
    ('kleancolor-symp-honey-lip-balm-mask', 'Symp-Honey Lip Balm / Honey Lip Mask', 'lips', 'KleanColor', 'lip_balm_mask', 'USA_CANADA', 'Lip Care', NULL, 'Honey lip balm / lip mask.', NULL),
    ('the-creme-shop-bt21-chic-stick', 'BT21 Chic Stick Lip + Cheek Essence Stick', 'lips', 'The Crème Shop', 'lip_cheek_stick', 'USA_CANADA', 'Lip & Cheek', NULL, 'Lip and cheek essence stick in Koya and Cooky options.', 'Listed options: Koya and Cooky.'),
    ('la-girl-gel-glow-blacklight-nail-polish', 'Gel Glow Blacklight Nail Polish', 'nails', 'L.A. Girl', 'nail_polish', 'USA_CANADA', 'Nail Polish', 'Glossy', '14 mL blacklight nail polish range.', 'Listed colours: black/topcoat, neon orange and neon red.'),
    ('amuse-youth-goddess-hyaluronic-serum', 'Youth Goddess Hyaluronic Acid Facial Serum', 'skincare', 'Amuse Cosmetics', 'face_serum', 'USA_CANADA', 'Serum', NULL, 'Hyaluronic acid facial serum.', NULL),
    ('perfect-line-swiss-lace-grid-knot-concealer', 'All Lace Grid / Knot Concealer', 'hair-wig-care', 'Perfect Line Swiss', 'lace_concealer', 'USA_CANADA', 'Lace & Wig Care', NULL, '35 mL lace grid / knot concealer in Medium.', '35 mL. Listed shade: Medium.'),
    ('turmeric-charcoal-lace-parting-stick', 'Turmeric & Charcoal Lace / Parting Stick', 'hair-wig-care', NULL, 'lace_parting_stick', NULL, 'Lace & Wig Care', NULL, 'Turmeric and charcoal lace / parting stick in Dark shade.', 'Shade: Dark. Brand and origin were not specified in the supplied catalogue.'),
    ('la-colors-pro-series-single-makeup-brushes', 'Pro Series Single Makeup Brushes', 'tools-accessories', 'L.A. Colors', 'makeup_brush', 'USA_CANADA', 'Brushes', NULL, 'Individual blending, contouring, crease blending and precise eye/brow brushes.', 'Brush types listed: blending and contouring, crease blending, precise eye/brow.'),
    ('beauty-creations-face-jewels-rhinestones', 'Face Jewels Self-Adhesive Rhinestones', 'tools-accessories', 'Beauty Creations', 'face_jewels', 'USA_CANADA', 'Accessories', NULL, 'Self-adhesive clear and multicolour face rhinestones.', 'Options: clear and multicolour.'),
    ('metallic-handle-makeup-brush-set-10-piece', '10-Piece Metallic Handle Makeup Brush Set', 'tools-accessories', NULL, 'makeup_brush_set', NULL, 'Brush Sets', NULL, 'Ten-piece brush set with metallic handles.', 'Handle colours listed: gold, black and purple. Brand and origin were not specified in the supplied catalogue.'),
    ('glitter-handle-makeup-brush-set-6-piece', '6-Piece Glitter Handle Makeup Brush Set with Fan Brush', 'tools-accessories', NULL, 'makeup_brush_set', NULL, 'Brush Sets', NULL, 'Six-piece glitter handle brush set including a fan brush.', 'Brand and origin were not specified in the supplied catalogue.'),
    ('pink-synthetic-makeup-brush-set-holographic-pouch', 'Pink Synthetic Makeup Brush Set with Holographic Pouch', 'tools-accessories', NULL, 'makeup_brush_set', NULL, 'Brush Sets', NULL, 'Pink synthetic brush set with holographic pouch.', 'Brand and origin were not specified in the supplied catalogue.'),
    ('triangle-velvet-setting-powder-puff', 'Triangle Velvet Setting Powder Puff', 'tools-accessories', NULL, 'powder_puff', NULL, 'Application Tools', NULL, 'Black triangle velvet setting powder puff.', 'Colour: Black. Brand and origin were not specified in the supplied catalogue.')
)
INSERT INTO public.products (
    category_id, name, slug, short_description, description, brand,
    product_type, origin, subcategory, finish, status, is_featured
)
SELECT
    categories.id,
    catalogue.name,
    catalogue.slug,
    catalogue.short_description,
    catalogue.description,
    catalogue.brand,
    catalogue.product_type,
    catalogue.origin,
    catalogue.subcategory,
    catalogue.finish,
    'draft',
    false
FROM catalogue
JOIN public.categories
    ON categories.slug = catalogue.category_slug
ON CONFLICT (slug) DO UPDATE
SET
    category_id = EXCLUDED.category_id,
    name = EXCLUDED.name,
    short_description = EXCLUDED.short_description,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    product_type = EXCLUDED.product_type,
    origin = EXCLUDED.origin,
    subcategory = EXCLUDED.subcategory,
    finish = EXCLUDED.finish,
    updated_at = now();

-- 4. Known product variants (only explicitly listed shades/options).
WITH variant_data (product_slug, variant_name, attributes, display_order) AS (
    VALUES
    ('josephines-second-skin-foundation', 'Cameroon', '{"shade":"Cameroon"}'::jsonb, 1),
    ('josephines-second-skin-foundation', '07 Nigeria', '{"shade":"07 Nigeria"}'::jsonb, 2),
    ('josephines-second-skin-foundation', '08 Ethiopia', '{"shade":"08 Ethiopia"}'::jsonb, 3),
    ('josephines-second-skin-foundation', '09 Ghana', '{"shade":"09 Ghana"}'::jsonb, 4),
    ('josephines-second-skin-foundation', '10 Kenya', '{"shade":"10 Kenya"}'::jsonb, 5),
    ('josephines-second-skin-foundation', '3-Pack Wholesale', '{"pack_size":3,"sales_channel":"wholesale"}'::jsonb, 6),

    ('milani-screen-queen-foundation', '410 Warm Tawny', '{"shade":"410 Warm Tawny"}'::jsonb, 1),
    ('milani-screen-queen-foundation', '480 Spiced Toffee', '{"shade":"480 Spiced Toffee"}'::jsonb, 2),
    ('loreal-infallible-total-cover-foundation', '309', '{"shade":"309"}'::jsonb, 1),
    ('loreal-infallible-total-cover-foundation', '310', '{"shade":"310"}'::jsonb, 2),
    ('loreal-infallible-total-cover-foundation', '312', '{"shade":"312"}'::jsonb, 3),
    ('avour-invisible-coverage-liquid-concealer', '3-Pack Wholesale', '{"pack_size":3,"sales_channel":"wholesale"}'::jsonb, 1),
    ('amuse-smoothie-skin-translucent-baking-powder', 'Dreamy Coconut', '{"shade":"Dreamy Coconut"}'::jsonb, 1),
    ('amuse-smoothie-skin-translucent-baking-powder', 'Ginger', '{"shade":"Ginger"}'::jsonb, 2),
    ('amuse-smoothie-skin-translucent-baking-powder', 'Cinnamon', '{"shade":"Cinnamon"}'::jsonb, 3),
    ('milani-baked-blush-highlight-palette-juicy', 'Juicy', '{"shade":"Juicy"}'::jsonb, 1),
    ('covergirl-exhibitionist-liquid-glitter-eyeshadow', 'Gold / Champagne', '{"colour_family":"Gold / Champagne"}'::jsonb, 1),
    ('milani-liquid-metallic-iridescent-eyeshadow', 'Gold', '{"colour":"Gold"}'::jsonb, 1),
    ('milani-liquid-metallic-iridescent-eyeshadow', 'Iridescent Blue / Lilac', '{"colour":"Iridescent Blue / Lilac"}'::jsonb, 2),
    ('milani-liquid-metallic-iridescent-eyeshadow', 'Rose Gold', '{"colour":"Rose Gold"}'::jsonb, 3),
    ('covergirl-lash-blast-fusion-waterproof-mascara', 'Black', '{"colour":"Black"}'::jsonb, 1),
    ('beauty-creations-brow-pomade', 'Dark Brown', '{"shade":"Dark Brown"}'::jsonb, 1),
    ('amuse-two-in-one-pencil-liquid-eyeliner', 'Black', '{"colour":"Black"}'::jsonb, 1),
    ('assorted-colorful-eye-lip-liner-pencils', 'Rainbow / Pastel Wooden Pencils', '{"assortment":"15+ rainbow/pastel pencils"}'::jsonb, 1),
    ('assorted-colorful-eye-lip-liner-pencils', 'Neutral / Red Matte Lip Liner Set', '{"shade_count":6,"finish":"matte"}'::jsonb, 2),
    ('kleancolor-adorbs-matte-lipstick', '#LS902-08 Desire Rose', '{"shade_code":"LS902-08","shade":"Desire Rose"}'::jsonb, 1),
    ('kleancolor-adorbs-matte-lipstick', '#LS902-10 Baroque Rose', '{"shade_code":"LS902-10","shade":"Baroque Rose"}'::jsonb, 2),
    ('the-creme-shop-bt21-chic-stick', 'Koya', '{"character":"Koya"}'::jsonb, 1),
    ('the-creme-shop-bt21-chic-stick', 'Cooky', '{"character":"Cooky"}'::jsonb, 2),
    ('la-girl-gel-glow-blacklight-nail-polish', 'Black / Topcoat', '{"colour":"Black","use":"Topcoat"}'::jsonb, 1),
    ('la-girl-gel-glow-blacklight-nail-polish', 'Neon Orange', '{"colour":"Neon Orange"}'::jsonb, 2),
    ('la-girl-gel-glow-blacklight-nail-polish', 'Neon Red', '{"colour":"Neon Red"}'::jsonb, 3),
    ('perfect-line-swiss-lace-grid-knot-concealer', 'Medium', '{"shade":"Medium"}'::jsonb, 1),
    ('turmeric-charcoal-lace-parting-stick', 'Dark', '{"shade":"Dark"}'::jsonb, 1),
    ('beauty-creations-face-jewels-rhinestones', 'Clear', '{"colour":"Clear"}'::jsonb, 1),
    ('beauty-creations-face-jewels-rhinestones', 'Multicolour', '{"colour":"Multicolour"}'::jsonb, 2),
    ('metallic-handle-makeup-brush-set-10-piece', 'Gold Handles', '{"handle_colour":"Gold"}'::jsonb, 1),
    ('metallic-handle-makeup-brush-set-10-piece', 'Black Handles', '{"handle_colour":"Black"}'::jsonb, 2),
    ('metallic-handle-makeup-brush-set-10-piece', 'Purple Handles', '{"handle_colour":"Purple"}'::jsonb, 3)
)
INSERT INTO public.product_variants (product_id, name, attributes, display_order)
SELECT
    products.id,
    variant_data.variant_name,
    variant_data.attributes,
    variant_data.display_order
FROM variant_data
JOIN public.products ON products.slug = variant_data.product_slug
WHERE NOT EXISTS (
    SELECT 1
    FROM public.product_variants existing
    WHERE existing.product_id = products.id
      AND existing.name = variant_data.variant_name
);

-- 5. Seed only exact, confirmed wholesale bundle prices.
-- Prices remain inaccessible to public visitors under the existing RLS policies.
INSERT INTO public.product_prices (
    product_id, variant_id, currency_code, sales_channel, amount, minimum_quantity
)
SELECT
    products.id,
    variants.id,
    'KES',
    'wholesale',
    price_data.amount,
    1
FROM (
    VALUES
        ('josephines-second-skin-foundation', '3-Pack Wholesale', 5400.00::numeric),
        ('avour-invisible-coverage-liquid-concealer', '3-Pack Wholesale', 1800.00::numeric)
) AS price_data(product_slug, variant_name, amount)
JOIN public.products ON products.slug = price_data.product_slug
JOIN public.product_variants AS variants
    ON variants.product_id = products.id
   AND variants.name = price_data.variant_name
ON CONFLICT (product_id, variant_id, currency_code, sales_channel)
DO UPDATE SET
    amount = EXCLUDED.amount,
    minimum_quantity = EXCLUDED.minimum_quantity,
    updated_at = now();

-- 6. Explicitly document the intentional image/pricing gaps.
COMMENT ON COLUMN public.products.origin IS
    'Product origin classification: USA_CANADA or NIGERIA; NULL where not verified.';

COMMENT ON COLUMN public.products.subcategory IS
    'Shop filtering subcategory, e.g. Foundation, Lip Gloss, Brushes.';

COMMENT ON COLUMN public.products.finish IS
    'Optional product finish/filter label; NULL where not applicable or not verified.';

COMMIT;
