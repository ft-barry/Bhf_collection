
-- ============================================================
-- BHF COLLECTION
-- MIGRATION 6: SHIPPING & FULFILMENT
-- ============================================================

-- 1. Shipment records.
-- An order may have multiple shipments to support split fulfilment.

CREATE TABLE public.shipments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    order_id uuid NOT NULL
        REFERENCES public.orders(id) ON DELETE RESTRICT,

    carrier text,
    service_name text,
    tracking_number text,
    tracking_url text,

    status text NOT NULL DEFAULT 'pending',

    shipped_at timestamptz,
    delivered_at timestamptz,
    estimated_delivery_at timestamptz,

    internal_notes text,

    created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,

    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT shipments_status_check
        CHECK (
            status IN (
                'pending',
                'preparing',
                'dispatched',
                'in_transit',
                'out_for_delivery',
                'delivered',
                'failed',
                'returned',
                'cancelled'
            )
        ),

    CONSTRAINT shipments_tracking_url_check
        CHECK (
            tracking_url IS NULL
            OR tracking_url ~ '^https?://'
        ),

    CONSTRAINT shipments_delivery_after_dispatch
        CHECK (
            delivered_at IS NULL
            OR shipped_at IS NULL
            OR delivered_at >= shipped_at
        )
);

CREATE INDEX shipments_order_id_idx
    ON public.shipments(order_id);

CREATE INDEX shipments_status_idx
    ON public.shipments(status);

CREATE INDEX shipments_tracking_number_idx
    ON public.shipments(tracking_number)
    WHERE tracking_number IS NOT NULL;


-- 2. Shipment event history.
-- Events provide an audit trail of delivery progress.

CREATE TABLE public.shipment_events (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    shipment_id uuid NOT NULL
        REFERENCES public.shipments(id) ON DELETE RESTRICT,

    event_type text NOT NULL,
    description text,

    location text,
    metadata jsonb NOT NULL DEFAULT '{}'::jsonb,

    created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,

    created_at timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT shipment_events_type_check
        CHECK (
            event_type IN (
                'shipment_created',
                'processing',
                'dispatched',
                'in_transit',
                'out_for_delivery',
                'delivery_attempted',
                'delivered',
                'delivery_failed',
                'returned',
                'cancelled',
                'tracking_updated',
                'other'
            )
        ),

    CONSTRAINT shipment_events_metadata_object
        CHECK (jsonb_typeof(metadata) = 'object')
);

CREATE INDEX shipment_events_shipment_created_idx
    ON public.shipment_events(shipment_id, created_at);


-- 3. Updated-at trigger.

CREATE TRIGGER set_shipments_updated_at
BEFORE UPDATE ON public.shipments
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();


-- 4. Enable row-level security.

ALTER TABLE public.shipments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipment_events ENABLE ROW LEVEL SECURITY;


-- 5. Remove implicit/default privileges.

REVOKE ALL ON TABLE public.shipments
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON TABLE public.shipment_events
FROM PUBLIC, anon, authenticated;


-- 6. Customers can read shipments belonging to their own orders.
-- Active owner, manager and fulfilment staff can read all shipments.

GRANT SELECT ON TABLE public.shipments TO authenticated;

CREATE POLICY shipments_customer_or_staff_select
ON public.shipments
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.orders AS o
        WHERE o.id = shipments.order_id
          AND o.customer_id = (SELECT auth.uid())
    )
    OR public.has_staff_role(
        ARRAY[
            'owner',
            'manager',
            'fulfilment'
        ]::public.staff_role[]
    )
);


-- 7. Customers can read events for their own shipments.
-- Active owner, manager and fulfilment staff can read all events.

GRANT SELECT ON TABLE public.shipment_events TO authenticated;

CREATE POLICY shipment_events_customer_or_staff_select
ON public.shipment_events
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.shipments AS s
        JOIN public.orders AS o
          ON o.id = s.order_id
        WHERE s.id = shipment_events.shipment_id
          AND o.customer_id = (SELECT auth.uid())
    )
    OR public.has_staff_role(
        ARRAY[
            'owner',
            'manager',
            'fulfilment'
        ]::public.staff_role[]
    )
);


-- 8. Trusted server-side fulfilment operations only.
-- Mutations are performed through service_role.
-- Authenticated users cannot directly create or alter shipments/events.

GRANT ALL PRIVILEGES ON TABLE public.shipments TO service_role;

GRANT SELECT, INSERT ON TABLE public.shipment_events TO service_role;


-- 9. Prevent modification or deletion of shipment event history.

REVOKE UPDATE, DELETE, TRUNCATE
ON TABLE public.shipment_events
FROM PUBLIC, anon, authenticated, service_role;
