-- ============================================================
-- BHF COLLECTION
-- Migration: Activate 42 seeded products, starter KES retail
-- prices, initial stock, and studio product photography paths
-- ============================================================

BEGIN;

-- 1. Activate the 42 seeded catalogue products and highlight 4 featured signatures.
WITH starter_catalogue (
    slug, retail_kes, image_url, alt_text, is_featured
) AS (
    VALUES
    ('josephines-second-skin-foundation', 2200.00::numeric, '/images/products/foundation-luxe.webp', 'Second Skin Longwear Foundation studio bottles on alabaster stone', true),
    ('milani-screen-queen-foundation', 2600.00::numeric, '/images/products/foundation-luxe.webp', 'Screen Queen Natural Finish Foundation luxury glass bottles', false),
    ('loreal-infallible-total-cover-foundation', 2400.00::numeric, '/images/products/foundation-luxe.webp', 'Infallible Total Cover 24HR Foundation studio bottles', false),
    ('avour-invisible-coverage-liquid-concealer', 850.00::numeric, '/images/products/complexion-prep.webp', 'Invisible Coverage Liquid Concealer and complexion prep set', false),
    ('beauty-creations-flawless-stay-concealer', 1200.00::numeric, '/images/products/complexion-prep.webp', 'Flawless Stay Full Coverage Concealer studio still life', false),
    ('milani-prime-shield-primer', 2100.00::numeric, '/images/products/complexion-prep.webp', 'Prime Shield Mattifying Face Primer on warm ivory marble', false),
    ('beauty-creations-cucumber-setting-spray', 1450.00::numeric, '/images/products/complexion-prep.webp', 'Cucumber Setting Spray frosted mist bottle on cream marble', false),
    ('beauty-creations-banana-setting-powder', 1350.00::numeric, '/images/products/complexion-prep.webp', 'Banana Setting Powder open studio jar on marble', false),
    ('amuse-smoothie-skin-translucent-baking-powder', 950.00::numeric, '/images/products/complexion-prep.webp', 'Smoothie Skin Translucent Baking Powder luxury jar', false),
    ('beauty-creations-rose-petals-blush-duo', 1250.00::numeric, '/images/products/blush-palette.webp', 'Rose Petals Blush Duo sculpted shimmer compact on travertine', false),
    ('bella-forever-four-colors-blush-palette', 1150.00::numeric, '/images/products/blush-palette.webp', 'Forever Blusher 4-Colors Blush Palette studio photography', false),
    ('milani-baked-blush-highlight-palette-juicy', 2350.00::numeric, '/images/products/blush-palette.webp', 'Baked Blush and Highlight Palette on warm cream stone', false),
    ('beauty-creations-bare-with-me-eyeshadow-palette', 2400.00::numeric, '/images/products/eyeshadow-palette.webp', 'Bare With Me 12-Pan Eyeshadow Palette on alabaster stone', true),
    ('beauty-creations-angelic-eyeshadow-palette', 2650.00::numeric, '/images/products/eyeshadow-palette.webp', 'Angelic Book-Style Eyeshadow Palette studio still life', false),
    ('beauty-creations-splash-of-hues-palette', 1850.00::numeric, '/images/products/eyeshadow-palette.webp', 'Splash of Hues 9-Pan Eyeshadow Palette studio view', false),
    ('beauty-creations-18-pan-face-eye-book-palette', 2950.00::numeric, '/images/products/eyeshadow-palette.webp', '18-Pan Face and Eye Book Palette on warm ivory stone', false),
    ('beauty-creations-storybook-boudoir-palettes', 2800.00::numeric, '/images/products/eyeshadow-palette.webp', 'Storybook and Boudoir Multi-Pan Eyeshadow Palettes', false),
    ('kleancolor-gold-ombre-eyeshadow-palette', 1550.00::numeric, '/images/products/eyeshadow-palette.webp', 'Gold Ombre 12-Pan Eyeshadow Palette luxury flat lay', false),
    ('la-girl-four-play-eyeshadow-palettes', 1200.00::numeric, '/images/products/eyeshadow-palette.webp', '4 Play Eyeshadow Palette editorial still life', false),
    ('covergirl-exhibitionist-liquid-glitter-eyeshadow', 1450.00::numeric, '/images/products/eye-glam.webp', 'Exhibitionist Liquid Glitter Eyeshadow champagne gold vials', false),
    ('milani-liquid-metallic-iridescent-eyeshadow', 1750.00::numeric, '/images/products/eye-glam.webp', 'Liquid Metallic Iridescent Eyeshadow studio tubes', false),
    ('covergirl-lash-blast-fusion-waterproof-mascara', 1650.00::numeric, '/images/products/eye-glam.webp', 'Lash Blast Fusion Waterproof Mascara sleek obsidian wand', false),
    ('beauty-creations-brow-pomade', 1100.00::numeric, '/images/products/eye-glam.webp', 'Brow Pomade dark brown glass pot on warm marble', false),
    ('amuse-two-in-one-pencil-liquid-eyeliner', 750.00::numeric, '/images/products/eye-glam.webp', '2-in-1 Pencil and Liquid Eyeliner matte black pen', false),
    ('assorted-colorful-eye-lip-liner-pencils', 650.00::numeric, '/images/products/eye-glam.webp', 'Assorted Eye and Lip Liner Pencils editorial still life', false),
    ('avour-beauty-matte-lipgloss', 950.00::numeric, '/images/products/lip-collection.webp', 'Avour Beauty Matte Lipgloss luxury lip still life', false),
    ('milani-highly-rated-diamond-lip-gloss', 1750.00::numeric, '/images/products/lip-collection.webp', 'Highly Rated Diamond Lip Gloss crystal shine tube on stone', true),
    ('covergirl-exhibitionist-cream-lipstick', 1350.00::numeric, '/images/products/lip-collection.webp', 'Exhibitionist Cream Lipstick sculpted gold case on ivory stone', false),
    ('kleancolor-adorbs-matte-lipstick', 850.00::numeric, '/images/products/lip-collection.webp', 'Adorbs Matte Lipstick rose shades on alabaster pedestal', false),
    ('kleancolor-sugar-kiss-lip-primer', 800.00::numeric, '/images/products/lip-collection.webp', 'Sugar Kiss Lip Primer Matte studio lip care set', false),
    ('kleancolor-symp-honey-lip-balm-mask', 850.00::numeric, '/images/products/lip-collection.webp', 'Symp-Honey Lip Balm and Mask glass jar on cream stone', false),
    ('the-creme-shop-bt21-chic-stick', 1450.00::numeric, '/images/products/lip-collection.webp', 'BT21 Chic Stick Lip and Cheek Essence Stick', false),
    ('la-girl-gel-glow-blacklight-nail-polish', 750.00::numeric, '/images/products/nails-skincare.webp', 'Gel Glow Blacklight Nail Polish glossy bottles on travertine', false),
    ('amuse-youth-goddess-hyaluronic-serum', 1250.00::numeric, '/images/products/nails-skincare.webp', 'Youth Goddess Hyaluronic Acid Facial Serum dropper bottle', false),
    ('perfect-line-swiss-lace-grid-knot-concealer', 2100.00::numeric, '/images/products/lace-wig-care.webp', 'All Lace Grid and Knot Concealer salon bottle on travertine', true),
    ('turmeric-charcoal-lace-parting-stick', 1150.00::numeric, '/images/products/lace-wig-care.webp', 'Turmeric and Charcoal Lace Parting Stick on cream stone', false),
    ('la-colors-pro-series-single-makeup-brushes', 750.00::numeric, '/images/products/brushes-tools.webp', 'Pro Series Single Makeup Brushes metallic gold and matte black', false),
    ('beauty-creations-face-jewels-rhinestones', 650.00::numeric, '/images/products/brushes-tools.webp', 'Face Jewels Self-Adhesive Rhinestones on warm cotton stone', false),
    ('metallic-handle-makeup-brush-set-10-piece', 2450.00::numeric, '/images/products/brushes-tools.webp', '10-Piece Metallic Handle Makeup Brush Set studio flat lay', false),
    ('glitter-handle-makeup-brush-set-6-piece', 1650.00::numeric, '/images/products/brushes-tools.webp', '6-Piece Glitter Handle Makeup Brush Set with Fan Brush', false),
    ('pink-synthetic-makeup-brush-set-holographic-pouch', 1950.00::numeric, '/images/products/brushes-tools.webp', 'Pink Synthetic Makeup Brush Set with Holographic Pouch', false),
    ('triangle-velvet-setting-powder-puff', 450.00::numeric, '/images/products/brushes-tools.webp', 'Triangle Velvet Setting Powder Puff in jet black velvet', false)
)
UPDATE public.products AS p
SET
    status = 'active',
    is_featured = sc.is_featured,
    updated_at = now()
