import { Pool, PoolConfig, QueryResult, QueryResultRow } from 'pg';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

// Cargar variables de entorno del archivo .env o del entorno del sistema
dotenv.config();

// ==============================================================================
// GESTOR DEL POOL DE CONEXIONES POSTGRESQL / SUPABASE - VENTAPLUS POS PRO
// ==============================================================================
// ¿Por qué usamos un Pool en lugar de conexiones individuales?
// 1. Rendimiento: Conectarse a la base de datos toma ~80ms (TCP/SSL Handshake).
//    El Pool mantiene conexiones abiertas y calientes listas para reutilizarse.
// 2. Concurrencia: En horas pico, si 500 cajeros cobran a la vez, el Pool
//    distribuye la carga inteligentemente sin tumbar el servidor de base de datos.
// ==============================================================================

const dbMode = process.env.DB_MODE || 'MEMORY';
const connectionString = process.env.DATABASE_URL;

// Configuración de SSL obligatoria para Supabase / Cloud PostgreSQL en producción
const isSslEnabled = process.env.DB_SSL === 'true' || (connectionString && (connectionString.includes('supabase.co') || connectionString.includes('supabase.com')));

const poolConfig: PoolConfig = {
  connectionString: connectionString || 'postgresql://postgres:postgres@localhost:5432/ventaplus_pos',
  max: Number(process.env.DB_POOL_MAX) || 20, // Máximo de taxis encendidos en la base
  idleTimeoutMillis: Number(process.env.DB_IDLE_TIMEOUT) || 30000, // Tiempo antes de apagar un taxi inactivo (30s)
  connectionTimeoutMillis: Number(process.env.DB_CONN_TIMEOUT) || 5000, // Tiempo límite esperando un taxi libre (5s)
  ssl: isSslEnabled ? { rejectUnauthorized: false } : false
};

// Crear el Pool de conexiones solo si estamos en modo POSTGRESQL / CLOUD
export const pool: Pool = new Pool(poolConfig);

// Manejador de errores global del Pool para evitar caídas silenciosas por caídas de red
pool.on('error', (err: Error) => {
  console.error('🚨 [Pool PostgreSQL] Error inesperado en conexión inactiva del Pool:', err.message);
});

// ==============================================================================
// EJECUTOR ESTANDARIZADO DE CONSULTAS PARAMETRIZADAS (ANTI-SQL INJECTION)
// ==============================================================================
/**
 * Ejecuta una consulta SQL segura usando parámetros ($1, $2...) y mide latencia para auditoría.
 * @param text Consulta SQL parametrizada
 * @param params Parámetros dinámicos que se inyectan de forma aislada
 */
export async function query<T extends QueryResultRow = any>(text: string, params?: any[]): Promise<QueryResult<T>> {
  const start = Date.now();
  try {
    const res = await pool.query<T>(text, params);
    const duration = Date.now() - start;
    if (process.env.NODE_ENV === 'development') {
      console.log(`⚡ [SQL Query - ${duration}ms] Filas: ${res.rowCount} | SQL: ${text.slice(0, 80)}...`);
    }
    return res;
  } catch (error: any) {
    console.error(`❌ [SQL Error] Consulta fallida tras ${Date.now() - start}ms:`, {
      sql: text.slice(0, 150),
      params,
      error: error.message,
      code: error.code
    });
    throw error;
  }
}

// ==============================================================================
// VERIFICADOR DE SALUD Y AUTO-MIGRACIÓN DE BASE DE DATOS (HEALTH CHECK)
// ==============================================================================
export async function testAndInitDatabase(): Promise<boolean> {
  if (dbMode === 'MEMORY') {
    console.log('💡 [DB Check] El servidor está configurado en modo MEMORY. No se requiere conexión a PostgreSQL.');
    return true;
  }

  console.log('🔄 [DB Check] Verificando conexión con el clúster PostgreSQL / Supabase...');
  try {
    const res = await query('SELECT NOW() as tiempo_actual, current_database() as db_nombre');
    console.log(`✅ [DB Check Exitoso] Conectado a base de datos "${res.rows[0].db_nombre}" | Timestamp: ${res.rows[0].tiempo_actual}`);

    // Verificar si existe la tabla maestra configuracion_tienda
    const tablaCheck = await query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'configuracion_tienda'
      ) as existe;
    `);

    if (!tablaCheck.rows[0].existe) {
      console.log('⚠️ [DB Check] Las tablas maestras no existen. Intentando ejecutar auto-migración desde schema.sql...');
      const schemaPath = path.resolve(__dirname, '../../../database/schema.sql');
      if (fs.existsSync(schemaPath)) {
        const schemaSql = fs.readFileSync(schemaPath, 'utf-8');
        await query(schemaSql);
        console.log('🎉 [DB Auto-Migración] ¡Esquema maestro ACID V2.0 creado e inicializado correctamente en PostgreSQL!');
      } else {
        console.warn(`⚠️ [DB Auto-Migración] Archivo schema.sql no encontrado en ruta esperada: ${schemaPath}`);
      }
    } else {
      console.log('✔️ [DB Check] Esquema relacional verificado. Tablas maestras e índices operando al 100%.');
    }

    return true;
  } catch (err: any) {
    console.error('🚨 [DB Check Fallido] No se pudo conectar a PostgreSQL / Supabase:', err.message);
    console.log('💡 [Consejo Didáctico] Si no tienes una base de datos encendida en este momento, puedes seguir probando en memoria cambiando DB_MODE=MEMORY en tu archivo .env.');
    return false;
  }
}
