// Test smart name extraction logic
function extraerDatosDeNombreSmarter(fileName, PRECIO_BASE_POLERA = 95, PRECIO_BASE_POLO = 85) {
  // 1. Quitar extensión de archivo (.png, .jpg, .pdf, etc.)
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
  // Palabras clave para diseño/matriz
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
    if (val >= 20 && val <= 500) { // Rango razonable para precios de ropa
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

  // Si quedó vacío por error, usar resto
  if (!nombreLimpio) {
    nombreLimpio = resto;
  }

  // Precios
  let precioPolera = PRECIO_BASE_POLERA;
  let precioPolo = PRECIO_BASE_POLO;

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
    serie,
    nombre: nombreLimpio,
    tipo,
    precioPolera,
    precioPolo,
    restoOriginal: resto
  };
}

// Probar los casos reales del usuario
const casos = [
  "Digimon - Gabumon Imagen 95.png",
  "Digimon - Gabumon 95.png",
  "Digimon - Guillmon 95.png",
  "Digimon - Guillmon Imagen 95.png",
  "Digimon - Gabumon - Polera - 95.png",
  "Digimon - Gabumon - Polo - 85.png",
  "Digimon - Gabumon - Diseno.png",
  "One Piece - Luffy Gear 5.png",
  "Naruto - Itachi Uchiha Hoodie S/120.jpg"
];

console.log("=== PRUEBAS DE PARSER ULTRA-TOLERANTE ===");
casos.forEach(c => {
  const res = extraerDatosDeNombreSmarter(c);
  console.log(`\nArchivo: "${c}"`);
  console.log(`  -> Serie:  [${res.serie}]`);
  console.log(`  -> Nombre: [${res.nombre}]`);
  console.log(`  -> Tipo:   [${res.tipo}]`);
  console.log(`  -> Precios: Polera S/.${res.precioPolera} | Polo S/.${res.precioPolo}`);
});
