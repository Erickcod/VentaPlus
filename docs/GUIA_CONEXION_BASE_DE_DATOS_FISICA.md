# 🗄️ Guía y Tutorial Paso a Paso: Conectar Base de Datos Física (PostgreSQL / Supabase)

¡Hola Erick! Como te explicaba, las modificaciones visuales y productos que agregaste ayer **seguían apareciendo al reiniciar** porque cuando el frontend (`Sistema de inventario/frontend`) funciona de manera independiente, almacena toda tu información dentro del `localStorage` del navegador web (tu almacenamiento local en el navegador).

Para dar el salto definitivo al mercado corporativo y garantizar que tus usuarios, inventario, Kárdex y facturas se guarden en una **Base de Datos Física real, segura y transaccional (ACID)** en el servidor o en la nube, sigue este tutorial paso a paso.

---

## 🚀 Opción Recomendada: Conectar a la Nube (Supabase - Gratis & Profesional)
Supabase es una plataforma en la nube basada en **PostgreSQL 100% nativo**. Es la opción favorita de las empresas modernas porque no necesitas dejar tu PC personal encendida todo el día y te permite acceder desde cualquier lugar.

### Paso 1: Crear tu Proyecto en Supabase
1. Entra desde tu navegador web a **[https://supabase.com](https://supabase.com)** y haz clic en **"Start your project"** (puedes iniciar sesión con tu cuenta de GitHub).
2. Haz clic en el botón verde **"New Project"**.
3. Selecciona tu Organización (por defecto tu usuario de GitHub).
4. Llena los datos del proyecto:
   - **Name:** `ventaplus_pos_db`
   - **Database Password:** Crea una contraseña súper segura (ej. `VentaPlus2026_Secure$`) y **guárdala en tu bloc de notas** porque la necesitaremos en el Paso 3.
   - **Region:** Elige la más cercana (ej. `US East (N. Virginia)` o `South America (São Paulo)`).
5. Haz clic en **"Create new project"** y espera unos 2 minutos mientras Supabase enciende tu servidor físico en la nube.

---

### Paso 2: Crear el Esquema de Tablas (Nuestra Estructura Profesional)
1. Una vez cargue el panel de Supabase, ve en el menú izquierdo a la opción **"SQL Editor"** (el icono de terminal `<>`).
2. Haz clic en **"New query"** (Nueva consulta).
3. En tu PC, abre el archivo maestro que creamos en nuestro proyecto:
   👉 `c:\Users\Erick\Desktop\Sistema de inventario\database\schema.sql`
4. **Copia todo el texto** de `schema.sql` y pégalo dentro de la ventana negra de Supabase "SQL Editor".
5. Haz clic en el botón verde **"Run"** (o presiona `Ctrl + Enter`).
6. Verás un mensaje en verde que dice: `Success. No rows returned`.
   *¡Listo! En tu disco duro de la nube ahora existen las tablas `perfiles_usuarios`, `productos`, `categorias`, `clientes`, `facturas` y el blindaje transaccional.*

---

### Paso 3: Obtener tu Cadena de Conexión (`DATABASE_URL`)

*(Nota: En la nueva versión de la interfaz de Supabase, la opción más rápida para obtener la cadena de conexión ya no está oculta en Settings, sino disponible directamente en la barra superior).*

**Opción A (La más rápida y directa - Recomendada):**
1. Mira la barra superior de tu pantalla en Supabase (arriba a la derecha, cerca del nombre de tu proyecto o tu avatar).
2. Haz clic en el botón verde/azul que dice **"Connect" (Conectar)**.
3. Se abrirá una ventana flotante (`Connect to your project`).
4. Selecciona la pestaña **"URI"** (o busca la opción **"Direct connection"** / **"Session pooler"**).
5. Copia esa cadena que empieza por `postgresql://postgres...` (o `postgres://...`).
6. Reemplaza `[YOUR-PASSWORD]` por la contraseña secreta que creaste al iniciar tu proyecto en el Paso 1.

**Opción B (Desde el menú principal lateral):**
1. En la barra de iconos del extremo izquierdo de tu pantalla de Supabase (fuera de *Project Settings*), busca y haz clic en el icono de **"Database"** (tiene forma de cilindro o base de datos).
2. O bien, si estás en *Settings*, haz clic en **"Data API"** / **"General"** si deseas ver los datos de conexión rápidos.
3. Ve a la configuración de conexión de base de datos (`Connection string` ➔ pestaña `URI`) y copia la URL.

---

### Paso 4: Conectar tu Backend VentaPlus POS Pro
1. Abre tu carpeta `backend` en el editor de código:
   `c:\Users\Erick\Desktop\Sistema de inventario\backend\`
2. Crea un archivo llamado **`.env`** en la raíz del backend (al mismo nivel que `package.json`).
3. Pega dentro del archivo `.env` la configuración del motor y tu URI de Supabase:

```env
# Modo de la Base de Datos (POSTGRES para conectar a Supabase o servidor local)
DB_MODE=POSTGRES

# Cadena de Conexión de tu base de datos física (Reemplaza con tu URI real del Paso 3)
DATABASE_URL="postgresql://postgres:TuClaveSecreta@db.xxxxxxxxx.supabase.co:5432/postgres?sslmode=require"

# Configuración del servidor API
PORT=4000
JWT_SECRET="ClaveSuperSecretaParaTokensPOS2026_ErickRivera"
```

4. Abre una terminal de `PowerShell` en tu carpeta `backend` y arranca tu servidor:
```powershell
cd "c:\Users\Erick\Desktop\Sistema de inventario\backend"
npm run dev
```

### ✨ ¿Cómo confirmar que ya estás conectado a la base de datos física?
Al iniciar `npm run dev`, en tu consola verás inmediatamente este mensaje de éxito:
> **`☁️ [Backend] Inicializado con Motor PostgreSQL / Supabase (Transaccional ACID + Pool + $1 Parametrizado)`**
> **`✅ Base de datos inicializada o verificada correctamente.`**

A partir de ese milisegundo, cada producto, usuario, cliente o cobro de caja que realices no se perderá al apagar la PC ni vivirá en la memoria temporal: **quedará auditado físicamente en el disco duro transaccional**.

---

## 🖥️ Opción Alternativa: PostgreSQL Local en tu PC Windows
Si en el futuro prefieres o necesitas instalar PostgreSQL en el disco duro físico de tu computadora sin depender del internet:
1. Descarga e instala **PostgreSQL 16 o 17** desde [postgresql.org](https://www.postgresql.org/download/windows/).
2. Al instalar, te pedirá la contraseña del usuario superadministrador `postgres`. Guárdala.
3. Abre el programa **pgAdmin 4** (que se instala junto con PostgreSQL) o abres tu terminal y creas la base de datos:
   ```sql
   CREATE DATABASE ventaplus_pos;
   ```
4. En tu archivo `backend/.env`, pones:
   ```env
   DB_MODE=POSTGRES
   DATABASE_URL="postgresql://postgres:TuClave@localhost:5432/ventaplus_pos"
   ```
5. ¡Y ejecutas `npm run dev`! Nuestro sistema `testAndInitDatabase()` detectará la base local y creará automáticamente las tablas por ti.

---

## 🎨 Resumen de las Mejoras Visuales Aplicadas Hoy
1. **✅ Logo Incrustado y Sin Cuadro Trasero:** Eliminamos los contenedores cuadrados (`bg-card border p-1.5`) de `Sidebar.tsx` y `LoginView.tsx`. Ahora cuando subes un logo por URL, se incrusta limpiamente (`object-contain flex items-center justify-start drop-shadow-sm`), respetando si es horizontal, vertical o circular sin recortarse ni mostrar marcos artificiales.
2. **✅ Imágenes de Productos Centradas (`aspect-[4/3]`):** En las tarjetas de cobro POS (`POSView.tsx`) y en la tabla del catálogo (`CatalogView.tsx`), cambiamos `object-cover` por `object-contain` sobre un fondo proporcionado. Ahora tus fotos de audífonos, cables o ropa se ven centradas, nítidas y sin recortes feos.
3. **✅ Adiós al Favicon de Vite (`favicon.svg`):** Reemplazamos el rayo de Vite por un ícono vectorial personalizado (una elegante terminal POS verde/esmeralda con recibo y check mark de alta conversión) y optimizamos los títulos SEO en `index.html`.
