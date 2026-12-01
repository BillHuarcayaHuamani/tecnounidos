import { Router } from 'express';
import { z } from 'zod';
import { query, tx } from '../db.js';
import { AppError } from '../utils/errors.js';
import { auth, authOpcional, gestor, admin } from '../middleware/auth.js';

const r = Router();

r.get('/health', async (_req, res) => {
  const t = Date.now();
  await query('SELECT 1');
  res.json({ estado: 'ok', base_de_datos: 'conectada', ms: Date.now() - t });
});

// ---- Clientes y áreas ----
const area = z.object({
  nombre: z.string().trim().min(2).max(120), documento: z.string().max(30).nullish(), tipo: z.enum(['area_interna', 'empresa', 'persona']),
  contacto: z.string().max(120).nullish(), correo: z.string().email().nullish(), telefono: z.string().max(20).nullish(), ciudad: z.string().max(60).nullish(),
});
r.get('/areas-clientes', auth, gestor, async (_req, res) => {
  const { rows } = await query(`SELECT a.*, (SELECT count(*) FROM solicitudes s WHERE s.area_id = a.id) AS solicitudes,
    (SELECT max(creado_en) FROM solicitudes s WHERE s.area_id = a.id) AS ultima_solicitud FROM areas_clientes a WHERE a.activo ORDER BY a.id`);
  res.json(rows);
});
r.post('/areas-clientes', auth, admin, async (req, res) => {
  const d = area.parse(req.body);
  const { rows } = await query('INSERT INTO areas_clientes (nombre, documento, tipo, contacto, correo, telefono, ciudad) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *',
    [d.nombre, d.documento, d.tipo, d.contacto, d.correo, d.telefono, d.ciudad]);
  res.status(201).json(rows[0]);
});
r.put('/areas-clientes/:id', auth, admin, async (req, res) => {
  const d = area.parse(req.body);
  const { rows } = await query('UPDATE areas_clientes SET nombre=$1, documento=$2, tipo=$3, contacto=$4, correo=$5, telefono=$6, ciudad=$7 WHERE id=$8 RETURNING *',
    [d.nombre, d.documento, d.tipo, d.contacto, d.correo, d.telefono, d.ciudad, Number(req.params.id)]);
  if (!rows[0]) throw new AppError(404, 'NO_ENCONTRADO');
  res.json(rows[0]);
});

// ---- Panel de control ----
r.get('/dashboard/resumen', auth, gestor, async (_req, res) => {
  const [k, cat, bajo, rec] = await Promise.all([
    query(`SELECT (SELECT count(*) FROM productos WHERE estado = 'activo') AS productos_activos,
      (SELECT count(*) FROM productos WHERE estado = 'activo' AND stock <= stock_minimo) AS por_reponer,
      (SELECT count(*) FROM solicitudes WHERE estado = 'pendiente') AS pendientes,
      (SELECT count(*) FROM areas_clientes WHERE activo) AS clientes_areas`),
    query(`SELECT c.codigo, c.nombre_es, c.nombre_qu, COALESCE(sum(p.stock) FILTER (WHERE p.estado = 'activo'), 0) AS unidades
      FROM categorias c LEFT JOIN productos p ON p.categoria_id = c.id GROUP BY c.id ORDER BY c.id`),
    query("SELECT sku, nombre, stock, stock_minimo FROM productos WHERE estado = 'activo' AND stock <= stock_minimo ORDER BY stock, sku"),
    query(`SELECT s.id, s.estado, s.creado_en, u.nombres || ' ' || u.apellidos AS solicitante,
      (SELECT COALESCE(sum(cantidad * precio_unitario), 0) FROM solicitud_detalle WHERE solicitud_id = s.id) AS total
      FROM solicitudes s JOIN usuarios u ON u.id = s.solicitante_id ORDER BY s.creado_en DESC, s.id DESC LIMIT 5`),
  ]);
  res.json({ indicadores: k.rows[0], stock_por_categoria: cat.rows, por_reponer: bajo.rows, solicitudes_recientes: rec.rows });
});

// ---- Registro de interacción (reemplaza al uxLog en memoria) ----
r.post('/eventos', authOpcional, async (req, res) => {
  const d = z.object({
    sesion_id: z.string().uuid(), app: z.enum(['portal', 'intranet']), navegador: z.string().max(200).optional(), dispositivo: z.string().max(100).optional(),
    eventos: z.array(z.object({ pagina: z.string().max(100).optional(), evento: z.string().min(1).max(60), detalle: z.record(z.string(), z.any()).default({}), t_ms: z.number().int().nonnegative().optional() })).min(1).max(100),
  }).parse(req.body);
  await tx(async (c) => {
    for (const e of d.eventos)
      await c.query('INSERT INTO ux_eventos (sesion_id, usuario_id, app, pagina, evento, detalle, t_ms, navegador, dispositivo) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)',
        [d.sesion_id, req.user?.id ?? null, d.app, e.pagina ?? null, e.evento, e.detalle, e.t_ms ?? null, d.navegador ?? null, d.dispositivo ?? null]);
  });
  res.status(201).json({ recibidos: d.eventos.length });
});

// ---- Medición de pruebas A/B ----
r.post('/ab/sesiones', auth, admin, async (req, res) => {
  const d = z.object({
    participante: z.string().min(1).max(20), variante: z.enum(['A_original', 'B_optimizada']),
    perfil: z.string().max(100).optional(), condicion: z.string().max(100).optional(), navegador: z.string().max(100).optional(),
    dispositivo: z.string().max(100).optional(), tecnologia_apoyo: z.string().max(100).optional(), modalidad: z.string().max(50).optional(), video_url: z.string().url().optional(),
  }).parse(req.body);
  const { rows } = await query(
    `INSERT INTO ab_sesiones (participante, variante, perfil, condicion, navegador, dispositivo, tecnologia_apoyo, modalidad, video_url)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
    [d.participante, d.variante, d.perfil, d.condicion, d.navegador, d.dispositivo, d.tecnologia_apoyo, d.modalidad, d.video_url]);
  res.status(201).json(rows[0]);
});
r.post('/ab/sesiones/:id/tareas', auth, admin, async (req, res) => {
  const d = z.object({
    tarea: z.string().min(1).max(20), tiempo_s: z.number().nonnegative(), resultado: z.enum(['completa', 'con_dificultad', 'no_completa']),
    errores: z.number().int().nonnegative().default(0), clics: z.number().int().nonnegative().optional(), seq: z.number().int().min(1).max(7).optional(),
  }).parse(req.body);
  const { rows } = await query('INSERT INTO ab_tareas (sesion_id, tarea, tiempo_s, resultado, errores, clics, seq) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *',
    [Number(req.params.id), d.tarea, d.tiempo_s, d.resultado, d.errores, d.clics, d.seq]);
  res.status(201).json(rows[0]);
});
r.post('/ab/sesiones/:id/sus', auth, admin, async (req, res) => {
  const d = z.object({ respuestas: z.array(z.number().int().min(1).max(5)).length(10) }).parse(req.body);
  const { rows } = await query('INSERT INTO ab_sus (sesion_id, respuestas) VALUES ($1,$2) RETURNING sesion_id, puntaje', [Number(req.params.id), d.respuestas]);
  res.status(201).json(rows[0]);
});
r.get('/ab/resumen', auth, admin, async (_req, res) => {
  const [m, s] = await Promise.all([query('SELECT * FROM v_resumen_ab'), query('SELECT * FROM v_sus_ab')]);
  res.json({ metricas: m.rows, sus: s.rows });
});

export default r;
