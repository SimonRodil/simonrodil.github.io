export const showcaseCopy = {
  en: {
    meta: {
      title: 'Email Templates Showcase — Simón Rodil',
    },
    nav: {
      back: 'Portfolio',
      backAria: 'Back to portfolio',
      breadcrumb: 'Email templates',
    },
    hero: {
      eyebrow: 'Email Templates Showcase',
      titleLine1: 'Email templates,',
      titleLine2: 'built for every inbox.',
      lead: 'A selection of responsive email campaigns I have built for CRM teams. Open any project to browse its desktop and mobile preview.',
      hint: 'Static image previews — no code, no clickable links.',
      stats: {
        templates: 'templates',
        brands: 'brands',
        views: 'Desktop + Mobile',
      },
    },
    filters: {
      label: 'Filter by industry',
      all: 'All',
      projects: (count) => `${count} ${count === 1 ? 'project' : 'projects'}`,
    },
    categories: {
      retail: 'Retail & E-commerce',
      'food-drink': 'Food & Beverage',
      'home-services': 'Home Services',
      fashion: 'Fashion',
      tech: 'Technology',
    },
    card: {
      open: 'Open preview',
      devices: 'Desktop + Mobile',
    },
    modal: {
      desktop: 'Desktop',
      mobile: 'Mobile',
      close: 'Close preview',
      viewMode: 'Preview view mode',
      desktopPreview: 'Desktop view',
      loading: 'Loading preview…',
      hint: 'Scroll inside the preview',
      errorTitle: 'Preview unavailable',
      errorMessage: 'The email preview image could not be loaded. Please try again.',
      imageAlt: (client, title, mode) => `${client} — ${title} (${mode} image preview)`,
    },
    footer: {
      rights: 'All rights reserved.',
      back: 'Back to portfolio',
      contact: 'Contact',
    },
  },
  es: {
    meta: {
      title: 'Showcase de Plantillas de Email — Simón Rodil',
    },
    nav: {
      back: 'Portafolio',
      backAria: 'Volver al portafolio',
      breadcrumb: 'Plantillas de email',
    },
    hero: {
      eyebrow: 'Showcase de Plantillas de Email',
      titleLine1: 'Plantillas de email,',
      titleLine2: 'hechas para cada bandeja.',
      lead: 'Una selección de campañas de email responsive que he desarrollado para equipos de CRM. Abre cualquier proyecto para ver su preview en desktop y mobile.',
      hint: 'Previews en imagen — sin código ni enlaces clicables.',
      stats: {
        templates: 'plantillas',
        brands: 'marcas',
        views: 'Desktop + Mobile',
      },
    },
    filters: {
      label: 'Filtrar por industria',
      all: 'Todas',
      projects: (count) => `${count} ${count === 1 ? 'proyecto' : 'proyectos'}`,
    },
    categories: {
      retail: 'Retail y e-commerce',
      'food-drink': 'Alimentos y bebidas',
      'home-services': 'Servicios para el hogar',
      fashion: 'Moda',
      tech: 'Tecnología',
    },
    card: {
      open: 'Abrir preview',
      devices: 'Desktop + Mobile',
    },
    modal: {
      desktop: 'Desktop',
      mobile: 'Mobile',
      close: 'Cerrar preview',
      viewMode: 'Modo de vista del preview',
      desktopPreview: 'Vista desktop',
      loading: 'Cargando preview…',
      hint: 'Desplázate dentro del preview',
      errorTitle: 'Preview no disponible',
      errorMessage: 'No se pudo cargar la imagen de la vista previa. Inténtalo de nuevo.',
      imageAlt: (client, title, mode) => `${client} — ${title} (vista ${mode} en imagen)`,
    },
    footer: {
      rights: 'Todos los derechos reservados.',
      back: 'Volver al portafolio',
      contact: 'Contacto',
    },
  },
}
