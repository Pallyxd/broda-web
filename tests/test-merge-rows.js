// Test repairing and merging logic for Google Apps Script
function consolidarFilas(filas) {
  // filas es un array de objetos con columnas A a L
  // [Serie, Nombre, Precio_Polera, Precio_Polo, Imagen_Polera, Imagen_Polo, Imagen_Diseno, Colores, Tallas, Destacado, Estado, ID_Drive]
  
  const mapaConsolidado = {};

  filas.forEach((row, idx) => {
    let serie = String(row[0] || "Colección Anime").trim();
    let nombreOriginal = String(row[1] || "").trim();
    if (!nombreOriginal) return;

    // Detectar si el nombre original contenía indicios de ser imagen/diseño o polera/polo
    const esDiseno = /\b(diseno|diseño|imagen|img|matriz|bordado|arte|patch)\b/i.test(nombreOriginal);
    const esPolera = /\b(polera|poleras|hoodie)\b/i.test(nombreOriginal);
    const esPolo = /\b(polo|polos|camiseta|tshirt)\b/i.test(nombreOriginal);

    // Limpiar el nombre
    let nombreLimpio = nombreOriginal
      .replace(/\.[a-zA-Z0-9]+$/i, "") // quitar extensión .png
      .replace(/\b(diseno|diseño|imagen|img|matriz|bordado|arte|patch)\b/gi, "")
      .replace(/\b(polera|poleras|hoodie)\b/gi, "")
      .replace(/\b(polo|polos|camiseta|tshirt)\b/gi, "")
      .replace(/\b\d{2,3}\b/g, "") // quitar números como 95, 85
      .replace(/[-_]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    if (!nombreLimpio) nombreLimpio = nombreOriginal;

    const key = (serie + "___" + nombreLimpio).toLowerCase();

    if (!mapaConsolidado[key]) {
      // Primera vez que vemos este producto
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
        precioPolera: row[2] || 95,
        precioPolo: row[3] || 85,
        imagenPolera: imgPolera,
        imagenPolo: imgPolo,
        imagenDiseno: imgDiseno,
        colores: row[7] || "Negro, Celeste, Blanco",
        tallas: row[8] || "S, M, L, XL (Consultar)",
        destacado: row[9] || "NO",
        estado: row[10] || "Disponible",
        ids: String(row[11] || "").split(",").map(s => s.trim()).filter(Boolean)
      };
    } else {
      // Ya existe una fila para este personaje: FUSIONAR!
      const item = mapaConsolidado[key];

      const imgFila = row[4] || row[5] || row[6] || "";

      if (esDiseno) {
        if (!item.imagenDiseno && imgFila) item.imagenDiseno = imgFila;
      } else if (esPolera) {
        if (!item.imagenPolera && imgFila) item.imagenPolera = imgFila;
      } else if (esPolo) {
        if (!item.imagenPolo && imgFila) item.imagenPolo = imgFila;
      } else {
        // General
        if (!item.imagenPolera && imgFila) item.imagenPolera = imgFila;
        else if (!item.imagenPolo && imgFila) item.imagenPolo = imgFila;
        else if (!item.imagenDiseno && imgFila) item.imagenDiseno = imgFila;
      }

      // Si la fila entrante tiene polo o polera explícita
      if (row[5] && !item.imagenPolo && !esDiseno) item.imagenPolo = row[5];
      if (row[6] && !item.imagenDiseno) item.imagenDiseno = row[6];

      // Juntar IDs de Drive
      const incomingIds = String(row[11] || "").split(",").map(s => s.trim()).filter(Boolean);
      incomingIds.forEach(id => {
        if (!item.ids.includes(id)) item.ids.push(id);
      });
    }
  });

  return Object.values(mapaConsolidado);
}

// Simulamos los datos exactos del screenshot del usuario:
const datosScreenshot = [
  // Fila 1: Gabumon Imagen 95.png
  ["Digimon", "Gabumon Imagen 95.png", 95, 85, "https://lh3.../1HkwQ5m...", "https://lh3.../Polo1...", "", "Negro", "S, M, L", "NO", "Disponible", "id_gabumon_img"],
  // Fila 2: Gabumon 95.png
  ["Digimon", "Gabumon 95.png", 95, 85, "https://lh3.../1Gh5v9e...", "", "", "Negro", "S, M, L", "NO", "Disponible", "id_gabumon_polera"],
  // Fila 3: Guillmon 95.png
  ["Digimon", "Guillmon 95.png", 95, 85, "https://lh3.../1LHvGyr...", "", "", "Negro", "S, M, L", "NO", "Disponible", "id_guillmon_polera"],
  // Fila 4: Guillmon Imagen 95.png
  ["Digimon", "Guillmon Imagen 95.png", 95, 85, "https://lh3.../1vt9NeX...", "https://lh3.../Polo2...", "", "Negro", "S, M, L", "NO", "Disponible", "id_guillmon_img"],
];

const resultado = consolidarFilas(datosScreenshot);
console.log("=== RESULTADO DE CONSOLIDACIÓN ===");
console.log(JSON.stringify(resultado, null, 2));
