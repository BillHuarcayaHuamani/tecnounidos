-- ============================================================================
-- TecnoUnidos S.A. · Ecosistema B2E · Esquema de base de datos (PostgreSQL 15+)
-- Uso:  psql -d tecnounidos -f db/schema.sql  &&  psql -d tecnounidos -f db/seed.sql
-- ============================================================================
CREATE EXTENSION IF NOT EXISTS citext;    -- correos sin distinguir mayúsculas
CREATE EXTENSION IF NOT EXISTS pg_trgm;   -- búsqueda por similitud (respaldo del motor semántico)
CREATE EXTENSION IF NOT EXISTS pgcrypto;  -- bcrypt para las cuentas de prueba (el backend usa bcrypt en producción)

-- ---------- Tipos enumerados ------------------------------------------------
CREATE TYPE estado_producto   AS ENUM ('activo', 'descontinuado');
CREATE TYPE estado_solicitud  AS ENUM ('pendiente', 'en_proceso', 'entregado', 'cancelado');
CREATE TYPE urgencia          AS ENUM ('normal', 'alta', 'critica');
CREATE TYPE tipo_movimiento   AS ENUM ('ingreso', 'salida_solicitud', 'ajuste', 'devolucion');
CREATE TYPE tipo_area         AS ENUM ('area_interna', 'empresa', 'persona');
CREATE TYPE idioma_ui         AS ENUM ('es', 'qu');
CREATE TYPE variante_ab       AS ENUM ('A_original', 'B_optimizada');
CREATE TYPE resultado_tarea   AS ENUM ('completa', 'con_dificultad', 'no_completa');

-- ---------- Usuarios y accesibilidad ---------------------------------------
CREATE TABLE roles (
  id     smallint PRIMARY KEY,
  codigo text UNIQUE NOT NULL,            -- solicitante | gestor_almacen | administrador
  nombre text NOT NULL
);

