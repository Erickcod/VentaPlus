import { Sparkles, ArrowUpRight, ShieldCheck, Mail, Phone, MapPin } from "lucide-react"
import { siteConfig } from "@/config/siteConfig"

export function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-card border-t border-border/60 text-muted-foreground transition-colors duration-300">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          {/* Columna 1: Marca y Propuesta de Valor */}
          <div className="space-y-4">
            <a href="#" className="flex items-center gap-2 group">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/70 text-primary-foreground shadow-md transition-transform group-hover:scale-105">
                <Sparkles className="h-5 w-5" />
              </div>
              <span className="text-xl font-black tracking-tight text-foreground">
                {siteConfig.name}
              </span>
            </a>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {siteConfig.description}
            </p>
            <div className="pt-2 flex items-center gap-3">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                Sistemas operativos & disponibles 24/7
              </span>
            </div>
          </div>

          {/* Columna 2: Navegación Rápida */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-foreground mb-4">
              Navegación
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a href="#features" className="hover:text-primary transition-colors flex items-center gap-1">
                  <span>Beneficios Técnicos</span>
                </a>
              </li>
              <li>
                <a href="#testimonials" className="hover:text-primary transition-colors flex items-center gap-1">
                  <span>Casos de Éxito</span>
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-primary transition-colors flex items-center gap-1">
                  <span>Preguntas Frecuentes</span>
                </a>
              </li>
              <li>
                <a href="#lead-form" className="hover:text-primary font-semibold text-primary transition-colors flex items-center gap-1">
                  <span>Solicitar Cotización</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </li>
            </ul>
          </div>

          {/* Columna 3: Programas & Soluciones */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-foreground mb-4">
              Programas en Venta
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <span className="text-foreground font-medium">Landing Page High-Conversion</span>
                <p className="text-xs text-muted-foreground">Optimización extrema y captación rápida</p>
              </li>
              <li className="pt-1">
                <span className="text-foreground font-medium">Sistemas CRM & Gestión</span>
                <p className="text-xs text-muted-foreground">Control de ventas, inventario y clientes</p>
              </li>
              <li className="pt-1">
                <span className="text-foreground font-medium">E-commerce / Tiendas Virtuales</span>
                <p className="text-xs text-muted-foreground">Catálogo en línea con pasarela de pagos</p>
              </li>
            </ul>
          </div>

          {/* Columna 4: Contacto Directo & Habeas Data */}
          <div className="space-y-3 text-sm">
            <h4 className="text-sm font-bold uppercase tracking-wider text-foreground mb-4">
              Atención Comercial
            </h4>
            <p className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 text-primary shrink-0" />
              <span className="font-semibold text-foreground">{siteConfig.contact.phone}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 text-primary shrink-0" />
              <span>{siteConfig.contact.email}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <MapPin className="h-4 w-4 text-primary shrink-0" />
              <span>{siteConfig.contact.address}</span>
            </p>
            <div className="pt-3 border-t border-border/40 flex items-start gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
              <span>
                Datos resguardados bajo <strong>Ley 1581 Habeas Data</strong> y normativas internacionales GDPR.
              </span>
            </div>
          </div>
        </div>

        {/* Barra Inferior del Footer (Copyright dinámico) */}
        <div className="mt-12 pt-8 border-t border-border/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>
            &copy; {currentYear} <strong>{siteConfig.name}</strong>. Todos los derechos reservados.
          </p>
          <div className="flex items-center gap-6">
            <a href="#lead-form" className="hover:text-foreground transition-colors underline underline-offset-4">
              Política de Privacidad
            </a>
            <a href="#lead-form" className="hover:text-foreground transition-colors underline underline-offset-4">
              Términos de Servicio
            </a>
            <span className="text-muted-foreground/60">Hecho en Colombia 🇨🇴 con React 19 & Vite</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
