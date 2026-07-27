import { IDataRepository } from './IDataRepository';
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

export class MemoryRepository implements IDataRepository {
  private configuracion: ConfiguracionTienda = {
    id: 1,
    nombre_empresa: 'VentaPlus POS Pro (Marca Blanca)',
    nit_documento: '900.123.456-7',
    simbolo_moneda: '$',
    codigo_moneda: 'COP',
    porcentaje_impuesto_defecto: 19.00,
    direccion: 'Calle Comercial # 45 - Bogotá',
    telefono: '+57 322 721 8443',
    mensaje_ticket_pie: '¡Gracias por su compra! Vuelva pronto.',
    actualizado_en: new Date().toISOString()
  };

  private usuarios: PerfilUsuario[] = [
    {
      id: '11111111-1111-1111-1111-111111111111',
      nombre_completo: 'Erick Rivera (Admin)',
      rol: 'admin',
      email: 'admin@tiendapos.com',
      telefono: '+57 322 721 8443',
      pin_acceso: '0000',
      password_hash: 'admin123',
      activo: true,
      creado_en: new Date().toISOString()
    },
    {
      id: '22222222-2222-2222-2222-222222222222',
      nombre_completo: 'Carlos Cajero Principal',
      rol: 'cajero',
      email: 'cajero@tiendapos.com',
      telefono: '+57 311 000 0002',
      pin_acceso: '1234',
      password_hash: 'cajero123',
      activo: true,
      creado_en: new Date().toISOString()
    },
    {
      id: '33333333-3333-3333-3333-333333333333',
      nombre_completo: 'Don José (Bodega & Auditoría)',
      rol: 'bodeguero',
      email: 'bodega@tiendapos.com',
      telefono: '+57 311 000 0003',
      pin_acceso: '5678',
      password_hash: 'bodega123',
      activo: true,
      creado_en: new Date().toISOString()
    }
  ];

  private categorias: Categoria[] = [
    { id: 'c1000000-0000-0000-0000-000000000001', nombre: 'Electrónica & Audio', descripcion: 'Audífonos, cargadores, cables y parlantes', activo: true, creado_en: new Date().toISOString() },
    { id: 'c2000000-0000-0000-0000-000000000002', nombre: 'Ropa & Moda', descripcion: 'Camisetas, pantalones y chaquetas', activo: true, creado_en: new Date().toISOString() },
    { id: 'c3000000-0000-0000-0000-000000000003', nombre: 'Alimentos & Bebidas', descripcion: 'Snacks, bebidas y cafés', activo: true, creado_en: new Date().toISOString() }
  ];

  private productos: Producto[] = [
    { id: 'a1000000-0000-0000-0000-000000000001', sku: 'AUD-BT-PRO', codigo_barras: '770123456001', nombre: 'Audífonos Bluetooth Pro ANC', descripcion: 'Cancelación de ruido activa', categoria_id: 'c1000000-0000-0000-0000-000000000001', precio_costo: 45000, precio_venta: 89900, porcentaje_impuesto: 19, stock_actual: 24, stock_minimo: 5, unidad_medida: 'UND', activo: true, creado_en: new Date().toISOString(), actualizado_en: new Date().toISOString() },
    { id: 'a2000000-0000-0000-0000-000000000002', sku: 'CAB-USBC-2M', codigo_barras: '770123456002', nombre: 'Cable USB-C a USB-C Rápido 2M', descripcion: 'Trenzado 60W de alta durabilidad', categoria_id: 'c1000000-0000-0000-0000-000000000001', precio_costo: 8500, precio_venta: 22000, porcentaje_impuesto: 19, stock_actual: 48, stock_minimo: 10, unidad_medida: 'UND', activo: true, creado_en: new Date().toISOString(), actualizado_en: new Date().toISOString() },
    { id: 'a3000000-0000-0000-0000-000000000003', sku: 'CAM-OVR-NEGRA-L', codigo_barras: '770123456003', nombre: 'Camiseta Oversize Algodón Premium L', descripcion: '100% algodón preencogido', categoria_id: 'c2000000-0000-0000-0000-000000000002', precio_costo: 22000, precio_venta: 54900, porcentaje_impuesto: 19, stock_actual: 15, stock_minimo: 6, unidad_medida: 'UND', activo: true, creado_en: new Date().toISOString(), actualizado_en: new Date().toISOString() }
  ];

  private clientes: Cliente[] = [
    { id: '00000000-0000-0000-0000-000000000001', documento: '222222222221', numero_documento: '222222222221', tipo_documento: 'CONSUMIDOR_FINAL', nombre_completo: 'Consumidor Final / Cliente General', nombre_completo_o_razon: 'Consumidor Final / Cliente General', email: 'info@tiendapos.com', correo_electronico: 'info@tiendapos.com', es_consumidor_final: true, activo: true, habeas_data_consentimiento: true, fecha_aceptacion_habeas_data: new Date().toISOString(), creado_en: new Date().toISOString() }
  ];

