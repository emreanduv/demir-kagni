// Atış denemesi: kurşun kurşunu vuruyor mu, kağnı ve kırat her yöne ateş ediyor mu; istenirse kağnıda kalma süresi ölçülür.
// Kullanım: node araclar/atis-deneme.cjs [www klasörü] [--olc] [--foto klasör]
const { chromium } = require('playwright'), path = require('path');
const a = process.argv.slice(2), olc = a.includes('--olc'), fi = a.indexOf('--foto'), fk = fi >= 0 ? a[fi + 1] : null, www = path.resolve(a[0] && !a[0].startsWith('--') ? a[0] : path.join(__dirname, '..', 'www'));
let hata = 0; const h = (ok, m) => { console.log((ok ? 'tamam  ' : 'HATA   ') + m); if (!ok) hata++; };
(async () => {
  const b = await chromium.launch(), s = await b.newPage({ viewport: { width: 1280, height: 720 } }), sh = []; s.on('pageerror', (e) => sh.push(e.message));
  await s.goto('file://' + path.join(www, 'index.html')); await s.waitForTimeout(800);
  await s.evaluate(() => {
    window.requestAnimationFrame = () => 0;   // oyun adım adım yürütülür
    __kabuk.save.rh.includes = () => true;     // öğretici ipuçları oyunu durdurmasın
    window.tus = (...t) => { for (const k of KEYS) KB[k] = t.includes(k) ? 1 : 0; };
    window.kur = (veh) => { newGame(); if (veh) V = mkV({ kind: veh, x: 40 }); else V = null; state = 'play'; enemies = []; prisoners = []; bullets = []; P.inv = 0; if (veh) { P.inV = true; V.occ = true; V.hint = 0; } };
  });
  if (!olc) {
    const kk = await s.evaluate(() => { const o = {}; const say = (veh, dy, el) => { kur(veh); if (veh) V.x = 60; else P.x = 60; tus('fire'); let yok = false, can = veh ? V.hp : P.lives;
        for (let i = 0; i < 160; i++) { if (i === 10) bul(330, GY - 20 + dy, -2.3, 0, 'e', 1, el || 'e', 200); update(); if (i > 10 && !bullets.some((x) => x.f === 'e')) { yok = true; break; } } return { yok, saglam: (veh ? V.hp : P.lives) === can && !P.dead }; };
      o.yaya = say(null, 0); o.kagni = say('kagni', 0); o.kirat = say('kirat', 0); o.boss = say('kagni', 0, 'eb'); o.uzak = say('kagni', -70); return o; });
    for (const [k, v] of Object.entries(kk)) k === 'uzak' ? h(v.saglam && kk[k], 'uzaktan geçen kurşun: araç sağlam') : h(v.yok && v.saglam, `${k}: gelen kurşun havada vuruldu, hasar yok ${JSON.stringify(v)}`);
    const uz = await s.evaluate(() => { kur('kagni'); bullets = []; bul(100, 60, 6.5, 0, 'p', 1, 'm'); bul(160, 100, -2.3, 0, 'e', 1, 'e', 200); for (let i = 0; i < 20; i++) kursunCarpis(), updBullets(); return bullets.filter((x) => x.f === 'e').length; });
    h(uz === 1, 'yakınından geçmeyen kurşun vurulmadı');
    const hizli = await s.evaluate(() => { let v = 0; for (let k = 0; k < 40; k++) { kur(null); P.x = 0; bullets = []; bul(100 + k * 0.25, 100, 6.5, 0, 'p', 1, 'm'); bul(200, 100, -3.1, 0, 'e', 1, 'eb', 200); for (let i = 0; i < 20; i++) updBullets(); if (!bullets.length) v++; } return v; });
    h(hizli === 40, `hızlı kurşunlar birbirinin içinden geçmiyor: ${hizli}/40`);
    for (const veh of ['kagni', 'kirat']) {
      const yon = await s.evaluate((veh) => { const o = {}, dene = (ad, t, hav) => { kur(veh); V.x = 150; if (hav) { V.y = 60; V.vy = 0; } tus(...t, 'fire'); update(); const m = bullets.filter((x) => x.f === 'p').pop(); o[ad] = m ? Math.round(Math.atan2(-m.vy, m.vx) * 180 / Math.PI) : null; };
        dene('ileri', []); dene('geri', ['left']); dene('yukari', ['up']); dene('sagyukari', ['up', 'right']); dene('solyukari', ['up', 'left']); dene('asagi', ['down']); dene('solasagi', ['down', 'left']); dene('havadaasagi', ['down'], true); return o; }, veh);
      const bek = { ileri: -4, geri: -176, yukari: 90, sagyukari: 45, solyukari: 135, asagi: -29, solasagi: -151, havadaasagi: -90 };
      for (const k in bek) { const f = Math.abs(((yon[k] - bek[k] + 540) % 360) - 180); h(yon[k] != null && f <= 5, `${veh} ${k}: ${yon[k]}° (beklenen ${bek[k]}°)`); }
    }
    const er = await s.evaluate(() => { kur('kagni'); V.x = 60; const e = mkE('er', 125); e.act = true; e.cd = 999; enemies = [e]; tus('down', 'fire'); let i = 0; for (; i < 60 && !e.dead; i++) { e.x = 125; update(); } return e.dead ? i : -1; });
    h(er > 0, 'kağnı ↓ ile önündeki piyadeyi vurdu, kare: ' + er);
    const in1 = await s.evaluate(() => { const f = (...t) => { kur('kagni'); V.x = 150; tus(...t.filter((k) => k !== 'jump')); update(); tus(...t); KP.jump = 1; update(); return P.inV; }; return [f('down', 'fire', 'jump'), f('down', 'jump')]; });
    h(in1[0] && !in1[1], `ateş ederken ↓ + zıpla indirmiyor, ateşsiz indiriyor: ${in1}`);
    const pad = await s.evaluate(() => { document.getElementById('pad').style.display = 'block'; const r = (k) => { const q = document.querySelector('#pad [data-k=' + k + ']').getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; }, L = r('left'), R = r('right'), U = r('up'), D = r('down'), cx = (L[0] + R[0]) / 2, cy = (L[1] + R[1]) / 2, t = (x, y) => padTus(x, y).join('+');
      let bos = 0; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI / 2; if (!padTus(cx + Math.cos(a) * 48, cy - Math.sin(a) * 48).length) bos++; }
      const o = { sag: t(...R), yukari: t(...U), sagust: t(cx + 40, cy - 40), solust: t(cx - 40, cy - 40), sagalt: t(cx + 40, cy + 40), solalt: t(cx - 40, cy + 40), orta: t(cx, cy), uzak: t(cx + 160, cy - 160), bos }; document.getElementById('pad').style.display = 'none'; return o; });
    h(pad.sag === 'right' && pad.yukari === 'up' && pad.sagust === 'up+right' && pad.solust === 'up+left' && pad.sagalt === 'down+right' && pad.solalt === 'down+left' && !pad.orta && !pad.uzak && !pad.bos, 'dokunmatik haç tek parmakla sekiz yön ' + JSON.stringify(pad));
    if (fk) for (const [veh, ad, t] of [['kagni', 'ileri', []], ['kagni', 'capraz', ['up', 'right']], ['kagni', 'asagi', ['down']], ['kirat', 'capraz', ['up', 'left']], ['kirat', 'asagi', ['down']]]) { await s.evaluate(([veh, t]) => { kur(veh); V.x = 150; tus(...t, 'fire'); for (let i = 0; i < 24; i++) update(); draw(); }, [veh, t]); await s.screenshot({ path: path.join(fk, veh + '-' + ad + '.png') }); }
  } else {
    // Aynı basit oyuncu: kağnıda sağa ilerler, hep ateş eder, önünde yakın düşman varsa durur. Tohumlu rastgele.
    const r = await s.evaluate(() => { const son = []; for (let t = 1; t <= 40; t++) { let x = t * 7919; Math.random = () => { x = (x * 16807) % 2147483647; return x / 2147483647; };
        newGame(); loadBol(t); V = mkV({ kind: 'kagni', x: 40 }); state = 'play'; P.inV = true; V.occ = true; let i = 0; for (; i < 60 * 90 && P.inV && state === 'play' && !bossOn; i++) { const yak = enemies.some((e) => e.act && !e.dead && e.t !== 'goz' && e.x > V.x && e.x - V.x < 150), goz = enemies.some((e) => e.act && !e.dead && e.t === 'goz' && Math.abs(e.x - V.x) < 60); tus('fire', yak ? '' : 'right', goz ? 'up' : ''); update(); } son.push([i / 60, P.inV ? 1 : 0, V.hp]); } return son; });
    const o = r.map((x) => x[0]).sort((p, q) => p - q), top = r.filter((x) => x[1]).length; console.log(`kağnıda kalma: ortanca ${o[20].toFixed(1)} sn, ortalama ${(o.reduce((p, q) => p + q) / 40).toFixed(1)} sn; kağnıyla bölüm sonuna varan ${top}/40; kalan can ort. ${(r.reduce((p, q) => p + q[2], 0) / 40).toFixed(2)}`);
  }
  h(!sh.length, 'sayfa hatası yok ' + sh.slice(0, 3).join(' | ')); await b.close(); console.log('atis-deneme hata=' + hata); process.exit(hata ? 1 : 0);
})().catch((e) => { console.log('HATA   ' + e.message); process.exit(1); });
