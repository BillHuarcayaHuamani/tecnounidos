-- Datos de prueba de TecnoUnidos S.A. (ejecutar después de schema.sql)
INSERT INTO roles (id, codigo, nombre) VALUES
  (1, 'solicitante', 'Empleado solicitante'),
  (2, 'gestor_almacen', 'Gestor de almacén'),
  (3, 'administrador', 'Administrador');

INSERT INTO categorias (codigo, nombre_es, nombre_qu) VALUES
  ('repuestos', 'Repuestos', 'Repuestokuna'),
  ('almacenamiento', 'Almacenamiento', 'Waqaychana'),
  ('redes', 'Cables y redes', 'Cablekuna, redkuna'),
  ('perifericos', 'Periféricos', 'Yanapakuqkuna');

INSERT INTO areas_clientes (nombre, documento, tipo, contacto, correo, telefono, ciudad) VALUES
  ('Mantenimiento de campo', NULL, 'area_interna', 'Jefatura de campo', 'campo@tecnounidos.pe', '987000001', 'Lima'),
  ('Soporte técnico', NULL, 'area_interna', 'Jefatura de soporte', 'soporte@tecnounidos.pe', '987000002', 'Lima'),
  ('Constructora Andes S.A.C.', 'RUC 20512345678', 'empresa', 'María Quispe', 'compras@andes.pe', '987654321', 'Cusco'),
  ('Servicios Tecnológicos del Sur E.I.R.L.', 'RUC 20498765432', 'empresa', 'Luis Mamani', 'logistica@tecsur.pe', '954321876', 'Arequipa'),
  ('Clínica San Isidro', 'RUC 20601234567', 'empresa', 'Rosa Huamán', 'sistemas@clinicasi.pe', '912345678', 'Lima'),
  ('Carlos Ramírez Torres', 'DNI 45678123', 'persona', 'Carlos Ramírez', 'carlos.ramirez@correo.com', '965874123', 'Huancayo'),
  ('Ana Flores Condori', 'DNI 70123456', 'persona', 'Ana Flores', 'ana.flores@correo.com', '931258746', 'Puno');

-- Cuentas de prueba (contraseñas cifradas con bcrypt mediante pgcrypto)
INSERT INTO usuarios (codigo_empleado, nombres, apellidos, dni, correo, telefono, direccion, password_hash, rol_id, area_id) VALUES
  ('EMP-001', 'Carlos Andrés', 'Quispe Mamani', '45678912', 'demo@tecnounidos.pe', '987654321', 'Almacén central, Lima', crypt('Demo1234', gen_salt('bf', 10)), 1, 1),
  ('EMP-002', 'Piero', 'Vidal Salazar', '70123987', 'tecnico@tecnounidos.pe', '912345987', 'Almacén central, Lima', crypt('Tech1234', gen_salt('bf', 10)), 2, 2),
  ('EMP-003', 'Bill Ítalo', 'Huarcaya Huamani', '70456123', 'admin@tecnounidos.pe', '912345111', 'Oficina central, Lima', crypt('Admin1234', gen_salt('bf', 10)), 3, 2);
INSERT INTO perfiles_accesibilidad (usuario_id) SELECT id FROM usuarios;

