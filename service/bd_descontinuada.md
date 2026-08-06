-- ============================================================================
-- Esquema base: ventas y stock para una PYME (caso inicial: pasteleria)
-- Motor: PostgreSQL 18
--
-- Convenciones y decisiones:
--   * Tablas en singular, snake_case (elegir una convencion y sostenerla).
--   * PK: bigint GENERATED ALWAYS AS IDENTITY. Si algun dia necesitas IDs
--     globales (sincronizar sucursales, SaaS distribuido), PG18 trae uuidv7().
--   * Dinero: numeric(14,2). Nunca float/real (acumulan errores de redondeo).
--   * Cantidades: numeric(12,3), permite vender 0.5 kg.
--   * Fechas: timestamptz. Se almacena en UTC; el huso de Chile cambia con el
--     horario de verano y timestamptz lo absorbe sin tocar los datos.
--   * Catalogos simples (codigo + nombre): tipo_parametro / parametro.
--     Catalogos con campos o relaciones propias: tabla dedicada (ej. marca).
--   * Borrado logico via "activo": nunca DELETE sobre datos con historial.
-- ============================================================================

BEGIN;

-- ----------------------------------------------------------------------------
-- 1. Catalogos genericos
-- ----------------------------------------------------------------------------
CREATE TABLE tipo_parametro (
    id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    codigo      text        NOT NULL UNIQUE,      -- ej: 'UNIDAD_MEDIDA'
    nombre      text        NOT NULL,
    descripcion text,
    activo      boolean     NOT NULL DEFAULT true,
    created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE parametro (
    id                bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    tipo_parametro_id bigint      NOT NULL REFERENCES tipo_parametro(id),
    codigo            text        NOT NULL,       -- ej: 'KG'
    nombre            text        NOT NULL,       -- ej: 'Kilogramo'
    valor             jsonb,                      -- datos extra opcionales
    orden             int         NOT NULL DEFAULT 0,
    activo            boolean     NOT NULL DEFAULT true,
    created_at        timestamptz NOT NULL DEFAULT now(),
    UNIQUE (tipo_parametro_id, codigo)
);
CREATE INDEX idx_parametro_tipo ON parametro (tipo_parametro_id);
-- Nota: una FK hacia parametro(id) no valida el tipo por si sola; la app debe
-- filtrar por tipo_parametro al poblar combos. Si quieres validarlo en BD,
-- en una v2 se agrega un trigger de verificacion.

-- ----------------------------------------------------------------------------
-- 2. Marca: catalogo con entidad propia (podra crecer: logo, proveedor, etc.)
-- ----------------------------------------------------------------------------
CREATE TABLE marca (
    id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre     text        NOT NULL UNIQUE,
    activo     boolean     NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 3. Caja = familia / producto generico ("Mantequilla").
--    Las variantes concretas (marca + contenido) viven en producto.
-- ----------------------------------------------------------------------------
CREATE TABLE caja (
    id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre       text        NOT NULL UNIQUE,
    categoria_id bigint      REFERENCES parametro(id),  -- tipo CATEGORIA_PRODUCTO
    descripcion  text,
    activo       boolean     NOT NULL DEFAULT true,
    created_at   timestamptz NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 4. Producto = variante vendible (SKU). Aqui van marca y contenido neto,
--    porque cambian entre variantes de una misma caja.
-- ----------------------------------------------------------------------------
CREATE TABLE producto (
    id               bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    caja_id          bigint        NOT NULL REFERENCES caja(id),
    marca_id         bigint        REFERENCES marca(id),      -- NULL = elaboracion propia / sin marca
    nombre           text          NOT NULL,                  -- ej: 'Mantequilla Colun 250 g'
    sku              text          UNIQUE,
    codigo_barras    text          UNIQUE,
    contenido_neto   numeric(12,3),                           -- ej: 250
    unidad_medida_id bigint        REFERENCES parametro(id),  -- tipo UNIDAD_MEDIDA
    precio_venta     numeric(14,2) NOT NULL DEFAULT 0 CHECK (precio_venta >= 0),
    costo            numeric(14,2) CHECK (costo >= 0),
    stock_actual     numeric(12,3) NOT NULL DEFAULT 0,  -- denormalizado; fuente de verdad: movimiento_stock.
                                                        -- Puede quedar negativo si se vende sin registrar
                                                        -- la entrada; se corrige con un ajuste.
    stock_minimo     numeric(12,3) NOT NULL DEFAULT 0,  -- umbral para alertas de reposicion
    activo           boolean       NOT NULL DEFAULT true,
    created_at       timestamptz   NOT NULL DEFAULT now(),
    updated_at       timestamptz   NOT NULL DEFAULT now(),
    -- Una sola variante por combinacion familia + marca + presentacion.
    -- NULLS NOT DISTINCT: dos variantes sin marca y misma presentacion tambien chocan.
    CONSTRAINT uq_producto_variante
        UNIQUE NULLS NOT DISTINCT (caja_id, marca_id, contenido_neto, unidad_medida_id)
);
CREATE INDEX idx_producto_caja  ON producto (caja_id);
CREATE INDEX idx_producto_marca ON producto (marca_id);

-- ----------------------------------------------------------------------------
-- 5. Cliente. Su "perfil" e historial NO se almacenan aparte: se derivan de
--    pedido (ver vista v_cliente_perfil al final). Una sola fuente de verdad.
-- ----------------------------------------------------------------------------
CREATE TABLE cliente (
    id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    rut        text        UNIQUE,   -- formato sugerido: '12345678-9'
    nombre     text        NOT NULL,
    email      text,
    telefono   text,
    direccion  text,
    notas      text,
    activo     boolean     NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now()
);
-- Unicidad de email sin distinguir mayusculas, permitiendo clientes sin email:
CREATE UNIQUE INDEX idx_cliente_email ON cliente (lower(email)) WHERE email IS NOT NULL;

-- ----------------------------------------------------------------------------
-- 6. Usuario del sistema (operadores), distinto de cliente.
-- ----------------------------------------------------------------------------
CREATE TABLE usuario (
    id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre        text        NOT NULL,
    email         text        NOT NULL,
    password_hash text        NOT NULL,   -- guardar hash (bcrypt/argon2), jamas la clave
    rol_id        bigint      NOT NULL REFERENCES parametro(id),  -- tipo ROL_USUARIO
    activo        boolean     NOT NULL DEFAULT true,
    ultimo_acceso timestamptz,
    created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX idx_usuario_email ON usuario (lower(email));

-- ----------------------------------------------------------------------------
-- 7. Pedido y su detalle
-- ----------------------------------------------------------------------------
CREATE TABLE pedido (
    id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    cliente_id    bigint        REFERENCES cliente(id),          -- NULL = venta de mostrador sin registrar cliente
    usuario_id    bigint        NOT NULL REFERENCES usuario(id), -- quien registro la venta
    estado_id     bigint        NOT NULL REFERENCES parametro(id), -- tipo ESTADO_PEDIDO
    canal_id      bigint        REFERENCES parametro(id),          -- tipo CANAL_VENTA
    medio_pago_id bigint        REFERENCES parametro(id),          -- tipo MEDIO_PAGO
    fecha         timestamptz   NOT NULL DEFAULT now(),
    fecha_entrega timestamptz,            -- para encargos (torta para el sabado)
    descuento     numeric(14,2) NOT NULL DEFAULT 0 CHECK (descuento >= 0),
    total         numeric(14,2) NOT NULL DEFAULT 0 CHECK (total >= 0),  -- lo calcula la app desde el detalle
    notas         text,
    created_at    timestamptz   NOT NULL DEFAULT now(),
    updated_at    timestamptz   NOT NULL DEFAULT now()
);
CREATE INDEX idx_pedido_cliente ON pedido (cliente_id);
CREATE INDEX idx_pedido_fecha   ON pedido (fecha);
CREATE INDEX idx_pedido_estado  ON pedido (estado_id);

CREATE TABLE pedido_detalle (
    id              bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    pedido_id       bigint        NOT NULL REFERENCES pedido(id) ON DELETE CASCADE,
    producto_id     bigint        NOT NULL REFERENCES producto(id),  -- RESTRICT: un producto vendido no se borra, se desactiva
    cantidad        numeric(12,3) NOT NULL CHECK (cantidad > 0),
    precio_unitario numeric(14,2) NOT NULL CHECK (precio_unitario >= 0),  -- foto del precio al vender
    descuento       numeric(14,2) NOT NULL DEFAULT 0 CHECK (descuento >= 0),
    -- Columna generada VIRTUAL (nueva en PG18): se calcula al leer, no ocupa disco.
    total_linea     numeric(14,2) GENERATED ALWAYS AS (cantidad * precio_unitario - descuento) VIRTUAL
);
CREATE INDEX idx_pedido_detalle_pedido   ON pedido_detalle (pedido_id);
CREATE INDEX idx_pedido_detalle_producto ON pedido_detalle (producto_id);

-- ----------------------------------------------------------------------------
-- 8. Kardex de stock: fuente de verdad del inventario.
--    Inmutable: los errores se corrigen con un contramovimiento, nunca con
--    UPDATE/DELETE. Asi el historial siempre cuadra con el stock.
-- ----------------------------------------------------------------------------
CREATE TABLE movimiento_stock (
    id                 bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    producto_id        bigint        NOT NULL REFERENCES producto(id),
    tipo_movimiento_id bigint        NOT NULL REFERENCES parametro(id),  -- tipo TIPO_MOVIMIENTO
    cantidad           numeric(12,3) NOT NULL CHECK (cantidad <> 0),     -- positiva = entrada, negativa = salida
    pedido_detalle_id  bigint        REFERENCES pedido_detalle(id) ON DELETE SET NULL,  -- enlaza venta y salida
    usuario_id         bigint        REFERENCES usuario(id),
    observacion        text,
    created_at         timestamptz   NOT NULL DEFAULT now()
);
CREATE INDEX idx_mov_stock_producto ON movimiento_stock (producto_id, created_at);

-- ----------------------------------------------------------------------------
-- 9. Funciones y triggers
-- ----------------------------------------------------------------------------
-- Mantiene producto.stock_actual al insertar movimientos:
CREATE OR REPLACE FUNCTION fn_aplicar_movimiento_stock()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    UPDATE producto
       SET stock_actual = stock_actual + NEW.cantidad,
           updated_at   = now()
     WHERE id = NEW.producto_id;
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_movimiento_stock
AFTER INSERT ON movimiento_stock
FOR EACH ROW EXECUTE FUNCTION fn_aplicar_movimiento_stock();

-- updated_at automatico:
CREATE OR REPLACE FUNCTION fn_set_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    NEW.updated_at := now();
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_producto_updated BEFORE UPDATE ON producto
FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

CREATE TRIGGER trg_pedido_updated BEFORE UPDATE ON pedido
FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

-- ----------------------------------------------------------------------------
-- 10. Perfil del cliente: derivado, no almacenado. Excluye pedidos anulados.
-- ----------------------------------------------------------------------------
CREATE VIEW v_cliente_perfil AS
SELECT c.id,
       c.rut,
       c.nombre,
       count(p.id)               AS total_pedidos,
       coalesce(sum(p.total), 0) AS total_comprado,
       min(p.fecha)              AS primer_pedido,
       max(p.fecha)              AS ultimo_pedido
  FROM cliente c
  LEFT JOIN pedido p
         ON p.cliente_id = c.id
        AND p.estado_id NOT IN (
              SELECT pa.id
                FROM parametro pa
                JOIN tipo_parametro tp ON tp.id = pa.tipo_parametro_id
               WHERE tp.codigo = 'ESTADO_PEDIDO' AND pa.codigo = 'ANULADO')
 GROUP BY c.id;

-- Historial completo de un cliente (consulta de referencia):
--   SELECT p.fecha, p.total, e.nombre AS estado
--     FROM pedido p JOIN parametro e ON e.id = p.estado_id
--    WHERE p.cliente_id = $1
--    ORDER BY p.fecha DESC;

-- ----------------------------------------------------------------------------
-- 11. Datos semilla: catalogos base
-- ----------------------------------------------------------------------------
INSERT INTO tipo_parametro (codigo, nombre) VALUES
 ('UNIDAD_MEDIDA',      'Unidades de medida'),
 ('CATEGORIA_PRODUCTO', 'Categorias de producto'),
 ('ESTADO_PEDIDO',      'Estados de pedido'),
 ('MEDIO_PAGO',         'Medios de pago'),
 ('CANAL_VENTA',        'Canales de venta'),
 ('TIPO_MOVIMIENTO',    'Tipos de movimiento de stock'),
 ('ROL_USUARIO',        'Roles de usuario');

INSERT INTO parametro (tipo_parametro_id, codigo, nombre, orden)
SELECT tp.id, v.codigo, v.nombre, v.orden
  FROM (VALUES
    ('UNIDAD_MEDIDA', 'UN', 'Unidad',     1),
    ('UNIDAD_MEDIDA', 'G',  'Gramo',      2),
    ('UNIDAD_MEDIDA', 'KG', 'Kilogramo',  3),
    ('UNIDAD_MEDIDA', 'ML', 'Mililitro',  4),
    ('UNIDAD_MEDIDA', 'LT', 'Litro',      5),
    ('ESTADO_PEDIDO', 'PENDIENTE', 'Pendiente', 1),
    ('ESTADO_PEDIDO', 'PAGADO',    'Pagado',    2),
    ('ESTADO_PEDIDO', 'ENTREGADO', 'Entregado', 3),
    ('ESTADO_PEDIDO', 'ANULADO',   'Anulado',   4),
    ('MEDIO_PAGO', 'EFECTIVO',      'Efectivo',        1),
    ('MEDIO_PAGO', 'DEBITO',        'Tarjeta debito',  2),
    ('MEDIO_PAGO', 'CREDITO',       'Tarjeta credito', 3),
    ('MEDIO_PAGO', 'TRANSFERENCIA', 'Transferencia',   4),
    ('CANAL_VENTA', 'TIENDA',   'Tienda',   1),
    ('CANAL_VENTA', 'WHATSAPP', 'WhatsApp', 2),
    ('CANAL_VENTA', 'WEB',      'Web',      3),
    ('TIPO_MOVIMIENTO', 'ENTRADA_COMPRA',     'Entrada por compra',     1),
    ('TIPO_MOVIMIENTO', 'ENTRADA_PRODUCCION', 'Entrada por produccion', 2),
    ('TIPO_MOVIMIENTO', 'SALIDA_VENTA',       'Salida por venta',       3),
    ('TIPO_MOVIMIENTO', 'AJUSTE',             'Ajuste de inventario',   4),
    ('TIPO_MOVIMIENTO', 'MERMA',              'Merma',                  5),
    ('CATEGORIA_PRODUCTO', 'PASTELERIA', 'Pasteleria', 1),
    ('CATEGORIA_PRODUCTO', 'INSUMOS',    'Insumos',    2),
    ('ROL_USUARIO', 'ADMIN',    'Administrador', 1),
    ('ROL_USUARIO', 'VENDEDOR', 'Vendedor',      2)
  ) AS v(tipo, codigo, nombre, orden)
  JOIN tipo_parametro tp ON tp.codigo = v.tipo;

-- ----------------------------------------------------------------------------
-- 12. Ejemplo del caso mantequilla: misma caja, dos marcas
-- ----------------------------------------------------------------------------
INSERT INTO marca (nombre) VALUES ('Colun'), ('Soprole');

INSERT INTO caja (nombre, categoria_id)
SELECT 'Mantequilla', p.id
  FROM parametro p
  JOIN tipo_parametro tp ON tp.id = p.tipo_parametro_id
 WHERE tp.codigo = 'CATEGORIA_PRODUCTO' AND p.codigo = 'INSUMOS';

INSERT INTO producto (caja_id, marca_id, nombre, contenido_neto, unidad_medida_id, precio_venta)
SELECT c.id,
       m.id,
       'Mantequilla ' || m.nombre || ' 250 g',
       250,
       u.id,
       3490
  FROM caja c,
       marca m,
       (SELECT p.id
          FROM parametro p
          JOIN tipo_parametro tp ON tp.id = p.tipo_parametro_id
         WHERE tp.codigo = 'UNIDAD_MEDIDA' AND p.codigo = 'G') u
 WHERE c.nombre = 'Mantequilla';

-- Entrada inicial de stock: demuestra el kardex y el trigger
INSERT INTO movimiento_stock (producto_id, tipo_movimiento_id, cantidad, observacion)
SELECT pr.id, tm.id, 10, 'Stock inicial'
  FROM producto pr,
       (SELECT p.id
          FROM parametro p
          JOIN tipo_parametro tp ON tp.id = p.tipo_parametro_id
         WHERE tp.codigo = 'TIPO_MOVIMIENTO' AND p.codigo = 'ENTRADA_COMPRA') tm;

COMMIT;