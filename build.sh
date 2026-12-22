#!/bin/sh
# Une los archivos de src/ en index.html
cd "$(dirname "$0")"
{
echo '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
echo '<title>OperatorlZ</title><meta name="description" content="Pantalla del DM para D&D: combate, personajes, PNJ, mapas y compendio."><meta name="theme-color" content="#efe6d2">'
echo '<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 40 40%22%3E%3Cpath d=%22M20 3 35 11.5v17L20 37 5 28.5v-17z%22 fill=%22%23efe6d2%22 stroke=%22%238c2f1f%22 stroke-width=%222.4%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M20 3 11.5 19h17zM11.5 19 20 37l8.5-18M5 11.5l6.5 7.5M35 11.5l-6.5 7.5M5 28.5l6.5-9.5M35 28.5l-6.5-9.5%22 fill=%22none%22 stroke=%22%238c2f1f%22 stroke-width=%221.6%22 stroke-linejoin=%22round%22/%3E%3C/svg%3E">'
echo '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
echo '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Spectral:ital,wght@0,400;0,600;0,700;1,400;1,600&family=Alegreya+Sans:ital,wght@0,400;0,500;0,700;1,400;1,500&family=Cinzel:wght@500;600;700&family=Cinzel+Decorative:wght@700&family=IM+Fell+English:ital@0;1&family=IM+Fell+English+SC&family=Uncial+Antiqua&family=Pirata+One&family=MedievalSharp&display=swap">'
echo '<style>'; python3 -c "import re,sys;s=open('src/style.css').read()+open('src/fx.css').read()+open('src/studio.css').read()+open('src/ux.css').read()+open('src/grimorio.css').read()+open('src/pulido.css').read()+open('src/taller.css').read();s=re.sub(r'/\\*.*?\\*/','',s,flags=re.S);s=re.sub(r'\\s*\\n\\s*','',s);print(s)"; echo '</style></head><body>'
echo '<div id="root"></div>'
echo '<script>'; cat src/data.js src/spells.js src/catalog.js src/items.js src/core.js src/tasks.js src/spellext.js src/cloud.js src/shell.js src/keep.js src/views2.js src/manuals.js src/maps.js src/mapfx.js src/studio-tex.js src/studio-art.js src/studio.js src/studio-gen.js src/studio-ui.js src/wikiimp.js src/libid.js src/players.js src/campaign.js src/rules.js src/backgrounds.js src/autospells.js src/sheet.js src/sheet-views.js src/homebrew.js src/fx.js src/ux.js src/grimorio.js src/guia.js src/pulido.js src/machete.js src/taller-tema.js src/taller-datos.js src/taller.js src/taller-editor.js src/init.js; echo '</script></body></html>'
} > index.html
