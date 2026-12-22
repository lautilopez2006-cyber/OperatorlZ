/* Recorrido de todas las secciones en escritorio y celular con datos de ejemplo.
   Avisa de errores de JavaScript, desbordes a lo ancho, botones chicos en el celular y botones sin nombre.
   Uso: npx wrangler dev --port 8787  y en otra terminal:  NODE_PATH=ruta/a/node_modules node tests/recorrido.js [carpeta-de-capturas]
   Necesita puppeteer-core y Chrome (CHROME=/ruta/a/chrome). */
const p = require('puppeteer-core'), out = process.argv[2] || '', W = ms => new Promise(r => setTimeout(r, ms));
if (out) require('fs').mkdirSync(out, { recursive: true });
const URL0 = process.env.URL || 'http://localhost:8787';
const RUTAS = { dm: ['mesa', 'combate', 'encuentros', 'improvisar', 'campana', 'personajes', 'pnj', 'mapas', 'taller', 'notas', 'wiki', 'bestiario', 'hechizos', 'especies', 'clases', 'dotes', 'objetos', 'reglas', 'machete', 'biblioteca', 'ficha/T1'], player: ['jugador', 'wiki', 'hechizos', 'machete', 'biblioteca', 'notas', 'ficha/T1'] };
(async () => {
  const b = await p.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'], headless: 'new' }); let mal = 0;
  for (const mob of [0, 1]) {
    const c = await b.createBrowserContext(), g = await c.newPage(); let err = [];
    await g.setViewport(mob ? { width: 390, height: 844, hasTouch: true, isMobile: true, deviceScaleFactor: 1 } : { width: 1280, height: 860 });
    g.on('pageerror', e => err.push((e.stack || e.message).slice(0, 260))); g.on('console', m => { if (m.type() === 'error' && !/ERR_|Failed to load|sandboxed/.test(m.text())) err.push(m.text().slice(0, 200)); });
    await g.goto(URL0 + '/', { waitUntil: 'load' }); await W(1500);
    await g.evaluate(() => {
      const ch = newChar({ id: 'T1', name: 'Ojos de Arroyo', cls: 'Druida', level: 5, species: 'Elfo', party: true, max: 38, hp: 30, wis: 18 }); Store.put('characters', ch); Store.put('characters', newChar({ id: 'T2', name: 'Bruna de nombre larguísimo para probar', cls: 'Guerrero', level: 3, species: 'Enano', party: true }));
      Store.put('npcs', { id: 'N1', name: 'Mira Colmillo', role: 'Contrabandista', species: 'Humana', location: 'Puerto Gris', secret: 'Debe oro' }); Store.put('sessions', { id: 'S1', n: 1, title: 'La llegada', date: '2026-12-01', notes: 'Llegaron al puerto.' });
      const m = allMonsters(); if (typeof addMonstersToCombat === 'function') addMonstersToCombat(m[0], 2);
    }).catch(e => err.push('datos: ' + e.message));
    for (const modo of ['dm', 'player']) {
      await g.evaluate(m => { setMode(m); document.querySelectorAll('.modal-bg').forEach(x => x.remove()); }, modo);
      for (const r of RUTAS[modo]) {
        err = []; await g.evaluate(r => { location.hash = '#' + r; }, r); await W(r === 'mapas' || r === 'notas' ? 1300 : 450);
        const q = await g.evaluate(mob => {
          const o = { ancho: document.documentElement.scrollWidth - innerWidth, chicos: [], mudos: [], fuera: [] };
          for (const e of document.querySelectorAll('button,a[href],input,select,textarea,[role=button]')) { const r = e.getBoundingClientRect(); if (!r.width || !r.height || getComputedStyle(e).visibility === 'hidden') continue; const t = (e.getAttribute('aria-label') || e.title || e.textContent || e.placeholder || '').trim();
            if (/BUTTON|A/.test(e.tagName) && !t) o.mudos.push(e.outerHTML.slice(0, 90)); if (/INPUT|SELECT|TEXTAREA/.test(e.tagName) && !t && !e.labels?.length && !e.getAttribute('aria-labelledby')) o.mudos.push(e.outerHTML.slice(0, 90));
            if (mob && e.tagName === 'BUTTON' && r.height < 30 && r.top < 3000) o.chicos.push(`${t.slice(0, 22)} ${Math.round(r.width)}x${Math.round(r.height)}`); }
          return o; }, mob);
        const u = a => [...new Set(a)].slice(0, 5); const x = []; if (q.ancho > 1) x.push('se pasa ' + q.ancho + ' px'); if (q.chicos.length) x.push(`${q.chicos.length} chicos: ` + u(q.chicos).join(' | ')); if (q.mudos.length) x.push(`${q.mudos.length} sin nombre: ` + u(q.mudos).join(' | ')); if (err.length) x.push('ERROR ' + u(err).join(' | '));
        if (x.length) { mal++; console.log(`${mob ? 'celular' : 'escritorio'} ${modo} #${r}: ${x.join('\n    ')}`); } if (out) await g.screenshot({ path: `${out}/${mob}-${modo}-${r.replace('/', '_')}.png` });
      }
    }
  }
  console.log(mal ? `${mal} pantallas con avisos` : 'Todo bien'); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
