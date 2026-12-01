import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import rateLimit from 'express-rate-limit';
import { query, tx } from '../db.js';
import { config } from '../config.js';
import { AppError } from '../utils/errors.js';
import { auth, authOpcional, firmarToken } from '../middleware/auth.js';

const r = Router();
const limite = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  handler: (_req, _res, next) => next(new AppError(429, 'DEMASIADOS_INTENTOS')),
});

const USUARIO = `SELECT u.id, u.codigo_empleado, u.nombres, u.apellidos, u.dni, u.correo, u.telefono, u.direccion,
  u.area_id, u.activo, r.codigo AS rol FROM usuarios u JOIN roles r ON r.id = u.rol_id`;
export const usuarioPorId = async (id) => (await query(`${USUARIO} WHERE u.id = $1`, [id])).rows[0];
export const perfilAcc = async (id) =>
  (await query('SELECT idioma, alto_contraste, texto_grande, narracion, vibracion FROM perfiles_accesibilidad WHERE usuario_id = $1', [id])).rows[0];
export const listaUsuarios = () => query(`${USUARIO} ORDER BY u.id`);

r.post('/login', limite, async (req, res) => {
  const { correo, password } = z.object({ correo: z.string().email(), password: z.string().min(1) }).parse(req.body);
  const { rows } = await query('SELECT id, password_hash, activo FROM usuarios WHERE correo = $1', [correo]);
  const ok = rows[0] && rows[0].activo && (await bcrypt.compare(password, rows[0].password_hash));
  if (!ok) throw new AppError(401, 'CREDENCIALES_INVALIDAS');
  await query('UPDATE usuarios SET ultimo_acceso = now() WHERE id = $1', [rows[0].id]);
  const usuario = await usuarioPorId(rows[0].id);
  res.json({ token: firmarToken(usuario), usuario, accesibilidad: await perfilAcc(usuario.id) });
});

const registro = z.object({
  nombres: z.string().trim().min(2).max(60),
  apellidos: z.string().trim().min(2).max(80),
  dni: z.string().regex(/^\d{8}$/),
  correo: z.string().email(),
  telefono: z.string().regex(/^9\d{8}$/),
  direccion: z.string().max(200).optional(),
  password: z.string().min(8).regex(/[A-Za-z]/).regex(/\d/),
  codigo_empleado: z.string().max(20).optional(),
  rol_id: z.number().int().min(1).max(3).optional(), // solo lo respeta si lo envía un administrador
});

r.post('/register', limite, authOpcional, async (req, res) => {
  const d = registro.parse(req.body);
  const esAdmin = req.user?.rol === 'administrador';
  if (!config.registroPublico && !esAdmin) throw new AppError(403, 'REGISTRO_CERRADO');
  const hash = await bcrypt.hash(d.password, 10);
  const id = await tx(async (c) => {
    const { rows } = await c.query(
      `INSERT INTO usuarios (codigo_empleado, nombres, apellidos, dni, correo, telefono, direccion, password_hash, rol_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id`,
      [d.codigo_empleado || null, d.nombres, d.apellidos, d.dni, d.correo, d.telefono, d.direccion || null, hash, esAdmin && d.rol_id ? d.rol_id : 1]);
    await c.query('INSERT INTO perfiles_accesibilidad (usuario_id) VALUES ($1)', [rows[0].id]);
    return rows[0].id;
  });
  const usuario = await usuarioPorId(id);
  res.status(201).json({ token: firmarToken(usuario), usuario, accesibilidad: await perfilAcc(id) });
});

r.get('/me', auth, async (req, res) => {
  res.json({ usuario: await usuarioPorId(req.user.id), accesibilidad: await perfilAcc(req.user.id) });
});
r.post('/logout', (_req, res) => res.status(204).end()); // el token no se guarda en el servidor: basta con descartarlo en el cliente

export default r;
