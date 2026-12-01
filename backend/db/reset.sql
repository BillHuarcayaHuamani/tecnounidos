-- ============================================================================
-- TecnoUnidos S.A. · REINICIO: elimina TODAS las tablas, funciones y tipos del proyecto.
-- Úsalo solo para empezar de cero; después vuelve a ejecutar schema.sql, seed.sql y supabase_hardening.sql.
-- ============================================================================
DROP VIEW IF EXISTS v_sus_ab, v_resumen_ab;
DROP TABLE IF EXISTS ab_sus, ab_tareas, ab_sesiones, ux_eventos, movimientos_stock, solicitud_detalle,
                     solicitudes, sinonimos, productos, categorias, perfiles_accesibilidad, usuarios,
                     areas_clientes, roles CASCADE;
DROP SEQUENCE IF EXISTS seq_numero_solicitud;
DROP FUNCTION IF EXISTS procesar_solicitud(integer, integer);
DROP FUNCTION IF EXISTS reponer_stock(text, integer, integer, text);
DROP FUNCTION IF EXISTS fn_bloquear_borrado();
DROP FUNCTION IF EXISTS fn_actualizado_en();
DROP TYPE IF EXISTS estado_producto, estado_solicitud, urgencia, tipo_movimiento, tipo_area, idioma_ui, variante_ab, resultado_tarea;
