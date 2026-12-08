const { chromium } = require('playwright');
const times = process.argv.slice(2).map(Number);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type()==='error' && errs.push(m.text()));
  await p.goto('http://localhost:5173/brag-output-2026-12-08-164145/work/video.html', { waitUntil: 'networkidle' });
  await p.evaluate(async () => { await document.fonts.ready; await Promise.all(window.__assets.map(u => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = u; }))); });
  for (const t of times) {
    await p.evaluate(t => window.__setT(t), t);
    await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    await p.evaluate(() => Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))));
    await p.screenshot({ path: `${__dirname}/stills/t${t.toFixed(2)}.png` });
  }
  console.log(errs.slice(0,5).join('\n'));
  await b.close();
})();
