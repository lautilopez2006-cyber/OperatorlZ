# OperatorlZ

Mesa de D&D para DM y jugadores: combate, personajes, PNJ, mapas por planos, compendio (monstruos, hechizos, especies, clases, dotes, objetos, reglas) y manuales.

- `index.html` es la página que se publica; `worker.js` es el servidor de `/api` (cuentas, sincronización, campañas y fichas compartidas) con un Durable Object SQLite. La configuración está en `wrangler.jsonc`.
- Sin cuenta, todo se guarda en el navegador. Con cuenta, se sincroniza entre dispositivos.
- Campañas: el DM crea una campaña y comparte el código (o el enlace `#unirse/CÓDIGO`); los jugadores se unen, crean o toman su ficha, y el DM la ve en vivo.
- Atajos: `/` buscar, `Q` rueda de mando, `D` dados, `N` siguiente turno.
- El código está en `src/`; después de editarlo, ejecutar `./build.sh` para regenerar `index.html`.
