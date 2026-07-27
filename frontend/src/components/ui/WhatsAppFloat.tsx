import { MessageCircle } from "lucide-react"
import { siteConfig } from "@/config/siteConfig"

export function WhatsAppFloat() {
  const whatsappUrl = `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encodeURIComponent(
    siteConfig.contact.whatsappMessage
  )}`

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3">
      {/* Etiqueta flotante opcional cuando se pasa el cursor */}
      <span className="hidden sm:inline-block rounded-full bg-card/90 px-3.5 py-1.5 text-xs font-semibold text-foreground shadow-lg border border-border/60 backdrop-blur-sm pointer-events-none transition-opacity">
        ¿Atención inmediata?
      </span>

      {/* Botón Flotante con animación de pulso exterior */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Hablar por WhatsApp con un asesor"
        className="group relative flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-2xl transition-all duration-300 hover:scale-110 hover:bg-[#20bd5a] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#25D366]/50 active:scale-95"
      >
        {/* Anillo exterior animado para captar atención (Pulse effect) */}
        <span className="absolute -inset-1 rounded-full bg-[#25D366] opacity-40 animate-ping pointer-events-none" />
        
        {/* Ícono de WhatsApp */}
        <MessageCircle className="h-7 w-7 fill-current transition-transform duration-300 group-hover:rotate-12" />
      </a>
    </div>
  )
}
