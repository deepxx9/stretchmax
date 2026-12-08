const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto('http://localhost:5173/brag-output/work/video.html', { waitUntil: 'networkidle' });
  await p.evaluate(async () => { await document.fonts.ready; await Promise.all(window.__assets.map(u => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = u; }))); });
  fs.mkdirSync(__dirname + '/frames', { recursive: true });
  for (let f = +(process.env.F0||0); f < +(process.env.F1||600); f++) {
    await p.evaluate(t => window.__setT(t), f / 30);
    await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    await p.evaluate(() => Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))));
    await p.screenshot({ path: `${__dirname}/frames/f${String(f).padStart(4, '0')}.png` });
  }
  await b.close();
})();
