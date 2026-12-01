import { Router } from 'express';
import { z } from 'zod';
import { query, tx } from '../db.js';
import { AppError } from '../utils/errors.js';
import { auth, gestor } from '../middleware/auth.js';

const r = Router();
r.use(auth);

const TOTAL = '(SELECT COALESCE(sum(cantidad * precio_unitario), 0) FROM solicitud_detalle WHERE solicitud_id = s.id)';
const LISTA = `SELECT s.id, s.estado, s.urgencia, s.creado_en, s.procesado_en, s.entregado_en,
    u.nombres || ' ' || u.apellidos AS solicitante, a.nombre AS area,
    (SELECT count(*) FROM solicitud_detalle WHERE solicitud_id = s.id) AS lineas, ${TOTAL} AS total
  FROM solicitudes s JOIN usuarios u ON u.id = s.solicitante_id LEFT JOIN areas_clientes a ON a.id = s.area_id`;

async function detalle(id) {
  const s = (await query(
    `SELECT s.id, s.estado, s.urgencia, s.justificacion, s.creado_en, s.procesado_en, s.entregado_en, s.solicitante_id,
       u.nombres || ' ' || u.apellidos AS solicitante, a.nombre AS area
     FROM solicitudes s JOIN usuarios u ON u.id = s.solicitante_id LEFT JOIN areas_clientes a ON a.id = s.area_id WHERE s.id = $1`, [id])).rows[0];
  if (!s) throw new AppError(404, 'NO_ENCONTRADO');
  s.items = (await query(
    `SELECT p.sku, p.nombre, d.cantidad, d.precio_unitario, d.cantidad * d.precio_unitario AS subtotal
     FROM solicitud_detalle d JOIN productos p ON p.id = d.producto_id WHERE d.solicitud_id = $1 ORDER BY p.sku`, [id])).rows;
  s.total = s.items.reduce((a, i) => a + i.subtotal, 0);
  return s;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Crear solicitud. Con el encabezado Idempotency-Key, repetir la petición devuelve la misma solicitud (nunca duplica).
r.post('/', async (req, res) => {
  const d = z.object({
    items: z.array(z.object({ sku: z.string(), cantidad: z.number().int().positive() })).min(1).max(30),
    urgencia: z.enum(['normal', 'alta', 'critica']).default('normal'),
    justificacion: z.string().max(500).optional(), area_id: z.number().int().optional(),
  }).parse(req.body);
  const key = req.get('Idempotency-Key') || null;
  if (key && !UUID.test(key)) throw new AppError(400, 'DATO_INVALIDO');
  const uid = req.user.id;

  const buscar = async () => key && (await query('SELECT id FROM solicitudes WHERE solicitante_id = $1 AND clave_idempotencia = $2', [uid, key])).rows[0];
  const previa = await buscar();
  if (previa) return res.status(200).json(await detalle(previa.id));

  let id;
  try {
    id = await tx(async (c) => {
      const area = d.area_id ?? (await c.query('SELECT area_id FROM usuarios WHERE id = $1', [uid])).rows[0].area_id;
      const s = await c.query(
        'INSERT INTO solicitudes (solicitante_id, area_id, urgencia, justificacion, clave_idempotencia) VALUES ($1,$2,$3,$4,$5) RETURNING id',
        [uid, area, d.urgencia, d.justificacion || null, key]);
      const juntos = new Map();                                   // une SKUs repetidos
      d.items.forEach((i) => juntos.set(i.sku, (juntos.get(i.sku) || 0) + i.cantidad));
      for (const [sku, cant] of juntos) {
        const p = (await c.query('SELECT id, precio, estado FROM productos WHERE sku = $1', [sku])).rows[0];
        if (!p) throw new AppError(404, 'NO_ENCONTRADO');
        if (p.estado !== 'activo') throw new AppError(409, 'PRODUCTO_INACTIVO', { sku });
        await c.query('INSERT INTO solicitud_detalle (solicitud_id, producto_id, cantidad, precio_unitario) VALUES ($1,$2,$3,$4)', [s.rows[0].id, p.id, cant, p.precio]);
      }
      return s.rows[0].id;
    });
  } catch (e) {
    const carrera = e.code === '23505' && key && (await buscar());  // dos peticiones simultáneas con la misma clave
    if (!carrera) throw e;
    return res.status(200).json(await detalle(carrera.id));
  }
  res.status(201).json(await detalle(id));
});

r.get('/mias', async (req, res) => {
  const { rows } = await query(`${LISTA} WHERE s.solicitante_id = $1 ORDER BY s.id DESC`, [req.user.id]);
  res.json(rows);
});

r.get('/', gestor, async (req, res) => {
  const f = z.object({ estado: z.enum(['pendiente', 'en_proceso', 'entregado', 'cancelado']).optional(), area_id: z.coerce.number().int().optional(), solicitante_id: z.coerce.number().int().optional() }).parse(req.query);
  const w = [], p = [];
  for (const [col, v] of [['s.estado', f.estado], ['s.area_id', f.area_id], ['s.solicitante_id', f.solicitante_id]])
    if (v !== undefined) { p.push(v); w.push(`${col} = $${p.length}`); }
  const { rows } = await query(`${LISTA} ${w.length ? 'WHERE ' + w.join(' AND ') : ''} ORDER BY s.id DESC LIMIT 200`, p);
  res.json(rows);
});

r.get('/:id', async (req, res) => {
  const s = await detalle(Number(req.params.id));
  if (s.solicitante_id !== req.user.id && req.user.rol === 'solicitante') throw new AppError(403, 'PROHIBIDO');
  res.json(s);
});

// Procesar: descuenta stock de forma atómica (función procesar_solicitud de la base de datos)
r.post('/:id/procesar', gestor, async (req, res) => {
  const id = Number(req.params.id);
  try {
    await tx((c) => c.query('SELECT procesar_solicitud($1, $2)', [id, req.user.id]));
  } catch (e) {
    if (e.code === 'TU422') {
      const p = (await query('SELECT nombre FROM productos WHERE sku = $1', [e.detail])).rows[0];
      throw new AppError(422, 'STOCK_INSUFICIENTE', { n: id, p: p?.nombre || e.detail }, { tipo: 'reponer_stock', sku: e.detail });
    }
    throw e;
  }
  res.json(await detalle(id));
});

const cambiar = (desde, hasta, columna, soloDueno) => async (req, res) => {
  const id = Number(req.params.id);
  const s = await detalle(id);
  if (soloDueno && s.solicitante_id !== req.user.id && req.user.rol !== 'administrador') throw new AppError(403, 'PROHIBIDO');
  if (s.estado !== desde) throw new AppError(409, 'ESTADO_INVALIDO', { estado: s.estado });
  await query(`UPDATE solicitudes SET estado = $1${columna ? `, ${columna} = now()` : ''} WHERE id = $2 AND estado = $3`, [hasta, id, desde]);
  res.json(await detalle(id));
};
r.post('/:id/entregar', gestor, cambiar('en_proceso', 'entregado', 'entregado_en', false));
r.post('/:id/cancelar', cambiar('pendiente', 'cancelado', null, true));

export default r;