FROM starter_catalogue AS sc
WHERE p.slug = sc.slug;

-- 2. Insert starter KES retail prices (idempotent: never overwrites confirmed prices).
WITH starter_prices (slug, retail_kes) AS (
    VALUES
    ('josephines-second-skin-foundation', 2200.00::numeric),
    ('milani-screen-queen-foundation', 2600.00::numeric),
    ('loreal-infallible-total-cover-foundation', 2400.00::numeric),
    ('avour-invisible-coverage-liquid-concealer', 850.00::numeric),
    ('beauty-creations-flawless-stay-concealer', 1200.00::numeric),
    ('milani-prime-shield-primer', 2100.00::numeric),
    ('beauty-creations-cucumber-setting-spray', 1450.00::numeric),
    ('beauty-creations-banana-setting-powder', 1350.00::numeric),
    ('amuse-smoothie-skin-translucent-baking-powder', 950.00::numeric),
    ('beauty-creations-rose-petals-blush-duo', 1250.00::numeric),
    ('bella-forever-four-colors-blush-palette', 1150.00::numeric),
    ('milani-baked-blush-highlight-palette-juicy', 2350.00::numeric),
    ('beauty-creations-bare-with-me-eyeshadow-palette', 2400.00::numeric),
    ('beauty-creations-angelic-eyeshadow-palette', 2650.00::numeric),
    ('beauty-creations-splash-of-hues-palette', 1850.00::numeric),
    ('beauty-creations-18-pan-face-eye-book-palette', 2950.00::numeric),
    ('beauty-creations-storybook-boudoir-palettes', 2800.00::numeric),
    ('kleancolor-gold-ombre-eyeshadow-palette', 1550.00::numeric),
    ('la-girl-four-play-eyeshadow-palettes', 1200.00::numeric),
    ('covergirl-exhibitionist-liquid-glitter-eyeshadow', 1450.00::numeric),
    ('milani-liquid-metallic-iridescent-eyeshadow', 1750.00::numeric),
    ('covergirl-lash-blast-fusion-waterproof-mascara', 1650.00::numeric),
    ('beauty-creations-brow-pomade', 1100.00::numeric),
    ('amuse-two-in-one-pencil-liquid-eyeliner', 750.00::numeric),
    ('assorted-colorful-eye-lip-liner-pencils', 650.00::numeric),
    ('avour-beauty-matte-lipgloss', 950.00::numeric),
    ('milani-highly-rated-diamond-lip-gloss', 1750.00::numeric),
    ('covergirl-exhibitionist-cream-lipstick', 1350.00::numeric),
    ('kleancolor-adorbs-matte-lipstick', 850.00::numeric),
    ('kleancolor-sugar-kiss-lip-primer', 800.00::numeric),
    ('kleancolor-symp-honey-lip-balm-mask', 850.00::numeric),
    ('the-creme-shop-bt21-chic-stick', 1450.00::numeric),
    ('la-girl-gel-glow-blacklight-nail-polish', 750.00::numeric),
    ('amuse-youth-goddess-hyaluronic-serum', 1250.00::numeric),
    ('perfect-line-swiss-lace-grid-knot-concealer', 2100.00::numeric),
    ('turmeric-charcoal-lace-parting-stick', 1150.00::numeric),
    ('la-colors-pro-series-single-makeup-brushes', 750.00::numeric),
    ('beauty-creations-face-jewels-rhinestones', 650.00::numeric),
    ('metallic-handle-makeup-brush-set-10-piece', 2450.00::numeric),
    ('glitter-handle-makeup-brush-set-6-piece', 1650.00::numeric),
    ('pink-synthetic-makeup-brush-set-holographic-pouch', 1950.00::numeric),
    ('triangle-velvet-setting-powder-puff', 450.00::numeric)
)
INSERT INTO public.product_prices (
    product_id, variant_id, currency_code, sales_channel, amount, minimum_quantity
)
SELECT
    p.id,
    NULL,
    'KES',
    'retail',
    sp.retail_kes,
    1
