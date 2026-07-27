import { Request, Response, NextFunction } from 'express';

// Guardián anti-fuerza bruta en memoria optimizado para pruebas Red Team / Pentesting
interface AttemptRecord {
  count: number;
  resetTime: number;
}

const loginAttempts = new Map<string, AttemptRecord>();
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 60 * 1000; // 1 minuto de ventana de bloqueo

export const loginRateLimiter = (req: Request, res: Response, next: NextFunction) => {
  const ip = req.ip || req.socket.remoteAddress || 'unknown-ip';
  const now = Date.now();
  const record = loginAttempts.get(ip);

  if (record && now < record.resetTime) {
    if (record.count >= MAX_ATTEMPTS) {
      const segundosRestantes = Math.ceil((record.resetTime - now) / 1000);
      return res.status(429).json({
        exito: false,
        error: `HTTP 429 Too Many Requests - Demasiados intentos fallidos. Terminal temporalmente bloqueada por seguridad. Intente en ${segundosRestantes} segundos.`
      });
    }
  } else if (record && now >= record.resetTime) {
    // Expiró la ventana, reiniciar contador
    loginAttempts.delete(ip);
  }

  next();
};

export const registrarIntentoFallido = (ip: string) => {
  const now = Date.now();
  const record = loginAttempts.get(ip);
  if (record && now < record.resetTime) {
    record.count += 1;
  } else {
    loginAttempts.set(ip, { count: 1, resetTime: now + WINDOW_MS });
  }
};

export const limpiarIntentosIP = (ip: string) => {
  loginAttempts.delete(ip);
};
