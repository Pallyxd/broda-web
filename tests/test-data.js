// Test script for verifying v2 fallback data integrity (Polera 95, Polo 85, Diseño, Tallas S-L + XL Consultar)
const fs = require('fs');
const path = require('path');

const dataFilePath = path.join(__dirname, '../js/data-fallback.js');
const fileContent = fs.readFileSync(dataFilePath, 'utf8');

const mockWindow = {};
const scriptFunc = new Function('window', fileContent);
scriptFunc(mockWindow);

const products = mockWindow.FALLBACK_PRODUCTS;

console.log(`Checking ${products.length} fallback v2 products...`);

if (!Array.isArray(products) || products.length === 0) {
  console.error("FAIL: FALLBACK_PRODUCTS is not a valid non-empty array");
  process.exit(1);
}

products.forEach((p, idx) => {
  if (!p.id || typeof p.id !== 'string') throw new Error(`Product [${idx}] missing id`);
  if (!p.serie || typeof p.serie !== 'string') throw new Error(`Product [${p.id}] missing serie`);
  if (!p.nombre || typeof p.nombre !== 'string') throw new Error(`Product [${p.id}] missing nombre`);
  if (p.precioPolera !== 95) throw new Error(`Product [${p.id}] expected precioPolera 95, got ${p.precioPolera}`);
  if (p.precioPolo !== 85) throw new Error(`Product [${p.id}] expected precioPolo 85, got ${p.precioPolo}`);
  if (!p.imagenPolera || !p.imagenPolo || !p.imagenDiseno) {
    throw new Error(`Product [${p.id}] missing one of imagenPolera / imagenPolo / imagenDiseno`);
  }
  if (!Array.isArray(p.colores) || p.colores.length === 0) throw new Error(`Product [${p.id}] invalid colores`);
  if (!Array.isArray(p.tallas) || !p.tallas.some(t => t.includes('XL'))) {
    throw new Error(`Product [${p.id}] missing XL (Consultar) in tallas`);
  }
});

console.log("PASS: All v2 fallback products (Polera S/.95, Polo S/.85, Diseño & XL Consultar) are valid!");