  private facturas: Factura[] = [];
  private detallesFactura: DetalleFactura[] = [];
  private movimientosKardex: MovimientoInventario[] = [
    {
      id: 'e1000000-0000-0000-0000-000000000001',
      producto_id: 'a1000000-0000-0000-0000-000000000001',
      usuario_id: '11111111-1111-1111-1111-111111111111',
      tipo_movimiento: 'ENTRADA_COMPRA',
      cantidad: 24,
      costo_unitario: 45000,
      precio_venta_snapshot: 89900,
      referencia_tipo: 'COMPRA_PROVEEDOR',
      motivo: 'Inventario inicial - Factura proveedor #FAC-088',
      stock_anterior: 0,
      stock_resultante: 24,
      fecha_movimiento: new Date().toISOString()
    }
  ];

  async getConfiguracion(): Promise<ConfiguracionTienda> {
    return this.configuracion;
  }

  async updateConfiguracion(config: Partial<ConfiguracionTienda>): Promise<ConfiguracionTienda> {
    this.configuracion = { ...this.configuracion, ...config, actualizado_en: new Date().toISOString() };
    return this.configuracion;
  }

  async getUsuarios(): Promise<PerfilUsuario[]> {
    return this.usuarios;
  }

  async getUsuarioById(id: string): Promise<PerfilUsuario | null> {
    return this.usuarios.find(u => u.id === id) || null;
  }

  async findUsuarioByEmailOrPin(email?: string, pin?: string): Promise<PerfilUsuario | null> {
    if (email) {
      return this.usuarios.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
    }
    if (pin) {
      return this.usuarios.find(u => u.pin_acceso === pin) || null;
    }
    return null;
  }

  async getProductos(): Promise<Producto[]> {
    return this.productos;
  }

  async getProductoById(id: string): Promise<Producto | null> {
    return this.productos.find(p => p.id === id) || null;
  }

  async updateProductoStock(id: string, nuevoStock: number): Promise<Producto | null> {
    const p = this.productos.find(x => x.id === id);
    if (!p) return null;
    p.stock_actual = nuevoStock;
    p.actualizado_en = new Date().toISOString();
    return p;
  }

  async getCategorias(): Promise<Categoria[]> {
    return this.categorias;
  }

  async getClientes(): Promise<Cliente[]> {
    return this.clientes;
  }

  async getClienteById(id: string): Promise<Cliente | null> {
    return this.clientes.find(c => c.id === id) || null;
  }

  async createVentaCompleta(
    factura: Factura,
    detalles: DetalleFactura[],
    movs: MovimientoInventario[]
  ): Promise<{ factura: Factura; detalles: DetalleFactura[] }> {
    // 1. Añadir factura y detalles
    this.facturas.push(factura);
    this.detallesFactura.push(...detalles);

    // 2. Actualizar stocks en memoria y agregar Kárdex
    for (const mov of movs) {
      this.movimientosKardex.push(mov);
      const prod = this.productos.find(p => p.id === mov.producto_id);
      if (prod) {
        prod.stock_actual = mov.stock_resultante;
        prod.actualizado_en = new Date().toISOString();
      }
    }

    return { factura, detalles };
  }

  async getFacturas(): Promise<Factura[]> {
    return this.facturas;
  }

  async getFacturaById(id: string): Promise<Factura | null> {
    return this.facturas.find(f => f.id === id) || null;
  }

  async anularFacturaTransaccional(
    facturaId: string,
    usuarioId: string,
    justificacion: string
  ): Promise<{ exito: boolean; mensaje: string }> {
    const f = this.facturas.find(x => x.id === facturaId);
    if (!f) return { exito: false, mensaje: 'Factura no encontrada' };
    if (f.estado === 'ANULADA') return { exito: false, mensaje: 'La factura ya está anulada' };

    f.estado = 'ANULADA';

    // Devolver stock de cada detalle al producto
    const dets = this.detallesFactura.filter(d => d.factura_id === f.id);
    for (const det of dets) {
      const p = this.productos.find(prod => prod.id === det.producto_id);
      if (p) {
        const stockAnt = p.stock_actual;
        const stockRes = stockAnt + det.cantidad;
        p.stock_actual = stockRes;
        p.actualizado_en = new Date().toISOString();

        this.movimientosKardex.push({
          id: `mov-dev-${Date.now()}-${Math.random()}`,
          producto_id: p.id,
          usuario_id: usuarioId,
          tipo_movimiento: 'DEVOLUCION_CLIENTE',
          cantidad: det.cantidad,
          costo_unitario: p.precio_costo,
          precio_venta_snapshot: det.precio_unitario,
          referencia_tipo: `DEV-FAC-${f.numero_factura}`,
          motivo: `Anulación Factura #${f.numero_factura}: ${justificacion}`,
          stock_anterior: stockAnt,
          stock_resultante: stockRes,
          fecha_movimiento: new Date().toISOString()
        });
      }
    }

    return { exito: true, mensaje: `Factura #${f.numero_factura} anulada con éxito y mercadería restituida al Kárdex.` };
  }

  async getMovimientosKardex(): Promise<MovimientoInventario[]> {
    return this.movimientosKardex;
  }
}
