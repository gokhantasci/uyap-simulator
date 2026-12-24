// Zero-PII & Full Interactive Playwright Verification for uyap.657.com.tr simulator
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

// Locate Playwright from existing workspace install
let pw;
for (const p of [
  'playwright',
  'playwright-core',
  'D:/Yazılım/uyap-kelime-islemci/node_modules/playwright-core',
  'D:/Yazılım/uyap-kelime-islemci/node_modules/playwright',
  'D:/Yazılım/kicks/kicks/node_modules/playwright'
]) {
  try { pw = require(p); break; } catch (_) {}
}
if (!pw) { console.error('PLAYWRIGHT_NOT_FOUND'); process.exit(2); }

const ROOT = path.resolve(__dirname, '..');
const SHOT_DIR = process.argv[2] || path.join(ROOT, 'tests', 'shots');
fs.mkdirSync(SHOT_DIR, { recursive: true });

// 1. Strict Zero-PII check (NONE of the real names/codes/addresses/barcodes from screenshots may exist!)
// Liste depoda tutulmaz: kendisi kişisel veridir. Yalnız bu bilgisayardaki gizli klasörden okunur.
const YASAK = process.env.UYAP_SIM_YASAK || 'D:/Yazılım/.secrets/uyap-sim-yasak.txt';
const FORBIDDEN = fs.existsSync(YASAK) ? fs.readFileSync(YASAK, 'utf8').split(/\r?\n/).filter(Boolean) : [];
if (!FORBIDDEN.length) console.log('UYARI: yasak liste yok, kişisel veri denetimi atlandı');
for (const rel of ['index.html', 'styles.css', 'README.md', 'tests/smoke.cjs', ...fs.readdirSync(path.join(ROOT, 'js')).map(f => 'js/' + f)]) {
  const txt = fs.readFileSync(path.join(ROOT, rel), 'utf8').toLocaleUpperCase('tr-TR');
  for (const term of FORBIDDEN) {
    assert.ok(!txt.includes(term.toLocaleUpperCase('tr-TR')), `ZERO-PII violation in ${rel}: "${term}"`);
  }
}
console.log('ZERO_PII_STATIC_CHECK=PASS');

