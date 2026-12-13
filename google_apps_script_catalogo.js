// ==========================================================================
// BRODA — SINCRONIZADOR AUTOMÁTICO DE CATÁLOGO v2.0 (POLOS, POLERAS Y DISEÑO)
// Conecta Canva -> Google Drive -> Google Sheets -> Sitio Web Vercel
// Agrupa automáticamente Polera, Polo e Imagen de Diseño en un solo ítem.
// ==========================================================================

// Configuración general
// Si tu carpeta está dentro de otras subcarpetas, pega aquí su ID para ir directo a ella.
// El ID es el código que aparece al final de la URL en Drive: https://drive.google.com/drive/folders/TU_ID_AQUI
const ID_CARPETA_DRIVE = ""; 
const NOMBRE_CARPETA_DRIVE = "BRODA_CATALOGO";
const NOMBRE_HOJA_CATALOGO = "Catalogo";

// Precios y tallas base por defecto
const PRECIO_BASE_POLERA = 95;
const PRECIO_BASE_POLO = 85;
const COLORES_BASE = "Negro, Celeste, Blanco";
const TALLAS_BASE = "S, M, L, XL (Consultar)";

// Columnas oficiales de la hoja de cálculo (12 columnas)
const ENCABEZADOS = [
  "Serie",           // Col 1 (A)
  "Nombre",          // Col 2 (B)
  "Precio_Polera",   // Col 3 (C)
  "Precio_Polo",     // Col 4 (D)
  "Imagen_Polera",   // Col 5 (E)
  "Imagen_Polo",     // Col 6 (F)
  "Imagen_Diseno",   // Col 7 (G) - Imagen exclusiva de solo el diseño/bordado
  "Colores",         // Col 8 (H)
  "Tallas",          // Col 9 (I)
  "Destacado",       // Col 10 (J)
  "Estado",          // Col 11 (K)
  "ID_Drive"         // Col 12 (L)
];

/**
 * Agrega el menú personalizado a la barra superior de Google Sheets
 * Nota: Esta función se ejecuta automáticamente al abrir o recargar la hoja de Google Sheets (F5).
 * No es necesario darle al botón "Ejecutar" en el editor de código.
 */
function onOpen(e) {
  try {
    const ui = SpreadsheetApp.getUi();
    if (ui) {
      ui.createMenu('⚡ BRODA')
        .addItem('🔄 Sincronizar ahora desde Google Drive', 'sincronizarCarpetaDrive')
        .addItem('🧹 Reparar Nombres y Fusionar Duplicados', 'repararYFusionarCatalogo')
        .addItem('🔧 Actualizar Encabezados (Polos/Poleras/Diseño)', 'actualizarEncabezadosHoja')
        .addSeparator()
        .addItem('⏰ Activar Sincronización Automática (Cada hora)', 'crearTriggerAutomatico')
        .addItem('⏹️ Desactivar Sincronización Automática', 'eliminarTriggers')
        .addToUi();
    }
  } catch (err) {
    Logger.log("Aviso: getUi() no está disponible al pulsar 'Ejecutar' desde el editor de código. Esto es normal: el menú aparece solo al abrir o recargar (F5) la hoja de cálculo: " + err);
  }
}

/**
 * Actualiza o da formato a la fila 1 con las 12 columnas de Polos, Poleras y Diseño
 */
function actualizarEncabezadosHoja() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(NOMBRE_HOJA_CATALOGO);
  if (!sheet) {
    sheet = ss.insertSheet(NOMBRE_HOJA_CATALOGO);
  }
  const headerRange = sheet.getRange(1, 1, 1, ENCABEZADOS.length);
  headerRange.setValues([ENCABEZADOS]);
  headerRange.setFontWeight("bold");
  headerRange.setBackground("#0C0ED6");
  headerRange.setFontColor("#FFFFFF");
  sheet.setFrozenRows(1);

  try {
    ss.toast("Encabezados actualizados al formato Polera / Polo / Diseño (12 columnas).", "⚡ BRODA", 5);
  } catch (e) {}
  return sheet;
}

/**
 * Obtiene o crea la hoja "Catalogo" con los encabezados adecuados
 */
