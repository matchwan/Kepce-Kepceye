// Tarif Yarışı: yemeğin yalnız adı söylenir. Malzeme, miktar, pişirme, sos ve baharat adım adım seçilir;
// tabak gözünün önünde kurulur. Puan seçimlerin şefin tarifine yakınlığıdır.
import { THREE, parcaGeo, parcaMesh, pismeGoster, durus, Tabak } from './cekirdek.js';
import { M, MS, SOS, SOSS, SERP, SERPS, TABAK } from './veri.js';
import { S, YER, duman } from './sahne.js';
import * as ses from './ses.js';
import * as canli from './canli.js';
import { el, ik, bil, tik, dug } from './arayuz.js';

const sinir = (v, a, b) => Math.max(a, Math.min(b, v)), top = a => a.reduce((x, y) => x + y, 0), ort = a => a.length ? top(a) / a.length : 0;
const rast = s => { let t = s >>> 0; return () => { t = t + 0x6D2B79F5 | 0; let r = Math.imul(t ^ t >>> 15, 1 | t); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; }; };
const karis = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
// gerçek mutfaktaki süreler, dakika
const DK = { kofte: 10, biber: 6, lahmacun: 10, doner: 8, patlican: 15, kiyma: 8, burgerk: 8, patates: 12, pizzahamur: 15, tortilla: 2, kunefe: 10, baklava: 40, sutlac: 20, sufle: 12, pankek: 4, kuskonmaz: 5, somon: 8, bonfile: 7, mantar: 6, mercimekc: 25, domatesc: 20, menemen: 8, yumurta: 4, sucuk: 4, gozleme: 6, borek: 6, suboregi: 35, ekmek: 3, lokma: 6, fasulye: 60, nohut: 60, tavuk: 10, sarma: 45, sandvic: 3, sosis: 6, penne: 10, kumpir: 60, karides: 4, kalamar: 3, krep: 3, balik: 12, risotto: 20, lavas: 2, adana: 10, domates: 4, bulgur: 15, tavuksis: 12, sote: 20, sogan: 5, etsuyuc: 30, pirinc: 15, waffle: 5, pirzola: 10, pilav: 15, manti: 12, makarna: 10 };
export const DKS = [1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20, 25, 30, 35, 40, 45, 50, 60, 75, 90];
// tartıyla ölçülenler: bir tabaklık miktar
const GR = { pilav: 150, kiyma: 100, burgerk: 150, makarna: 100, misir: 100, fasulye: 200, nohut: 150, sote: 150, bulgur: 150, risotto: 150, pirinc: 150, somon: 200, adana: 150, mercimekc: 250, domatesc: 250, etsuyuc: 300 }, ML = ['mercimekc', 'domatesc', 'etsuyuc'];
export const YOL = { tava: ['Tava', 'tavada'], su: ['Tencere', 'tencerede'], firin: ['Fırın', 'fırında'] };
export const SEVB = ['', 'Bir tutam', 'Az', 'Orta', 'Bol'], SEVN = [0, 14, 24, 36, 52]; const sevY = n => n <= 18 ? 1 : n <= 28 ? 2 : n <= 40 ? 3 : 4;
export const AGT = { mal: 30, mik: 25, pis: 25, tat: 20 }, BAST = { mal: 'Malzeme', mik: 'Miktar', pis: 'Pişirme', tat: 'Sos, baharat' };

