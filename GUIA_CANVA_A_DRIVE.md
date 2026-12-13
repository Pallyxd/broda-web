# ⚡ Flujo Automatizado v2.0: Canva ➔ Google Drive ➔ Google Sheets ➔ Web BRODA (Poleras, Polos y Diseño)

Con este flujo actualizado, **el script agrupa automáticamente la foto en Polera, la foto en Polo y la imagen de solo el Diseño Bordado dentro de una misma tarjeta interactiva en la web**.

---

## 1. 🎨 Cómo nombrar tus archivos en Canva / Google Drive

Dentro de tu carpeta **`BRODA_CATALOGO`** en Google Drive, el script reconoce estas variantes y las une en **una sola fila** si tienen la misma `Serie` y `Nombre`:

1. **Lámina en Polera:**  
   `Serie - Nombre - Polera - Precio.png`  
   *(Ej: `One Piece - Luffy Wanted - Polera - 95.png`)*
2. **Lámina en Polo:**  
   `Serie - Nombre - Polo - Precio.png`  
   *(Ej: `One Piece - Luffy Wanted - Polo - 85.png`)*
3. **Imagen de Solo el Diseño (Bordado):**  
   `Serie - Nombre - Diseno.png`  
   *(Ej: `One Piece - Luffy Wanted - Diseno.png`)*
4. **Atajo Rápido (Si solo subes 1 imagen general):**  
   - `One Piece - Luffy Wanted.png` ➔ Asigna automáticamente los precios base: **Polera S/. 95** y **Polo S/. 85**.
   - `One Piece - Luffy Wanted - 105 - 90.png` ➔ Asigna **S/. 105** a Polera y **S/. 90** a Polo.

---

## 2. 📊 Las 12 Columnas en Google Sheets (`Catalogo`)

| Col | Encabezado | Qué contiene |
|:---:|:---|:---|
| **A** | `Serie` | Franquicia de anime (*One Piece, Dragon Ball, Akira...*) |
| **B** | `Nombre` | Nombre del diseño (*Luffy Wanted*) |
| **C** | `Precio_Polera` | Precio en Polera (Base por defecto: **`95`**) |
| **D** | `Precio_Polo` | Precio en Polo (Base por defecto: **`85`**) |
| **E** | `Imagen_Polera` | Enlace Drive automático de la Polera |
| **F** | `Imagen_Polo` | Enlace Drive automático del Polo |
| **G** | `Imagen_Diseno` | Enlace Drive automático de **solo el diseño bordado** |
| **H** | `Colores` | `Negro, Celeste, Blanco` |
| **I** | `Tallas` | `S, M, L, XL (Consultar)` |
| **J** | `Destacado` | `SI` o `NO` |
| **K** | `Estado` | `Nuevo Drop`, `Disponible` o `Agotado` |
| **L** | `ID_Drive` | Control interno de IDs de Google Drive para no duplicar |

---

## 3. 🔄 Cómo actualizar tu Script en Google Sheets (Toma 30 segundos)

1. En tu hoja de Google Sheets ve a **Extensiones > Apps Script**.
2. Reemplaza el código anterior pegando todo el contenido actualizado de [`broda-web/google_apps_script_catalogo.js`](google_apps_script_catalogo.js) y dale a **Guardar (💾)**.
3. Recarga tu hoja de Google Sheets (`F5`) y en el menú superior haz clic en:  
   👉 **`⚡ BRODA` > `🔧 Actualizar Encabezados (Polos/Poleras/Diseño)`**  
   *(Si ya tenías filas del formato anterior, el script las migra automáticamente a las 12 columnas sin perder nada).*
4. Finalmente haz clic en:  
   👉 **`⚡ BRODA` > `🔄 Sincronizar ahora desde Google Drive`**
