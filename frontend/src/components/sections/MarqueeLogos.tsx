import { siteConfig } from "@/config/siteConfig"

export function MarqueeLogos() {
  // Duplicamos el array de logos para que el efecto de carrusel infinito nunca tenga un hueco vacío
  const allLogos = [...siteConfig.logos, ...siteConfig.logos, ...siteConfig.logos]

  return (
    <section id="logos" className="py-12 bg-background overflow-hidden border-b border-border/40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mb-6 text-center">
        <p className="text-xs uppercase font-semibold tracking-widest text-muted-foreground">
          Empresas que confían en nuestra tecnología para escalar sus ventas
        </p>
      </div>

      <div className="relative w-full overflow-hidden">
        {/* Difuminados en los bordes laterales para un efecto premium */}
        <div className="pointer-events-none absolute left-0 top-0 z-10 h-full w-20 bg-gradient-to-r from-background to-transparent md:w-40" />
        <div className="pointer-events-none absolute right-0 top-0 z-10 h-full w-20 bg-gradient-to-l from-background to-transparent md:w-40" />

        {/* Contenedor de la animación infinita */}
        <div className="flex w-max animate-marquee items-center gap-12 sm:gap-16 py-4">
          {allLogos.map((logo, idx) => (
            <div
              key={`${logo}-${idx}`}
              className="flex items-center justify-center px-4 py-2 grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition-all duration-300 cursor-pointer select-none"
            >
              <span className="text-lg md:text-xl font-bold tracking-tight text-foreground/80 hover:text-primary transition-colors">
                {logo}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
