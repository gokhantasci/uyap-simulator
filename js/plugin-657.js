/* 657 Araçları Eklentisi v2.2.0 — G:\uyapData (CEZAWeb) / 657-Uyap-Menu.jar web karşılığı
 * Çevrimdışı 205 adet 2024–2035 resmî tatil + resmî tebligat tarifesi + dosya bazlı not/hatırlatma. */
(function (window) {
  'use strict';

  const VERSION = '2.2.0';
  const STORE_KEY = 'uyap_657_store_v1';
  const DAYS_TR = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  const SURE_ROWS = [
    ['Ceza — İstinaf başvurusu', '2 Hafta', '5271 sayılı CMK m. 273', '7499 SK. sonrası tebliğ/tefhimden itibaren'],
    ['Ceza — Temyiz başvurusu', '2 Hafta', '5271 sayılı CMK m. 291', '7499 SK. sonrası tebliğ/tefhimden itibaren'],
    ['Ceza — Basit yargılama itirazı', '2 Hafta', '5271 sayılı CMK m. 252', 'Tebliğden itibaren genel hükümlere geçiş'],
    ['Ceza — Hâkim / mahkeme kararına itiraz', '2 Hafta', '5271 sayılı CMK m. 268', 'Öğrenmeden itibaren (7499 SK. sonrası)'],
    ['Ceza — Adli tatil uzaması', '3 Gün (03.09)', '5271 sayılı CMK m. 331/4', '20 Temmuz – 31 Ağustos arası son günler'],
    ['Ceza — Yarım gün (arefe) tatili', 'Ertesi gün', 'Yargıtay CGK 2020/255 E.', '22.06.2022 tarih, 2022/365 K. ilamı'],
    ['Hukuk — İstinaf başvurusu', '2 Hafta', '6100 sayılı HMK m. 345', 'Tebliğden itibaren'],
    ['Hukuk — Temyiz başvurusu', '2 Hafta', '6100 sayılı HMK m. 361', 'Tebliğden itibaren'],
    ['Hukuk — Adli tatil uzaması', '1 Hafta', '6100 sayılı HMK m. 104', '07.09 (güvenli pratik) / 08.09 (bazı HGK)'],
    ['Elektronik tebligat (UETS)', '+5 Gün', '7201 sayılı TK m. 7/a', 'Ulaştığı tarihi izleyen 5. günün sonunda'],
    ['İdari yargı — İptal/Tam yargı (genel)', '60 Gün', '2577 sayılı İYUK m. 7', 'Özel kanunlarda 30/15 gün olabilir'],
    ['İdari yargı — İstinaf / Temyiz', '30 Gün', '2577 sayılı İYUK m. 45–46', 'Tebliğden itibaren (ivedi yargıda farklı)'],
    ['Vergi mahkemesi — Dava açma', '30 Gün', '2577 sayılı İYUK m. 7', 'Tebliğden itibaren']
  ];

  const PRESETS = [
    { label: 'Özel süre', count: null },
    { label: '2 Hafta — CMK İstinaf/Temyiz/İtiraz (7499 SK.)', count: 2, unit: 'hafta', rejim: 'ceza' },
    { label: '7 Gün — CMK Eski / Kısa İtiraz', count: 7, unit: 'gun', rejim: 'ceza' },
    { label: '15 Gün — Takvim/Tatil Uzamalı', count: 15, unit: 'gun', rejim: 'ceza' },
    { label: '2 Hafta — HMK İstinaf/Temyiz', count: 2, unit: 'hafta', rejim: 'hukuk' },
    { label: '30 Gün — İYUK / Genel', count: 30, unit: 'gun', rejim: 'hukuk' }
  ];

  function parseIso(str) {
    if (!str) return null;
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(str).trim());
    if (!m) return null;
    const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    if (d.getFullYear() !== Number(m[1]) || d.getMonth() !== Number(m[2]) - 1 || d.getDate() !== Number(m[3])) return null;
    d.setHours(0, 0, 0, 0);
    return d;
  }

  function toIso(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function fmtDots(d) {
    return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`;
  }

  function trDateToIso(str) {
    const m = /(\d{2})[./-](\d{2})[./-](\d{4})/.exec(String(str || ''));
    return m ? `${m[3]}-${m[2]}-${m[1]}` : null;
  }

  function addDays(d, n) {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    x.setDate(x.getDate() + n);
    return x;
  }

  function addMonths(d, n) {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const targetDay = x.getDate();
    x.setDate(1);
    x.setMonth(x.getMonth() + n);
    const maxDay = new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate();
    x.setDate(Math.min(targetDay, maxDay));
    return x;
  }

  function inAdliTatil(d) {
    const y = d.getFullYear();
    const bas = new Date(y, 6, 20);
    const bit = new Date(y, 7, 31);
    return d >= bas && d <= bit;
  }

  function getHolidays() {
    return window.UYAP_TATILLER || {};
  }

  function esc(v) {
    return String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function calculate(opts) {
    const giris = parseIso(opts.dateIso);
    if (!giris) return null;
    const count = Math.max(1, parseInt(opts.count, 10) || 1);
    const unit = opts.unit || 'hafta';
    const rejim = opts.rejim === 'hukuk' ? 'hukuk' : 'ceza';
    const uets = Boolean(opts.uets);
    const adliIslesin = Boolean(opts.adliIslesin);
    const today = parseIso(opts.todayIso) || (() => { const t = new Date(); t.setHours(0, 0, 0, 0); return t; })();
    const tatiller = getHolidays();
    const notes = [];
    const seen = new Set();
    const addNote = (msg) => { if (!seen.has(msg)) { seen.add(msg); notes.push(msg); } };

    let teblig = new Date(giris.getFullYear(), giris.getMonth(), giris.getDate());
    if (uets) {
      teblig = addDays(giris, 5);
      addNote(`e-Tebligat (TK m. 7/a): ${fmtDots(giris)} tarihinde UETS'e ulaşan tebligat, 5. günün sonunda (${fmtDots(teblig)}) yapılmış sayılır.`);
    }

    if (adliIslesin) {
      addNote('Adli tatilde süreler işler seçeneği açık: 20 Temmuz – 31 Ağustos normal gün sayıldı.');
    } else if (inAdliTatil(teblig)) {
      const y = teblig.getFullYear();
      const eylul1 = new Date(y, 8, 1);
      addNote(`${fmtDots(teblig)} günü adli tatil dönemine (20.07–31.08) rastladığından tebliğ tarihi ${fmtDots(eylul1)} olarak esas alındı.`);
      teblig = eylul1;
    }

    let son = unit === 'hafta' ? addDays(teblig, 7 * count) : unit === 'ay' ? addMonths(teblig, count) : addDays(teblig, count);
    const hamSon = new Date(son.getFullYear(), son.getMonth(), son.getDate());

    for (let iter = 0; iter < 30; iter++) {
      let shifted = false;
      if (!adliIslesin && inAdliTatil(son)) {
        const y = son.getFullYear();
        if (rejim === 'hukuk') {
          const guvenli = new Date(y, 8, 7);
          addNote(`${fmtDots(son)} günü adli tatile rastladığından HMK m. 104 uyarınca 1 hafta uzama ile güvenli son gün ${fmtDots(guvenli)} (bazı Yargıtay HGK kararlarında 08.09.${y}) olarak hesaplandı.`);
          son = guvenli;
        } else {
          const uzamis = new Date(y, 8, 3);
          addNote(`${fmtDots(son)} günü adli tatile rastladığından CMK m. 331/4 uyarınca adli tatil bitiminden itibaren 3 gün uzatılarak ${fmtDots(uzamis)} oldu.`);
          son = uzamis;
        }
        shifted = true;
      }

      const dow = son.getDay();
      if (dow === 6) {
        addNote(`${fmtDots(son)} günü Cumartesi olduğundan ${rejim === 'hukuk' ? 'HMK m. 93/1' : 'CMK m. 39/4'} uyarınca ilk iş gününe uzatıldı.`);
        son = addDays(son, 2);
        shifted = true;
      } else if (dow === 0) {
        addNote(`${fmtDots(son)} günü Pazar olduğundan ${rejim === 'hukuk' ? 'HMK m. 93/1' : 'CMK m. 39/4'} uyarınca ilk iş gününe uzatıldı.`);
        son = addDays(son, 1);
        shifted = true;
      }

      const hol = tatiller[toIso(son)];
      if (hol) {
        const [tur, ad] = hol;
        if (tur === 2 && rejim === 'ceza') {
          addNote(`${fmtDots(son)} günü ${ad} (yarım gün) olduğundan Yargıtay CGK 22.06.2022, 2020/255 E. - 2022/365 K. uyarınca ertesi güne uzatıldı.`);
        } else if (tur === 2) {
          addNote(`${fmtDots(son)} günü ${ad} (yarım gün) olduğundan HMK m. 93/1 uyarınca ilk iş gününe uzatıldı.`);
        } else {
          addNote(`${fmtDots(son)} günü ${ad} (resmî tatil) olduğundan ${rejim === 'hukuk' ? 'HMK m. 93/1' : 'CMK m. 39/4'} uyarınca ertesi güne uzatıldı.`);
        }
        son = addDays(son, 1);
        shifted = true;
      }
      if (!shifted) break;
    }

    if (!notes.length) notes.push('Süre sonu hafta sonu, resmî tatil veya adli tatile rastlamamaktadır.');
    const kesin = addDays(son, 1);
    const kalan = Math.round((kesin.getTime() - today.getTime()) / 86400000);
    const durum = kalan === 0 ? 'BUGÜN' : kalan > 0 ? `${kalan} gün sonra` : `${Math.abs(kalan)} gün önce doldu`;

    const summary = [
      `657.com.tr — Kesinleşme Süre Hesabı (v${VERSION})`,
      `Usul: ${rejim === 'hukuk' ? 'Hukuk (HMK m. 93/1, 104)' : 'Ceza (CMK m. 39/4, 331/4)'}`,
      `${uets ? 'UETS Ulaşma Tarihi' : 'Tebliğ Tarihi'}: ${fmtDots(giris)} (${DAYS_TR[giris.getDay()]})`,
      ...(toIso(teblig) !== toIso(giris) ? [`Esas Tebliğ Tarihi: ${fmtDots(teblig)} (${DAYS_TR[teblig.getDay()]})`] : []),
      `Son İşlem Günü: ${fmtDots(son)} (${DAYS_TR[son.getDay()]})`,
      `Kesinleşme Tarihi: ${fmtDots(kesin)} (${DAYS_TR[kesin.getDay()]}) — ${durum}`,
      '',
      'Gerekçeler:',
      ...notes.map(n => `• ${n}`),
      '',
      'Not: Nihai hukuki değerlendirme dosya kapsamına göre mahkeme/savcılık takdirindedir.'
    ].join('\n');

    return {
      girisIso: toIso(giris), girisFmt: fmtDots(giris), girisGun: DAYS_TR[giris.getDay()],
      tebligIso: toIso(teblig), tebligFmt: fmtDots(teblig), tebligGun: DAYS_TR[teblig.getDay()],
      hamSonIso: toIso(hamSon),
      sonIso: toIso(son), sonFmt: fmtDots(son), sonGun: DAYS_TR[son.getDay()],
      kesinIso: toIso(kesin), kesinFmt: fmtDots(kesin), kesinGun: DAYS_TR[kesin.getDay()],
      kalan, durum, rejim, uets, notes, summary
    };
  }

  function showPluginModal(opts) {
    const dlg = document.getElementById('uyap-dialog');
    const titleEl = document.getElementById('uyap-dialog-title');
    const bodyEl = document.getElementById('uyap-dialog-body');
    const footerEl = document.getElementById('uyap-dialog-footer');
    if (!dlg) return null;
    titleEl.textContent = opts.title || '657 Araçları';
    bodyEl.innerHTML = opts.bodyHtml || '';
    footerEl.innerHTML = '';
    (opts.buttons || [{ label: 'Kapat', cls: 'uyap-btn uyap-btn-primary', onClick: () => dlg.close('close') }]).forEach(b => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = b.cls || 'uyap-btn';
      btn.id = b.id || '';
      btn.textContent = b.label;
      btn.addEventListener('click', () => {
        if (b.onClick) b.onClick(dlg);
        else dlg.close('close');
      });
      footerEl.appendChild(btn);
    });
    if (opts.onMount) opts.onMount(dlg, bodyEl, footerEl);
    if (!dlg.open) dlg.showModal();
    return dlg;
  }

  function openKesinlesmeDialog(prefill, sourceLabel) {
    const holidayCount = Object.keys(getHolidays()).length;
    const initDate = (prefill && (parseIso(prefill.dateIso) ? prefill.dateIso : trDateToIso(prefill.dateIso))) || toIso(new Date());
    const initUets = Boolean(prefill && prefill.uets);
    const sourceBadge = sourceLabel ? `<div class="k657-src-note">Aktarılan kayıt: <strong>${esc(sourceLabel)}</strong></div>` : '';

    showPluginModal({
      title: `657 Kesinleşme Zaman Hesaplayıcı v${VERSION} — Eklenti Önizleme`,
      bodyHtml: `
        ${sourceBadge}
        <fieldset class="uyap-group k657-group">
          <legend>Hesaplama Bilgileri</legend>
          <div class="k657-form">
            <label for="k657-preset">Hazır Şablon:</label>
            <select id="k657-preset" class="uyap-select k657-span3">
              ${PRESETS.map((p, i) => `<option value="${i}"${i === 1 ? ' selected' : ''}>${esc(p.label)}</option>`).join('')}
            </select>

            <label for="k657-date">Tebliğ Tarihi:</label>
            <input type="date" id="k657-date" class="uyap-input" value="${esc(initDate)}">
            <div class="k657-quick-btns k657-span2">
              <button type="button" class="uyap-btn k657-mini" data-shift="-7">-1H</button>
              <button type="button" class="uyap-btn k657-mini" data-shift="-1">-1G</button>
              <button type="button" class="uyap-btn k657-mini" data-today="1">Bugün</button>
              <button type="button" class="uyap-btn k657-mini" data-shift="1">+1G</button>
              <button type="button" class="uyap-btn k657-mini" data-shift="7">+1H</button>
            </div>

            <label for="k657-count">Süre:</label>
            <input type="number" id="k657-count" class="uyap-input" min="1" max="3650" value="2">
            <select id="k657-unit" class="uyap-select k657-span2">
              <option value="gun">Gün</option>
              <option value="hafta" selected>Hafta</option>
              <option value="ay">Ay</option>
            </select>

            <label for="k657-rejim">Usul / Kanun:</label>
            <select id="k657-rejim" class="uyap-select k657-span3">
              <option value="ceza" selected>Ceza (CMK m. 39/4, 331/4)</option>
              <option value="hukuk">Hukuk (HMK m. 93/1, 104)</option>
            </select>

            <div class="k657-flags k657-span4">
              <label class="k657-chk"><input type="checkbox" id="k657-uets"${initUets ? ' checked' : ''}> e-Tebligat (UETS — TK m. 7/a, +5 gün)</label>
              <label class="k657-chk"><input type="checkbox" id="k657-adli"> Adli tatilde süreler işlesin (İcra / İstisna)</label>
            </div>
          </div>
        </fieldset>

        <fieldset class="uyap-group k657-group" style="margin-top:8px">
          <legend>Hesaplama Sonucu</legend>
          <div id="k657-headline" class="k657-headline">—</div>
          <div id="k657-meta" class="k657-meta"> </div>
          <textarea id="k657-notes" class="uyap-textarea k657-notes" readonly rows="5" aria-label="Uzatma Gerekçeleri"></textarea>
        </fieldset>
        <div class="k657-foot-info" id="k657-info">Çevrimdışı tatil verisi: <strong>${holidayCount}</strong> benzersiz kayıt (2024–2035, 2429 SK.) · Kaynak: <code>657-Uyap-Menu.jar v${VERSION}</code> · Kısayol: <kbd>Ctrl+Alt+K</kbd></div>
      `,
      buttons: [
        { label: 'Hesapla', id: 'k657-calc', cls: 'uyap-btn uyap-btn-primary', onClick: () => {} },
        { label: 'Özeti Kopyala', id: 'k657-copy', cls: 'uyap-btn', onClick: () => {} },
        { label: 'Süre Tablosu', id: 'k657-ref', cls: 'uyap-btn', onClick: () => openSureTablosuDialog() },
        { label: 'Kapat', id: 'k657-close', cls: 'uyap-btn' }
      ],
      onMount: (dlg, body) => {
        let lastRes = null;
        const preset = body.querySelector('#k657-preset');
        const dateEl = body.querySelector('#k657-date');
        const countEl = body.querySelector('#k657-count');
        const unitEl = body.querySelector('#k657-unit');
        const rejimEl = body.querySelector('#k657-rejim');
        const uetsEl = body.querySelector('#k657-uets');
        const adliEl = body.querySelector('#k657-adli');
        const headEl = body.querySelector('#k657-headline');
        const metaEl = body.querySelector('#k657-meta');
        const notesEl = body.querySelector('#k657-notes');
        const infoEl = body.querySelector('#k657-info');

        function recalc() {
          const r = calculate({
            dateIso: dateEl.value,
            count: countEl.value,
            unit: unitEl.value,
            rejim: rejimEl.value,
            uets: uetsEl.checked,
            adliIslesin: adliEl.checked
          });
          lastRes = r;
          if (!r) {
            headEl.textContent = 'Geçerli tarih girin.';
            headEl.className = 'k657-headline is-overdue';
            metaEl.textContent = '';
            notesEl.value = '';
            return;
          }
          headEl.textContent = `${r.kesinFmt} (${r.kesinGun}) — ${r.durum}`;
          headEl.className = 'k657-headline ' + (r.kalan < 0 ? 'is-overdue' : r.kalan === 0 ? 'is-today' : 'is-future');
          metaEl.textContent = `Esas Tebliğ: ${r.tebligFmt} (${r.tebligGun})   |   Son İşlem Günü: ${r.sonFmt} (${r.sonGun})`;
          notesEl.value = r.notes.map(n => `• ${n}`).join('\n');
        }

        preset.addEventListener('change', () => {
          const p = PRESETS[Number(preset.value)];
          if (p && p.count) {
            countEl.value = String(p.count);
            unitEl.value = p.unit;
            rejimEl.value = p.rejim;
            recalc();
          }
        });
        body.querySelectorAll('[data-shift]').forEach(b => b.addEventListener('click', () => {
          const cur = parseIso(dateEl.value) || new Date();
          dateEl.value = toIso(addDays(cur, Number(b.dataset.shift)));
          recalc();
        }));
        body.querySelector('[data-today]').addEventListener('click', () => {
          dateEl.value = toIso(new Date());
          recalc();
        });
        [dateEl, countEl, unitEl, rejimEl, uetsEl, adliEl].forEach(el => {
          el.addEventListener('input', recalc);
          el.addEventListener('change', recalc);
        });
        dlg.querySelector('#k657-calc').onclick = recalc;
        dlg.querySelector('#k657-copy').onclick = async () => {
          if (!lastRes) return;
          try {
            await navigator.clipboard.writeText(lastRes.summary);
            infoEl.innerHTML = `<strong>Özet panoya kopyalandı</strong> (${esc(lastRes.kesinFmt)}).`;
          } catch (_) {
            notesEl.value = lastRes.summary;
            notesEl.select();
            infoEl.textContent = 'Özet metni seçildi; Ctrl+C ile kopyalayabilirsiniz.';
          }
        };
        recalc();
      }
    });
  }

  function openSureTablosuDialog() {
    showPluginModal({
      title: '657 Hızlı Yargı Süreleri Tablosu',
      bodyHtml: `
        <div class="table-scroll" style="max-height:52vh">
          <table class="uyap-table" style="min-width:620px">
            <thead><tr><th>İşlem / Kanun Yolu</th><th>Süre</th><th>Dayanak</th><th>Not</th></tr></thead>
            <tbody>
              ${SURE_ROWS.map(r => `<tr><td class="cell-bold">${esc(r[0])}</td><td class="cell-center">${esc(r[1])}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
        <p style="margin:8px 0 0;font-size:10.5px;color:#475569">Kaynak: <a href="https://www.mevzuat.gov.tr/" target="_blank" rel="noopener">mevzuat.gov.tr</a> — Özet bilgilendirme amaçlıdır; istisna ve özel usul hükümlerini dosyadan kontrol edin.</p>
      `,
      buttons: [
        { label: '← Kesinleşme Hesaplayıcı', cls: 'uyap-btn uyap-btn-primary', onClick: () => openKesinlesmeDialog() },
        { label: 'Kapat', cls: 'uyap-btn' }
      ]
    });
  }

  function openEklentiHaritasiDialog() {
    showPluginModal({
      title: 'G:\\uyapData (CEZAWeb) — 657 Eklenti Mimarisi Haritası',
      bodyHtml: `
        <p style="margin-top:0"><strong>657-Uyap-Menu.jar v${VERSION}</strong> masaüstü eklentisi ile bu simülatördeki <strong>657 Araçları</strong> menüsü aynı istemci-taraflı kanca modelini kullanır:</p>
        <div class="table-scroll" style="max-height:46vh">
          <table class="uyap-table" style="min-width:560px">
            <thead><tr><th>UYAP Bileşeni</th><th>Gerçek JAR / Sınıf</th><th>Güvenli Eklenti Kancası</th></tr></thead>
            <tbody>
              <tr><td class="cell-bold">CEZAWeb Ana Çerçeve</td><td><code>CEZAFORMAINFRAME.jar</code> / <code>UyapAnaEkran</code></td><td><code>-javaagent</code> girişi, pencere açılışında algılama</td></tr>
              <tr><td class="cell-bold">Üst Menü Çubuğu</td><td><code>library_client.jar</code> / <code>UyapJMenuBar</code></td><td>İdempotent <strong>657 Araçları</strong> JMenu + <code>Ctrl+Alt+K</code></td></tr>
              <tr><td class="cell-bold">Araç Çubuğu</td><td><code>menu_top.xml</code> (18 düğme) / <code>UyapTopToolBar</code></td><td>Hesaplayıcı ve hızlı yerel kısayollar</td></tr>
              <tr><td class="cell-bold">Doküman Editörü</td><td><code>editor.jar</code> / Flamingo <code>JRibbonFrame</code></td><td>Flamingo <strong>657 Araçları</strong> sekmesi</td></tr>
              <tr><td class="cell-bold">Dokunulmaz Katman</td><td><code>EImzaAPI.jar</code>, oturum &amp; yetki</td><td>Kesinlikle müdahale edilmez (salt okunur / yerel)</td></tr>
            </tbody>
          </table>
        </div>
        <p style="margin:8px 0 0;font-size:10.5px;color:#334155">Bu simülatörde doğrudan deneyebileceğiniz canlı özellik: <strong>PTT den Tebligat/Gönderi Sorgulama</strong> sekmesinde bir satır seçip <strong>657 Kesinleşme Hesapla</strong> düğmesine tıklayın — tarih ve UETS bilgisi otomatik aktarılır!</p>
      `,
      buttons: [
        { label: 'Hesaplayıcıyı Aç', cls: 'uyap-btn uyap-btn-primary', onClick: () => openKesinlesmeDialog({ dateIso: '2026-10-14', uets: true }, 'Örnek UETS Tebligatı (14.10.2026)') },
        { label: 'Kapat', cls: 'uyap-btn' }
      ]
    });
  }

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return {
            reminders: parsed.reminders || {},
            notes: parsed.notes || {}
          };
        }
      }
    } catch (_) {}
    return { reminders: {}, notes: {} };
  }

  function saveStore(st) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(st)); } catch (_) {}
  }

  function normalizeCaseNo(caseNo) {
    return String(caseNo || '').trim().replace(/\s+/g, '');
  }

  function getTariffCategory(gonderiTipi) {
    const u = String(gonderiTipi || '').toLocaleUpperCase('tr-TR');
    if (u.includes('E-TEBL') || u.includes('ETEBL') || u.includes('UETS') || u.includes('ELEKTRON')) return 'etebligat';
    if (u.includes('KEP')) return 'kep';
    if (u.includes('E-YAZ') || u.includes('EYAZ')) return 'eyazisma';
    return 'posta';
  }

  function getTariffVersion() {
    return (window.UYAP_TEBLIGAT_TARIFE && window.UYAP_TEBLIGAT_TARIFE.surum) || 'bilinmiyor';
  }

  function getTariffUnitFee(dateInput, gonderiTipi) {
    const iso = parseIso(dateInput) ? dateInput : trDateToIso(dateInput);
    const tbl = window.UYAP_TEBLIGAT_TARIFE && window.UYAP_TEBLIGAT_TARIFE.tablolar;
    if (!iso || !tbl) return 0;
    const cat = getTariffCategory(gonderiTipi);
    const rows = tbl[cat] || [];
    for (const r of rows) {
      if (iso >= r.baslangic && (!r.bitis || iso <= r.bitis)) return Number(r.tutar);
    }
    if (rows.length && iso >= rows[0].baslangic) return Number(rows[0].tutar);
    return rows.length ? Number(rows[rows.length - 1].tutar) : 0;
  }

  function formatCountdown(isoDate, todayIso) {
    const target = parseIso(isoDate);
    if (!target) return '';
    const today = parseIso(todayIso) || (() => { const t = new Date(); t.setHours(0, 0, 0, 0); return t; })();
    const diff = Math.round((target.getTime() - today.getTime()) / 86400000);
    const fmt = fmtDots(target);
    if (diff === 0) return { diff, text: `${fmt} tarihinde kesinleşme/işlem (BUGÜN son gün)`, cls: 'is-today' };
    if (diff > 0) return { diff, text: `${fmt} tarihinde kesinleşme/işlem (${diff} gün kaldı)`, cls: 'is-future' };
    return { diff, text: `${fmt} tarihinde kesinleşme/işlem (${Math.abs(diff)} gün geçti)`, cls: 'is-overdue' };
  }

  /**
   * Aynı dosya numarası için birden fazla hatırlatma gelirse zorla=true olmadıkça
   * en güncel (en ileri) kesinleşme/işlem tarihi korunur.
   */
  function saveReminder(caseNo, payload, zorla = false) {
    const key = normalizeCaseNo(caseNo);
    if (!key || !payload || !parseIso(payload.kesinIso)) return { updated: false, active: null };
    const st = loadStore();
    const prev = st.reminders[key];
    if (!zorla && prev && payload.kesinIso < prev.kesinIso) {
      return { updated: false, active: prev };
    }
    const rec = {
      dosyaNo: key,
      kesinIso: payload.kesinIso,
      sonIslemIso: payload.sonIslemIso || payload.kesinIso,
      tebligIso: payload.tebligIso || payload.kesinIso,
      uets: Boolean(payload.uets),
      kaynak: String(payload.kaynak || ''),
      guncelleme: new Date().toLocaleString('tr-TR', { dateStyle: 'short', timeStyle: 'short' })
    };
    st.reminders[key] = rec;
    saveStore(st);
    return { updated: true, active: rec };
  }

  function getReminder(caseNo) {
    const st = loadStore();
    return st.reminders[normalizeCaseNo(caseNo)] || null;
  }

  function getAllReminders() {
    const st = loadStore();
    return Object.values(st.reminders).sort((a, b) => (a.kesinIso < b.kesinIso ? 1 : -1));
  }

  function deleteReminder(caseNo) {
    const st = loadStore();
    const key = normalizeCaseNo(caseNo);
    if (st.reminders[key]) {
      delete st.reminders[key];
      saveStore(st);
    }
  }

  function getNote(caseNo) {
    const st = loadStore();
    return st.notes[normalizeCaseNo(caseNo)] || { text: '', updatedAt: '' };
  }

  function setNote(caseNo, text) {
    const st = loadStore();
    const key = normalizeCaseNo(caseNo);
    if (!key) return { text: '', updatedAt: '' };
    const clean = String(text || '');
    if (!clean.trim()) {
      delete st.notes[key];
      saveStore(st);
      return { text: '', updatedAt: '' };
    }
    const rec = {
      text: clean,
      updatedAt: new Date().toLocaleString('tr-TR', { dateStyle: 'short', timeStyle: 'short' })
    };
    st.notes[key] = rec;
    saveStore(st);
    return rec;
  }

  function openRemindersDialog() {
    const draw = () => {
      const list = getAllReminders();
      showPluginModal({
        title: `657 Dosya Hatırlatmaları & Notlar (${list.length} dosya)`,
        bodyHtml: `
          <p style="margin:0 0 8px;font-size:11px;color:#334155">PTT sorgusundan otomatik eklenen hatırlatmalarda aynı dosya numarası için <strong>en güncel (en ileri)</strong> kesinleşme/işlem tarihi korunur.</p>
          <div class="table-scroll" style="max-height:48vh">
            <table class="uyap-table" style="min-width:650px">
              <thead><tr><th>Dosya No</th><th>Kesinleşme / İşlem</th><th>Kalan / Geçen</th><th>Tür</th><th>Kaynak</th><th>Not Özeti</th><th>İşlem</th></tr></thead>
              <tbody>
                ${list.length ? list.map(r => {
                  const cd = formatCountdown(r.kesinIso);
                  const note = getNote(r.dosyaNo).text.replace(/\s+/g, ' ').trim();
                  const shortNote = note.length > 36 ? note.slice(0, 36) + '…' : note;
                  return `<tr>
                    <td class="cell-bold">${esc(r.dosyaNo)}</td>
                    <td>${esc(fmtDots(parseIso(r.kesinIso)))}</td>
                    <td class="${cd.cls === 'is-overdue' ? 'cell-red' : cd.cls === 'is-future' ? 'cell-green' : ''}">${esc(cd.text.replace(/^.*?\(/, '').replace(/\)$/, ''))}</td>
                    <td>${r.uets ? 'UETS' : 'Posta'}</td>
                    <td>${esc(r.kaynak)}</td>
                    <td>${esc(shortNote || '—')}</td>
                    <td><button type="button" class="uyap-btn k657-mini" data-del-rem="${esc(r.dosyaNo)}">Sil</button></td>
                  </tr>`;
                }).join('') : '<tr><td colspan="7" style="text-align:center;padding:16px;color:#64748b">Henüz hatırlatma yok. PTT ekranında <strong>PTT den Sorgula</strong> düğmesine basarak otomatik oluşturabilirsiniz.</td></tr>'}
              </tbody>
            </table>
          </div>`,
        buttons: [
          { label: 'Kesinleşme Hesaplayıcı', cls: 'uyap-btn uyap-btn-primary', onClick: () => openKesinlesmeDialog() },
          { label: 'Kapat', cls: 'uyap-btn' }
        ],
        onMount: (_dlg, body) => {
          body.querySelectorAll('[data-del-rem]').forEach(btn => btn.addEventListener('click', () => {
            deleteReminder(btn.dataset.delRem);
            draw();
          }));
        }
      });
    };
    draw();
  }

  window.UyapPlugin657 = {
    VERSION,
    calculate,
    trDateToIso,
    parseIso,
    fmtDots,
    getTariffVersion,
    getTariffCategory,
    getTariffUnitFee,
    formatCountdown,
    saveReminder,
    getReminder,
    getAllReminders,
    deleteReminder,
    getNote,
    setNote,
    openRemindersDialog,
    openKesinlesmeDialog,
    openSureTablosuDialog,
    openEklentiHaritasiDialog
  };
})(window);
