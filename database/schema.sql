-- ==============================================================================
-- SISTEMA GENÉRICO DE INVENTARIO Y PUNTO DE VENTA (POS) - MARCA BLANCA
-- ESQUEMA MAESTRO DE BASE DE DATOS (POSTGRESQL / SUPABASE) - V2.0 (2026)
-- Incluye: Trazabilidad 360° (Kárdex con costos), Módulo de Chequeo de Bodega/Mermas,
-- Eliminación Lógica (Soft Delete) y Funciones Atómicas (RPC) para transacciones.
-- ==============================================================================

-- Habilitar extensión pgcrypto/uuid si no está habilitada
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ==============================================================================
-- 1. CONFIGURACIÓN GENERAL DE LA TIENDA (HU-03 - White-Label / Marca Blanca)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS configuracion_tienda (
    id SMALLINT PRIMARY KEY DEFAULT 1,
    nombre_empresa VARCHAR(150) NOT NULL DEFAULT 'Mi Tienda POS',
    nit_documento VARCHAR(50) DEFAULT '900.123.456-7',
    simbolo_moneda VARCHAR(10) NOT NULL DEFAULT '$',
    codigo_moneda VARCHAR(5) NOT NULL DEFAULT 'COP',
    porcentaje_impuesto_defecto NUMERIC(5, 2) NOT NULL DEFAULT 19.00,
    logo_url TEXT DEFAULT '',
    direccion TEXT DEFAULT 'Calle Principal # 123 - Centro',
    telefono VARCHAR(50) DEFAULT '+57 300 123 4567',
    mensaje_ticket_pie TEXT DEFAULT '¡Gracias por su compra! Vuelva pronto.',
    actualizado_en TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT fila_unica CHECK (id = 1)
);

-- Insertar configuración inicial única si no existe
INSERT INTO configuracion_tienda (id) VALUES (1) ON CONFLICT DO NOTHING;

