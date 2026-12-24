// Yarış odası: iki oyuncu aynı kanalda durumunu yayınlar
import { bulut } from './bulut.js';
const H = 'ABCDEFGHJKLMNPRSTUVYZ';
export const odaKodu = () => Array.from({ length: 4 }, () => H[Math.random() * H.length | 0]).join('');
export class Ag {
  constructor(degisti) { this.degisti = degisti; this.oda = null; this.ben = {}; this.t0 = 0; this.kod = null; }
  async gir(kod, ben) {
    const b = await bulut(); if (!b?.canli) throw new Error('yok'); await this.cik(); this.kod = kod; this.t0 = Date.now(); this.ben = { v: 3, t0: this.t0, u: b.id, ...ben }; let o = null; const an = this.an = {};
    o = await b.kanal('kepce-' + kod.toLowerCase(), (L, h) => { if (this.an !== an) return; if (!L) { this.oda = null; this.rakip = null; return this.degisti('koptu', h); } this.oku(L); }); if (this.an !== an) return o.cik(); this.oda = o; o.yay(this.ben);
  }
  oku(P) { const L = P.filter(p => p.d.v === 3 && Number.isFinite(p.d.t0)).sort((a, b) => a.d.t0 - b.d.t0 || (a.id < b.id ? -1 : 1)), ben = L.findIndex(p => p.ben); this.dolu = ben >= 2; this.kurucu = ben === 0; this.rakip = this.dolu ? null : L.slice(0, 2).find(p => !p.ben) || null; this.degisti('oda'); }
  yay(p) { for (const k in p) p[k] === null ? delete this.ben[k] : this.ben[k] = p[k]; this.oda?.yay(p); }
  /** Bot rakip: oda açılmaz, rakip bu cihazda oynar */
  async bot(b, ben) { await this.cik(); this.kod = 'BOT'; this.t0 = Date.now(); this.ben = { v: 3, t0: this.t0, ...ben }; this.oda = { yay() {}, cik() {} }; this.dolu = false; this.kurucu = true; this.rakip = { id: b.u, d: { v: 3, u: b.u, ad: b.ad, av: b.av, hz: 1, tur: 'hepsi', uz: 3 } }; }
  async cik() { const o = this.oda; this.an = null; this.oda = null; this.rakip = null; if (o) await o.cik(); }
}
// Rastgele rakip: sırada bekleyenler geliş sırasına göre ikişer eşleşir. Herkes yalnız kendi kaydını yazar,
// iki taraf birbirini gösterince eşleşme tamamdır.
export class Sira {
  constructor(bulundu, durum) { this.bulundu = bulundu; this.durum = durum; this.k = null; this.red = new Map(); }
  async basla(ben, engelli, mod = 'u') {
    const b = await bulut(); if (!b?.canli) throw new Error('yok'); await this.dur(); const an = this.an = {}; this.engelli = engelli; this.t0 = Date.now(); this.kime = null; this.kt = 0; this.ben = { v: 3, t0: this.t0, u: b.id, e: 0, ...ben }; const k = await b.kanal('kepce-sira-' + mod, L => { if (this.an === an && L) { this.L = L; this.bak(); } }); if (this.an !== an) return k.cik(); this.k = k; k.yay(this.ben); this.saat = setInterval(() => this.bak(), 1000);
  }
  bak() {
    if (!this.k || this.bitti) return; const t = Date.now(), L = (this.L || []).filter(p => p.d.v === 3 && Number.isFinite(p.d.t0) && !this.engelli?.(p.d.u)).sort((a, b) => a.d.t0 - b.d.t0 || (a.id < b.id ? -1 : 1)), ben = L.find(p => p.ben); if (!ben) return; const id = ben.id; this.durum?.(L.filter(p => !p.d.e).length);
    const rk = L.find(p => !p.ben && p.id === this.kime && p.d.kime === id); if (rk) { this.bitti = true; this.k.yay({ e: 1 }); const [a, b] = [ben, rk].sort((x, y) => x.id < y.id ? -1 : 1); let h = 7; for (const c of a.id + a.d.t0 + b.id + b.d.t0) h = Math.imul(h, 31) + c.charCodeAt(0) >>> 0; const kod = 'm' + h.toString(36), an = this.an; setTimeout(() => { if (this.an === an) this.dur(); }, 2500); return this.bulundu(kod, rk.d, rk.id); }
    const bos = L.filter(p => !p.d.e && !(this.red.get(p.id) > t)); const sec = k => { if (k === this.kime) return; this.kime = k; this.kt = t; this.k.yay({ kime: k }); };
    const cek = bos.find(p => !p.ben && p.d.kime === id); if (cek) return sec(cek.id);
    if (this.kime) { const h = bos.find(p => p.id === this.kime); if (h && t - this.kt < 6000) return; if (h) this.red.set(this.kime, t + 9000); sec(null); return; }
    const i = bos.findIndex(p => p.ben), e = bos[i % 2 ? i - 1 : i + 1]; if (e && t - this.t0 > 700) sec(e.id);
  }
  async dur() { clearInterval(this.saat); const k = this.k; this.an = null; this.k = null; this.bitti = false; this.L = null; if (k) await k.cik(); }
}
