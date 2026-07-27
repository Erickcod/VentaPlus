# 📚 DICCIONARIO TÉCNICO Y ARQUITECTÓNICO - VENTAPLUS POS PRO
**Autor / Estudiante:** Erick Rivera (Portafolio Dev)  
**Nivel:** Profesional / Enterprise Software Architecture  
**Metodología:** Pair Programming Didáctico (Explicación conceptual, analogías del mundo real y aplicación práctica en el código).

---

## 🏛️ 1. Conceptos de Arquitectura de Software

### 1.1 Clean Architecture (Arquitectura Limpia)
* **¿Qué es?** Es un patrón de diseño propuesto por Robert C. Martin (*"Uncle Bob"*) que organiza el código en capas concéntricas (como las capas de una cebolla), donde **las reglas de negocio (el corazón del sistema) no dependen de tecnologías externas** como bases de datos, librerías de UI o frameworks web.
* **Analogía:** Imagina un motor de Ferrari. El motor (reglas de negocio) funciona igual ya sea que lo montes en un chasis rojo, en uno negro, o que le pongas gasolina desde un tanque de metal o de plástico. El motor no sabe ni le importa el color de las llantas.
* **Aplicación en VentaPlus:** Si mañana decidimos cambiar la base de datos de PostgreSQL a MySQL, o cambiar Express por Fastify, las reglas de cómo se calcula un impuesto o cómo se descuenta el stock en el Kárdex **permanecen intactas**.

### 1.2 Capas de la Arquitectura (Routes, Controllers, Services, Repositories)
En nuestra aplicación, cada capa tiene una única responsabilidad (Principio de Responsabilidad Única - SOLID):

```
[ Petición HTTP ] ──► 1. Routes (Rutas) ──► 2. Controllers (Controladores) ──► 3. Services (Servicios) ──► 4. Repositories (Repositorios) ──► [ Base de Datos SQL ]
```

1. **Routes (Rutas / Endpoints):** Es la **recepción** del edificio. Verifica la dirección URL (ej. `/api/v1/ventas/procesar`), revisa el gafete de seguridad del visitante (`verifyToken`) y lo dirige a la oficina correcta.
2. **Controllers (Controladores HTTP):** Es el **secretario de ventanilla**. Su único trabajo es recibir el sobre de datos (`req.body`), pasárselo al gerente (el Servicio) y, cuando el gerente termina, envolver la respuesta en formato estándar para devolverla (`HTTP 200 OK`, `HTTP 400 Bad Request`). **Jamás hace cálculos matemáticos ni consultas SQL.**
3. **Services (Capa de Servicio / Dominio):** Es el **gerente o cerebro comercial**. Aquí vive el 100% de la lógica del negocio: verifica si el cliente tiene saldo, calcula los impuestos exactos, comprueba el stock mínimo, audita la merma y verifica la ley de Habeas Data. No sabe qué es HTTP ni qué es SQL.
4. **Repositories (Repositorios / Capa de Persistencia):** Es el **archivista de la bóveda**. El único que sabe el idioma de la base de datos (`SQL`). Recibe la orden del Servicio (*"Guarda esta factura"*) y ejecuta la consulta segura.

### 1.3 Monolito vs. Microservicios
* **Monolito:** Toda la aplicación (login, inventario, punto de venta, reportes, auditoría) vive dentro de **un solo programa o servidor** (`node server.js`). Es más fácil de programar y desplegar al inicio, pero si el módulo de reportes pesados colapsa la memoria RAM, **todo el sistema POS de cobro en caja se cae**.
* **Microservicios:** Dividir el sistema en **múltiples servidores pequeños e independientes** que se comunican por internet/red (ej. `Servidor A: Autenticación`, `Servidor B: Cobro POS`, `Servidor C: Inventario y Kárdex`).
* **¿Por qué preparamos nuestro código con Clean Architecture para esto?** Al aislar la lógica en `Services` y `Repositories`, si en 6 meses un cliente enorme te pide que el inventario sea un servidor separado (Microservicio), ¡solo tomas la carpeta `services/InventoryService.ts` y te la llevas a un nuevo repositorio sin reescribir la lógica!

