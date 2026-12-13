# ⚡ CONTEXTO DEL PROYECTO — BRODA (Exclusive Clothes Anime)

> **Propósito de este archivo:** Servir como memoria técnica completa para abrir `broda-web/` como un **proyecto independiente** en nuevas conversaciones de IA y continuar iterando en fase de producción sin perder ninguna decisión, regla de negocio ni detalle de arquitectura.

---

## 1. Identidad de Marca y Contacto
- **Marca:** BRODA — *Exclusive Clothes Anime*
- **Propuesta:** Streetwear oversize (poleras hoodie y polos) con bordados de alta densidad inspirados en anime. Envíos a todo el Perú.
- **Brand Kit (tokens en `css/styles.css`):**
  - Azul Petro (primario): `#0C0ED6` (`--color-petro`)
  - Bone (fondo suave): `#F7F5EE` (`--color-bone`)
  - Night (oscuro): `#070830` (`--color-night`)
  - Tipografías: `Montserrat` (display), `Inter` (UI/cuerpo), `Space Mono` (etiquetas técnicas / precios / CTAs).
- **Contacto y Redes (configurados en `js/config.js`):**
  - **WhatsApp:** `51983532252`
  - **Instagram:** `https://www.instagram.com/broda.clothes/`
  - **TikTok:** `https://www.tiktok.com/@broda.clothes/`

---

## 2. Arquitectura General del Sistema

La web es **100% estática** (HTML + CSS + JS puro, sin frameworks ni paso de build) y opera con costo **S/. 0** mediante el siguiente flujo:

```
Canva (PNG)
  └──► Google Drive (carpeta BRODA_CATALOGO)
         └──► Google Apps Script v2 (google_apps_script_catalogo.js)
                ├──► Google Sheets (hoja "Catalogo" de 12 columnas)
                └──► Web App API JSON (/exec)
                       └──► Web Estática BRODA (Cloudflare Pages)
                              └──► Pedidos directos por WhatsApp
```

### Conexión en Vivo Actual (`js/config.js`)
- `sheetCsvUrl` apunta actualmente a la Web App `/exec` de Apps Script.
- `js/sheets.js` utiliza estrategia **Network-First** con cache-buster (`?t=Date.now()` y `cache: 'no-store'`): cualquier cambio de precio, título o disponibilidad en Google Sheets se refleja **al instante** al recargar la web (`F5`), manteniendo `localStorage` y `js/data-fallback.js` solo como respaldo ante caídas de red.

---

## 3. Reglas de Negocio Implementadas

1. **Catálogo Unificado por Diseño (Opción 1 — Esquema de 12 columnas en Google Sheets):**
   - Columnas: `Serie`, `Nombre`, `Precio_Polera`, `Precio_Polo`, `Imagen_Polera`, `Imagen_Polo`, `Imagen_Diseno`, `Colores`, `Tallas`, `Destacado`, `Estado`, `ID_Drive`.
   - Un mismo diseño agrupa su **Polera**, su **Polo** y la foto de **Solo Diseño (matriz de bordado)** en una sola fila y una sola tarjeta web.
2. **Precios Base y Actualización Diaria:**
   - Base por defecto para nuevos archivos sin precio explícito: **Polera = `S/. 95`**, **Polo = `S/. 85`**.
   - Para actualizar precios de productos ya publicados, **solo se edita la celda** `Precio_Polera` o `Precio_Polo` en Google Sheets (no hace falta renombrar archivos en Drive; `sincronizarCarpetaDrive` omite archivos ya registrados en `ID_Drive`).
3. **Prendas No Disponibles:**
   - Si una prenda (Polera o Polo) **no tiene imagen** o su precio está vacío/`0`, ni Apps Script ni `sheets.js` rellenan con la foto de la otra prenda.
   - La tarjeta selecciona automáticamente la prenda que sí existe; si el cliente selecciona la presentación sin foto/precio, se muestra el recuadro punteado **`NO DISPONIBLE`**, el precio indica `No disponible` y el botón de WhatsApp se deshabilita.
4. **Tallas (`S`, `M`, `L` y `XL · Consultar`):**
   - `S`, `M`, `L` son tallas de stock estándar (`PEDIR POR WHATSAPP`).
   - `XL (Consultar)` se muestra como `XL · Consultar`; al seleccionarla, el botón cambia a `CONSULTAR TALLA XL` y arma un mensaje específico preguntando disponibilidad de talla XL para Polera o Polo Oversize.
   - La sección `#tallas` incluye pestañas interactivas con medidas separadas para **Polera Oversize** y **Polo Oversize**.
