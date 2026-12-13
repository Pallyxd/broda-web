# ⚡ BRODA — Guía Rápida de Uso y Despliegue

¡Felicitaciones! Tu sitio web oficial para **BRODA (Exclusive Clothes Anime)** ya está completamente construido, probado y listo para funcionar.

---

## 1. 🚀 Probar el sitio en tu computadora ahora mismo
Simplemente haz doble clic en el archivo:
👉 `Iniciar_Web_BRODA.bat` (en la carpeta principal)  
o abre directamente `broda-web/index.html` en Google Chrome, Edge o tu navegador preferido.

---

## 2. 📱 Configurar tu número de WhatsApp
Para que todos los pedidos y cotizaciones lleguen a tu teléfono personal o de negocio:

1. Abre el archivo `broda-web/js/config.js` con el bloc de notas o cualquier editor.
2. Ubica la línea:
   ```javascript
   whatsappPhone: "51999999999",
   ```
3. Reemplázala por tu número con el código de país (51 para Perú) sin el signo `+` ni espacios:
   ```javascript
   whatsappPhone: "51987654321", // Ejemplo
   ```
4. Guarda el archivo (`Ctrl + S`). ¡Listo!

---

## 3. 📊 Conectar tu Catálogo con Google Sheets (Sincronización Automática)

Puedes gestionar todos tus productos desde una hoja de cálculo en tu celular o PC. Cuando termines un diseño en Canva, solo anotas los datos en tu Google Sheets y tu web se actualizará automáticamente:

### Paso 3.1: Crear la Hoja de Cálculo
Crea una hoja nueva en [Google Sheets](https://sheets.google.com) con estas columnas exactas en la primera fila:

| Serie | Nombre | Precio | Imagen | Colores | Tallas | Destacado | Estado |
|---|---|---|---|---|---|---|---|
| One Piece | Luffy Wanted Gear 5 | 120 | https://... | Negro, Celeste, Blanco | S, M, L, XL | SI | Nuevo Drop |
| Dragon Ball | Goku Super Saiyan | 130 | https://... | Blanco, Negro | S, M, L, XL | SI | Disponible |
| Akira | Kaneda Cyberpunk | 125 | https://... | Celeste, Negro | S, M, L, XL | NO | Disponible |

> **Tip para las fotos de Canva:**  
> Puedes subir tus imágenes descargadas de Canva a un hosting gratuito de imágenes como [ImgBB.com](https://imgbb.com) o [Cloudinary](https://cloudinary.com) y pegar el enlace directo que termina en `.png` o `.jpg`. También puedes usar Google Drive (asegurándote de que el archivo esté en "Cualquier persona con el enlace puede ver").

### Paso 3.2: Publicar la Hoja en formato CSV
1. En tu Google Sheet ve al menú: **Archivo** > **Compartir** > **Publicar en la web**.
2. En la pestaña *Vínculo*, selecciona **Toda la página** (o el nombre de la hoja) y en lugar de *Página web*, elige **Valores separados por comas (.csv)**.
3. Haz clic en **Publicar** y copia el enlace largo que te entrega Google.

### Paso 3.3: Vincular a tu web
1. Abre `broda-web/js/config.js`.
2. Pega tu enlace en la variable `sheetCsvUrl`:
   ```javascript
   sheetCsvUrl: "https://docs.google.com/spreadsheets/d/e/2PACX-.../pub?output=csv"
   ```
3. Guarda el archivo. ¡A partir de ese momento, tu web lee tu hoja en vivo!

---

## 4. 🌐 Publicar tu Sitio Web 100% Gratis en Vercel

Tu proyecto incluye el archivo `vercel.json` preconfigurado con las mejores prácticas de rendimiento.

### Método A: Mediante Vercel Web (El más fácil y rápido)
1. Ve a [vercel.com](https://vercel.com) y crea tu cuenta gratuita (puedes registrarte con Google o GitHub).
2. Si tienes tu código en un repositorio de GitHub, haz clic en **Add New...** > **Project**, selecciona tu repositorio y haz clic en **Deploy**.
3. En menos de 30 segundos, Vercel te dará un enlace tipo:  
   `https://broda-exclusive.vercel.app` con certificado SSL gratuito (candado de seguridad).

### Método B: Desde la Terminal con Vercel CLI
Si prefieres subirlo directamente desde tu consola en la carpeta `broda-web`:
```powershell
npx vercel
```
Sigue las 3 preguntas automáticas en pantalla y tu sitio quedará online al instante.

### Método C: Conectar tu propio dominio
Si en el futuro compras un dominio como `broda.com` o `broda.pe`:
1. En el panel de Vercel entra a tu proyecto > **Settings** > **Domains**.
2. Escribe tu dominio y Vercel te indicará los DNS para conectarlo de forma 100% gratuita.

---

*Desarrollado para BRODA — Exclusive Clothes Anime*