---

## 🛡️ 2. Conceptos de Base de Datos y Rendimiento

### 2.1 Base de Datos Relacional y Propiedades ACID
Las bases de datos relacionales (como **Postgres / Supabase**) guardan datos en tablas vinculadas por llaves (`IDs`). Para que un sistema financiero o de POS sea viable comercialmente, debe cumplir con **ACID**:

* **A - Atomicidad ("Todo o Nada"):** Una venta implica 3 pasos: (1) Crear factura, (2) Restar stock del producto, (3) Registrar en Kárdex. Si el paso 3 falla por un corte de luz, la base de datos **deshace automáticamente** los pasos 1 y 2 (`ROLLBACK`). Jamás quedará una factura cobrada sin stock descontado.
* **C - Consistencia:** La base de datos rechaza cualquier dato que viole las reglas (ej. intentar vender un producto con ID inexistente o dejar un stock negativo si está prohibido).
* **I - Aislamiento (Isolation):** Si dos cajeros presionan "Cobrar" exactamente al mismo milisegundo para el último audífono disponible en tienda, el motor SQL **aisla** las transacciones en una fila virtual (`FOR UPDATE`). El primer cajero compra el audífono, el segundo recibe una alerta de "Stock agotado".
* **D - Durabilidad:** Una vez que el sistema responde *"Venta procesada"* (`COMMIT`), el dato está grabado físicamente en el disco duro. Aunque se desconecte el servidor un segundo después, el dato no se pierde.

### 2.2 Connection Pool (Pool de Conexiones SQL)
* **El Problema:** Conectarse a PostgreSQL requiere un saludo de red (handshake TCP/SSL y autenticación) que tarda entre 50ms y 100ms. Si 500 cajeros cobran al mismo tiempo y cada uno abre y cierra una conexión nueva, el servidor colapsa por latencia.
* **La Solución (Pool):** Es como una base de taxis donde siempre hay 20 taxis encendidos y esperando con el motor caliente (`max: 20 connections`). Cuando el controlador necesita hacer una consulta, toma un taxi libre del Pool, viaja a la base de datos en 1 milisegundo y devuelve el taxi a la base inmediatamente.

### 2.3 Consultas Parametrizadas y Prevención de SQL Injection (SQLi)
* **SQL Injection (SQLi):** Es el ataque cibernético más letal y común. Ocurre cuando el programador concatena texto directamente:
  ```typescript
  // ❌ PELIGROSO: Si el usuario escribe en email: admin' OR '1'='1
  const query = `SELECT * FROM usuarios WHERE email = '${req.body.email}'`;
  // El SQL final se convierte en: SELECT * FROM usuarios WHERE email = 'admin' OR '1'='1'
  // ¡El atacante entra sin contraseña o borra toda la base de datos!
  ```
* **Consultas Parametrizadas ($1, $2):** El servidor envía la estructura de la consulta por separado del contenido del usuario:
  ```typescript
  // ✅ SEGURO: El motor SQL trata $1 estrictamente como una cadena de texto inofensiva
  const query = `SELECT * FROM usuarios WHERE email = $1`;
  await pool.query(query, [req.body.email]);
  ```
  Esto hace **matemáticamente imposible** que un hacker inyecte comandos maliciosos.

---

## 🔐 3. Seguridad, Criptografía y Cumplimiento Legal

### 3.1 Criptografía de Contraseñas: Hashing (`bcrypt`) vs. Encriptación
* **Encriptar (Encryption):** Es una calle de doble sentido. Con una llave secreta encriptas un mensaje (`"Hola"` -> `"x8f#9a"`) y con la misma llave puedes desencriptarlo (`"x8f#9a"` -> `"Hola"`). **Nunca se debe usar para contraseñas**, porque si un hacker roba tu llave secreta, descifra las contraseñas de todos.
* **Hashing de Una Vía (`bcrypt` / `argon2`):** Es como una licuadora matemática irreversible. Cuando el cajero crea la contraseña `cajero123`, `bcrypt` la tritura junto con una sal aleatoria (`Salt`) generando una cadena única de 60 caracteres (ej. `$2a$12$e88a09b3c4...`). 
  * Es **imposible** revertir el hash para saber qué decía antes.
  * Cuando el usuario hace login, volvemos a pasar su contraseña tecleada por la licuadora y comparamos si el resultado coincide.
  * Si te roban la base de datos completa, los atacantes solo ven cadenas indescifrables.

