import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { z } from 'zod';
import { config } from './config.js';
import { AppError, mensaje, desdePg } from './utils/errors.js';
import authRoutes from './routes/auth.js';
import usuariosRoutes from './routes/usuarios.js';
import catalogoRoutes from './routes/catalogo.js';
import solicitudesRoutes from './routes/solicitudes.js';
import gestionRoutes from './routes/gestion.js';

export const app = express();
app.disable('x-powered-by');
app.use(helmet());
app.use(cors({ origin: config.corsOrigins, allowedHeaders: ['Content-Type', 'Authorization', 'Idempotency-Key', 'Accept-Language'] }));
app.use(express.json({ limit: '200kb' }));
app.use((req, _res, next) => {                       // idioma de los mensajes: es (por defecto) o qu
  req.lang = (req.get('Accept-Language') || 'es').toLowerCase().startsWith('qu') ? 'qu' : 'es';
  next();
});

const api = express.Router();
api.use('/auth', authRoutes);
api.use('/usuarios', usuariosRoutes);
api.use(catalogoRoutes);
api.use('/solicitudes', solicitudesRoutes);
api.use(gestionRoutes);
app.use('/api/v1', api);

app.use((_req, _res, next) => next(new AppError(404, 'NO_ENCONTRADO')));

// Manejador central de errores: respuesta {codigo, mensaje, accion?}
app.use((err, req, res, _next) => {
  let e = err;
  if (err instanceof z.ZodError) {
    e = new AppError(400, 'DATO_INVALIDO');
    e.detalle = err.issues.map((i) => ({ campo: i.path.join('.'), problema: i.message }));
  } else if (!(err instanceof AppError)) {
    e = desdePg(err) || new AppError(500, 'ERROR_INTERNO');
    if (e.status === 500) console.error(err);
  }
  res.status(e.status).json({
    codigo: e.codigo,
    mensaje: mensaje(req.lang, e.codigo, e.params),
    ...(e.accion && { accion: e.accion }),
    ...(e.detalle && { detalle: e.detalle }),
  });
});
