// Bot rakipler: sırada kimse yokken yarışa çıkan, adı ve şefi olan oyuncular. Bot çıkabileceği rakip aranırken ve ayarlarda yazar; bu genel bilgi kalmalı. Sohbete yazmaz.
// Oyuncunun kendi cihazında çalışır; gerçek tabak dizer ve aynı jüri puanlar.
import { M, YEMEK } from './veri.js';
import { Tabak } from './cekirdek.js';
import { botSec_, puanT, puanYolla, tabakYap } from './tarif.js';
import { odul, siparisler } from './hizli.js';
import { ornek } from './cekirdek.js';
export const botMu = u => /^bot_\d+$/.test(u || '');
// [ad, 0 kadın / 1 erkek, dağınıklık (0 kusursuz), süreden kullandığı pay]
const L = [
  ['karabiber34', 1, .30, .40], ['Tuncay Usta', 1, .07, .52], ['defnoş', 0, .34, .36], ['Bol Soslu', 1, .46, .33], ['Nermin Abla', 0, .11, .55], ['baran.k', 1, .28, .42],
  ['Melisss', 0, .40, .38], ['oklavaci', 1, .22, .48], ['Şirin_06', 0, .50, .35], ['Hakkı Dayı', 1, .14, .60], ['pelinimsi', 0, .26, .41], ['yanık tost', 1, .55, .32],
  ['Zehra Y.', 0, .17, .47], ['cemo', 1, .36, .39], ['tatlıcadı', 0, .30, .45], ['RıfatBey', 1, .09, .50], ['ZeytinDalı', 0, .24, .44], ['emrecan_61', 1, .43, .34],
  ['Soğancık', 0, .38, .37], ['tuzsuz', 1, .52, .33], ['Gülbeyaz', 0, .10, .57], ['mutfak faresi', 0, .33, .36], ['KaptanKepçe', 1, .20, .43], ['burcuuu', 0, .47, .35],
  ['Yozgatlı', 1, .27, .49], ['acıktım ya', 1, .58, .30], ['elif naz', 0, .29, .40], ['ServetAmca', 1, .13, .58], ['Pofuduk', 0, .44, .38], ['doğukan07', 1, .35, .35],
  ['Limonata', 0, .31, .41], ['sarımsak', 1, .39, .37], ['Aysel T.', 0, .08, .54], ['gece kuşu', 1, .25, .39], ['nohut oda', 0, .42, .36], ['Memo', 1, .18, .46],
  ['İnci', 0, .21, .43], ['TavaTava', 1, .48, .31], ['selin.35', 0, .37, .40], ['Çorbacı', 1, .15, .51], ['minikşef', 0, .53, .34], ['Volkan', 1, .32, .42],
  ['HavuçKafa', 1, .45, .33], ['duruu', 0, .23, .45], ['bizim ada', 0, .41, .39], ['Orhan K', 1, .12, .53], ['pilavüstü', 1, .33, .38], ['Rüya', 0, .19, .47],
  ['ShadowWolf', 1, .22, .39], ['KaraŞimşek', 1, .31, .36], ['xXKralXx', 1, .49, .31], ['IceQueen', 0, .16, .46], ['ProGamerTR', 1, .27, .35], ['GeceAvcısı', 1, .20, .44], ['LuckyGirl', 0, .37, .38], ['SilentBlade', 1, .12, .48],
  ['BozkurtTR', 1, .41, .37], ['NightFury07', 1, .24, .40], ['PrensesTR', 0, .45, .39], ['DragonFire', 1, .35, .34], ['YalnızKurt', 1, .29, .43], ['CrazyChef', 1, .18, .42], ['MoonLight', 0, .26, .45], ['Efsane34', 1, .39, .33],
  ['StormRider', 1, .33, .38], ['DeliYürek_', 1, .47, .32], ['SweetPoison', 0, .21, .41], ['NoScope_TR', 1, .54, .30], ['Fırtına', 1, .15, .49], ['BlackRose', 0, .30, .43], ['SnipeR35', 1, .42, .34], ['AsiMelek', 0, .36, .40],
  ['GhostRunner', 1, .25, .37], ['TurboKaplan', 1, .51, .31], ['AngelEyes', 0, .13, .50], ['ReisBurada', 1, .43, .36], ['lazyPanda', 0, .56, .33], ['ZehirliOk', 1, .19, .44], ['LadyPhoenix', 0, .10, .52], ['GameOver_', 1, .38, .35]
];
const kar = (a, b) => { let h = 2166136261 ^ a; h = Math.imul(h ^ b, 16777619); h ^= h >>> 13; h = Math.imul(h, 1540483477); return (h ^ h >>> 15) >>> 0; };
// şefin görünüşü: c t s r b k g e o j
const yuzu = (i, c) => { const z = (k, n) => kar(i * 31 + 7, k * 53 + 11) % n; return [c, z(1, 6), c ? [0, 1, 2, 3, 0, 1, 8][z(2, 7)] : 2 + z(2, 6), z(3, 8), c ? z(4, 4) : z(4, 5), c ? z(5, 5) : 0, z(6, 3) ? 0 : 1 + z(7, 3), z(8, 4), z(9, 8), z(10, 3) ? 0 : z(11, 5)].join(''); };
export const BOTLAR = L.map(([ad, c, ds, hz], i) => ({ u: 'bot_' + (100 + i), ad, av: yuzu(i, c), ds, hz }));
export const seviye = b => b.ds < .16 ? 'Usta' : b.ds < .33 ? 'Kalfa' : 'Çırak';
/** O saatte oyunda olan on iki bot; her saat değişir */
export const oyunda = (t = Date.now()) => { const s = Math.floor(t / 36e5); return BOTLAR.map((b, i) => [kar(s, i * 97 + 3), b]).sort((a, b) => a[0] - b[0]).slice(0, 12).map(x => x[1]); };
/** son: son rakiplerin kimlikleri; az önce oynanan bot mümkünse seçilmez */
export const botSec = (son = [], engelli) => { const A = oyunda().filter(b => !engelli?.(b.u)), L = A.length ? A : BOTLAR.filter(b => !engelli?.(b.u)); if (!L.length) return BOTLAR[0]; const Y = L.filter(b => !son.slice(0, 8).includes(b.u)), S = Y.length ? Y : L; return S[Math.random() * S.length | 0]; };
const ara = (a, b) => a + Math.random() * (b - a), nor = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
/** Örnek tabağın elle yapılmış, kusurlu hali */
export function botTabak(O, Y, ds) {
  const T = new Tabak(Y.tabak), k = ds * 3.0 * ara(.7, 1.3), ku = nor() * k, kay = [nor() * k * .3, nor() * k * .3]; let atla = Math.random() < k * .6 && O.p.length > 3 ? 1 + (Math.random() * (O.p.length - 1) | 0) : -1;
  O.p.forEach((o, i) => { if (i === atla) return; const p = o.userData.p, e = ku + nor() * k * .5, b = p.b && p.b.map(v => v > .02 && v < .98 ? Math.max(.02, Math.min(.98, v + nor() * k * .07)) : v); if (b) for (let j = 0; j < 6; j += 2) if (b[j + 1] - b[j] < .03) { b[j] = p.b[j]; b[j + 1] = p.b[j + 1]; } T.ekle({ m: p.m, b, d: p.d.map(v => Math.max(0, v * (1 + e * .8))), f: p.f || 0, r: p.r + nor() * k * .9, x: p.x + kay[0] + nor() * k * .42, z: p.z + kay[1] + nor() * k * .42, pk: p.pk }); });
  for (const h of O.h) { const q = { s: h.s, o: T.sira++, pts: h.pts.map(v => [v[0] + kay[0] + nor() * k * .12, v[1] + kay[1] + nor() * k * .12]) }; T.h.push(q); T.sosCiz(q); }
  const oran = 1 - Math.random() * Math.min(.9, k); for (const t of O.t) if (Math.random() < oran) T.tane(t.k, t.x + nor() * k * .3, t.z + nor() * k * .3);
  const s = T.yaz(); T.at(); return s;
}
/** Botun yarış boyunca yaptıkları; oyun döngüsünden sürülür */
export class BotSur {
  constructor(b, ag) { this.b = b; this.ag = ag; this.d = ag.rakip.d; this.kod = null; this.rov = 0; this.t = 0; }
  yay(p) { Object.assign(this.d, p); this.ag.degisti('oda'); }
  basla(kod, R) {
    this.mod = R.mod; if (R.mod !== 'u') { this.kod = kod; this.is = 0; this.bitti = false; this.dv = null; this.son = false; this.pu = 0; this.sp = 0; this.seri = 0; this.sr = ara(2.5, 4); if (R.mod === 't') { const p = this.pl = R.plan, s = this.sec = botSec_(p, this.b.ds), t = this.par = puanT(p, s), tp = 1.6 + p.mik.length + p.pis.length * 1.3 + 2; let u = 0; this.A = [['mal', 1.6], ...p.mik.map(() => ['mik', 1]), ...p.pis.map(() => ['pis', 1.3]), ['tat', 2]].map(([k, g], i, L) => ({ k, b: u += g / tp, n: Math.round(t.toplam * i / L.length) })); this.sure = R.kalan * Math.min(.92, .38 + this.b.hz * .6) * ara(.85, 1.1); } else this.L = siparisler(ara(1, 1e6)); return this.yay({ is: 'tanit', n: 0, tb: null, dv: null }); }
    const Y = R.Y, P = Y.p, var_ = f => P.some(f), A = ['kiler', ...(var_(p => p[1].some((v, i) => v !== i % 2)) ? ['tahta'] : []), ...['su', 'firin', 'tava'].filter(k => var_(p => M[p[0]][k] && (p[2] || p[3] || p[4]))), 'tabak', ...(Object.keys(Y.serp).length ? ['serp'] : [])];
    const G = { kiler: 1, tahta: 2, su: 2, firin: 1.8, tava: 2.2, tabak: 3, serp: .7 }; let t = 0; const tp = A.reduce((a, k) => a + G[k], 0); this.A = A.map(k => ({ k, a: t / tp, b: (t += G[k]) / tp })); this.kod = kod; this.is = 0; this.sure = R.kalan * this.b.hz * ara(.85, 1.15); this.tab = null; this.bitti = false; this.say = -1; this.dv = null; this.son = false; this.yay({ is: 'tanit', n: 0, tb: null, dv: null });
  }
  kare(dt, faz, R, mac, kod) {
    if (!this.ag.rakip || !R || !mac || mac.tek) return; this.t += dt; if (kod !== this.kod) this.basla(kod, R);
    if (this.mod === 't' && (faz === 'tarif' || faz === 'bekle') && !this.bitti) {
      this.is += dt * (faz === 'bekle' ? 6 : 1) / this.sure; const e = this.A.find(x => this.is < x.b); if (!e) { this.bitti = true; const T = tabakYap(R.Y, R.O, this.pl, this.sec), s = T.yaz(); T.at(); return this.yay({ is: 'bitti', n: Math.round(this.par.toplam), tb: { e: kod, s, p: puanYolla(this.par) } }); } if (e.k !== this.d.is || e.n !== this.d.n) this.yay({ is: e.k, n: e.n });
    }
    if (this.mod === 'h' && (faz === 'hizli' || faz === 'bekle') && !this.bitti) {
      if (faz === 'bekle') { this.bitti = true; const T = ornek(YEMEK[this.L[Math.max(0, this.sp - 1) % this.L.length].y]), s = T.yaz(); T.at(); return this.yay({ is: 'bitti', n: this.pu, tb: { e: kod, s, p: [this.pu, this.sp] } }); }
      if ((this.sr -= dt) <= 0) { this.sr = ara(3.2, 5) + this.b.ds * ara(2, 9); let h = 0; while (Math.random() < .08 + this.b.ds * .5 && h < 2) h++; this.seri = h ? 0 : this.seri + 1; this.pu = Math.max(0, this.pu - 3 * h) + odul(this.seri); this.sp++; this.yay({ is: 'sip', n: this.pu }); } else if (this.d.is === 'tanit') this.yay({ is: 'sip', n: 0 });
    }
    if (this.mod === 'u' && (faz === 'mutfak' || faz === 'bekle') && !this.bitti) {
      this.tab ??= botTabak(R.O, R.Y, this.b.ds); this.is += dt * (faz === 'bekle' ? 8 : 1) / this.sure; const u = this.is, e = this.A.find(x => u < x.b);
      if (!e) { this.bitti = true; return this.yay({ is: 'bitti', tb: { e: kod, s: this.tab } }); }
      const np = R.O.p.length, n = e.k === 'tabak' ? Math.floor((u - e.a) / (e.b - e.a) * np) : e.k === 'serp' ? np : 0; if (e.k !== this.d.is || n !== this.d.n) this.yay({ is: e.k, n });
    }
    if (faz === 'son') { this.dv ??= this.t + ara(2, 6); if (!this.son && this.t > this.dv) { this.son = true; if (mac.i < mac.y.length - 1) this.yay({ dv: kod }); else if (this.rov++ < 2 && Math.random() < .85) this.yay({ dv: kod }); else this.git = this.t + 5; } if (this.git && this.t > this.git) { this.git = 0; this.ag.rakip = null; this.ag.degisti('oda'); } }
  }
}