function obtenerHojaCatalogo() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(NOMBRE_HOJA_CATALOGO);
  
  if (!sheet) {
    return actualizarEncabezadosHoja();
  }
  
  // Si la hoja está vacía o tiene menos de 12 encabezados, actualizar encabezados
  const lastCol = sheet.getLastColumn();
  if (lastCol === 0) {
    return actualizarEncabezadosHoja();
  } else if (lastCol < ENCABEZADOS.length) {
    const firstRow = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
    if (String(firstRow[2]).toLowerCase() === "precio" && lastCol === 9) {
      // Migrar automáticamente de 9 columnas antiguas a 12 columnas nuevas
      migrarEsquema9a12(sheet);
    } else {
      actualizarEncabezadosHoja();
    }
  }
  return sheet;
}

/**
 * Migra sin perder datos si la hoja tenía el esquema anterior de 9 columnas
 */
function migrarEsquema9a12(sheet) {
  const datos = sheet.getDataRange().getValues();
  sheet.clearContents();
  actualizarEncabezadosHoja();

  for (let i = 1; i < datos.length; i++) {
    const r = datos[i];
    if (!r[1]) continue;
    const precioAntiguo = parseFloat(String(r[2] || PRECIO_BASE_POLERA).replace(/[^0-9.]/g, '')) || PRECIO_BASE_POLERA;
    const imgAntigua = r[3] || "";
    sheet.appendRow([
      r[0] || "Colección Anime",
      r[1],
      precioAntiguo,
      PRECIO_BASE_POLO,
      imgAntigua,
      imgAntigua,
      "",
      r[4] || COLORES_BASE,
      r[5] || TALLAS_BASE,
      r[6] || "NO",
      r[7] || "Disponible",
      r[8] || ""
    ]);
  }
}

/**
 * Busca o crea la carpeta en Google Drive (por ID directo o por nombre)
 */
function obtenerOCrearCarpetaDrive() {
  if (typeof ID_CARPETA_DRIVE !== 'undefined' && ID_CARPETA_DRIVE && ID_CARPETA_DRIVE.trim() !== "") {
    try {
      return DriveApp.getFolderById(ID_CARPETA_DRIVE.trim());
    } catch (e) {
      Logger.log("No se pudo acceder por ID (" + ID_CARPETA_DRIVE + "): " + e);
    }
  }

  const carpetas = DriveApp.getFoldersByName(NOMBRE_CARPETA_DRIVE);
  if (carpetas.hasNext()) {
    return carpetas.next();
  }
  return DriveApp.createFolder(NOMBRE_CARPETA_DRIVE);
}

/**
 * Genera el enlace directo para incrustar imágenes de Google Drive en la web sin bloqueos
 */
function generarUrlDirecta(fileId) {
  return "https://lh3.googleusercontent.com/d/" + fileId;
}

/**
 * Analiza el nombre del archivo de Canva para detectar con máxima tolerancia:
 * Serie, Nombre, Tipo (polera | polo | diseno | general), Precio Polera y Precio Polo.
 *
 * Soporta múltiples formatos incluso con errores típicos o sin guiones:
 * - "One Piece - Luffy Wanted - Polera - 95.png"
 * - "Digimon - Gabumon Imagen 95.png" -> detecta 'Gabumon' como diseño
 * - "Digimon - Gabumon 95.png"        -> detecta 'Gabumon' como prenda
 * - "One Piece - Luffy Wanted - Polo - 85.png"
 * - "One Piece - Luffy Wanted - Diseno.png"
 */