/** Yemekten sorulacak adımlar; tohum aynıysa iki telefonda da aynı çıkar */
export function planla(Y, O, tohum) {
  const r = rast(tohum), g = {}; O.p.forEach((o, i) => (g[o.userData.p.m] ||= []).push(i)); const need = Object.keys(g).filter(m => !M[m].gizli), yan = m => M[m] && !M[m].gizli && m !== 'ramekin' && !g[m], n = Math.max(Y.seviye > 1 ? 12 : 9, need.length + 3);
  const tiles = karis([...need, ...[...new Set([...Y.yan.filter(yan), ...karis(MS.filter(yan), r)])].slice(0, n - need.length)], r), P = m => O.p[g[m][0]].userData.p, mik = [], pis = [];
  for (const m of need) { const a = g[m].length, p = P(m); if (GR[m] && !p.b) mik.push({ m, n: a, dog: GR[m], birim: ML.includes(m) ? 'ml' : 'g', adim: 50, ust: 500 }); else if (a > 1) { const k = p.b ? [0, 2, 4].filter(i => (p.b[i] ?? 0) > .01 || (p.b[i + 1] ?? 1) < .99).length : 0; mik.push({ m, n: a, dog: a, birim: k === 1 ? 'dilim' : k ? 'parça' : 'adet', adim: a >= 8 ? 2 : 1, ust: a >= 8 ? 20 : 12 }); }
    const d = Math.max(p.d[0], p.d[1]), y = d > .2 ? (M[m].tava ? 'tava' : 'firin') : p.d[2] > .2 ? 'su' : null; if (y) pis.push({ m, yol: y, dog: DK[m] || 8, d: [...p.d] }); }
  const buyuk = m => { const G = parcaGeo(m, P(m).b); return G.dim[0] * G.dim[1] * G.dim[2] * g[m].length; }, sec = (L, k) => L.length <= k ? L : [...L].sort((a, b) => buyuk(b.m) - buyuk(a.m)).slice(0, k);
  const kar = (dog, hep, k, once = []) => dog.length ? karis([...dog, ...[...new Set([...once, ...karis(hep, r)])].filter(x => !dog.includes(x)).slice(0, Math.max(3, k - dog.length))], r) : [];
  const sos = [...new Set(O.h.map(h => h.s))], bah = Object.keys(Y.serp); return { g, need, tiles, mik: sec(mik, [2, 3, 3][Y.seviye - 1]), pis: sec(pis, 3), sos, sosT: kar(sos, SOSS, 6), bah, bahT: kar(bah, SERPS, 6, ['tuz', 'karabiber', 'pulbiber']), sev: Object.fromEntries(bah.map(k => [k, sevY(Y.serp[k])])) };
}
export const bosSec = () => ({ mal: null, mik: {}, pis: {}, sos: null, bah: null, sev: {} });
const pMik = (v, q) => { const o = Math.min(v / q.dog, q.dog / v); return o >= .9 ? 1 : sinir((o - .25) / .65, 0, .95); }, pPis = ([y, d], q) => { const e = Math.abs(Math.log(d / q.dog)); return (e < .2 ? 1 : Math.max(0, 1 - (e - .2) / .95)) * (y === q.yol ? 1 : .4); }, pSec = (L, D) => L.filter(x => D.includes(x)).length / D.length;
/** Bölüm puanları (0-100), toplam, jüri sözleri. Yapılmayan adım sıfır sayılır. */
export function puanT(pl, s) {
  const r = { mal: s.mal ? pSec(s.mal, pl.need) : 0 }, not = [], ad = m => M[m].ad; if (pl.mik.length) r.mik = ort(pl.mik.map(q => s.mik[q.m] ? pMik(s.mik[q.m], q) : 0)); if (pl.pis.length) r.pis = ort(pl.pis.map(q => s.pis[q.m] ? pPis(s.pis[q.m], q) : 0));
  const t = []; if (pl.sos.length) t.push(s.sos ? pSec(s.sos, pl.sos) : 0); if (pl.bah.length) { t.push(s.bah ? pSec(s.bah, pl.bah) : 0); t.push(ort(pl.bah.map(k => s.sev[k] ? Math.max(0, 1 - .4 * Math.abs(s.sev[k] - pl.sev[k])) : 0))); } if (t.length) r.tat = ort(t);
  for (const q of pl.pis) { const v = s.pis[q.m]; if (!v) not.push({ k: 2, t: `${ad(q.m)} pişmeden gelmiş.` }); else { const p = pPis(v, q); if (v[0] !== q.yol) not.push({ k: 2.2, t: `${ad(q.m)} ${YOL[q.yol][1]} pişerdi.` }); else if (p < .7) not.push({ k: 2 - p, t: v[1] > q.dog ? `${ad(q.m)} yanmış: ${v[1]} değil ${q.dog} dakika.` : `${ad(q.m)} çiğ kalmış: ${v[1]} değil ${q.dog} dakika.` }); else if (p > .98) not.push({ k: -1.2, t: `${ad(q.m)} tam kıvamında.` }); } }
  for (const q of pl.mik) { const v = s.mik[q.m]; if (v && pMik(v, q) < .7) not.push({ k: 1.5, t: `${ad(q.m)} ${v > q.dog ? 'fazla' : 'az'}: ${v} yerine ${q.dog} ${q.birim} olmalıydı.` }); }
  if (r.mal === 1) not.push({ k: -1, t: 'Malzemelerin hepsi doğru, tarifi iyi biliyorsun.' }); else if (s.mal) { const e = pl.need.filter(m => !s.mal.includes(m)); if (e.length) not.push({ k: 1 + e.length * .4, t: `${e.slice(0, 2).map(ad).join(' ve ')} unutulmuş.` }); } if (s.sos) { const e = pl.sos.filter(x => !s.sos.includes(x)); if (e.length) not.push({ k: 1.1, t: `${SOS[e[0]].ad} eksik kalmış.` }); }
  let W = 0, p = 0; for (const k in AGT) if (r[k] != null) { W += AGT[k]; p += AGT[k] * r[k]; r[k] = Math.round(r[k] * 100); } r.toplam = Math.round(p / W * 1000) / 10; r.not = not.sort((a, b) => Math.abs(b.k) - Math.abs(a.k)); return r;
}
/** Karşıdan gelen puanı denetleyip okur */
export function puanOku(a) { const r = { not: [], toplam: 0 }; let W = 0, p = 0; if (!Array.isArray(a)) return r; Object.keys(AGT).forEach((k, i) => { if (a[i] == null || !Number.isFinite(+a[i])) return; r[k] = Math.round(sinir(+a[i], 0, 100)); W += AGT[k]; p += AGT[k] * r[k]; }); r.toplam = W ? sinir(Number.isFinite(+a[4]) ? +a[4] : p / W, p / W - 1, p / W + 1) : 0; return r; }
export const puanYolla = r => [...Object.keys(AGT).map(k => r[k] ?? null), r.toplam];

