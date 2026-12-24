// Kalıcı kayıt ve canlı kanal. İki yerde çalışır: Claude artifact'i (db + room) ve GitHub Pages (Firebase).
// Ortak arayüz: oku, yaz, guncel, sil, dinle, sorgu, kanal
import { FB, FBS } from './ayar.js';
const sure = (p, ms) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error('süre')), ms))]);

// ---- Claude ----
async function claudeAc() {
  const [db, user, room] = await Promise.all(['db', 'user', 'room'].map(a => sure(window.claude.use(a), 20000).catch(() => null))); const id = user ? await user.id().catch(() => null) : null;
  if (!room && !db) return null; const yzr = user ? await user.can('data.write').catch(() => null) : null;
  return { tur: 'claude', id, kayit: !!(db && id) && yzr !== false, canli: !!room, ozel: false,
    async oku(p) { const s = await sure(db.doc(p).get(), 12000); return s.exists ? s.data() : null; }, yaz: (p, d) => db.doc(p).set(d), guncel: (p, d) => db.doc(p).update(d), sil: p => db.doc(p).delete(),
    dinle: (p, f) => db.doc(p).onSnapshot(s => f(s.exists ? s.data() : null), () => {}),
    sorgu(k, { w = [], o, n = 50 } = {}, f) { let q = db.collection(k); for (const [a, b, c] of w) q = q.where(a, b, c); if (o) q = q.orderBy(...o); q = q.limit(n); const c = s => s.docs.map(d => ({ id: d.id, d: d.data() })); return f ? q.onSnapshot(s => f(c(s)), () => f([])) : sure(q.get(), 12000).then(c); },
    async kanal(ad, f) { const o = await room.join(ad); const k1 = o.onPeers(c => f(c.peers.filter(p => p.kind !== 'agent').map(p => ({ id: String(p.peer), ben: p.sameTab, d: p.presence || {} }))), e => f(null, e.code)); return { yay: p => o.presence(p).catch(e => console.warn('yayın', e?.code)), cik: async () => { k1(); await o.leave().catch(() => {}); } }; } };
}

// ---- Firebase ----
async function fireAc() {
  const [A, H, F] = await Promise.all(['app', 'auth', 'firestore'].map(a => import(FBS + `firebase-${a}.js`))), app = A.initializeApp(FB), au = H.getAuth(app); await sure(new Promise((r, h) => { const k = H.onAuthStateChanged(au, u => { if (u) { k(); r(u); } }, h); au.authStateReady().then(() => { if (!au.currentUser) H.signInAnonymously(au).catch(h); }); }), 20000);
  const db = F.getFirestore(app), id = au.currentUser.uid, yol = p => F.doc(db, ...p.split('/')); let fark = 0;
  const S = { tur: 'firebase', id, kayit: true, canli: true, ozel: true,
    async oku(p) { const s = await sure(F.getDoc(yol(p)), 12000); return s.exists() ? s.data() : null; }, yaz: (p, d) => F.setDoc(yol(p), d), guncel: (p, d) => F.updateDoc(yol(p), d), sil: p => F.deleteDoc(yol(p)),
    dinle: (p, f) => F.onSnapshot(yol(p), s => f(s.exists() ? s.data() : null), e => console.warn('dinle', p, e.code)),
    sorgu(k, { w = [], o, n = 50 } = {}, f) { const q = F.query(F.collection(db, ...k.split('/')), ...w.map(x => F.where(...x)), ...(o ? [F.orderBy(...o)] : []), F.limit(n)), c = s => s.docs.map(d => ({ id: d.id, d: d.data() })); return f ? F.onSnapshot(q, s => f(c(s)), e => { console.warn('sorgu', k, e.code); f([]); }) : sure(F.getDocs(q), 12000).then(c); },
    // canlı kanal: herkes yalnız kendi belgesini yazar; ses kesilen oyuncu 45 sn sonra düşer
    async kanal(ad, f) {
      const kol = F.collection(db, 'oda', ad, 'o'), ben = F.doc(kol, id), gor = new Map(); let d = {}, bk = null, son = 0, acik = true, L = [];
      const yolla = async () => { bk = null; if (!acik) return; son = Date.now(); try { await F.setDoc(ben, { ...d, _z: F.serverTimestamp() }); } catch (e) { console.warn('kanal', e.code); } };
      const ver = () => { const t = Date.now(), c = []; for (const [i, g] of gor) if (i === id || t - g.t < 45000) c.push({ id: i, ben: i === id, d: { ...g.d, u: i } }); f(c); };
      const k1 = F.onSnapshot(F.query(kol, F.limit(30)), s => { const v = new Set(); s.docs.forEach(x => { const y = x.data({ serverTimestamps: 'estimate' }), z = y._z?.toMillis?.() || 0; v.add(x.id); if (x.id === id && !x.metadata.hasPendingWrites && z) fark = z - Date.now(); const e = gor.get(x.id); if (!e || e.z !== z || x.id === id) { const { _z, ...r } = y; const yas = e ? 0 : Math.max(0, Date.now() + fark - z); gor.set(x.id, { z, t: Date.now() - (x.id === id ? 0 : yas), d: r }); } }); for (const i of gor.keys()) if (!v.has(i)) gor.delete(i); ver(); }, e => f(null, e.code));
      const saat = setInterval(() => { if (Date.now() - son > 15000 && !document.hidden) yolla(); ver(); }, 5000), kapan = () => { F.deleteDoc(ben).catch(() => {}); }; addEventListener('pagehide', kapan);
      return { yay: p => { const acil = Object.keys(p).some(k => k !== 'is' && k !== 'n'); for (const k in p) p[k] === null ? delete d[k] : d[k] = p[k]; if (acil) { clearTimeout(bk); bk = setTimeout(yolla, 60); } else if (!bk) bk = setTimeout(yolla, Math.max(120, 6000 - (Date.now() - son))); }, cik: async () => { acik = false; clearInterval(saat); clearTimeout(bk); removeEventListener('pagehide', kapan); k1(); await F.deleteDoc(ben).catch(() => {}); } };
    } };
  return S;
}
let soz = null; export const bulut = () => soz ||= (async () => { try { const b = window.claude?.use ? await claudeAc() : FB ? await fireAc() : null; if (!b) soz = null; return b; } catch (e) { console.warn('bulut', e); soz = null; return null; } })();
