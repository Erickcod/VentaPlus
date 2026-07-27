import { IDataRepository } from '../repository/IDataRepository';
import { Factura, DetalleFactura, MovimientoInventario, MetodoPago } from '../types';

export interface ProcesarVentaDTO {
  cliente_id: string;
  metodo_pago: MetodoPago;
  items: {
    producto_id: string;
    cantidad: number;
  }[];
  usuario_id: string;
}

/**
 * ==============================================================================
 * CAPA DE SERVICIO DEL PUNTO DE VENTA (POS SERVICE) - BLINDAJE Y TRANSACCIONES
 * ==============================================================================
 * Garantiza que toda venta o anulación sea atómica, que los precios sean 100%
 * calculados en servidor (cero Price Tampering) y que el stock físico no sea negativo.
 * ==============================================================================
 */
export class POSService {
  constructor(private repo: IDataRepository) {}

  /**
   * Procesa una venta completa con validación estricta de stock y cálculo oficial del servidor.
   */
  async procesarVenta(dto: ProcesarVentaDTO): Promise<{
    exito: boolean;
    error?: string;
    factura?: Factura;
    detalles?: DetalleFactura[];
  }> {
    const { cliente_id, metodo_pago, items, usuario_id } = dto;

    if (!items || items.length === 0) {
      return { exito: false, error: 'La venta debe contener al menos un producto en el carrito' };
    }

    let subtotalTotal = 0;
    let impuestoTotal = 0;
    const detalles: DetalleFactura[] = [];
    const movimientos: MovimientoInventario[] = [];
    const facturaId = `fac-${Date.now()}`;

    // 1. Recorrer y validar producto por producto desde el catálogo oficial del Repositorio
    for (const item of items) {
      const prod = await this.repo.getProductoById(item.producto_id);
      if (!prod) {
        return { exito: false, error: `Producto con ID "${item.producto_id}" no existe en el catálogo maestro` };
      }

      if (!prod.activo) {
        return { exito: false, error: `El producto "${prod.nombre}" está inactivo en el sistema y no se puede vender` };
      }

      if (prod.stock_actual < item.cantidad) {
        return {
          exito: false,
          error: `Stock insuficiente para "${prod.nombre}". Disponible en bodega: ${prod.stock_actual}, Solicitado: ${item.cantidad}`
        };
      }

      // 2. CÁLCULO DE PRECIO REAL Y MÁRGEN EN SERVIDOR (El cliente no puede manipular el precio)
      const precioReal = prod.precio_venta;
      const subtotalLinea = precioReal * item.cantidad;
      const impLinea = subtotalLinea * (prod.porcentaje_impuesto / 100);

      subtotalTotal += subtotalLinea;
      impuestoTotal += impLinea;

      detalles.push({
        id: `det-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        factura_id: facturaId,
        producto_id: prod.id,
        cantidad: item.cantidad,
        precio_unitario: precioReal,
        subtotal: subtotalLinea + impLinea
      });

      const stockAnterior = prod.stock_actual;
      const stockResultante = stockAnterior - item.cantidad;

      movimientos.push({
        id: `mov-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        producto_id: prod.id,
        usuario_id,
        tipo_movimiento: 'SALIDA_VENTA',
        cantidad: item.cantidad,
        costo_unitario: prod.precio_costo,
        precio_venta_snapshot: precioReal,
        referencia_tipo: 'VENTA-FAC',
        motivo: `Salida por cobro en terminal POS - Cliente ID: ${cliente_id}`,
        stock_anterior: stockAnterior,
        stock_resultante: stockResultante,
        fecha_movimiento: new Date().toISOString()
      });
    }

    const totalFactura = subtotalTotal + impuestoTotal;
    const facturasExistentes = await this.repo.getFacturas();
    const numFactura = facturasExistentes.length + 1001;

    const nuevaFactura: Factura = {
      id: facturaId,
      numero_factura: numFactura,
      cliente_id,
      usuario_id,
      subtotal: subtotalTotal,
      monto_impuesto: impuestoTotal,
      total: totalFactura,
      metodo_pago,
      estado: 'PAGADA',
      creado_en: new Date().toISOString()
    };

    // 3. Persistir en repositorio de forma transaccional (o invocar RPC en Postgres)
    const resultado = await this.repo.createVentaCompleta(nuevaFactura, detalles, movimientos);

    return {
      exito: true,
      factura: resultado.factura,
      detalles: resultado.detalles
    };
  }

  /**
   * Anula una factura verificando reglas de negocio, revirtiendo stock al Kárdex y auditando el motivo.
   */
  async anularFactura(facturaId: string, usuarioId: string, justificacion: string): Promise<{ exito: boolean; mensaje: string }> {
    return await this.repo.anularFacturaTransaccional(facturaId, usuarioId, justificacion);
  }
}
