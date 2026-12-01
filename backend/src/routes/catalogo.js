import { Router } from 'express';
import { z } from 'zod';
import { query, tx } from '../db.js';
import { AppError } from '../utils/errors.js';
import { auth, gestor } from '../middleware/auth.js';
import { rankear } from '../utils/search.js';

const r = Router();
const PCOLS = `p.sku, p.nombre, p.descripcion, c.codigo AS categoria, c.nombre_es AS categoria_es, c.nombre_qu AS categoria_qu,
  p.stock, p.stock_minimo, p.precio, p.ubicacion, p.estado, p.imagen,
  (p.stock <= 0) AS sin_stock, (p.stock > 0 AND p.stock <= p.stock_minimo) AS stock_bajo`;
const FROM = 'FROM productos p JOIN categorias c ON c.id = p.categoria_id';
const producto = async (sku, c = { query }) => (await c.query(`SELECT ${PCOLS} ${FROM} WHERE p.sku = $1`, [sku])).rows[0];

r.get('/categorias', auth, async (_req, res) => res.json((await query('SELECT codigo, nombre_es, nombre_qu FROM categorias ORDER BY id')).rows));

r.get('/productos', auth, async (req, res) => {
  const q = z.object({
    q: z.string().trim().optional(), categoria: z.string().optional(),
    estado: z.enum(['activo', 'descontinuado']).optional(), bajo_stock: z.enum(['true', 'false']).optional(),
    orden: z.enum(['sku', 'nombre', 'stock', 'precio']).default('sku'),
    page: z.coerce.number().int().min(1).default(1), limit: z.coerce.number().int().min(1).max(100).default(20),
  }).parse(req.query);
  const w = [], p = [];
  const add = (cond, v) => { p.push(v); w.push(cond.replace('?', `$${p.length}`)); };
  if (q.q) add('(p.nombre ILIKE ? OR p.sku ILIKE ?)', `%${q.q}%`);
  if (q.categoria) add('c.codigo = ?', q.categoria);
  if (q.estado) add('p.estado = ?', q.estado);
  if (q.bajo_stock === 'true') w.push("p.estado = 'activo' AND p.stock <= p.stock_minimo");
  const where = w.length ? `WHERE ${w.join(' AND ')}` : '';
  const total = (await query(`SELECT count(*) ${FROM} ${where}`, p)).rows[0].count;
  const { rows } = await query(
    `SELECT ${PCOLS} ${FROM} ${where} ORDER BY p.${q.orden} LIMIT $${p.length + 1} OFFSET $${p.length + 2}`,
    [...p, q.limit, (q.page - 1) * q.limit]);
  res.json({ total, page: q.page, limit: q.limit, items: rows });
});

// Búsqueda semántica (lenguaje cotidiano): TF-IDF + similitud coseno
r.get('/busqueda', auth, async (req, res) => {
  const { q, limite } = z.object({ q: z.string().trim().min(2).max(200), limite: z.coerce.number().int().min(1).max(50).default(20) }).parse(req.query);
  const [prod, sin] = await Promise.all([
    query(`SELECT ${PCOLS} ${FROM} WHERE p.estado = 'activo'`),
    query('SELECT termino, equivalentes FROM sinonimos'),
  ]);
  const items = rankear(q, prod.rows, sin.rows).slice(0, limite);
  res.json({ consulta: q, total: items.length, items });
});

r.get('/productos/:sku', auth, async (req, res) => {
  const p = await producto(req.params.sku);
  if (!p) throw new AppError(404, 'NO_ENCONTRADO');
  res.json(p);
});

const esquema = z.object({
  nombre: z.string().trim().min(3).max(200), descripcion: z.string().trim().min(10).max(1000), categoria: z.string(),
  stock: z.number().int().min(0), stock_minimo: z.number().int().min(0), precio: z.number().positive(),
  ubicacion: z.string().trim().min(3).max(30), estado: z.enum(['activo', 'descontinuado']).default('activo'),
  imagen: z.string().max(120).nullish(),
});

