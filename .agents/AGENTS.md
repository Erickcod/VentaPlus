# 🤖 Reglas de Trabajo y Contexto Permanente (Erick Rivera - Portafolio Dev)

## 👤 Sobre el Usuario y sus Objetivos
- **Usuario:** Erick Rivera (Desarrollador en formación enfocándose en adquirir experiencia real con proyectos del mercado LatAm / Workana / Freelance).
- **Objetivo Principal:** Construir un portafolio profesional de alto nivel con proyectos reales y listos para producción o venta, demostrando dominio en tecnologías modernas, arquitectura limpia y alto rendimiento.
- **Metodología de Trabajo:** Pair programming didáctico. Siempre explicar *el porqué* de cada decisión técnica, mantener la limpieza extrema en el código, documentar en español y no utilizar librerías o archivos innecesarios.

## 🛠️ Stack Tecnológico Estándar del Portafolio (2026)
- **Core:** React 19 + TypeScript 6 + Vite 8.
- **Estilos:** Tailwind CSS v4 (@theme) + variables CSS semánticas (Modo Claro / Modo Oscuro).
- **Animaciones & UI:** Framer Motion (`motion.div`, `AnimatePresence`), Lucide React para íconos semánticos.
- **Formularios & Validación:** React Hook Form + Zod (esquemas estrictos con honeypot anti-spam y Habeas Data Ley 1581).
- **Notificaciones:** Sonner (Toasts ligeros).
- **Linter & Calidad:** oxlint (`npm run lint`), compilación estricta de TypeScript (`npm run build`).

## 📁 Estructura y Filosofía de Arquitectura
1. **Configuración separada de UI:** Toda la información del negocio (textos, links, teléfonos, beneficios) debe residir en un archivo dedicado (`siteConfig.ts` o similar) para que el proyecto sea modular, reutilizable y fácil de vender o adaptar a cualquier cliente final.
2. **Sin código basura:** Antes de cerrar un proyecto o módulo, verificar siempre la eliminación de comentarios de prueba, `console.log` de depuración y componentes no utilizados.
3. **Documentación viva:** Mantener siempre actualizado el archivo `GUIA_MAESTRA_DEL_PROYECTO.md` del repositorio con el mapa de archivos y explicaciones de cada funcionalidad.

## 🚀 Despliegue y Control de Versiones
- Todo proyecto del portafolio debe ser versionado en **Git / GitHub** con commits claros.
- Los proyectos estáticos/frontend se despliegan de forma automática mediante **Vercel** o **Cloudflare Pages** conectado directamente a GitHub para obtener una URL en vivo limpia (`https://...`).
