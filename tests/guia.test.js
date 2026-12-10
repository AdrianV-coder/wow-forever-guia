// Pruebas de la guía: sirve _site/ y la recorre con Playwright.
// Uso: ./scripts/build-pages.sh && node tests/guia.test.js
const assert = require('assert');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const SITE = path.join(__dirname, '..', '_site');
const TYPES = { '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.webp': 'image/webp', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };

function serve() {
  return new Promise((ok) => {
    const srv = http.createServer((req, res) => {
      const rel = decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || 'index.html';
      const file = path.join(SITE, rel);
      if (!file.startsWith(SITE) || !fs.existsSync(file)) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
    }).listen(0, () => ok(srv));
  });
}

let fails = 0;
async function check(name, fn) {
  try { await fn(); console.log('  ok  ', name); }
  catch (e) { fails++; console.log('  FALLO', name, '\n       ', e.message.split('\n')[0]); }
}

// Lee lo que la página copiaría al portapapeles (headless no deja leerlo)
const captureCopy = (p, btn) => p.evaluate((id) => {
  let t = ''; const o = navigator.clipboard.writeText;
  navigator.clipboard.writeText = (x) => { t = x; return Promise.resolve(); };
  document.getElementById(id).click(); navigator.clipboard.writeText = o; return t;
}, btn);

