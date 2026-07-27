import { IDataRepository } from '../repository/IDataRepository';
import { Producto, MovimientoInventario, Categoria, Cliente, ConfiguracionTienda } from '../types';

/**
 * ==============================================================================
 * CAPA DE SERVICIO DE INVENTARIO Y DIRECTORIO (INVENTORY SERVICE)
 * ==============================================================================
 * Centraliza las consultas del catálogo maestro, trazabilidad del Kárdex 360°
 * y cumplimiento de la Ley de Habeas Data al gestionar clientes.
 * ==============================================================================
 */
export class InventoryService {
  constructor(private repo: IDataRepository) {}

  async obtenerCatagoloProductos(): Promise<Producto[]> {
    return await this.repo.getProductos();
  }

  async obtenerHistorialKardex(): Promise<MovimientoInventario[]> {
    return await this.repo.getMovimientosKardex();
  }

  async obtenerCategorias(): Promise<Categoria[]> {
    return await this.repo.getCategorias();
  }

  async obtenerClientes(): Promise<Cliente[]> {
    return await this.repo.getClientes();
  }

  async obtenerConfiguracionTienda(): Promise<ConfiguracionTienda> {
    return await this.repo.getConfiguracion();
  }

  /**
   * Verifica la validez legal y técnica de un cliente antes de procesar su registro en base de datos.
   */
  validarHabeasDataCliente(cliente: Partial<Cliente>): { exito: boolean; error?: string } {
    if (!cliente.es_consumidor_final && !cliente.habeas_data_consentimiento) {
      return {
        exito: false,
        error: 'Cumplimiento Legal Ley 1581: Es obligatorio que el cliente acepte expresamente el consentimiento de Habeas Data para almacenar sus datos personales.'
      };
    }
    return { exito: true };
  }
}