FROM starter_prices AS sp
JOIN public.products AS p
    ON p.slug = sp.slug
ON CONFLICT (product_id, variant_id, currency_code, sales_channel) DO NOTHING;

-- 3. Insert initial base inventory rows (quantity_on_hand = 25, idempotent).
INSERT INTO public.inventory (
    product_id, variant_id, quantity_on_hand, quantity_reserved, reorder_level
)
SELECT
    p.id,
    NULL,
    25,
    0,
    5
FROM public.products AS p
WHERE p.status = 'active'
ON CONFLICT (product_id, variant_id) DO NOTHING;

-- 4. Insert primary studio product images for each seeded product (idempotent).
WITH starter_images (slug, image_url, alt_text) AS (
    VALUES
    ('josephines-second-skin-foundation', '/images/products/foundation-luxe.webp', 'Second Skin Longwear Foundation studio bottles on alabaster stone'),
    ('milani-screen-queen-foundation', '/images/products/foundation-luxe.webp', 'Screen Queen Natural Finish Foundation luxury glass bottles'),
    ('loreal-infallible-total-cover-foundation', '/images/products/foundation-luxe.webp', 'Infallible Total Cover 24HR Foundation studio bottles'),
    ('avour-invisible-coverage-liquid-concealer', '/images/products/complexion-prep.webp', 'Invisible Coverage Liquid Concealer and complexion prep set'),
    ('beauty-creations-flawless-stay-concealer', '/images/products/complexion-prep.webp', 'Flawless Stay Full Coverage Concealer studio still life'),
    ('milani-prime-shield-primer', '/images/products/complexion-prep.webp', 'Prime Shield Mattifying Face Primer on warm ivory marble'),
    ('beauty-creations-cucumber-setting-spray', '/images/products/complexion-prep.webp', 'Cucumber Setting Spray frosted mist bottle on cream marble'),
    ('beauty-creations-banana-setting-powder', '/images/products/complexion-prep.webp', 'Banana Setting Powder open studio jar on marble'),
    ('amuse-smoothie-skin-translucent-baking-powder', '/images/products/complexion-prep.webp', 'Smoothie Skin Translucent Baking Powder luxury jar'),
    ('beauty-creations-rose-petals-blush-duo', '/images/products/blush-palette.webp', 'Rose Petals Blush Duo sculpted shimmer compact on travertine'),
    ('bella-forever-four-colors-blush-palette', '/images/products/blush-palette.webp', 'Forever Blusher 4-Colors Blush Palette studio photography'),
    ('milani-baked-blush-highlight-palette-juicy', '/images/products/blush-palette.webp', 'Baked Blush and Highlight Palette on warm cream stone'),
    ('beauty-creations-bare-with-me-eyeshadow-palette', '/images/products/eyeshadow-palette.webp', 'Bare With Me 12-Pan Eyeshadow Palette on alabaster stone'),
    ('beauty-creations-angelic-eyeshadow-palette', '/images/products/eyeshadow-palette.webp', 'Angelic Book-Style Eyeshadow Palette studio still life'),
    ('beauty-creations-splash-of-hues-palette', '/images/products/eyeshadow-palette.webp', 'Splash of Hues 9-Pan Eyeshadow Palette studio view'),
    ('beauty-creations-18-pan-face-eye-book-palette', '/images/products/eyeshadow-palette.webp', '18-Pan Face and Eye Book Palette on warm ivory stone'),
    ('beauty-creations-storybook-boudoir-palettes', '/images/products/eyeshadow-palette.webp', 'Storybook and Boudoir Multi-Pan Eyeshadow Palettes'),
    ('kleancolor-gold-ombre-eyeshadow-palette', '/images/products/eyeshadow-palette.webp', 'Gold Ombre 12-Pan Eyeshadow Palette luxury flat lay'),
    ('la-girl-four-play-eyeshadow-palettes', '/images/products/eyeshadow-palette.webp', '4 Play Eyeshadow Palette editorial still life'),
    ('covergirl-exhibitionist-liquid-glitter-eyeshadow', '/images/products/eye-glam.webp', 'Exhibitionist Liquid Glitter Eyeshadow champagne gold vials'),
    ('milani-liquid-metallic-iridescent-eyeshadow', '/images/products/eye-glam.webp', 'Liquid Metallic Iridescent Eyeshadow studio tubes'),
    ('covergirl-lash-blast-fusion-waterproof-mascara', '/images/products/eye-glam.webp', 'Lash Blast Fusion Waterproof Mascara sleek obsidian wand'),
    ('beauty-creations-brow-pomade', '/images/products/eye-glam.webp', 'Brow Pomade dark brown glass pot on warm marble'),
    ('amuse-two-in-one-pencil-liquid-eyeliner', '/images/products/eye-glam.webp', '2-in-1 Pencil and Liquid Eyeliner matte black pen'),
    ('assorted-colorful-eye-lip-liner-pencils', '/images/products/eye-glam.webp', 'Assorted Eye and Lip Liner Pencils editorial still life'),
    ('avour-beauty-matte-lipgloss', '/images/products/lip-collection.webp', 'Avour Beauty Matte Lipgloss luxury lip still life'),
    ('milani-highly-rated-diamond-lip-gloss', '/images/products/lip-collection.webp', 'Highly Rated Diamond Lip Gloss crystal shine tube on stone'),
    ('covergirl-exhibitionist-cream-lipstick', '/images/products/lip-collection.webp', 'Exhibitionist Cream Lipstick sculpted gold case on ivory stone'),
    ('kleancolor-adorbs-matte-lipstick', '/images/products/lip-collection.webp', 'Adorbs Matte Lipstick rose shades on alabaster pedestal'),
    ('kleancolor-sugar-kiss-lip-primer', '/images/products/lip-collection.webp', 'Sugar Kiss Lip Primer Matte studio lip care set'),
    ('kleancolor-symp-honey-lip-balm-mask', '/images/products/lip-collection.webp', 'Symp-Honey Lip Balm and Mask glass jar on cream stone'),
    ('the-creme-shop-bt21-chic-stick', '/images/products/lip-collection.webp', 'BT21 Chic Stick Lip and Cheek Essence Stick'),
    ('la-girl-gel-glow-blacklight-nail-polish', '/images/products/nails-skincare.webp', 'Gel Glow Blacklight Nail Polish glossy bottles on travertine'),
    ('amuse-youth-goddess-hyaluronic-serum', '/images/products/nails-skincare.webp', 'Youth Goddess Hyaluronic Acid Facial Serum dropper bottle'),
    ('perfect-line-swiss-lace-grid-knot-concealer', '/images/products/lace-wig-care.webp', 'All Lace Grid and Knot Concealer salon bottle on travertine'),
    ('turmeric-charcoal-lace-parting-stick', '/images/products/lace-wig-care.webp', 'Turmeric and Charcoal Lace Parting Stick on cream stone'),
    ('la-colors-pro-series-single-makeup-brushes', '/images/products/brushes-tools.webp', 'Pro Series Single Makeup Brushes metallic gold and matte black'),
    ('beauty-creations-face-jewels-rhinestones', '/images/products/brushes-tools.webp', 'Face Jewels Self-Adhesive Rhinestones on warm cotton stone'),
    ('metallic-handle-makeup-brush-set-10-piece', '/images/products/brushes-tools.webp', '10-Piece Metallic Handle Makeup Brush Set studio flat lay'),
    ('glitter-handle-makeup-brush-set-6-piece', '/images/products/brushes-tools.webp', '6-Piece Glitter Handle Makeup Brush Set with Fan Brush'),
    ('pink-synthetic-makeup-brush-set-holographic-pouch', '/images/products/brushes-tools.webp', 'Pink Synthetic Makeup Brush Set with Holographic Pouch'),
    ('triangle-velvet-setting-powder-puff', '/images/products/brushes-tools.webp', 'Triangle Velvet Setting Powder Puff in jet black velvet')
)
INSERT INTO public.product_images (
    product_id, image_url, alt_text, display_order, is_primary
)
SELECT
    p.id,
    si.image_url,
    si.alt_text,
    0,
    true
FROM starter_images AS si
JOIN public.products AS p
    ON p.slug = si.slug
WHERE NOT EXISTS (
    SELECT 1
    FROM public.product_images AS existing
    WHERE existing.product_id = p.id
      AND existing.is_primary = true
);

-- 5. Assign matching category cover imagery.
UPDATE public.categories AS c
SET image_url = v.image_url
FROM (
    VALUES
        ('face', '/images/products/foundation-luxe.webp'),
        ('eyes', '/images/products/eyeshadow-palette.webp'),
        ('lips', '/images/products/lip-collection.webp'),
        ('nails', '/images/products/nails-skincare.webp'),
        ('skincare', '/images/products/nails-skincare.webp'),
        ('hair-wig-care', '/images/products/lace-wig-care.webp'),
        ('tools-accessories', '/images/products/brushes-tools.webp'),
        ('bundles-deals', '/images/products/blush-palette.webp'),
        ('wholesale-hub', '/images/products/complexion-prep.webp')
) AS v(slug, image_url)
WHERE c.slug = v.slug
  AND (c.image_url IS NULL OR btrim(c.image_url) = '');

COMMIT;
