# TecnoUnidos S.A. · Backend (API REST)

API del ecosistema B2E (Portal del empleado e Intranet de almacenes). Node.js 20+, Express 5 y PostgreSQL (Supabase).

## Ejecutar en local
1. Instala Node.js 20 o superior desde https://nodejs.org
2. En esta carpeta: `npm install`
3. Copia `.env.example` como `.env` y completa:
   - `DATABASE_URL` con la cadena **Session pooler** de Supabase (reemplaza `[YOUR-PASSWORD]`)
   - `JWT_SECRET` con un valor largo: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`
4. Comprueba la base de datos: `npm run db:check`
5. Inicia la API: `npm run dev` y abre http://localhost:3000/api/v1/health

## Base de datos
Ejecutar en el SQL Editor de Supabase, en este orden: `db/schema.sql`, `db/seed.sql`, `db/supabase_hardening.sql`.
`db/reset.sql` borra todo para empezar de cero.

## Cuentas de prueba
| Rol | Correo | Contraseña |
| --- | --- | --- |
| Solicitante | demo@tecnounidos.pe | Demo1234 |
| Gestor de almacén | tecnico@tecnounidos.pe | Tech1234 |
| Administrador | admin@tecnounidos.pe | Admin1234 |

## Uso
Las rutas protegidas piden `Authorization: Bearer <token>` (el token lo devuelve `POST /api/v1/auth/login`).
Los mensajes de error salen en español o quechua según el encabezado `Accept-Language`.

## Pruebas
`npm test` (modifica datos de prueba: úsalo en una base de pruebas o rehaz `reset.sql`, `schema.sql` y `seed.sql`).
