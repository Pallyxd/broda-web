/**
 * BRODA — Conector de Google Sheets en Vivo v2.0
 * Soporta esquema de Polos, Poleras e Imagen exclusiva del Diseño (tanto en CSV como en JSON de Apps Script).
 * Incluye almacenamiento en caché (5 minutos) y fallback automático a datos locales.
 */

(function () {
  const CACHE_KEY = 'BRODA_CATALOG_CACHE_V2';
  const CACHE_TIME_KEY = 'BRODA_CATALOG_CACHE_TIME_V2';
  const CACHE_DURATION_MS = 5 * 60 * 1000; // 5 minutos

  function cleanPrice(val, fallbackVal) {
    if (val === undefined) return fallbackVal;
    if (val === null || String(val).trim() === '') return 0;
    let s = String(val).trim().replace(/^(S\/\.?|\$|PEN)\s*/i, '');
    s = s.replace(/[^0-9.,]/g, '').replace(',', '.');
    const num = parseFloat(s);
    return isNaN(num) ? 0 : num;
  }

  /**
   * Parser robusto de CSV compatible con el esquema nuevo (12 columnas) y el antiguo (9 columnas).
   */
  function parseCSV(csvText) {
    const lines = [];
    let row = [];
    let inQuotes = false;
    let currentToken = '';

    for (let i = 0; i < csvText.length; i++) {
      const char = csvText[i];
      const nextChar = csvText[i + 1];

      if (char === '"') {
        if (inQuotes && nextChar === '"') {
          currentToken += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        row.push(currentToken.trim());
        currentToken = '';
      } else if ((char === '\r' || char === '\n') && !inQuotes) {
        if (char === '\r' && nextChar === '\n') {
          i++;
        }
        row.push(currentToken.trim());
        currentToken = '';
        if (row.some(val => val.length > 0)) {
          lines.push(row);
        }
        row = [];
      } else {
        currentToken += char;
      }
    }

    if (currentToken.length > 0 || row.length > 0) {
      row.push(currentToken.trim());
      if (row.some(val => val.length > 0)) {
        lines.push(row);
      }
    }

    if (lines.length < 2) return [];

    // Normalizar encabezados (quitar tildes y pasar a minúsculas)
    const headers = lines[0].map(h =>
      h.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim()
    );
    const products = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i];
      const rowObj = {};
      headers.forEach((h, idx) => {
        rowObj[h] = values[idx] || '';
      });

      const serie = rowObj['serie'] || 'Colección Anime';
      const nombre = rowObj['nombre'] || rowObj['producto'] || '';
      if (!nombre) continue;

      const precioPolera = cleanPrice(
        rowObj['precio_polera'] !== undefined ? rowObj['precio_polera'] : rowObj['precio'],
        95
      );
      const precioPolo = cleanPrice(
        rowObj['precio_polo'],
        85
      );

      const imagenPolera = (rowObj['imagen_polera'] || rowObj['imagen'] || rowObj['foto'] || '').trim();
      const imagenPolo = (rowObj['imagen_polo'] || '').trim();
      const imagenDiseno = (rowObj['imagen_diseno'] || '').trim();
      const imagenPrincipal = imagenPolera || imagenPolo || imagenDiseno;

      const rawColores = rowObj['colores'] || 'Negro, Celeste, Blanco';
      const colores = rawColores.split(',').map(c => c.trim()).filter(Boolean);

      const rawTallas = rowObj['tallas'] || 'S, M, L, XL (Consultar)';
      const tallas = rawTallas.split(',').map(t => t.trim()).filter(Boolean);

      const destacado = (rowObj['destacado'] || 'NO').toUpperCase() === 'SI' ? 'SI' : 'NO';
      const estado = rowObj['estado'] || 'Disponible';

      products.push({
        id: 'prod-' + i + '-' + nombre.toLowerCase().replace(/[^a-z0-9]/g, '-'),
        serie,
        nombre,
        precioPolera,
        precioPolo,
        precio: precioPolera || precioPolo || 0,
        imagenPolera: imagenPolera,
        imagenPolo: imagenPolo,
        imagenDiseno,
        imagen: imagenPrincipal,
        colores,
        tallas,
        destacado,
        estado
      });
    }

    return products;
  }

  /**
   * Obtiene los productos en tiempo real desde Google Sheets (Network-First).
   * Usa localStorage únicamente como respaldo si falla la conexión.
   */
  window.fetchBrodaProducts = async function () {
    const config = window.BRODA_CONFIG || {};
    const fallback = window.FALLBACK_PRODUCTS || [];

    if (!config.sheetCsvUrl || config.sheetCsvUrl.trim() === '') {
      console.log('[BRODA] Utilizando catálogo demo precargado (configura sheetCsvUrl en config.js para sincronización en vivo).');
      return fallback;
    }

    // Fetch en tiempo real desde Google Sheets / Apps Script (con cache-buster para ver cambios al instante)
    try {
      console.log('[BRODA] Sincronizando catálogo en vivo con Google Sheets...');
      const baseUrl = config.sheetCsvUrl.trim();
      const separator = baseUrl.includes('?') ? '&' : '?';
      const liveUrl = `${baseUrl}${separator}t=${Date.now()}`;
      const response = await fetch(liveUrl, { cache: 'no-store' });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const rawText = await response.text();
      let products = [];

      const trimmed = rawText.trim();
      if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
        try {
          const json = JSON.parse(trimmed);
          const rawList = Array.isArray(json) ? json : (json.products || json.data || []);
          products = rawList.map((item, idx) => {
            const pPolera = cleanPrice(item.precioPolera !== undefined ? item.precioPolera : item.precio, 95);
            const pPolo = cleanPrice(item.precioPolo, 85);
            const imgPolera = (item.imagenPolera || item.imagen || item.foto || '').trim();
            const imgPolo = (item.imagenPolo || '').trim();
            const imgDiseno = (item.imagenDiseno || '').trim();
            const imgMain = imgPolera || imgPolo || imgDiseno;

            return {
              id: item.id || `prod-${idx}-${(item.nombre || '').toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
              serie: item.serie || 'Colección Anime',
              nombre: item.nombre || '',
              precioPolera: pPolera,
              precioPolo: pPolo,
              precio: pPolera || pPolo || 0,
              imagenPolera: imgPolera,
              imagenPolo: imgPolo,
              imagenDiseno: imgDiseno,
              imagen: imgMain,
              colores: Array.isArray(item.colores) ? item.colores : String(item.colores || 'Negro, Celeste, Blanco').split(',').map(s => s.trim()).filter(Boolean),
              tallas: Array.isArray(item.tallas) ? item.tallas : String(item.tallas || 'S, M, L, XL (Consultar)').split(',').map(s => s.trim()).filter(Boolean),
              destacado: String(item.destacado || 'NO').toUpperCase() === 'SI' ? 'SI' : 'NO',
              estado: item.estado || 'Disponible'
            };
          }).filter(p => p.nombre);
        } catch (jsonErr) {
          console.warn('[BRODA] No se pudo parsear como JSON, procesando como CSV:', jsonErr);
          products = parseCSV(rawText);
        }
      } else {
        products = parseCSV(rawText);
      }

      if (products && products.length > 0) {
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify(products));
          localStorage.setItem(CACHE_TIME_KEY, Date.now().toString());
        } catch (storageErr) {
          console.warn('[BRODA] No se pudo escribir en caché local:', storageErr);
        }
        return products;
      } else {
        console.warn('[BRODA] La hoja de cálculo está vacía. Usando catálogo de respaldo.');
        return fallback;
      }
    } catch (err) {
      console.error('[BRODA] Error al conectar con Google Sheets:', err);
      try {
        const staleCached = localStorage.getItem(CACHE_KEY);
        if (staleCached) return JSON.parse(staleCached);
      } catch (e) {}
      return fallback;
    }
  };
})();
