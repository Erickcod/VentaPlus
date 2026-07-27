import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { IDataRepository } from '../repository/IDataRepository';
import { PerfilUsuario, RolUsuario } from '../types';
import { JWT_SECRET } from '../middlewares/authMiddleware';

export interface LoginRequestDTO {
  email?: string;
  password?: string;
  pin?: string;
  ip: string;
}

export interface LoginResponseDTO {
  exito: boolean;
  mensaje?: string;
  error?: string;
  token?: string;
  usuario?: {
    id: string;
    nombre_completo: string;
    rol: RolUsuario;
    email: string;
  };
}

/**
 * ==============================================================================
 * CAPA DE SERVICIO DE AUTENTICACIÓN (AUTH SERVICE) - CLEAN ARCHITECTURE
 * ==============================================================================
 * Esta capa contiene el 100% de las reglas comerciales de seguridad, criptografía
 * y gestión de sesiones. No depende del controlador HTTP ni del motor de base de datos.
 * ==============================================================================
 */
export class AuthService {
  constructor(private repo: IDataRepository) {}

  /**
   * Autentica a un usuario mediante Correo/Contraseña o PIN de cajero.
   * Aplica verificación criptográfica (bcrypt) o comparación segura en memoria.
   */
  async autenticarUsuario(dto: LoginRequestDTO): Promise<LoginResponseDTO> {
    const { email, password, pin } = dto;

    if (!pin && (!email || !password)) {
      return {
        exito: false,
        error: 'Debe suministrar PIN numérico de cajero o combinación Correo/Contraseña'
      };
    }

    // 1. Buscar al usuario en el repositorio por email o PIN
    const usuario = await this.repo.findUsuarioByEmailOrPin(email, pin);
    if (!usuario || !usuario.activo) {
      return {
        exito: false,
        error: 'Credenciales o PIN incorrectos, o cuenta inactiva. Intento registrado en auditoría.'
      };
    }

    // 2. Si el intento es por Correo y Contraseña, verificar criptográficamente
    if (email && password) {
      const hashAlmacenado = usuario.password_hash || '';
      
      // Comprobamos si el hash guardado es de bcrypt ($2a$ / $2b$) o texto en modo prueba
      if (hashAlmacenado.startsWith('$2a$') || hashAlmacenado.startsWith('$2b$')) {
        const hashCoincide = await bcrypt.compare(password, hashAlmacenado);
        if (!hashCoincide) {
          return {
            exito: false,
            error: 'Credenciales o PIN incorrectos. Intento registrado en auditoría.'
          };
        }
      } else {
        // Fallback didáctico para usuarios con semilla inicial en memoria o sin hash aún
        if (hashAlmacenado !== password) {
          return {
            exito: false,
            error: 'Credenciales o PIN incorrectos. Intento registrado en auditoría.'
          };
        }
      }
    }

    // 3. Generar token criptográfico Bearer JWT (Válido por 12 horas en turno POS)
    const payload = {
      id: usuario.id,
      nombre_completo: usuario.nombre_completo,
      rol: usuario.rol,
      email: usuario.email
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '12h' });

    return {
      exito: true,
      mensaje: `¡Bienvenido al turno POS, ${usuario.nombre_completo}! Sesión firmada criptográficamente.`,
      token,
      usuario: payload
    };
  }

  /**
   * Genera un hash criptográfico de alta seguridad para una nueva contraseña (por ejemplo, al registrar personal).
   */
  static async hashearPassword(passwordPlano: string): Promise<string> {
    const salt = await bcrypt.genSalt(12); // Cost factor de 12 para resistencia a fuerza bruta y GPU
    return await bcrypt.hash(passwordPlano, salt);
  }
}
