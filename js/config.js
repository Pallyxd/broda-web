/**
 * BRODA — Configuración General del Sitio
 * Modifica fácilmente tus datos de contacto, enlaces, precios base y conexión con Google Sheets aquí.
 */
window.BRODA_CONFIG = {
  // Identidad
  brandName: "BRODA",
  brandTagline: "EXCLUSIVE CLOTHES ANIME",
  currency: "S/.",

  // Precios base por defecto (cuando no se especifica otro en la hoja)
  defaultPrices: {
    polera: 95,
    polo: 85
  },

  // Datos de Contacto para WhatsApp (sin '+' ni espacios, ej: 51987654321)
  whatsappPhone: "51983532252",

  // Redes Sociales
  socials: {
    instagram: "https://www.instagram.com/broda.clothes/",
    tiktok: "https://www.tiktok.com/@broda.clothes/"
  },

  // Plantillas de mensajes automáticos de WhatsApp
  messages: {
    order: (product, size, color, garmentType = 'polera', unitPrice = null) => {
      const currency = window.BRODA_CONFIG.currency || 'S/.';
      const garmentLabel = garmentType === 'polo' ? 'Polo Oversize' : 'Polera Oversize';
      const priceVal = unitPrice !== null
        ? unitPrice
        : (garmentType === 'polo' ? (product.precioPolo || 85) : (product.precioPolera || product.precio || 95));

      const isConsult = String(size).toUpperCase().includes('XL') || String(size).toLowerCase().includes('consultar');
      if (isConsult) {
        return `¡Hola BRODA! Quisiera consultar disponibilidad en *Talla XL* para *${garmentLabel}* con el diseño *${product.nombre}* en Color *${color}* (Precio ref: ${currency} ${priceVal}).`;
      }
      return `¡Hola BRODA! Deseo pedir: *${garmentLabel}* con el diseño *${product.nombre}* en Talla *${size}* y Color *${color}* (Precio: ${currency} ${priceVal}). ¿Tienen disponibilidad?`;
    },
    
    customEmbroidery: () =>
      `¡Hola BRODA! Me gustaría cotizar un bordado personalizado con mi propio diseño/anime en polo o polera holgada.`,
    
    general: () =>
      `¡Hola BRODA! Vengo desde su página web y me gustaría hacerles una consulta.`
  },

  // Configuración de la galería continua del Hero (Infinite Horizontal Marquee)
  // También puedes ajustarlo directamente mediante variables CSS en css/styles.css (.hero-marquee)
  heroMarquee: {
    durationSeconds: 28,    // Velocidad: duración de 1 ciclo completo en segundos (mayor = más lento)
    direction: "rtl",       // "rtl" (derecha a izquierda) | "ltr" (izquierda a derecha)
    pauseOnHover: true,     // true = pausa al pasar el cursor | false = desplazamiento continuo sin pausa
    gap: "2.25rem",         // Espaciado horizontal entre cada prenda (ej: "1.5rem", "40px")
    edgeFade: "10%"         // Degradado suave en bordes laterales (ej: "8%", "12%", "0%" para desactivar)
  },

  // Conexión con Google Sheets (Sincronización en Vivo)
  // Pega aquí tu URL de Apps Script (/exec) o el enlace CSV de tu Google Sheet.
  sheetCsvUrl: "https://script.google.com/macros/s/AKfycbzfXmVjWfHeQU0fC_vg3-oeDK95ROIB7lwrscpoqTW2h6wHQRJflEgtnuCqfKnS-tFCZA/exec"
};
