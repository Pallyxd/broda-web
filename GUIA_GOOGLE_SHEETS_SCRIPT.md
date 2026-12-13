# 📊 Guía Maestra: Configuración de Google Sheets, Apps Script y API JSON

Esta guía explica paso a paso cómo crear tu hoja de cálculo, pegar el script de automatización, autorizar los permisos de Google, desplegar la API Web (JSON / CSV) y conectarla con tu sitio web BRODA.

---

## 📑 Índice
1. [Estructura Base de la Hoja de Google Sheets](#1-estructura-base-de-la-hoja)
2. [Instalación del Script en Google Apps Script](#2-instalación-del-script)
3. [Autorización de Permisos de Google (Primera vez)](#3-autorización-de-permisos)
4. [Despliegue como Aplicación Web JSON (Paso a Paso)](#4-despliegue-como-aplicación-web-json)
5. [Alternativa: Publicación como CSV Directo](#5-alternativa-publicación-como-csv-directo)
6. [Vinculación con tu Sitio Web en config.js](#6-vinculación-con-tu-sitio-web)

---

## 1. Estructura Base de la Hoja

1. Entra a [Google Sheets](https://sheets.google.com) y crea una hoja de cálculo nueva (en blanco).
2. Nómbrala arriba: **`BRODA - Catálogo Oficial`**.
3. Cambia el nombre de la pestaña inferior a: **`Catalogo`** (sin tilde).
4. En la **Fila 1**, escribe exactamente estos encabezados en cada columna:

| Columna | Nombre de Cabecera | Tipo de Dato | Ejemplo de Contenido | ¿Para qué sirve? |
|:---:|:---|:---|:---|:---|
| **A** | `Serie` | Texto | `One Piece` | Pestaña / filtro de anime en la tienda |
| **B** | `Nombre` | Texto | `Luffy Wanted Gear 5` | Título principal del diseño |
| **C** | `Precio_Polera` | Número | `95` | Precio en Soles de la Polera Oversize (base: `95`) |
| **D** | `Precio_Polo` | Número | `85` | Precio en Soles del Polo Oversize (base: `85`) |
| **E** | `Imagen_Polera` | URL | `https://lh3.googleusercontent.com/d/...` | Foto de la Polera Oversize |
| **F** | `Imagen_Polo` | URL | `https://lh3.googleusercontent.com/d/...` | Foto del Polo Oversize |
| **G** | `Imagen_Diseno` | URL | `https://lh3.googleusercontent.com/d/...` | Foto acercamiento de **Solo Diseño** (matriz de bordado) |
| **H** | `Colores` | Texto separado por comas | `Negro, Celeste, Blanco` | Genera los círculos de colores interactivos |
| **I** | `Tallas` | Texto separado por comas | `S, M, L, XL (Consultar)` | `S, M, L` stock directo; `XL (Consultar)` consulta por WhatsApp |
| **J** | `Destacado` | Texto (`SI` o `NO`) | `SI` | Si pones `SI`, sale en el carrusel principal |
| **K** | `Estado` | Texto | `Nuevo Drop` / `Disponible` / `Agotado` | Muestra la etiqueta azul o deshabilita la compra |
| **L** | `ID_Drive` | Texto técnico | *(El script lo llena solo)* | Guarda los IDs de Polera, Polo y Diseño para no duplicar |

> 💡 **Nota (Migración automática):** Si ya tenías la versión anterior de 9 columnas, solo pega el nuevo código de `google_apps_script_catalogo.js` y haz clic en el menú **`⚡ BRODA > 🔧 Actualizar Encabezados (Polos/Poleras/Diseño)`** (o simplemente dale a **Sincronizar desde Google Drive** y el script migrará tu hoja a las 12 columnas automáticamente).

---

## 2. Instalación del Script

1. En tu hoja de Google Sheets, ve al menú superior:  
   👉 **Extensiones** > **Apps Script**
2. Se abrirá una nueva pestaña con un editor de código.
3. Si hay algún código previo (como `function myFunction() {}`), **bórralo todo**.
4. Abre el archivo [`google_apps_script_catalogo.js`](google_apps_script_catalogo.js) que está en tu carpeta de proyecto, copia **todo su contenido** y pégalo en el editor de Apps Script.
5. Haz clic en el icono del disquete (**Guardar**) o presiona `Ctrl + S`.
6. En la parte superior, puedes renombrar el proyecto de "Sin título" a **`BRODA Sync Engine`**.

---

## 3. Autorización de Permisos (Solo la primera vez)

Como el script interactúa con tu Google Drive y tu hoja de cálculo, Google te pedirá autorizarlo una sola vez:

1. En el editor de Apps Script, en la barra superior donde dice *Ejecutar*, selecciona la función **`onOpen`** o **`sincronizarCarpetaDrive`** y haz clic en **Ejecutar**.
2. Aparecerá una ventana emergente que dice: *"Se necesita autorización"*. Haz clic en **Revisar permisos**.
3. Elige tu cuenta de Google.
4. Te saldrá una advertencia de seguridad habitual de Google que dice: *"Google no ha verificado esta app"*.  
   *(Esto es 100% normal porque es un script privado creado por ti mismo).*
5. Haz clic en el enlace pequeño abajo que dice **Configuración avanzada** (o *Advanced*).
6. Luego haz clic en **Ir a BRODA Sync Engine (no seguro)**.
7. En la siguiente pantalla, presiona el botón azul **Permitir**.

¡Listo! Vuelve a tu hoja de cálculo y **recárgala (`F5`)**. Verás que en la barra superior ahora aparece el menú oficial:  
👉 **`⚡ BRODA`**

---

## 4. Despliegue como Aplicación Web JSON (Paso a Paso)

El script incluye una función `doGet(e)` que convierte tu Google Sheet en una **API JSON pública con soporte CORS**, perfecta para que tu sitio web lea los datos en tiempo real:

1. En la pestaña de Apps Script, haz clic arriba a la derecha en el botón azul:  
   👉 **Implementar** (o *Deploy*) > **Nueva implementación**.
2. En la ventana emergente, haz clic en el icono de engranaje ⚙️ (al lado de *Seleccionar tipo*) y elige **Aplicación web**.
3. Llena estos 3 campos exactamente así:
   - **Descripción:** `API Catalogo BRODA v1`
   - **Ejecutar como:** `Yo (tu-correo@gmail.com)`
   - **Quién tiene acceso:** **`Cualquier usuario`** *(¡Muy importante! Debe ser "Anyone" para que tu web pueda leer el catálogo sin pedir contraseñas a tus clientes).*
4. Haz clic en el botón azul **Implementar**.
5. Google te mostrará una pantalla con la **URL de la aplicación web**. Será una dirección que termina en `/exec`, similar a:
   ```
   https://script.google.com/macros/s/AKfycbx.../exec
   ```
6. **Copia esa URL**. ¡Esa es tu API en vivo!

---

## 5. Alternativa: Publicación como CSV Directo

Si no deseas usar la Web App, Google Sheets ofrece una forma aún más simple:

1. En tu hoja de cálculo, ve al menú: **Archivo** > **Compartir** > **Publicar en la web**.
2. En la pestaña *Vínculo*, selecciona **Catalogo** (en vez de *Todo el documento*).
3. En el desplegable que dice *Página web*, cámbialo a:  
   👉 **Valores separados por comas (.csv)**.
4. Haz clic en **Publicar** y copia el enlace largo que te da Google.

---

## 6. Vinculación con tu Sitio Web

Tu sitio web ya está programado con un detector inteligente (`sheets.js`) que **entiende automáticamente tanto la URL JSON de Apps Script como la URL CSV**:

1. Abre el archivo `broda-web/js/config.js` en tu editor o bloc de notas.
2. Pega la URL que obtuviste (la de Apps Script `/exec` o la del CSV) en la variable `sheetCsvUrl`:

```javascript
window.BRODA_CONFIG = {
  brandName: "BRODA",
  brandTagline: "EXCLUSIVE CLOTHES ANIME",
  currency: "S/.",
  whatsappPhone: "51983532252",
  socials: {
    instagram: "https://www.instagram.com/broda.clothes/",
    tiktok: "https://www.tiktok.com/@broda.clothes/"
  },
  
  // 👉 PEGA TU ENLACE AQUÍ:
  sheetCsvUrl: "https://script.google.com/macros/s/AKfycb.../exec"
};
```

3. Guarda el archivo (`Ctrl + S`).

---

## 7. 🚀 ¿Cómo comprobar que todo está funcionando?

1. Haz doble clic en [`Iniciar_Web_BRODA.bat`](../Iniciar_Web_BRODA.bat) o entra a [http://localhost:5500](http://localhost:5500).
2. Abre la consola de tu navegador (`F12` > pestaña *Console*).
3. Verás el mensaje:
   ```
   [BRODA] Sincronizando catálogo con Google Sheets...
   ```
4. Si agregas un producto en Google Sheets o guardas un nuevo diseño desde Canva en tu carpeta `BRODA_CATALOGO` de Google Drive y ejecutas **`⚡ BRODA > 🔄 Sincronizar ahora`**, al recargar tu web aparecerá la nueva prenda de inmediato con su talla, precio y enlace a tu WhatsApp.
