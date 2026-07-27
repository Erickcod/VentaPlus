import { Router } from 'express';
import { AuthController } from '../controllers/authController';
import { POSController } from '../controllers/posController';
import { IDataRepository } from '../repository/IDataRepository';
import { AuthService } from '../services/AuthService';
import { POSService } from '../services/POSService';
import { InventoryService } from '../services/InventoryService';
import { verifyToken, requireRole } from '../middlewares/authMiddleware';
import { loginRateLimiter } from '../middlewares/rateLimiter';

/**
 * ==============================================================================
 * ENRUTADOR PRINCIPAL (CLEAN ARCHITECTURE INJECTION)
 * ==============================================================================
 * Conecta el Repositorio al Servicio, y el Servicio al Controlador.
 * ==============================================================================
 */
export const createRoutes = (repo: IDataRepository): Router => {
  const router = Router();

  // 1. Instanciación de Capa de Servicios
  const authService = new AuthService(repo);
  const posService = new POSService(repo);
  const inventoryService = new InventoryService(repo);

  // 2. Instanciación e inyección en Controladores
  const authController = new AuthController(authService);
  const posController = new POSController(posService, inventoryService, repo);

  // ============================================================================
  // ENDPOINTS DE AUTENTICACIÓN (BLINDADOS CON RATE LIMITING ANTI-FUERZA BRUTA)
  // ============================================================================
  router.post('/auth/login', loginRateLimiter, authController.login);

  // ============================================================================
  // ENDPOINTS DE CONSULTA PROTEGIDOS (REQUIEREN TOKEN BEARER JWT)
  // ============================================================================
  router.get('/productos', verifyToken, posController.getProductos);
  router.get('/categorias', verifyToken, posController.getCategorias);
  router.get('/clientes', verifyToken, posController.getClientes);
  router.get('/configuracion', verifyToken, posController.getConfiguracion);
  router.get('/kardex', verifyToken, posController.getKardex);
  router.get('/facturas', verifyToken, posController.getFacturas);
  router.get('/sync', verifyToken, posController.getSync);

  // ============================================================================
  // ENDPOINTS TRANSACCIONALES (PRECIOS CÁLCULO EN SERVIDOR)
  // ============================================================================
  router.post('/ventas/procesar', verifyToken, posController.procesarVenta);

  // ============================================================================
  // ENDPOINTS EXCLUSIVOS GERENCIA / ADMIN (GUARDIÁN RBAC)
  // ============================================================================
  router.post('/facturas/anular', verifyToken, requireRole(['admin']), posController.anularFactura);

  return router;
};
