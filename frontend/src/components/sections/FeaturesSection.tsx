import React from "react"
import { motion, type Variants } from "framer-motion"
import { Zap, ShieldCheck, TrendingUp, Search, Palette, MessageSquare, AirVent } from "lucide-react"
import { siteConfig } from "@/config/siteConfig"

const iconMap: Record<string, React.ElementType> = {
  Zap,
  ShieldCheck,
  TrendingUp,
  Search,
  Palette,
  MessageSquare,
  AirVent,
}

export function FeaturesSection() {
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  }

  const cardVariants: Variants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: "easeOut" },
    },
  }

  return (
    <section id="features" className="py-20 lg:py-28 bg-secondary/30 border-y border-border/40 relative">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Cabecera de Sección */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-block rounded-full bg-primary/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-primary mb-3">
            Ventajas Competitivas
          </span>
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl md:text-5xl">
            Todo lo que necesitas para escalar y cerrar más ventas
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Arquitectura pensada milímetro a milímetro para ofrecer la mejor experiencia visual, tiempos rápidos de respuesta y máxima conversión.
          </p>
        </div>

        {/* CSS Grid (1 col móvil, 2 tablet, 3 desktop según HU-03) */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {siteConfig.features.map((feature) => {
            const IconComponent = iconMap[feature.icon] || Zap

            return (
              <motion.div
                key={feature.id}
                variants={cardVariants}
                className="group relative flex flex-col justify-between rounded-2xl border border-border/60 bg-card p-8 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/5"
              >
                <div>
                  {/* Ícono SVG con fondo dinámico al hacer hover */}
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground mb-6">
                    <IconComponent className="h-6 w-6" />
                  </div>

                  {/* Título de la Tarjeta */}
                  <h3 className="text-xl font-bold text-card-foreground group-hover:text-primary transition-colors">
                    {feature.title}
                  </h3>

                  {/* Descripción */}
                  <p className="mt-3 text-sm md:text-base text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </div>

                {/* Detalle visual inferior */}
                <div className="mt-6 pt-4 border-t border-border/30 flex items-center text-xs font-semibold text-primary opacity-0 -translate-x-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0">
                  <span>Saber más sobre {feature.title.split(" ")[0]} &rarr;</span>
                </div>
              </motion.div>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}
