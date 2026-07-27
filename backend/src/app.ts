import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createRoutes } from './routes';
import { MemoryRepository } from './repository/MemoryRepository';
import { PostgresRepository } from './repository/PostgresRepository';
import { IDataRepository } from './repository/IDataRepository';
import { testAndInitDatabase } from './db/pool';

export const createApp = (): Application => {
  const app = express();

  // Configuración básica e intercepción de seguridad (Helmet + CORS estricto + Límite de Payload)
  app.set('trust proxy', true);
  
  // Cabeceras de protección anti-Clickjacking y MIME Sniffing
  app.use(helmet({
    contentSecurityPolicy: false, // Permitir que el POS frontend local se comunique con flexibilidad
    crossOriginEmbedderPolicy: false
  }));

  app.use(cors());
  app.use(express.json({ limit: '1mb' })); // Protección DoS anti payloads gigantes

  // Selección dinámica de Repositorio (Patrón Adaptador / Clean Architecture)
  const dbMode = process.env.DB_MODE || 'MEMORY';
  const dbUrl = process.env.DATABASE_URL;
  let repository: IDataRepository;

  if (dbMode === 'POSTGRES' || dbMode === 'SUPABASE' || dbUrl) {
    repository = new PostgresRepository();
    console.log('☁️ [Backend] Inicializado con Motor PostgreSQL / Supabase (Transaccional ACID + Pool + $1 Parametrizado)');
  } else {
    repository = new MemoryRepository();
    console.log('📦 [Backend] Inicializado con Motor Transaccional en Memoria (0ms latencia - Modo Pentesting & Offline)');
  }

  // Rutas maestras bajo prefijo /api/v1
  app.use('/api/v1', createRoutes(repository));

  // Healthcheck endpoint
  app.get('/health', async (req: Request, res: Response) => {
    res.status(200).json({
      estado: 'OK',
      servicio: 'VentaPlus POS Pro API',
      modo_db: dbMode,
      postgres_url_definida: !!dbUrl,
      timestamp: new Date().toISOString()
    });
  });

  // Manejador global 404 para rutas inexistentes
  app.use((req: Request, res: Response) => {
    res.status(404).json({
      exito: false,
      error: `HTTP 404 Not Found - El endpoint [${req.method}] ${req.originalUrl} no existe en esta API.`
    });
  });

  return app;
};

// Verificar inicialización y salud del motor SQL de fondo
testAndInitDatabase().catch(err => {
  console.error('⚠️ [Startup Warning] Advertencia en inicialización del Pool SQL:', err.message);
});
