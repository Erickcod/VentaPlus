// ==============================================================================
// SISTEMA GENÉRICO DE INVENTARIO Y POS - TIPADOS DEL BACKEND (API REST)
// ==============================================================================

export type RolUsuario = 'admin' | 'cajero' | 'bodeguero';

export interface PerfilUsuario {
  id: string;
  nombre_completo: string;
  rol: RolUsuario;
  email: string;
  telefono: string;
  pin_acceso?: string;
  password_hash?: string;
  activo: boolean;
  creado_en: string;
  ultimo_acceso?: string;
}

export interface ConfiguracionTienda {
  id: number;
  nombre_empresa: string;
  nit_documento: string;
  simbolo_moneda: string;
  codigo_moneda: string;
  porcentaje_impuesto_defecto: number;
  logo_url?: string;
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
  email?: string;
  correo_electronico?: string;
  telefono?: string;
  direccion?: string;
  es_consumidor_final: boolean;
  activo: boolean;
  habeas_data_consentimiento: boolean; // Cumplimiento Ley 1581 de 2012 / GDPR
  fecha_aceptacion_habeas_data?: string;
  creado_en: string;
}

export interface DetalleFactura {
  id: string;
  factura_id: string;
  producto_id: string;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
}

export type MetodoPago = 'EFECTIVO' | 'TARJETA' | 'TRANSFERENCIA' | 'MIXTO';

export interface Factura {
  id: string;
  numero_factura: number;
  cliente_id: string;
  usuario_id: string;
  subtotal: number;
  monto_impuesto: number;
  total: number;
  metodo_pago: MetodoPago;
  estado: 'PAGADA' | 'ANULADA';
  creado_en: string;
}

export type TipoMovimiento = 'ENTRADA_COMPRA' | 'SALIDA_VENTA' | 'AJUSTE_MERMA' | 'DEVOLUCION_CLIENTE';

export interface MovimientoInventario {
  id: string;
  producto_id: string;
  usuario_id: string;
  tipo_movimiento: TipoMovimiento;
  cantidad: number;
  costo_unitario?: number;
  precio_venta_snapshot?: number;
  referencia_tipo: string;
  motivo: string;
  stock_anterior: number;
  stock_resultante: number;
  fecha_movimiento: string;
}
