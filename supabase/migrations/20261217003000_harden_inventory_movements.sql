REVOKE ALL PRIVILEGES
ON TABLE public.inventory_movements
FROM service_role;

GRANT SELECT, INSERT
ON TABLE public.inventory_movements
TO service_role;

REVOKE ALL PRIVILEGES
ON TABLE public.inventory_movements
FROM anon, authenticated;