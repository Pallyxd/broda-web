#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
=============================================================================
BRODA · AUTO-RENOMBRADOR INTELIGENTE CON GEMINI AI (VISIÓN COMPUTACIONAL)
=============================================================================
Analiza tus imágenes descargadas de Canva con el modelo Gemini 2.5 Flash de Google,
reconoce el anime, el personaje y si es Polera, Polo o Solo Diseño, y le pone
el nombre oficial listo para sincronizar con Google Drive y Google Sheets.

Uso:
  python auto_renombrar_con_ia.py
  python auto_renombrar_con_ia.py "D:/Mis_Descargas_Canva"
=============================================================================
"""

import os
import sys
import json
import base64
import urllib.request
import urllib.error

# Precios base BRODA
PRECIO_POLERA = 95
PRECIO_POLO = 85

def obtener_api_key():
    # 1. Variable de entorno
    key = os.environ.get("GEMINI_API_KEY", "").strip()
    if key:
        return key

    # 2. Archivo local .env
    env_file = os.path.join(os.path.dirname(__file__), ".env")
    if os.path.exists(env_file):
        with open(env_file, "r", encoding="utf-8") as f:
            for line in f:
                if line.startswith("GEMINI_API_KEY="):
                    return line.split("=", 1)[1].strip().strip('"').strip("'")

    # 3. Solicitar al usuario
    print("\n" + "="*65)
    print("🔑 Ingresa tu Google Gemini API Key (es gratuita en aistudio.google.com):")
    print("="*65)
    key = input("API Key: ").strip()
    return key

def analizar_imagen_con_gemini(ruta_imagen, api_key):
    """Envía la imagen a Gemini 2.5 Flash para detectar anime, personaje y tipo de prenda."""
    with open(ruta_imagen, "rb") as f:
        img_bytes = f.read()

    mime_type = "image/png"
    if ruta_imagen.lower().endswith((".jpg", ".jpeg")):
        mime_type = "image/jpeg"
    elif ruta_imagen.lower().endswith(".webp"):
        mime_type = "image/webp"

    img_b64 = base64.b64encode(img_bytes).decode("utf-8")

    prompt = (
        "Eres un clasificador para la marca de ropa anime 'BRODA' (streetwear con bordados de alta densidad).\n"
        "Analiza esta imagen y responde ÚNICAMENTE un objeto JSON válido con estas 3 claves:\n"
        "{\n"
        '  "serie": "Nombre del anime o franquicia (ej: Digimon, One Piece, Dragon Ball, Naruto, Jujutsu Kaisen, etc.)",\n'
        '  "personaje": "Nombre del personaje o diseño principal (ej: Gabumon, Guillmon, Luffy Gear 5, Zoro, etc.)",\n'
        '  "tipo": "polera" | "polo" | "diseno"\n'
        "}\n\n"
        "Criterios para 'tipo':\n"
        "- 'polera': si muestra una prenda tipo polera / hoodie / buzo con capucha o manga larga.\n"
        "- 'polo': si muestra un polo / camiseta / t-shirt de manga corta.\n"
        "- 'diseno': si muestra solo el arte, la ilustración plana, o el acercamiento detallado al bordado sin la prenda completa.\n"
        "IMPORTANTE: No agregues explicaciones ni markdown, solo el JSON puro."
    )

    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={api_key}"

    payload = {
        "contents": [{
            "parts": [
                {"text": prompt},
                {
                    "inline_data": {
                        "mime_type": mime_type,
                        "data": img_b64
                    }
                }
            ]
        }],
        "generationConfig": {
            "temperature": 0.1,
            "responseMimeType": "application/json"
        }
    }

    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"}
    )

    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            texto_resp = data["candidates"][0]["content"]["parts"][0]["text"].strip()
            # Limpiar posibles bloques ```json ```
            texto_resp = texto_resp.replace("```json", "").replace("```", "").strip()
            return json.loads(texto_resp)
    except urllib.error.HTTPError as e:
        error_body = e.read().decode("utf-8")
        print(f"❌ Error API Gemini ({e.code}): {error_body}")
        return None
    except Exception as e:
        print(f"❌ Error al procesar imagen: {e}")
        return None

def generar_nombre_oficial(info, extension=".png"):
    serie = info.get("serie", "Colección Anime").strip().title()
    personaje = info.get("personaje", "Diseño").strip().title()
    tipo = info.get("tipo", "general").strip().lower()

    if tipo == "polera":
        return f"{serie} - {personaje} - Polera - {PRECIO_POLERA}{extension}"
    elif tipo == "polo":
        return f"{serie} - {personaje} - Polo - {PRECIO_POLO}{extension}"
    elif tipo == "diseno":
        return f"{serie} - {personaje} - Diseno{extension}"
    else:
        return f"{serie} - {personaje}{extension}"

def main():
    print("\n" + "="*65)
    print("🤖 BRODA · AUTO-RENOMBRADOR INTELIGENTE CON IA")
    print("="*65)

    # Determinar carpeta de imágenes
    if len(sys.argv) > 1 and os.path.isdir(sys.argv[1]):
        carpeta = os.path.abspath(sys.argv[1])
    else:
        # Preguntar o usar carpeta por defecto
        carpeta_default = os.path.join(os.path.dirname(__file__), "imagenes_canva")
        os.makedirs(carpeta_default, exist_ok=True)
        print(f"📂 Carpeta de trabajo por defecto: {carpeta_default}")
        entrada = input("Presiona ENTER para usarla, o escribe la ruta de tu carpeta: ").strip()
        carpeta = entrada if (entrada and os.path.isdir(entrada)) else carpeta_default

    api_key = obtener_api_key()
    if not api_key:
        print("❌ No se ingresó API Key. Operación cancelada.")
        return

    archivos = [f for f in os.listdir(carpeta) if f.lower().endswith((".png", ".jpg", ".jpeg", ".webp"))]
    if not archivos:
        print(f"\n⚠️ No se encontraron imágenes en: {carpeta}")
        print("Copia tus imágenes de Canva allí y vuelve a ejecutar el script.")
        return

    print(f"\n🔍 Analizando {len(archivos)} imagen(es) con Gemini Vision...")
    print("-" * 65)

    renombrados = 0
    for nombre_antiguo in archivos:
        ruta_completa = os.path.join(carpeta, nombre_antiguo)
        _, ext = os.path.splitext(nombre_antiguo)

        print(f"\n🖼️ Procesando: {nombre_antiguo}")
        info = analizar_imagen_con_gemini(ruta_completa, api_key)

        if not info:
            print("  ⚠️ No se pudo analizar esta imagen.")
            continue

        serie = info.get("serie", "Anime")
        personaje = info.get("personaje", "Diseño")
        tipo = info.get("tipo", "general")

        nombre_nuevo = generar_nombre_oficial(info, ext)
        print(f"  ✨ Detectado: {serie} · {personaje} [{tipo.upper()}]")
        print(f"  👉 Nombre nuevo: {nombre_nuevo}")

        if nombre_antiguo == nombre_nuevo:
            print("  ✓ Ya tenía el nombre correcto.")
            continue

        ruta_nueva = os.path.join(carpeta, nombre_nuevo)
        try:
            os.rename(ruta_completa, ruta_nueva)
            print("  ✅ Renombrado con éxito.")
            renombrados += 1
        except Exception as e:
            print(f"  ❌ Error al renombrar: {e}")

    print("\n" + "="*65)
    print(f"🎉 Proceso finalizado. {renombrados} archivo(s) renombrados exitosamente.")
    print("Ya puedes arrastrar estos archivos directamente a tu carpeta de Google Drive!")
    print("="*65)

if __name__ == "__main__":
    main()
