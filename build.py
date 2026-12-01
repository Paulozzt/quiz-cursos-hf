"""Arma el quiz en dos archivos:
- dist/index.html            página completa (para abrir, probar o subir como página suelta)
- dist/bloque-elementor.html solo el bloque (pegar en un widget HTML de Elementor, plantilla Canvas)
Fuente: quiz.js + estilos.css + catalogo.json (links, imágenes y títulos reales de cursoshighfitness.com).
Uso: python build.py
"""
import json
from pathlib import Path

AQUI = Path(__file__).parent
catalogo = json.loads((AQUI / "catalogo.json").read_text(encoding="utf-8"))
js = (AQUI / "quiz.js").read_text(encoding="utf-8")
css = (AQUI / "estilos.css").read_text(encoding="utf-8")

bloque = f"""<!-- Quiz HF · ¿Qué curso te conviene? (MVP) -->
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Anton&family=Roboto:wght@400;500;700;900&display=swap" rel="stylesheet">
<script src="https://cdn.tailwindcss.com"></script>
<script>tailwind.config = {{ important: '#hf-quiz', corePlugins: {{ preflight: false }}, theme: {{ extend: {{ colors: {{ hf: '#1592d3' }} }} }} }};</script>
<style>{css}</style>
<div id="hf-quiz"></div>
<script src="https://unpkg.com/react@18.3.1/umd/react.production.min.js" crossorigin></script>
<script src="https://unpkg.com/react-dom@18.3.1/umd/react-dom.production.min.js" crossorigin></script>
<script src="https://unpkg.com/htm@3.1.1/dist/htm.umd.js" crossorigin></script>
<script>window.HF_CATALOGO = {json.dumps(catalogo, ensure_ascii=False)};</script>
<script>{js}</script>
"""

pagina = f"""<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>¿Qué curso te conviene para el 2027? · High Fitness</title>
<meta name="robots" content="noindex, nofollow">
<meta name="description" content="Respondé 5 preguntas y te recomendamos 2 cursos online según lo que querés lograr y el tiempo que tenés.">
<style>html,body{{margin:0;background:#0b0d10}}</style>
</head><body>
{bloque}
</body></html>
"""

dist = AQUI / "dist"
dist.mkdir(exist_ok=True)
(dist / "index.html").write_text(pagina, encoding="utf-8")
(dist / "bloque-elementor.html").write_text(bloque, encoding="utf-8")
(AQUI / "index.html").write_text(pagina, encoding="utf-8")  # raíz = lo que publica GitHub Pages
print("ok index.html, dist/index.html y dist/bloque-elementor.html")
