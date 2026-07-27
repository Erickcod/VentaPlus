export interface Feature {
  id: string
  icon: string
  title: string
  description: string
}

export interface Testimonial {
  id: string
  name: string
  role: string
  company: string
  comment: string
  avatar?: string
}

export interface FaqItem {
  id: string
  question: string
  answer: string
}

export interface SiteConfig {
  name: string
  description: string
  url: string
  ogImage: string
  links: {
    whatsapp: string
    github?: string
    linkedin?: string
  }
  contact: {
    phone: string
    whatsappNumber: string
    whatsappMessage: string
    email: string
    address: string
    formspreeEndpoint?: string
    sendLeadToWhatsApp?: boolean
  }
  hero: {
    titleMain: string
    titleHighlight: string
    subtitle: string
    ctaPrimary: string
    ctaSecondary: string
  }
  features: Feature[]
  logos: string[]
  testimonials: Testimonial[]
  faq: FaqItem[]
}

export const siteConfig: SiteConfig = {
  name: "VentaPlus Pro",
  description: "Plataforma High-Conversion para potenciar tus ventas e impulsar tu negocio con tecnología ultrarrápida y diseño de vanguardia.",
  url: "https://proyectoventa.colombia.dev",
  ogImage: "https://proyectoventa.colombia.dev/og.jpg",
  links: {
    whatsapp: "https://wa.me/573001234567?text=" + encodeURIComponent("Hola, vengo de la página web y quiero más información sobre sus programas de venta."),
    github: "https://github.com",
    linkedin: "https://linkedin.com",
  },
  contact: {
    phone: "+57 (322) 721-8443",
    whatsappNumber: "573227218443",
    whatsappMessage: "¡Hola! Vengo de la página web y me gustaría solicitar una cotización personalizada para un programa/sistema.",
    email: "cotizaciones@proyectoventa.co",
    address: "Bogotá D.C., Colombia",
    formspreeEndpoint: "https://formspree.io/f/xbdndklr", // Puedes pegar aquí tu endpoint de Formspree si quieres recibir correos
    sendLeadToWhatsApp: true, // Activado para que al llenar el formulario te llegue el mensaje a tu WhatsApp (+57 322 721 8443)
  },
  hero: {
    titleMain: "Escala tus ventas con software de",
    titleHighlight: "Alto Rendimiento",
    subtitle: "Programas diseñados a medida para maximizar tu conversión. Rendimiento extremo (<1s), seguridad blindada y una experiencia visual que cautiva a tus clientes.",
    ctaPrimary: "Cotizar ahora",
    ctaSecondary: "Ver",
  },
  features: [
    {
      id: "speed",
      icon: "Zap",
      title: "Rendimiento Ultra-Veloz",
      description: "Tiempos de carga inferiores a 1 segundo gracias a la arquitectura moderna React + Vite y optimización de recursos.",
    },
    {
      id: "security",
      icon: "ShieldCheck",
      title: "Seguridad & Habeas Data",
      description: "Base de datos protegida con Row Level Security (RLS) y cumplimiento estricto de normativas de privacidad LatAm.",
    },
    {
      id: "conversion",
      icon: "TrendingUp",
      title: "Conversión Asegurada",
      description: "Diseño optimizado para capturar prospectos con validación en tiempo real y contacto instantáneo por WhatsApp.",
    },
    {
      id: "seo",
      icon: "Search",
      title: "SEO Técnico 90+ Lighthouse",
      description: "Estructura semántica, meta etiquetas Open Graph y accesibilidad perfecta para dominar los buscadores.",
    },
    {
      id: "design",
      icon: "Palette",
      title: "Diseño Premium & Dark Mode",
      description: "Interfaz moderna con micro-animaciones en Framer Motion y soporte nativo para tema claro y oscuro.",
    },
    {
      id: "support",
      icon: "MessageSquare",
      title: "Soporte Dedicado LatAm",
      description: "Atención ágil, acompañamiento técnico e integración directa con canales de comunicación locales.",
    },
  ],
  logos: [
    "TechCorp Colombia",
    "InnovaSolutions",
    "VentasExpress",
    "Grupo Andino Dev",
    "LatAm Cloud Systems",
    "Empresas del Futuro",
  ],
  testimonials: [
    {
      id: "1",
      name: "Carlos Mendoza",
      role: "Director Comercial",
      company: "InnovaSolutions",
      comment: "Desde que implementamos esta plataforma, la tasa de conversión en cotizaciones aumentó un 45%. El contacto directo por WhatsApp es oro puro.",
    },
    {
      id: "2",
      name: "Andrea Ramírez",
      role: "Fundadora & CEO",
      company: "VentasExpress",
      comment: "La velocidad de carga y el diseño en modo oscuro dejaron impresionados a nuestros inversionistas. Un nivel profesional increíble.",
    },
    {
      id: "3",
      name: "Felipe Gómez",
      role: "Líder de Marketing",
      company: "TechCorp Colombia",
      comment: "El formulario con validación instantánea nos eliminó el 90% del spam y los correos mal escritos. Ahora solo atendemos prospectos reales.",
    },
  ],
  faq: [
    {
      id: "faq-1",
      question: "¿Cuánto tiempo toma desarrollar una Landing Page o programa a medida?",
      answer: "Para una Landing Page de Alta Conversión como esta, el tiempo de entrega típico es de 3 a 5 días hábiles. Si requieres un sistema de gestión web (CRM/ERP) o integraciones a medida, elaboramos un cronograma por Sprints ágiles de 1 a 3 semanas.",
    },
    {
      id: "faq-2",
      question: "¿Por qué utilizar React + Vite en lugar de WordPress o Wix?",
      answer: "WordPress y los constructores visuales suelen ser lentos (cargan en 4 a 8 segundos) y son vulnerables a ataques cibernéticos. Con nuestra arquitectura moderna React 19 + Vite, logramos tiempos de respuesta menores a 1 segundo, calificación 90+ en Google Lighthouse y seguridad blindada sin plugins pesados.",
    },
    {
      id: "faq-3",
      question: "¿Qué incluye el soporte técnico después de la entrega?",
      answer: "Incluimos 30 días de garantía técnica integral ante cualquier anomalía, además de capacitación de uso para ti o tu equipo. También ofrecemos planes opcionales de mantenimiento continuo, optimización SEO y soporte en vivo vía WhatsApp.",
    },
    {
      id: "faq-4",
      question: "¿Cómo funciona el esquema de pago y contratación?",
      answer: "Trabajamos bajo un modelo transparente y por hitos verificables: 50% de anticipo al aprobar la propuesta técnica de diseño/arquitectura, y el 50% restante únicamente al finalizar, probar el producto en vivo y verificar tu satisfacción total.",
    },
  ],
}
