
-- ============================================================
-- BHF COLLECTION
-- MIGRATION 8: FINAL DATABASE HARDENING
-- ============================================================

-- 1. Give checkout inventory reservations an expiry.
-- New orders receive a 30-minute reservation window.

ALTER TABLE public.orders
ADD COLUMN reservation_expires_at timestamptz
NOT NULL DEFAULT (now() + interval '30 minutes');

CREATE INDEX orders_pending_reservation_expiry_idx
ON public.orders(reservation_expires_at)
WHERE status = 'pending';


-- 2. Expire unpaid pending orders and release reserved inventory.
--
-- This function is intended to be called by a trusted backend
-- or scheduled job using the service_role.
--
-- It only expires pending orders with no successful or refunded
-- payment record. The order status is changed before releasing
-- stock, preventing the same reservation from being released twice.

CREATE OR REPLACE FUNCTION public.expire_pending_checkout_orders(
    p_limit integer DEFAULT 100
)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
    v_order record;
    v_item record;
    v_expired_count integer := 0;
BEGIN
    IF p_limit IS NULL OR p_limit < 1 OR p_limit > 500 THEN
        RAISE EXCEPTION 'Limit must be between 1 and 500';
    END IF;

    FOR v_order IN
        SELECT o.id
        FROM public.orders AS o
        WHERE o.status = 'pending'
          AND o.reservation_expires_at <= now()
          AND NOT EXISTS (
              SELECT 1
              FROM public.payments AS p
              WHERE p.order_id = o.id
                AND p.status IN (
                    'succeeded',
                    'partially_refunded',
                    'refunded'
                )
          )
        ORDER BY o.reservation_expires_at ASC
        LIMIT p_limit
        FOR UPDATE OF o SKIP LOCKED
    LOOP

        UPDATE public.orders
        SET
            status = 'cancelled',
            cancelled_at = now(),
            updated_at = now()
        WHERE id = v_order.id
          AND status = 'pending';

        IF NOT FOUND THEN
            CONTINUE;
        END IF;

        FOR v_item IN
            SELECT
                oi.id,
                oi.product_id,
                oi.variant_id,
                oi.quantity
            FROM public.order_items AS oi
            WHERE oi.order_id = v_order.id
        LOOP

            INSERT INTO public.inventory_movements (
                product_id,
                variant_id,
                movement_type,
                quantity_delta,
                reserved_delta,
                order_id,
                order_item_id,
                actor_id,
                reason
            )
            VALUES (
                v_item.product_id,
                v_item.variant_id,
                'reservation_release',
                0,
                -v_item.quantity,
                v_order.id,
                v_item.id,
                NULL,
                'Automatic release of expired checkout reservation'
            );

        END LOOP;

        v_expired_count := v_expired_count + 1;

    END LOOP;

    RETURN v_expired_count;
END;
$function$;


-- 3. Restrict expiry function execution to trusted backend role.

REVOKE ALL ON FUNCTION public.expire_pending_checkout_orders(integer)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.expire_pending_checkout_orders(integer)
TO service_role;


-- 4. Protect checkout idempotency records from direct access.

REVOKE ALL ON TABLE public.checkout_requests
FROM PUBLIC, anon, authenticated, service_role;


-- 5. Ensure audit records cannot be modified by application roles.

REVOKE UPDATE, DELETE, TRUNCATE
ON TABLE public.staff_audit_logs
FROM PUBLIC, anon, authenticated, service_role;


-- ============================================================
-- END OF MIGRATION 8
-- ============================================================