(async () => {
  if (!fs.existsSync(path.join(SITE, 'index.html'))) throw new Error('Falta _site/: ejecuta antes ./scripts/build-pages.sh');
  const srv = await serve();
  const U = 'http://localhost:' + srv.address().port + '/';
  const browser = await chromium.launch();

  for (const [w, scheme] of [[1280, 'dark'], [400, 'light']]) {
    console.log(`\n${w}px · ${scheme}`);
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: scheme });
    const p = await ctx.newPage();
    const errs = [], bad = [], got = [];
    p.on('pageerror', (e) => errs.push(e.message));
    p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    p.on('response', (r) => { got.push(r.url()); if (r.status() >= 400) bad.push(r.status() + ' ' + r.url()); });
    const view = () => p.evaluate(() => document.querySelector('.view.on').dataset.view);
    const noOverflow = async () => assert.ok(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)), 'desborda en horizontal');

    await check('portada sin descargar talentos ni iconos', async () => {
      await p.goto(U); await p.waitForTimeout(400);
      assert.strictEqual(await view(), 'inicio');
      assert.ok(!got.some((u) => /talents\.json|talent-icons/.test(u)), 'la portada descarga datos de la calculadora');
      await noOverflow();
    });

    await check('navegación, enlaces directos y Anterior/Siguiente', async () => {
      await p.click('#vnav a[href="#mundo"]'); await p.waitForTimeout(150);
      assert.strictEqual(await view(), 'mundo'); await noOverflow();
      await p.goto(U + '#calculadora'); await p.waitForTimeout(400);
      assert.strictEqual(await view(), 'personaje');
      await p.click('#v-personaje .pn a.nx'); await p.waitForTimeout(150);
      assert.strictEqual(await view(), 'mundo');
    });

    await check('buscador, / y Esc', async () => {
      await p.goto(U + '#inicio'); await p.waitForTimeout(150); await p.mouse.click(5, 600);
      await p.keyboard.press('/');
      assert.strictEqual(await p.evaluate(() => document.activeElement.id), 'q');
      await p.keyboard.type('sayaad'); await p.waitForTimeout(100);
      const ids = await p.evaluate(() => [...document.querySelectorAll('main section')].filter((s) => s.offsetParent).map((s) => s.id));
      assert.deepStrictEqual(ids, ['clases', 'misiones-clase']);
      await p.keyboard.press('Escape');
      assert.ok(!(await p.evaluate(() => document.getElementById('content').classList.contains('searching'))));
    });

    await check('calculadora: reglas, iconos, español y guardado', async () => {
      await p.goto(U + '#calculadora'); await p.waitForSelector('#tcClass button');
      await p.click('#tcClass button:nth-child(8)'); // Brujo
      assert.strictEqual(await p.locator('#tcTrees .tctree:nth-child(1) h4 span').first().textContent(), 'Aflicción · 0');
      assert.ok((await p.locator('#tcTrees .tal .ic').count()) > 40, 'faltan iconos');
      const sel = '#tcTrees .tctree:nth-child(1) .tal', rows = await p.$$eval(sel, (d) => d.map((x) => x.style.gridRow));
      await p.locator(sel).nth(rows.indexOf('2')).click();
      assert.match(await p.textContent('#tcSum'), /0\/51/, 'deja poner puntos en la fila 2 sin 5 en la 1');
      for (let k = 0; k < 2; k++) await p.locator(sel).nth(rows.indexOf('1')).click();
      await p.locator(sel).nth(rows.indexOf('1')).hover();
      assert.match(await p.textContent('#tcInfo'), /Transfusión de vida mejorada \(Improved Life Tap\)[\s\S]*Aumenta el maná/);
      const before = await p.textContent('#tcSum');
      await p.reload(); await p.waitForSelector('#tcClass button'); await p.waitForTimeout(200);
      assert.strictEqual(await p.textContent('#tcSum'), before, 'no conserva la build');
    });

    await check('código de build: ida y vuelta y error', async () => {
      const code = await captureCopy(p, 'tcCode'), sum = await p.textContent('#tcSum');
      await p.click('#tcReset'); await p.click('#tcClass button:nth-child(1)');
      await p.fill('#tcIn', code); await p.click('#tcLoad');
      assert.strictEqual(await p.textContent('#tcSum'), sum);
      await p.fill('#tcIn', 'WFT1:warlock:999'); await p.click('#tcLoad');
      assert.match(await p.textContent('#tcInfo'), /No se puede cargar/);
    });

    await check('builds recomendadas: todas cargan con 51 puntos', async () => {
      const n = await p.locator('#tcClass button').count(); let total = 0;
      for (let i = 1; i <= n; i++) {
        await p.click(`#tcClass button:nth-child(${i})`);
        const vals = await p.$$eval('#tcBuild option', (o) => o.map((x) => x.value).filter(Boolean));
        for (const v of vals) {
          await p.selectOption('#tcBuild', v);
          assert.match(await p.textContent('#tcSum'), /51\/51/, 'build ' + v + ' de la clase ' + i);
          assert.match(await p.textContent('#tcInfo'), /Build recomendada/);
          total++;
        }
      }
      assert.strictEqual(total, 50);
    });

    await check('Mi nivel, mapa de niveles y oro', async () => {
      await p.goto(U + '#subir'); await p.waitForTimeout(200);
      assert.strictEqual(await p.locator('.zt').count(), 41);
      await p.fill('#mylvl', '37'); await p.waitForTimeout(100);
      assert.match(await p.textContent('.lvlmsg'), /\d+ zonas y mazmorras/);
      assert.ok((await p.locator('.zt.zin').count()) >= 5);
      await p.goto(U + '#oro'); await p.fill('#gold', '30');
      assert.strictEqual(await p.textContent('#goldout'), 'Total: 150 o · Te faltan 120 o');
    });

    await check('macros, test de clase y bandas', async () => {
      await p.goto(U + '#macros'); await p.click('[data-ml="en"]');
      assert.strictEqual(await p.evaluate(() => [...document.querySelectorAll('#macrolist pre')].filter((e) => e.offsetParent)[2].textContent), '/startattack\n/cast Charge');
      await p.goto(U); await p.waitForTimeout(200);
      for (const [q, a] of [['rol', 'tanque'], ['dist', 'cerca'], ['solo', 'grupo'], ['dif', 'reto']]) await p.click(`[data-q="${q}"][data-a="${a}"]`);
      assert.strictEqual(await p.textContent('#qres .cn'), 'Guerrero');
      await p.goto(U + '#bandas'); await p.waitForTimeout(200);
      for (const i of [1, 2, 3]) await p.check('#rbd' + i);
      assert.strictEqual(await p.evaluate(() => document.getElementById('rbd').previousElementSibling.textContent), '3/8 completado');
    });

    await check('Mi personaje configura toda la guía', async () => {
      await p.goto(U); await p.waitForTimeout(200);
      await p.selectOption('#pjCls', '7'); await p.selectOption('#pjFac', 'h'); await p.fill('#pjLvl', '37');
      await p.click('#parati [data-pj="cls"]'); await p.waitForTimeout(400);
      assert.strictEqual(await view(), 'personaje');
      assert.strictEqual(await p.evaluate(() => [...document.querySelectorAll('details.cls')].find((d) => d.open).querySelector('summary').textContent.split(' ·')[0]), 'Brujo');
      await p.waitForSelector('#tcClass button');
      assert.match(await p.textContent('#tcSum'), /^Brujo/);
    });

    await check('orden de talentos por nivel', async () => {
      await p.goto(U + '#calculadora'); await p.waitForSelector('#tcClass button');
      await p.click('#tcClass button:nth-child(3)'); // Cazador
      const v = await p.$$eval('#tcBuild option', (o) => o.filter((x) => x.textContent === 'Dominio de bestias').map((x) => x.value));
      await p.selectOption('#tcBuild', v[0]);
      assert.ok(await p.isVisible('#tcSteps'), 'no aparece la barra de nivel');
      assert.match(await p.textContent('#tcSum'), /51\/51/);
      const steps = await p.$$eval('#tcStepList li b', (l) => l.map((x) => +x.textContent.replace(/\D/g, '')));
      for (const [i, lvl] of steps.entries()) {
        await p.$eval('#tcLvl', (el, x) => { el.value = x; el.dispatchEvent(new Event('input')); }, i);
        const n = +(await p.textContent('#tcSum')).match(/(\d+)\/51/)[1];
        assert.ok(n <= lvl - 9 && n > 0, `nivel ${lvl}: ${n} puntos`);
        assert.ok(await p.isVisible('#tcSteps'), 'la barra desaparece al moverla');
      }
      await p.click('#tcClass button:nth-child(1)');
      assert.ok(!(await p.isVisible('#tcSteps')), 'la barra sigue al cambiar de clase');
    });

    await check('accesibilidad (axe) sin fallos graves en las 8 vistas', async () => {
      const found = [];
      for (const v of ['inicio', 'empezar', 'personaje', 'mundo', 'contenido', 'economia', 'jcj', 'comunidad']) {
        await p.goto(U + '#' + v); await p.waitForTimeout(500);
        if (v === 'personaje') await p.waitForSelector('#tcTrees .tal');
        await p.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
        const res = await p.evaluate(async () => (await axe.run(document.querySelector('.view.on'), { resultTypes: ['violations'] })).violations
          .filter((x) => x.impact === 'serious' || x.impact === 'critical').map((x) => x.id + ' (' + x.nodes.length + ')'));
        if (res.length) found.push(v + ': ' + res.join(', '));
      }
      assert.ok(!found.length, found.join(' | '));
    });

    await check('impresión: solo la vista activa, sin controles y con desplegables abiertos', async () => {
      await p.goto(U + '#clases'); await p.waitForTimeout(300);
      await p.emulateMedia({ media: 'print' });
      assert.ok(!(await p.isVisible('.topbar')), 'la barra superior sale al imprimir');
      assert.ok(await p.isVisible('#clases'));
      assert.ok(!(await p.isVisible('#v-inicio .hero')));
      await p.evaluate(() => dispatchEvent(new Event('beforeprint')));
      assert.ok(await p.evaluate(() => [...document.querySelectorAll('.view.on details')].every((d) => d.open)));
      await p.evaluate(() => dispatchEvent(new Event('afterprint')));
      assert.ok(await p.evaluate(() => [...document.querySelectorAll('.view.on details.cls')].filter((d) => d.open).length <= 1), 'no restaura los desplegables');
      await p.emulateMedia({ media: 'screen' });
    });

    await check('sin errores de consola ni descargas fallidas', async () => {
      assert.deepStrictEqual(errs, []); assert.deepStrictEqual(bad, []);
    });
    await ctx.close();
  }

  console.log('\nCopia de seguridad');
  await check('copiar en un navegador y restaurar en otro', async () => {
    const A = await browser.newContext(), p = await A.newPage();
    await p.goto(U + '#subir'); await p.fill('#mylvl', '42'); await p.check('#h10');
    await p.goto(U + '#copia'); const code = await captureCopy(p, 'bkCopy');
    assert.match(code, /^WFG1:/);
    const B = await browser.newContext(), q = await B.newPage();
    await q.goto(U + '#copia'); await q.fill('#bkIn', 'basura'); await q.click('#bkLoad');
    assert.match(await q.textContent('#bkInfo'), /no es una copia/);
    await q.fill('#bkIn', code); await q.click('#bkLoad');
    await Promise.all([q.waitForNavigation(), q.click('#bkSure')]);
    await q.goto(U + '#subir'); await q.waitForTimeout(200);
    assert.strictEqual(await q.inputValue('#mylvl'), '42');
    assert.ok(await q.isChecked('#h10'));
    await A.close(); await B.close();
  });

  console.log('\nBandas, comparador y app');
  await check('tácticas de Bandalar, Khalith y Onyxia sin romper las marcas', async () => {
    const c = await browser.newContext(), p = await c.newPage();
    await p.goto(U + '#bandas'); await p.waitForTimeout(200);
    await p.click('.rtabs button[data-raid="hs"]');
    await p.click('#rhs li:first-child .tac summary');
    assert.match(await p.textContent('#rhs li:first-child .tac'), /Tajo salvaje/);
    await p.check('#rhs1');
    assert.strictEqual(await p.evaluate(() => document.getElementById('rhs').previousElementSibling.textContent), '1/13 completado');
    await p.click('.rtabs button[data-raid="bd"]');
    assert.match(await p.textContent('#rbd li:nth-child(2) .tac'), /Broodweaver Arrax/);
    assert.match(await p.textContent('#rony li .tac'), /65 %/);
    await c.close();
  });

  await check('reinicio semanal: fechas por región y horario de verano', async () => {
    const c = await browser.newContext(), p = await c.newPage(); await p.goto(U);
    const r = await p.evaluate(() => [
      wfNextReset('eu', Date.UTC(2026, 11, 10, 12)).toISOString(),
      wfNextReset('am', Date.UTC(2026, 11, 10, 12)).toISOString(),
      wfNextReset('eu', Date.UTC(2027, 5, 1, 12)).toISOString(),
      wfNextReset('am', Date.UTC(2027, 5, 1, 12)).toISOString()]);
    assert.deepStrictEqual(r, ['2026-12-16T04:00:00.000Z', '2026-12-15T15:00:00.000Z', '2027-06-02T03:00:00.000Z', '2027-06-01T14:00:00.000Z']);
    assert.match(await p.textContent('#evtReset'), /Próximo reinicio \(Europa\): faltan/);
    await c.close();
  });

  await check('reinicio semanal: vacía las marcas de jefes y nada más', async () => {
    const c = await browser.newContext(), p = await c.newPage();
    await p.clock.install({ time: new Date('2026-12-15T12:00:00Z') });
    await p.goto(U + '#bandas'); await p.waitForTimeout(200);
    await p.check('#rbd1'); await p.goto(U + '#subir'); await p.check('#h10');
    await p.clock.setSystemTime(new Date('2026-12-16T06:00:00Z'));
    await p.goto(U + '#bandas'); await p.reload(); await p.waitForTimeout(200);
    assert.ok(!(await p.isChecked('#rbd1')), 'no vacía las marcas de jefes');
    assert.match(await p.textContent('#resetTxt'), /marcas de jefes vaciadas/);
    await p.goto(U + '#subir'); assert.ok(await p.isChecked('#h10'), 'vacía otras listas');
    await p.reload(); await p.goto(U + '#bandas'); await p.check('#rbd1'); await p.reload(); await p.waitForTimeout(200);
    assert.ok(await p.isChecked('#rbd1'), 'vacía las marcas en la misma semana');
    await c.close();
  });

  await check('comparar builds: solo las diferencias y totales correctos', async () => {
    const c = await browser.newContext(), p = await c.newPage();
    await p.goto(U + '#calculadora'); await p.waitForSelector('#tcClass button');
    await p.click('#tcClass button:nth-child(8)'); // Brujo
    assert.ok(await p.isVisible('#tcCmp'));
    await p.selectOption('#cmpA', '0'); await p.selectOption('#cmpB', '1');
    const rows = await p.$$eval('#cmpOut tbody tr', (t) => t.map((r) => [...r.cells].map((x) => x.textContent)));
    assert.ok(rows.length > 0 && rows.every((r) => r[1] !== r[2]), 'muestra filas iguales');
    const tot = await p.textContent('#cmpOut p');
    await p.selectOption('#tcBuild', '0'); const s0 = (await p.textContent('#tcSum')).match(/Brujo (\S+)/)[1];
    assert.ok(tot.includes('A: ' + s0), `totales A (${tot}) vs ${s0}`);
    await p.selectOption('#cmpA', 'cur'); await p.selectOption('#cmpB', '0');
    assert.match(await p.textContent('#cmpOut'), /Son iguales/);
    await c.close();
  });

  await check('app instalable: manifiesto, service worker y sin conexión', async () => {
    assert.ok(!fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').includes('rel="manifest"'), 'el artifact no debe llevar manifiesto');
    const c = await browser.newContext(), p = await c.newPage();
    await p.goto(U); assert.ok(await p.$('link[rel="manifest"]'));
    await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); await p.waitForTimeout(300);
    await c.setOffline(true);
    await p.goto(U + '#calculadora'); await p.waitForSelector('#tcClass button', { timeout: 5000 });
    assert.match(await p.textContent('#tcSum'), /\/51 puntos/);
    await c.close();
  });

  console.log('\nEquipo, profesiones y reputación');
  await check('equipo pre-banda: lista por especialización y marcas guardadas', async () => {
    const c = await browser.newContext(), p = await c.newPage();
    await p.goto(U + '#equipo'); await p.waitForSelector('#gOut table');
    await p.selectOption('#gCls', 'warlock'); await p.selectOption('#gSpec', 'affliction'); await p.selectOption('#gFac', 'horde');
    const rows = await p.locator('#gOut tbody tr').count();
    assert.ok(rows >= 14, 'pocas piezas: ' + rows);
    await p.locator('#gOut tbody input').nth(0).check(); await p.locator('#gOut tbody input').nth(3).check();
    assert.match(await p.textContent('#gProg'), new RegExp('^2/' + rows + ' piezas'));
    await p.reload(); await p.waitForSelector('#gOut table');
    assert.strictEqual(await p.inputValue('#gCls'), 'warlock');
    assert.match(await p.textContent('#gProg'), /^2\//);
    await p.selectOption('#gCls', 'rogue'); await p.selectOption('#gFac', 'horde');
    assert.match(await p.textContent('#gOut'), /Sin lista de Horda/);
    await c.close();
  });

  await check('profesiones: pasos que faltan y materiales', async () => {
    const c = await browser.newContext(), p = await c.newPage();
    await p.goto(U + '#profesiones'); await p.waitForSelector('#pfOut table');
    const full = await p.locator('#pfOut tbody tr').count();
    await p.fill('#pfSkill', '150');
    const half = await p.locator('#pfOut tbody tr').count();
    assert.ok(half < full && half > 0, `${full} -> ${half}`);
    assert.match(await p.textContent('#pfOut tbody tr:first-child td'), /^150–/);
    assert.ok((await p.locator('#pfOut .mats li').count()) > 0);
    await p.fill('#pfSkill', '300'); assert.match(await p.textContent('#pfOut'), /Ya estás en 300/);
    await c.close();
  });

  await check('reputación: lo que falta para el siguiente rango y para Exaltado', async () => {
    const c = await browser.newContext(), p = await c.newPage();
    await p.goto(U + '#reputaciones'); await p.waitForTimeout(200);
    const row = p.locator('#repBody tr[data-f="watchers"]');
    await row.locator('select').selectOption('3'); await row.locator('input').fill('1000');
    assert.strictEqual(await row.locator('.rleft').textContent(), '5000 para Honorable · 38.000 hasta Exaltado'.replace('5000', (5000).toLocaleString('es-ES')));
    await row.locator('input').fill('99999'); assert.strictEqual(await row.locator('input').inputValue(), '5999');
    await row.locator('select').selectOption('6'); assert.match(await row.locator('.rleft').textContent(), /Exaltado/);
    await c.close();
  });

  console.log('\nRuta de equipo, enlace de build, personajes y consumibles');
  await check('equipo: piezas que faltan agrupadas por sitio', async () => {
    const c = await browser.newContext(), p = await c.newPage();
    await p.goto(U + '#equipo'); await p.waitForSelector('#gRoute li');
    await p.selectOption('#gCls', 'warlock'); await p.selectOption('#gSpec', 'affliction'); await p.selectOption('#gFac', 'horde');
    const total = async () => (await p.locator('#gRoute li').allTextContents()).reduce((a, t) => a + +t.match(/· (\d+) piezas?:/)[1], 0);
    const rows = await p.locator('#gOut tbody tr').count();
    assert.strictEqual(await total(), rows);
    const counts = (await p.locator('#gRoute li').allTextContents()).map((t) => +t.match(/· (\d+) pieza/)[1]);
    assert.deepStrictEqual(counts, [...counts].sort((a, b) => b - a), 'no está ordenado');
    await p.locator('#gOut tbody input').nth(0).check();
    assert.strictEqual(await total(), rows - 1);
    await c.close();
  });

  await check('enlace de build: copia la URL y la abre sin pisar la build guardada', async () => {
    const c = await browser.newContext(), p = await c.newPage();
    await p.goto(U + '#calculadora'); await p.waitForSelector('#tcClass button');
    await p.locator('#tcClass button', { hasText: 'Brujo' }).click();
    await p.locator('#tcBuild').selectOption({ index: 1 });
    const code = await captureCopy(p, 'tcCode'), url = await captureCopy(p, 'tcLink');
    assert.strictEqual(url, 'https://adrianv-coder.github.io/wow-forever-guia/?b=' + code + '#calculadora');
    const q = await (await browser.newContext()).newPage();
    await q.goto(U + '?b=' + code); await q.waitForSelector('#tcClass button');
    assert.match(q.url(), /#calculadora$/);
    assert.strictEqual(await captureCopy(q, 'tcCode'), code);
    assert.match(await q.textContent('#tcInfo'), /compartida por enlace/);
    assert.strictEqual(await q.evaluate(() => localStorage.getItem('wf-tc-warlock')), null);
    await c.close(); await q.context().close();
  });

  await check('varios personajes: crear, cambiar y borrar', async () => {
    const c = await browser.newContext(), p = await c.newPage();
    await p.goto(U); await p.waitForTimeout(200);
    await p.fill('#pjName', 'Main'); await p.selectOption('#pjCls', '7'); await p.fill('#pjLvl', '42');
    await p.click('#pjNew'); await p.fill('#pjName', 'Alt'); await p.selectOption('#pjCls', '0'); await p.fill('#pjLvl', '12');
    assert.deepStrictEqual(await p.locator('#pjSel option').allTextContents(), ['Main', 'Alt']);
    await p.reload(); await p.waitForTimeout(200);
    assert.strictEqual(await p.inputValue('#pjName'), 'Alt');
    await p.selectOption('#pjSel', '0');
    assert.strictEqual(await p.inputValue('#pjCls'), '7'); assert.strictEqual(await p.inputValue('#pjLvl'), '42');
    assert.match(await p.textContent('#parati'), /Brujo/);
    await p.click('#pjDel'); assert.strictEqual(await p.locator('#pjSel option').count(), 2, 'borra sin confirmar');
    await p.click('#pjDel');
    assert.deepStrictEqual(await p.locator('#pjSel option').allTextContents(), ['Alt']);
    assert.ok(await p.isDisabled('#pjDel'));
    await c.close();
  });

  await check('consumibles: lista por rol y banda con las cantidades de la fuente', async () => {
    const c = await browser.newContext(), p = await c.newPage();
    await p.goto(U + '#consumibles'); await p.waitForSelector('#ccOut table');
    await p.selectOption('#ccRole', 'tank'); await p.selectOption('#ccRaid', 'onyxias-lair'); await p.selectOption('#ccHours', '3');
    const fire = p.locator('#ccOut tr', { hasText: 'Greater Fire Protection Potion' });
    assert.strictEqual((await fire.locator('td').nth(1).textContent()), '6');
    await p.selectOption('#ccRaid', 'barrow-deeps');
    assert.strictEqual(await fire.count(), 0, 'protección de fuego fuera de Onyxia');
    const q = (t, raid, h) => p.evaluate(([t, raid, h]) => window.wfConsQty(t, raid, h), [t, raid, h]);
    assert.strictEqual(await q({ c: 'elixir', d: 30 }, 'onyxias-lair', 3), 7);
    assert.strictEqual(await q({ c: 'food', d: 15 }, 'onyxias-lair', 3), 14);
    assert.strictEqual(await q({ c: 'flask', d: 120 }, 'hyjal-summit', 3), 2);
    assert.strictEqual(await q({ c: 'potion', d: 0, ph: 2, mq: 4 }, 'onyxias-lair', 2), 4);
    const full = await p.locator('#ccOut tbody tr').count();
    await p.selectOption('#ccSet', 'economy');
    assert.ok(await p.locator('#ccOut tbody tr').count() < full);
    await c.close();
  });

  console.log('\nProgreso por personaje, listas de la compra, Legacy y golpe');
  await check('progreso por personaje: equipo y jefes de cada uno', async () => {
    const c = await browser.newContext(), p = await c.newPage();
    await p.goto(U + '#equipo'); await p.waitForSelector('#gOut tbody input');
    await p.locator('#gOut tbody input').nth(0).check();
    await p.evaluate(() => { const b = document.getElementById('rbd1'); b.checked = true; b.dispatchEvent(new Event('change')); });
    const state = () => p.evaluate(() => [document.querySelector('#gOut tbody input').checked, document.getElementById('rbd1').checked]);
    await p.goto(U + '#inicio'); await p.fill('#pjName', 'Main'); await p.click('#pjNew');
    assert.deepStrictEqual(await state(), [false, false], 'el personaje nuevo hereda marcas');
    await p.selectOption('#pjSel', '0');
    assert.deepStrictEqual(await state(), [true, true]);
    await p.reload(); await p.goto(U + '#equipo'); await p.waitForSelector('#gOut tbody input');
    assert.deepStrictEqual(await state(), [true, true], 'se pierde al recargar');
    await c.close();
  });

  await check('listas de la compra: texto y Auctionator', async () => {
    const c = await browser.newContext(), p = await c.newPage();
    await p.goto(U + '#profesiones'); await p.waitForSelector('#pfShop');
    await p.selectOption('#pfSel', 'alchemy'); await p.fill('#pfSkill', '1');
    const txt = await captureCopy(p, 'pfShop'), auc = await captureCopy(p, 'pfAuc');
    assert.match(txt, /^Alquimia 1-300\n\d+ × \S/);
    assert.match(auc, /^Alquimia 1-300\^"[^"]+"(\^"[^"]+")*$/);
    assert.strictEqual(auc.split('^').length - 1, txt.split('\n').length - 1, 'faltan objetos en una de las dos');
    await p.goto(U + '#consumibles'); await p.waitForSelector('#ccShop');
    await p.selectOption('#ccRole', 'tank'); await p.selectOption('#ccRaid', 'onyxias-lair'); await p.selectOption('#ccHours', '3');
    assert.match(await captureCopy(p, 'ccShop'), /\n6 × Greater Fire Protection Potion/);
    await c.close();
  });

  await check('Legacy: 65 desafíos, siguiente recompensa y guardado', async () => {
    const c = await browser.newContext(), p = await c.newPage();
    await p.goto(U + '#legacy'); await p.waitForSelector('#lgOut input');
    assert.strictEqual(await p.locator('#lgOut input').count(), 65);
    assert.strictEqual(await p.locator('#lgOut .lgt tr').count(), 15);
    const boxes = p.locator('#lgOut input');
    for (let i = 0; i < 16; i++) await boxes.nth(i).check();
    assert.match(await p.textContent('#lgProg'), /^16\/65/);
    assert.strictEqual(await p.textContent('#lgNext'), 'Siguiente recompensa a los 25 puntos: te faltan 9. Cada personaje puede gastar 16/16.');
    await p.reload(); await p.waitForSelector('#lgOut input');
    assert.match(await p.textContent('#lgProg'), /^16\/65/);
    await c.close();
  });

  await check('calculadora de golpe: topes por especialización y nivel', async () => {
    const c = await browser.newContext(), p = await c.newPage();
    await p.goto(U + '#estadisticas'); await p.waitForSelector('#hcCls option', { state: 'attached' });
    const h = (...a) => p.evaluate((a) => window.wfHit(...a), a);
    assert.deepStrictEqual(await h('rogue', 'combat', 3, 2, true), { cap: 8, t: 3, need: 5, left: 3, over: 0 });
    assert.strictEqual((await h('mage', 'frost', 3, 0, true)).need, 11);
    assert.strictEqual((await h('mage', 'frost', 3, 0, false)).need, 17);
    assert.strictEqual((await h('warrior', 'arms', 2, 0, true)).need, 6);
    assert.strictEqual(await h('priest', 'holy', 3, 0, true), null);
    await p.selectOption('#hcCls', 'warrior'); await p.selectOption('#hcSpec', 'fury'); await p.selectOption('#hcLvl', '3'); await p.fill('#hcGear', '6');
    const out = await p.textContent('#hcOut');
    assert.match(out, /Te faltan 2 % de golpe \(20 de índice\)/); assert.match(out, /27 %/);
    await p.fill('#hcGear', '9');
    assert.match(await p.textContent('#hcOut'), /Te sobran 1 %/);
    await c.close();
  });

  console.log('\nVentajas Legacy, defensa, resumen de personajes y calendario');
  await check('ventajas Legacy: reglas, enlace y por personaje', async () => {
    const c = await browser.newContext(), p = await c.newPage();
    await p.goto(U + '#legacy'); await p.waitForSelector('#lpOut .lpa');
    const v = (s) => p.evaluate((s) => window.wfLp.code(window.wfLp.parse(s)), s);
    assert.strictEqual(await v('1'), '', 'High Alert sin 5 puntos previos');
    assert.strictEqual(await v('05'), '05');
    assert.strictEqual(await v('001'), '', 'Talented sin Well Rested');
    assert.strictEqual(await v('0510'), '051');
    assert.strictEqual(await v('050331'), '050331', 'Frequent Flier con Field Guide y 10 previos');
    assert.strictEqual(await v('050501'), '', 'Frequent Flier sin Field Guide');
    assert.strictEqual(await v('05551-05'), '', 'más de 16');
    const add = (t, i) => p.click(`.lpa[data-t="${t}"][data-i="${i}"]`, { force: true }); // las bloqueadas llevan aria-disabled
    await add(0, 0); assert.match(await p.textContent('#lpSum'), /0\/16/);
    for (let k = 0; k < 5; k++) await add(0, 1);
    await add(0, 0);
    assert.match(await p.textContent('#lpSum'), /6\/16/);
    await p.click('.lpm[data-t="0"][data-i="1"]', { force: true });
    assert.match(await p.textContent('#lpSum'), /6\/16/, 'deja quitar un punto que rompe el reparto');
    const url = await captureCopy(p, 'lpLink');
    assert.strictEqual(url, 'https://adrianv-coder.github.io/wow-forever-guia/?lp=15#legacy');
    const q = await (await browser.newContext()).newPage();
    await q.goto(U + '?lp=15'); await q.waitForSelector('#lpOut .lpa');
    assert.match(q.url(), /#legacy$/); assert.match(await q.textContent('#lpSum'), /6\/16/);
    assert.strictEqual(await q.evaluate(() => localStorage.getItem('wf-lp')), null);
    await q.context().close();
    await p.goto(U + '#inicio'); await p.click('#pjNew'); await p.goto(U + '#legacy');
    assert.match(await p.textContent('#lpSum'), /0\/16/, 'el personaje nuevo hereda ventajas');
    await p.goto(U + '#inicio'); await p.selectOption('#pjSel', '0'); await p.goto(U + '#legacy');
    assert.match(await p.textContent('#lpSum'), /6\/16/);
    await c.close();
  });

  await check('defensa de tanque: lo que falta para 440', async () => {
    const c = await browser.newContext(), p = await c.newPage();
    await p.goto(U + '#estadisticas'); await p.waitForSelector('#dfOut p');
    assert.deepStrictEqual(await p.evaluate(() => window.wfDef(400)), { left: 40, crit: 1.6 });
    assert.deepStrictEqual(await p.evaluate(() => window.wfDef(460)), { left: 0, crit: 0 });
    await p.fill('#dfIn', '420'); assert.match(await p.textContent('#dfOut'), /Te faltan 20 de Defensa/);
    await p.fill('#dfIn', '440'); assert.match(await p.textContent('#dfOut'), /ya no te pueden hacer críticos/);
    await c.close();
  });

  await check('resumen de personajes: una fila por personaje y cambia al pulsar', async () => {
    const c = await browser.newContext(), p = await c.newPage();
    await p.goto(U); await p.waitForTimeout(200);
    assert.strictEqual(await p.locator('#pjSum tr').count(), 0, 'con un solo personaje no hace falta');
    await p.fill('#pjName', 'Main'); await p.selectOption('#pjCls', '7'); await p.fill('#pjLvl', '60');
    await p.click('#pjNew'); await p.fill('#pjName', 'Alt'); await p.selectOption('#pjCls', '0'); await p.fill('#pjLvl', '20');
    const rows = await p.locator('#pjSum tbody tr').allTextContents();
    assert.strictEqual(rows.length, 2); assert.match(rows[0], /Main.*Brujo.*60/); assert.match(rows[1], /Alt.*Guerrero.*20/);
    await p.click('#pjSum [data-pj="0"]');
    assert.strictEqual(await p.inputValue('#pjName'), 'Main');
    assert.strictEqual(await p.getAttribute('#pjSum [data-pj="0"]', 'aria-current'), 'true');
    await c.close();
  });

  await check('calendario: evento semanal en la hora de la región', async () => {
    const c = await browser.newContext(), p = await c.newPage();
    await p.goto(U + '#bandas'); await p.waitForSelector('#icsBtn');
    for (const [r, tz, h, wd] of [['eu', 'Europe/Paris', '05', 3], ['am', 'America/Los_Angeles', '07', 2]]) {
      const t = await p.evaluate((r) => window.wfIcs(r), r);
      assert.match(t, /RRULE:FREQ=WEEKLY/); assert.match(t, /^BEGIN:VCALENDAR\r\n/);
      const m = t.match(new RegExp('DTSTART;TZID=' + tz + ':(\\d{4})(\\d\\d)(\\d\\d)T' + h + '0000'));
      assert.ok(m, 'falta DTSTART en ' + tz);
      assert.strictEqual(new Date(Date.UTC(+m[1], m[2] - 1, +m[3])).getUTCDay(), wd);
    }
    const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#icsBtn')]);
    assert.strictEqual(dl.suggestedFilename(), 'reinicio-wow-forever.ics');
    await c.close();
  });

  await check('página en inglés: textos, calculadora, herramientas y sin errores', async () => {
    const c = await browser.newContext({ viewport: { width: 400, height: 900 } }), p = await c.newPage(), errs = [];
    p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(U + 'en.html'); await p.waitForTimeout(300);
    assert.strictEqual(await p.getAttribute('html', 'lang'), 'en');
    assert.match(await p.textContent('#vnav'), /Dungeons and raids/);
    assert.strictEqual(await p.getAttribute('.langl', 'href'), './');
    await p.goto(U + 'en.html#calculadora'); await p.waitForSelector('#tcClass button');
    await p.locator('#tcClass button', { hasText: 'Warlock' }).click();
    assert.match(await p.textContent('#tcTrees'), /Improved Life Tap/);
    await p.goto(U + 'en.html#equipo'); await p.waitForSelector('#gOut table');
    assert.match(await p.textContent('#gOut thead'), /Slot/);
    await p.goto(U + 'en.html#reputaciones'); await p.waitForTimeout(200);
    const row = p.locator('#repBody tr[data-f="watchers"]');
    await row.locator('select').selectOption('3'); await row.locator('input').fill('1000');
    assert.strictEqual(await row.locator('.rleft').textContent(), '5,000 to Honored · 38,000 to Exalted');
    assert.deepStrictEqual(errs, []);
    await c.close();
  });

  await browser.close(); srv.close();
  console.log(fails ? `\n${fails} prueba(s) fallida(s)` : '\nTodas las pruebas pasan');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
