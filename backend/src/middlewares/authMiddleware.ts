import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { RolUsuario } from '../types';

export const JWT_SECRET = process.env.JWT_SECRET || 'ventaplus-secret-key-2026-production';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    nombre_completo: string;
    rol: RolUsuario;
    email: string;
  };
}

export const verifyToken = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      exito: false,
      error: 'HTTP 401 Unauthorized - Token no proporcionado o formato inválido (Bearer <JWT>)'
    });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({
      exito: false,
      error: 'HTTP 401 Unauthorized - Token expirado o firma criptográfica inválida'
    });
  }
};

export const requireRole = (rolesPermitidos: RolUsuario[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ exito: false, error: 'Usuario no autenticado en sesión' });
    }

    if (!rolesPermitidos.includes(req.user.rol)) {
      return res.status(403).json({
        exito: false,
        error: `HTTP 403 Forbidden - Acceso Denegado: Se requiere rol ${rolesPermitidos.join(' o ').toUpperCase()}. Rol actual: ${req.user.rol.toUpperCase()}`
      });
    }

    next();
  };
};
