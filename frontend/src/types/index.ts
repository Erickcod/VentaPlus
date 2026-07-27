// ==============================================================================
// SISTEMA GENÉRICO DE INVENTARIO Y PUNTO DE VENTA (POS) - TIPADOS MAESTROS (TS)
// Reflejo exacto del esquema relacional de PostgreSQL/Supabase V2.0
// ==============================================================================

export type RolUsuario = 'admin' | 'cajero' | 'bodeguero';

export interface PerfilUsuario {
  id: string;
  auth_user_id?: string;
  nombre_completo: string;
  rol: RolUsuario;
  email: string;
  telefono: string;
  avatar_url?: string;
  pin_acceso?: string;
  password_hash?: string;
  activo: boolean;
  creado_en: string;
}

export interface ConfiguracionTienda {
  id: number;
  nombre_empresa: string;
  nit_documento: string;
  simbolo_moneda: string;
  codigo_moneda: string;
  porcentaje_impuesto_defecto: number;
  logo_url?: string;
  color_primario?: string; // Paleta dinámica o color extraído del logo
  direccion: string;
  telefono: string;
  mensaje_ticket_pie: string;
  actualizado_en: string;
}

export interface Categoria {
  id: string;
  nombre: string;
  descripcion: string;
  activo: boolean;
  creado_en: string;
}

export type UnidadMedida = 'UND' | 'KG' | 'MTR' | 'CAJA' | 'JUEGO';

export interface Producto {
  id: string;
  sku: string;
  codigo_barras?: string;
  nombre: string;
  descripcion: string;
  categoria_id: string;
  precio_costo: number;
  precio_venta: number;
  porcentaje_impuesto: number;
  stock_actual: number;
  stock_minimo: number;
  unidad_medida: UnidadMedida;
  imagen_url?: string; // Fotografía o miniatura del producto
  activo: boolean;
  creado_en: string;
  actualizado_en: string;
}

export interface Cliente {
  id: string;
  documento: string;
  numero_documento: string;
  tipo_documento: string;
  nombre_completo: string;
  nombre_completo_o_razon: string;
  email: string;
  correo_electronico?: string;
  telefono: string;
  direccion: string;
  es_consumidor_final: boolean;
  activo: boolean;
  creado_en: string;
}

// ==============================================================================
// TIPADOS DE CHEQUEO DE BODEGA Y MERMAS (SUBMÓDULO AUDITORÍA)
// ==============================================================================
export type TipoChequeo = 'CONTEO_FISICO' | 'AUDITORIA_ROBUSTA' | 'REPORTE_MERMA_DANO';
export type EstadoChequeo = 'BORRADOR_EN_PROCESO' | 'APROBADO_APLICADO' | 'CANCELADO';

export interface ChequeoInventario {
  id: string;
  codigo_chequeo: string;
  tipo: TipoChequeo;
  usuario_id: string;
  fecha_inicio: string;
  fecha_cierre?: string;
  estado: EstadoChequeo;
  observaciones: string;
  creado_en: string;
}

export interface DetalleChequeoInventario {
  id: string;
  chequeo_id: string;
  producto_id: string;
  stock_teorico: number;
  stock_fisico_encontrado: number;
  stock_fisico?: number; // alias para ui
  cantidad_danada_vencida: number;
  cantidad_danada?: number; // alias para ui
  diferencia_neta: number;
  motivo_detalle: string;
  motivo?: string; // alias para ui
  costo_unitario_snapshot: number;
}

// ==============================================================================
// TIPADOS DE MOVIMIENTOS DE INVENTARIO (KÁRDEX 360°)
// ==============================================================================
export type TipoMovimiento = 
  | 'ENTRADA_COMPRA' 
  | 'SALIDA_VENTA' 
  | 'ANULACION_VENTA_DEVOLUCION' 
  | 'AJUSTE_POSITIVO_CONTEO' 
  | 'AJUSTE_NEGATIVO_CONTEO' 
  | 'MERMA_DANO_VENCIMIENTO';

export type ReferenciaTipo = 'FACTURA' | 'CHEQUEO_BODEGA' | 'AJUSTE_MANUAL' | 'COMPRA_PROVEEDOR';

export interface MovimientoInventario {
  id: string;
  producto_id: string;
  usuario_id: string;
  tipo_movimiento: TipoMovimiento;
  cantidad: number;
  costo_unitario: number;
  precio_venta_snapshot: number;
  referencia_tipo?: ReferenciaTipo;
  referencia_id?: string;
  motivo: string;
  stock_anterior: number;
  stock_resultante: number;
  fecha_movimiento: string;
}

// ==============================================================================
// TIPADOS DE PUNTO DE VENTA (POS) Y FACTURACIÓN
// ==============================================================================
export type MetodoPago = 'EFECTIVO' | 'TARJETA' | 'TARJETA_DEBITO' | 'TARJETA_CREDITO' | 'TRANSFERENCIA' | 'MIXTO' | 'MIXTO_CREDITO';
export type EstadoFactura = 'PAGADA' | 'ANULADA' | 'ANULADA_DEVOLUCION';

export interface Factura {
  id: string;
  numero_factura: number | string;
  codigo_factura: string;
  cliente_id: string;
  cajero_id: string;
  usuario_id: string;
  fecha_venta: string;
  fecha_emision: string;
  subtotal: number;
  impuesto_total: number;
  impuestos: number;
  descuento_total: number;
  descuento: number;
  total_final: number;
  total: number;
  metodo_pago: MetodoPago;
  pago_efectivo_recibido: number;
  cambio_devuelto: number;
  estado: EstadoFactura;
  notas?: string;
  creado_en: string;
}

export interface DetalleFactura {
  id: string;
  factura_id: string;
  producto_id: string;
  nombre_producto_snapshot?: string;
  sku_snapshot?: string;
  cantidad: number;
  costo_unitario: number;
  precio_unitario: number;
  porcentaje_impuesto: number;
  monto_impuesto: number;
  descuento_linea: number;
  subtotal_linea: number;
  subtotal: number;
}

// ==============================================================================
// ESTADO Y CARRITO DE VENTA DEL POS (UI STATE)
// ==============================================================================
export interface ItemCarritoPOS {
  producto_id: string;
  sku: string;
  nombre: string;
  nombre_producto?: string;
  precio_unitario: number;
  costo_unitario: number;
  porcentaje_impuesto: number;
  cantidad: number;
  descuento_linea: number;
  subtotal: number;
  stock_disponible: number;
}
