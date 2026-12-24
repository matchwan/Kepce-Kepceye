// Oyuncunun şefi: Blender'da yapılmış parçalar burada seçilen renklerle tek gövdede birleşir
import { THREE, V } from './cekirdek.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export const SEC = {
  c: { ad: 'Cinsiyet', s: ['Kadın', 'Erkek'] },
  t: { ad: 'Ten', r: ['#f6d3b4', '#eebd94', '#dfa277', '#c98a5e', '#9c623e', '#6b4029'] },
  s: { ad: 'Saç', p: ['kisa', 'geri', 'dalga', 'kivircik', 'kut', 'uzun', 'topuz', 'atkuyruk', null], s: ['Kısa', 'Geriye taralı', 'Dalgalı', 'Kıvırcık', 'Küt', 'Uzun', 'Topuz', 'At kuyruğu', 'Kel'] },
  r: { ad: 'Saç rengi', r: ['#1b120e', '#3b2115', '#6e3d1e', '#a8541c', '#d8a550', '#8c1f1a', '#b9b4ab', '#2f4f8a'] },
  b: { ad: 'Başlık', p: [null, 'toque', 'bandana', 'bere', 'esarp'], s: ['Yok', 'Aşçı şapkası', 'Bandana', 'Bere', 'Eşarp'] },
  k: { ad: 'Bıyık, sakal', p: [null, 'pala', 'kivrik', 'ince', 'sakal'], s: ['Yok', 'Pala bıyık', 'Kıvrık bıyık', 'İnce bıyık', 'Sakal'] },
  g: { ad: 'Gözlük', r: [null, '#26201e', '#a3271c', '#c9962f'], s: ['Yok', 'Siyah', 'Kırmızı', 'Altın'] },
  e: { ad: 'Göz', r: ['#3a2014', '#6b4522', '#3d6a3a', '#3a6f9c'] },
  o: { ad: 'Önlük', r: ['#c8321f', '#1f8b8c', '#d98a1a', '#7a3b8f', '#2f5f9c', '#4f8a35', '#d0567f', '#2b2c33'] },
  j: { ad: 'Ceket', r: ['#f6f1e6', '#26282f', '#0f4a4c', '#7d1f1a', '#e9d3b0'] }
};
export const SR = Object.keys(SEC), adet = k => (SEC[k].p || SEC[k].r || SEC[k].s).length;
const sinir = (v, n) => Number.isFinite(v) ? Math.max(0, Math.min(n - 1, v | 0)) : 0;
export const kodla = a => SR.map(k => sinir(a[k], adet(k)).toString(36)).join('');
export const coz = s => { const a = {}; s = String(s || ''); SR.forEach((k, i) => a[k] = sinir(parseInt(s[i], 36), adet(k))); return a; };
// sıra: c t s r b k g e o j
export const HAZIR = ['1200100000', '0065200210', '1306110020', '0430000030'];
export const rastgele = c => { const a = {}; for (const k of SR) a[k] = Math.random() * adet(k) | 0; a.c = c ?? a.c; if (!a.c) a.k = 0; else if (a.b === 4) a.b = 1; if (Math.random() < .6) a.g = 0; if (Math.random() < .7) a.j = 0; if (!a.c && a.s === 8) a.s = 5; return a; };
const YUVA = ['ten', 'sac', 'kas', 'serit', 'onluk', 'ceket', 'dudak', 'goz', 'ak', 'kara', 'agizic', 'beyaz', 'gozluk', 'kirpik'];
const bul = ad => { let m = null; V.glb.sefler.scene.traverse(o => { if (!m && o.isSkinnedMesh) { let p = o; while (p && p.name !== ad) p = p.parent; if (p) m = o; } }); return m; };
const bel = new Map();
export function geo(kod) {
  if (bel.has(kod)) { const g = bel.get(kod); bel.delete(kod); bel.set(kod, g); return g; } const a = coz(kod), kd = a.c === 0, sc = SEC.s.p[a.s], bs = SEC.b.p[a.b], L = ['p_govde_' + (kd ? 'k' : 'e'), 'p_kafa_' + (kd ? 'k' : 'e')];
  if (sc && bs !== 'esarp') L.push(`p_sac_${sc}_${bs === 'toque' || bs === 'bere' ? 1 : 0}`); if (bs) L.push('p_sapka_' + bs); const by = SEC.k.p[a.k]; if (by) L.push(by === 'sakal' ? 'p_sakal' : 'p_biyik_' + by); if (a.g) L.push('p_gozluk');
  const c = h => new THREE.Color(h), ten = c(SEC.t.r[a.t]), sac = c(SEC.r.r[a.r]), on = c(SEC.o.r[a.o]), ck = c(SEC.j.r[a.j]);
  const R = { ten, sac, kas: a.r === 4 || a.r === 6 ? sac.clone().multiplyScalar(.62) : sac, serit: on, onluk: on, ceket: ck, dudak: ten.clone().lerp(c('#a02a2c'), kd ? .72 : .42), goz: c(SEC.e.r[a.e]), ak: c('#fffdf6'), kara: c('#120c0a'), agizic: c('#5a1a18'), beyaz: c('#fbf8f0'), gozluk: c(SEC.g.r[a.g] || '#26201e'), kirpik: c('#1c120e') };
  const P = L.map(ad => { const m = bul(ad); if (!m) return null; const s = m.geometry, n = s.attributes.position.count, g = new THREE.BufferGeometry(), k = (ad, z) => { const q = s.attributes[ad], A = new Float32Array(n * z); for (let i = 0; i < n; i++) for (let j = 0; j < z; j++) A[i * z + j] = q.getComponent(i, j); return new THREE.BufferAttribute(A, z); };
    g.setAttribute('position', k('position', 3)); g.setAttribute('normal', k('normal', 3)); g.setAttribute('skinWeight', k('skinWeight', 4)); const si = s.attributes.skinIndex, S = new Uint16Array(n * 4); for (let i = 0; i < n * 4; i++) S[i] = si.array[(i / 4 | 0) * (si.isInterleavedBufferAttribute ? si.data.stride : si.itemSize) + (si.offset || 0) + i % 4]; g.setAttribute('skinIndex', new THREE.BufferAttribute(S, 4));
    const q = s.attributes.color, C = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const r = R[YUVA[Math.round(q.getX(i) * 32) - 1]] || ten, y = Math.min(1, q.getY(i)); C[i * 3] = r.r * y; C[i * 3 + 1] = r.g * y; C[i * 3 + 2] = r.b * y; } g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setIndex(s.index ? new THREE.BufferAttribute(new Uint32Array(s.index.array), 1) : null); return g; }).filter(Boolean);
  const g = mergeGeometries(P); for (const p of P) p.dispose(); bel.set(kod, g); if (bel.size > 24) { const [k, e] = bel.entries().next().value; bel.delete(k); e.kul || e.dispose(); } return g;
}
