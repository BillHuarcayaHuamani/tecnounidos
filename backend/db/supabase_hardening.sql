-- ============================================================================
-- TecnoUnidos S.A. · Seguridad para Supabase (ejecutar DESPUÉS de schema.sql y seed.sql)
-- Supabase expone el esquema public mediante una API pública (clave anon). Como el backend se
-- conectará directamente a PostgreSQL (rol postgres), cerramos esa puerta para que nadie
-- pueda leer ni modificar datos usando solo la clave pública.
-- ============================================================================

-- 1) Seguridad a nivel de fila en todas las tablas (sin políticas = acceso denegado por la API pública)
DO $$
DECLARE t record;
BEGIN
  FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t.tablename);
  END LOOP;
END $$;

-- 2) Las vistas se ejecutan con los permisos de quien consulta
ALTER VIEW public.v_resumen_ab SET (security_invoker = true);
ALTER VIEW public.v_sus_ab     SET (security_invoker = true);

-- 3) Las funciones críticas no se pueden invocar desde la API pública
REVOKE EXECUTE ON FUNCTION public.procesar_solicitud(integer, integer)      FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.reponer_stock(text, integer, integer, text) FROM PUBLIC, anon, authenticated;

-- 4) Los roles de la API pública no tienen permisos sobre tablas ni secuencias
REVOKE ALL ON ALL TABLES    IN SCHEMA public FROM anon, authenticated;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM anon, authenticated;
