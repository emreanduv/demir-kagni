// Demir Kağnı: İstiklal Yolu'ndan haberler (G109; çekirdek bildirim-ortak.js)
BildirimOrtak.kur({
  urun: 'demirkagni',
  dil: () => { try { return lang === 'en' ? 'en' : 'tr'; } catch (e) { return 'tr'; } },
  mesajlar: {
    tr: [
      ['İnebolu’ya gemi yanaştı', 'Cephane sandıkları iskelede. Kağnılar yola çıkmayı bekliyor.'],
      ['Ilgaz’da kar', 'Geçit tipiye kapanmadan aşılmalı. Kağnı kolu hazır.'],
      ['Karagöz’den haber', '“Hacivat yine yolu kısaltacağım diye bizi dağa çıkardı!” Konvoy seni bekliyor.'],
      ['Menzil hanında mola', 'Öküzler dinlendi, tekerlere yağ çekildi. Kastamonu yolu açık.'],
      ['Cepheden haber', 'Mermi sandıkları bekleniyor. Her kağnı bir umut taşıyor.'],
      ['Sabah ayazı', 'Kağnı tekerleri gıcırdıyor, yol uzun. Perde açılmak üzere.'],
      ['Köprü onarıldı', 'Köylüler gece boyunca çalıştı. Kol artık dereyi geçebilir.']
    ],
    en: [
      ['A ship docked at İnebolu', 'The ammunition crates are on the pier. The ox-carts are ready to set off.'],
      ['Snow on Ilgaz', 'The pass must be crossed before the blizzard closes it. The cart column is ready.'],
      ['Word from Karagöz', '“Hacivat took a shortcut and led us up a mountain again!” The convoy is waiting.'],
      ['A rest at the inn', 'The oxen rested and the wheels are greased. The Kastamonu road is open.'],
      ['News from the front', 'The ammunition crates are awaited. Every cart carries hope.'],
      ['Morning frost', 'The cart wheels creak and the road is long. The curtain is about to rise.'],
      ['The bridge is repaired', 'The villagers worked all night. The column can cross the stream now.']
    ]
  },
  ayarSatiri: '#setHelp',
  silDugmesi: '#setErase',
  kayitAnahtari: /^demirkagni_v1$/,
  renk: { zemin: '#1c1611', yazi: '#f2e8d6', vurgu: '#d39a3c' }
});
if (window.Vitrin) /* Vitrin (P06): Diğer oyunlarımız */ Vitrin.kur({ urun: 'demirkagni', dil: () => { try { return lang === 'en' ? 'en' : 'tr'; } catch (e) { return 'tr'; } }, ayarSatiri: '#setHelp', renk: { zemin: '#1c1611', yazi: '#f2e8d6', vurgu: '#d39a3c' } });