const oranD = (v, q) => { const r = v / q.dog; return r < 1 ? r : Math.min(2.5, 1 + (r - 1) * 1.15); };
const pisD = (pl, s, m, d) => { const q = pl.pis.find(q => q.m === m); if (!q) return [...d]; const v = s.pis[m]; if (!v) return [0, 0, 0]; const k = oranD(v[1], q); return d.map((x, i) => Math.min(i < 2 ? 2.4 : 1.9, x * k)); };
// kaç parça konacak
const kacP = (pl, s, m) => { const n = pl.g[m].length, q = pl.mik.find(q => q.m === m), v = q && s.mik[m]; return v ? sinir(Math.round(n * v / q.dog), 1, Math.max(3, n * 2)) : n; };
export function parcalar(O, pl, s) {
  const L = [], T = O.T; for (const m in pl.g) { const I = pl.g[m], n = I.length, c = kacP(pl, s, m); for (let i = 0; i < c; i++) { const q = O.p[I[c < n ? Math.floor((i + .5) * n / c) : i % n]].userData.p, e = i >= n; let x = q.x, z = q.z; if (e) for (let k = 0; k < 9; k++) { const a = i * 2.4 + k, u = .26 + .05 * (i - n); if (O.icinde(q.x + Math.cos(a) * u, q.z + Math.sin(a) * u, .2)) { x = q.x + Math.cos(a) * u; z = q.z + Math.sin(a) * u; break; } } L.push({ m, b: q.b, d: pisD(pl, s, m, q.d), f: 0, r: q.r + (e ? 1.1 * i : 0), x, z, pk: q.pk, s: q.s }); } }
  return L.sort((a, b) => a.s - b.s).slice(0, 48);
}
const taneler = (O, k, n) => { const i = SERPS.indexOf(k), L = O.t.filter(t => t.k === i); return Array.from({ length: L.length ? n : 0 }, (_, j) => { const t = L[Math.floor(j * L.length / Math.min(n, L.length)) % L.length], e = j < L.length ? 0 : .07; return [i, t.x + Math.sin(j * 7.3) * e, t.z + Math.cos(j * 5.1) * e]; }); };
/** Seçimlerden bitmiş tabak: botlar ve süre bitince */
export function tabakYap(Y, O, pl, s) { const T = new Tabak(Y.tabak); for (const p of parcalar(O, pl, s)) T.ekle(p); T.sira = 250; for (const h of O.h) if (s.sos?.includes(h.s)) { const q = { s: h.s, o: h.o, pts: h.pts.map(p => [...p]) }; T.h.push(q); T.sosCiz(q); } for (const k of pl.bah) if (s.bah?.includes(k)) for (const t of taneler(O, k, SEVN[s.sev[k] || 2])) T.tane(...t); return T; }
/** Botun seçimleri */
export function botSec_(pl, ds) {
  const s = bosSec(), ka = () => Math.random() < .20 + ds * .75, cek = (D, H) => { const L = D.filter(() => !ka()), Z = H.filter(x => !D.includes(x)); while (L.length < D.length) L.push(Z[Math.random() * Z.length | 0]); return L; }, nor = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
  s.mal = cek(pl.need, pl.tiles); for (const q of pl.mik) s.mik[q.m] = Math.max(q.adim, Math.round(q.dog * (1 + nor() * (.35 + ds * 1.2)) / q.adim) * q.adim); for (const q of pl.pis) { const i = DKS.indexOf(q.dog); s.pis[q.m] = [Math.random() < ds * .3 ? ['tava', 'su', 'firin'][Math.random() * 3 | 0] : q.yol, DKS[sinir(i + Math.round(nor() * (2.4 + ds * 6.5)), 0, DKS.length - 1)]]; }
  s.sos = cek(pl.sos, pl.sosT); s.bah = cek(pl.bah, pl.bahT); for (const k of pl.bah) s.sev[k] = sinir(pl.sev[k] + Math.round(nor() * (1 + ds * 2)), 1, 4); return s;
}

// ================= havadan düşen, seken parçalar =================
export class Dusen {
  constructor() { this.L = []; this.G = []; }
  /** hedef: {x,y,z,s} (üst nesnenin uzayında) */
  ekle(o, h, gec = 0, yuk = 3) { const k = { o, h, gec, v: 0, y: h.y + yuk, yer: 0, ses: 1 }; o.visible = false; o.position.set(h.x, k.y, h.z); if (h.s) o.scale.setScalar(h.s); this.L.push(k); return k; }
  sil(k, yana) { const i = this.L.indexOf(k); if (i >= 0) this.L.splice(i, 1); this.G.push({ o: k.o, t: 0, yana, s: k.o.scale.x, v: 3.4 }); }
  get canli() { return this.G.length > 0 || this.L.some(k => !k.yer); }
  kare(dt) {
    for (const k of this.L) { if (k.gec > 0) { k.gec -= dt; continue; } const o = k.o, a = Math.min(1, dt * 12); if (!o.visible) o.visible = true; o.position.x += (k.h.x - o.position.x) * a; o.position.z += (k.h.z - o.position.z) * a; if (k.h.s) o.scale.setScalar(o.scale.x + (k.h.s - o.scale.x) * a); if (k.yer) { k.y += (k.h.y - k.y) * a; } else { k.v -= 24 * dt; k.y += k.v * dt; if (k.y <= k.h.y) { k.y = k.h.y; if (k.ses) { ses.cal('birak'); k.ses = 0; k.don?.(); } if (k.v < -2.2) k.v *= -.28; else { k.v = 0; k.yer = 1; } } } o.position.y = k.y; }
    this.G = this.G.filter(g => { g.t += dt; g.v -= 14 * dt; g.o.position.y += g.v * dt; if (g.yana) { g.o.position.x += g.yana * dt * 5; g.o.rotation.z -= g.yana * dt * 7; } g.o.scale.setScalar(Math.max(.001, g.s * (1 - g.t / .5))); if (g.t < .5) return true; g.o.removeFromParent(); g.o.material?.dispose?.(); return false; });
  }
  temiz(kal) { for (const k of [...this.L, ...this.G]) { if (!kal) { k.o.removeFromParent(); k.o.material?.dispose?.(); } } this.L = []; this.G = []; }
}
/** ekranda yükselip kaybolan yazı */
export function ucan(t, k = '', x = innerWidth / 2, y = innerHeight * .27) { const e = el('div', { cls: 'ucan ' + k, txt: t }); e.style.left = x + 'px'; e.style.top = y + 'px'; document.body.append(e); setTimeout(() => e.remove(), 1300); }

