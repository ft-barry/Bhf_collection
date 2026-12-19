
-- =========================================================
-- BHF COLLECTION
-- Migration 2: Customer Accounts and Wholesale Approval
-- =========================================================

-- 1. Staff roles
CREATE TYPE public.staff_role AS ENUM (
    'owner',
    'manager',
    'catalogue_inventory',
    'fulfilment'
);

CREATE TABLE public.staff_members (
    user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    role public.staff_role NOT NULL,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.staff_members ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.staff_members FROM anon, authenticated;


-- 2. Customer profiles
CREATE TABLE public.profiles (
    id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name text,
    phone text,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT profiles_name_length_check
        CHECK (
            full_name IS NULL
            OR char_length(btrim(full_name)) BETWEEN 2 AND 150
        ),

    CONSTRAINT profiles_phone_length_check
        CHECK (
            phone IS NULL
            OR char_length(btrim(phone)) BETWEEN 5 AND 30
        )
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Customers can view their own profile"
ON public.profiles
FOR SELECT TO authenticated
USING (id = (SELECT auth.uid()));

CREATE POLICY "Customers can update their own profile"
ON public.profiles
FOR UPDATE TO authenticated
USING (id = (SELECT auth.uid()))
WITH CHECK (id = (SELECT auth.uid()));

REVOKE ALL ON public.profiles FROM anon, authenticated;

GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE (full_name, phone) ON public.profiles TO authenticated;


-- 3. Automatically create customer profiles
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name)
    VALUES (
        NEW.id,
        NULLIF(BTRIM(NEW.raw_user_meta_data ->> 'full_name'), '')
    )
    ON CONFLICT (id) DO NOTHING;

    RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user();


-- Create profiles for existing users
INSERT INTO public.profiles (id, full_name)
SELECT
    id,
    NULLIF(BTRIM(raw_user_meta_data ->> 'full_name'), '')
FROM auth.users
ON CONFLICT (id) DO NOTHING;


-- 4. Customer addresses
CREATE TABLE public.addresses (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    recipient_name text NOT NULL,
    phone text NOT NULL,
    address_line_1 text NOT NULL,
    address_line_2 text,
    city text NOT NULL,
    region text,
    postal_code text,
    country_code text NOT NULL,
    delivery_instructions text,
    is_default boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT addresses_country_code_check
        CHECK (country_code ~ '^[A-Z]{2}$'),

    CONSTRAINT addresses_recipient_length_check
        CHECK (char_length(btrim(recipient_name)) BETWEEN 2 AND 150),

    CONSTRAINT addresses_line_1_length_check
        CHECK (char_length(btrim(address_line_1)) BETWEEN 3 AND 200),

    CONSTRAINT addresses_city_length_check
        CHECK (char_length(btrim(city)) BETWEEN 2 AND 100),

    CONSTRAINT addresses_phone_length_check
        CHECK (char_length(btrim(phone)) BETWEEN 5 AND 30)
);

CREATE INDEX addresses_user_id_idx
    ON public.addresses(user_id);

CREATE UNIQUE INDEX addresses_one_default_per_user_idx
    ON public.addresses(user_id)
    WHERE is_default = true;

ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Customers can view their own addresses"
ON public.addresses
FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()));

CREATE POLICY "Customers can add their own addresses"
ON public.addresses
FOR INSERT TO authenticated
WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Customers can update their own addresses"
ON public.addresses
FOR UPDATE TO authenticated
USING (user_id = (SELECT auth.uid()))
WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Customers can delete their own addresses"
ON public.addresses
FOR DELETE TO authenticated
USING (user_id = (SELECT auth.uid()));

REVOKE ALL ON public.addresses FROM anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
ON public.addresses TO authenticated;


-- 5. Wholesale applications
CREATE TABLE public.wholesale_applications (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    business_name text NOT NULL,
    business_email text NOT NULL,
    business_phone text NOT NULL,
    country_code text NOT NULL,
    business_website text,
    registration_number text,
    estimated_monthly_order_value numeric(12,2),
    estimated_monthly_order_currency_code text
        REFERENCES public.currencies(code),
    message text,
    status text NOT NULL DEFAULT 'pending',
    reviewed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    reviewed_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT wholesale_business_name_check
        CHECK (char_length(btrim(business_name)) BETWEEN 2 AND 200),

    CONSTRAINT wholesale_email_check
        CHECK (char_length(btrim(business_email)) BETWEEN 3 AND 254),

    CONSTRAINT wholesale_phone_check
        CHECK (char_length(btrim(business_phone)) BETWEEN 5 AND 30),

    CONSTRAINT wholesale_country_code_check
        CHECK (country_code ~ '^[A-Z]{2}$'),

    CONSTRAINT wholesale_status_check
        CHECK (status IN ('pending', 'approved', 'rejected')),

    CONSTRAINT wholesale_estimated_value_check
        CHECK (
            (
                estimated_monthly_order_value IS NULL
                AND estimated_monthly_order_currency_code IS NULL
            )
            OR
            (
                estimated_monthly_order_value >= 0
                AND estimated_monthly_order_currency_code IS NOT NULL
            )
        ),

    CONSTRAINT wholesale_review_consistency_check
        CHECK (
            (
                status = 'pending'
                AND reviewed_by IS NULL
                AND reviewed_at IS NULL
            )
            OR
            (
                status IN ('approved', 'rejected')
                AND reviewed_by IS NOT NULL
                AND reviewed_at IS NOT NULL
            )
        )
);