CREATE TABLE areas_clientes (
  id        serial PRIMARY KEY,
  nombre    text NOT NULL,
  documento text,                         -- RUC o DNI
  tipo      tipo_area NOT NULL,
  contacto  text,
  correo    citext,
  telefono  text,
  ciudad    text,
  activo    boolean NOT NULL DEFAULT true,
  creado_en timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE usuarios (
  id              serial PRIMARY KEY,
  codigo_empleado text UNIQUE,
  nombres         text NOT NULL,
  apellidos       text NOT NULL,
  dni             char(8) UNIQUE CHECK (dni ~ '^[0-9]{8}$'),
  correo          citext UNIQUE NOT NULL,
  telefono        varchar(9) CHECK (telefono ~ '^9[0-9]{8}$'),
  direccion       text,                   -- área o ubicación de entrega
  password_hash   text NOT NULL,
  rol_id          smallint NOT NULL REFERENCES roles(id),
  area_id         integer REFERENCES areas_clientes(id),
  activo          boolean NOT NULL DEFAULT true,
  creado_en       timestamptz NOT NULL DEFAULT now(),
  ultimo_acceso   timestamptz
);

-- Perfil de accesibilidad por empleado (reemplaza el localStorage del prototipo)
CREATE TABLE perfiles_accesibilidad (
  usuario_id     integer PRIMARY KEY REFERENCES usuarios(id) ON DELETE CASCADE,
  idioma         idioma_ui NOT NULL DEFAULT 'es',
  alto_contraste boolean NOT NULL DEFAULT false,
  texto_grande   boolean NOT NULL DEFAULT false,
  narracion      boolean NOT NULL DEFAULT false,
  vibracion      boolean NOT NULL DEFAULT true,
  actualizado_en timestamptz NOT NULL DEFAULT now()
);

-- ---------- Catálogo e inventario -------------------------------------------
CREATE TABLE categorias (
  id        smallserial PRIMARY KEY,
  codigo    text UNIQUE NOT NULL,
  nombre_es text NOT NULL,
  nombre_qu text
);

CREATE TABLE productos (
  id             serial PRIMARY KEY,
  sku            text UNIQUE NOT NULL CHECK (sku ~ '^[A-Z]{2,3}-[0-9]{3,}$'),
  nombre         text NOT NULL CHECK (char_length(nombre) >= 3),
  descripcion    text NOT NULL CHECK (char_length(descripcion) >= 10),
  categoria_id   smallint NOT NULL REFERENCES categorias(id),
  stock          integer NOT NULL DEFAULT 0 CHECK (stock >= 0),
  stock_minimo   integer NOT NULL DEFAULT 0 CHECK (stock_minimo >= 0),
  precio         numeric(10,2) NOT NULL CHECK (precio > 0),
  ubicacion      text NOT NULL,
  estado         estado_producto NOT NULL DEFAULT 'activo',
  imagen         text,                    -- nombre del archivo en assets/img/productos/
  creado_en      timestamptz NOT NULL DEFAULT now(),
  actualizado_en timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_productos_categoria ON productos (categoria_id);
CREATE INDEX idx_productos_estado    ON productos (estado);
CREATE INDEX idx_productos_nombre_trgm ON productos USING gin (nombre gin_trgm_ops);

-- Diccionario de sinónimos del buscador semántico (administrable sin tocar el código)
CREATE TABLE sinonimos (
  termino      text PRIMARY KEY,
  equivalentes text NOT NULL
);

-- ---------- Solicitudes (pedidos B2E) ---------------------------------------
CREATE SEQUENCE seq_numero_solicitud START 4501;

CREATE TABLE solicitudes (
  id                integer PRIMARY KEY DEFAULT nextval('seq_numero_solicitud'),
  solicitante_id    integer NOT NULL REFERENCES usuarios(id),
  area_id           integer REFERENCES areas_clientes(id),
  estado            estado_solicitud NOT NULL DEFAULT 'pendiente',
  urgencia          urgencia NOT NULL DEFAULT 'normal',
  justificacion     text,
  clave_idempotencia uuid,                -- evita duplicados por reintentos o doble clic
  creado_en         timestamptz NOT NULL DEFAULT now(),
  procesado_por     integer REFERENCES usuarios(id),
  procesado_en      timestamptz,
  entregado_en      timestamptz,
  UNIQUE (solicitante_id, clave_idempotencia)
);
ALTER SEQUENCE seq_numero_solicitud OWNED BY solicitudes.id;
CREATE INDEX idx_solicitudes_estado ON solicitudes (estado, creado_en DESC);
CREATE INDEX idx_solicitudes_solicitante ON solicitudes (solicitante_id);

CREATE TABLE solicitud_detalle (
  id              serial PRIMARY KEY,
  solicitud_id    integer NOT NULL REFERENCES solicitudes(id) ON DELETE CASCADE,
  producto_id     integer NOT NULL REFERENCES productos(id),
  cantidad        integer NOT NULL CHECK (cantidad > 0),
  precio_unitario numeric(10,2) NOT NULL CHECK (precio_unitario > 0),   -- precio referencial al momento de la solicitud
  UNIQUE (solicitud_id, producto_id)
);

-- Bitácora de stock: cada cambio de inventario deja rastro auditable
CREATE TABLE movimientos_stock (
  id               bigserial PRIMARY KEY,
  producto_id      integer NOT NULL REFERENCES productos(id),
  tipo             tipo_movimiento NOT NULL,
  cantidad         integer NOT NULL CHECK (cantidad <> 0),               -- con signo: entradas (+) y salidas (-)
  stock_resultante integer NOT NULL CHECK (stock_resultante >= 0),
  solicitud_id     integer REFERENCES solicitudes(id),
  usuario_id       integer REFERENCES usuarios(id),
  motivo           text,
  creado_en        timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_mov_producto ON movimientos_stock (producto_id, creado_en DESC);

-- ---------- Registro de interacción (logging de uso) -------------------------
CREATE TABLE ux_eventos (
  id          bigserial PRIMARY KEY,
  sesion_id   uuid NOT NULL,
  usuario_id  integer REFERENCES usuarios(id) ON DELETE SET NULL,
  app         text NOT NULL CHECK (app IN ('portal', 'intranet')),
  pagina      text,
  evento      text NOT NULL,              -- search, order_ok, dictate, lang, hc ...
  detalle     jsonb NOT NULL DEFAULT '{}',
  t_ms        integer,
  navegador   text,
  dispositivo text,
  creado_en   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_ux_sesion ON ux_eventos (sesion_id);
CREATE INDEX idx_ux_evento ON ux_eventos (evento, creado_en);

-- ---------- Medición de pruebas A/B y de usabilidad ---------------------------
CREATE TABLE ab_sesiones (
  id               serial PRIMARY KEY,
  participante     text NOT NULL,          -- código anonimizado (TI-1, P1 ...)
  variante         variante_ab NOT NULL,   -- A_original (línea base APF1) | B_optimizada
  perfil           text,
  condicion        text,                   -- daltonismo, baja visión, etc. (solo con consentimiento)
  navegador        text,
  dispositivo      text,
  tecnologia_apoyo text,
  modalidad        text,
  video_url        text,
  inicio           timestamptz NOT NULL DEFAULT now(),
  fin              timestamptz,
  UNIQUE (participante, variante)
);

CREATE TABLE ab_tareas (
  id        serial PRIMARY KEY,
  sesion_id integer NOT NULL REFERENCES ab_sesiones(id) ON DELETE CASCADE,
  tarea     text NOT NULL,
  tiempo_s  numeric(6,1) NOT NULL CHECK (tiempo_s >= 0),
  resultado resultado_tarea NOT NULL,
  errores   smallint NOT NULL DEFAULT 0 CHECK (errores >= 0),
  clics     integer CHECK (clics >= 0),
  seq       smallint CHECK (seq BETWEEN 1 AND 7),
  UNIQUE (sesion_id, tarea)
);

CREATE TABLE ab_sus (
  sesion_id  integer PRIMARY KEY REFERENCES ab_sesiones(id) ON DELETE CASCADE,
  respuestas smallint[] NOT NULL
             CHECK (array_length(respuestas, 1) = 10 AND respuestas <@ ARRAY[1,2,3,4,5]::smallint[]),
  puntaje    numeric(4,1) GENERATED ALWAYS AS (
    ((respuestas[1]-1) + (5-respuestas[2]) + (respuestas[3]-1) + (5-respuestas[4]) + (respuestas[5]-1)
     + (5-respuestas[6]) + (respuestas[7]-1) + (5-respuestas[8]) + (respuestas[9]-1) + (5-respuestas[10])) * 2.5
  ) STORED
);

CREATE VIEW v_resumen_ab AS
SELECT s.variante,
       count(DISTINCT s.id)                                  AS participantes,
       round(avg(t.tiempo_s), 1)                             AS tiempo_medio_s,
       round(avg(t.errores), 2)                              AS errores_por_tarea,
       round(100.0 * avg((t.resultado = 'completa')::int), 1) AS exito_sin_dificultad_pct
FROM ab_sesiones s JOIN ab_tareas t ON t.sesion_id = s.id
GROUP BY s.variante;

CREATE VIEW v_sus_ab AS
SELECT s.variante, count(*) AS n, round(avg(u.puntaje), 1) AS sus_medio, round(stddev_samp(u.puntaje), 1) AS desviacion
FROM ab_sesiones s JOIN ab_sus u ON u.sesion_id = s.id
GROUP BY s.variante;

-- ---------- Reglas de integridad -------------------------------------------
-- Los productos no se eliminan: se cambian a 'descontinuado' (decisión de diseño del APF2)
CREATE FUNCTION fn_bloquear_borrado() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'Los registros de % no se eliminan; use el estado descontinuado.', TG_TABLE_NAME
    USING ERRCODE = 'TU001';
END $$;
CREATE TRIGGER trg_productos_no_delete BEFORE DELETE ON productos
  FOR EACH ROW EXECUTE FUNCTION fn_bloquear_borrado();

CREATE FUNCTION fn_actualizado_en() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.actualizado_en := now();
  RETURN NEW;
END $$;
CREATE TRIGGER trg_productos_touch BEFORE UPDATE ON productos
  FOR EACH ROW EXECUTE FUNCTION fn_actualizado_en();
CREATE TRIGGER trg_perfiles_touch BEFORE UPDATE ON perfiles_accesibilidad
  FOR EACH ROW EXECUTE FUNCTION fn_actualizado_en();

-- ---------- Operaciones transaccionales ------------------------------------
-- Procesar una solicitud: descuenta stock de forma atómica y sin carreras.
--   TU404 = no existe · TU409 = ya procesada · TU422 = stock insuficiente (DETAIL = SKU afectado)
CREATE FUNCTION procesar_solicitud(p_solicitud integer, p_usuario integer) RETURNS void
LANGUAGE plpgsql AS $$
DECLARE
  d       record;
  v_estado estado_solicitud;
  v_stock  integer;
BEGIN
  SELECT estado INTO v_estado FROM solicitudes WHERE id = p_solicitud FOR UPDATE;   -- bloquea la solicitud
  IF NOT FOUND THEN
    RAISE EXCEPTION 'La solicitud % no existe', p_solicitud USING ERRCODE = 'TU404';
  END IF;
  IF v_estado <> 'pendiente' THEN
    RAISE EXCEPTION 'La solicitud % ya fue procesada', p_solicitud USING ERRCODE = 'TU409';
  END IF;

  FOR d IN
    SELECT sd.producto_id, sd.cantidad, p.sku
    FROM solicitud_detalle sd JOIN productos p ON p.id = sd.producto_id
    WHERE sd.solicitud_id = p_solicitud
    ORDER BY sd.producto_id                               -- orden fijo: evita interbloqueos
  LOOP
    UPDATE productos SET stock = stock - d.cantidad
     WHERE id = d.producto_id AND stock >= d.cantidad
    RETURNING stock INTO v_stock;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Stock insuficiente para %', d.sku USING ERRCODE = 'TU422', DETAIL = d.sku;
    END IF;
    INSERT INTO movimientos_stock (producto_id, tipo, cantidad, stock_resultante, solicitud_id, usuario_id, motivo)
    VALUES (d.producto_id, 'salida_solicitud', -d.cantidad, v_stock, p_solicitud, p_usuario, 'Solicitud #' || p_solicitud);
  END LOOP;

  UPDATE solicitudes SET estado = 'en_proceso', procesado_por = p_usuario, procesado_en = now()
   WHERE id = p_solicitud;
END $$;

-- Reponer stock (ingreso de mercadería) con rastro en la bitácora
CREATE FUNCTION reponer_stock(p_sku text, p_cantidad integer, p_usuario integer, p_motivo text) RETURNS integer
LANGUAGE plpgsql AS $$
DECLARE
  v_id    integer;
  v_stock integer;
BEGIN
  IF p_cantidad <= 0 THEN
    RAISE EXCEPTION 'La cantidad debe ser mayor a 0' USING ERRCODE = 'TU400';
  END IF;
  UPDATE productos SET stock = stock + p_cantidad WHERE sku = p_sku RETURNING id, stock INTO v_id, v_stock;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'El producto % no existe', p_sku USING ERRCODE = 'TU404';
  END IF;
  INSERT INTO movimientos_stock (producto_id, tipo, cantidad, stock_resultante, usuario_id, motivo)
  VALUES (v_id, 'ingreso', p_cantidad, v_stock, p_usuario, COALESCE(p_motivo, 'Reposición de stock'));
  RETURN v_stock;
END $$;
