// Sıralama, arkadaşlık, davet ve yazışma
import { bulut } from './bulut.js';
import { odaKodu } from './ag.js';
import { coz, kodla } from './avatar.js';
import { $, el, ik, IK, yuz, bil, tik, dug, kutu, kapat, kayit, temiz, adTemiz } from './arayuz.js';
import * as ses from './ses.js';
import { botMu, BOTLAR, seviye, oyunda } from './bot.js';
export const S = { b: null, id: null, ark: new Map(), gelen: [], yaz: new Map(), kis: new Map(), engel: new Set(kayit.al('engel', [])), son: kayit.al('son', []), okun: kayit.al('okun', {}) };
let H = {}, ben = null; const eng = u => !!u && S.engel.has(u); export { eng as engelli };
const kisi = d => ({ id: String(d.id || ''), ad: adTemiz(d.ad) || 'Şef', av: kodla(coz(d.av)) });
const say = (v, m = 1e7) => Number.isFinite(v) ? Math.max(0, Math.min(m, v)) : 0;
// İstanbul gününe göre dönem anahtarları
const gun = (t = Date.now()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(t);
export const donem = (k, t = Date.now()) => { const g = gun(t); if (k === 'g') return 'g' + g; const d = new Date(g + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return 'h' + d.toISOString().slice(0, 10); };
export const kaldi = k => { const n = new Date(gun() + 'T00:00:00+03:00').getTime(), ek = k === 'g' ? 1 : 7 - (new Date(gun() + 'T12:00:00Z').getUTCDay() + 6) % 7, ms = n + ek * 864e5 - Date.now(), s = Math.floor(ms / 36e5); return s >= 24 ? `${Math.floor(s / 24)} gün ${s % 24} saat` : `${s} saat ${Math.floor(ms % 36e5 / 6e4)} dakika`; };

export async function basla(b0, kancalar) {
  ben = b0; H = kancalar; const b = await bulut(); if (!b) return; S.canli = b.canli; S.id = b.id; if (!b.kayit) { S.yok = true; ciz(); return; }
  S.b = b; try { const e = await b.oku('kisi/' + b.id).catch(() => null); S.ist = { t: say(e?.t), w: say(e?.w), en: say(e?.en, 100) }; await profil(); } catch (e) { console.warn('profil', e); S.b = null; S.yok = true; ciz(); return; }
  b.sorgu(`ark/${b.id}/l`, { n: 200 }, L => { S.ark = new Map(L.map(x => [x.id, { ...kisi({ ...x.d, id: x.id }), d: x.d.d }])); durumlar(); ciz(); });
  b.sorgu(`gelen/${b.id}/i`, { n: 60 }, gelenler);
  b.sorgu('sohbet', { w: [['k', 'array-contains', b.id]], n: 80 }, L => { for (const x of L) { const o = x.d.k?.find(u => u !== b.id); if (!o || eng(o)) continue; const m = (Array.isArray(x.d.m) ? x.d.m : []).slice(-40), e = S.yaz.get(o), s = m.at(-1); S.yaz.set(o, m); if (e && s && s.u !== b.id && s.t !== e.at(-1)?.t && S.acik !== o) { bil(`${S.ark.get(o)?.ad || 'Mesaj'}: ${temiz(s.z, 50)}`); ses.cal('mesaj'); } if (S.acik === o) okundu(o); } ciz(); });
  setInterval(() => { if (!document.hidden) profil(); }, 240000); ciz();
}
let pz = 0; export async function profil(y) { if (y) ben = y; if (!S.b) return; pz = Date.now(); await S.b.yaz('kisi/' + S.id, { ad: ben.ad, av: ben.av, g: pz, ...S.ist }); }
let dz = 0; async function durumlar() { if (!S.b || (Date.now() - dz < 20000 && [...S.ark.keys()].every(u => botMu(u) || S.kis.has(u)))) return; dz = Date.now(); const L = [...S.ark.keys()].filter(u => !botMu(u)).slice(0, 60); await Promise.all(L.map(async u => { const d = await S.b.oku('kisi/' + u).catch(() => null); if (d) S.kis.set(u, d); })); ciz(); }
const acikMi = u => botMu(u) ? oyunda().some(b => b.u === u) : Math.abs(Date.now() - (S.kis.get(u)?.g || 0)) < 360000;
const okundu = u => { const m = S.yaz.get(u)?.at(-1); if (m && S.okun[u] !== m.t) { S.okun[u] = m.t; kayit.yaz('okun', S.okun); } };
const okunmadi = u => { const m = S.yaz.get(u)?.at(-1); return !!m && m.u !== S.id && m.t > (S.okun[u] || 0); };
export const rozet = () => S.gelen.filter(g => g.tip === 'ark').length + [...S.yaz.keys()].filter(okunmadi).length;

// ---- gelen kutusu ----
function gelenler(L) {
  const V = L.map(x => ({ yol: x.id, ...kisi({ ...x.d, id: x.d.k }), tip: x.d.tip, t: say(x.d.t, 1e14), kod: x.d.kod })); const sil = g => S.b.sil(`gelen/${S.id}/i/${g.yol}`).catch(() => {}); const es = new Set(S.gelen.map(g => g.yol)); S.gelen = [];
  for (const g of V) { if (!g.id || eng(g.id)) { sil(g); continue; } if (g.tip === 'kabul') { if (S.ark.get(g.id)?.d === 'istek') { arkYaz(g, 'ok'); bil(g.ad + ' arkadaşlık isteğini kabul etti.'); ses.cal('puan'); } sil(g); }
    else if (g.tip === 'ark') { const a = S.ark.get(g.id); if (a?.d === 'ok') { yolla(g, 'kabul'); sil(g); } else if (a?.d === 'istek') { arkYaz(g, 'ok'); yolla(g, 'kabul'); sil(g); } else { S.gelen.push(g); if (!es.has(g.yol)) { bil(g.ad + ' seni arkadaş eklemek istiyor.'); ses.cal('mesaj'); } } }
    else if (g.tip === 'davet') { sil(g); if (Math.abs(Date.now() - g.t) < 150000 && /^[A-Z]{4}$/.test(g.kod || '') && (S.ark.get(g.id)?.d === 'ok' || S.son.some(s => s.id === g.id))) H.davet?.(g); } else sil(g); } ciz();
}
const yolla = (k, tip, ek = {}) => S.b.yaz(`gelen/${k.id}/i/${S.id}_${tip}`, { k: S.id, tip, ad: ben.ad, av: ben.av, t: Date.now(), ...ek });
const arkYaz = (k, d) => S.b.yaz(`ark/${S.id}/l/${k.id}`, { ad: k.ad, av: k.av, d, t: Date.now() });
const KY = 'Arkadaşlık ve sıralama, oyunun herkese açık sürümünde kaydedilir.';
export async function arkadasEkle(k) { if (S.b && botMu(k.id)) { if (S.ark.has(k.id)) return bil('Zaten listende.'); try { await arkYaz(kisi(k), 'ok'); bil(`${kisi(k).ad} arkadaş listene eklendi.`); ses.cal('puan'); } catch { bil('Olmadı, yeniden dene.', 1); } return; } /* bot: istek beklemez, doğrudan listeye girer */ if (!S.b) return bil(KY, 1); if (!k.id || k.id === S.id) return; const a = S.ark.get(k.id); if (a?.d === 'ok') return bil('Zaten arkadaşsınız.'); if (a) return bil('İsteğin gönderilmiş, yanıt bekleniyor.'); try { const g = S.gelen.find(x => x.id === k.id && x.tip === 'ark'); if (g) return kabul(g); await arkYaz(kisi(k), 'istek'); await yolla(k, 'ark'); bil(`${kisi(k).ad} için istek gönderildi.`); ses.cal('puan'); } catch (e) { console.warn(e); bil('İstek gönderilemedi, yeniden dene.', 1); } }
async function kabul(g) { try { await arkYaz(g, 'ok'); await yolla(g, 'kabul'); await S.b.sil(`gelen/${S.id}/i/${g.yol}`); bil(g.ad + ' artık arkadaşın.'); ses.cal('puan'); } catch { bil('Olmadı, yeniden dene.', 1); } }
const arkSil = k => S.b?.sil(`ark/${S.id}/l/${k.id}`).catch(() => {});
export function engelle(k, sk) { if (!k.id) return; S.engel.add(k.id); kayit.yaz('engel', [...S.engel]); arkSil(k); S.yaz.delete(k.id); S.son = S.son.filter(s => s.id !== k.id); kayit.yaz('son', S.son); if (sk && S.b) S.b.yaz(`sikayet/${S.id}_${k.id}`, { kim: S.id, kimi: k.id, ad: kisi(k).ad, m: (sk.m || []).slice(-10).map(z => temiz(z)), t: Date.now() }).catch(() => {}); bil(sk ? 'Şikâyetin kaydedildi, bu kişi engellendi.' : 'Engellendi. Bir daha eşleşmezsiniz.'); H.engel?.(k.id); ciz(); }
export async function cagir(k) { if (botMu(k.id)) { kapat(); sosKapat(); return H.bot?.(k.id); } if (!S.b) return bil(KY, 1); const kod = odaKodu(); kapat(); sosKapat(); try { await H.oda(kod); await yolla(k, 'davet', { kod }); bil(`${k.ad} yarışa çağrıldı.`); } catch (e) { console.warn(e); bil('Davet gönderilemedi.', 1); } }

// ---- yarış sonucu ----
export function sonRakip(k) { if (!k.id || k.id === S.id) return; S.son = [{ ...kisi(k), t: Date.now() }, ...S.son.filter(s => s.id !== k.id)].slice(0, 12); kayit.yaz('son', S.son); }
/** ben, rk: benzerlik yüzdeleri. Kazanan +50, berabere +25. Aynı kişiyle günde 6 yarış puan getirir. */
export async function macYaz(a, b, rk, n = 1) { // a, b: oynanan raundların toplamı
  const kz = a - b > .05 ? 1 : a - b < -.05 ? 0 : .5; if (botMu(rk)) { const q = kayit.al('botk', {}), e = q[rk] || [0, 0]; q[rk] = [e[0] + 1, e[1] + (kz === 1 ? 1 : 0)]; kayit.yaz('botk', q); rk = 'bot'; } /* botların günlük puan sınırı ortak */ const p = Math.round(a) + kz * 50, ort = Math.round(a / Math.max(1, n) * 10) / 10; if (!S.b) return { p: 0 }; const g = gun(), sy = kayit.al('gunluk', {}), gn = sy.g === g ? sy : { g, r: {} }; gn.r[rk] = (gn.r[rk] || 0) + 1; kayit.yaz('gunluk', gn); if (gn.r[rk] > 6) return { p: 0, sinir: true };
  try { for (const k of ['g', 'h']) { const y = `sira/${donem(k)}/k/${S.id}`, e = await S.b.oku(y); await S.b.yaz(y, { ad: ben.ad, av: ben.av, p: say(e?.p) + p, g: say(e?.g) + (kz === 1 ? 1 : 0), m: say(e?.m) + 1, en: Math.max(say(e?.en, 100), ort), z: Date.now() }); } S.ist = { t: S.ist.t + 1, w: S.ist.w + (kz === 1 ? 1 : 0), en: Math.max(S.ist.en, ort) }; await profil(); SB = {}; return { p }; } catch (e) { console.warn('sıra', e); return { p: 0, hata: true }; }
}

// ================= ekranlar =================
let sek = 'g', gor = null, SB = {}; const K = () => $('sosic');
export function sosAc(k) { gor = k; S.acik = null; $('sos').hidden = false; dz = 0; durumlar(); ciz(true); }
export function sosKapat() { gor = null; S.acik = null; $('sos').hidden = true; }
tik($('sosKap'), () => { if (S.acik) { S.acik = null; gor = 'ark'; ciz(true); } else sosKapat(); });
export function ciz(z) { H.rozet?.(rozet()); if (!gor) return; if (S.acik) return yazCiz(z); $('sosBas').textContent = gor === 'sira' ? 'Sıralama' : 'Arkadaşlar'; $('sosKap').replaceChildren(ik(IK.kapat)); gor === 'sira' ? siraCiz(z) : arkCiz(); }
const bos = t => el('div', { cls: 'sbos', txt: t });
const satir = (k, alt, ...sag) => { const s = el('div', { cls: 'ssat' }, tik(el('button', { cls: 'skis' }, yuz(k.av), el('span', {}, el('b', { txt: k.ad }), alt)), () => kart(k)), ...sag); return s; };
const kdug = (d, a, f, c = '') => tik(el('button', { cls: 'kd ' + c, 'aria-label': a, title: a }, typeof d === 'string' && d[0] === '<' ? ik(d) : d), f);
async function siraCiz(z) {
  const ts = el('div', { cls: 'secim' }, ...[['g', 'Bugün'], ['h', 'Bu hafta']].map(([k, t]) => tik(el('button', { cls: 'cip', txt: t, 'aria-pressed': sek === k }), () => { sek = k; ciz(true); }))), alt = el('div', { cls: 'saci', txt: `Bitmesine ${kaldi(sek)} kaldı. Puan: benzerlik yüzden, kazanana +50.` }); const L = SB[sek];
  if (!z && K().dataset.k === 'sira' + sek && L) return; K().dataset.k = 'sira' + sek; if (!S.b) return K().replaceChildren(ts, bos(S.yok || !S.canli ? KY : 'Bağlanılıyor…')); K().replaceChildren(ts, alt, L ? tablo(L.L) : bos('Yükleniyor…')); if (L && Date.now() - L.t < 40000) return;
  const s = sek; try { const q = await S.b.sorgu(`sira/${donem(s)}/k`, { o: ['p', 'desc'], n: 50 }); SB[s] = { t: Date.now(), L: q.filter(x => !eng(x.id)).map(x => ({ ...kisi({ ...x.d, id: x.id }), p: say(x.d.p), g: say(x.d.g), m: say(x.d.m), en: say(x.d.en, 100) })) }; } catch { if (!L) SB[s] = { t: 0, L: [], h: 1 }; } if (gor === 'sira' && sek === s && !S.acik) K().replaceChildren(ts, alt, SB[s].h ? bos('Sıralama alınamadı. Bağlantını kontrol edip yeniden aç.') : tablo(SB[s].L));
}
function tablo(L) { if (!L.length) return bos(sek === 'g' ? 'Bugün henüz kimse yarışmadı. İlk sen ol!' : 'Bu hafta henüz kimse yarışmadı.'); const b = L.findIndex(k => k.id === S.id); const T = el('div', { cls: 'stab' }, ...L.map((k, i) => { const s = satir(k, el('small', { txt: `${k.g} galibiyet, ${k.m} yarış` }), el('strong', { txt: k.p })); s.prepend(el('i', { cls: 'sno' + (i < 3 ? ' m' + i : ''), txt: i + 1 })); if (i === b) s.classList.add('bn'); return s; })); if (b < 0) T.append(el('div', { cls: 'saci', txt: 'Bir online yarış bitirince sen de burada görünürsün.' })); return T; }
function arkCiz() {
  K().dataset.k = 'ark'; const A = [...S.ark.values()].filter(a => a.d === 'ok').sort((a, b) => acikMi(b.id) - acikMi(a.id) || a.ad.localeCompare(b.ad, 'tr')), I = S.gelen.filter(g => g.tip === 'ark'), B = [...S.ark.values()].filter(a => a.d === 'istek'), N = S.son.filter(s => (!botMu(s.id) || BOTLAR.some(b => b.u === s.id)) && !S.ark.has(s.id) && !eng(s.id) && !I.some(g => g.id === s.id)); if (!S.b) return K().replaceChildren(bos(S.yok ? KY : 'Bağlanılıyor…')); const L = [];
  if (I.length) L.push(el('h3', { txt: 'Gelen istekler' }), ...I.map(g => satir(g, el('small', { txt: 'Arkadaş olmak istiyor' }), kdug('Kabul', 'Kabul et', () => kabul(g), 'yz'), kdug(IK.kapat, 'Reddet', () => S.b.sil(`gelen/${S.id}/i/${g.yol}`)))));
  if (I.length || B.length || N.length) L.push(el('h3', { txt: 'Arkadaşların' })); L.push(...(A.length ? A.map(a => { const o = okunmadi(a.id), m = kdug(IK.sohbet, 'Mesaj yaz', () => yazAc(a)); if (o) m.classList.add('yeni'); return satir(a, el('small', { cls: acikMi(a.id) ? 'on' : '', txt: acikMi(a.id) ? 'Çevrimiçi' : 'Çevrimdışı' }), ...(botMu(a.id) ? [] : [m]), kdug('Yarış', 'Yarışa çağır', () => cagir(a), 'yz')); }) : [bos('Henüz arkadaşın yok. Sıralamadaki birine ya da rakibine dokunup ekleyebilirsin.')]));
  if (B.length) L.push(el('h3', { txt: 'Yanıt beklenenler' }), ...B.map(a => satir(a, el('small', { txt: 'İstek gönderildi' }), kdug(IK.kapat, 'İsteği geri al', () => { arkSil(a); S.b.sil(`gelen/${a.id}/i/${S.id}_ark`).catch(() => {}); }))));
  if (N.length) L.push(el('h3', { txt: 'Son rakiplerin' }), ...N.map(a => satir(a, el('small', { txt: 'Yeniden yarışabilirsiniz' }), kdug(IK.ekle, 'Arkadaş ekle', () => arkadasEkle(a)), kdug('Yarış', 'Yarışa çağır', () => cagir(a), 'yz')))); K().replaceChildren(...L);
}
export async function kart(k) { // bir oyuncunun kartı
  if (botMu(k.id)) { const b = BOTLAR.find(x => x.u === k.id), [t, w] = kayit.al('botk', {})[k.id] || [0, 0], dost = S.ark.has(k.id); if (!b) return; return kutu(el('div', { cls: 'kust' }, yuz(b.av), el('h3', { txt: b.ad })), el('div', { cls: 'kist' }, ...[['Düzey', seviye(b)], ['Yarışınız', t], ['Senin galibiyetin', w]].map(([a, v]) => el('div', {}, el('b', { txt: v }), el('span', { txt: a })))), ...(dost ? [dug('Yarışa çağır', '', () => cagir(k))] : [dug('Arkadaş ekle', '', () => { kapat(); arkadasEkle(k); }), dug('Yeniden yarış', 'k', () => cagir(k))]), el('div', { cls: 'iki' }, dug('Engelle', 'k', () => { kapat(); engelle(k); }), dug('Şikâyet et', 'k', () => { kapat(); engelle(k, { m: [] }); })), dug('Kapat', 'p', kapat)); }
  const b = k.id === S.id, a = S.ark.get(k.id), is = el('div', { cls: 'kist' }), D = []; if (!b && k.id) { if (a?.d === 'ok') D.push(dug('Yarışa çağır', '', () => cagir(k)), dug('Mesaj yaz', 'k', () => { kapat(); yazAc(k); })); else D.push(dug(a ? 'İstek gönderildi' : 'Arkadaş ekle', '', () => { kapat(); arkadasEkle(k); })); if (a?.d !== 'ok' && S.son.some(s => s.id === k.id)) D.push(dug('Yeniden yarış', 'k', () => cagir(k))); D.push(el('div', { cls: 'iki' }, dug('Engelle', 'k', () => { kapat(); engelle(k); }), dug('Şikâyet et', 'k', () => { kapat(); engelle(k, { m: (S.yaz.get(k.id) || []).filter(m => m.u === k.id).map(m => m.z) }); }))); } D.push(dug('Kapat', 'p', kapat));
  kutu(el('div', { cls: 'kust' }, yuz(k.av), el('h3', { txt: k.ad + (b ? ' (sen)' : '') })), is, ...D); if (!S.b || !k.id) return; const d = await S.b.oku('kisi/' + k.id).catch(() => null); if (d) is.replaceChildren(...[['Yarış', say(d.t)], ['Galibiyet', say(d.w)], ['En iyi', '%' + say(d.en, 100).toLocaleString('tr')]].map(([t, v]) => el('div', {}, el('b', { txt: v }), el('span', { txt: t }))));
}
// ---- yazışma ----
function yazAc(k) { S.acik = k.id; S.kim = k; gor ||= 'ark'; $('sos').hidden = false; okundu(k.id); ciz(true); }
const kutuM = (m, b) => el('div', { cls: 'ms' + (b ? ' b' : ''), txt: temiz(m) });
export function mesajKutusu(gonder, HZ) { const i = el('input', { cls: 'ad', maxlength: 120, placeholder: 'Mesaj yaz', 'aria-label': 'Mesaj', autocomplete: 'off', enterkeyhint: 'send' }); let z = 0; const g = m => { const t = temiz(m); if (!t) return; if (Date.now() - z < 700) return bil('Biraz yavaş.'); z = Date.now(); i.value = ''; gonder(t); }; i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); g(i.value); } }); return el('div', { cls: 'yazb' }, ...(HZ ? [el('div', { cls: 'hzl' }, ...HZ.map(h => tik(el('button', { cls: 'cip', txt: h }), () => g(h))))] : []), el('div', { cls: 'yazs' }, i, tik(el('button', { cls: 'kd yz', 'aria-label': 'Gönder' }, ik(IK.yolla)), () => g(i.value)))); }
function yazCiz(z) { const u = S.acik, L = S.yaz.get(u) || []; $('sosBas').textContent = S.kim.ad; $('sosKap').replaceChildren(ik(IK.geri)); let l = K().querySelector('.msl'); if (z || !l || K().dataset.k !== 'y' + u) { K().dataset.k = 'y' + u; l = el('div', { cls: 'msl' }); K().replaceChildren(l, mesajKutusu(m => yazYolla(u, m)), ...(S.b?.ozel ? [] : [el('div', { cls: 'saci', txt: 'Bu sayfadaki yazışmaları, sayfaya davet ettiğin kişiler teknik olarak okuyabilir.' })])); } l.replaceChildren(...(L.length ? L.map(m => kutuM(m.z, m.u === S.id)) : [bos('İlk mesajı sen yaz.')])); l.scrollTop = 1e6; okundu(u); }
async function yazYolla(u, z) { if (!S.b) return; const k = [S.id, u].sort(), y = 'sohbet/' + k.join('_'), m = { u: S.id, t: Date.now(), z }; S.yaz.set(u, [...(S.yaz.get(u) || []), m]); ciz(); try { const e = await S.b.oku(y).catch(() => null); await S.b.yaz(y, { k, m: [...(Array.isArray(e?.m) ? e.m : []), m].slice(-40), z: m.t }); } catch (e) { console.warn(e); bil('Mesaj gitmedi. Yalnız arkadaşlarına yazabilirsin.', 1); } }