INSERT INTO productos (sku, nombre, descripcion, categoria_id, stock, stock_minimo, precio, ubicacion, estado)
SELECT v.sku, v.nombre, v.nombre || '. Producto de catálogo TecnoUnidos.', c.id, v.stock, v.minimo, v.precio, v.ubic, v.estado::estado_producto
FROM (VALUES
  ('TU-001', 'Módulo Display LCD FHD 15.6 pulgadas para laptop', 'repuestos', 14, 5, 259.00, 'A-01-02', 'activo'),
  ('TU-002', 'Cargador adaptador de energía universal 65W AC', 'repuestos', 42, 10, 89.00, 'A-02-01', 'activo'),
  ('TU-003', 'Unidad de almacenamiento disco estado sólido SSD 1TB NVMe', 'almacenamiento', 8, 10, 319.00, 'B-01-03', 'activo'),
  ('TU-004', 'Cable de red estructurado Ethernet UTP Categoría 6', 'redes', 120, 40, 25.00, 'C-03-01', 'activo'),
  ('TU-005', 'Batería de repuesto para laptop 11.1V 5200mAh', 'repuestos', 0, 6, 149.00, 'A-03-04', 'activo'),
  ('TU-006', 'Teclado inalámbrico español con teclado numérico', 'perifericos', 33, 10, 79.00, 'D-01-01', 'activo'),
  ('TU-007', 'Mouse inalámbrico ergonómico 2.4GHz', 'perifericos', 5, 12, 45.00, 'D-01-02', 'activo'),
  ('TU-008', 'Router WiFi 6 doble banda AX1800', 'redes', 17, 6, 229.00, 'C-01-05', 'activo'),
  ('TU-009', 'Memoria RAM 16GB DDR4 SODIMM para laptop', 'almacenamiento', 26, 8, 189.00, 'B-02-02', 'activo'),
  ('TU-010', 'Pantalla flexible LED 14 pulgadas para laptop (modelo anterior)', 'repuestos', 2, 5, 199.00, 'A-01-04', 'descontinuado')
) AS v(sku, nombre, cat, stock, minimo, precio, ubic, estado)
JOIN categorias c ON c.codigo = v.cat;

INSERT INTO movimientos_stock (producto_id, tipo, cantidad, stock_resultante, motivo)
SELECT id, 'ajuste', stock, stock, 'Inventario inicial' FROM productos WHERE stock > 0;

INSERT INTO sinonimos (termino, equivalentes) VALUES
  ('pantalla', 'display lcd monitor'), ('disco', 'ssd almacenamiento'), ('rapido', 'ssd nvme'),
  ('internet', 'red ethernet wifi'), ('cable', 'ethernet utp'), ('guardar', 'almacenamiento'),
  ('archivos', 'almacenamiento'), ('corriente', 'energia cargador'), ('pila', 'bateria'),
  ('oficina', 'laptop'), ('raton', 'mouse');

-- Solicitudes de ejemplo (usan el mismo caso de prueba que el prototipo: #4503 falla por falta de stock)
INSERT INTO solicitudes (id, solicitante_id, area_id, estado, urgencia, justificacion, creado_en)
SELECT v.id, u.id, u.area_id, v.estado::estado_solicitud, v.urgencia::urgencia, v.justif, v.fecha::timestamptz
FROM (VALUES
  (4501, 'demo@tecnounidos.pe', 'pendiente', 'normal',  'Reposición de equipos de campo', '2026-10-05'),
  (4502, 'demo@tecnounidos.pe', 'pendiente', 'alta',    'Cambio de pantalla de laptop de oficina', '2026-10-05'),
  (4503, 'demo@tecnounidos.pe', 'pendiente', 'critica', 'Equipo detenido por batería defectuosa', '2026-10-04'),
  (4504, 'tecnico@tecnounidos.pe', 'en_proceso', 'normal', 'Teclado para puesto nuevo', '2026-10-04'),
  (4505, 'demo@tecnounidos.pe', 'entregado', 'normal', 'Cableado de la sede Cusco', '2026-10-02'),
  (4506, 'demo@tecnounidos.pe', 'entregado', 'normal', 'Router de repuesto', '2026-09-30')
) AS v(id, correo, estado, urgencia, justif, fecha) JOIN usuarios u ON u.correo = v.correo;
SELECT setval('seq_numero_solicitud', 4506);

INSERT INTO solicitud_detalle (solicitud_id, producto_id, cantidad, precio_unitario)
SELECT v.sol, p.id, v.cant, p.precio
FROM (VALUES (4501,'TU-003',5),(4501,'TU-002',3),(4502,'TU-001',4),(4503,'TU-005',2),(4504,'TU-006',1),(4505,'TU-004',10),(4506,'TU-008',2)) AS v(sol, sku, cant)
JOIN productos p ON p.sku = v.sku;
