// Çizim çekirdeği: yükleme, malzeme gölgelendiricisi, gerçek kesme, tabak fiziği, sos haritası
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { M, MS, SOS, SOSS, SERP, SERPS, TABAK, TABAKS } from './veri.js';
export { THREE };

export const V = { yemek:{}, doku:{}, glb:{}, ikon:null };
const b64 = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; };

// ---------- yükleme (indirilen bayta göre ilerleme) ----------
const DOSYA = { 'yemek.json':4693, 'aletler.json':498, 'sefler.json':3079, 'mutfak.json':2535, 'ikon.json':1, 'yemek0.jpg':1099, 'yemek1.jpg':1039, 'yemekn0.jpg':1011, 'yemek2.jpg':648, 'yemekn2.jpg':564, 'yemekn1.jpg':782, 'kesit.jpg':665, 'ceviz.jpg':68, 'acik.jpg':53, 'mermer.jpg':136, 'zemin.jpg':39, 'cini.jpg':154, 'isik_mutfak.jpg':777, 'isik_juri.jpg':162, 'cinitabak.jpg':99 };
export async function yukle(ilerle) {
  const top = Object.values(DOSYA).reduce((a, b) => a + b, 0), al = {}; let son = 0;
  const say = () => { const t = Object.entries(al).reduce((a, [k, v]) => a + Math.min(v, DOSYA[k]), 0) / top; if (t > son) ilerle(son = Math.min(1, t)); };
  const oku = async (ad) => {
    for (let d = 0; ; d++) try {
      const r = await fetch('v/' + ad); if (!r.ok) throw new Error(ad + ' ' + r.status);
      const par = []; let n = 0;
      if (r.body && r.body.getReader) { const o = r.body.getReader(); for (;;) { const { done, value } = await o.read(); if (done) break; par.push(value); n += value.length; al[ad] = n / 1024; say(); } }
      else par.push(await r.arrayBuffer());
      al[ad] = DOSYA[ad]; say(); return new Blob(par, { type: ad.endsWith('jpg') ? 'image/jpeg' : 'application/json' });
    } catch (e) { if (d > 1) throw e; await new Promise(r => setTimeout(r, 700)); }
  };
  const resim = async (ad, renk, tekrar) => {
    const u = URL.createObjectURL(await oku(ad)), im = new Image(); im.src = u; await im.decode(); URL.revokeObjectURL(u);
    const t = new THREE.Texture(im); t.colorSpace = renk ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 4; if (tekrar) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; V.doku[ad.split('.')[0]] = t;
  };
  const json = async ad => JSON.parse(await (await oku(ad)).text());
  const gl = new GLTFLoader(), model = async ad => { const d = await json(ad + '.json'); V.glb[ad] = await gl.parseAsync(b64(d.glb), ''); };
  await Promise.all([
    json('yemek.json').then(cozYemek), model('aletler'), model('sefler'), model('mutfak'), json('ikon.json').then(d => V.ikon = d),
    ...['yemek0', 'yemek1', 'yemek2', 'kesit', 'cinitabak'].map(a => resim(a + '.jpg', 1)), ...['yemekn0', 'yemekn1', 'yemekn2'].map(a => resim(a + '.jpg', 0)),
    ...['ceviz', 'acik', 'mermer', 'zemin', 'cini'].map(a => resim(a + '.jpg', 1, 1)), ...['isik_mutfak', 'isik_juri'].map(a => resim(a + '.jpg', 1))]);
  V.doku.isik_mutfak.flipY = V.doku.isik_juri.flipY = false;
  for (const a of ['ceviz', 'acik', 'mermer', 'zemin', 'cini', 'cinitabak']) V.doku[a].flipY = false;
}
function cozYemek(d) {
  for (const ad in d) {
    const q = d[ad], P = new Uint16Array(b64(q.p)), N = new Int8Array(b64(q.n)), U = new Uint16Array(b64(q.u)), I = new Uint16Array(b64(q.i)), n = P.length / 3;
    const p = new Float32Array(P.length), nn = new Float32Array(P.length), u = new Float32Array(U.length);
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { p[i * 3 + k] = q.mn[k] + (q.mx[k] - q.mn[k]) * P[i * 3 + k] / 65535; nn[i * 3 + k] = N[i * 3 + k] / 127; }
    for (let i = 0; i < U.length; i++) u[i] = U[i] / 65535;
    // kesit için eksen boyunca merkez ve yarıçap tablosu
    const NB = 40, cy = new Float32Array(NB), cz = new Float32Array(NB), r = new Float32Array(NB), a = Array.from({ length: NB }, () => [9, -9, 9, -9]);
    for (let t = 0; t < q.g; t++) { const i = I[t], b = Math.max(0, Math.min(NB - 1, Math.round((p[i * 3] - q.mn[0]) / (q.mx[0] - q.mn[0]) * (NB - 1)))), y = p[i * 3 + 1], z = p[i * 3 + 2], w = a[b]; w[0] = Math.min(w[0], y); w[1] = Math.max(w[1], y); w[2] = Math.min(w[2], z); w[3] = Math.max(w[3], z); }
    let son = null; for (let b = 0; b < NB; b++) { if (a[b][0] < 9) son = a[b]; else a[b] = son; } for (let b = NB - 1; b >= 0; b--) { if (a[b]) son = a[b]; else a[b] = son; }
    for (let b = 0; b < NB; b++) { const w = a[b]; cy[b] = (w[0] + w[1]) / 2; cz[b] = (w[2] + w[3]) / 2; r[b] = Math.max(.02, Math.max(w[1] - w[0], w[3] - w[2]) / 2); }
    V.yemek[ad] = { p, n: nn, u, i: I, g: q.g, a: q.a, mn: q.mn, mx: q.mx, cy, cz, r, NB };
  }
}