### 3.2 JWT (JSON Web Token) & Autenticación Bearer
* **¿Qué es?** Es un "gafete VIP digital" firmado criptográficamente por nuestro servidor usando una llave secreta (`JWT_SECRET`).
* **Flujo:** El usuario inicia sesión -> El servidor verifica credenciales y le entrega el token JWT. Para cualquier petición posterior (`GET /productos`), el cliente envía en su cabecera HTTP: `Authorization: Bearer <JWT>`. El servidor verifica la firma en microsegundos sin tener que consultar la base de datos cada vez.

### 3.3 RBAC (Role-Based Access Control)
* **¿Qué es?** Control de Acceso Basado en Roles. En lugar de dar permisos individuales por persona, asignamos a cada usuario un rol (`admin`, `cajero`, `bodeguero`).
* Nuestro middleware de seguridad (`requireRole(['admin'])`) actúa como un guardia en la puerta de las rutas críticas (como anular facturas o ver márgenes de ganancia), bloqueando con error `HTTP 403 Forbidden` a quien no tenga el rol autorizado.

### 3.4 Habeas Data (Cumplimiento Legal Ley 1581 de Colombia / GDPR / LatAm)
* En Colombia, Latinoamérica y la Unión Europea es **ilegal** recopilar datos personales (cédula, nombre, teléfono, correo) sin la autorización explícita y demostrable del titular.
* En nuestra arquitectura comercial, la entidad `Cliente` debe incluir campos de auditoría legal:
  ```typescript
  habeas_data_consentimiento: boolean; // ¿El cliente aceptó el tratamiento de datos?
  fecha_aceptacion_habeas_data?: string; // Fecha exacta del consentimiento
  ```
  Esto protege al dueño del POS ante millonarias multas de la SIC (Superintendencia de Industria y Comercio) y da confianza de nivel corporativo.

### 3.5 Zod & DTOs (Data Transfer Objects / Anti-Tampering)
* **DTO:** Especificación de qué datos exactos esperamos recibir por la red.
* **Zod:** Librería que valida en tiempo de ejecución. Si un cliente malicioso intenta manipular el código HTML para enviar una venta con `"cantidad": -100` o `"precio_unitario": 0.01` (ataque de *Price Tampering*), **Zod destruye la petición al instante (`HTTP 400`)** antes de que toque nuestra lógica comercial.

### 3.6 Rate Limiting & Helmet (Anti-Fuerza Bruta y Protección HTTP)
* **Rate Limiting:** Limita cuántas peticiones puede hacer una dirección IP en cierto lapso (ej. máximo 5 intentos de login fallidos cada 15 minutos). Esto bloquea a robots automáticos que intentan adivinar contraseñas por fuerza bruta miles de veces por segundo.
* **Helmet:** Middleware de Express que oculta qué tecnología usamos y añade cabeceras HTTP de defensa contra ataques como *Clickjacking* e interceptación de tipos MIME (*MIME Sniffing*).

---

## 🚀 Resumen del Valor Profesional para tu Portafolio
Al dominar e implementar estos términos en **VentaPlus POS Pro**, cuando estés en una entrevista técnica para Workana, empresas LatAm o clientes corporativos, podrás explicar:
> *"No construí un simple script que guarda datos. Diseñé una arquitectura limpia en 4 capas con separación de responsabilidades (SOLID), protegida contra inyecciones SQLi mediante pool de conexiones parametrizadas, con cifrado unidireccional bcrypt, control de roles RBAC, validación estricta Zod y cumplimiento legal Habeas Data Ley 1581 para tratamiento transaccional ACID."*

¡Esto te posiciona inmediatamente como un Desarrollador de Nivel Senior / Arquitecto de Software! 🌟
