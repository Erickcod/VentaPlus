import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { motion, type Variants } from "framer-motion"
import { toast } from "sonner"
import { Send, CheckCircle2, ShieldCheck, PhoneCall, Mail, MapPin, Loader2, AlertCircle } from "lucide-react"
import { siteConfig } from "@/config/siteConfig"

// Esquema de validación estricto con Zod (cumpliendo CA2 de HU-06 y Habeas Data)
const leadFormSchema = z.object({
  name: z
    .string()
    .min(2, "El nombre debe tener al menos 2 caracteres.")
    .max(80, "Nombre demasiado largo."),
  email: z
    .string()
    .min(1, "El correo es obligatorio.")
    .email("Ingresa un correo electrónico válido."),
  phone: z
    .string()
    .min(7, "El teléfono debe tener al menos 7 dígitos.")
    .regex(/^[0-9+() -]+$/, "Formato de teléfono inválido (solo números, +, guiones o paréntesis)."),
  serviceInterest: z.enum([
    "Landing Page de Alta Conversión",
    "Sistema de Gestión / CRM a medida",
    "Tienda Virtual E-commerce",
    "Otro / Consultoría Técnica",
  ]),
  message: z
    .string()
    .min(10, "Cuéntanos un poco más de tu proyecto (mínimo 10 caracteres).")
    .max(600, "El mensaje no puede exceder los 600 caracteres."),
  acceptTerms: z.boolean().refine((val) => val === true, {
    message: "Debes aceptar la política de tratamiento de datos (Habeas Data).",
  }),
  botcheck: z.string().optional(), // Honeypot anti-spam (oculto)
})

type LeadFormData = z.infer<typeof leadFormSchema>

