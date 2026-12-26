// Oyun kolu denemesi: oyun yalnız (taklit) kolla açılıştan savaşa kadar oynanır; fare ve klavye kullanılmaz.
// Kullanım: node araclar/oyun-kolu-deneme.cjs [görüntü klasörü]
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const cikti = process.argv[2]; let hata = 0; const h = (ok, m) => { console.log((ok ? 'tamam  ' : 'HATA   ') + m); if (!ok) hata++; };
const D = { a: 0, b: 1, x: 2, y: 3, lb: 4, rb: 5, lt: 6, rt: 7, geri: 8, start: 9, yuk: 12, asa: 13, sol: 14, sag: 15 };
(async () => {
  const b = await chromium.launch(), s = await b.newPage({ viewport: { width: 1280, height: 720 } }), sh = []; s.on('pageerror', (e) => sh.push(e.message));
  await s.addInitScript(() => { const g = { connected: true, id: 'deneme', index: 0, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; window.__kol = g; navigator.getGamepads = () => [g]; });
  await s.goto('file://' + path.join(__dirname, '..', 'www', 'index.html')); await s.waitForTimeout(1200);
  const tut = (t, v) => s.evaluate(([i, v]) => { __kol.buttons[i] = { pressed: !!v, value: v }; }, [D[t], v]);
  const bas = async (t, ms = 140) => { await tut(t, 1); await s.waitForTimeout(ms); await tut(t, 0); await s.waitForTimeout(170); };
  const odak = () => s.evaluate(() => { const o = document.querySelector('.kol-odak'); return o ? o.id || o.textContent.trim().slice(0, 20) : null; });
  const foto = (n) => cikti && s.screenshot({ path: path.join(cikti, n + '.png') });
  if (cikti) fs.mkdirSync(cikti, { recursive: true });
  const st = () => s.evaluate(() => state), ac = (id) => s.evaluate((i) => !document.getElementById(i).hidden, id);
  const git = async (id) => { for (let i = 0; i < 14 && await s.evaluate(() => (btns[msel % btns.length] || {}).id) !== id; i++) await bas('asa'); };
  h(await st() === 'lang', 'açılış dil sorusu'); await bas('a', 80); h(await st() === 'title', 'dil A ile seçildi, ana menü: ' + await st()); await foto('menu');
  await bas('start'); h(await ac('dkOvSet'), 'Start ayarları açtı'); h(await odak() === 'setLang', 'ayarlarda odak: ' + await odak()); await foto('ayar');
  for (let i = 0; i < 6 && await odak() !== 'setHelp'; i++) await bas('asa'); h(await odak() === 'setHelp', 'yön haçıyla Nasıl Oynanır: ' + await odak());
  await bas('a'); h(await ac('dkOvHelp') && await odak() === 'hOk', 'Nasıl Oynanır açıldı, odak: ' + await odak()); await foto('yardim');
  await s.setViewportSize({ width: 960, height: 440 }); await s.waitForTimeout(250);   // 720'de metin sığıyor; kaydırma alçak ekranda denenir
  const ust = await s.evaluate(() => document.querySelector('#dkOvHelp .dk-p').scrollTop); await bas('asa', 900); const alt = await s.evaluate(() => document.querySelector('#dkOvHelp .dk-p').scrollTop); h(ust === 0 && alt > 60, `yardım metni kolla kayıyor: ${ust} → ${alt}`);
  await s.setViewportSize({ width: 1280, height: 720 });
  await bas('b'); h(await ac('dkOvSet') && !(await ac('dkOvHelp')), 'B yardımı kapattı'); await bas('b'); h(!(await ac('dkOvSet')) && await st() === 'title', 'B ayarları kapattı, menüde kaldı: ' + await st());
  const ids = await s.evaluate(() => btns.map((x) => x.id)); console.log('       menü: ' + ids.join(', '));
  await bas('a'); console.log('       ilk düğme → ' + await st());
  if (await st() === 'mlist') { await bas('b'); h(await st() === 'title', 'bölüm listesinden B ile geri'); await bas('a'); }
  if (await st() === 'select') { await bas('b'); h(await st() !== 'select', 'kahraman seçiminden B ile geri: ' + await st()); }
  for (let i = 0; i < 25 && await st() !== 'play'; i++) { await bas(await st() === 'card' ? 'sag' : 'a', 80); await s.waitForTimeout(250); }
  h(await st() === 'play', 'yalnız A ile savaşa girildi: ' + await st());
  const x0 = await s.evaluate(() => P.x); await bas('sag', 900); h(await s.evaluate(() => P.x) > x0 + 20, 'sağ: kahraman yürüdü');
  await tut('a', 1); await s.waitForTimeout(120); const yer = await s.evaluate(() => P.onG); await tut('a', 0); h(!yer, 'A zıplattı'); await s.waitForTimeout(700);
  await tut('rt', 1); await s.waitForTimeout(100); h(await s.evaluate(() => P.shootT > 0 || bullets.length > 0), 'RT ateş etti'); await tut('rt', 0); await foto('savas');
  await s.evaluate(() => __kabuk.showTip('esir')); await s.waitForTimeout(200); h(await odak() === 'dkCoachOk', 'ipucu kartında odak Tamam: ' + await odak()); await bas('a'); h(!(await s.evaluate(() => __kabuk.coachOn)), 'A ipucunu kapattı');
  await bas('start'); h(await ac('dkOvSet') && await odak() === 'dkResume', 'Start mola: ' + await odak()); await foto('mola'); await bas('a'); h(!(await ac('dkOvSet')) && await st() === 'play', 'A ile devam');
  await bas('start'); await bas('sag'); h(await odak() === 'dkHome', 'Ana menü düğmesi: ' + await odak()); await bas('a', 400); h(await st() === 'title', 'ana menüye dönen A yeni oyun başlatmadı: ' + await st());
  h(!sh.length, 'sayfa hatası yok ' + sh.slice(0, 3).join(' | ')); await b.close(); console.log('oyun-kolu-deneme hata=' + hata); process.exit(hata ? 1 : 0);
})().catch((e) => { console.log('HATA   ' + e.message); process.exit(1); });
