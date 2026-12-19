-- =========================================================
-- BHF COLLECTION
-- Migration 1: Store Foundation
-- =========================================================

-- 1. Supported store currencies
CREATE TABLE public.currencies (
    code text PRIMARY KEY,
    name text NOT NULL,
    symbol text NOT NULL,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT currencies_code_format_check
        CHECK (code ~ '^[A-Z]{3}$')
);

INSERT INTO public.currencies (code, name, symbol)
VALUES
    ('KES', 'Kenyan Shilling', 'KSh'),
    ('USD', 'US Dollar', '$'),
    ('CAD', 'Canadian Dollar', 'CA$'),
    ('GBP', 'British Pound', '£'),
    ('EUR', 'Euro', '€');


-- 2. Product categories
CREATE TABLE public.categories (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    parent_id uuid REFERENCES public.categories(id)
        ON DELETE SET NULL,
    name text NOT NULL,
    slug text NOT NULL UNIQUE,
    description text,
    image_url text,
    is_active boolean NOT NULL DEFAULT true,
    display_order integer NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT categories_name_length_check
        CHECK (char_length(btrim(name)) BETWEEN 2 AND 100),

    CONSTRAINT categories_slug_format_check
        CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),

    CONSTRAINT categories_display_order_check
        CHECK (display_order >= 0),

    CONSTRAINT categories_not_own_parent_check
        CHECK (parent_id IS NULL OR parent_id <> id)
);


-- 3. Products
CREATE TABLE public.products (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id uuid REFERENCES public.categories(id)
        ON DELETE SET NULL,
    name text NOT NULL,
    slug text NOT NULL UNIQUE,
    short_description text,
    description text,
    brand text,
    product_type text,
    status text NOT NULL DEFAULT 'draft',
    is_featured boolean NOT NULL DEFAULT false,
    seo_title text,
    seo_description text,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT products_name_length_check
        CHECK (char_length(btrim(name)) BETWEEN 2 AND 200),

    CONSTRAINT products_slug_format_check
        CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),

    CONSTRAINT products_status_check
        CHECK (status IN ('draft', 'active', 'archived')),

    CONSTRAINT products_description_length_check
        CHECK (description IS NULL OR char_length(description) <= 10000)
);


-- 4. Product images
CREATE TABLE public.product_images (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id uuid NOT NULL REFERENCES public.products(id)
        ON DELETE CASCADE,
    image_url text NOT NULL,
    alt_text text,
    display_order integer NOT NULL DEFAULT 0,
    is_primary boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT product_images_url_check
        CHECK (char_length(btrim(image_url)) BETWEEN 1 AND 2048),

    CONSTRAINT product_images_display_order_check
        CHECK (display_order >= 0)
);

CREATE INDEX product_images_product_order_idx
    ON public.product_images(product_id, display_order);

CREATE UNIQUE INDEX product_images_one_primary_per_product_idx
    ON public.product_images(product_id)
    WHERE is_primary = true;


-- 5. Product variants
-- Examples: lipstick shades, wig lengths, lace types and textures.
CREATE TABLE public.product_variants (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id uuid NOT NULL REFERENCES public.products(id)
        ON DELETE CASCADE,
    sku text UNIQUE,
    name text NOT NULL,
    attributes jsonb NOT NULL DEFAULT '{}'::jsonb,
    is_active boolean NOT NULL DEFAULT true,
    display_order integer NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT product_variants_name_length_check
        CHECK (char_length(btrim(name)) BETWEEN 1 AND 150),

    CONSTRAINT product_variants_attributes_object_check
        CHECK (jsonb_typeof(attributes) = 'object'),

    CONSTRAINT product_variants_display_order_check
        CHECK (display_order >= 0),

    CONSTRAINT product_variants_product_id_id_unique
        UNIQUE (product_id, id)
);

CREATE INDEX product_variants_product_idx
    ON public.product_variants(product_id);


