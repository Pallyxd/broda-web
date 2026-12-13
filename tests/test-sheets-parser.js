// Test script for Google Sheets CSV parser
const assert = require('assert');

// CSV Parser logic to test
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

  const headers = lines[0].map(h => h.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim());
  const products = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i];
    const rowObj = {};
    headers.forEach((h, idx) => {
      rowObj[h] = values[idx] || '';
    });

    const serie = rowObj['serie'] || 'Colección General';
    const nombre = rowObj['nombre'] || rowObj['producto'] || '';
    if (!nombre) continue;

    let rawPrice = (rowObj['precio'] || '0').trim();
    // Strip common currency prefixes like S/., S/, $, PEN
    rawPrice = rawPrice.replace(/^(S\/\.?|\$|PEN)\s*/i, '');
    // If comma is decimal separator (e.g. 120,50), replace with dot; strip non-digits except dot
    rawPrice = rawPrice.replace(/[^0-9.,]/g, '').replace(',', '.');
    const precio = parseFloat(rawPrice) || 0;
    const imagen = rowObj['imagen'] || rowObj['foto'] || '';
    const rawColores = rowObj['colores'] || 'Negro, Blanco';
    const colores = rawColores.split(',').map(c => c.trim()).filter(Boolean);
    const rawTallas = rowObj['tallas'] || 'S, M, L, XL';
    const tallas = rawTallas.split(',').map(t => t.trim().toUpperCase()).filter(Boolean);
    const destacado = (rowObj['destacado'] || 'NO').toUpperCase() === 'SI' ? 'SI' : 'NO';
    const estado = rowObj['estado'] || 'Disponible';

    products.push({
      id: 'prod-' + i + '-' + nombre.toLowerCase().replace(/[^a-z0-9]/g, '-'),
      serie,
      nombre,
      precio,
      imagen,
      colores,
      tallas,
      destacado,
      estado
    });
  }

  return products;
}

// Test sample CSV with quotes and commas
const sampleCSV = `Serie,Nombre,Precio,Imagen,Colores,Tallas,Destacado,Estado
One Piece,Luffy Wanted,"S/. 120",https://example.com/luffy.png,"Negro, Celeste, Blanco","S, M, L, XL",SI,Nuevo Drop
Dragon Ball,"Goku SSJ3, Rage",135,https://example.com/goku.png,"Blanco, Negro","M, L, XL",NO,Disponible`;

console.log("Running CSV parser test...");
const parsed = parseCSV(sampleCSV);

assert.strictEqual(parsed.length, 2, "Should parse 2 products");
assert.strictEqual(parsed[0].serie, "One Piece");
assert.strictEqual(parsed[0].nombre, "Luffy Wanted");
assert.strictEqual(parsed[0].precio, 120);
assert.strictEqual(parsed[0].destacado, "SI");
assert.strictEqual(parsed[0].colores.length, 3);
assert.deepStrictEqual(parsed[0].colores, ["Negro", "Celeste", "Blanco"]);

assert.strictEqual(parsed[1].nombre, "Goku SSJ3, Rage");
assert.strictEqual(parsed[1].precio, 135);
assert.strictEqual(parsed[1].destacado, "NO");

console.log("PASS: CSV parser handles quotes, prices, and fields correctly!");
