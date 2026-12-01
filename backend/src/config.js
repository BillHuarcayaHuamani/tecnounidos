import 'dotenv/config';

const requerida = (k) => {
  if (!process.env[k]) throw new Error(`Falta la variable de entorno ${k}. Revisa tu archivo .env`);
  return process.env[k];
};

export const config = {
  port: Number(process.env.PORT || 3000),
  databaseUrl: requerida('DATABASE_URL'),
  dbSsl: process.env.DB_SSL ?? 'auto',
  jwtSecret: requerida('JWT_SECRET'),
  jwtExpires: process.env.JWT_EXPIRES || '8h',
  corsOrigins: (process.env.CORS_ORIGINS || 'http://localhost:5500,http://127.0.0.1:5500').split(',').map((s) => s.trim()),
  registroPublico: (process.env.REGISTRO_PUBLICO ?? 'true') === 'true',
};
