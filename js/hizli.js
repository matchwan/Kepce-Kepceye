// Hızlı Servis: 75 saniye boyunca sipariş yağar; yemeğin malzemelerini bul, tabak dolsun.
import { ornek } from './cekirdek.js';
import { M, MS, YEMEK, YS } from './veri.js';
import { S, YER } from './sahne.js';
import * as ses from './ses.js';
import { el, tik } from './arayuz.js';
import { Dusen, ucan } from './tarif.js';
const rast = s => { let t = s >>> 0; return () => { t = t + 0x6D2B79F5 | 0; let r = Math.imul(t ^ t >>> 15, 1 | t); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; }; };
const karis = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
export const SURE = 75;
const malz = y => [...new Set(YEMEK[y].p.map(p => p[0]))].filter(m => !M[m].gizli), UY = YS.filter(y => malz(y).length >= 3);
/** İki telefonda da aynı sırayla gelen siparişler; kolaydan zora ısınır */
export function siparisler(tohum) { const r = rast(tohum), k = v => karis(UY.filter(y => YEMEK[y].seviye === v), r), [A, B, C] = [k(1), k(2), k(3)]; return [...A.slice(0, 4), ...karis([...A.slice(4), ...B, ...C], r)].map(y => { const D = malz(y), n = Math.min(D.length, 3 + (r() < .35 && YEMEK[y].seviye > 1 ? 1 : 0)), dog = [D[0], ...karis(D.slice(1), r)].slice(0, n), yan = m => M[m] && !M[m].gizli && m !== 'ramekin' && !D.includes(m), Y = [...new Set([...karis(YEMEK[y].yan.filter(yan), r), ...karis(MS.filter(yan), r)])].slice(0, 6 - n); return { y, dog, tiles: karis([...dog, ...Y], r) }; }); }
export const odul = seri => 10 + Math.min(5, Math.max(0, seri - 1));

export class Hizli {
  constructor(h) { this.h = h; this.R = h.R; this.L = siparisler(h.tohum); this.i = -1; this.puan = 0; this.seri = 0; this.say = 0; this.d = new Dusen(); this.zam = 0; this.bekl = []; this.hz = null; this.eski = null; this.sirada(); }
  get hareket() { return this.d.canli || !!this.eski || this.kay > .01 || this.bekl.length > 0; }
  sonra(sn, f) { this.bekl.push([this.zam + sn, f]); }
  yap(i) { const s = this.L[i % this.L.length], T = ornek(YEMEK[s.y]); T.g.position.set(YER.tabak[0] + 6, YER.tabak[1], YER.tabak[2]); T.R.fill(0); T.tR.needsUpdate = true; T.im.visible = false; for (const o of T.p) o.visible = false; T.g.visible = false; S.s.add(T.g); return T; }
  sirada() { this.i++; this.d.temiz(true); this.s = this.L[this.i % this.L.length]; this.T = this.hz || this.yap(this.i); this.hz = null; this.T.g.visible = true; this.kay = 6; this.bul = []; this.kilit = false; this.hata = 0; this.ciz(); this.sonra(.5, () => { if (!this.hz && !this.bitti) this.hz = this.yap(this.i + 1); }); }
  ciz() {
    const s = this.s; this.yv = s.dog.map(() => el('i')); this.h.P.replaceChildren(el('div', { cls: 'tkart sip' }, el('div', { cls: 'sfis' }, el('small', { txt: `${this.i + 1}. sipariş` }), el('h2', { txt: YEMEK[s.y].ad }), el('div', { cls: 'yuva' }, ...this.yv)), el('div', { cls: 'tizgara az' }, ...s.tiles.map((m, i) => { const b = el('button', { cls: 'tk', 'data-m': m }, this.h.resim(m), el('span', { txt: M[m].ad })); b.style.setProperty('--g', i * 25 + 'ms'); return tik(b, e => this.bas(m, b, e)); })))); this.h.kam('tabak');
  }
  bas(m, b, e) {
    if (this.kilit || this.bitti || b.disabled) return; b.disabled = true; const x = e.clientX || innerWidth / 2, y = (e.clientY || innerHeight * .7) - 30; if (!this.s.dog.includes(m)) { b.classList.add('yan'); this.seri = 0; this.hata++; this.puan = Math.max(0, this.puan - 3); ses.cal('hata'); ses.titre(60); ucan('−3', 'kt kc', x, y); return this.h.durum(this.puan); }
    b.classList.add('dog'); this.yv[this.bul.length].className = 'v'; this.bul.push(m); ses.cal('sec'); ses.titre(10); let g = 0; for (const o of this.T.p) if (o.userData.p.m === m) { this.d.ekle(o, { x: o.position.x, y: o.position.y, z: o.position.z }, g, 2.6); g += .04; }
    if (this.bul.length === this.s.dog.length) { this.kilit = true; if (!this.hata) this.seri++; const p = odul(this.seri); this.puan += p; this.say++; this.son = this.s.y; this.h.durum(this.puan); this.sonra(.38, () => { const T = this.T; let g = 0; for (const o of T.p) if (!o.visible && !this.d.L.some(k => k.o === o)) { this.d.ekle(o, { x: o.position.x, y: o.position.y, z: o.position.z }, g, 2); g += .03; } T.sosTemiz(); T.im.visible = true; ses.cal('zil'); ucan('+' + p, 'iy'); if (this.seri > 1) ucan(`${this.seri} seri!`, 'kc', innerWidth / 2, innerHeight * .42); }); this.sonra(1.0, () => { this.eski?.at(); this.eski = this.T; this.sirada(); }); }
  }
  kare(dt) { this.zam += dt; this.d.kare(dt); if (this.kay > 0) { this.kay = Math.max(0, this.kay - this.kay * dt * 11 - dt * .4); this.T.g.position.x = YER.tabak[0] + this.kay; } if (this.eski) { this.eski.g.position.x -= dt * 17; if (this.eski.g.position.x < YER.tabak[0] - 6) { this.eski.at(); this.eski = null; } } const n = this.bekl.filter(b => b[0] <= this.zam); if (n.length) { this.bekl = this.bekl.filter(b => b[0] > this.zam); for (const b of n) b[1](); } }
  /** Süre bitti: son tamamlanan tabak jüriye gider */
  kapat() { this.bitti = true; this.sil(); const y = this.son || this.L[0].y, T = this.R.T = ornek(YEMEK[y]); T.g.position.set(...YER.tabak); S.s.add(T.g); }
  sil() { this.bekl = []; this.d.temiz(true); this.T?.at(); this.hz?.at(); this.eski?.at(); this.T = this.hz = this.eski = null; }
}
