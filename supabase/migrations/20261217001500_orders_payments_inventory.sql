
-- ============================================================
-- BHF COLLECTION
-- MIGRATION 3: ORDERS, PAYMENTS & INVENTORY
-- ============================================================

-- ------------------------------------------------------------
-- 1. ORDER NUMBER GENERATION
-- ------------------------------------------------------------

CREATE SEQUENCE IF NOT EXISTS public.order_number_seq
    START WITH 100001
    INCREMENT BY 1;

CREATE OR REPLACE FUNCTION public.generate_order_number()
RETURNS text
LANGUAGE sql
VOLATILE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT 'BHF-' || nextval('public.order_number_seq')::text;
$$;

REVOKE ALL ON FUNCTION public.generate_order_number() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.generate_order_number() TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.order_number_seq TO service_role;


-- ------------------------------------------------------------
-- 2. STAFF ROLE HELPER
-- ------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.has_staff_role(
    allowed_roles public.staff_role[]
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.staff_members
        WHERE user_id = (SELECT auth.uid())
          AND is_active = true
          AND role = ANY (allowed_roles)
    );
$$;

REVOKE ALL ON FUNCTION public.has_staff_role(public.staff_role[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.has_staff_role(public.staff_role[]) TO authenticated;


-- ------------------------------------------------------------
-- 3. ORDERS
-- ------------------------------------------------------------

CREATE TABLE public.orders (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    order_number text NOT NULL UNIQUE
        DEFAULT public.generate_order_number(),

    customer_id uuid NOT NULL
        REFERENCES auth.users(id) ON DELETE RESTRICT,

    customer_email text NOT NULL,
    customer_phone text,

    currency_code text NOT NULL
        REFERENCES public.currencies(code),

    status text NOT NULL DEFAULT 'pending'
        CHECK (status IN (
            'pending',
            'confirmed',
            'processing',
            'shipped',
            'delivered',
            'cancelled',
            'refunded'
        )),

    subtotal numeric(12,2) NOT NULL CHECK (subtotal >= 0),
    shipping_amount numeric(12,2) NOT NULL DEFAULT 0
        CHECK (shipping_amount >= 0),
    discount_amount numeric(12,2) NOT NULL DEFAULT 0
        CHECK (discount_amount >= 0),
    tax_amount numeric(12,2) NOT NULL DEFAULT 0
        CHECK (tax_amount >= 0),
    total_amount numeric(12,2) NOT NULL CHECK (total_amount >= 0),

    sales_channel text NOT NULL DEFAULT 'retail'
        CHECK (sales_channel IN ('retail', 'wholesale')),

    shipping_address jsonb NOT NULL,
    billing_address jsonb,

    customer_notes text,
    internal_notes text,

    confirmed_at timestamptz,
    shipped_at timestamptz,
    delivered_at timestamptz,
    cancelled_at timestamptz,

    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT orders_total_consistency CHECK (
        total_amount =
        subtotal + shipping_amount - discount_amount + tax_amount
    ),

    CONSTRAINT orders_address_object CHECK (
        jsonb_typeof(shipping_address) = 'object'
    ),

    CONSTRAINT orders_billing_address_object CHECK (
        billing_address IS NULL
        OR jsonb_typeof(billing_address) = 'object'
    )
);

CREATE INDEX orders_customer_id_idx
    ON public.orders(customer_id);

CREATE INDEX orders_status_idx
    ON public.orders(status);

CREATE INDEX orders_created_at_idx
    ON public.orders(created_at DESC);


-- ------------------------------------------------------------
-- 4. ORDER ITEMS
-- ------------------------------------------------------------

CREATE TABLE public.order_items (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    order_id uuid NOT NULL
        REFERENCES public.orders(id) ON DELETE RESTRICT,

    product_id uuid NOT NULL
        REFERENCES public.products(id) ON DELETE RESTRICT,

    variant_id uuid,

    product_name text NOT NULL,
    variant_name text,
    sku text,
    image_url text,

    quantity integer NOT NULL CHECK (quantity > 0),

    currency_code text NOT NULL
        REFERENCES public.currencies(code),

    unit_price numeric(12,2) NOT NULL CHECK (unit_price >= 0),
    line_total numeric(12,2) NOT NULL CHECK (line_total >= 0),

    sales_channel text NOT NULL
        CHECK (sales_channel IN ('retail', 'wholesale')),

    created_at timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT order_items_line_total CHECK (
        line_total = unit_price * quantity
    ),

    CONSTRAINT order_items_variant_product_fk
        FOREIGN KEY (product_id, variant_id)
        REFERENCES public.product_variants(product_id, id)
        ON DELETE RESTRICT
);

CREATE INDEX order_items_order_id_idx
    ON public.order_items(order_id);

CREATE INDEX order_items_product_id_idx
    ON public.order_items(product_id);


-- ------------------------------------------------------------
-- 5. PAYMENTS
-- ------------------------------------------------------------

CREATE TABLE public.payments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    order_id uuid NOT NULL
        REFERENCES public.orders(id) ON DELETE RESTRICT,

    provider text NOT NULL
        CHECK (provider IN ('mpesa', 'card')),

    payment_method text NOT NULL
        CHECK (payment_method IN ('mpesa', 'visa', 'mastercard')),

    status text NOT NULL DEFAULT 'initiated'
        CHECK (status IN (
            'initiated',
            'pending',
            'succeeded',
            'failed',
            'cancelled',
            'refunded',
            'partially_refunded'
        )),

    amount numeric(12,2) NOT NULL CHECK (amount > 0),

    currency_code text NOT NULL
        REFERENCES public.currencies(code),

    provider_checkout_id text,
    provider_transaction_id text,

    idempotency_key text NOT NULL UNIQUE,

    failure_code text,
    failure_message text,

    provider_metadata jsonb NOT NULL DEFAULT '{}'::jsonb,

    initiated_at timestamptz NOT NULL DEFAULT now(),
    completed_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT payments_provider_method_check CHECK (
        (provider = 'mpesa' AND payment_method = 'mpesa')
        OR
        (provider = 'card' AND payment_method IN ('visa', 'mastercard'))
    ),

    CONSTRAINT payments_metadata_object CHECK (
        jsonb_typeof(provider_metadata) = 'object'
    )
);

CREATE INDEX payments_order_id_idx
    ON public.payments(order_id);

CREATE INDEX payments_status_idx
    ON public.payments(status);

CREATE UNIQUE INDEX payments_provider_transaction_unique
    ON public.payments(provider, provider_transaction_id)
    WHERE provider_transaction_id IS NOT NULL;

CREATE UNIQUE INDEX payments_provider_checkout_unique
    ON public.payments(provider, provider_checkout_id)
    WHERE provider_checkout_id IS NOT NULL;


-- ------------------------------------------------------------
-- 6. INVENTORY
-- ------------------------------------------------------------

CREATE TABLE public.inventory (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    product_id uuid NOT NULL
        REFERENCES public.products(id) ON DELETE RESTRICT,

    variant_id uuid,

    quantity_on_hand integer NOT NULL DEFAULT 0
        CHECK (quantity_on_hand >= 0),

    quantity_reserved integer NOT NULL DEFAULT 0
        CHECK (quantity_reserved >= 0),

    reorder_level integer NOT NULL DEFAULT 0
        CHECK (reorder_level >= 0),

    updated_at timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT inventory_reserved_not_above_stock CHECK (
        quantity_reserved <= quantity_on_hand
    ),

    CONSTRAINT inventory_variant_product_fk
        FOREIGN KEY (product_id, variant_id)
        REFERENCES public.product_variants(product_id, id)
        ON DELETE RESTRICT,

    CONSTRAINT inventory_product_variant_unique
        UNIQUE NULLS NOT DISTINCT (product_id, variant_id)
);

CREATE INDEX inventory_product_id_idx
    ON public.inventory(product_id);


-- ------------------------------------------------------------
-- 7. INVENTORY MOVEMENT HISTORY
-- ------------------------------------------------------------

CREATE TABLE public.inventory_movements (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    product_id uuid NOT NULL
        REFERENCES public.products(id) ON DELETE RESTRICT,

    variant_id uuid,

    movement_type text NOT NULL
        CHECK (movement_type IN (
            'receipt',
            'reservation',
            'reservation_release',
            'sale',
            'adjustment',
            'return'
        )),

    quantity_delta integer NOT NULL DEFAULT 0,
    reserved_delta integer NOT NULL DEFAULT 0,

    order_id uuid
        REFERENCES public.orders(id) ON DELETE RESTRICT,

    order_item_id uuid
        REFERENCES public.order_items(id) ON DELETE RESTRICT,

    actor_id uuid
        REFERENCES auth.users(id) ON DELETE SET NULL,

    reason text,

    created_at timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT inventory_movements_variant_product_fk
        FOREIGN KEY (product_id, variant_id)
        REFERENCES public.product_variants(product_id, id)
        ON DELETE RESTRICT,

    CONSTRAINT inventory_movements_nonzero CHECK (
        quantity_delta <> 0 OR reserved_delta <> 0
    )
);

CREATE INDEX inventory_movements_product_id_idx
    ON public.inventory_movements(product_id);

CREATE INDEX inventory_movements_order_id_idx
    ON public.inventory_movements(order_id);

CREATE INDEX inventory_movements_created_at_idx
    ON public.inventory_movements(created_at DESC);


-- ------------------------------------------------------------
-- 8. APPLY INVENTORY MOVEMENTS AUTOMATICALLY
-- ------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.apply_inventory_movement()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    INSERT INTO public.inventory (
        product_id,
        variant_id,
        quantity_on_hand,
        quantity_reserved
    )
    VALUES (
        NEW.product_id,
        NEW.variant_id,
        NEW.quantity_delta,
        NEW.reserved_delta
    )
    ON CONFLICT (product_id, variant_id)
    DO UPDATE SET
        quantity_on_hand =
            public.inventory.quantity_on_hand + EXCLUDED.quantity_on_hand,
        quantity_reserved =
            public.inventory.quantity_reserved + EXCLUDED.quantity_reserved,
        updated_at = now();

    RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.apply_inventory_movement() FROM PUBLIC;

CREATE TRIGGER inventory_movement_apply_trigger
AFTER INSERT ON public.inventory_movements
FOR EACH ROW
EXECUTE FUNCTION public.apply_inventory_movement();


-- ------------------------------------------------------------
-- 9. UPDATED AT TRIGGER FUNCTION
-- ------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$;

CREATE TRIGGER orders_updated_at_trigger
BEFORE UPDATE ON public.orders
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER payments_updated_at_trigger
BEFORE UPDATE ON public.payments
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();


-- ------------------------------------------------------------
-- 10. ENABLE ROW LEVEL SECURITY
-- ------------------------------------------------------------

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_movements ENABLE ROW LEVEL SECURITY;


-- ------------------------------------------------------------
-- 11. ORDER ACCESS POLICIES
-- ------------------------------------------------------------

CREATE POLICY "Customers and authorised staff can view orders"
ON public.orders
FOR SELECT
TO authenticated
USING (
    customer_id = (SELECT auth.uid())
    OR public.has_staff_role(
        ARRAY[
            'owner',
            'manager',
            'fulfilment'
        ]::public.staff_role[]
    )
);

CREATE POLICY "Customers can view their own order items"
ON public.order_items
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.orders
        WHERE orders.id = order_items.order_id
          AND (
              orders.customer_id = (SELECT auth.uid())
              OR public.has_staff_role(
                  ARRAY[
                      'owner',
                      'manager',
                      'fulfilment'
                  ]::public.staff_role[]
              )
          )
    )
);

