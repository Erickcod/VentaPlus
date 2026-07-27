import { Request, Response } from 'express';
import { z } from 'zod';
import { AuthService } from '../services/AuthService';
import { registrarIntentoFallido, limpiarIntentosIP } from '../middlewares/rateLimiter';

// Esquema DTO estricto de entrada (Zod)
const LoginSchema = z.object({
  email: z.string().optional(),
  password: z.string().optional(),
  pin: z.string().optional()
});

/**
 * ==============================================================================
 * CONTROLADOR DE AUTENTICACIÓN (AUTH CONTROLLER)
 * ==============================================================================
 * Recibe peticiones HTTP, valida el DTO con Zod y llama a la capa de Servicio.
 * NO contiene lógica comercial, hashing directo ni consultas SQL.
 * ==============================================================================
 */
export class AuthController {
  constructor(private authService: AuthService) {}

  login = async (req: Request, res: Response) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown-ip';
    try {
      const parsed = LoginSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ exito: false, error: 'Payload de autenticación inválido', detalles: parsed.error.format() });
      }

      const { email, password, pin } = parsed.data;

      // Delegar la autenticación criptográfica al servicio
      const resultado = await this.authService.autenticarUsuario({
        email,
        password,
        pin,
        ip
      });

      if (!resultado.exito) {
        registrarIntentoFallido(ip);
        return res.status(401).json({ exito: false, error: resultado.error });
      }

      // Autenticación exitosa: limpiar intentos fallidos para esa IP
      limpiarIntentosIP(ip);

      return res.status(200).json({
        exito: true,
        mensaje: resultado.mensaje,
        token: resultado.token,
        usuario: resultado.usuario
      });
    } catch (error) {
      console.error('Error en AuthController/login:', error);
      return res.status(500).json({ exito: false, error: 'Error interno del servidor en el servicio de autenticación' });
    }
  };
}