const categoriaId = async (c, codigo) => {
  const { rows } = await c.query('SELECT id FROM categorias WHERE codigo = $1', [codigo]);
  if (!rows[0]) throw new AppError(400, 'DATO_INVALIDO');
  return rows[0].id;
};

r.post('/productos', auth, gestor, async (req, res) => {
  const d = esquema.parse(req.body);
  const sku = await tx(async (c) => {
    const cat = await categoriaId(c, d.categoria);
    const n = (await c.query("SELECT COALESCE(max(substring(sku from 4)::int), 0) + 1 AS n FROM productos WHERE sku ~ '^TU-[0-9]+$'")).rows[0].n;
    const sku = `TU-${String(n).padStart(3, '0')}`;
    const { rows } = await c.query(
      `INSERT INTO productos (sku, nombre, descripcion, categoria_id, stock, stock_minimo, precio, ubicacion, estado, imagen)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id`,
      [sku, d.nombre, d.descripcion, cat, d.stock, d.stock_minimo, d.precio, d.ubicacion.toUpperCase(), d.estado, d.imagen || null]);
    if (d.stock > 0)
      await c.query(`INSERT INTO movimientos_stock (producto_id, tipo, cantidad, stock_resultante, usuario_id, motivo) VALUES ($1,'ajuste',$2,$2,$3,'Stock inicial')`,
        [rows[0].id, d.stock, req.user.id]);
    return sku;
  });
  res.status(201).json(await producto(sku));
});

r.put('/productos/:sku', auth, gestor, async (req, res) => {
  const d = esquema.parse(req.body);
  await tx(async (c) => {
    const cur = (await c.query('SELECT id, stock FROM productos WHERE sku = $1 FOR UPDATE', [req.params.sku])).rows[0];
    if (!cur) throw new AppError(404, 'NO_ENCONTRADO');
    const cat = await categoriaId(c, d.categoria);
    await c.query(
      `UPDATE productos SET nombre=$1, descripcion=$2, categoria_id=$3, stock=$4, stock_minimo=$5, precio=$6, ubicacion=$7, estado=$8, imagen=$9 WHERE id=$10`,
      [d.nombre, d.descripcion, cat, d.stock, d.stock_minimo, d.precio, d.ubicacion.toUpperCase(), d.estado, d.imagen || null, cur.id]);
    if (d.stock !== cur.stock)                       // todo cambio de stock deja rastro en la bitácora
      await c.query(`INSERT INTO movimientos_stock (producto_id, tipo, cantidad, stock_resultante, usuario_id, motivo) VALUES ($1,'ajuste',$2,$3,$4,'Ajuste desde edición del producto')`,
        [cur.id, d.stock - cur.stock, d.stock, req.user.id]);
  });
  res.json(await producto(req.params.sku));
});

r.delete('/productos/:sku', auth, gestor, () => { throw new AppError(405, 'NO_SE_ELIMINA'); });

r.post('/productos/:sku/ingreso', auth, gestor, async (req, res) => {
  const d = z.object({ cantidad: z.number().int().positive(), motivo: z.string().max(200).optional() }).parse(req.body);
  await tx((c) => c.query('SELECT reponer_stock($1, $2, $3, $4)', [req.params.sku, d.cantidad, req.user.id, d.motivo || null]));
  res.status(201).json(await producto(req.params.sku));
});

r.get('/productos/:sku/movimientos', auth, gestor, async (req, res) => {
  const { rows } = await query(
    `SELECT m.id, m.tipo, m.cantidad, m.stock_resultante, m.solicitud_id, m.motivo, m.creado_en, u.nombres || ' ' || u.apellidos AS usuario
     FROM movimientos_stock m JOIN productos p ON p.id = m.producto_id LEFT JOIN usuarios u ON u.id = m.usuario_id
     WHERE p.sku = $1 ORDER BY m.id DESC LIMIT 100`, [req.params.sku]);
  res.json(rows);
});

export default r;