function extraerDatosDeNombre(fileName) {
  // 1. Quitar extensión de archivo (.png, .jpg, .webp, .pdf)
  let limpio = fileName.replace(/\.[a-zA-Z0-9]+$/i, "").trim();

  // 2. Extraer serie si viene separada por guión o slash: "Digimon - ..."
  let serie = "Colección Anime";
  let resto = limpio;

  if (limpio.includes("-") || limpio.includes("_")) {
    const splitGuion = limpio.split(/[-_]/).map(s => s.trim()).filter(Boolean);
    if (splitGuion.length >= 2) {
      serie = splitGuion[0];
      resto = splitGuion.slice(1).join(" ");
    }
  }

  // 3. Detectar tipo de prenda o si es diseño/imagen
  let tipo = "general";
  if (/\b(diseno|diseño|imagen|img|matriz|bordado|arte|patch|vector)\b/i.test(resto)) {
    tipo = "diseno";
  } else if (/\b(polera|poleras|hoodie|buzo|chompa)\b/i.test(resto)) {
    tipo = "polera";
  } else if (/\b(polo|polos|camiseta|remera|tshirt|t-shirt)\b/i.test(resto)) {
    tipo = "polo";
  }

  // 4. Extraer precios numéricos
  const numerosEncontrados = [];
  const precioRegex = /(?:s\/\.?\s*|\$)?(\b\d{2,3}(?:\.\d+)?\b)/gi;
  let match;
  while ((match = precioRegex.exec(resto)) !== null) {
    const val = parseFloat(match[1]);
    if (val >= 20 && val <= 500) {
      numerosEncontrados.push(val);
    }
  }

  // 5. Limpiar el nombre del producto quitando palabras clave de tipo, precios y basura
  let nombreLimpio = resto
    .replace(/\b(polera|poleras|hoodie|buzo|chompa)\b/gi, "")
    .replace(/\b(polo|polos|camiseta|remera|tshirt|t-shirt)\b/gi, "")
    .replace(/\b(diseno|diseño|imagen|img|matriz|bordado|arte|patch|vector)\b/gi, "")
    .replace(/(?:s\/\.?\s*|\$)?\b\d{2,3}(?:\.\d+)?\b/gi, "")
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!nombreLimpio) {
    nombreLimpio = resto;
  }

  // Precios
  let precioPolera = PRECIO_BASE_POLERA;
  let precioPolo = PRECIO_BASE_POLO;
  let tienePrecioExplicito = numerosEncontrados.length > 0;

  if (tipo === "polera" && numerosEncontrados.length > 0) {
    precioPolera = numerosEncontrados[0];
  } else if (tipo === "polo" && numerosEncontrados.length > 0) {
    precioPolo = numerosEncontrados[0];
  } else if (tipo === "general") {
    if (numerosEncontrados.length >= 2) {
      precioPolera = numerosEncontrados[0];
      precioPolo = numerosEncontrados[1];
    } else if (numerosEncontrados.length === 1) {
      precioPolera = numerosEncontrados[0];
    }
  }

  return {
    serie: serie,
    nombre: nombreLimpio,
    tipo: tipo,
    precioPolera: precioPolera,
    precioPolo: precioPolo,
    tienePrecioExplicito: tienePrecioExplicito
  };
}

/**
 * Sincroniza las imágenes de la carpeta de Google Drive con la hoja de Google Sheets,
 * agrupando Polera, Polo y Diseño del mismo producto en una sola fila.
 */
