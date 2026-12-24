'use strict';
// Gezginden gelen ekran yerleşimini gerçek konumlarıyla çizer; alanlar uydurma veriyle dolar.
(function () {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const KISI = ['ÖRNEK KİŞİ BİR', 'ÖRNEK KİŞİ İKİ', 'ÖRNEK KİŞİ ÜÇ', 'ÖRNEK KİŞİ DÖRT'], SIFAT = ['Sanık', 'Müşteki', 'Tanık', 'Müdafii'];
  const ORNEK = [
    [/dosya no|esas no|karar no|sıra|\byıl/, (i) => `2026/${101 + i}`], [/tarih/, (i) => `${String(5 + i * 6).padStart(2, '0')}/11/2026`], [/sıfat/, (i) => SIFAT[i % 4]],
    [/barkod/, (i) => `4000000001${String(101 + i)}`], [/tutar|ücret|bedel|miktar/, () => '300,00 TL'], [/adres/, (i) => `Örnek Mah. ${i + 1}. Sk. No: ${i + 3} Örnek İlçe / ÖRNEK İL`],
    [/t\.?c\.? ?kimlik|kimlik no/, () => '00000000000'], [/birim|mahkeme/, () => 'Örnek İl 1. Asliye Ceza Mahkemesi'], [/dosya tür/, () => 'Ceza Dava Dosyası'],
    [/durum|statü|sonuc|sonuç/, (i) => ['Hazırlandı', 'Gönderildi', 'Tebliğ Edildi', 'İade'][i % 4]], [/evrak/, (i) => ['Gerekçeli Karar', 'Duruşma Davetiyesi', 'Müzekkere', 'İddianame'][i % 4]],
    [/vekil|müdafi/, (i) => `Av. ÖRNEK VEKİL ${i + 1}`], [/kişi|ad[ıi]?\b|soyad|taraf|gönderen|başlatan/, (i) => KISI[i % 4]], [/tür|tip/, () => 'Normal'], [/açıklama|konu|not/, () => 'Örnek açıklama']
  ];
  const deger = (etiket, i) => { const e = String(etiket || '').toLocaleLowerCase('tr'); const k = ORNEK.find(([d]) => d.test(e)); return k ? k[1](i) : ''; };
  const etiketi = (o, x) => o.filter((q) => q[0] === 'l' && q[1] < x[1] && Math.abs(q[2] + q[4] / 2 - x[2] - x[4] / 2) < 12).sort((a, b) => b[1] - a[1])[0]?.[5];

  window.UyapEkranCiz = function (e) {
    const yer = (x) => `left:${x[1]}px;top:${x[2]}px;width:${x[3]}px;height:${x[4]}px`;
    const ic = e.o.map((x, n) => {
      const [t, , , , , ad] = x, ek = x[6] || {}, y = yer(x), kap = ek.p ? ' disabled' : '';
      switch (t) {
        case 'p': return `<div class="ge-kutu" style="${y}"><span>${esc(ad)}</span></div>`;
        case 'l': return `<span class="ge-yazi" style="${y}">${esc(ad)}</span>`;
        case 'b': return `<button type="button" class="uyap-btn ge" style="${y}"${kap}${ad ? '' : ' aria-label="Simge düğmesi"'}>${esc(ad)}</button>`;
        case 'k': return `<button type="button" class="ge ge-sekme${ek.i ? ' secili' : ''}" style="${y}">${esc(ad)}</button>`;
        case 'c': case 'r': return `<label class="ge-yazi" style="${y}"><input type="${t === 'c' ? 'checkbox' : 'radio'}" name="ge-${n}"${ek.i ? ' checked' : ''}${kap}> ${esc(ad)}</label>`;
        case 't': { const et = etiketi(e.o, x); let d = deger(et, 0); if (/^2026\/\d+$/.test(d)) d = d.split('/')[e.o.some((q) => q !== x && q[0] === 't' && q[1] < x[1] && x[1] - q[1] - q[3] < 40 && Math.abs(q[2] - x[2]) < 12) ? 1 : 0]; d = esc(d); return x[4] > 40 ? `<textarea class="uyap-input ge" style="${y}" aria-label="${esc(et || 'Alan')}"${kap}></textarea>` : `<input class="uyap-input ge" style="${y}" aria-label="${esc(et || 'Alan')}" value="${d}"${kap}>`; }
        case 's': { const et = etiketi(e.o, x), d = ek.d || deger(et, 0); return `<select class="uyap-select ge" style="${y}" aria-label="${esc(et || 'Seçim')}"${kap}><option>${esc(d)}</option></select>`; }
        case 'g': { const s = ek.s || []; if (!s.length) return `<div class="ge-bos" style="${y}"></div>`; const sat = Math.max(1, Math.min(4, Math.floor((x[4] - 22) / 24))); return `<div class="ge-tablo" style="${y}"><table class="uyap-table"><thead><tr>${s.map((b) => `<th>${esc(b)}</th>`).join('')}</tr></thead><tbody>${Array.from({ length: sat }, (_, i) => `<tr>${s.map((b) => `<td>${esc(deger(b, i))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; }
        default: return `<div class="ge-bos" style="${y}"></div>`;
      }
    });
    return `<div class="ge-kaydir"><div class="ge-alan" style="width:${e.en}px;height:${e.boy}px">${ic.join('')}</div></div>`;
  };

  // Menüye yerleştir: aynı adlı madde varsa artık bu ekranı açar, yoksa kendi menüsüne eklenir.
  const M = window.UYAP_SEED?.MENUS || [], duz = (s) => s.toLocaleLowerCase('tr').trim();
  for (const e of window.UYAP_EKRANLAR || []) {
    const kok = (e.yol || 'Genel-Ortak(X)').split(' › ')[0], m = M.find((x) => duz(x.label) === duz(kok)) || M.find((x) => /^Genel-Ortak/.test(x.label)); if (!m) continue;
    const var_ = m.items.find((x) => x.label && duz(x.label) === duz(e.ad)); if (var_) var_.action = 'tab:ge_' + e.kod; else m.items.push({ label: e.ad, action: 'tab:ge_' + e.kod });
  }
})();
