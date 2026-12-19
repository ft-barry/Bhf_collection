
-- ============================================================
-- BHF COLLECTION
-- MIGRATION 7: STAFF ADMINISTRATION & PERMISSIONS
-- ============================================================

-- 1. Staff administration audit log.

CREATE TABLE public.staff_audit_logs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    target_user_id uuid NOT NULL
        REFERENCES auth.users(id) ON DELETE RESTRICT,

    performed_by uuid
        REFERENCES auth.users(id) ON DELETE SET NULL,

    action text NOT NULL,

    old_role public.staff_role,
    new_role public.staff_role,

    old_is_active boolean,
    new_is_active boolean,

    reason text,

    metadata jsonb NOT NULL DEFAULT '{}'::jsonb,

    created_at timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT staff_audit_action_check
        CHECK (
            action IN (
                'staff_created',
                'role_changed',
                'staff_activated',
                'staff_deactivated',
                'staff_removed'
            )
        ),

    CONSTRAINT staff_audit_metadata_object
        CHECK (jsonb_typeof(metadata) = 'object')
);

CREATE INDEX staff_audit_target_created_idx
    ON public.staff_audit_logs(target_user_id, created_at DESC);

CREATE INDEX staff_audit_performed_created_idx
    ON public.staff_audit_logs(performed_by, created_at DESC);


-- 2. Enable row-level security.

ALTER TABLE public.staff_audit_logs ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.staff_audit_logs
FROM PUBLIC, anon, authenticated, service_role;

GRANT SELECT ON TABLE public.staff_audit_logs TO authenticated;

CREATE POLICY staff_audit_owner_manager_select
ON public.staff_audit_logs
FOR SELECT
TO authenticated
USING (
    public.has_staff_role(
        ARRAY['owner', 'manager']::public.staff_role[]
    )
);


-- 3. Restrict direct staff table mutations.

REVOKE INSERT, UPDATE, DELETE, TRUNCATE
ON TABLE public.staff_members
FROM PUBLIC, anon, authenticated, service_role;

GRANT SELECT ON TABLE public.staff_members TO authenticated;
GRANT SELECT ON TABLE public.staff_members TO service_role;


-- 4. Controlled staff administration function.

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

    IF NOT EXISTS (
        SELECT 1
        FROM public.staff_members AS sm
        WHERE sm.user_id = v_actor_id
          AND sm.role = 'owner'
          AND sm.is_active = true
    ) THEN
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

        INSERT INTO public.staff_members (
            user_id,
            role,
            is_active
        )
        VALUES (
            p_target_user_id,
            p_role,
            true
        );

        v_new_active := true;

        INSERT INTO public.staff_audit_logs (
            target_user_id,
            performed_by,
            action,
            old_role,
            new_role,
            old_is_active,
            new_is_active,
            reason
        )
        VALUES (
            p_target_user_id,
            v_actor_id,
            'staff_created',
            NULL,
            p_role,
            NULL,
            true,
            p_reason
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
            target_user_id,
            performed_by,
            action,
            old_role,
            new_role,
            old_is_active,
            new_is_active,
            reason
        )
        VALUES (
            p_target_user_id,
            v_actor_id,
            'role_changed',
            v_old_role,
            p_role,
            v_old_active,
            v_new_active,
            p_reason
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
            target_user_id,
            performed_by,
            action,
            old_role,
            new_role,
            old_is_active,
            new_is_active,
            reason
        )
        VALUES (
            p_target_user_id,
            v_actor_id,
            'staff_activated',
            v_old_role,
            v_old_role,
            v_old_active,
            true,
            p_reason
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
            target_user_id,
            performed_by,
            action,
            old_role,
            new_role,
            old_is_active,
            new_is_active,
            reason
        )
        VALUES (
            p_target_user_id,
            v_actor_id,
            'staff_deactivated',
            v_old_role,
            v_old_role,
            v_old_active,
            false,
            p_reason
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


-- 5. Restrict function execution.

REVOKE ALL ON FUNCTION public.manage_staff_member(
    uuid,
    text,
    public.staff_role,
    text
) FROM PUBLIC, anon, service_role;

GRANT EXECUTE ON FUNCTION public.manage_staff_member(
    uuid,
    text,
    public.staff_role,
    text
) TO authenticated;


-- 6. Keep staff audit records append-only.

GRANT INSERT ON TABLE public.staff_audit_logs TO service_role;

REVOKE UPDATE, DELETE, TRUNCATE
ON TABLE public.staff_audit_logs
FROM PUBLIC, anon, authenticated, service_role;


-- ============================================================
-- END OF MIGRATION 7
-- ============================================================