const ADM = [['mal', 'Malzeme', '<path d="M4 9h16l-1.5 11h-13zM8 9l3-6M16 9l-3-6"/>'], ['mik', 'Miktar', '<path d="M4 20h16M12 20V7M5 7h14M5 7l-2.500 6h5zM19 7l-2.500 6h5z"/>'.replace(/\.500/g, '.5')], ['pis', 'Pişir', '<path d="M12 21c4 0 6-2.6 6-6 0-4-3-5-3-9-3 1-4 4-4 6-1-.5-1.5-1.5-1.5-3C7 10 6 12.5 6 15c0 3.400 2 6 6 6z"/>'], ['tat', 'Tatlandır', '<path d="M8 9h8l1 11H7zM9 9V6a3 3 0 0 1 6 0v3M11 5h.01M13 5h.01"/>']];
const QX = new THREE.Quaternion(), XV = new THREE.Vector3(1, 0, 0);

// ================= oyuncunun adımları =================
export class Tarif {
  /** h: { R, P (panel), kam(istasyon), resim(m), durum(ist, puan), bitir() } */
  constructor(h) {
    this.h = h; const R = this.R = h.R; this.pl = R.plan; this.s = R.sec_ = bosSec(); this.d = new Dusen(); this.gr = new THREE.Group(); S.s.add(this.gr); this.ip = 2; this.zam = 0; this.bekl = [];
    const p = this.pl; this.K = [{ a: 'mal', t: 'mal' }, ...p.mik.map(q => ({ a: 'mik', t: 'mik', q })), ...p.pis.map(q => ({ a: 'pis', t: 'pis', q })), { a: 'pis', t: 'tab' }, ...(p.sos.length ? [{ a: 'tat', t: 'sec', k: 'sos' }] : []), ...(p.bah.length ? [{ a: 'tat', t: 'sec', k: 'bah' }, { a: 'tat', t: 'sev' }] : [])]; this.i = -1; this.sonraki();
  }
  static sure(p) { return 40 + 13 * (p.mik.length + p.pis.length) + (p.sos.length ? 12 : 0) + (p.bah.length ? 22 : 0); }
  sonra(sn, f) { this.bekl.push([this.zam + sn, f]); }
  get hareket() { return this.d.canli || !!this.oc || this.bekl.length > 0; }
  sonraki() { this.kilit = false; this.i++; const k = this.k = this.K[this.i]; if (!k) return; this.d.temiz(); this.puan = puanT(this.pl, this.s); this.h.durum(k.a, Math.round(this.puan.toplam)); this['k_' + k.t](k); }
  // --- çerçeve ---
  ciz(bas, alt, ic, dugme) {
    const g = ADM.map(([a, ad, d]) => { const L = this.K.filter(k => k.a === a && k.t !== 'tab'); if (!L.length) return null; const n = this.K.indexOf(this.k), b = L.filter(k => this.K.indexOf(k) < n).length; return el('div', { cls: 'adm' + (this.k.a === a ? ' si' : b === L.length ? ' bt' : '') }, ik(d), el('span', { txt: ad }), el('i', { st: `--u:${b / L.length}` })); }).filter(Boolean);
    const ip = el('button', { cls: 'ipb', 'aria-label': 'İpucu' }, 'İpucu ', el('b', { txt: this.ip })); ip.disabled = !this.ip || !this.ipucu || !bas; tik(ip, () => { if (this.kilit || !this.ip || !this.ipucu) return; const f = this.ipucu; this.ipucu = null; this.ip--; ip.lastChild.textContent = this.ip; ip.disabled = true; f(); });
    this.h.P.replaceChildren(el('div', { cls: 'adms' }, ...g), el('div', { cls: 'tkart', key: this.i }, el('div', { cls: 'tbas' }, el('div', {}, el('h2', { txt: bas }), el('p', { txt: alt })), ...(bas && this.k.t !== 'tab' ? [ip] : [])), ...ic, ...(dugme ? [dugme] : []))); this.h.kam(this.ist);
  }
  // --- 1: malzeme / sos / baharat seçimi ---
  secim(L, D, kart, bas, alt, bitti, sec_, cik) {
    const secili = [], N = D.length, by = dug('', '', () => ver()), kap = {}; const guncel = () => { by.disabled = secili.length < N; by.textContent = secili.length < N ? `${N - secili.length} tane daha seç` : 'Tamam'; };
    const ver = () => { if (this.kilit || secili.length < N) return; this.kilit = true; let dg = 0; for (const x of L) { const i = D.includes(x), s = secili.includes(x); kap[x].classList.add(s ? (i ? 'dog' : 'yan') : i ? 'kac' : 'sol'); if (s && i) dg++; } for (const x of secili) if (!D.includes(x)) cik?.(x, true); ses.cal(dg === N ? 'oldu' : dg ? 'sec' : 'hata'); ses.titre(dg === N ? [20, 40, 20] : 40); by.disabled = true; by.textContent = dg === N ? 'Hepsi doğru!' : `${N} üzerinden ${dg} doğru`; ucan(dg === N ? 'Harika!' : `${dg}/${N}`, dg === N ? 'iy' : dg < N / 2 ? 'kt' : ''); bitti([...secili]); };
    const iz = el('div', { cls: 'tizgara' + (L.length <= 6 ? ' az' : L.length <= 9 ? ' uc' : '') }, ...L.map((x, i) => { const b = kap[x] = kart(x); b.style.setProperty('--g', i * 28 + 'ms'); b.setAttribute('aria-pressed', false); tik(b, () => { if (this.kilit || b.classList.contains('ele')) return; const j = secili.indexOf(x); if (j >= 0) { secili.splice(j, 1); b.setAttribute('aria-pressed', false); cik?.(x); } else { if (secili.length >= N) return bil(`En fazla ${N} tane. Önce birini çıkar.`, 1); secili.push(x); b.setAttribute('aria-pressed', true); ses.cal('sec'); ses.titre(8); sec_?.(x); } guncel(); }); return b; }));
    this.ipucu = () => { const Z = L.filter(x => !D.includes(x) && !secili.includes(x)), n = Math.ceil(Z.length / 2); for (const x of Z.slice(0, n)) kap[x].classList.add('ele'); const y = secili.find(x => !D.includes(x)); if (y) { kap[y].click(); kap[y].classList.add('ele'); } bil('Şef yanlışların bir kısmını eledi.'); }; guncel(); this.ciz(bas, alt, [iz], by);
  }
  yerlesim() { // tezgâhtaki seçilmişler iki sıra
    const L = this.d.L, n = L.length, st = Math.min(4, Math.max(2, Math.ceil(n / (n > 4 ? 2 : 1)))); L.forEach((k, i) => { const sr = Math.floor(i / st), sn = Math.min(st, n - sr * st), h = 2.75 / st, G = k.o.userData.G, s = Math.min(1, h * .46 / Math.max(G.ax, G.az), .95 / (G.ust - G.alt + .01)); k.h.s = s; k.h.x = YER.tahta[0] + (i % st - (sn - 1) / 2) * h; k.h.z = YER.tahta[2] + (n > st ? (sr ? .48 : -.48) : 0); k.h.y = YER.tahta[1] - G.alt * s; });
  }
  k_mal() {
    this.ist = 'tahta'; const N = this.pl.need.length, m3 = {}; this.secim(this.pl.tiles, this.pl.need, m => el('button', { cls: 'tk' }, this.h.resim(m), el('span', { txt: M[m].ad })), 'Neler gerekiyor?', `${this.R.Y.ad} için ${N} malzeme seç.`, L => { this.s.mal = L; this.sonra(1.7, () => this.sonraki()); },
      m => { const o = parcaMesh({ m, b: null, d: [0, 0, 0], f: 0, r: 0 }); durus(o, .3); this.gr.add(o); m3[m] = this.d.ekle(o, { x: 0, y: YER.tahta[1], z: 0, s: 1 }, 0, 2.6); this.yerlesim(); o.position.x = m3[m].h.x; o.position.z = m3[m].h.z; }, (m, at) => { if (m3[m]) { this.d.sil(m3[m], at ? (Math.random() < .5 ? -1 : 1) : 0); delete m3[m]; if (!at) this.yerlesim(); } });
  }
  // --- 2: miktar ---
  ornekP(m, i) { const I = this.pl.g[m], q = this.R.O.p[I[i % I.length]].userData.p; return { m, b: q.b, d: [0, 0, 0], f: 0, r: 0, pk: q.pk }; }
  parcaDiz(m, c, ek, ist) { // c parçayı tahtaya ya da kaba dağıt
    while (this.d.L.length > c) this.d.sil(this.d.L.at(-1)); const y0 = YER[ist], bz = { tahta: [2.7, 1.55, 0], tava: [2.0, 1.75, .02], su: [2.0, 1.9, 1.02], firin: [2.1, 1.3, .75] }[ist], n = c, L = this.d.L; let gec = 0; while (L.length < c) { const p = this.ornekP(m, L.length), o = parcaMesh(p); durus(o, ist === 'tahta' ? 0 : L.length * 1.3); o.userData.a = ist === 'tahta' ? 0 : L.length * 1.3; this.gr.add(o); this.d.ekle(o, { x: 0, y: 1, z: 0, s: 1, yeni: 1 }, gec, 2.4); gec += .05; }
    const gx = Math.max(...L.map(k => k.o.userData.G.ax)), gz = Math.max(...L.map(k => k.o.userData.G.az)); let en = null; for (let st = 1; st <= n; st++) { const sr = Math.ceil(n / st), s = Math.min(bz[0] / st / (2 * gx), bz[1] / sr / (2 * gz)); if (!en || s > en[0]) en = [s, st, sr]; } const s = Math.min(1, en[0] * .96) * (ek || 1), [, st, sr] = en;
    L.forEach((k, i) => { const G = k.o.userData.G, j = Math.floor(i / st), sn = Math.min(st, n - j * st), h = k.h; h.s = s; h.x = y0[0] + (ist === 'firin' ? -.36 : 0) + (i % st - (sn - 1) / 2) * Math.min(bz[0] / st, 2.15 * gx * s); h.z = y0[2] + (j - (sr - 1) / 2) * Math.min(bz[1] / sr, 2.15 * gz * s); h.y = y0[1] + bz[2] - G.alt * s; if (h.yeni) { h.yeni = 0; k.o.position.x = h.x; k.o.position.z = h.z; k.y = h.y + 2.4; k.o.scale.setScalar(s); } });
  }
  k_mik({ q }) {
    this.ist = 'tahta'; const gram = q.birim === 'g' || q.birim === 'ml'; let v = q.adim; const say = el('b'), kap = el('div', { cls: 'say2' }, say, el('small', { txt: q.birim })), goz = () => { say.textContent = v; kap.classList.remove('zip'); void kap.offsetWidth; kap.classList.add('zip'); const o = v / q.dog, c = gram ? sinir(Math.round(q.n * o), 1, q.n * 3) : v; this.parcaDiz(q.m, c, gram ? sinir(Math.sqrt(o * q.n / c), .5, 1.18) : 1, 'tahta'); ek.disabled = v <= q.adim; ar.disabled = v >= q.ust; };
    const bas = f => { if (this.kilit) return; v = sinir(v + f * q.adim, q.adim, q.ust); ses.cal(f > 0 && this.pl.g[q.m].length > 1 && q.birim !== 'adet' ? 'kes' : 'sec'); ses.titre(6); goz(); }, ek = tik(el('button', { cls: 'art', txt: '−', 'aria-label': 'Azalt' }), () => bas(-1)), ar = tik(el('button', { cls: 'art', txt: '+', 'aria-label': 'Artır' }), () => bas(1));
    const ipn = el('div', { cls: 'ipn' }); this.ipucu = () => { const a = Math.max(q.adim, Math.round(q.dog * .7 / q.adim) * q.adim), b = Math.max(a + q.adim, Math.round(q.dog * 1.35 / q.adim) * q.adim); ipn.textContent = `Şef: ${a} ile ${b} ${q.birim} arası.`; };
    this.ciz(M[q.m].ad, 'Bir kişilik tabağa ne kadar koyalım?', [el('div', { cls: 'mkt' }, ek, kap, ar), ipn], dug('Tamam', '', () => { if (this.kilit) return; this.kilit = true; this.s.mik[q.m] = v; const p = pMik(v, q); this.tepki(p, p > .98 ? 'Tam ölçü!' : v > q.dog ? 'Biraz fazla' : 'Biraz az', `Şefin ölçüsü: ${q.dog} ${q.birim}`, ipn); this.sonra(1.25, () => this.sonraki()); })); goz();
  }
  tepki(p, iyi, alt, yer) { ucan(iyi, p > .98 ? 'iy' : p < .45 ? 'kt' : ''); ses.cal(p > .98 ? 'oldu' : p < .45 ? 'hata' : 'sec'); ses.titre(p > .98 ? [20, 40, 20] : 25); if (yer) { yer.textContent = alt; yer.classList.add('ac'); } const b = this.h.P.querySelector('.d'); if (b) b.disabled = true; }
  // --- 3: pişirme ---
  k_pis({ q }) {
    let y = null, i = 5; this.ist = 'tava'; const c = kacP(this.pl, this.s, q.m), ipn = el('div', { cls: 'ipn' }), dk = el('b'), kad = el('div', { cls: 'saat2' }, dk, el('small', { txt: 'dakika' })), sl = el('input', { type: 'range', min: 0, max: DKS.length - 1, value: i, 'aria-label': 'Pişirme süresi' }), goz = () => { dk.textContent = DKS[i]; sl.style.setProperty('--u', i / (DKS.length - 1)); sl.setAttribute('aria-valuetext', DKS[i] + ' dakika'); };
    sl.addEventListener('input', () => { if (+sl.value !== i) { i = +sl.value; ses.cal('tik'); ses.titre(4); goz(); } }); const git = f => { if (this.kilit) return; i = sinir(i + f, 0, DKS.length - 1); sl.value = i; ses.cal('tik'); goz(); };
    const yk = {}, yb = el('div', { cls: 'yol' }, ...Object.entries(YOL).map(([k, [a]]) => { const b = yk[k] = el('button', { txt: a, 'aria-pressed': false }); return tik(b, () => { if (this.kilit) return; y = k; for (const z in yk) yk[z].setAttribute('aria-pressed', z === k); by.disabled = false; by.textContent = 'Pişir'; this.d.temiz(); this.ist = k; this.h.kam(k); this.parcaDiz(q.m, c, 1, k); if (k === 'su') this.d.L.forEach(p => { p.h.y = YER.su[1] + 1.12 - p.o.userData.G.yk * .28 * p.h.s; }); }); })), by = dug('Nerede pişsin?', '', () => pisir()); by.disabled = true;
    this.ipucu = () => { const j = DKS.indexOf(q.dog); yk[q.yol].classList.add('isr'); ipn.textContent = `Şef: ${YOL[q.yol][1]}, ${DKS[Math.max(0, j - 2)]} ile ${DKS[Math.min(DKS.length - 1, j + 2)]} dakika arası.`; };
    const pisir = () => { if (this.kilit || !y) return; this.kilit = true; by.disabled = true; by.textContent = 'Pişiyor…'; sl.disabled = true; const v = [y, DKS[i]], p = pPis(v, q); this.s.pis[q.m] = v; ses.cal(y === 'tava' ? 'cos' : y === 'su' ? 'su' : 'alev'); const son = pisD(this.pl, this.s, q.m, q.d); this.oc = { y, t: 0, son, dk: DKS[i], yaz: n => { dk.textContent = n; kad.style.setProperty('--d', this.oc.t); }, bit: () => { const o = DKS[i] / q.dog; this.tepki(p, y !== q.yol ? `Bu ${YOL[q.yol][1]} pişerdi` : p > .98 ? 'Tam kıvamında!' : o > 1 ? (o > 1.6 ? 'Yandı!' : 'Fazla pişti') : o < .5 ? 'Çiğ kaldı' : 'Az pişti', `Şefin tarifi: ${YOL[q.yol][1]} ${q.dog} dakika`, ipn); this.sonra(1.5, () => this.sonraki()); } }; };
    this.ciz(M[q.m].ad, 'Nerede ve kaç dakika pişsin?', [yb, el('div', { cls: 'mkt sr' }, tik(el('button', { cls: 'art', txt: '−', 'aria-label': 'Süreyi azalt' }), () => git(-1)), kad, tik(el('button', { cls: 'art', txt: '+', 'aria-label': 'Süreyi artır' }), () => git(1))), sl, ipn], by); goz();
  }
  ocakKare(dt) { // hızlandırılmış pişirme
    const o = this.oc; o.t = Math.min(1, o.t + dt / 2.6); const u = o.t, L = this.d.L, isi = Math.min(1, u * 6, (1 - u) * 9 + .25); o.yaz(Math.max(1, Math.round(o.dk * u))); const [X, Y, Z] = YER[o.y], don = o.y === 'tava' ? sinir((u - .45) / .16, 0, 1) : 0, yan = Math.max(...L.map(k => k.o.userData.p.d[0]), 0);
    for (const k of L) { const p = k.o.userData.p; p.d = o.son.map(v => v * u); pismeGoster(k.o); if (o.y === 'tava') { durus(k.o, k.o.userData.a, 0); if (don > 0 && don < 1) { QX.setFromAxisAngle(XV, Math.PI * 2 * don); k.o.quaternion.premultiply(QX); } k.o.position.y = k.h.y + Math.sin(Math.PI * don) * 1.1 + Math.abs(Math.sin(this.zam * 31 + k.h.x * 9)) * .014; k.y = k.h.y; } else if (o.y === 'su') { k.o.position.y = k.h.y + Math.sin(this.zam * 6 + k.h.x * 7) * .07; k.o.position.x = k.h.x + Math.sin(this.zam * 3 + k.h.z * 5) * .06; } }
    const say = x => (x | 0) + (Math.random() < x % 1 ? 1 : 0), R_ = (a, b) => a + Math.random() * (b - a); if (o.y === 'tava') { canli.film(.35); for (let i = say(dt * 60); i--;) { const a = Math.random() * 6.283, r = R_(.3, 1.25); canli.kabar(X + Math.cos(a) * r, Y + .125, Z + Math.sin(a) * r, R_(.03, .09), R_(.25, .6)); } if (Math.random() < dt * 9) canli.sicrat(X + R_(-.8, .8), Y + .2, Z + R_(-.7, .7), 2, .9); if (don > .9 && !o.dn) { o.dn = 1; ses.cal('cevir'); canli.sicrat(X, Y + .2, Z, 10, 1.1); } if (Math.random() < dt * (yan > 1.4 ? 12 : 3)) duman(X + R_(-.8, .8), Y + .4, Z, yan > 1.4 ? 1 : 0, .5, yan > 1.4 ? .5 : .16); if (yan > 1.7) for (let i = say(dt * 22); i--;) canli.alev(X + R_(-1, 1), Y + .18, Z + R_(-.8, .8), R_(.5, 1), .45); }
    if (o.y === 'su') { S.kay.value = isi; for (let i = say(dt * 90 * isi); i--;) { const a = Math.random() * 6.283, r = 1.32 * Math.sqrt(Math.random()); canli.kabar(X + Math.cos(a) * r, Y + 1.12, Z + Math.sin(a) * r, R_(.04, .13), R_(.2, .5)); } if (Math.random() < dt * 8) duman(X + R_(-1, 1), Y + 1.6, Z, 0, .7, .22); } if (o.y === 'firin') { S.koz.intensity = 30 * isi; if (yan > 1.4 && Math.random() < dt * 9) duman(X + R_(-1, .6), Y + 2, Z + 1.6, 1, .6, .4); }
    S.yanik[0].material.opacity = o.y === 'tava' ? isi * .75 : 0; S.yanik[1].material.opacity = o.y === 'su' ? isi * .75 : 0; ses.ocak(o.y === 'tava' ? 1.2 * isi : 0, o.y === 'su' ? isi : 0); if (u >= 1) { this.oc = null; this.sogu(); o.bit(); }
  }
  sogu() { ses.ocak(0, 0); S.yanik[0].material.opacity = S.yanik[1].material.opacity = 0; S.kay.value = 0; S.koz.intensity = 0; canli.film(0); }
  // --- tabaklama ---
  k_tab() {
    this.gr.clear(); this.sogu(); canli.sil(); this.ist = 'tabak'; const R = this.R, T = R.T = new Tabak(R.Y.tabak); T.g.position.set(...YER.tabak); S.s.add(T.g); ses.cal('tabak'); this.kilit = true; const L = parcalar(R.O, this.pl, this.s); L.forEach((p, i) => { const o = T.ekle(p), h = { x: o.position.x, y: o.position.y, z: o.position.z }; this.d.ekle(o, h, .35 + i * Math.min(.14, 1.9 / L.length), 3.2); }); T.sira = 250; this.ipucu = null;
    this.ciz('Tabak kuruluyor', this.s.mal && puanT(this.pl, this.s).mal < 100 ? 'Eksik malzemeleri şef tamamladı.' : 'Malzemelerin yerini buluyor.', [], null); this.sonra(1.1 + Math.min(L.length * .14, 1.9), () => { this.d.temiz(true); T.diz(); if (this.i < this.K.length - 1) this.sonraki(); else this.servis('Tabak hazır!'); });
  }
  servis(b) { this.k = { a: 'tat', t: 'tab' }; this.ist = 'tabak'; this.ipucu = null; this.kilit = false; this.puan = puanT(this.pl, this.s); this.h.durum('tat', Math.round(this.puan.toplam)); this.ciz(b, 'Zile bas, jüriye gitsin.', [], dug('Servis et', '', () => { if (!this.kilit) { this.kilit = true; this.h.bitir(); } })); ucan('Servise hazır!', 'iy'); }
  // --- 4: sos ve baharat ---
  k_sec({ k }) {
    this.ist = 'tabak'; const D = this.pl[k], sos = k === 'sos', V = sos ? SOS : SERP; this.secim(this.pl[k + 'T'], D, x => el('button', { cls: 'tk ss' + (sos ? '' : ' bh') }, el('i', { st: sos ? `background:${V[x].r}` : `--r:${V[x].r[0]}` }), el('span', { txt: V[x].ad })), sos ? 'Hangi sos gider?' : 'Hangi baharat gider?', `${D.length} tane seç.`, L => { this.s[k] = L; if (sos) { this.dok = this.R.O.h.filter(h => L.includes(h.s)).map(h => ({ h, i: 0 })); this.sonra(1.3 + this.dok.length * .5, () => { this.dokBitir(); this.son_(); }); } else this.sonra(1.5, () => this.son_()); });
  }
  son_() { if (this.i < this.K.length - 1) this.sonraki(); else this.servis('Tabak hazır!'); }
  dokKare() { const e = this.dok?.[0]; if (!e) return; const T = this.R.T, P = e.h.pts; if (!e.q) { e.q = { s: e.h.s, o: e.h.o, pts: [[...P[0]]] }; T.h.push(e.q); if (Math.random() < .5) ses.cal('su'); } const ad = Math.max(1, Math.ceil(P.length / 22)); for (let j = 0; j < ad && ++e.i < P.length; j++) { e.q.pts.push([...P[e.i]]); T.sosCiz(e.q, e.i); } if (e.i >= P.length) this.dok.shift(); }
  dokBitir() { while (this.dok?.length) this.dokKare(); }
  k_sev() {
    this.ist = 'tabak'; const T = this.R.T, ipn = el('div', { cls: 'ipn' }), sr = {}, ver = (k, n) => { this.s.sev[k] = n; const i = SERPS.indexOf(k); T.t = T.t.filter(t => t.k !== i); this.yag = (this.yag || []).filter(t => t[0] !== i); if (k === 'pudra') T.sosTemiz(); T.taneleriDiz(); if (this.s.bah.includes(k)) this.yag.push(...taneler(this.R.O, k, SEVN[n])); ses.cal('sala'); [...sr[k].children].forEach((b, j) => b.setAttribute('aria-pressed', j + 1 === n)); by.disabled = this.pl.bah.some(k => !this.s.sev[k]); by.textContent = by.disabled ? 'Hepsinin miktarını seç' : 'Tamam'; }, by = dug('Hepsinin miktarını seç', '', () => { if (this.kilit) return; this.kilit = true; const p = ort(this.pl.bah.map(k => Math.max(0, 1 - .4 * Math.abs(this.s.sev[k] - this.pl.sev[k])))); for (const k of this.pl.bah) sr[k].children[this.pl.sev[k] - 1].classList.add('dogr'); this.tepki(p, p > .98 ? 'Tam lezzet!' : p > .5 ? 'Fena değil' : 'Damağa göre değil', '', null); this.sonra(1.3, () => this.servis('Tabak hazır!')); }); by.disabled = true;
    this.ipucu = () => { const k = this.pl.bah.find(k => this.s.sev[k] !== this.pl.sev[k]); if (k) { ver(k, this.pl.sev[k]); bil(`Şef: ${SERP[k].ad} ${SEVB[this.pl.sev[k]].toLocaleLowerCase('tr')} olmalı.`); } };
    this.ciz('Ne kadar serpelim?', 'Her biri için bir ölçü seç.', this.pl.bah.map(k => el('div', { cls: 'svr' }, el('span', {}, el('i', { st: 'background:' + SERP[k].r[0] }), SERP[k].ad), sr[k] = el('div', {}, ...[1, 2, 3, 4].map(n => tik(el('button', { txt: SEVB[n], 'aria-pressed': false }), () => this.kilit || ver(k, n)))))), by);
  }
  kare(dt) { this.zam += dt; this.d.kare(dt); if (this.oc) this.ocakKare(dt); if (this.dok?.length) this.dokKare(); if (this.yag?.length) for (const t of this.yag.splice(0, 3)) this.R.T.tane(...t); const n = this.bekl.filter(b => b[0] <= this.zam); if (n.length) { this.bekl = this.bekl.filter(b => b[0] > this.zam); for (const b of n) b[1](); } }
  /** Bitti ya da süre doldu: tabağı ve puanı kesinleştir */
  kapat() { this.oc = null; this.bekl = []; this.dokBitir(); const R = this.R; if (this.yag?.length && R.T) for (const t of this.yag) R.T.tane(...t); this.d.temiz(!!R.T); this.sil(); if (R.T && !(this.k.t === 'tab' && this.K[this.i]?.t === 'tab')) R.T.diz(); else { R.T?.at(); R.T = tabakYap(R.Y, R.O, this.pl, this.s); R.T.g.position.set(...YER.tabak); S.s.add(R.T.g); } R.puan = puanT(this.pl, this.s); }
  sil() { this.sogu(); canli.sil(); this.gr.removeFromParent(); }
}