// ---------- gerçek kesme: ağı düzlemle böl, kesilen yüzü kapat ----------
const DV = 9; // x y z nx ny nz u v kapak
function duzlemKes(ucg, eks, v, yon, src) {
  // yon=+1: eks>v kalsın; -1: eks<v kalsın
  const out = [], kes = [], T = DV * 3, tmp = [];
  for (let t = 0; t < ucg.length; t += T) {
    const d0 = (ucg[t + eks] - v) * yon, d1 = (ucg[t + DV + eks] - v) * yon, d2 = (ucg[t + 2 * DV + eks] - v) * yon;
    if (d0 >= 0 && d1 >= 0 && d2 >= 0) { for (let k = 0; k < T; k++) out.push(ucg[t + k]); continue; }
    if (d0 < 0 && d1 < 0 && d2 < 0) continue;
    const D = [d0, d1, d2]; tmp.length = 0; const ek = ucg[t + 8] > 1.5; let kn = [];
    for (let k = 0; k < 3; k++) {
      const a = t + k * DV, b = t + ((k + 1) % 3) * DV, da = D[k], db = D[(k + 1) % 3];
      if (da >= 0) { const w = []; for (let q = 0; q < DV; q++) w.push(ucg[a + q]); tmp.push(w); }
      if ((da >= 0) !== (db >= 0)) { const s = da / (da - db), w = []; for (let q = 0; q < DV; q++) w.push(ucg[a + q] + (ucg[b + q] - ucg[a + q]) * s); w[eks] = v; tmp.push(w); kn.push(w); }
    }
    for (let k = 1; k + 1 < tmp.length; k++) out.push(...tmp[0], ...tmp[k], ...tmp[k + 1]);
    if (kn.length === 2 && !ek) kes.push(kn[0], kn[1]);
  }
  if (kes.length > 2) {
    let c = [0, 0, 0]; for (const w of kes) for (let k = 0; k < 3; k++) c[k] += w[k] / kes.length; c[eks] = v;
    const nr = [0, 0, 0]; nr[eks] = -yon;
    const kv = (x, y, z) => { const b = Math.max(0, Math.min(src.NB - 1.001, (x - src.mn[0]) / (src.mx[0] - src.mn[0]) * (src.NB - 1))), i = b | 0, f = b - i, L = A => A[i] * (1 - f) + A[i + 1] * f, r = L(src.r); return [x, y, z, ...nr, (z - L(src.cz)) / r, (y - L(src.cy)) / r, 1]; };
    const e1 = (eks + 1) % 3, e2 = (eks + 2) % 3, C = kv(...c);
    for (let k = 0; k < kes.length; k += 2) {
      let a = kes[k], b = kes[k + 1]; const s = (a[e1] - c[e1]) * (b[e2] - c[e2]) - (a[e2] - c[e2]) * (b[e1] - c[e1]); if (Math.abs(s) < 1e-9) continue; if ((s > 0) !== (yon < 0)) [a, b] = [b, a];
      out.push(...C, ...kv(a[0], a[1], a[2]), ...kv(b[0], b[1], b[2]));
    }
  }
  return out;
}
const geoBel = new Map();
const kutu6 = b => b ? [b[0], b[1], b[2], b[3], b[4] ?? 0, b[5] ?? 1] : [0, 1, 0, 1, 0, 1];
export function parcaGeo(m, kutu) {
  const b = kutu6(kutu), ad = m + '|' + b.map(v => v.toFixed(3)).join(','); if (geoBel.has(ad)) return geoBel.get(ad);
  const o = M[m] || {}, src = V.yemek[o.model || m], N = src.i.length, olc = o.olc || [1, 1, 1]; let u = new Array(N * DV);
  for (let t = 0; t < N; t++) { const i = src.i[t], q = t * DV; for (let k = 0; k < 3; k++) { u[q + k] = src.p[i * 3 + k]; u[q + 3 + k] = src.n[i * 3 + k]; } u[q + 6] = src.u[i * 2]; u[q + 7] = src.u[i * 2 + 1]; u[q + 8] = t < src.g ? 0 : 2; }
  const E = [[0, b[0], b[1]], [2, b[2], b[3]], [1, b[4], b[5]]];
  for (const [e, lo, hi] of E) { const L = src.mx[e] - src.mn[e]; if (lo > .004) u = duzlemKes(u, e, src.mn[e] + L * lo, 1, src); if (hi < .996) u = duzlemKes(u, e, src.mn[e] + L * hi, -1, src); }
  const n = u.length / DV, P = new Float32Array(n * 3), Nn = new Float32Array(n * 3), U = new Float32Array(n * 2), K = new Float32Array(n), mn = [9, 9, 9], mx = [-9, -9, -9];
  for (let i = 0; i < n; i++) { const q = i * DV; for (let k = 0; k < 3; k++) { const v = P[i * 3 + k] = u[q + k] * olc[k]; if (v < mn[k]) mn[k] = v; if (v > mx[k]) mx[k] = v; Nn[i * 3 + k] = u[q + 3 + k] / olc[k]; } U[i * 2] = u[q + 6]; U[i * 2 + 1] = u[q + 7]; K[i] = u[q + 8] === 1 ? 1 : u[q + 8] > 1.5 ? .25 : 0; }
  const c = mn.map((v, k) => (v + mx[k]) / 2); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) P[i * 3 + k] -= c[k];
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Nn, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setAttribute('kap', new THREE.BufferAttribute(K, 1)); g.computeBoundingSphere();
  // yatış: en ince eksen yukarı gelsin, tek kesik yüz varsa üste baksın
  const dim = mx.map((v, k) => v - mn[k]); let q0 = new THREE.Quaternion(), eks = new THREE.Vector3(0, 1, 0);
  const kesik = kutu && b.some((v, k) => k % 2 ? v < .996 : v > .004);
  if (kesik || o.olc) {
    const e = dim[0] <= dim[1] && dim[0] <= dim[2] ? 0 : dim[2] <= dim[1] ? 2 : 1, ix = e === 0 ? 0 : e === 2 ? 2 : 4, ters = b[ix] > .004 && b[ix + 1] > .996;
    eks.set(e === 0 ? 1 : 0, e === 1 ? 1 : 0, e === 2 ? 1 : 0); if (ters) eks.negate(); q0.setFromUnitVectors(eks, new THREE.Vector3(0, 1, 0));
    // yatınca uzun yanı x boyunca olsun
    const uz = [0, 1, 2].filter(k => k !== e).sort((a, z) => dim[z] - dim[a])[0], w = new THREE.Vector3(+(uz === 0), +(uz === 1), +(uz === 2)).applyQuaternion(q0);
    if (Math.abs(w.z) > .7) q0.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2));
  }
  // alt/üst yükseklik örnekleri (yatık halde)
  const H = .05, orn = new Map(), v = new THREE.Vector3();
  for (let i = 0; i < n; i++) { v.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]).applyQuaternion(q0); const a = Math.round(v.x / H), z = Math.round(v.z / H), k = a * 1000 + z, w = orn.get(k); if (!w) orn.set(k, [a * H, z * H, v.y, v.y]); else { if (v.y < w[2]) w[2] = v.y; if (v.y > w[3]) w[3] = v.y; } }
  // boş kalan iç hücreleri doldur (büyük düz yüzler)
  const L = [...orn.values()], ax = Math.max(...L.map(w => Math.abs(w[0]))), az = Math.max(...L.map(w => Math.abs(w[1]))), alt = Math.min(...L.map(w => w[2])), ust = Math.max(...L.map(w => w[3]));
  const yk = ust - alt, ince = yk < .36 * 2 * Math.min(ax, az);
  if (ince) for (let x = -ax; x <= ax; x += H) for (let z = -az; z <= az; z += H) { const k = Math.round(x / H) * 1000 + Math.round(z / H); if (!orn.has(k) && (x * x) / (ax * ax) + (z * z) / (az * az) < .8) L.push([x, z, alt, ust]); }
  const r = { g, dim, q0, eks, orn: L, ax, az, yk, ince, src, alt, ust, c, olc }; geoBel.set(ad, r); return r;
}