5. **Hero Infinite Horizontal Marquee (CSS Puro):**
   - Ubicado en `#heroMarquee` (`index.html`), con duplicación de `.marquee-group` y `@keyframes broda-marquee-scroll` (`translate3d(0,0,0)` → `translate3d(-50%,0,0)`).
   - Imágenes individuales gestionadas desde la carpeta `assets/images/marquee/`:
     - `hoodie-1-gabumon.png`
     - `hoodie-2-akira.png`
     - `hoodie-3-goku.png`
     - `hoodie-4-rengoku.png`
     - `hoodie-5-kimetsu.png`
   - Opciones configurables en `css/styles.css` (`.hero-marquee`) y `js/config.js` (`heroMarquee`): velocidad (`durationSeconds`), dirección (`rtl`/`ltr`), pausa al hover (`pauseOnHover`), espaciado (`gap`) y máscara lateral (`edgeFade`).

---

## 4. Estructura de Archivos de `broda-web/`

```
broda-web/
├── index.html                      # Landing principal (Hero Marquee, Catálogo, Custom, Tallas, FAQ, Modal Zoom)
├── css/styles.css                  # Sistema de diseño Brand Kit + Marquee CSS + tarjetas + estados No Disponible
├── js/
│   ├── config.js                   # Configuración central (WhatsApp, redes, textos, Marquee, URL Google Sheets)
│   ├── sheets.js                   # Conector Network-First para JSON de Apps Script / CSV de Google Sheets
│   ├── data-fallback.js            # 6 productos demo de respaldo (si falla la red o sheetCsvUrl está vacío)
│   └── app.js                      # Lógica de UI: filtros por serie, tarjetas Polera/Polo/Diseño, Modal y WhatsApp
├── assets/
│   ├── images/
│   │   ├── hero-showcase.png       # Imagen OG / portada social
│   │   └── marquee/                # 5 PNG transparentes del Infinite Horizontal Marquee
│   └── products/                   # Imágenes de respaldo para data-fallback.js
├── google_apps_script_catalogo.js  # Código fuente v2 del script de Google Sheets / Drive (sincronizar, reparar, doGet)
├── generador-nombres.html          # Herramienta web rápida para copiar nombres estándar de archivos Canva/Drive
├── auto_renombrar_con_ia.py        # Script opcional con Gemini 2.5 Flash Vision para renombrar imágenes por lote
├── Renombrar_Con_IA.bat            # Lanzador Windows del auto-renombrador IA
├── server.js / Iniciar_Local.bat   # Servidor HTTP local de desarrollo en http://localhost:5500
├── tests/                          # Pruebas automatizadas en Node.js
├── _headers                        # Cabeceras de seguridad y caché para Cloudflare Pages
├── .gitignore                      # Excluye carpetas locales pesadas (imagenes_canva/, imagenes_listas_para_drive/) y .env
├── GUIA_CANVA_A_DRIVE.md           # Guía de exportación y nomenclatura Canva → Drive
├── GUIA_GOOGLE_SHEETS_SCRIPT.md    # Guía de configuración de Google Sheets, Apps Script y despliegue JSON
└── GUIA_USUARIO.md                 # Manual operativo general
```

---

## 5. Desarrollo Local y Pruebas

- **Levantar servidor local:**
  ```bash
  node server.js
  # Disponible en http://localhost:5500
  ```
- **Ejecutar todas las pruebas:**
  ```bash
  node tests/test-data.js
  node tests/test-sheets-parser.js
  node tests/test-whatsapp-builder.js
  node tests/test-e2e.js
  ```

---

## 6. Despliegue Gratuito en GitHub + Cloudflare Pages

### Paso A: Subir `broda-web/` a GitHub
Ejecutar dentro de `broda-web/`:
```bash
git init
git branch -M main
git add .
git commit -m "Lanzamiento inicial web BRODA v2"
git remote add origin https://github.com/TU_USUARIO/broda-web.git
git push -u origin main
```
*(Las carpetas `imagenes_canva/` e `imagenes_listas_para_drive/` ya están excluidas en `.gitignore` para no subir archivos pesados).*

### Paso B: Conectar con Cloudflare Pages
1. Ir a **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
2. Seleccionar el repositorio `broda-web`.
3. Configuración de compilación:
   - **Production branch:** `main`
   - **Framework preset:** `None`
   - **Build command:** *(dejar vacío)*
   - **Build output directory:** `/` *(raíz del repositorio)*
4. Clic en **Save and Deploy**. En ~15 segundos la web quedará publicada en `https://broda-web.pages.dev` (y luego se puede conectar un dominio propio gratis con HTTPS automático).

---

## 7. Ideas Sugeridas para Futuras Mejoras (Fase 2)
- Conectar el Hero Marquee automáticamente con los productos marcados como `Destacado = SI` en Google Sheets (opcional).
- Agregar buscador de texto rápido por personaje/anime encima de los filtros de serie.
- Optimizar carga con skeleton loaders mientras responde Google Apps Script.
- Añadir carrito simple (multi-prenda) para enviar varios diseños en un solo mensaje de WhatsApp.
- Agregar favicon personalizado de BRODA y meta etiquetas SEO/Open Graph con el dominio definitivo.
