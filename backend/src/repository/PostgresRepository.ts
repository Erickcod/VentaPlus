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
import { query, pool } from '../db/pool';

/**
 * ==============================================================================
 * REPOSITORIO PROFESIONAL POSTGRESQL / SUPABASE - VENTAPLUS POS PRO
 * ==============================================================================
 * Implementación 100% transaccional, con consultas SQL parametrizadas ($1, $2)
 * para garantizar latencia mínima, aislamiento ACID y cero inyecciones SQLi.
 * ==============================================================================
 */
export class PostgresRepository implements IDataRepository {
  // Configuración de la Tienda
  async getConfiguracion(): Promise<ConfiguracionTienda> {
    const res = await query<ConfiguracionTienda>('SELECT * FROM configuracion_tienda WHERE id = 1 LIMIT 1');
    if (res.rows.length === 0) {
      // Si no existe por algún motivo, retornar valor por defecto estructurado
      return {
        id: 1,
        nombre_empresa: 'VentaPlus POS Pro',
        nit_documento: '900.123.456-7',
        simbolo_moneda: '$',
        codigo_moneda: 'COP',
        porcentaje_impuesto_defecto: 19.00,
        direccion: 'Calle Principal # 123',
        telefono: '+57 300 000 0000',
        mensaje_ticket_pie: '¡Gracias por su compra!',
        actualizado_en: new Date().toISOString()
      };
    }
    return res.rows[0];
  }

  async updateConfiguracion(config: Partial<ConfiguracionTienda>): Promise<ConfiguracionTienda> {
    const res = await query<ConfiguracionTienda>(`
      UPDATE configuracion_tienda
      SET nombre_empresa = COALESCE($1, nombre_empresa),
          nit_documento = COALESCE($2, nit_documento),
          simbolo_moneda = COALESCE($3, simbolo_moneda),
          codigo_moneda = COALESCE($4, codigo_moneda),
          porcentaje_impuesto_defecto = COALESCE($5, porcentaje_impuesto_defecto),
          logo_url = COALESCE($6, logo_url),
          direccion = COALESCE($7, direccion),
          telefono = COALESCE($8, telefono),
          mensaje_ticket_pie = COALESCE($9, mensaje_ticket_pie),
          actualizado_en = NOW()
      WHERE id = 1
      RETURNING *;
    `, [
      config.nombre_empresa,
      config.nit_documento,
      config.simbolo_moneda,
      config.codigo_moneda,
      config.porcentaje_impuesto_defecto,
      config.logo_url,
      config.direccion,
      config.telefono,
      config.mensaje_ticket_pie
    ]);
    return res.rows[0];
  }

  // Usuarios & Auth
  async getUsuarios(): Promise<PerfilUsuario[]> {
    const res = await query<PerfilUsuario>(`
      SELECT id, auth_user_id, nombre_completo, rol, email, telefono, avatar_url, pin_acceso, password_hash, activo, ultimo_acceso, creado_en 
      FROM perfiles_usuarios 
      ORDER BY nombre_completo ASC
    `);
    return res.rows;
  }

  async getUsuarioById(id: string): Promise<PerfilUsuario | null> {
    const res = await query<PerfilUsuario>('SELECT * FROM perfiles_usuarios WHERE id = $1 LIMIT 1', [id]);
    return res.rows[0] || null;
  }

  async findUsuarioByEmailOrPin(email?: string, pin?: string): Promise<PerfilUsuario | null> {
    if (email) {
      const res = await query<PerfilUsuario>('SELECT * FROM perfiles_usuarios WHERE email = $1 LIMIT 1', [email]);
      if (res.rows.length > 0) return res.rows[0];
    }
    if (pin) {
      const res = await query<PerfilUsuario>('SELECT * FROM perfiles_usuarios WHERE pin_acceso = $1 AND activo = true LIMIT 1', [pin]);
      if (res.rows.length > 0) return res.rows[0];
    }
    return null;
  }

  // Productos & Stock
  async getProductos(): Promise<Producto[]> {
    const res = await query<Producto>(`
      SELECT * FROM productos ORDER BY nombre ASC
    `);
    // Asegurar casteo de numéricos a Number si pg los devuelve como strings
    return res.rows.map(p => ({
      ...p,
      precio_costo: Number(p.precio_costo),
      precio_venta: Number(p.precio_venta),
      porcentaje_impuesto: Number(p.porcentaje_impuesto),
      stock_actual: Number(p.stock_actual),
      stock_minimo: Number(p.stock_minimo)
    }));
  }

  async getProductoById(id: string): Promise<Producto | null> {
    const res = await query<Producto>('SELECT * FROM productos WHERE id = $1 LIMIT 1', [id]);
    if (!res.rows[0]) return null;
    const p = res.rows[0];
    return {
      ...p,
      precio_costo: Number(p.precio_costo),
      precio_venta: Number(p.precio_venta),
      porcentaje_impuesto: Number(p.porcentaje_impuesto),
      stock_actual: Number(p.stock_actual),
      stock_minimo: Number(p.stock_minimo)
    };
  }