export function LeadForm() {
  const [isSuccess, setIsSuccess] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<LeadFormData>({
    resolver: zodResolver(leadFormSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      serviceInterest: "Landing Page de Alta Conversión",
      message: "",
      botcheck: "",
    },
  })

  const onSubmit = async (data: LeadFormData) => {
    // Si un bot llenó el campo oculto honeypot, descartamos silenciosamente
    if (data.botcheck && data.botcheck.length > 0) {
      toast.error("Error de validación de seguridad.")
      return
    }

    try {
      // 1. Si el cliente configuró un endpoint real de Formspree / Webhook, enviamos el correo/datos
      if (siteConfig.contact.formspreeEndpoint && siteConfig.contact.formspreeEndpoint.length > 0) {
        const response = await fetch(siteConfig.contact.formspreeEndpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(data),
        })

        if (!response.ok) {
          throw new Error("Error en la respuesta del servidor")
        }
      } else {
        // Simulación visual de espera de red rápida
        await new Promise((resolve) => setTimeout(resolve, 1000))
      }

      // 2. Si está activado el envío directo por WhatsApp, abrimos el chat con el resumen listo
      if (siteConfig.contact.sendLeadToWhatsApp) {
        const mensajeWhatsApp = `*¡Nueva Solicitud de Cotización!* 🚀\n\n` +
          `*👤 Cliente:* ${data.name}\n` +
          `*📞 Teléfono:* ${data.phone}\n` +
          `*📧 Correo:* ${data.email}\n` +
          `*🛠️ Programa de interés:* ${data.serviceInterest}\n` +
          `*📝 Requerimientos:* ${data.message}`

        const waUrl = `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encodeURIComponent(mensajeWhatsApp)}`
        window.open(waUrl, "_blank", "noopener,noreferrer")
      }

      toast.success("¡Solicitud procesada con éxito! Un asesor revisará tu cotización.")
      setIsSuccess(true)
      reset()
    } catch {
      toast.error("Ocurrió un error al enviar tu solicitud. Por favor intenta por WhatsApp directamente.")
    }
  }

  const sectionVariants: Variants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
  }

  return (
    <section id="lead-form" className="py-20 lg:py-28 bg-background relative overflow-hidden border-t border-border/40">
      {/* Luces decorativas de fondo */}
      <div className="absolute -top-40 right-1/4 -z-10 h-96 w-96 rounded-full bg-primary/10 blur-[120px] pointer-events-none" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={sectionVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start"
        >
          {/* Columna Izquierda: Información y Confianza */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <span className="inline-block rounded-full bg-primary/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-primary mb-3">
                Cotización Sin Compromiso
              </span>
              <h2 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                Impulsa tus ventas con un software diseñado para convertir
              </h2>
              <p className="mt-4 text-lg text-muted-foreground leading-relaxed">
                Déjanos tus datos y recibe una propuesta técnica y económica adaptada al 100% a las necesidades exactas de tu negocio.
              </p>
            </div>

            {/* Tarjetas informativas */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center gap-4 p-4 rounded-xl border border-border/60 bg-card/50 backdrop-blur-sm">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <PhoneCall className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Atención Rápida</p>
                  <p className="text-base font-bold text-foreground">{siteConfig.contact.phone}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 p-4 rounded-xl border border-border/60 bg-card/50 backdrop-blur-sm">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Mail className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Correo Comercial</p>
                  <p className="text-base font-bold text-foreground">{siteConfig.contact.email}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 p-4 rounded-xl border border-border/60 bg-card/50 backdrop-blur-sm">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <MapPin className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Ubicación</p>
                  <p className="text-base font-bold text-foreground">{siteConfig.contact.address}</p>
                </div>
              </div>
            </div>

            {/* Garantía de Habeas Data (Ley 1581) */}
            <div className="flex items-start gap-3 p-4 rounded-xl bg-secondary/60 border border-border/40 text-sm text-muted-foreground">
              <ShieldCheck className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
              <span>
                <strong>Privacidad Garantizada:</strong> Tus datos están protegidos bajo la Ley de Habeas Data y jamás serán compartidos con terceros.
              </span>
            </div>
          </div>

          {/* Columna Derecha: Tarjeta de Formulario Glassmorphism */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-border/80 bg-card/80 p-6 sm:p-10 shadow-2xl backdrop-blur-md relative">
              {isSuccess ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="py-12 text-center space-y-6"
                >
                  <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500">
                    <CheckCircle2 className="h-12 w-12" />
                  </div>
                  <h3 className="text-2xl font-bold text-foreground">¡Recibimos tu solicitud!</h3>
                  <p className="text-muted-foreground max-w-md mx-auto">
                    Nuestro equipo técnico revisará los detalles de tu proyecto y te contactaremos en menos de 24 horas laborables.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsSuccess(false)}
                    className="inline-flex items-center justify-center rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow transition-all hover:bg-primary/90"
                  >
                    Enviar otra solicitud
                  </button>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
                  {/* Honeypot anti-spam (Oculto para humanos) */}
                  <div className="hidden">
                    <label htmlFor="botcheck">No llenar este campo si eres humano</label>
                    <input id="botcheck" type="text" {...register("botcheck")} tabIndex={-1} autoComplete="off" />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {/* Campo: Nombre */}
                    <div className="space-y-2">
                      <label htmlFor="name" className="block text-sm font-semibold text-foreground">
                        Nombre completo <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="name"
                        type="text"
                        placeholder="Ej: Erick Rivera"
                        {...register("name")}
                        className={`w-full rounded-xl border bg-background/60 px-4 py-3 text-sm text-foreground placeholder-muted-foreground transition-colors focus:outline-none focus:ring-2 ${
                          errors.name
                            ? "border-red-500 focus:ring-red-500/30"
                            : "border-border focus:border-primary focus:ring-primary/20"
                        }`}
                      />
                      {errors.name && (
                        <p className="flex items-center gap-1.5 text-xs font-medium text-red-500">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                          <span>{errors.name.message}</span>
                        </p>
                      )}
                    </div>

                    {/* Campo: Teléfono */}
                    <div className="space-y-2">
                      <label htmlFor="phone" className="block text-sm font-semibold text-foreground">
                        Teléfono / WhatsApp <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="phone"
                        type="tel"
                        placeholder="Ej: +57 300 123 4567"
                        {...register("phone")}
                        className={`w-full rounded-xl border bg-background/60 px-4 py-3 text-sm text-foreground placeholder-muted-foreground transition-colors focus:outline-none focus:ring-2 ${
                          errors.phone
                            ? "border-red-500 focus:ring-red-500/30"
                            : "border-border focus:border-primary focus:ring-primary/20"
                        }`}
                      />
                      {errors.phone && (
                        <p className="flex items-center gap-1.5 text-xs font-medium text-red-500">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                          <span>{errors.phone.message}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Campo: Correo */}
                  <div className="space-y-2">
                    <label htmlFor="email" className="block text-sm font-semibold text-foreground">
                      Correo electrónico empresarial o personal <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="email"
                      type="email"
                      placeholder="tu@empresa.com"
                      {...register("email")}
                      className={`w-full rounded-xl border bg-background/60 px-4 py-3 text-sm text-foreground placeholder-muted-foreground transition-colors focus:outline-none focus:ring-2 ${
                        errors.email
                          ? "border-red-500 focus:ring-red-500/30"
                          : "border-border focus:border-primary focus:ring-primary/20"
                      }`}
                    />
                    {errors.email && (
                      <p className="flex items-center gap-1.5 text-xs font-medium text-red-500">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>{errors.email.message}</span>
                      </p>
                    )}
                  </div>

                  {/* Campo: Servicio de Interés */}
                  <div className="space-y-2">
                    <label htmlFor="serviceInterest" className="block text-sm font-semibold text-foreground">
                      Tipo de programa que necesitas
                    </label>
                    <select
                      id="serviceInterest"
                      {...register("serviceInterest")}
                      className="w-full rounded-xl border border-border bg-background/60 px-4 py-3 text-sm text-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    >
                      <option value="Landing Page de Alta Conversión">Landing Page de Alta Conversión</option>
                      <option value="Sistema de Gestión / CRM a medida">Sistema de Gestión / CRM a medida</option>
                      <option value="Tienda Virtual E-commerce">Tienda Virtual E-commerce</option>
                      <option value="Otro / Consultoría Técnica">Otro / Consultoría Técnica</option>
                    </select>
                  </div>

                  {/* Campo: Mensaje */}
                  <div className="space-y-2">
                    <label htmlFor="message" className="block text-sm font-semibold text-foreground">
                      Detalles o requerimientos de tu proyecto <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      id="message"
                      rows={4}
                      placeholder="Cuéntanos cuál es tu objetivo principal con este software o página web..."
                      {...register("message")}
                      className={`w-full rounded-xl border bg-background/60 px-4 py-3 text-sm text-foreground placeholder-muted-foreground transition-colors focus:outline-none focus:ring-2 resize-y ${
                        errors.message
                          ? "border-red-500 focus:ring-red-500/30"
                          : "border-border focus:border-primary focus:ring-primary/20"
                      }`}
                    />
                    {errors.message && (
                      <p className="flex items-center gap-1.5 text-xs font-medium text-red-500">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>{errors.message.message}</span>
                      </p>
                    )}
                  </div>

                  {/* Checkbox: Aceptación Habeas Data */}
                  <div className="space-y-2 pt-2">
                    <label className="flex items-start gap-3 cursor-pointer select-none text-sm text-muted-foreground">
                      <input
                        type="checkbox"
                        {...register("acceptTerms")}
                        className="mt-1 h-4 w-4 rounded border-border text-primary focus:ring-primary/30"
                      />
                      <span>
                        Acepto el tratamiento de mis datos personales de acuerdo con la política de privacidad y la Ley de Habeas Data para fines de cotización y contacto comercial.
                      </span>
                    </label>
                    {errors.acceptTerms && (
                      <p className="flex items-center gap-1.5 text-xs font-medium text-red-500">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>{errors.acceptTerms.message}</span>
                      </p>
                    )}
                  </div>

                  {/* Botón de Envío con Spinner */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-8 py-4 text-base font-bold text-primary-foreground shadow-lg shadow-primary/25 transition-all duration-300 hover:bg-primary/90 hover:scale-[1.01] hover:shadow-xl active:scale-[0.99] disabled:opacity-70 disabled:pointer-events-none"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" />
                        <span>Enviando cotización...</span>
                      </>
                    ) : (
                      <>
                        <span>Solicitar Cotización Ahora</span>
                        <Send className="h-5 w-5" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
