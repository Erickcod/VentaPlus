import { motion, type Variants } from "framer-motion"
import { ArrowRight, Sparkles, Shield, Heart } from "lucide-react"
import { siteConfig } from "@/config/siteConfig"

export function HeroSection() {
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.1,
      },
    },
  }

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 25 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: "easeOut" },
    },
  }

  return (
    <section className="relative overflow-hidden pt-12 pb-24 lg:pt-20 lg:pb-32">
      {/* Luces de fondo decorativas (Gradients / Glassmorphism) */}
      <div className="absolute top-1/4 left-1/2 -z-10 h-[400px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/20 blur-[120px] dark:bg-primary/15 pointer-events-none" />
      <div className="absolute top-1/3 right-10 -z-10 h-[300px] w-[300px] rounded-full bg-purple-500/10 blur-[100px] pointer-events-none" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="mx-auto max-w-4xl text-center"
        >
          {/* Píldora de Destacado superior */}
          <motion.div variants={itemVariants} className="inline-block mb-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm font-semibold text-primary backdrop-blur-sm shadow-sm">
              <Sparkles className="h-4 w-4 animate-spin-slow" />
              Especialistas en Conversión LatAm
            </span>
          </motion.div>

          {/* H1 Principal con gradiente */}
          <motion.h1
            variants={itemVariants}
            className="text-4xl font-extrabold tracking-tight text-foreground sm:text-6xl md:text-7xl lg:leading-[1.1]"
          >
            {siteConfig.hero.titleMain}{" "}
            <span className="bg-gradient-to-r from-primary via-purple-500 to-indigo-500 bg-clip-text text-transparent">
              {siteConfig.hero.titleHighlight}
            </span>
          </motion.h1>

          {/* Subtítulo Descriptivo */}
          <motion.p
            variants={itemVariants}
            className="mt-6 text-lg md:text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto"
          >
            {siteConfig.hero.subtitle}
          </motion.p>

          {/* Botones de Llamado a la Acción (CTA) */}
          <motion.div
            variants={itemVariants}
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <a
              href="#lead-form"
              className="group w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-8 py-4 text-base font-bold text-primary-foreground shadow-lg shadow-primary/25 transition-all duration-300 hover:bg-primary/90 hover:scale-105 hover:shadow-xl hover:shadow-primary/30 active:scale-95"
            >
              <span>{siteConfig.hero.ctaPrimary}</span>
              <ArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
            </a>

            <a
              href="#features"
              className="w-full sm:w-auto inline-flex items-center justify-center rounded-xl border border-border bg-card/50 px-8 py-4 text-base font-semibold text-foreground backdrop-blur-sm transition-all duration-300 hover:bg-accent hover:border-primary/40 active:scale-95"
            >
              {siteConfig.hero.ctaSecondary}
            </a>
          </motion.div>

          {/* Insignias rápidas de confianza debajo de los CTA */}
          <motion.div
            variants={itemVariants}
            className="mt-14 pt-8 border-t border-border/40 grid grid-cols-2 md:grid-cols-3 gap-6 text-left max-w-2xl mx-auto"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-500">
                <Heart className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-foreground">&lt; 1 seg</p>
                <p className="text-xs text-muted-foreground">Velocidad extrema</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-500">
                <Shield className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-foreground">Habeas Data</p>
                <p className="text-xs text-muted-foreground">Cumplimiento total</p>
              </div>
            </div>

            <div className="col-span-2 md:col-span-1 flex items-center justify-center md:justify-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-purple-500/10 text-purple-500">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-foreground">Lighthouse 90+</p>
                <p className="text-xs text-muted-foreground">Rendimiento & SEO</p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