function sincronizarCarpetaDrive() {
  const hoja = obtenerHojaCatalogo();
  const carpeta = obtenerOCrearCarpetaDrive();
  
  const datos = hoja.getDataRange().getValues();
  // Mapa de nombre normalizado -> índice de fila en la hoja (base 1, fila 2 en adelante)
  const mapaFilasPorNombre = {};
  const idsRegistrados = new Set();

  for (let i = 1; i < datos.length; i++) {
    const row = datos[i];
    const nombreKey = String(row[1] || "").toLowerCase().trim();
    const idsEnFila = String(row[11] || "").split(",").map(s => s.trim()).filter(Boolean);
    idsEnFila.forEach(id => idsRegistrados.add(id));
    if (nombreKey) {
      mapaFilasPorNombre[nombreKey] = {
        rowIndex: i + 1,
        values: row
      };
    }
  }

  const archivos = carpeta.getFiles();
  let nuevosContador = 0;
  let actualizadosContador = 0;

  while (archivos.hasNext()) {
    const file = archivos.next();
    const mimeType = file.getMimeType();

    // Solo procesar imágenes (PNG, JPG, WEBP)
    if (mimeType.indexOf("image/") !== 0) continue;

    const fileId = file.getId();
    const fileName = file.getName();
    const info = extraerDatosDeNombre(fileName);
    const urlImagen = generarUrlDirecta(fileId);
    const nombreKey = info.nombre.toLowerCase().trim();

    // Hacer la imagen pública para que cargue en la web
    try {
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    } catch (e) {
      Logger.log("Permisos ya configurados o restringidos en " + fileName + ": " + e);
    }

    // Si este archivo exacto (fileId) ya fue procesado antes, saltar
    if (idsRegistrados.has(fileId)) {
      continue;
    }

    // ¿Ya existe una fila para este Diseño (ej. ya se subió la Polera y ahora se sube el Polo o el Diseño)?
    if (mapaFilasPorNombre[nombreKey]) {
      const registro = mapaFilasPorNombre[nombreKey];
      const rowIdx = registro.rowIndex;
      const rVals = registro.values;

      if (info.tipo === "polera") {
        rVals[4] = urlImagen; // Imagen_Polera
        if (info.tienePrecioExplicito || !rVals[2]) rVals[2] = info.precioPolera;
      } else if (info.tipo === "polo") {
        rVals[5] = urlImagen; // Imagen_Polo
        if (info.tienePrecioExplicito || !rVals[3]) rVals[3] = info.precioPolo;
      } else if (info.tipo === "diseno") {
        rVals[6] = urlImagen; // Imagen_Diseno
      } else {
        // Tipo general: llena las imágenes de prenda que estén vacías
        if (!rVals[4]) { rVals[4] = urlImagen; if (!rVals[2]) rVals[2] = info.precioPolera; }
        if (!rVals[5]) { rVals[5] = urlImagen; if (!rVals[3]) rVals[3] = info.precioPolo; }
        if (info.tienePrecioExplicito) rVals[2] = info.precioPolera;
      }

      // Agregar el fileId a la lista de ID_Drive de esta fila
      const idsActuales = String(rVals[11] || "").split(",").map(s => s.trim()).filter(Boolean);
      if (idsActuales.indexOf(fileId) === -1) idsActuales.push(fileId);
      rVals[11] = idsActuales.join(",");

      // Guardar fila actualizada en la hoja
      hoja.getRange(rowIdx, 1, 1, ENCABEZADOS.length).setValues([rVals]);
      idsRegistrados.add(fileId);
      actualizadosContador++;
    } else {
      // Crear una nueva fila para este diseño (solo pone precio a las prendas que tienen imagen)
      const imgPolera = (info.tipo === "polera" || info.tipo === "general") ? urlImagen : "";
      const imgPolo = (info.tipo === "polo" || info.tipo === "general") ? urlImagen : "";
      const imgDiseno = (info.tipo === "diseno") ? urlImagen : "";

      const valPrecioPolera = imgPolera ? info.precioPolera : "";
      const valPrecioPolo = imgPolo ? info.precioPolo : "";

      const nuevaFila = [
        info.serie,           // 1. Serie
        info.nombre,          // 2. Nombre
        valPrecioPolera,      // 3. Precio_Polera (solo si tiene imagen)
        valPrecioPolo,        // 4. Precio_Polo (solo si tiene imagen)
        imgPolera,            // 5. Imagen_Polera
        imgPolo,              // 6. Imagen_Polo
        imgDiseno,            // 7. Imagen_Diseno
        COLORES_BASE,         // 8. Colores
        TALLAS_BASE,          // 9. Tallas (S, M, L, XL (Consultar))
        "NO",                 // 10. Destacado
        "Disponible",         // 11. Estado
        fileId                // 12. ID_Drive
      ];

      hoja.appendRow(nuevaFila);
      const nuevoRowIdx = hoja.getLastRow();
      mapaFilasPorNombre[nombreKey] = {
        rowIndex: nuevoRowIdx,
        values: nuevaFila
      };
      idsRegistrados.add(fileId);
      nuevosContador++;
    }
  }

  const mensaje = `Sincronización lista. Nuevos diseños: ${nuevosContador} | Completados (Polo/Polera/Diseño): ${actualizadosContador}.`;
  Logger.log(mensaje);
  
  try {
    SpreadsheetApp.getActiveSpreadsheet().toast(mensaje, "⚡ BRODA Sync v2", 6);
  } catch (e) {}

  return { nuevos: nuevosContador, actualizados: actualizadosContador };
}

/**
 * Limpia y fusiona filas duplicadas (por ejemplo: 'Gabumon 95.png' y 'Gabumon Imagen 95.png'),
 * eliminando extensiones .png, corrigiendo los nombres de productos y unificando
 * las fotos de Polera, Polo y Diseño en una sola fila.
 */