  async updateProductoStock(id: string, nuevoStock: number): Promise<Producto | null> {
    const res = await query<Producto>(`
      UPDATE productos
      SET stock_actual = $1, actualizado_en = NOW()
      WHERE id = $2
      RETURNING *;
    `, [nuevoStock, id]);
    if (!res.rows[0]) return null;
    return res.rows[0];
  }

  // Categorías & Clientes
  async getCategorias(): Promise<Categoria[]> {
    const res = await query<Categoria>('SELECT * FROM categorias ORDER BY nombre ASC');
    return res.rows;
  }

  async getClientes(): Promise<Cliente[]> {
    const res = await query<Cliente>('SELECT * FROM clientes ORDER BY nombre_completo ASC');
    return res.rows;
  }

  async getClienteById(id: string): Promise<Cliente | null> {
    const res = await query<Cliente>('SELECT * FROM clientes WHERE id = $1 LIMIT 1', [id]);
    return res.rows[0] || null;
  }

  // ============================================================================
  // TRANSACCIONES ACID (VENTAS Y ANULACIONES) CON BLOQUEO ROW-LEVEL (FOR UPDATE)
  // ============================================================================
  async createVentaCompleta(
    factura: Factura,
    detalles: DetalleFactura[],
    movimientosKardex: MovimientoInventario[]
  ): Promise<{ factura: Factura; detalles: DetalleFactura[] }> {
    const client = await pool.connect();
    try {
      // 1. INICIAR TRANSACCIÓN ACID
      await client.query('BEGIN');

      // 2. Insertar cabecera de la factura
      const resFac = await client.query(`
        INSERT INTO facturas (
          id, numero_factura, codigo_factura, cliente_id, cajero_id, subtotal, 
          impuesto_total, total_final, metodo_pago, estado, fecha_venta, creado_en
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW(), NOW())
        RETURNING *;
      `, [
        factura.id,
        factura.numero_factura,
        `FAC-${factura.numero_factura}`,
        factura.cliente_id,
        factura.usuario_id,
        factura.subtotal,
        factura.monto_impuesto,
        factura.total,
        factura.metodo_pago,
        factura.estado
      ]);

      const facturaGuardada = resFac.rows[0];

      // 3. Insertar cada detalle de producto y descontar stock físicamente (con bloqueo)
      const detallesGuardados: DetalleFactura[] = [];
      for (let i = 0; i < detalles.length; i++) {
        const det = detalles[i];
        const mov = movimientosKardex[i];

        // Bloquear fila de producto en inventario (FOR UPDATE) para prevenir condiciones de carrera
        const prodRes = await client.query(`
          SELECT stock_actual, precio_costo FROM productos WHERE id = $1 FOR UPDATE
        `, [det.producto_id]);

        if (prodRes.rows.length === 0) {
          throw new Error(`Producto transaccional no encontrado: ${det.producto_id}`);
        }

        const stockActual = Number(prodRes.rows[0].stock_actual);
        if (stockActual < det.cantidad) {
          throw new Error(`Stock insuficiente al ejecutar transacción SQL para producto ID ${det.producto_id}. Disponible: ${stockActual}`);
        }

        // Insertar línea de detalle
        const resDet = await client.query(`
          INSERT INTO detalle_factura (
            id, factura_id, producto_id, cantidad, costo_unitario, precio_unitario, subtotal_linea
          ) VALUES ($1, $2, $3, $4, $5, $6, $7)
          RETURNING *;
        `, [
          det.id,
          factura.id,
          det.producto_id,
          det.cantidad,
          Number(prodRes.rows[0].precio_costo),
          det.precio_unitario,
          det.subtotal
        ]);
        detallesGuardados.push(resDet.rows[0]);

        // Descontar stock
        const stockNuevo = stockActual - det.cantidad;
        await client.query(`
          UPDATE productos SET stock_actual = $1, actualizado_en = NOW() WHERE id = $2
        `, [stockNuevo, det.producto_id]);

        // Insertar en Kárdex
        await client.query(`
          INSERT INTO movimientos_inventario (
            id, producto_id, usuario_id, tipo_movimiento, cantidad, costo_unitario,
            precio_venta_snapshot, referencia_tipo, referencia_id, motivo,
            stock_anterior, stock_resultante, fecha_movimiento
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, NOW());
        `, [
          mov.id,
          mov.producto_id,
          mov.usuario_id,
          mov.tipo_movimiento,
          mov.cantidad,
          mov.costo_unitario || Number(prodRes.rows[0].precio_costo),
          mov.precio_venta_snapshot || det.precio_unitario,
          mov.referencia_tipo,
          factura.id,
          mov.motivo,
          stockActual,
          stockNuevo
        ]);
      }

      // 4. CONFIRMAR TRANSACCIÓN ACID
      await client.query('COMMIT');
      return { factura: facturaGuardada, detalles: detallesGuardados };
    } catch (err) {
      // 5. SI ALGO FALLA, REVERTIR TODAS LAS TABLAS AL INSTANTE
      await client.query('ROLLBACK');
      console.error('🚨 [PostgresRepository] Transacción abortada (ROLLBACK):', err);
      throw err;
    } finally {
      // 6. DEVOLVER EL TAXI AL POOL DE CONEXIONES
      client.release();
    }
  }

