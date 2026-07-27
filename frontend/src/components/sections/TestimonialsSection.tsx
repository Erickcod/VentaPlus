import { motion, type Variants } from "framer-motion"
import { Star, Quote } from "lucide-react"
import { siteConfig } from "@/config/siteConfig"

export function TestimonialsSection() {
  const sectionVariants: Variants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: "easeOut", staggerChildren: 0.15 },
    },
  }

  const cardVariants: Variants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.5, ease: "easeOut" } },
  }

  // Función auxiliar para obtener las iniciales del nombre si no hay foto de perfil
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <section id="testimonials" className="py-20 lg:py-28 bg-secondary/30 relative overflow-hidden">
      {/* Luz decorativa de fondo */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-10 h-[500px] w-[500px] rounded-full bg-primary/5 blur-[140px] pointer-events-none" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Encabezado de la Sección */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-block rounded-full bg-primary/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-primary mb-3">
            Prueba Social & Casos de Éxito
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-foreground">
            Lo que dicen nuestros clientes y socios
          </h2>
          <p className="mt-4 text-lg text-muted-foreground leading-relaxed">
            Descubre cómo hemos transformado la presencia digital y multiplicado las conversiones de empresas líderes en América Latina.
          </p>
        </div>

        {/* Grid de Testimonios */}
        <motion.div
          variants={sectionVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {siteConfig.testimonials.map((t) => (
            <motion.div
              key={t.id}
              variants={cardVariants}
              className="relative flex flex-col justify-between rounded-3xl border border-border/80 bg-card/80 p-8 shadow-xl backdrop-blur-md transition-all duration-300 hover:border-primary/50 hover:-translate-y-1 hover:shadow-2xl hover:shadow-primary/5 group"
            >
              {/* Ícono de Comillas decorativo en esquina superior */}
              <Quote className="absolute top-6 right-6 h-10 w-10 text-primary/10 transition-transform duration-300 group-hover:scale-110 group-hover:text-primary/20 pointer-events-none" />

              <div>
                {/* 5 Estrellas Doradas */}
                <div className="flex items-center gap-1 mb-6">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 fill-amber-400 text-amber-400" />
                  ))}
                </div>

                {/* Comentario del cliente */}
                <p className="text-foreground/90 leading-relaxed italic text-base sm:text-lg mb-8 relative z-10">
                  &ldquo;{t.comment}&rdquo;
                </p>
              </div>

              {/* Información del Cliente (Avatar + Datos) */}
              <div className="flex items-center gap-4 pt-4 border-t border-border/40">
                {t.avatar ? (
                  <img
                    src={t.avatar}
                    alt={`Avatar de ${t.name}`}
                    className="h-12 w-12 rounded-full object-cover border-2 border-primary/20"
                  />
                ) : (
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/60 text-primary-foreground font-bold text-sm shadow-md">
                    {getInitials(t.name)}
                  </div>
                )}

                <div>
                  <h4 className="font-bold text-foreground text-base">{t.name}</h4>
                  <p className="text-xs text-muted-foreground">
                    {t.role} en <span className="font-semibold text-primary">{t.company}</span>
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