function repararYFusionarCatalogo() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let hoja = ss.getSheetByName(NOMBRE_HOJA_CATALOGO);
  if (!hoja) return;

  const datos = hoja.getDataRange().getValues();
  if (datos.length <= 1) {
    try { ss.toast("No hay filas para reparar.", "⚡ BRODA"); } catch (e) {}
    return;
  }

  const filasDatos = datos.slice(1);
  const mapaConsolidado = {};
  const ordenLlaves = [];

  for (let i = 0; i < filasDatos.length; i++) {
    const row = filasDatos[i];
    let serie = String(row[0] || "Colección Anime").trim();
    let nombreOriginal = String(row[1] || "").trim();
    if (!nombreOriginal) continue;

    // Detectar si el nombre original contenía indicios de ser imagen/diseño o polera/polo
    const esDiseno = /\b(diseno|diseño|imagen|img|matriz|bordado|arte|patch|vector)\b/i.test(nombreOriginal);
    const esPolera = /\b(polera|poleras|hoodie|buzo|chompa)\b/i.test(nombreOriginal);
    const esPolo = /\b(polo|polos|camiseta|remera|tshirt|t-shirt)\b/i.test(nombreOriginal);

    // Limpiar el nombre quitando extensiones, tipos y números sueltos
    let nombreLimpio = nombreOriginal
      .replace(/\.[a-zA-Z0-9]+$/i, "")
      .replace(/\b(diseno|diseño|imagen|img|matriz|bordado|arte|patch|vector)\b/gi, "")
      .replace(/\b(polera|poleras|hoodie|buzo|chompa)\b/gi, "")
      .replace(/\b(polo|polos|camiseta|remera|tshirt|t-shirt)\b/gi, "")
      .replace(/(?:s\/\.?\s*|\$)?\b\d{2,3}(?:\.\d+)?\b/gi, "")
      .replace(/[-_]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    if (!nombreLimpio) nombreLimpio = nombreOriginal.replace(/\.[a-zA-Z0-9]+$/i, "").trim();

    const key = (serie + "___" + nombreLimpio).toLowerCase();

    if (!mapaConsolidado[key]) {
      let imgPolera = row[4] || "";
      let imgPolo = row[5] || "";
      let imgDiseno = row[6] || "";

      // Si el nombre original decía "Imagen", la foto en imgPolera realmente es de Diseño
      if (esDiseno && imgPolera && !imgDiseno) {
        imgDiseno = imgPolera;
        imgPolera = "";
      }

      mapaConsolidado[key] = {
        serie: serie,
        nombre: nombreLimpio,
        precioPolera: parseFloat(row[2]) || PRECIO_BASE_POLERA,
        precioPolo: parseFloat(row[3]) || PRECIO_BASE_POLO,
        imagenPolera: imgPolera,
        imagenPolo: imgPolo,
        imagenDiseno: imgDiseno,
        colores: row[7] || COLORES_BASE,
        tallas: row[8] || TALLAS_BASE,
        destacado: row[9] || "NO",
        estado: row[10] || "Disponible",
        ids: String(row[11] || "").split(",").map(s => s.trim()).filter(Boolean)
      };
      ordenLlaves.push(key);
    } else {
      // Ya existe el producto: Fusionar imágenes
      const item = mapaConsolidado[key];
      const imgFila = row[4] || row[5] || row[6] || "";

      if (esDiseno) {
        if (!item.imagenDiseno && imgFila) item.imagenDiseno = imgFila;
      } else if (esPolera) {
        if (!item.imagenPolera && imgFila) item.imagenPolera = imgFila;
      } else if (esPolo) {
        if (!item.imagenPolo && imgFila) item.imagenPolo = imgFila;
      } else {
        if (!item.imagenPolera && imgFila) item.imagenPolera = imgFila;
        else if (!item.imagenPolo && imgFila) item.imagenPolo = imgFila;
        else if (!item.imagenDiseno && imgFila) item.imagenDiseno = imgFila;
      }

      if (row[5] && !item.imagenPolo && !esDiseno) item.imagenPolo = row[5];
      if (row[6] && !item.imagenDiseno) item.imagenDiseno = row[6];

      // Juntar IDs de Drive sin duplicar
      const incomingIds = String(row[11] || "").split(",").map(s => s.trim()).filter(Boolean);
      incomingIds.forEach(id => {
        if (item.ids.indexOf(id) === -1) item.ids.push(id);
      });
    }
  }

  // Reescribir la hoja limpia con las filas consolidadas
  hoja.clearContents();
  actualizarEncabezadosHoja();

  const filasFinales = ordenLlaves.map(k => {
    const it = mapaConsolidado[k];
    return [
      it.serie,
      it.nombre,
      it.precioPolera,
      it.precioPolo,
      it.imagenPolera,
      it.imagenPolo,
      it.imagenDiseno,
      it.colores,
      it.tallas,
      it.destacado,
      it.estado,
      it.ids.join(",")
    ];
  });

  if (filasFinales.length > 0) {
    hoja.getRange(2, 1, filasFinales.length, ENCABEZADOS.length).setValues(filasFinales);
  }

  const msg = `🎉 ¡Catálogo reparado! Se fusionaron ${filasDatos.length} filas en ${filasFinales.length} productos limpios.`;
  Logger.log(msg);
  try {
    ss.toast(msg, "⚡ BRODA", 7);
  } catch (e) {}
}