CREATE POLICY "Customers can view their own payments"
ON public.payments
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.orders
        WHERE orders.id = payments.order_id
          AND (
              orders.customer_id = (SELECT auth.uid())
              OR public.has_staff_role(
                  ARRAY[
                      'owner',
                      'manager',
                      'fulfilment'
                  ]::public.staff_role[]
              )
          )
    )
);


-- ------------------------------------------------------------
-- 12. INVENTORY ACCESS POLICIES
-- ------------------------------------------------------------

CREATE POLICY "Authorised staff can view inventory"
ON public.inventory
FOR SELECT
TO authenticated
USING (
    public.has_staff_role(
        ARRAY[
            'owner',
            'manager',
            'catalogue_inventory'
        ]::public.staff_role[]
    )
);

CREATE POLICY "Authorised staff can view inventory movements"
ON public.inventory_movements
FOR SELECT
TO authenticated
USING (
    public.has_staff_role(
        ARRAY[
            'owner',
            'manager',
            'catalogue_inventory'
        ]::public.staff_role[]
    )
);


-- ------------------------------------------------------------
-- 13. PRIVILEGES
-- ------------------------------------------------------------

REVOKE ALL ON public.orders FROM anon, authenticated;
REVOKE ALL ON public.order_items FROM anon, authenticated;
REVOKE ALL ON public.payments FROM anon, authenticated;
REVOKE ALL ON public.inventory FROM anon, authenticated;
REVOKE ALL ON public.inventory_movements FROM anon, authenticated;

