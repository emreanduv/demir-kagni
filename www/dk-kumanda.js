/* Demir Kağnı · Klasik kumanda (Gameboy modu). Legend Heads kumanda.js'inin tarifi, Demir Kağnı'nın tuval oyununa ve
   kağnı ahşabı / bakır kabuğuna uyarlandı (Emre onayı, 1 Aralık 2026).
   - Ayarlar → "Klasik kumanda" (varsayılan kapalı). Açıkken telefon dikse oyun ekranı üstte altın çerçevede, kumanda altta;
     yan çevrilince yön haçı solda, A/B/C sağda. Ekran kumandanın üstündeki kutuyu boşluksuz doldurur, gökyüzü uzar.
   - Oyunda: yön haçı yürür/nişan alır, A ateş, B zıpla, C bomba, MENÜ mola.
   - Menülerde: yön tuşları gezer, A basar, B geri, MENÜ ayarlar. Açık kutularda (ayarlar, yardım, ipucu) A seçili düğmeye basar, B kapatır.
   Ayar yalnız bu cihazda saklanır (demirkagni_kumanda; cihazlar arası eşitlemeye girmez). Bir Mr. Anduv! yapımıdır. */
(() => {
  'use strict';
  if (window.__dkKumanda) return;
  const $ = (id) => document.getElementById(id);
  const ANAHTAR = 'demirkagni_kumanda';
  let gbAcik = false;
  try { gbAcik = !!JSON.parse(localStorage.getItem(ANAHTAR) || '{}').gb; } catch (e) { /* */ }
  const dil = () => { try { return lang === 'en' ? 'en' : 'tr'; } catch (e) { return 'tr'; } };
  const YAZI = {
    tr: { ayar: 'Klasik kumanda', acik: 'Açık', kapali: 'Kapalı', ates: 'ATEŞ', zipla: 'ZIPLA', bomba: 'BOMBA', menu: 'MENÜ', ipucu: 'Klasik kumanda açık: A ateş, B zıpla, C bomba, MENÜ mola. Ayarlar\'dan kapatabilirsin.' },
    en: { ayar: 'Classic controller', acik: 'On', kapali: 'Off', ates: 'FIRE', zipla: 'JUMP', bomba: 'BOMB', menu: 'MENU', ipucu: 'Classic controller on: A fire, B jump, C bomb, MENU pause. Turn it off in Settings.' },
  };
  const y = (k) => YAZI[dil()][k];

  /* ---------- girdi ---------- */
  const YON = ['yukari', 'asagi', 'sol', 'sag'];
  const pad = {}; let onceki = {}, odak = null;
  function bas(t, v) { if (!!pad[t] === v) return; pad[t] = v; if (v && navigator.vibrate) try { navigator.vibrate(8); } catch (e) { /* */ } }

  const gorunur = (el) => !!el && !el.hidden && el.offsetParent !== null && el.getBoundingClientRect().width > 0;
  function aktifKutu() {
    const c = $('dkCoach'); if (gorunur(c) && !c.classList.contains('soft') && gorunur($('dkCoachOk'))) return c;
    for (const id of ['rateBox', 'dkOvTam', 'dkOvHelp', 'dkOvSet']) { const o = $(id); if (o && !o.hidden) return o; }
    return null;
  }
  const dugmeler = (k) => [...k.querySelectorAll('button:not([disabled])')].filter(gorunur);
  const GERI = { dkCoach: '#dkCoachOk', dkOvSet: '#setOk', dkOvHelp: '#hOk', dkOvTam: '#tLater', rateBox: '#rLater' };
  function odakla(b) { document.querySelectorAll('.dk-odak').forEach((x) => x.classList.remove('dk-odak')); odak = b; if (b) b.classList.add('dk-odak'); }
  function odakTasi(k, yon) {
    const l = dugmeler(k); if (!odak || !l.includes(odak)) return odakla(l[0] || null);
    const r0 = odak.getBoundingClientRect(), x0 = r0.left + r0.width / 2, y0 = r0.top + r0.height / 2;
    let en = null, enP = Infinity;
    for (const b of l) { if (b === odak) continue; const r = b.getBoundingClientRect(), dx = r.left + r.width / 2 - x0, dy = r.top + r.height / 2 - y0;
      const ana = yon === 'sag' ? dx : yon === 'sol' ? -dx : yon === 'asagi' ? dy : -dy, yan = yon === 'sag' || yon === 'sol' ? Math.abs(dy) : Math.abs(dx);
      if (ana <= 4) continue; const p = ana + yan * 2.2; if (p < enP) { enP = p; en = b; } }
    if (en) odakla(en);
  }
  function kutuOlay(k, t) {
    if (YON.includes(t)) return odakTasi(k, t);
    if (t === 'a') { const l = dugmeler(k); if (!odak || !l.includes(odak)) return odakla(l[0] || null); odak.click(); return; }
    if (t === 'b' || t === 'menu') { const q = GERI[k.id]; const g = q && k.querySelector(q); if (g && gorunur(g)) g.click(); }
  }
  const OYUN = { yukari: 'up', asagi: 'down', sol: 'left', sag: 'right' };
  function dongu() {
    const kutu = aktifKutu();
    let st = 'title'; try { st = state; } catch (e) { /* */ }
    const yeni = {};
    for (const t of [...YON, 'a', 'b', 'c', 'menu']) yeni[t] = !!pad[t];
    for (const k of ['left', 'right', 'up', 'down', 'fire', 'jump', 'bomb', 'enter']) GBK[k] = 0;
    if (kutu) {
      for (const t in yeni) if (yeni[t] && !onceki[t]) kutuOlay(kutu, t);
      if (!odak || !odak.isConnected || !dugmeler(kutu).includes(odak)) odakla(dugmeler(kutu)[0] || null);
    } else {
      if (odak) odakla(null);
      for (const t of YON) if (yeni[t]) GBK[OYUN[t]] = 1;
      if (st === 'play') { if (yeni.a) GBK.fire = 1; if (yeni.b) GBK.jump = 1; if (yeni.c) GBK.bomb = 1; }
      else {
        if (yeni.a) GBK.enter = 1;
        if (yeni.c && st === 'intro') GBK.bomb = 1;
        if (yeni.b && !onceki.b) try { window.__dkGeri(); } catch (e) { /* */ }
      }
      if (yeni.menu && !onceki.menu && st !== 'lang') try { window.__kabuk.ayarAc(); } catch (e) { /* */ }
    }
    onceki = yeni;
    requestAnimationFrame(dongu);
  }

  /* ---------- kabuk: kağnı ahşabı, bakır halkalar ---------- */
  const stil = document.createElement('style');
  stil.textContent = `
  .dk-gb .dk-odak{outline:3px solid #ffd34a!important;outline-offset:3px}
  body.dk-gb #pad{display:none!important}
  body.dk-gb #rot{display:none!important}
  body.dk-gb{background:#1a0d05}
  .dk-kabuk{position:fixed;inset:0;z-index:0;touch-action:none;-webkit-user-select:none;user-select:none;overflow:hidden;
    background:repeating-linear-gradient(92deg,rgba(255,220,170,.035) 0 2px,transparent 2px 11px),
      repeating-linear-gradient(88deg,rgba(0,0,0,.08) 0 1px,transparent 1px 23px),
      linear-gradient(170deg,#6a3e1e,#4a2a12 55%,#2e180a)}
  .dk-kabuk[hidden]{display:none}
  body.dk-gb #c{z-index:1}
  .dk-cerceve{position:absolute;border:2px solid #f3d58a;border-radius:10px;box-shadow:0 0 0 2px #6b4423,inset 0 0 0 2px #6b4423,inset 0 0 0 4px #c9932e,0 8px 18px rgba(0,0,0,.5);
    background:#140904;pointer-events:none}
  .dk-ad{position:absolute;color:#f3d58a;font:400 15px Bungee,sans-serif;letter-spacing:3px;white-space:nowrap;text-shadow:2px 2px 0 #2a1006,0 0 10px rgba(255,170,60,.35);pointer-events:none}
  .dk-imza{position:absolute;color:#f6e8c8;opacity:.75;font:700 10px Rubik,sans-serif;white-space:nowrap;pointer-events:none}
  .dk-hac{position:absolute;width:130px;height:130px}
  .dk-hac i{position:absolute;background:linear-gradient(#2e2420,#18120e);border:2px solid #c9932e;box-sizing:border-box}
  .dk-hac i.d{left:43px;top:0;width:44px;height:130px;border-radius:9px}
  .dk-hac i.y{left:0;top:43px;width:130px;height:44px;border-radius:9px}
  .dk-hac i.m{left:45px;top:45px;width:40px;height:40px;border:0;border-radius:0;background:#221a16}
  .dk-hac b{position:absolute;width:0;height:0;border:8px solid transparent;opacity:.85}
  .dk-hac .b1{left:57px;top:10px;border-bottom-color:#f3d58a}.dk-hac .b2{left:57px;bottom:10px;border-top-color:#f3d58a}
  .dk-hac .b3{left:10px;top:57px;border-right-color:#f3d58a}.dk-hac .b4{right:10px;top:57px;border-left-color:#f3d58a}
  .dk-hac.on-yukari .b1{border-bottom-color:#ffd34a;opacity:1}.dk-hac.on-asagi .b2{border-top-color:#ffd34a;opacity:1}
  .dk-hac.on-sol .b3{border-right-color:#ffd34a;opacity:1}.dk-hac.on-sag .b4{border-left-color:#ffd34a;opacity:1}
  .dk-dug{position:absolute;width:66px;height:66px;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;
    font:400 24px/1 Bungee,sans-serif;color:#2a1006;border:3px solid #2a1006;box-shadow:0 5px 0 #2a1006,0 0 0 3px rgba(243,213,138,.25)}
  .dk-dug small{font:800 9px Rubik,sans-serif;letter-spacing:1px;margin-top:2px}
  .dk-dug.a{background:radial-gradient(circle at 35% 30%,#ff9a7a,#c0392b 62%)}
  .dk-dug.b{background:radial-gradient(circle at 35% 30%,#fff0b0,#e0a83a 62%)}
  .dk-dug.c{width:48px;height:48px;font-size:17px;background:radial-gradient(circle at 35% 30%,#b8d890,#5e7a34 62%)}
  .dk-dug.c small{font-size:7px}
  .dk-dug.bas{transform:translateY(4px);box-shadow:0 1px 0 #2a1006}
  .dk-menu{position:absolute;padding:7px 22px;border-radius:999px;background:linear-gradient(#9b6a35,#5c3a1a);color:#f6e8c8;border:2px solid #2a1006;
    font:400 12px Bungee,sans-serif;letter-spacing:2px;box-shadow:0 4px 0 #2a1006}
  .dk-menu.bas{transform:translateY(3px);box-shadow:0 1px 0 #2a1006}
  .dk-vida{position:absolute;width:9px;height:9px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ffe6a0,#a06a20);box-shadow:0 1px 0 rgba(0,0,0,.5);pointer-events:none}`;
  document.head.appendChild(stil);

  let kabuk = null, cerceve = null;
  function kabukKur() {
    const k = document.createElement('div');
    k.className = 'dk-kabuk'; k.setAttribute('aria-label', 'Klasik kumanda');
    k.innerHTML = `<div class="dk-cerceve"></div><div class="dk-ad">DEMİR KAĞNI</div>
      <div class="dk-hac"><i class="d"></i><i class="y"></i><i class="m"></i><b class="b1"></b><b class="b2"></b><b class="b3"></b><b class="b4"></b></div>
      <div class="dk-dug b" data-t="b">B<small></small></div><div class="dk-dug a" data-t="a">A<small></small></div><div class="dk-dug c" data-t="c">C<small></small></div>
      <div class="dk-menu" data-t="menu"></div><div class="dk-imza">Bir Mr. Anduv! yapımıdır.</div>
      <div class="dk-vida"></div><div class="dk-vida"></div><div class="dk-vida"></div><div class="dk-vida"></div>`;
    const hac = k.querySelector('.dk-hac');
    const hacYaz = (e) => {
      const r = hac.getBoundingClientRect(), x = e.clientX - (r.left + r.width / 2), yy = e.clientY - (r.top + r.height / 2), o = Math.hypot(x, yy) > 12;
      const d = { yukari: o && yy < -Math.abs(x) * 0.5, asagi: o && yy > Math.abs(x) * 0.5, sol: o && x < -Math.abs(yy) * 0.5, sag: o && x > Math.abs(yy) * 0.5 };
      for (const [t, v] of Object.entries(d)) bas(t, v);
      hac.className = 'dk-hac ' + Object.keys(d).filter((t) => d[t]).map((t) => 'on-' + t).join(' ');
    };
    const hacBirak = () => { for (const t of YON) bas(t, false); hac.className = 'dk-hac'; };
    hac.addEventListener('pointerdown', (e) => { e.preventDefault(); try { hac.setPointerCapture(e.pointerId); } catch (_) { /* */ } hacYaz(e); });
    hac.addEventListener('pointermove', (e) => { if (hac.hasPointerCapture?.(e.pointerId)) hacYaz(e); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => hac.addEventListener(ev, hacBirak));
    k.querySelectorAll('.dk-dug,.dk-menu').forEach((d) => {
      const t = d.dataset.t;
      d.addEventListener('pointerdown', (e) => { e.preventDefault(); try { d.setPointerCapture(e.pointerId); } catch (_) { /* */ } d.classList.add('bas'); bas(t, true); });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => d.addEventListener(ev, () => { d.classList.remove('bas'); bas(t, false); }));
    });
    k.addEventListener('contextmenu', (e) => e.preventDefault());
    document.body.insertBefore(k, document.body.firstChild);
    cerceve = k.querySelector('.dk-cerceve');
    return k;
  }
  function yazilar() {
    if (!kabuk) return;
    kabuk.querySelector('.dk-dug.a small').textContent = y('ates');
    kabuk.querySelector('.dk-dug.b small').textContent = y('zipla');
    kabuk.querySelector('.dk-dug.c small').textContent = y('bomba');
    kabuk.querySelector('.dk-menu').textContent = y('menu');
  }

  /* ---------- yerleşim: JS ile piksel piksel; güvenli alan ölçülerek (iPhone ilk anda 0 bildirebilir) ---------- */
  let prob = null;
  function guvenli() {
    if (!prob) { prob = document.createElement('div'); prob.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)'; document.body.appendChild(prob); }
    const c = getComputedStyle(prob), n = (v) => parseFloat(v) || 0;
    const g = { ust: n(c.paddingTop), sag: n(c.paddingRight), alt: n(c.paddingBottom), sol: n(c.paddingLeft) };
    const dik = innerHeight > innerWidth, ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || window.Capacitor?.getPlatform?.() === 'ios';
    try {
      if (dik && g.ust > 0) localStorage.setItem('demirkagni_kumanda_ust', String(g.ust));
      if (dik && g.ust === 0 && ios) { const k = parseFloat(localStorage.getItem('demirkagni_kumanda_ust')); g.ust = k > 0 ? k : (screen.height >= 812 ? 54 : 20); }
    } catch (e) { /* */ }
    return g;
  }
  const yer = (el, o) => { for (const p of ['left', 'right', 'top', 'bottom', 'transform', 'width', 'height']) el.style[p] = o[p] ?? ''; };
  function yerles() {
    if (!gbAcik || !kabuk) { const sh = $('dkShare'); if (sh) { sh.style.left = ''; sh.style.top = ''; } if (window.__dkAlan) window.__dkAlan(null); return; }
    const vw = innerWidth, vh = innerHeight, g = guvenli(), q = (s) => kabuk.querySelector(s);
    const hac = q('.dk-hac'), A = q('.dk-dug.a'), B = q('.dk-dug.b'), C = q('.dk-dug.c'), ad = q('.dk-ad'), menu = q('.dk-menu'), imza = q('.dk-imza'), vidalar = kabuk.querySelectorAll('.dk-vida');
    let kut;
    if (vh >= vw) {
      const KG = 232, L = 6 + g.sol, R = 6 + g.sag, ust = g.ust + 6;
      const fw = vw - L - R, fh = vh - g.alt - KG - ust - 4;
      yer(cerceve, { left: L + 'px', top: ust + 'px', width: fw - 4 + 'px', height: fh - 4 + 'px' });
      kut = { x: L + 7, y: ust + 7, w: fw - 14, h: fh - 14 };
      const P = ust + fh + 4;
      yer(ad, { left: '50%', top: P + 8 + 'px', transform: 'translateX(-50%) scale(.9)' });
      yer(hac, { left: L + 14 + 'px', top: P + 38 + 'px' });
      yer(A, { right: R + 14 + 'px', top: P + 34 + 'px' });
      yer(B, { right: R + 14 + 78 + 'px', top: P + 70 + 'px' });
      yer(C, { right: R + 28 + 'px', top: P + 112 + 'px' });
      yer(menu, { left: '50%', top: P + 160 + 'px', transform: 'translateX(-50%)' });
      yer(imza, { left: '50%', top: P + 198 + 'px', transform: 'translateX(-50%)' });
      const vy = [P + 12, P + 12, vh - g.alt - 18, vh - g.alt - 18], vx = [L + 6, vw - R - 15, L + 6, vw - R - 15];
      vidalar.forEach((v, i) => yer(v, { left: vx[i] + 'px', top: vy[i] + 'px' }));
    } else {
      // iPhone yan tutulunca ekranın iki kenarındaki ~40 px'te dokunuşu sistem jestleri geciktirir/yutar (çentik, kenardan kaydırma): tuşlar içeri alınır
      const kS = Math.max(g.sol, 40), kG = Math.max(g.sag, 34);
      const S = Math.round(Math.min(205, Math.max(176, vw * 0.21))), L = S + kS, R = S + kG, ust = Math.max(6, g.ust), alt = Math.max(6, g.alt);
      const fw = vw - L - R, fh = vh - ust - alt;
      yer(cerceve, { left: L + 'px', top: ust + 'px', width: fw - 4 + 'px', height: fh - 4 + 'px' });
      kut = { x: L + 7, y: ust + 7, w: fw - 14, h: fh - 14 };
      const ort = vh / 2;
      yer(ad, { left: kS + S / 2 + 'px', top: ust + 6 + 'px', transform: 'translateX(-50%) scale(.72)' });
      yer(hac, { left: kS + (S - 130) / 2 + 'px', top: ort - 65 + 'px' });
      yer(A, { right: kG + 8 + 'px', top: ort - 84 + 'px' });
      yer(B, { right: kG + S - 84 + 'px', top: ort - 16 + 'px' });
      yer(C, { right: kG + 14 + 'px', top: ort + 28 + 'px' });
      yer(menu, { left: kS + S / 2 + 'px', bottom: alt + 8 + 'px', transform: 'translateX(-50%)' });
      yer(imza, { right: kG + S / 2 + 'px', bottom: alt + 10 + 'px', transform: 'translateX(50%)' });
      vidalar.forEach((v, i) => yer(v, { left: (i % 2 ? vw - g.sag - 15 : g.sol + 6) + 'px', top: (i < 2 ? ust + 2 : vh - alt - 11) + 'px' }));
    }
    const sh = $('dkShare'); if (sh) { sh.style.left = kut.x + 6 + 'px'; sh.style.top = kut.y + 6 + 'px'; }
    if (window.__dkAlan) window.__dkAlan(kut);
  }
  function yerlesTekrar() { yerles(); requestAnimationFrame(yerles); [60, 250, 700, 1500, 3000].forEach((t) => setTimeout(yerles, t)); }
  function uygula() {
    if (gbAcik) { if (!kabuk) kabuk = kabukKur(); kabuk.hidden = false; document.body.classList.add('dk-gb'); yazilar(); }
    else { if (kabuk) kabuk.hidden = true; document.body.classList.remove('dk-gb'); odakla(null); }
    yerlesTekrar(); ayarYaz();
  }

  /* ---------- Ayarlar satırı ve "yan çevir" perdesindeki düğme ---------- */
  let ayarDug = null;
  function ayarYaz() { if (ayarDug) ayarDug.textContent = y('ayar') + ': ' + (gbAcik ? y('acik') : y('kapali')); }
  function ayarKur() {
    const g = document.querySelector('#dkOvSet .dk-g'); if (!g || ayarDug) return;
    ayarDug = document.createElement('button'); ayarDug.type = 'button'; ayarDug.id = 'setGb'; ayarDug.className = 'ikinci';
    const muz = $('setMusic'); if (muz && muz.nextSibling) g.insertBefore(ayarDug, muz.nextSibling); else g.appendChild(ayarDug);
    ayarDug.addEventListener('click', (e) => { e.stopPropagation(); degistir(); });
    ayarYaz();
  }
  function degistir() {
    gbAcik = !gbAcik;
    try { localStorage.setItem(ANAHTAR, JSON.stringify({ gb: gbAcik })); } catch (e) { /* */ }
    uygula();
    if (gbAcik) { const t = $('dkToast'); if (t) { t.textContent = y('ipucu'); t.hidden = false; clearTimeout(degistir.t); degistir.t = setTimeout(() => { t.hidden = true; }, 3800); } }
    return gbAcik;
  }
  const rg = $('rotGb'); if (rg) rg.addEventListener('click', (e) => { e.stopPropagation(); if (!gbAcik) degistir(); });
  // dil değişince yazılar
  setInterval(() => { ayarKur(); ayarYaz(); yazilar(); }, 1000);

  addEventListener('resize', yerlesTekrar);
  addEventListener('orientationchange', yerlesTekrar);
  window.visualViewport?.addEventListener('resize', yerlesTekrar);
  window.__dkKumanda = { acik: () => gbAcik, degistir, bas, pad };
  ayarKur(); uygula(); requestAnimationFrame(dongu);
})();