/**
 * Endpoint Web App (GET): Sirve el catálogo directamente en JSON limpio para la web
 */
function doGet(e) {
  const hoja = obtenerHojaCatalogo();
  const datos = hoja.getDataRange().getValues();
  
  if (datos.length < 2) {
    return ContentService.createTextOutput(JSON.stringify([]))
      .setMimeType(ContentService.MimeType.JSON);
  }

  const productos = [];
  for (let i = 1; i < datos.length; i++) {
    const row = datos[i];
    const nombre = String(row[1] || "").trim();
    if (!nombre) continue;

    // Si el precio está vacío, en 0 o dice "No disponible", devolver 0 (no inventar precio)
    const rawPolera = String(row[2] !== undefined && row[2] !== null ? row[2] : "").trim();
    const rawPolo = String(row[3] !== undefined && row[3] !== null ? row[3] : "").trim();
    const precioPolera = rawPolera === "" ? 0 : (parseFloat(rawPolera.replace(/[^0-9.]/g, '')) || 0);
    const precioPolo = rawPolo === "" ? 0 : (parseFloat(rawPolo.replace(/[^0-9.]/g, '')) || 0);

    const imagenPolera = String(row[4] || "").trim();
    const imagenPolo = String(row[5] || "").trim();
    const imagenDiseno = String(row[6] || "").trim();
    const imagenPrincipal = imagenPolera || imagenPolo || imagenDiseno;

    productos.push({
      id: "prod-" + i + "-" + nombre.toLowerCase().replace(/[^a-z0-9]/g, '-'),
      serie: String(row[0] || "Colección Anime").trim(),
      nombre: nombre,
      precioPolera: precioPolera,
      precioPolo: precioPolo,
      precio: precioPolera || precioPolo || 0,
      imagenPolera: imagenPolera,
      imagenPolo: imagenPolo,
      imagenDiseno: imagenDiseno,
      imagen: imagenPrincipal,
      colores: String(row[7] || COLORES_BASE).split(',').map(s => s.trim()).filter(Boolean),
      tallas: String(row[8] || TALLAS_BASE).split(',').map(s => s.trim()).filter(Boolean),
      destacado: String(row[9] || "NO").toUpperCase() === "SI" ? "SI" : "NO",
      estado: String(row[10] || "Disponible").trim()
    });
  }

  return ContentService.createTextOutput(JSON.stringify(productos))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Crea un trigger automático para sincronizar cada 1 hora
 */
function crearTriggerAutomatico() {
  eliminarTriggers();
  ScriptApp.newTrigger('sincronizarCarpetaDrive')
    .timeBased()
    .everyHours(1)
    .create();
    
  SpreadsheetApp.getActiveSpreadsheet().toast(
    "La sincronización automática se ejecutará cada 1 hora.", 
    "⚡ BRODA Trigger Activado", 
    5
  );
}

/**
 * Elimina triggers automáticos anteriores
 */
function eliminarTriggers() {
  const triggers = ScriptApp.getProjectTriggers();
  for (let i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === 'sincronizarCarpetaDrive') {
      ScriptApp.deleteTrigger(triggers[i]);
    }
  }
}
