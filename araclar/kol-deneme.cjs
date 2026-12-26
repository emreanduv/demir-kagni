// Yuvarlak kolu gerçek dokunuşla dener: sekiz yön, iki parmak, dairenin dışına kayma, bırakınca sıfırlanma.
// Kullanım: node araclar/kol-deneme.cjs [www] [--foto klasör]
const { chromium } = require('playwright'), path = require('path');
const ar = process.argv.slice(2), fi = ar.indexOf('--foto'), fk = fi >= 0 ? ar.splice(fi, 2)[1] : null;
const www = path.resolve(ar[0] || path.join(__dirname, '..', 'www'));
(async () => {
  let hata = 0; const h = (ok, ad) => { console.log(ok ? 'tamam ' : 'HATA  ', ad); if (!ok) hata++; };
  const b = await chromium.launch();
  for (const [w, y] of [[844, 390], [667, 375], [1180, 820]]) {
    const c = await b.newContext({ viewport: { width: w, height: y }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }), s = await c.newPage();
    s.on('pageerror', (e) => h(false, 'sayfa hatası ' + e.message));
    await s.goto('file://' + www + '/index.html'); await s.waitForTimeout(500);
    await s.evaluate(() => { __kabuk.save.rh.includes = () => true; newGame(); loadMission(0); enemies = []; state = 'play'; }); await s.waitForTimeout(250);
    const cdp = await c.newCDPSession(s), t = (type, ...n) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: n.map(([x, y2, id]) => ({ x, y: y2, id })) });
    const oku = () => s.evaluate(() => { enemies = []; P.inv = 99; P.lives = 3; return KEYS.filter((k) => TK[k]).sort().join('+'); });
    const [cx, cy, r] = await s.evaluate(() => kolOrta()), ad = w + 'x' + y + ' ';
    const kutu = await s.evaluate(() => { const q = document.getElementById('kol').getBoundingClientRect(); return q.left >= 0 && q.bottom <= innerHeight && ['bJ', 'bF', 'bB'].every((i) => document.getElementById(i).getBoundingClientRect().left > q.right + 40); });
    h(kutu, ad + 'kol ekranda ve düğmelerden uzak');
    const bek = ['right', 'right+up', 'up', 'left+up', 'left', 'down+left', 'down', 'down+right'];
    await t('touchStart', [cx, cy, 1]); h(await oku() === '', ad + 'ortada yön yok');
    const g = []; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; await t('touchMove', [cx + Math.cos(a) * 45, cy - Math.sin(a) * 45, 1]); g.push(await oku()); }
    h(g.join() === bek.join(), ad + 'parmak kalkmadan sekiz yön: ' + g);
    await t('touchMove', [cx + r + 90, cy - 10, 1]); h(await oku() === 'right', ad + 'dairenin dışına kayınca yön sürüyor');
    const at = await s.evaluate(() => { const q = document.getElementById('bF').getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; });
    await t('touchMove', [cx + 40, cy - 40, 1]); await t('touchStart', [cx + 40, cy - 40, 1], [...at, 2]); h(await oku() === 'fire+right+up', ad + 'iki parmak: çapraz + ateş: ' + await oku());
    if (fk) { await s.waitForTimeout(120); await s.screenshot({ path: path.join(fk, `kol-${w}.png`) }); }
    await t('touchEnd', [cx + 40, cy - 40, 1]); /* listedeki parmak kalkar */ const son = await oku(); h(son === 'fire', ad + 'kol bırakılınca yalnız ateş kalıyor: ' + son);
    await t('touchEnd'); h(await oku() === '' && await s.evaluate(() => kolId === null), ad + 'hepsi bırakılınca sıfır');
    await t('touchStart', [cx + 45, cy + 26, 5]); h(await oku() === 'right', ad + '30° aşağı kayan parmak çömeltmiyor: ' + await oku());
    await s.evaluate(() => dispatchEvent(new Event('blur'))); h(await oku() === '' && await s.evaluate(() => kolId === null), ad + 'odak kaybında kol bırakılıyor'); await t('touchEnd');
    await s.evaluate(() => { state = 'card'; cardT = -999; }); await s.waitForTimeout(120); await t('touchStart', [cx + 45, cy, 6]);
    await s.evaluate(() => { state = 'play'; }); await s.waitForTimeout(120); h(await oku() === 'right', ad + 'kart ekranında konan parmak oyunda işliyor: ' + await oku()); await t('touchEnd');
    h(await oku() === '', ad + 'sonda sıfır');
    await c.close();
  }
  await b.close(); console.log('kol-deneme hata=' + hata); process.exit(hata ? 1 : 0);
})();