-- 6. Product prices
-- Supports retail and wholesale prices in multiple currencies.
-- A NULL variant_id represents the base product price.
CREATE TABLE public.product_prices (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id uuid NOT NULL REFERENCES public.products(id)
        ON DELETE CASCADE,
    variant_id uuid,
    currency_code text NOT NULL REFERENCES public.currencies(code),
    sales_channel text NOT NULL,
    amount numeric(12,2) NOT NULL,
    minimum_quantity integer NOT NULL DEFAULT 1,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT product_prices_variant_product_fk
        FOREIGN KEY (product_id, variant_id)
        REFERENCES public.product_variants(product_id, id)
        ON DELETE CASCADE,

    CONSTRAINT product_prices_channel_check
        CHECK (sales_channel IN ('retail', 'wholesale')),

    CONSTRAINT product_prices_amount_check
        CHECK (amount >= 0),

    CONSTRAINT product_prices_minimum_quantity_check
        CHECK (minimum_quantity >= 1),

    CONSTRAINT product_prices_unique
        UNIQUE NULLS NOT DISTINCT
        (product_id, variant_id, currency_code, sales_channel)
);

CREATE INDEX product_prices_product_idx
    ON public.product_prices(product_id);

CREATE INDEX product_prices_currency_channel_idx
    ON public.product_prices(currency_code, sales_channel);


-- 7. Row Level Security
ALTER TABLE public.currencies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_prices ENABLE ROW LEVEL SECURITY;


-- Public visitors can see active currencies.
CREATE POLICY "Public can view active currencies"
ON public.currencies
FOR SELECT
TO anon, authenticated
USING (is_active = true);


-- Public visitors can see active categories.
CREATE POLICY "Public can view active categories"
ON public.categories
FOR SELECT
TO anon, authenticated
USING (is_active = true);


-- Public visitors can see active products.
CREATE POLICY "Public can view active products"
ON public.products
FOR SELECT
TO anon, authenticated
USING (status = 'active');


-- Public visitors can see images belonging to active products.
CREATE POLICY "Public can view active product images"
ON public.product_images
FOR SELECT
TO anon, authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.products
        WHERE products.id = product_images.product_id
        AND products.status = 'active'
    )
);


-- Public visitors can see active variants of active products.
CREATE POLICY "Public can view active product variants"
ON public.product_variants
FOR SELECT
TO anon, authenticated
USING (
    is_active = true
    AND EXISTS (
        SELECT 1
        FROM public.products
        WHERE products.id = product_variants.product_id
        AND products.status = 'active'
    )
);


-- Public visitors can see RETAIL prices only.
-- Wholesale prices remain inaccessible until approved-account
-- permissions are implemented in a later migration.
CREATE POLICY "Public can view active retail prices"
ON public.product_prices
FOR SELECT
TO anon, authenticated
USING (
    sales_channel = 'retail'
    AND EXISTS (
        SELECT 1
        FROM public.products
        WHERE products.id = product_prices.product_id
        AND products.status = 'active'
    )
);


-- 8. Restrict public write access.
-- Catalogue changes will be handled through secured server-side
-- administration after staff permissions are implemented.

REVOKE ALL ON TABLE public.currencies
    FROM anon, authenticated;

REVOKE ALL ON TABLE public.categories
    FROM anon, authenticated;

REVOKE ALL ON TABLE public.products
    FROM anon, authenticated;

REVOKE ALL ON TABLE public.product_images
    FROM anon, authenticated;

REVOKE ALL ON TABLE public.product_variants
    FROM anon, authenticated;

REVOKE ALL ON TABLE public.product_prices
    FROM anon, authenticated;


-- Restore read access, with RLS controlling visible records.
GRANT SELECT ON TABLE public.currencies
    TO anon, authenticated;

GRANT SELECT ON TABLE public.categories
    TO anon, authenticated;

GRANT SELECT ON TABLE public.products
    TO anon, authenticated;

GRANT SELECT ON TABLE public.product_images
    TO anon, authenticated;

GRANT SELECT ON TABLE public.product_variants
    TO anon, authenticated;

GRANT SELECT ON TABLE public.product_prices
    TO anon, authenticated;


-- 9. Documentation
COMMENT ON TABLE public.currencies IS
    'Currencies supported by the BHF COLLECTION storefront.';

COMMENT ON TABLE public.categories IS
    'Hierarchical product categories for the BHF COLLECTION catalogue.';

COMMENT ON TABLE public.products IS
    'Products sold by BHF COLLECTION.';

COMMENT ON TABLE public.product_images IS
    'Images associated with catalogue products.';

COMMENT ON TABLE public.product_variants IS
    'Product options such as makeup shades, wig lengths and textures.';

COMMENT ON TABLE public.product_prices IS
    'Retail and wholesale product prices by currency and variant.';