  async getFacturas(): Promise<Factura[]> {
    const res = await query<any>('SELECT * FROM facturas ORDER BY fecha_venta DESC');
    return res.rows.map(f => ({
      ...f,
      subtotal: Number(f.subtotal),
      monto_impuesto: Number(f.impuesto_total || f.monto_impuesto || 0),
      total: Number(f.total_final || f.total || 0)
    }));
  }

  async getFacturaById(id: string): Promise<Factura | null> {
    const res = await query<Factura>('SELECT * FROM facturas WHERE id = $1 LIMIT 1', [id]);
    return res.rows[0] || null;
  }

  async anularFacturaTransaccional(
    facturaId: string,
    usuarioId: string,
    justificacion: string
  ): Promise<{ exito: boolean; mensaje: string }> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // 1. Verificar factura
      const resFac = await client.query('SELECT * FROM facturas WHERE id = $1 FOR UPDATE', [facturaId]);
      if (resFac.rows.length === 0) {
        await client.query('ROLLBACK');
        return { exito: false, mensaje: `Factura con ID "${facturaId}" no encontrada.` };
      }

      const fac = resFac.rows[0];
      if (fac.estado === 'ANULADA') {
        await client.query('ROLLBACK');
        return { exito: false, mensaje: `La factura #${fac.numero_factura} ya se encuentra anulada en el sistema.` };
      }

      // 2. Actualizar estado a ANULADA
      await client.query(`
        UPDATE facturas SET estado = 'ANULADA', notas = CONCAT(notas, ' | ANULADA: ', $1) WHERE id = $2
      `, [justificacion, facturaId]);

      // 3. Devolver items de detalle_factura a la bodega
      const resDet = await client.query('SELECT * FROM detalle_factura WHERE factura_id = $1', [facturaId]);
      for (const det of resDet.rows) {
        const prodRes = await client.query('SELECT stock_actual, precio_costo FROM productos WHERE id = $1 FOR UPDATE', [det.producto_id]);
        if (prodRes.rows.length > 0) {
          const stockAnterior = Number(prodRes.rows[0].stock_actual);
          const stockNuevo = stockAnterior + Number(det.cantidad);

          await client.query('UPDATE productos SET stock_actual = $1, actualizado_en = NOW() WHERE id = $2', [stockNuevo, det.producto_id]);

          // Anotar en Kárdex la devolución
          await client.query(`
            INSERT INTO movimientos_inventario (
              producto_id, usuario_id, tipo_movimiento, cantidad, costo_unitario,
              referencia_tipo, referencia_id, motivo, stock_anterior, stock_resultante, fecha_movimiento
            ) VALUES ($1, $2, 'ANULACION_VENTA_DEVOLUCION', $3, $4, 'FACTURA', $5, $6, $7, $8, NOW())
          `, [
            det.producto_id,
            usuarioId,
            det.cantidad,
            Number(prodRes.rows[0].precio_costo),
            facturaId,
            `Anulación Factura #${fac.numero_factura} - Justificación: ${justificacion}`,
            stockAnterior,
            stockNuevo
          ]);
        }
      }

      await client.query('COMMIT');
      return { exito: true, mensaje: `Factura #${fac.numero_factura} anulada transaccionalmente con éxito. Stock devuelto al Kárdex.` };
    } catch (err: any) {
      await client.query('ROLLBACK');
      console.error('🚨 Error en anularFacturaTransaccional:', err);
      return { exito: false, mensaje: `Error transaccional en base de datos: ${err.message}` };
    } finally {
      client.release();
    }
  }

  // Kárdex
  async getMovimientosKardex(): Promise<MovimientoInventario[]> {
    const res = await query<MovimientoInventario>('SELECT * FROM movimientos_inventario ORDER BY fecha_movimiento DESC LIMIT 500');
    return res.rows.map(m => ({
      ...m,
      cantidad: Number(m.cantidad),
      costo_unitario: Number(m.costo_unitario),
      precio_venta_snapshot: Number(m.precio_venta_snapshot || 0),
      stock_anterior: Number(m.stock_anterior),
      stock_resultante: Number(m.stock_resultante)
    }));
  }
}
