import { Router } from 'express';
import { z } from 'zod';
import { query } from '../db.js';
import { AppError } from '../utils/errors.js';
import { auth, admin } from '../middleware/auth.js';
import { usuarioPorId, perfilAcc, listaUsuarios } from './auth.js';

const r = Router();
r.use(auth);

r.get('/me', async (req, res) => res.json(await usuarioPorId(req.user.id)));

r.put('/me', async (req, res) => {
  const d = z.object({
    nombres: z.string().trim().min(2).max(60).optional(),
    apellidos: z.string().trim().min(2).max(80).optional(),
    telefono: z.string().regex(/^9\d{8}$/).optional(),
    direccion: z.string().max(200).optional(),
  }).parse(req.body);
  await query(
    `UPDATE usuarios SET nombres = COALESCE($1, nombres), apellidos = COALESCE($2, apellidos),
       telefono = COALESCE($3, telefono), direccion = COALESCE($4, direccion) WHERE id = $5`,
    [d.nombres, d.apellidos, d.telefono, d.direccion, req.user.id]);
  res.json(await usuarioPorId(req.user.id));
});

r.get('/me/accesibilidad', async (req, res) => res.json(await perfilAcc(req.user.id)));

// Perfil de accesibilidad por empleado: reemplaza al localStorage del prototipo
r.put('/me/accesibilidad', async (req, res) => {
  const d = z.object({
    idioma: z.enum(['es', 'qu']).optional(), alto_contraste: z.boolean().optional(), texto_grande: z.boolean().optional(),
    narracion: z.boolean().optional(), vibracion: z.boolean().optional(),
  }).parse(req.body);
  const m = { ...(await perfilAcc(req.user.id)), ...d };
  await query(
    `INSERT INTO perfiles_accesibilidad (usuario_id, idioma, alto_contraste, texto_grande, narracion, vibracion)
     VALUES ($1,$2,$3,$4,$5,$6)
     ON CONFLICT (usuario_id) DO UPDATE SET idioma = EXCLUDED.idioma, alto_contraste = EXCLUDED.alto_contraste,
       texto_grande = EXCLUDED.texto_grande, narracion = EXCLUDED.narracion, vibracion = EXCLUDED.vibracion`,
    [req.user.id, m.idioma, m.alto_contraste, m.texto_grande, m.narracion, m.vibracion]);
  res.json(await perfilAcc(req.user.id));
});

r.get('/', admin, async (_req, res) => res.json((await listaUsuarios()).rows));

r.patch('/:id', admin, async (req, res) => {
  const d = z.object({ rol_id: z.number().int().min(1).max(3).optional(), activo: z.boolean().optional() }).parse(req.body);
  const { rowCount } = await query('UPDATE usuarios SET rol_id = COALESCE($1, rol_id), activo = COALESCE($2, activo) WHERE id = $3',
    [d.rol_id, d.activo, Number(req.params.id)]);
  if (!rowCount) throw new AppError(404, 'NO_ENCONTRADO');
  res.json(await usuarioPorId(Number(req.params.id)));
});

export default r;
