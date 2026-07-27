import {
  PerfilUsuario,
  Producto,
  Categoria,
  Cliente,
  Factura,
  DetalleFactura,
  MovimientoInventario,
  ConfiguracionTienda
} from '../types';

export interface IDataRepository {
  // Configuración
  getConfiguracion(): Promise<ConfiguracionTienda>;
  updateConfiguracion(config: Partial<ConfiguracionTienda>): Promise<ConfiguracionTienda>;

  // Usuarios & Auth
  getUsuarios(): Promise<PerfilUsuario[]>;
  getUsuarioById(id: string): Promise<PerfilUsuario | null>;
  findUsuarioByEmailOrPin(email?: string, pin?: string): Promise<PerfilUsuario | null>;

  // Productos & Stock
  getProductos(): Promise<Producto[]>;
  getProductoById(id: string): Promise<Producto | null>;
  updateProductoStock(id: string, nuevoStock: number): Promise<Producto | null>;

  // Categorías & Clientes
  getCategorias(): Promise<Categoria[]>;
  getClientes(): Promise<Cliente[]>;
  getClienteById(id: string): Promise<Cliente | null>;

  // Transacciones: Ventas & Devoluciones
  createVentaCompleta(
    factura: Factura,
    detalles: DetalleFactura[],
    movimientosKardex: MovimientoInventario[]
  ): Promise<{ factura: Factura; detalles: DetalleFactura[] }>;

  getFacturas(): Promise<Factura[]>;
  getFacturaById(id: string): Promise<Factura | null>;
  anularFacturaTransaccional(
    facturaId: string,
    usuarioId: string,
    justificacion: string
  ): Promise<{ exito: boolean; mensaje: string }>;

  // Kárdex
  getMovimientosKardex(): Promise<MovimientoInventario[]>;
}
