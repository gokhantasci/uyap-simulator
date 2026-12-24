// UYAP Gezgini'nin çözülmüş paketlerinden js/ekranlar.js üretir. Kullanım: node tools/ekran-uret.mjs <çözülmüş paket klasörü>
// Paketlerde yalnız UYAP'ın kendi yazıları vardır; tanınmayan yazı "•" gelir ve burada da atlanır.
import fs from 'node:fs'; import path from 'node:path';
const K = process.argv[2], C = process.argv[3] || 'js/ekranlar.js';
const ELLE = new Set(['TBL_PTT_0011', 'AyrıntılıCezaDosyaBilgileri', 'GNL_IS_001']); // elle yapılmış ekranlar
const paket = fs.readdirSync(K).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(fs.readFileSync(path.join(K, f), 'utf8'))).filter((p) => p.tur);
const menu = paket.filter((p) => p.tur === 'menu').sort((a, b) => a.zaman < b.zaman ? 1 : -1)[0]?.menu ?? [];
const T = { label: 'l', 'push button': 'b', 'toggle button': 'b', 'check box': 'c', 'radio button': 'r', text: 't', 'password text': 't', 'combo box': 's', table: 'g', tree: 'a', list: 'a', panel: 'p', 'page tab': 'k', icon: 'i' };
const ekran = new Map();
for (const p of paket) {
  if (p.tur !== 'ekran' || !p.kod || p.ad === '•' || ELLE.has(p.kod)) continue;
  const cer = p.oge.find((o) => o.r === 'internal frame'); if (!cer) continue;
  const [fx, fy, fw, fh] = cer.k, ust = fy + 24, o = [];
  for (const x of p.oge.slice(p.oge.indexOf(cer) + 1)) {
    const t = T[x.r]; if (!t) continue; let [X, Y, W, H] = x.k;
    if (X < fx - 2 || Y < ust - 2 || X > fx + fw || Y > fy + fh) continue;
    if (x.r === 'panel' && (!x.a || x.a === '•')) continue; if (x.r === 'label' && !(x.a && x.a !== '•')) continue;
    if (t === 'g') { const dis = p.oge.find((q) => q.r === 'scroll pane' && q.k[0] <= X + 2 && q.k[1] <= Y && q.k[0] + q.k[2] >= X + 20 && q.k[1] + q.k[3] >= Y); if (dis) [X, Y, W, H] = dis.k; }
    const y = [t, X - fx, Y - ust, Math.min(W, fx + fw - X), Math.min(H, fy + fh - Y), x.a && x.a !== '•' ? x.a : '']; const ek = {};
    if (x.d) ek.d = x.d; if (x.sutun) ek.s = x.sutun.map((q) => q === '•' ? '' : q); if (x.pasif) ek.p = 1; if (x.secili) ek.i = 1; if (Object.keys(ek).length) y.push(ek); o.push(y);
  }
  const eski = ekran.get(p.kod); if (!eski || eski.o.length < o.length) ekran.set(p.kod, { kod: p.kod, ad: p.ad, en: fw, boy: fh - 24, o });
}
const duz = (s) => s.toLocaleLowerCase('tr').replace(/\s+/g, ' ').trim();
const liste = [...ekran.values()].map((e) => { const y = menu.find((m) => duz(m.split(' › ').pop()) === duz(e.ad)); return y ? { ...e, yol: y } : e; }).sort((a, b) => a.kod < b.kod ? -1 : 1);
fs.writeFileSync(C, '// tools/ekran-uret.mjs üretir, elle değiştirmeyin.\nwindow.UYAP_EKRANLAR = ' + JSON.stringify(liste) + ';\n');
console.log(liste.length + ' ekran:', liste.map((e) => e.kod + '(' + e.o.length + ')').join(' '));