-- ==============================================================================
-- 2. USUARIOS Y ROLES (STAFF)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS perfiles_usuarios (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    auth_user_id UUID UNIQUE, -- Referencia opcional a auth.users de Supabase
    nombre_completo VARCHAR(150) NOT NULL,
    rol VARCHAR(20) NOT NULL CHECK (rol IN ('admin', 'cajero', 'bodeguero')),
    email VARCHAR(150) NOT NULL UNIQUE,
    telefono VARCHAR(50) DEFAULT '',
    avatar_url TEXT DEFAULT '',
    pin_acceso VARCHAR(10) DEFAULT '1234',
    password_hash TEXT DEFAULT '$2a$12$e88a09b3c4f74d6c8d234uQx.5mK9.6tZ2Y1X7V3A8M9R4L2P1O0', -- bcrypt fallback 'admin123'
    activo BOOLEAN NOT NULL DEFAULT true,
    ultimo_acceso TIMESTAMP WITH TIME ZONE,
    creado_en TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Datos iniciales de prueba (Seed Staff)
INSERT INTO perfiles_usuarios (id, nombre_completo, rol, email, telefono, pin_acceso, password_hash, activo)
VALUES 
    ('11111111-1111-1111-1111-111111111111', 'Erick Rivera (Admin General)', 'admin', 'admin@tiendapos.com', '+57 322 721 8443', '0000', 'admin123', true),
    ('22222222-2222-2222-2222-222222222222', 'Carlos Cajero Principal', 'cajero', 'cajero@tiendapos.com', '+57 311 000 0002', '1234', 'cajero123', true),
    ('33333333-3333-3333-3333-333333333333', 'Don José (Bodeguero & Auditor)', 'bodeguero', 'bodega@tiendapos.com', '+57 311 000 0003', '5678', 'bodega123', true)
ON CONFLICT (email) DO NOTHING;

-- ==============================================================================
-- 3. CATÁLOGO E INVENTARIO
-- ==============================================================================
CREATE TABLE IF NOT EXISTS categorias (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nombre VARCHAR(100) NOT NULL UNIQUE,
    descripcion TEXT DEFAULT '',
    activo BOOLEAN NOT NULL DEFAULT true,
    creado_en TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS productos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sku VARCHAR(100) NOT NULL UNIQUE,
    codigo_barras VARCHAR(100),
    nombre VARCHAR(200) NOT NULL,
    descripcion TEXT DEFAULT '',
    categoria_id UUID REFERENCES categorias(id) ON DELETE RESTRICT,
    precio_costo NUMERIC(12, 2) NOT NULL CHECK (precio_costo >= 0),
    precio_venta NUMERIC(12, 2) NOT NULL CHECK (precio_venta >= 0),
    porcentaje_impuesto NUMERIC(5, 2) NOT NULL DEFAULT 19.00,
    stock_actual INTEGER NOT NULL DEFAULT 0,
    stock_minimo INTEGER NOT NULL DEFAULT 5,
    unidad_medida VARCHAR(20) NOT NULL DEFAULT 'UND', -- UND, KG, MTR, CAJA
    activo BOOLEAN NOT NULL DEFAULT true,
    creado_en TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    actualizado_en TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para búsquedas rápidas en POS y Catálogo
CREATE INDEX IF NOT EXISTS idx_productos_sku ON productos(sku);
CREATE INDEX IF NOT EXISTS idx_productos_codigo_barras ON productos(codigo_barras);
CREATE INDEX IF NOT EXISTS idx_productos_nombre ON productos USING gin(to_tsvector('spanish', nombre));
CREATE INDEX IF NOT EXISTS idx_productos_categoria ON productos(categoria_id);

-- Datos iniciales de prueba (Categorías y Productos)
INSERT INTO categorias (id, nombre, descripcion, activo)
VALUES 
    ('c1000000-0000-0000-0000-000000000001', 'Electrónica & Audio', 'Audífonos, cargadores, cables y parlantes', true),
    ('c2000000-0000-0000-0000-000000000002', 'Ropa & Moda', 'Camisetas, pantalones, chaquetas y accesorios', true),
    ('c3000000-0000-0000-0000-000000000003', 'Alimentos & Bebidas', 'Snacks, bebidas energéticas, cafés y dulces', true),
    ('c4000000-0000-0000-0000-000000000004', 'Ferretería & Herramientas', 'Herramientas de mano, cintas, tornillería básica', true)
ON CONFLICT (nombre) DO NOTHING;

INSERT INTO productos (id, sku, codigo_barras, nombre, descripcion, categoria_id, precio_costo, precio_venta, porcentaje_impuesto, stock_actual, stock_minimo, unidad_medida, activo)
VALUES 
    ('a1000000-0000-0000-0000-000000000001', 'AUD-BT-PRO', '770123456001', 'Audífonos Bluetooth Pro ANC', 'Audífonos inalámbricos con cancelación de ruido activa y estuche de carga', 'c1000000-0000-0000-0000-000000000001', 45000.00, 89900.00, 19.00, 24, 5, 'UND', true),
    ('a2000000-0000-0000-0000-000000000002', 'CAB-USBC-2M', '770123456002', 'Cable USB-C a USB-C Rápido 2 Metros', 'Cable trenzado de alta durabilidad 60W para carga rápida', 'c1000000-0000-0000-0000-000000000001', 8500.00, 22000.00, 19.00, 48, 10, 'UND', true),
    ('a3000000-0000-0000-0000-000000000003', 'CAM-OVR-NEGRA-L', '770123456003', 'Camiseta Oversize Algodón Premium - Talla L', 'Camiseta 100% algodón preencogido color negro mate', 'c2000000-0000-0000-0000-000000000002', 22000.00, 54900.00, 19.00, 15, 6, 'UND', true),
    ('a4000000-0000-0000-0000-000000000004', 'CAF-ESP-500G', '770123456004', 'Café Especial Tostado en Grano 500g', 'Café de origen Sierra Nevada, notas a chocolate y caramelo', 'c3000000-0000-0000-0000-000000000003', 18000.00, 36000.00, 0.00, 32, 8, 'UND', true),
    ('a5000000-0000-0000-0000-000000000005', 'JUE-DEST-6PZ', '770123456005', 'Juego de Destornilladores de Precisión 6 Pzs', 'Destornilladores punta plana y cruz con mango ergonómico', 'c4000000-0000-0000-0000-000000000004', 12000.00, 28500.00, 19.00, 4, 6, 'JUEGO', true)
ON CONFLICT (sku) DO NOTHING;

-- ==============================================================================
-- 4. DIRECTORIO DE CLIENTES
-- ==============================================================================
CREATE TABLE IF NOT EXISTS clientes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    documento VARCHAR(50) UNIQUE, -- Cédula / NIT / DNI
    nombre_completo VARCHAR(150) NOT NULL,
    email VARCHAR(150) DEFAULT '',
    telefono VARCHAR(50) DEFAULT '',
    direccion TEXT DEFAULT '',
    es_consumidor_final BOOLEAN NOT NULL DEFAULT false,
    habeas_data_consentimiento BOOLEAN NOT NULL DEFAULT true, -- Cumplimiento Ley 1581 / GDPR
    fecha_aceptacion_habeas_data TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    activo BOOLEAN NOT NULL DEFAULT true,
    creado_en TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_clientes_documento ON clientes(documento);
CREATE INDEX IF NOT EXISTS idx_clientes_nombre ON clientes(nombre_completo);

-- Cliente "Consumidor Final" obligatorio y clientes de prueba
INSERT INTO clientes (id, documento, nombre_completo, email, telefono, es_consumidor_final, habeas_data_consentimiento, activo)
VALUES 
    ('00000000-0000-0000-0000-000000000001', '222222222222', 'Consumidor Final / Cliente General', 'info@tiendapos.com', 'N/A', true, true, true),
    ('c0000001-0000-0000-0000-000000000001', '1020304050', 'María Fernanda Londoño', 'mfernanda@correo.com', '+57 310 987 6543', false, true, true),
    ('c0000002-0000-0000-0000-000000000002', '901234567-1', 'Soluciones Comerciales S.A.S.', 'compras@soluciones.co', '+57 601 234 5678', false, true, true)
ON CONFLICT (documento) DO NOTHING;

-- ==============================================================================
-- 5. MÓDULO DE CHEQUEO DE BODEGA, AUDITORÍA Y MERMAS (SUBMÓDULO NUEVO)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS chequeos_inventario (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    codigo_chequeo VARCHAR(50) NOT NULL UNIQUE, -- Ej: CHQ-2026-0001
    tipo VARCHAR(30) NOT NULL CHECK (tipo IN ('CONTEO_FISICO', 'AUDITORIA_ROBUSTA', 'REPORTE_MERMA_DANO')),
    usuario_id UUID NOT NULL REFERENCES perfiles_usuarios(id) ON DELETE RESTRICT,
    fecha_inicio TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    fecha_cierre TIMESTAMP WITH TIME ZONE,
    estado VARCHAR(30) NOT NULL CHECK (estado IN ('BORRADOR_EN_PROCESO', 'APROBADO_APLICADO', 'CANCELADO')) DEFAULT 'BORRADOR_EN_PROCESO',
    observaciones TEXT DEFAULT '',
    creado_en TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS detalle_chequeo_inventario (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    chequeo_id UUID NOT NULL REFERENCES chequeos_inventario(id) ON DELETE CASCADE,
    producto_id UUID NOT NULL REFERENCES productos(id) ON DELETE RESTRICT,
    stock_teorico INTEGER NOT NULL, -- Stock en sistema antes de cerrar
    stock_fisico_encontrado INTEGER NOT NULL, -- Cuánto contó el bodeguero
    cantidad_danada_vencida INTEGER NOT NULL DEFAULT 0, -- Rotos, vencidos o invendibles
    diferencia_neta INTEGER GENERATED ALWAYS AS (stock_fisico_encontrado - cantidad_danada_vencida - stock_teorico) STORED,
    motivo_detalle VARCHAR(150) DEFAULT '', -- Ej: "Caja rota por transporte", "Vencido en percha"
    costo_unitario_snapshot NUMERIC(12, 2) NOT NULL,
    CONSTRAINT chk_cantidades CHECK (cantidad_danada_vencida >= 0 AND stock_fisico_encontrado >= 0)
);

CREATE INDEX IF NOT EXISTS idx_chequeo_detalle_producto ON detalle_chequeo_inventario(producto_id);

-- ==============================================================================
-- 6. MOVIMIENTOS DE INVENTARIO (EL KÁRDEX 360° - CORAZÓN DE LA TRAZABILIDAD)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS movimientos_inventario (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    producto_id UUID NOT NULL REFERENCES productos(id) ON DELETE RESTRICT,
    usuario_id UUID NOT NULL REFERENCES perfiles_usuarios(id) ON DELETE RESTRICT,
    tipo_movimiento VARCHAR(30) NOT NULL CHECK (
        tipo_movimiento IN (
            'ENTRADA_COMPRA', 
            'SALIDA_VENTA', 
            'ANULACION_VENTA_DEVOLUCION', 
            'AJUSTE_POSITIVO_CONTEO', 
            'AJUSTE_NEGATIVO_CONTEO', 
            'MERMA_DANO_VENCIMIENTO'
        )
    ),
    cantidad INTEGER NOT NULL CHECK (cantidad > 0), -- Valor absoluto del movimiento
    costo_unitario NUMERIC(12, 2) NOT NULL, -- Snapshot exacto para valoración PEPS/Promedio
    precio_venta_snapshot NUMERIC(12, 2) DEFAULT 0,
    referencia_tipo VARCHAR(30) CHECK (referencia_tipo IN ('FACTURA', 'CHEQUEO_BODEGA', 'AJUSTE_MANUAL', 'COMPRA_PROVEEDOR')),
    referencia_id UUID, -- UUID de la factura o chequeo asociado
    motivo TEXT NOT NULL, -- Descripción o número de documento
    stock_anterior INTEGER NOT NULL,
    stock_resultante INTEGER NOT NULL,
    fecha_movimiento TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_kardex_producto ON movimientos_inventario(producto_id);
CREATE INDEX IF NOT EXISTS idx_kardex_fecha ON movimientos_inventario(fecha_movimiento);
CREATE INDEX IF NOT EXISTS idx_kardex_tipo ON movimientos_inventario(tipo_movimiento);

-- ==============================================================================
-- 7. VENTAS Y FACTURACIÓN (POS)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS facturas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    numero_factura SERIAL UNIQUE,
    codigo_factura VARCHAR(50) NOT NULL UNIQUE, -- Ej: FAC-000001
    cliente_id UUID NOT NULL REFERENCES clientes(id) ON DELETE RESTRICT DEFAULT '00000000-0000-0000-0000-000000000001',
    cajero_id UUID NOT NULL REFERENCES perfiles_usuarios(id) ON DELETE RESTRICT,
    fecha_venta TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    subtotal NUMERIC(14, 2) NOT NULL CHECK (subtotal >= 0),
    impuesto_total NUMERIC(14, 2) NOT NULL DEFAULT 0,
    descuento_total NUMERIC(14, 2) NOT NULL DEFAULT 0,
    total_final NUMERIC(14, 2) NOT NULL CHECK (total_final >= 0),
    metodo_pago VARCHAR(30) NOT NULL CHECK (metodo_pago IN ('EFECTIVO', 'TARJETA_DEBITO', 'TARJETA_CREDITO', 'TRANSFERENCIA', 'MIXTO')),
    pago_efectivo_recibido NUMERIC(14, 2) DEFAULT 0,
    cambio_devuelto NUMERIC(14, 2) DEFAULT 0,
    estado VARCHAR(20) NOT NULL CHECK (estado IN ('PAGADA', 'ANULADA')) DEFAULT 'PAGADA',
    notas TEXT DEFAULT '',
    creado_en TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS detalle_factura (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    factura_id UUID NOT NULL REFERENCES facturas(id) ON DELETE CASCADE,
    producto_id UUID NOT NULL REFERENCES productos(id) ON DELETE RESTRICT,
    cantidad INTEGER NOT NULL CHECK (cantidad > 0),
    costo_unitario NUMERIC(12, 2) NOT NULL, -- Snapshot de costo unitario para margen real
    precio_unitario NUMERIC(12, 2) NOT NULL, -- Precio al que se vendió
    porcentaje_impuesto NUMERIC(5, 2) NOT NULL DEFAULT 0,
    monto_impuesto NUMERIC(12, 2) NOT NULL DEFAULT 0,
    descuento_linea NUMERIC(12, 2) NOT NULL DEFAULT 0,
    subtotal_linea NUMERIC(14, 2) NOT NULL -- (cantidad * precio_unitario) - descuento + impuesto
);

CREATE INDEX IF NOT EXISTS idx_facturas_cliente ON facturas(cliente_id);
CREATE INDEX IF NOT EXISTS idx_facturas_cajero ON facturas(cajero_id);
CREATE INDEX IF NOT EXISTS idx_facturas_fecha ON facturas(fecha_venta);
CREATE INDEX IF NOT EXISTS idx_detalle_factura_prod ON detalle_factura(producto_id);

-- ==============================================================================
-- 8. FUNCIONES ATÓMICAS Y TRANSACCIONALES (RPC EN SUPABASE / POSTGRES)
-- ==============================================================================

-- 8.1 Función Transaccional para Procesar Venta en POS
CREATE OR REPLACE FUNCTION procesar_venta_pos(
    p_codigo_factura VARCHAR,
    p_cliente_id UUID,
    p_cajero_id UUID,
    p_subtotal NUMERIC,
    p_impuesto_total NUMERIC,
    p_descuento_total NUMERIC,
    p_total_final NUMERIC,
    p_metodo_pago VARCHAR,
    p_pago_efectivo NUMERIC,
    p_cambio NUMERIC,
    p_notas TEXT,
    p_detalles JSONB -- Arreglo de objetos: [{producto_id, cantidad, precio_unitario, porcentaje_impuesto, descuento_linea}]
) RETURNS UUID AS $$
DECLARE
    v_factura_id UUID;
    v_detalle JSONB;
    v_producto_id UUID;
    v_cantidad INT;
    v_precio_unitario NUMERIC;
    v_porcentaje_impuesto NUMERIC;
    v_descuento_linea NUMERIC;
    v_costo_unitario NUMERIC;
    v_stock_actual INT;
    v_monto_impuesto NUMERIC;
    v_subtotal_linea NUMERIC;
BEGIN
    -- 1. Insertar cabecera de la factura
    INSERT INTO facturas (
        codigo_factura, cliente_id, cajero_id, subtotal, impuesto_total, 
        descuento_total, total_final, metodo_pago, pago_efectivo_recibido, 
        cambio_devuelto, estado, notas
    ) VALUES (
        p_codigo_factura, p_cliente_id, p_cajero_id, p_subtotal, p_impuesto_total, 
        p_descuento_total, p_total_final, p_metodo_pago, p_pago_efectivo, 
        p_cambio, 'PAGADA', p_notas
    ) RETURNING id INTO v_factura_id;

    -- 2. Iterar sobre cada línea de producto en la factura
    FOR v_detalle IN SELECT * FROM jsonb_array_elements(p_detalles)
    LOOP
        v_producto_id := (v_detalle->>'producto_id')::UUID;
        v_cantidad := (v_detalle->>'cantidad')::INT;
        v_precio_unitario := (v_detalle->>'precio_unitario')::NUMERIC;
        v_porcentaje_impuesto := COALESCE((v_detalle->>'porcentaje_impuesto')::NUMERIC, 0);
        v_descuento_linea := COALESCE((v_detalle->>'descuento_linea')::NUMERIC, 0);

        -- Bloquear fila de producto y obtener costo y stock actual
        SELECT precio_costo, stock_actual 
        INTO v_costo_unitario, v_stock_actual
        FROM productos
        WHERE id = v_producto_id
        FOR UPDATE;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'Producto con ID % no encontrado', v_producto_id;
        END IF;

        IF v_stock_actual < v_cantidad THEN
            RAISE EXCEPTION 'Stock insuficiente para producto ID %. Stock disponible: %', v_producto_id, v_stock_actual;
        END IF;

        -- Calcular cálculos de línea
        v_monto_impuesto := ((v_cantidad * v_precio_unitario - v_descuento_linea) * (v_porcentaje_impuesto / 100.0));
        v_subtotal_linea := (v_cantidad * v_precio_unitario) - v_descuento_linea + v_monto_impuesto;

        -- Insertar el detalle con el costo unitario congelado
        INSERT INTO detalle_factura (
            factura_id, producto_id, cantidad, costo_unitario, precio_unitario, 
            porcentaje_impuesto, monto_impuesto, descuento_linea, subtotal_linea
        ) VALUES (
            v_factura_id, v_producto_id, v_cantidad, v_costo_unitario, v_precio_unitario, 
            v_porcentaje_impuesto, v_monto_impuesto, v_descuento_linea, v_subtotal_linea
        );

        -- Descontar el stock del catálogo
        UPDATE productos 
        SET stock_actual = stock_actual - v_cantidad,
            actualizado_en = NOW()
        WHERE id = v_producto_id;

        -- Registrar en el Kárdex (movimientos_inventario)
        INSERT INTO movimientos_inventario (
            producto_id, usuario_id, tipo_movimiento, cantidad, costo_unitario, 
            precio_venta_snapshot, referencia_tipo, referencia_id, motivo, 
            stock_anterior, stock_resultante
        ) VALUES (
            v_producto_id, p_cajero_id, 'SALIDA_VENTA', v_cantidad, v_costo_unitario, 
            v_precio_unitario, 'FACTURA', v_factura_id, CONCAT('Venta Factura ', p_codigo_factura), 
            v_stock_actual, v_stock_actual - v_cantidad
        );
    END LOOP;

    RETURN v_factura_id;
END;
$$ LANGUAGE plpgsql;

-- 8.2 Función Transaccional para Aprobar y Aplicar Chequeo/Merma de Bodega
CREATE OR REPLACE FUNCTION aplicar_chequeo_inventario(
    p_chequeo_id UUID,
    p_usuario_aprueba_id UUID
) RETURNS BOOLEAN AS $$
DECLARE
    v_estado VARCHAR;
    v_detalle RECORD;
    v_costo NUMERIC;
    v_stock_anterior INT;
    v_nuevo_stock INT;
    v_diferencia INT;
BEGIN
    -- Verificamos estado actual del chequeo
    SELECT estado INTO v_estado
    FROM chequeos_inventario
    WHERE id = p_chequeo_id
    FOR UPDATE;

    IF v_estado <> 'BORRADOR_EN_PROCESO' THEN
        RAISE EXCEPTION 'El chequeo % ya fue procesado o cancelado (Estado actual: %)', p_chequeo_id, v_estado;
    END IF;

    -- Recorremos cada línea del chequeo
    FOR v_detalle IN SELECT * FROM detalle_chequeo_inventario WHERE chequeo_id = p_chequeo_id
    LOOP
        -- Bloquear producto
        SELECT precio_costo, stock_actual INTO v_costo, v_stock_anterior
        FROM productos
        WHERE id = v_detalle.producto_id
        FOR UPDATE;

        -- 1. Si hay mercancía dañada o vencida (merma) reportada
        IF v_detalle.cantidad_danada_vencida > 0 THEN
            INSERT INTO movimientos_inventario (
                producto_id, usuario_id, tipo_movimiento, cantidad, costo_unitario,
                referencia_tipo, referencia_id, motivo, stock_anterior, stock_resultante
            ) VALUES (
                v_detalle.producto_id, p_usuario_aprueba_id, 'MERMA_DANO_VENCIMIENTO', 
                v_detalle.cantidad_danada_vencida, v_costo, 'CHEQUEO_BODEGA', p_chequeo_id, 
                CONCAT('Merma/Daño en chequeo: ', COALESCE(v_detalle.motivo_detalle, 'Revisión física')), 
                v_stock_anterior, v_stock_anterior - v_detalle.cantidad_danada_vencida
            );

            v_stock_anterior := v_stock_anterior - v_detalle.cantidad_danada_vencida;
            UPDATE productos SET stock_actual = v_stock_anterior, actualizado_en = NOW() WHERE id = v_detalle.producto_id;
        END IF;

        -- 2. Si hay diferencia de conteo (Físico útil vs Teórico)
        v_diferencia := (v_detalle.stock_fisico_encontrado - v_detalle.cantidad_danada_vencida) - v_detalle.stock_teorico;

        IF v_diferencia > 0 THEN
            -- Sobrante en bodega (Ajuste Positivo)
            INSERT INTO movimientos_inventario (
                producto_id, usuario_id, tipo_movimiento, cantidad, costo_unitario,
                referencia_tipo, referencia_id, motivo, stock_anterior, stock_resultante
            ) VALUES (
                v_detalle.producto_id, p_usuario_aprueba_id, 'AJUSTE_POSITIVO_CONTEO', 
                v_diferencia, v_costo, 'CHEQUEO_BODEGA', p_chequeo_id, 
                CONCAT('Ajuste de conteo (+): ', COALESCE(v_detalle.motivo_detalle, 'Conteo físico superior')), 
                v_stock_anterior, v_stock_anterior + v_diferencia
            );
            UPDATE productos SET stock_actual = v_stock_anterior + v_diferencia, actualizado_en = NOW() WHERE id = v_detalle.producto_id;
        ELSIF v_diferencia < 0 THEN
            -- Faltante en bodega (Ajuste Negativo)
            INSERT INTO movimientos_inventario (
                producto_id, usuario_id, tipo_movimiento, cantidad, costo_unitario,
                referencia_tipo, referencia_id, motivo, stock_anterior, stock_resultante
            ) VALUES (
                v_detalle.producto_id, p_usuario_aprueba_id, 'AJUSTE_NEGATIVO_CONTEO', 
                ABS(v_diferencia), v_costo, 'CHEQUEO_BODEGA', p_chequeo_id, 
                CONCAT('Ajuste de conteo (-): ', COALESCE(v_detalle.motivo_detalle, 'Faltante no explicado')), 
                v_stock_anterior, v_stock_anterior + v_diferencia
            );
            UPDATE productos SET stock_actual = v_stock_anterior + v_diferencia, actualizado_en = NOW() WHERE id = v_detalle.producto_id;
        END IF;
    END LOOP;

    -- Cerrar la sesión de chequeo
    UPDATE chequeos_inventario
    SET estado = 'APROBADO_APLICADO',
        fecha_cierre = NOW()
    WHERE id = p_chequeo_id;

    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;
