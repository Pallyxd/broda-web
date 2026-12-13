// Test script for WhatsApp URL Builder
const assert = require('assert');

function buildWhatsAppUrl(phone, messageText) {
  const cleanPhone = phone.replace(/[^0-9]/g, '');
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(messageText)}`;
}

function formatOrderMessage(product, size, color, currency) {
  return `¡Hola BRODA! Deseo pedir el Hoodie *${product.nombre}* en Talla *${size}* y Color *${color}* (Precio: ${currency} ${product.precio}). ¿Tienen disponibilidad?`;
}

console.log("Running WhatsApp URL builder test...");

const product = {
  nombre: "Luffy Wanted Gear 5",
  precio: 120
};
const size = "L";
const color = "Celeste";
const phone = "+51 987 654 321";
const currency = "S/.";

const message = formatOrderMessage(product, size, color, currency);
const url = buildWhatsAppUrl(phone, message);

console.log("Generated URL:", url);

assert(url.startsWith("https://wa.me/51987654321?text="), "URL prefix and cleaned phone number must be correct");
assert(url.includes(encodeURIComponent("*Luffy Wanted Gear 5*")), "Must contain URL-encoded bold product name");
assert(url.includes(encodeURIComponent("*L*")), "Must contain URL-encoded bold size");
assert(url.includes(encodeURIComponent("*Celeste*")), "Must contain URL-encoded bold color");
assert(url.includes(encodeURIComponent("S/. 120")), "Must contain price and currency");

console.log("PASS: WhatsApp URL builder generates correct format!");
