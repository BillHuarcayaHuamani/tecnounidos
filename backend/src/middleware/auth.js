import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { AppError } from '../utils/errors.js';

export const firmarToken = (u) =>
  jwt.sign({ sub: u.id, rol: u.rol, nombre: u.nombres }, config.jwtSecret, { expiresIn: config.jwtExpires });

function leer(req) {
  const h = req.get('Authorization') || '';
  if (!h.startsWith('Bearer ')) return null;
  try {
    const p = jwt.verify(h.slice(7), config.jwtSecret);
    return { id: p.sub, rol: p.rol, nombre: p.nombre };
  } catch { return null; }
}

/** Exige sesión iniciada. */
export function auth(req, _res, next) {
  req.user = leer(req);
  if (!req.user) throw new AppError(401, 'NO_AUTENTICADO');
  next();
}

/** Lee la sesión si existe, pero no la exige. */
export function authOpcional(req, _res, next) {
  req.user = leer(req);
  next();
}

/** Exige uno de los roles indicados (solicitante | gestor_almacen | administrador). */
export const rol = (...roles) => (req, _res, next) => {
  if (!roles.includes(req.user.rol)) throw new AppError(403, 'PROHIBIDO');
  next();
};
export const gestor = rol('gestor_almacen', 'administrador');
export const admin = rol('administrador');
