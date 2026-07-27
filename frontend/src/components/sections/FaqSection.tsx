import { useState } from "react"
import { motion, AnimatePresence, type Variants } from "framer-motion"
import { ChevronDown, HelpCircle } from "lucide-react"
import { siteConfig } from "@/config/siteConfig"

export function FaqSection() {
  // Estado para controlar qué pregunta está abierta en el Acordeón (por defecto abrimos la primera para invitar a leer)
  const [openId, setOpenId] = useState<string | null>("faq-1")

  const toggleAccordion = (id: string) => {
    setOpenId((prevId) => (prevId === id ? null : id))
  }

  const sectionVariants: Variants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
  }

  return (
    <section id="faq" className="py-20 lg:py-28 bg-background relative overflow-hidden border-t border-border/40">
      {/* Luz decorativa suave */}
      <div className="absolute top-0 left-1/4 -z-10 h-80 w-80 rounded-full bg-primary/10 blur-[130px] pointer-events-none" />

      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Encabezado */}
        <motion.div
          variants={sectionVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-primary mb-3">
            <HelpCircle className="h-4 w-4" />
            <span>Resolviendo Dudas</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-foreground">
            Preguntas Frecuentes (FAQ)
          </h2>
          <p className="mt-4 text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
            Todo lo que necesitas saber antes de iniciar el desarrollo de tu nueva plataforma de ventas o página web.
          </p>
        </motion.div>

        {/* Lista Acordeón */}
        <div className="space-y-4">
          {siteConfig.faq.map((item) => {
            const isOpen = openId === item.id

            return (
              <div
                key={item.id}
                className={`rounded-2xl border transition-all duration-300 ${
                  isOpen
                    ? "border-primary/60 bg-card/90 shadow-lg shadow-primary/5"
                    : "border-border/60 bg-card/40 hover:border-border hover:bg-card/70"
                } backdrop-blur-sm overflow-hidden`}
              >
                {/* Botón Encabezado de Pregunta */}
                <button
                  type="button"
                  onClick={() => toggleAccordion(item.id)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left font-bold text-base sm:text-lg text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset"
                >
                  <span className={isOpen ? "text-primary transition-colors" : ""}>{item.question}</span>
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border/80 transition-transform duration-300 ${
                      isOpen ? "rotate-180 bg-primary/10 text-primary border-primary/40" : "text-muted-foreground"
                    }`}
                  >
                    <ChevronDown className="h-5 w-5" />
                  </div>
                </button>

                {/* Respuesta Desplegable con AnimatePresence */}
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      key="content"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: "easeInOut" }}
                    >
                      <div className="px-6 pb-6 pt-1 text-muted-foreground text-base leading-relaxed border-t border-border/30 mt-1">
                        {item.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>

        {/* Tarjeta inferior de soporte si el cliente tiene más dudas */}
        <div className="mt-12 rounded-2xl bg-secondary/60 border border-border/50 p-6 sm:p-8 text-center flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="text-left">
            <h4 className="text-lg font-bold text-foreground">¿Tienes una pregunta específica sobre tu negocio?</h4>
            <p className="text-sm text-muted-foreground mt-1">
              Habla directamente con nuestro arquitecto de software y aclara tus dudas en minutos.
            </p>
          </div>
          <a
            href={siteConfig.links.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 inline-flex items-center justify-center rounded-xl bg-primary px-6 py-3 text-sm font-bold text-primary-foreground shadow transition-transform hover:scale-105 active:scale-95"
          >
            Preguntar por WhatsApp
          </a>
        </div>
      </div>
    </section>
  )
}
