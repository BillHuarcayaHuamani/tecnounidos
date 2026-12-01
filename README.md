# TecnoUnidos S.A. · Ecosistema digital B2E

Proyecto final de **Interacción Hombre-Máquina** (UPC, 2026-II). Ecosistema para empleados con búsqueda semántica, accesibilidad universal (alto contraste, texto grande, quechua, dictado y comandos de voz, narración, vibración), **realidad aumentada** (portal) y **realidad virtual** (almacén 3D).

## Arquitectura
```
Portal del empleado  ┐                      ┌── PostgreSQL (Supabase)
(HTML/CSS/JS)        ├──► API REST (Node.js + Express, Render) ──┤
Intranet de almacén  ┘     JWT · roles · transacciones            └── tablas, funciones y vistas (backend/db)
```

| Carpeta | Contenido |
| --- | --- |
| `frontend/tienda-b2e` | Portal del empleado: búsqueda, solicitudes, «Mis solicitudes», cuenta, visor 3D / AR |
| `frontend/intranet-b2e` | Intranet: panel, inventario, productos, clientes y áreas, pedidos, almacén 3D (VR) |
| `backend` | API REST, esquema SQL, datos de prueba y pruebas automáticas |
| `.github/workflows` | Publicación automática de `frontend/` en GitHub Pages |

## Ejecutar en local
1. **Base de datos:** crea un proyecto en Supabase y ejecuta en el SQL Editor `backend/db/schema.sql`, `seed.sql` y `supabase_hardening.sql` (en ese orden).
2. **API:**
   ```bash
   cd backend
   npm install
   cp .env.example .env      # completa DATABASE_URL y JWT_SECRET
   npm run db:check
   npm run dev               # http://localhost:3000/api/v1/health
   ```
3. **Sitios:** sirve la carpeta `frontend/` con Live Server (puerto 5500) o `python -m http.server` y abre `frontend/index.html`.
   No abras los HTML con doble clic: el navegador bloquea los modelos 3D y las llamadas a la API.

## Cuentas de prueba
| Rol | Correo | Contraseña |
| --- | --- | --- |
| Solicitante (portal) | demo@tecnounidos.pe | Demo1234 |
| Gestor de almacén (intranet) | tecnico@tecnounidos.pe | Tech1234 |
| Administrador | admin@tecnounidos.pe | Admin1234 |

## Despliegue
- **Base de datos:** Supabase (plan gratuito).
- **API:** Render (Web Service). Directorio raíz `backend`, comando de compilación `npm install`, comando de inicio `npm start`. Variables: `DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGINS` (por ejemplo `https://USUARIO.github.io`), `REGISTRO_PUBLICO`.
- **Sitios:** GitHub Pages con el flujo `.github/workflows/pages.yml` (Settings → Pages → Source: GitHub Actions).
- Antes de publicar, reemplaza `PROD_API` en `frontend/tienda-b2e/js/config.js` y `frontend/intranet-b2e/js/config.js` por la URL de la API en Render.
- El plan gratuito de Render duerme el servicio tras 15 minutos sin uso: la primera petición puede tardar hasta un minuto.

## Pruebas
`cd backend && npm test` ejecuta 10 pruebas de integración (modifican los datos de prueba: úsalas en una base de pruebas).

## Accesibilidad e investigación
Auditoría WCAG 2.1 AA, estrategias de diseño inclusivo y taller de validación se documentan en la memoria del proyecto. Cada modo (contraste, texto, idioma, narración, vibración) se guarda en el perfil del empleado.
