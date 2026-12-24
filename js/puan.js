// Benzerlik puanı: oyuncunun tabağını örnek tabakla karşılaştırır
import { M, SOSS, SOS, SERP } from './veri.js';
import { parcaGeo } from './cekirdek.js';
const top = a => a.reduce((x, y) => x + y, 0), ort = a => a.length ? top(a) / a.length : 0, g = (x, s) => Math.exp(-((x / s) ** 2));
export const AGIR = { malzeme: 20, kesim: 18, pisirme: 25, lezzet: 12, tabak: 25 };
export const BAS = { malzeme: 'Malzeme', kesim: 'Doğrama', pisirme: 'Pişirme', lezzet: 'Lezzet', tabak: 'Tabaklama' };
const P = T => T.p.map(o => o.userData.p);
const grup = L => { const g = {}; for (const p of L) (g[p.m] ||= []).push(p); return g; };
const olcu = p => { const d = [...parcaGeo(p.m, p.b).dim].sort((a, b) => a - b); return d; };
function sosHarita(T) { // 32x32: sos sırası başına yaklaşık örtü
  const H = {}; for (const h of T.h) { const a = H[h.s] ||= new Float32Array(1024), w = SOS[h.s].w + .05; for (let i = 0; i < h.pts.length; i++) { const [x0, z0] = h.pts[Math.max(0, i - 1)], [x1, z1] = h.pts[i], n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / .06)); for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, z = z0 + (z1 - z0) * k / n; for (let j = 0; j < 32; j++) { const zz = (j + .5) / 10 - 1.6; if (Math.abs(zz - z) > .34) continue; for (let i2 = 0; i2 < 32; i2++) { const xx = (i2 + .5) / 10 - 1.6, d = Math.hypot(xx - x, zz - z), v = Math.max(0, 1 - Math.max(0, d - w * .5) / .22); const q = j * 32 + i2; if (v > a[q]) a[q] = v; } } } } } return H;
}
const dondur = (x, z, a) => [Math.cos(a) * x + Math.sin(a) * z, -Math.sin(a) * x + Math.cos(a) * z];
export function puanla(T, O, Y) {
  const A = P(T), B = P(O), gA = grup(A), gB = grup(B), not = []; const r = {};
  const sB = [...new Set(O.h.map(h => h.s))], sA = [...new Set(T.h.map(h => h.s))];
  if (!A.length && !sA.length) return { toplam: 0, malzeme: 0, kesim: 0, pisirme: 0, lezzet: 0, tabak: 0, not: [{ k: 0, t: 'Tabak boş geldi. Puanlayacak bir şey bulamadık.' }] };
  // malzeme
  const ml = []; for (const m in gB) { const n = gB[m].length, a = (gA[m] || []).length; ml.push(Math.min(a, n) / Math.max(a, n)); if (!a) not.push({ k: 3, t: `${M[m].ad} tabağa hiç gelmemiş.` }); else if (a < n * .67) not.push({ k: 1.4, t: `${M[m].ad} eksik: örnekte ${n}, burada ${a} parça.` }); else if (a > n * 1.5) not.push({ k: 1.1, t: `${M[m].ad} fazla kaçmış.` }); }
  for (const s of sB) { const v = sA.includes(s); ml.push(v ? 1 : 0); if (!v) not.push({ k: 2, t: `${SOS[s].ad} unutulmuş.` }); } ml.push(T.tip === O.tip ? 1 : .2); if (T.tip !== O.tip) not.push({ k: 1.2, t: 'Yemek yanlış tabakta gelmiş.' });
  const fz = Object.keys(gA).filter(m => !gB[m]), fs = sA.filter(s => !sB.includes(s)); for (const m of fz) not.push({ k: 1.6, t: `${M[m].ad} bu yemekte yoktu.` }); for (const s of fs) not.push({ k: 1.5, t: `${SOS[s].ad} bu yemeğe yakışmamış.` });
  r.malzeme = Math.max(0, ort(ml) - .10 * (fz.length + fs.length));
  // doğrama
  const ks = []; for (const m in gB) { if (!M[m].kes || !gB[m].some(p => p.b)) continue; const b = gB[m].map(olcu).sort((x, y) => x[0] - y[0]), a = (gA[m] || []).map(olcu).sort((x, y) => x[0] - y[0]); if (!a.length) { ks.push(0); continue; } const n = Math.min(a.length, b.length), v = []; for (let i = 0; i < n; i++) { const p = a[Math.round(i * (a.length - 1) / Math.max(1, n - 1))], q = b[i]; const e = [0, 1, 2].map(k => g(Math.log(p[k] / q[k]), k ? .75 : .8)); v.push(e[0] * .5 + e[1] * .25 + e[2] * .25); } const s = ort(v); ks.push(s); const ta = ort(a.map(x => x[0])), tb = ort(b.map(x => x[0])), mm = Math.round(ta * 100) + ' mm', mb = Math.round(tb * 100) + ' mm'; if (s < .72) not.push({ k: 1.7 * (1 - s), t: gA[m].every(p => !p.b) ? `${M[m].ad} doğranmadan gelmiş.` : ta > tb * 1.25 ? `${M[m].ad} kalın kalmış: ${mm}, örnekte ${mb}.` : ta < tb * .78 ? `${M[m].ad} fazla ince: ${mm}, örnekte ${mb}.` : `${M[m].ad} örnekteki biçimde doğranmamış.` }); else if (s > .93) not.push({ k: -.8 * s, t: `${M[m].ad} neredeyse örnekteki kalınlıkta, bıçak eli sağlam.` }); }
  r.kesim = ks.length ? ort(ks) : null;
  // pişirme
  const ps = []; let var_ = false; for (const m in gB) { const o = M[m]; if (!(o.tava || o.su || o.firin)) continue; const b = gB[m][0], pis = b.d[0] + b.d[2] > .2; if (pis) var_ = true; const a = gA[m]; if (!a) { if (pis) ps.push(0); continue; } const v = a.map(p => { const [a0, a1] = [p.d[0], p.d[1]].sort((x, y) => x - y), [b0, b1] = [b.d[0], b.d[1]].sort((x, y) => x - y); return .32 * g(a0 - b0, .56) + .32 * g(a1 - b1, .56) + .36 * g(p.d[2] - b.d[2], .5); }), s = ort(v); if (pis || s < .9) ps.push(s); const d = ort(a.map(p => (p.d[0] + p.d[1]) / 2)), i = ort(a.map(p => p.d[2])), hb = (b.d[0] + b.d[1]) / 2;
    if (s < .74) not.push({ k: 2.2 * (1 - s), t: d > 1.5 ? `${o.ad} yanmış, acılaşmış.` : o.ic && i > b.d[2] + .28 ? `${o.ad} fazla pişmiş, ortası kurumuş.` : o.ic && i < b.d[2] - .25 ? `${o.ad} ortası çiğ kalmış.` : hb < .1 && i < b.d[2] - .3 ? `${o.ad} diri değil, çiğ kalmış.` : hb < .1 && i > b.d[2] + .3 ? `${o.ad} fazla haşlanmış, dağılıyor.` : d < hb - .25 ? (Math.abs(ort(a.map(p => Math.abs(p.d[0] - p.d[1])))) > .5 ? `${o.ad} tek yüzü pişmiş, çevirmeyi unutmuşsun.` : `${o.ad} az pişmiş, rengini almamış.`) : `${o.ad} fazla kızarmış.` }); else if (s > .92 && pis) not.push({ k: -1.2 * s, t: `${o.ad} tam kıvamında pişmiş.` }); }
  r.pisirme = var_ ? ort(ps) : null;
  // lezzet
  const lz = []; for (const k in Y.serp) { const n = Y.serp[k], a = T.say(k), q = a ? Math.min(a / n, n / a) : 0, s = q > .68 ? 1 : (q / .68) ** .8; lz.push(s); if (s < .7) not.push({ k: 1.3 * (1 - s), t: a < n ? (a ? `${SERP[k].ad} az gelmiş.` : `${SERP[k].ad} hiç yok.`) : `${SERP[k].ad} fazla kaçmış.` }); } let fk = 0; for (const k in SERP) if (!(k in Y.serp) && T.say(k) > 6) { fk++; not.push({ k: .9, t: `${SERP[k].ad} bu tarifte yoktu.` }); }
  r.lezzet = lz.length ? Math.max(0, ort(lz) - .15 * fk) : fk ? Math.max(0, 1 - .3 * fk) : null;
  // tabaklama: tabağın dönüklüğünü hoş gör
  const hB = sosHarita(O), hA = sosHarita(T); let en = { s: -1, a: 0 };
  const yer = a => { const v = []; for (const m in gB) { const L = (gA[m] || []).map(p => dondur(p.x, p.z, a)), kul = new Set(); for (const q of gB[m]) { let e = 9, k = -1; L.forEach((p, i) => { if (kul.has(i)) return; const d = Math.hypot(p[0] - q.x, p[1] - q.z); if (d < e) { e = d; k = i; } }); if (k >= 0) kul.add(k); v.push({ s: g(e, .58), w: 1 / Math.sqrt(gB[m].length) }); } } return top(v.map(x => x.s * x.w)) / top(v.map(x => x.w)); };
  for (let i = -8; i <= 8; i++) { const a = i * Math.PI / 8, s = yer(a) * (1 - .10 * Math.abs(i) / 8); if (s > en.s) en = { s, a }; }
  const pr = [en.s], w = [.62]; if (sB.length) { const v = sB.map(s => { if (!hA[s]) return 0; const X = hA[s], Z = hB[s]; let mi = 0, mx = 0; for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) { const [x, z] = dondur((i + .5) / 10 - 1.6, (j + .5) / 10 - 1.6, -en.a), i2 = Math.floor((x + 1.6) * 10), j2 = Math.floor((z + 1.6) * 10), a = i2 < 0 || j2 < 0 || i2 > 31 || j2 > 31 ? 0 : X[j2 * 32 + i2], b = Z[j * 32 + i]; mi += Math.min(a, b); mx += Math.max(a, b); } return Math.min(1, (mi / (mx || 1)) * 1.6); }); const s = ort(v); pr.push(s); w.push(.23); if (s < .45 && v.some(x => x > 0)) not.push({ k: .9, t: 'Sosun yeri ve miktarı örnekten farklı.' }); else if (s > .8) not.push({ k: -.7, t: 'Sos tam yerinde duruyor.' }); }
  const kt = []; for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const p = B[i], q = B[j]; if (p.m === q.m || Math.hypot(p.x - q.x, p.z - q.z) > .22) continue; kt.push((gA[p.m] || []).some(a => (gA[q.m] || []).some(b => Math.hypot(a.x - b.x, a.z - b.z) < .5 && a.s < b.s)) ? 1 : 0); } if (kt.length) { const s = ort(kt); pr.push(s); w.push(.15); if (s < .6 && kt.length > 3) not.push({ k: 1.3, t: 'Katların sırası karışmış.' }); }
  r.tabak = top(pr.map((v, i) => v * w[i])) / top(w); if (en.s < .5) not.push({ k: 1, t: 'Yerleşim örnekten epey uzak.' }); else if (en.s > .88) not.push({ k: -1, t: 'Tabağın düzeni örneğin aynısı gibi.' });
  let W = 0, s = 0; for (const k in AGIR) if (r[k] != null) { W += AGIR[k]; s += AGIR[k] * r[k]; } r.toplam = Math.round(s / W * 1000) / 10; for (const k in AGIR) if (r[k] != null) r[k] = Math.round(r[k] * 100);
  r.not = not.sort((a, b) => Math.abs(b.k) - Math.abs(a.k)); return r;
}