CREATE INDEX wholesale_applications_user_id_idx
    ON public.wholesale_applications(user_id);

CREATE INDEX wholesale_applications_status_idx
    ON public.wholesale_applications(status);

CREATE UNIQUE INDEX wholesale_one_pending_application_per_user_idx
    ON public.wholesale_applications(user_id)
    WHERE status = 'pending';

ALTER TABLE public.wholesale_applications ENABLE ROW LEVEL SECURITY;


-- 6. Active staff authorization helper
CREATE OR REPLACE FUNCTION public.is_active_staff()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.staff_members AS staff
        WHERE staff.user_id = (SELECT auth.uid())
          AND staff.is_active = true
    );
$$;

REVOKE ALL ON FUNCTION public.is_active_staff() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_active_staff() TO authenticated;


-- 7. Wholesale approval authorization helper
CREATE OR REPLACE FUNCTION public.can_review_wholesale_applications()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.staff_members AS staff
        WHERE staff.user_id = (SELECT auth.uid())
          AND staff.is_active = true
          AND staff.role IN ('owner', 'manager')
    );
$$;

REVOKE ALL ON FUNCTION public.can_review_wholesale_applications()
FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.can_review_wholesale_applications()
TO authenticated;


-- 8. Approved wholesale customer helper
CREATE OR REPLACE FUNCTION public.is_approved_wholesale_customer()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.wholesale_applications AS applications
        WHERE applications.user_id = (SELECT auth.uid())
          AND applications.status = 'approved'
    );
$$;

REVOKE ALL ON FUNCTION public.is_approved_wholesale_customer()
FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.is_approved_wholesale_customer()
TO authenticated;


-- 9. Wholesale application policies

CREATE POLICY "Customers and staff can view permitted applications"
ON public.wholesale_applications
FOR SELECT TO authenticated
USING (
    user_id = (SELECT auth.uid())
    OR public.is_active_staff()
);

CREATE POLICY "Customers can submit their own pending applications"
ON public.wholesale_applications
FOR INSERT TO authenticated
WITH CHECK (
    user_id = (SELECT auth.uid())
    AND status = 'pending'
    AND reviewed_by IS NULL
    AND reviewed_at IS NULL
);

CREATE POLICY "Managers and owners can review wholesale applications"
ON public.wholesale_applications
FOR UPDATE TO authenticated
USING (public.can_review_wholesale_applications())
WITH CHECK (
    public.can_review_wholesale_applications()
    AND (
        (
            status = 'pending'
            AND reviewed_by IS NULL
            AND reviewed_at IS NULL
        )
        OR
        (
            status IN ('approved', 'rejected')
            AND reviewed_by = (SELECT auth.uid())
            AND reviewed_at IS NOT NULL
        )
    )
);

REVOKE ALL ON public.wholesale_applications
FROM anon, authenticated;

GRANT SELECT, INSERT
ON public.wholesale_applications TO authenticated;

GRANT UPDATE (status, reviewed_by, reviewed_at)
ON public.wholesale_applications TO authenticated;


-- 10. Approved wholesale customers can view wholesale prices
CREATE POLICY "Approved customers can view wholesale prices"
ON public.product_prices
FOR SELECT TO authenticated
USING (
    sales_channel = 'wholesale'
    AND public.is_approved_wholesale_customer()
    AND EXISTS (
        SELECT 1
        FROM public.products
        WHERE products.id = product_prices.product_id
          AND products.status = 'active'
    )
);


-- 11. Documentation
COMMENT ON TABLE public.profiles IS
    'Customer profiles linked to Supabase Auth accounts.';

COMMENT ON TABLE public.addresses IS
    'Customer-owned shipping and billing addresses.';

COMMENT ON TABLE public.wholesale_applications IS
    'Wholesale applications reviewed by authorised BHF staff.';

COMMENT ON TABLE public.staff_members IS
    'Authorised BHF COLLECTION staff and assigned roles.';