// ---------- yemek gölgelendiricisi ----------
export const zaman = { value: 0 };
const bosSR = new THREE.DataTexture(new Uint8Array(4), 1, 1); bosSR.needsUpdate = true;
const SOSK = `
uniform sampler2D uSR; uniform sampler2D uSS; uniform float uSosVar; uniform float uSira; varying vec3 vYer; varying vec3 vYerN;
float gSos; float gSosP; vec3 gSosN;
vec3 sosRenk(vec3 c){ gSos=0.; gSosP=.3; gSosN=vec3(0.); if(uSosVar<.5) return c;
  vec2 q=vYer.xz/3.2+.5; vec4 s=texture2D(uSR,q); vec4 o=texture2D(uSS,q); float ok=step(uSira,o.r*255.+.5);
  float k=smoothstep(.02,.16,s.a)*ok*smoothstep(-.25,.35,vYerN.y); vec2 e=vec2(1.6/256.,0.);
  float hx=texture2D(uSR,q+e.xy).a-texture2D(uSR,q-e.xy).a, hz=texture2D(uSR,q+e.yx).a-texture2D(uSR,q-e.yx).a;
  gSos=k*mix(.80,1.,smoothstep(.1,.5,s.a))*mix(1.,.62,o.b); gSosP=o.g; gSosN=vec3(-hx,0.,-hz)*1.7*k; return mix(c, s.rgb*mix(.86,1.06,s.a), gSos); }`;