GRANT SELECT ON public.orders TO authenticated;
GRANT SELECT ON public.order_items TO authenticated;
GRANT SELECT ON public.payments TO authenticated;
GRANT SELECT ON public.inventory TO authenticated;
GRANT SELECT ON public.inventory_movements TO authenticated;

-- Trusted server-side operations only.
GRANT ALL ON public.orders TO service_role;
GRANT ALL ON public.order_items TO service_role;
GRANT ALL ON public.payments TO service_role;
GRANT ALL ON public.inventory TO service_role;

-- Movement history is append-only through normal database privileges.
GRANT SELECT, INSERT ON public.inventory_movements TO service_role;


-- ------------------------------------------------------------
-- 14. TABLE DOCUMENTATION
-- ------------------------------------------------------------

COMMENT ON TABLE public.orders IS
'Customer orders. Checkout mutations are restricted to trusted server-side operations.';

COMMENT ON TABLE public.order_items IS
'Immutable-at-checkout product and pricing snapshots for each order.';

COMMENT ON TABLE public.payments IS
'Payment attempts and provider references. Never store card numbers or CVV.';

COMMENT ON TABLE public.inventory IS
'Current stock balances, including reserved quantities.';

COMMENT ON TABLE public.inventory_movements IS
'Append-only inventory movement history. Inserts update inventory automatically.';

COMMENT ON COLUMN public.payments.provider_metadata IS
'Safe provider response metadata only. Never store secrets, card numbers, or CVV.';

-- ============================================================
-- END OF MIGRATION 3
-- ============================================================
