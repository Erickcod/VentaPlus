import { Response } from 'express';
import { z } from 'zod';
import { AuthRequest } from '../middlewares/authMiddleware';
import { POSService } from '../services/POSService';
import { InventoryService } from '../services/InventoryService';
import { IDataRepository } from '../repository/IDataRepository';

// Esquemas Zod que blindan al servidor contra inyecciones y manipulación del cliente
const ItemVentaSchema = z.object({
  producto_id: z.string().min(1),
  cantidad: z.number().int().positive()
  // EL SERVIDOR IGNORA CUALQUIER PRECIO ENVIADO POR EL CLIENTE PARA EVITAR PRICE TAMPERING
});

const ProcesarVentaSchema = z.object({
  cliente_id: z.string().min(1),
  metodo_pago: z.enum(['EFECTIVO', 'TARJETA', 'TRANSFERENCIA', 'MIXTO'] as const).default('EFECTIVO'),
  items: z.array(ItemVentaSchema).min(1, 'Debe incluir al menos un ítem en la venta')
});

const AnularFacturaSchema = z.object({
  factura_id: z.string().min(1),
  justificacion: z
    .string()
    .min(5, 'La justificación debe tener al menos 5 caracteres')
    .max(255, 'La justificación no debe exceder 255 caracteres')
    // Regex de sanitización básica anti-XSS / SQLi para campos de auditoría
    .refine(val => !/<script|javascript:|on\w+=|--|;/i.test(val), {
      message: 'La justificación contiene caracteres no permitidos o sospechosos (Anti-XSS / SQLi)'
    })
});

/**
 * ==============================================================================
 * CONTROLADOR POS & INVENTARIO (CLEAN ARCHITECTURE)
 * ==============================================================================
 * Intermediario HTTP que delega toda lógica a POSService e InventoryService.
 * ==============================================================================
 */
export class POSController {
  constructor(
    private posService: POSService,
    private inventoryService: InventoryService,
    private repo: IDataRepository
  ) {}

  getProductos = async (req: AuthRequest, res: Response) => {
    try {
      const productos = await this.inventoryService.obtenerCatagoloProductos();
      return res.status(200).json({ exito: true, data: productos });
    } catch (e) {
      return res.status(500).json({ exito: false, error: 'Error obteniendo catálogo de productos' });
    }
  };

  getKardex = async (req: AuthRequest, res: Response) => {
    try {
      const movimientos = await this.inventoryService.obtenerHistorialKardex();
      return res.status(200).json({ exito: true, data: movimientos });
    } catch (e) {
      return res.status(500).json({ exito: false, error: 'Error obteniendo historial Kárdex' });
    }
  };

  getFacturas = async (req: AuthRequest, res: Response) => {
    try {
      const facturas = await this.repo.getFacturas();
      return res.status(200).json({ exito: true, data: facturas });
    } catch (e) {
      return res.status(500).json({ exito: false, error: 'Error obteniendo facturas' });
    }
  };

  getCategorias = async (req: AuthRequest, res: Response) => {
    try {
      const categorias = await this.inventoryService.obtenerCategorias();
      return res.status(200).json({ exito: true, data: categorias });
    } catch (e) {
      return res.status(500).json({ exito: false, error: 'Error obteniendo categorías' });
    }
  };

  getClientes = async (req: AuthRequest, res: Response) => {
    try {
      const clientes = await this.inventoryService.obtenerClientes();
      return res.status(200).json({ exito: true, data: clientes });
    } catch (e) {
      return res.status(500).json({ exito: false, error: 'Error obteniendo clientes' });
    }
  };

  getConfiguracion = async (req: AuthRequest, res: Response) => {
    try {
      const config = await this.inventoryService.obtenerConfiguracionTienda();
      return res.status(200).json({ exito: true, data: config });
    } catch (e) {
      return res.status(500).json({ exito: false, error: 'Error obteniendo configuración de la tienda' });
    }
  };

  getSync = async (req: AuthRequest, res: Response) => {
    try {
      const [configuracion, categorias, productos, clientes, kardex, facturas] = await Promise.all([
        this.inventoryService.obtenerConfiguracionTienda(),
        this.inventoryService.obtenerCategorias(),
        this.inventoryService.obtenerCatagoloProductos(),
        this.inventoryService.obtenerClientes(),
        this.inventoryService.obtenerHistorialKardex(),
        this.repo.getFacturas()
      ]);
      return res.status(200).json({
        exito: true,
        data: {
          configuracion,
          categorias,
          productos,
          clientes,
          kardex,
          facturas
        }
      });
    } catch (e) {
      console.error('Error en POSController/getSync:', e);
      return res.status(500).json({ exito: false, error: 'Error sincronizando datos maestros con base de datos PostgreSQL' });
    }
  };

  procesarVenta = async (req: AuthRequest, res: Response) => {
    try {
      const parsed = ProcesarVentaSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          exito: false,
          error: 'Estructura de venta inválida',
          detalles: parsed.error.format()
        });
      }

      const { cliente_id, metodo_pago, items } = parsed.data;
      const usuario_id = req.user?.id || 'cajero-desconocido';

      // Llamar al Servicio Transaccional POS
      const resultado = await this.posService.procesarVenta({
        cliente_id,
        metodo_pago,
        items,
        usuario_id
      });

      if (!resultado.exito) {
        return res.status(400).json({
          exito: false,
          error: resultado.error
        });
      }

      return res.status(201).json({
        exito: true,
        mensaje: `¡Venta procesada con éxito! Comprobante #${resultado.factura?.numero_factura} emitido.`,
        factura: resultado.factura,
        detalles: resultado.detalles
      });
    } catch (err) {
      console.error('Error en POSController/procesarVenta:', err);
      return res.status(500).json({ exito: false, error: 'Error crítico del servidor procesando la venta transaccional' });
    }
  };

  anularFactura = async (req: AuthRequest, res: Response) => {
    try {
      const parsed = AnularFacturaSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          exito: false,
          error: 'Datos de anulación inválidos o inseguros (Anti-Tampering / XSS)',
          detalles: parsed.error.format()
        });
      }

      const { factura_id, justificacion } = parsed.data;
      const usuario_id = req.user?.id || 'admin';

      const resAnular = await this.posService.anularFactura(factura_id, usuario_id, justificacion);
      if (!resAnular.exito) {
        return res.status(400).json({ exito: false, error: resAnular.mensaje });
      }

      return res.status(200).json({ exito: true, mensaje: resAnular.mensaje });
    } catch (e) {
      console.error('Error en POSController/anularFactura:', e);
      return res.status(500).json({ exito: false, error: 'Error del servidor anulando factura transaccionalmente' });
    }
  };
}