export function yemekMal(m, duz) {
  const o = M[m] || {}, src = V.yemek[o.model || m], a = src.a;
  const mat = new THREE.MeshStandardMaterial({ map: V.doku['yemek' + a], normalMap: V.doku['yemekn' + a], roughness: o.et ? .46 : m === 'kasar' || m === 'domates' || m === 'ramekin' ? .24 : .42, metalness: 0, envMapIntensity: .9 });
  if (o.delik || m === 'marul') mat.side = THREE.DoubleSide;
  const U = mat.userData.u = { uD: { value: new THREE.Vector3() }, uEks: { value: new THREE.Vector4(0, 1, 0, .2) }, uPis: { value: new THREE.Color(o.pis || '#ffffff') }, uMuh: { value: new THREE.Color(o.muhur || '#5a3016') }, uEt: { value: o.et ? 1 : 0 },
    uKesit: { value: V.doku.kesit }, uHuc: { value: new THREE.Vector2((o.ksr ?? 0) % 4, (o.ksr ?? 0) >> 2) }, uDelik: { value: o.delik || 0 }, uSR: { value: bosSR }, uSS: { value: bosSR }, uSosVar: { value: 0 }, uSira: { value: 0 }, uOrt: { value: 0 }, uYer: { value: new THREE.Matrix4() }, uVur: { value: 0 }, uIslak: { value: 0 }, uKor: { value: new THREE.Vector2(+(o.kor || 0), o.ekkor ? 1 : 0) } };
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float kap; varying float vKap; varying vec3 vLok; varying vec3 vYer; varying vec3 vYerN; uniform mat4 uYer;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvKap=kap; vLok=position; vYer=(uYer*vec4(position,1.)).xyz; vYerN=mat3(uYer)*normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying float vKap; varying vec3 vLok; uniform vec3 uD; uniform vec4 uEks; uniform float uOrt; uniform vec3 uPis; uniform vec3 uMuh; uniform float uEt; uniform sampler2D uKesit; uniform vec2 uHuc; uniform float uDelik; uniform float uVur; uniform float uIslak; uniform vec2 uKor;
float h3(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float gr3(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
${SOSK}`)
      .replace('#include <map_fragment>', `
  vec3 al; float kpk=step(.5,vKap); if(kpk>.5){ if(uDelik>0. && length(vMapUv)<uDelik) discard; vec2 k=clamp(vMapUv*.965,-.985,.985); al=texture2D(uKesit,vec2((uHuc.x+.5+.5*k.x)/4.,1.-(uHuc.y+.5-.5*k.y)/7.)).rgb; } else al=texture2D(map,vMapUv).rgb;
  #ifdef DOUBLE_SIDED
  if(uDelik>0. && !gl_FrontFacing) al=vec3(.42,.58,.16);
  #endif
  float e=clamp((dot(vLok,uEks.xyz)+uOrt)/uEks.w,-1.,1.); float yz=smoothstep(-.35,.35,e); float ben=gr3(vLok*7.)*.6+gr3(vLok*19.)*.4;
  float d=mix(uD.x,uD.y,yz), yan=1.-abs(e); d*=1.-.38*smoothstep(.35,1.,yan)*(1.-uEt*.4)*step(.5,uEks.w*0.+1.);
  float lum=dot(al,vec3(.3,.59,.11)); float pi=max(uD.z,d); float pk=smoothstep(.05,.85,pi); if(uKor.y>.5 && vKap>.1 && vKap<.4){ pk*=.15; d*=.35; }
  if(kpk>.5 && uEt>.5){ float der=1.-abs(e); float ce=smoothstep(der-.42,der+.30,uD.z*1.22-.10); vec3 pr=uPis*(.55+lum*1.5); vec3 pem=mix(al,vec3(.80,.32,.28)*(.6+lum*1.4),smoothstep(.1,.5,uD.z)); al=mix(pem,pr,ce); d*=.55*smoothstep(.55,1.,abs(e)); if(abs(e)>.86) d=max(d,mix(uD.x,uD.y,yz)*.9); }
  else { vec3 pr=uPis*(.45+lum*1.25); al=mix(al,mix(al*mix(vec3(1.),uPis*1.35,.5),pr,(.62+.38*uEt)*(1.-uKor.x*.85)),pk); }
  float mh=smoothstep(.34,1.18,d+(ben-.5)*.75); al=mix(al,uMuh*(.75+.7*ben),mh*.86);
  float yn=smoothstep(1.35,2.05,d+(ben-.5)*.5); al=mix(al,vec3(.018,.014,.012),yn*.94);
  al*=mix(1.,.86,uIslak); al=mix(al,vec3(1.,.93,.7),uVur*.13);
  diffuseColor.rgb*=sosRenk(al);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(mix(roughness,.62,mh*.6+yn*.4),.18,uIslak*.6); roughnessFactor=mix(roughnessFactor,gSosP,gSos);')
      .replace('#include <normal_fragment_maps>', `vec3 mapN=texture2D(normalMap,vNormalMapUv).xyz*2.-1.; mapN=mix(mapN,vec3((ben-.5)*.35,(gr3(vLok*31.)-.5)*.35,1.),kpk); mapN=mix(mapN,vec3(0.,0.,1.),gSos*.8); normal=normalize(tbn*mapN); normal=normalize(normal+(viewMatrix*vec4(gSosN,0.)).xyz);`);
  };
  mat.customProgramCacheKey = () => 'yemek'; return mat;
}
// parça: {m, b:kutu, d:[yüz0,yüz1,iç], f:çevrilmiş, pk:[eksen, yön, alt, üst] piştiği sıradaki yüzleri (sonradan kesilirse de korunur)}
export function pisYuz(p) { const G = parcaGeo(p.m, p.b), k = Math.abs(G.eks.x) > .5 ? 0 : Math.abs(G.eks.y) > .5 ? 1 : 2, y = [G.eks.x, G.eks.y, G.eks.z][k] > 0 ? 1 : -1, b = kutu6(p.b), i = k === 0 ? 0 : k === 2 ? 2 : 4; return [k, y, b[i], b[i + 1]]; }
export function parcaMesh(p) {
  const G = parcaGeo(p.m, p.b), o = new THREE.Mesh(G.g, yemekMal(p.m)); o.castShadow = true; o.receiveShadow = true; o.userData = { p, G };
  const U = o.material.userData.u; if (p.pk) { const [k, y, lo, hi] = p.pk, L = (G.src.mx[k] - G.src.mn[k]) * G.olc[k], a = G.src.mn[k] * G.olc[k], mid = a + L * (lo + hi) / 2; U.uEks.value.set(k === 0 ? y : 0, k === 1 ? y : 0, k === 2 ? y : 0, Math.max(.02, L * (hi - lo) / 2)); U.uOrt.value = (G.c[k] - mid) * y; }
  else U.uEks.value.set(G.eks.x, G.eks.y, G.eks.z, Math.max(.02, (Math.abs(G.eks.x) * G.dim[0] + Math.abs(G.eks.y) * G.dim[1] + Math.abs(G.eks.z) * G.dim[2]) / 2));
  if (M[p.m].altlik) { const R = parcaGeo(M[p.m].altlik, null), r = new THREE.Mesh(R.g, yemekMal(M[p.m].altlik)); r.castShadow = r.receiveShadow = true; r.userData.alt = 1; o.userData.kap = r; r.position.y = -.03; o.add(r); }
  pismeGoster(o); return o;
}
export function pismeGoster(o) {
  const p = o.userData.p, U = o.material.userData.u; U.uD.value.set(p.d[0], p.d[1], p.d[2]);
  if (o.userData.kap) { const s = p.m === 'sufle' ? .52 + .80 * Math.min(1, p.d[2]) - .22 * Math.max(0, Math.min(1, p.d[2] - 1.35)) : 1; o.scale.y = s; o.userData.kap.scale.y = 1 / s; const yr = o.userData.G.dim[1] / 2; o.userData.kaldir = yr * (s - 1); o.userData.kap.position.y = -(o.userData.kaldir) / s - .0 / s; }
}
const kq = new THREE.Quaternion(), YUK = new THREE.Vector3(0, 1, 0), XE = new THREE.Vector3(1, 0, 0);
export function durus(o, aci = 0, ters = false) { // yatık duruş + dönüş + çevrilmiş yüz
  o.quaternion.copy(o.userData.G.q0); if (ters) o.quaternion.premultiply(kq.setFromAxisAngle(XE, Math.PI)); o.quaternion.premultiply(kq.setFromAxisAngle(YUK, aci)); return o;
}

// ---------- tabak: üst üste koyma, sos haritası, serpme ----------
const NH = 68, HB = 3.36, SN = 256;
const profil = (T, x, z) => { if (T.kutu) return Math.abs(x) < T.kutu[0] && Math.abs(z) < T.kutu[1] ? .1 : -.02; const r = Math.hypot(x, z), P = T.pr; if (r > P[P.length - 1][0]) return -.02; for (let i = 1; i < P.length; i++) if (r <= P[i][0]) return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * (r - P[i - 1][0]) / (P[i][0] - P[i - 1][0]); return 0; };
const taneGeo = new THREE.OctahedronGeometry(1, 0); const rnd = s => { let t = s * 1597334677 >>> 0; return () => ((t = Math.imul(t ^ t >>> 15, 2246822519) + 0x9e3779b9 >>> 0) >>> 0) / 4294967296; };
export class Tabak {
  constructor(tip) {
    this.g = new THREE.Group(); this.tip = tip; this.p = []; this.h = []; this.t = []; this.sira = 1; this.H = new Float32Array(NH * NH);
    this.R = new Uint8Array(SN * SN * 4); this.O = new Uint8Array(SN * SN * 4); for (let i = 3; i < this.O.length; i += 4) this.O[i] = 255;
    this.tR = new THREE.DataTexture(this.R, SN, SN); this.tR.colorSpace = THREE.SRGBColorSpace; this.tR.magFilter = this.tR.minFilter = THREE.LinearFilter; this.tS = new THREE.DataTexture(this.O, SN, SN); this.tR.needsUpdate = this.tS.needsUpdate = true;
    this.im = new THREE.InstancedMesh(taneGeo, new THREE.MeshStandardMaterial({ roughness: .6 }), 700); this.im.count = 0; this.im.frustumCulled = false; this.im.castShadow = false; this.im.receiveShadow = true; this.g.add(this.im); this.im.setColorAt(0, new THREE.Color());
    this.tabakKoy(tip);
  }
  tabakKoy(tip) {
    if (this.ob) this.g.remove(this.ob); this.tip = tip; const T = this.T = TABAK[tip]; const kay = V.glb.aletler.scene.getObjectByName(tip); const ob = this.ob = kay.clone(true); ob.updateMatrixWorld(true);
    ob.traverse(c => { if (!c.isMesh) return; c.receiveShadow = c.castShadow = true; const e = c.material, m = c.material = e.clone(), ym = c.matrixWorld.clone(); m.envMapIntensity = 1; if (tip === 't_cini') { m.map = V.doku.cinitabak; m.color.set('#ffffff'); }
      if (/bakir$|pirinc/.test(e.name)) return;
      const U = { uSR: { value: this.tR }, uSS: { value: this.tS }, uSosVar: { value: 1 }, uSira: { value: 0 } };
      m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vYer; varying vec3 vYerN; uniform mat4 uYm;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvYer=(uYm*vec4(position,1.)).xyz; vYerN=vec3(0.,1.,0.);'); s.uniforms.uYm = { value: ym };
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + SOSK).replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb=sosRenk(diffuseColor.rgb);').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,gSosP,gSos);').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor*=1.-gSos;').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize(normal+(viewMatrix*vec4(gSosN,0.)).xyz);'); };
      m.customProgramCacheKey = () => 'tabak' + (m.map ? 1 : 0); });
    this.g.add(ob); this.diz();
  }
  icinde(x, z, pay = 0) { const T = this.T; return T.kutu ? Math.abs(x) < T.kutu[0] - pay && Math.abs(z) < T.kutu[1] - pay : Math.hypot(x, z) < T.R - pay; }
  yuk(x, z) { const i = Math.round((x / HB + .5) * NH), j = Math.round((z / HB + .5) * NH); return i < 0 || j < 0 || i >= NH || j >= NH ? 0 : this.H[j * NH + i]; }
  temizH() { for (let j = 0; j < NH; j++) for (let i = 0; i < NH; i++) this.H[j * NH + i] = profil(this.T, (i / NH - .5) * HB, (j / NH - .5) * HB); }
  otur(o, bas = true) { // parçayı altındakilerin üstüne yerleştir
    const p = o.userData.p, G = o.userData.G, c = Math.cos(p.r), s = Math.sin(p.r), O = G.orn, md = M[p.m]; let a = 0, b = 0;
    const ters = p.f ? 1 : 0, L = O.map(w => { const x = c * w[0] + s * w[1], z = -s * w[0] + c * w[1]; return [x, z, this.yuk(p.x + x, p.z + z) - (ters ? -w[3] : w[2])]; });
    // verilen eğimde dayanma yüksekliği: en sivri birkaç temas yok sayılır
    const kes = md.duz ? .97 : .92, buf = new Float32Array(L.length), dayan = (a, b) => { for (let i = 0; i < L.length; i++) buf[i] = L[i][2] - a * L[i][0] - b * L[i][1]; buf.sort(); return buf[Math.min(buf.length - 1, Math.floor(buf.length * kes))]; };
    let y = dayan(0, 0); if (G.ince && !md.duz) { let sx = 0, sz = 0, sh = 0; for (const w of L) { sx += w[0]; sz += w[1]; sh += w[2]; } const n = L.length; sx /= n; sz /= n; sh /= n; let xx = 1e-6, zz = 1e-6, xh = 0, zh = 0; for (const [x, z, h] of L) { xx += (x - sx) ** 2; zz += (z - sz) ** 2; xh += (x - sx) * (h - sh); zh += (z - sz) * (h - sh); } const ga = xh / xx, gb = zh / zz, e = Math.hypot(ga, gb); if (e > .03) for (const q of [.07, .14, .22, .3, .4, .5]) { const A = ga / e * q, B = gb / e * q, yy = dayan(A, B); if (yy + q * .02 < y) { y = yy + q * .02; a = A; b = B; } } } // en alçak (en kararlı) duruş
    if (o.userData.kap) y = this.yuk(p.x, p.z) + .25; if (md.dok === 12 || p.m === 'patates') y -= .015;
    durus(o, p.r, p.f); if (a || b) { const nr = new THREE.Vector3(-a, 1, -b).normalize(); o.quaternion.premultiply(kq.setFromUnitVectors(YUK, nr)); }
    p.y = y; o.position.set(p.x, y + (o.userData.kaldir || 0), p.z); o.updateMatrix(); o.material.userData.u.uYer.value.copy(o.matrix); const U = o.material.userData.u; U.uSR.value = this.tR; U.uSS.value = this.tS; U.uSosVar.value = 1; U.uSira.value = p.s;
    if (bas) for (const w of O) { const x = p.x + c * w[0] + s * w[1], z = p.z - s * w[0] + c * w[1], h = y + (ters ? -w[2] : w[3]) + a * (x - p.x) + b * (z - p.z), ii = Math.round((x / HB + .5) * NH), jj = Math.round((z / HB + .5) * NH); if (ii >= 0 && jj >= 0 && ii < NH && jj < NH) { const k = jj * NH + ii; if (this.H[k] < h) this.H[k] = h; } }
  }
  diz(haric) { this.temizH(); this.p.sort((a, b) => a.userData.p.s - b.userData.p.s); for (const o of this.p) if (o !== haric) this.otur(o); }
  ekle(p) { p.s = p.s || this.sira++; const o = parcaMesh(p); this.g.add(o); this.p.push(o); this.otur(o); return o; }
  cikar(o) { this.g.remove(o); this.p.splice(this.p.indexOf(o), 1); this.diz(); }
  // sos: noktalar yarıçap içinde kubbe bırakır
  damga(x, z, r, s, sira, say) { const S = SOS[s], c = this._c ||= {}, k = c[s] ||= [1, 3, 5].map(i => parseInt(S.r.slice(i, i + 2), 16)), cx = (x / 3.2 + .5) * SN, cz = (z / 3.2 + .5) * SN, R = r / 3.2 * SN, P = Math.round((S.p ?? .22) * 255), Y = S.k * 255, sy = Math.round((S.say || 0) * 255);
    for (let j = Math.max(0, Math.floor(cz - R)); j <= Math.min(SN - 1, cz + R); j++) for (let i = Math.max(0, Math.floor(cx - R)); i <= Math.min(SN - 1, cx + R); i++) { const d = ((i - cx) ** 2 + (j - cz) ** 2) / (R * R); if (d >= 1) continue; const xx = (i / SN - .5) * 3.2, zz = (j / SN - .5) * 3.2; if (!this.icinde(xx, zz, -.04)) continue; const h = Math.max(28, Y * Math.sqrt(1 - d) * (.95 + .05 * Math.sin(i * .31 + sira) * Math.sin(j * .27))), q = (j * SN + i) * 4; if (this.O[q] !== sira || this.R[q + 3] < h) { this.R[q] = k[0]; this.R[q + 1] = k[1]; this.R[q + 2] = k[2]; this.R[q + 3] = Math.max(h, this.O[q] === sira ? this.R[q + 3] : 0); this.O[q] = sira; this.O[q + 1] = P; this.O[q + 2] = sy; } } }
  sosCiz(h, bas = 1) { const S = SOS[h.s], P = h.pts, w0 = S.w; for (let i = Math.max(1, bas); i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], L = Math.hypot(c - a, d - b), n = Math.max(1, Math.ceil(L / (w0 * .3))); for (let k = 0; k <= n; k++) { const u = k / n, w = h.s === 'pure' ? w0 * (1.12 - .62 * Math.min(1, (i - 1 + u) / 16)) : w0 * (.94 + .1 * Math.sin((i + u) * 2.1)); this.damga(a + (c - a) * u, b + (d - b) * u, w * (P.length < 3 && S.tip === 's' ? 1.5 : 1), h.s, h.o); } } this.tR.needsUpdate = this.tS.needsUpdate = true; }
  sosBas(s, x, z) { const h = { s, o: this.sira++, pts: [[x, z]] }; this.h.push(h); return h; }
  sosEk(h, x, z) { h.pts.push([x, z]); this.sosCiz(h, h.pts.length - 1); }
  sosTemiz() { this.R.fill(0); for (let i = 0; i < this.O.length; i += 4) this.O[i] = this.O[i + 1] = this.O[i + 2] = 0; for (const h of this.h) this.sosCiz(h); for (const t of this.t) if (SERPS[t.k] === 'pudra') this.pudra(t); this.tR.needsUpdate = this.tS.needsUpdate = true; }
  sosGeri() { const h = this.h.pop(); this.sosTemiz(); return h; }
  pudra(t) { const r = rnd((t.x * 997 + t.z * 131 + t.n * 17) * 100 | 0); for (let k = 0; k < 34; k++) { const a = r() * 6.283, q = .19 * Math.sqrt(r()), x = t.x + Math.cos(a) * q, z = t.z + Math.sin(a) * q, i = (x / 3.2 + .5) * SN | 0, j = (z / 3.2 + .5) * SN | 0; if (i < 0 || j < 0 || i >= SN || j >= SN || !this.icinde(x, z)) continue; const e = (j * SN + i) * 4; this.R[e] = this.R[e + 1] = this.R[e + 2] = 252; this.R[e + 3] = 120; this.O[e] = Math.min(255, t.s); this.O[e + 1] = 235; this.O[e + 2] = 60; } this.tR.needsUpdate = this.tS.needsUpdate = true; }
  tane(k, x, z) { // k: serpme sırası
    if (this.im.count >= 690) return null; const t = { k, x, z, n: this.t.length, s: this.sira }; this.t.push(t); this.taneKoy(t); return t; }
  taneKoy(t) { const S = SERP[SERPS[t.k]]; if (SERPS[t.k] === 'pudra') return this.pudra(t); const r = rnd(t.n * 7919 + 3), i = this.im.count++, y = this.yuk(t.x, t.z), m = new THREE.Matrix4(), b = S.b * (.7 + r() * .7), sc = new THREE.Vector3(b, b * .5, b * (.5 + r() * .5)); if (SERPS[t.k] === 'parmesan') sc.set(b * 1.6, b * .3, b * .35); if (SERPS[t.k] === 'nanekuru') sc.y = b * .2; m.compose(new THREE.Vector3(t.x, y + b * .35, t.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * .8, r() * 6.3, r() * .8)), sc); this.im.setMatrixAt(i, m); this.im.setColorAt(i, new THREE.Color(S.r[Math.floor(r() * S.r.length)])); this.im.instanceMatrix.needsUpdate = this.im.instanceColor.needsUpdate = true; }
  taneleriDiz() { this.im.count = 0; for (const t of this.t) if (SERPS[t.k] !== 'pudra') this.taneKoy(t); }
  say(ad) { const k = SERPS.indexOf(ad); let n = 0; for (const t of this.t) if (t.k === k) n++; return n; }
  // ağ için sıkı kayıt
  yaz() {
    const B = [], q = (v, a, b) => Math.max(0, Math.min(255, Math.round((v - a) / (b - a) * 255))), q2 = (v) => { const n = Math.max(0, Math.min(65535, Math.round((v + 2) / 4 * 65535))); B.push(n >> 8, n & 255); };
    const sr = [...this.p.map(o => o.userData.p.s), ...this.h.map(h => h.o)].sort((a, b) => a - b), yeni = new Map(sr.map((s, i) => [s, Math.min(250, i + 1)]));
    B.push(1, TABAKS.indexOf(this.tip), Math.min(60, this.p.length));
    for (const o of this.p.slice(0, 60)) { const p = o.userData.p, b = kutu6(p.b); B.push(MS.indexOf(p.m), ...b.map(v => q(v, 0, 1)), q(p.d[0], 0, 2.5), q(p.d[1], 0, 2.5), q(p.d[2], 0, 2.5), q(((p.r % 6.2832) + 6.2832) % 6.2832, 0, 6.2832), p.f ? 1 : 0, yeni.get(p.s)); if (p.pk) B.push(1 + p.pk[0] * 2 + (p.pk[1] < 0 ? 1 : 0), q(p.pk[2], 0, 1), q(p.pk[3], 0, 1)); else B.push(0); q2(p.x); q2(p.z); }
    const hs = this.h.slice(0, 40); B.push(hs.length); let top = 0;
    for (const h of hs) { let P = h.pts; const ad = Math.max(1, Math.ceil(P.length / Math.max(6, Math.min(70, 420 - top)))); if (ad > 1) P = P.filter((_, i) => i % ad === 0 || i === P.length - 1); P = P.slice(0, 250); top += P.length; B.push(SOSS.indexOf(h.s), yeni.get(h.o), P.length); for (const [x, z] of P) B.push(q(x, -1.6, 1.6), q(z, -1.6, 1.6)); }
    const say = SERPS.map((_, k) => this.t.filter(t => t.k === k)); for (const L of say) { const n = Math.min(255, L.length), g = Math.min(48, n); B.push(n, g); for (let i = 0; i < g; i++) { const t = L[Math.floor(i * L.length / g)]; B.push(q(t.x, -1.6, 1.6), q(t.z, -1.6, 1.6)); } }
    let s = ''; for (const v of B) s += String.fromCharCode(v); return btoa(s);
  }
  static oku(str) {
    const B = new Uint8Array(b64(str)); let i = 0; const al = () => { if (i >= B.length) throw new Error('kısa'); return B[i++]; }, q = (a, b) => a + (b - a) * al() / 255, q2 = () => (al() * 256 + al()) / 65535 * 4 - 2;
    if (al() !== 1) throw new Error('sürüm'); const T = new Tabak(TABAKS[al()] || 't_beyaz'), is = [];
    for (let n = Math.min(60, al()); n > 0; n--) { const m = MS[al()]; const b = [0, 0, 0, 0, 0, 0].map(() => q(0, 1)), d = [q(0, 2.5), q(0, 2.5), q(0, 2.5)], r = q(0, 6.2832), f = al(), s = al(), e = al(), pk = e ? [Math.min(2, (e - 1) >> 1), (e - 1) & 1 ? -1 : 1, q(0, 1), q(0, 1)] : null, x = q2(), z = q2(); if (!m) continue; for (let k = 0; k < 6; k += 2) if (b[k + 1] - b[k] < .015) { b[k] = 0; b[k + 1] = 1; } is.push([s, 0, { m, b: b.every((v, k) => k % 2 ? v > .995 : v < .005) ? null : b, d, r, f, pk, x, z, s }]); }
    for (let n = Math.min(40, al()); n > 0; n--) { const s = SOSS[al()], o = al(), k = al(), pts = []; for (let j = 0; j < k; j++) pts.push([q(-1.6, 1.6), q(-1.6, 1.6)]); if (s && k) is.push([o, 1, { s, o, pts: pts.length < 2 ? [pts[0], [pts[0][0] + .004, pts[0][1]]] : pts }]); }
    is.sort((a, b) => a[0] - b[0]); for (const [s, t, v] of is) { T.sira = s; if (t) { T.h.push(v); T.sosCiz(v); } else T.ekle(v); } T.sira = 251;
    SERPS.forEach((_, k) => { const n = al(), g = al(), P = []; for (let j = 0; j < g; j++) P.push([q(-1.6, 1.6), q(-1.6, 1.6)]); for (let j = 0; j < n && g; j++) { const p = P[j % g], e = j < g ? 0 : .06; T.tane(k, p[0] + Math.sin(j * 7.3) * e, p[1] + Math.cos(j * 5.1) * e); } }); return T;
  }
  at() { this.g.removeFromParent(); this.tR.dispose(); this.tS.dispose(); this.im.dispose(); for (const o of this.p) o.material.dispose(); }
}
// yemeğin örnek tabağını kur
export function ornek(Y) {
  const T = new Tabak(Y.tabak), is = [];
  Y.p.forEach((p, i) => is.push([i + 1, 0, p])); (Y.sos || []).forEach((s, i) => is.push([s.o === 0 ? 0 : s.o === .5 ? 1.5 : s.o === .3 ? 3.5 : 90 + i, 1, s])); is.sort((a, b) => a[0] - b[0]);
  for (const [, t, v] of is) if (t) { const h = { s: v.s, o: T.sira++, pts: v.pts.map(p => [...p]) }; T.h.push(h); T.sosCiz(h); } else T.ekle({ m: v[0], b: v[1].every((q, k) => k % 2 ? q === 1 : q === 0) ? null : v[1], d: [v[2], v[3], v[4]], x: v[5], z: v[6], r: v[7] * Math.PI / 180, f: 0, pk: M[v[0]].oncepis ? [1, 1, 0, 1] : null });
  const r = rnd(77); for (const k in Y.serp) { const y = Y.sy?.[k] || [0, 0, T.T.kutu ? .85 : Math.min(.8, T.T.R * .75)]; for (let i = 0; i < Y.serp[k]; i++) { const a = r() * 6.283, q = y[2] * Math.sqrt(r()); T.tane(SERPS.indexOf(k), y[0] + Math.cos(a) * q, y[1] + Math.sin(a) * q); } }
  return T;
}