// 2. Tiny static server
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  const u = (req.url || '/').split('?')[0];
  const fp = path.join(ROOT, u === '/' ? 'index.html' : u);
  if (!fp.startsWith(ROOT) || !fs.existsSync(fp)) { res.writeHead(404); res.end('404'); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream' });
  fs.createReadStream(fp).pipe(res);
});

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}/`;
  const browser = await pw.chromium.launch({ headless: true, channel: 'msedge' })
    .catch(() => pw.chromium.launch({ headless: true, channel: 'chrome' }))
    .catch(() => pw.chromium.launch({ headless: true }));
  const errors = [];

  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
    page.on('pageerror', e => errors.push('pageerror: ' + e.message));

    await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#is-list-table tbody tr');

    // Screenshot 1: İş Listesi
    await page.screenshot({ path: path.join(SHOT_DIR, 'sim_01_is_listesi.png') });
    assert.equal(await page.locator('#uyap-menubar > button.mb-trigger').count(), 18, '18 top-level menus expected (17 + 657 Araçları)');

    // Sort test
    await page.locator('#is-list-table thead button[command="--sort"]').first().click();
    assert.equal(await page.locator('#is-list-table thead th').nth(3).getAttribute('aria-sort'), 'ascending');
    await page.locator('#is-list-table thead button[command="--sort"]').first().click();
    assert.equal(await page.locator('#is-list-table thead th').nth(3).getAttribute('aria-sort'), 'descending');

    // Screenshot 2: Gelen/Giden Evrak menu open
    await page.locator('#mb-trig-evrak').click();
    await page.waitForTimeout(150);
    await page.screenshot({ path: path.join(SHOT_DIR, 'sim_02_menu_open.png') });
    await page.keyboard.press('Escape');

    // Menu Search test
    await page.fill('#menu-search-input', 'Kesinleşme');
    await page.waitForSelector('#menu-search-results .ms-row');
    await page.keyboard.press('Escape');

    // Quest 1: Approve work item
    await page.click('#is-act-approve');
    assert.ok((await page.locator('#quest-progress-badge').textContent()).includes('1/5'), 'Quest 1 should complete');
    // Dismiss toast before static layout shots so we also verify clean view; keep one shot with toast hidden
    await page.locator('#uyap-toast').click().catch(() => {});

    // Screenshot 3: Ayrıntılı Ceza Dosya Bilgileri + Donut + Gerekçeli Karar
    await page.click('#tab-btn-dosya_detay');
    await page.waitForSelector('.gauge-svg-wrap svg');
    // Verify no right-fieldset overlap & no page overflow at 1440px
    const layoutCd = await page.evaluate(() => {
      const kyb = document.querySelector('.form-kyb-row');
      const acilis = document.querySelector('.form-span-3');
      const kr = kyb.getBoundingClientRect(), ar = acilis.getBoundingClientRect();
      return {
        pageOverflow: document.documentElement.scrollWidth > window.innerWidth,
        acilisOverlap: ar.bottom > kr.top + 1
      };
    });
    assert.equal(layoutCd.pageOverflow, false, 'No horizontal page overflow on dosya_detay');
    assert.equal(layoutCd.acilisOverlap, false, 'Açılış Türü must not overlap KYB row');
    await page.screenshot({ path: path.join(SHOT_DIR, 'sim_03_dosya_detay.png') });
    await page.click('#cd-btn-gerekceli');
    await page.waitForSelector('dialog#uyap-dialog[open]');
    assert.ok((await page.locator('#uyap-dialog-body').textContent()).includes('GEREKÇELİ KARAR'));
    await page.keyboard.press('Escape');
    assert.ok((await page.locator('#quest-progress-badge').textContent()).includes('2/5'), 'Quest 2 should complete');

    // Screenshot 4: PTT den Tebligat/Gönderi Sorgulama + Gerçek Tarife + Otomatik Hatırlatma + Checkbox
    await page.click('#tab-btn-ptt');
    await page.waitForSelector('#ptt-table tbody tr');
    assert.ok((await page.locator('#ptt-cost-karar').textContent()).includes('530,00 TL'), '2026/1 Karar sonrasi (06.02.2026) == 530,00 TL');
    assert.ok((await page.locator('#ptt-cost-acilis').textContent()).includes('740,00 TL'), '2026/1 Acilis sonrasi == 740,00 TL');
    assert.ok((await page.locator('#ptt-real-total').textContent()).includes('740,00 TL'), '2026/1 real total should be 740,00 TL (not 900)');
    await page.locator('.ptt-row-chk').nth(0).check();
    await page.waitForTimeout(60);
    await page.locator('.ptt-row-chk').nth(2).check();
    await page.waitForTimeout(60);
    assert.ok((await page.locator('#ptt-cost-selected').textContent()).includes('475,00 TL'), 'Checked rows 1+3 (265+210) == 475,00 TL');
    await page.click('#ptt-btn-live');
    await page.waitForTimeout(100);
    assert.ok((await page.locator('.ptt-track-box').textContent()).includes('Muhataba / Bizzat Tebliğ Edildi'));
    // Test latest-reminder-wins rule: querying older row (t-3: 08/01/2026) must NOT overwrite 13.03.2026
    const remAfterT1 = await page.evaluate(() => window.UyapPlugin657.getReminder('2026/1'));
    assert.equal(remAfterT1.kesinIso, '2026-03-13', 'Auto reminder from 26/02/2026 teblig -> son 12.03, kesin 13.03.2026');
    await page.locator('#ptt-table tbody tr').nth(2).click();
    await page.waitForTimeout(60);
    await page.click('#ptt-btn-live');
    await page.waitForTimeout(80);
    const remAfterT3 = await page.evaluate(() => window.UyapPlugin657.getReminder('2026/1'));
    assert.equal(remAfterT3.kesinIso, '2026-03-13', 'Older tebligat must NOT overwrite newer reminder');
    await page.locator('#ptt-table tbody tr').nth(0).click();
    await page.waitForTimeout(60);
    // Verify Dosage Note Panel on dosya_detay
    await page.click('#tab-btn-dosya_detay');
    await page.waitForSelector('#cd-note-banner');
    assert.ok((await page.locator('#cd-note-banner').textContent()).includes('13.03.2026 tarihinde kesinleşme/işlem'), 'dosya_detay reminder banner must display latest date');
    await page.fill('#cd-note-text', 'Harç ve ilamat kontrol edilecek (otomatik test)');
    await page.click('#cd-note-save');
    await page.waitForTimeout(80);
    await page.screenshot({ path: path.join(SHOT_DIR, 'sim_03_dosya_detay.png') });
    await page.click('#tab-btn-ptt');
    await page.waitForSelector('#ptt-table tbody tr');
    const pttOverflow = await page.evaluate(() => {
      const wrap = document.querySelector('#ptt-table').closest('.table-scroll');
      return { scrollW: wrap.scrollWidth, clientW: wrap.clientWidth, tableW: document.querySelector('#ptt-table').scrollWidth };
    });
    assert.ok(pttOverflow.scrollW <= pttOverflow.clientW + 8, `PTT table clipped at 1440px: ${JSON.stringify(pttOverflow)}`);
    await page.screenshot({ path: path.join(SHOT_DIR, 'sim_04_ptt.png') });
    assert.ok((await page.locator('#quest-progress-badge').textContent()).includes('3/5'), 'Quest 3 should complete');

    // 657 Araçları Plugin Verification (prefill from PTT + engine math + screenshot)
    const pluginCheck = await page.evaluate(() => {
      const P = window.UyapPlugin657;
      const holCount = Object.keys(window.UYAP_TATILLER || {}).length;
      const rUets = P.calculate({ dateIso: '2026-10-14', count: 2, unit: 'hafta', rejim: 'ceza', uets: true, adliIslesin: false, todayIso: '2026-12-21' });
      const r28 = P.calculate({ dateIso: '2026-10-14', count: 2, unit: 'hafta', rejim: 'ceza', uets: false, adliIslesin: false, todayIso: '2026-10-20' });
      const rAdliC = P.calculate({ dateIso: '2026-07-15', count: 2, unit: 'hafta', rejim: 'ceza', uets: false, adliIslesin: false, todayIso: '2026-08-01' });
      const rAdliH = P.calculate({ dateIso: '2026-07-15', count: 2, unit: 'hafta', rejim: 'hukuk', uets: false, adliIslesin: false, todayIso: '2026-08-01' });
      return { holCount, uetsKesin: rUets.kesinFmt, r28Son: r28.sonFmt, adliCKesin: rAdliC.kesinFmt, adliHSon: rAdliH.sonFmt, adliHNote: rAdliH.summary.includes('08.09.2026') };
    });
    assert.equal(pluginCheck.holCount, 205, '205 unique 2024-2035 holidays expected');
    assert.equal(pluginCheck.uetsKesin, '03.11.2026', 'UETS 14.10.2026 + 2w CMK -> 03.11.2026');
    assert.equal(pluginCheck.r28Son, '30.10.2026', '28.10+29.10 chain -> 30.10.2026');
    assert.equal(pluginCheck.adliCKesin, '04.09.2026', 'CMK 331/4 -> 04.09.2026');
    assert.equal(pluginCheck.adliHSon, '07.09.2026', 'HMK 104 -> 07.09.2026');
    assert.equal(pluginCheck.adliHNote, true, 'HMK 104 HGK 08.09 note required');
    await page.click('#ptt-btn-657');
    await page.waitForSelector('dialog#uyap-dialog[open] #k657-headline');
    assert.equal(await page.inputValue('#k657-date'), '2026-02-19', 'PTT row date 19/02/2026 should prefill');
    await page.click('#k657-uets');
    await page.waitForTimeout(80);
    await page.screenshot({ path: path.join(SHOT_DIR, 'sim_06_plugin_657.png') });
    await page.keyboard.press('Escape');
    // Test Ctrl+Alt+K shortcut opens calculator
    await page.keyboard.press('Control+Alt+KeyK');
    await page.waitForSelector('dialog#uyap-dialog[open] #k657-headline');
    await page.keyboard.press('Escape');

    // Quest 4: Create new tebligat -> real total rises 740 -> 1.040,00 TL
    await page.click('#ptt-btn-new');
    await page.waitForSelector('#ty-create');
    await page.click('#ty-create');
    await page.waitForSelector('#ptt-table tbody tr');
    assert.ok((await page.locator('#ptt-real-total').textContent()).includes('1.040,00 TL'), 'After new NORMAL tebligat real total should be 1.040,00 TL');
    assert.ok((await page.locator('#quest-progress-badge').textContent()).includes('4/5'), 'Quest 4 should complete');

    // Quest 5: Create outgoing doc -> added to İş Listesi Onaya Gelecekler
    await page.click('#mb-trig-evrak');
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(80);
    await page.keyboard.press('ArrowLeft');
    await page.waitForTimeout(80);
    await page.locator('#mb-pop-evrak button.mb-item', { hasText: 'Giden Evrak Oluşturma' }).click();
    await page.waitForSelector('#eo-send');
    await page.click('#eo-send');
    await page.waitForSelector('#is-list-table tbody tr');
    assert.ok((await page.locator('#quest-progress-badge').textContent()).includes('5/5'), 'Quest 5 should complete (5/5!)');

    // Persistence check across reload
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#quest-progress-badge');
    assert.ok((await page.locator('#quest-progress-badge').textContent()).includes('5/5'), 'Quests must persist in localStorage');
    const persistedNote = await page.evaluate(() => window.UyapPlugin657.getNote('2026/1').text);
    assert.ok(persistedNote.includes('Harç ve ilamat'), 'Case note must persist across reload');

    // 1280x800 check: all 18 menus must fit on one line without horizontal overflow
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.click('#tab-btn-is_listesi');
    await page.waitForTimeout(120);
    const mb1280 = await page.evaluate(() => {
      const mb = document.querySelector('#uyap-menubar');
      return { scrollW: mb.scrollWidth, clientW: mb.clientWidth, overflow: mb.scrollWidth > mb.clientWidth + 1 };
    });
    assert.equal(mb1280.overflow, false, `Menubar overflows at 1280px: ${JSON.stringify(mb1280)}`);
    await page.screenshot({ path: path.join(SHOT_DIR, 'sim_07_1280.png') });

    // Mobile check (390x844)
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(150);
    await page.screenshot({ path: path.join(SHOT_DIR, 'sim_05_mobile.png') });

    assert.equal(errors.length, 0, 'Console/page errors found:\n' + errors.join('\n'));
    console.log('ALL_SIMULATOR_TESTS_PASS quests=5/5 errors=0');
  } finally {
    await browser.close();
    server.close();
  }
})().catch(e => { console.error(e); server.close(); process.exit(1); });
