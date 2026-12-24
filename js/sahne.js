// Sahne: pişirilmiş ışıklı mutfak, aletler, şefler, kamera
import { THREE, V } from './cekirdek.js';
import { clone as kopya } from 'three/addons/utils/SkeletonUtils.js';
import { geo as avGeo } from './avatar.js';
import { canliKur, canliKare } from './canli.js';
export const S = { kal: 1 };
export const YER = { firin:[-14.2,.02,-.35], tava:[-9.2,.18,-.35], su:[-5.6,.18,-.35], tahta:[0,.38,.1], tabak:[7,.01,.15], juri:[60,0,-2.5] };
const v3 = (...a) => new THREE.Vector3(...a);
export function alet(ad) { const o = V.glb.aletler.scene.getObjectByName(ad).clone(true), g = new THREE.Group(); g.add(o); o.traverse(c => { if (c.isMesh) { c.castShadow = c.receiveShadow = true; if (c.material.name === 'tahta') { c.material = c.material.clone(); c.material.map = V.doku.acik; } } }); g.name = ad; return g; }
export function kur(canvas) {
  const r = S.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'default' }); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.08; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = true;
  const s = S.s = new THREE.Scene(); s.background = new THREE.Color('#e9d6b4'); S.k = new THREE.PerspectiveCamera(36, 1, .5, 90); S.kp = v3(0, 8, 16); S.kh = v3(0, 2, 0); S.hp = v3().copy(S.kp); S.hh = v3().copy(S.kh);
  // yansıma ortamı: sıcak oda + parlak lambalar
  const e = new THREE.Scene(), kt = (w, h, d, x, y, z, c, g = 1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(g), side: THREE.DoubleSide })); m.position.set(x, y, z); e.add(m); };
  kt(30, 18, 30, 0, 5, 0, '#d8c6ac', .7); kt(29, .2, 29, 0, -3.8, 0, '#8a6a4c', .5); kt(29, 6, .2, 0, 1, -14, '#2a8f8c', .5); for (const x of [-7, 0, 7]) kt(4, .2, 4, x, 11, 0, '#fff7ea', 11); kt(.2, 7, 9, -14, 6, 4, '#ffe2b8', 6); kt(9, 5, .2, 3, 7, 14, '#fff6ea', 5);
  const pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(e, .03).texture; s.environmentIntensity = .62; pm.dispose();
  const g = S.gun = new THREE.DirectionalLight('#fff5e8', 2.1); g.castShadow = true; g.shadow.mapSize.set(1024, 1024); g.shadow.bias = -.0006; g.shadow.normalBias = .02; g.shadow.radius = 5; const c = g.shadow.camera; c.near = 2; c.far = 34; s.add(g, g.target); s.add(new THREE.HemisphereLight('#fff6ea', '#8a705c', .7));
  mutfakKur(s);
  const golge = (w, d, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.ShadowMaterial({ opacity: .34, color: '#3a1f10' })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; m.renderOrder = 1; s.add(m); }; golge(35, 6.3, 0, .004, 0); golge(7.6, 4.4, -7.4, .078, 0); golge(24, 5.5, 0, .004, -9.2); golge(16.8, 4.9, 60, .004, -3.4);
  // aletler
  const A = S.a = {}; const koy = (ad, x, y, z, ry = 0, ol = 1) => { const o = alet(ad); o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(ol); s.add(o); return o; };
  A.tahta = koy('tahta', ...YER.tahta); A.bicak = koy('bicak', 3.4, .42, .4, -.12); A.tava = koy('tava', ...YER.tava, .5); A.su = koy('tencere', ...YER.su); A.firin = koy('firin', ...YER.firin); A.kapak = koy('firinkapak', YER.firin[0] - .36, .25, YER.firin[2] + 1.78); A.cam = koy('firincam', YER.firin[0] - .36, .25, YER.firin[2] + 1.78);
  A.kapak.children[0].position.y -= .0; A.cam.traverse(c => { if (c.isMesh) { c.castShadow = false; c.material = new THREE.MeshStandardMaterial({ color: '#8a5a30', roughness: .05, transparent: true, opacity: .14 }); } });
  // su yüzeyi
  const suM = new THREE.MeshStandardMaterial({ color: '#bcd8d4', roughness: .06, transparent: true, opacity: .40, envMapIntensity: 1.6 }); S.zmn = { value: 0 }; S.kay = { value: 0 };
  suM.onBeforeCompile = q => { q.uniforms.uT = S.zmn; q.uniforms.uK = S.kay; q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vS;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvS=position.xy;'); q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vS; uniform float uT; uniform float uK;').replace('#include <normal_fragment_maps>', 'vec2 w=vec2(sin(vS.x*7.+uT*2.1+sin(vS.y*5.+uT)),cos(vS.y*8.-uT*1.7+sin(vS.x*6.-uT*1.3)))*(.05+.10*uK); w+=uK*.35*vec2(sin(vS.x*19.+uT*9.),cos(vS.y*21.-uT*8.)); normal=normalize(normal+(viewMatrix*vec4(w.x,0.,w.y,0.)).xyz);'); };
  const su = S.suY = new THREE.Mesh(new THREE.CircleGeometry(1.44, 48), suM); su.rotation.x = -Math.PI / 2; su.position.set(YER.su[0], YER.su[1] + 1.12, YER.su[2]); s.add(su);
  S.yanik = [['tava', YER.tava], ['su', YER.su]].map(([, y]) => { const m = new THREE.Mesh(new THREE.RingGeometry(.35, 1.36, 48), new THREE.MeshBasicMaterial({ color: '#ff4a14', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(y[0], .085, y[2]); s.add(m); return m; });
  S.koz = new THREE.PointLight('#ff8a3c', 0, 7, 1.6); S.koz.position.set(YER.firin[0] - .36, 2.4, YER.firin[2] + .3); s.add(S.koz);
  // tezgâh süsü
  koy('tuzluk', 9.6, 0, -1.9, .3); koy('tuzluk', 10.4, 0, -2.2, 0); const si = koy('sise', 11.5, 0, -2, 0); si.traverse(c => { if (c.isMesh && c.material.name === 'plastik') { c.material = c.material.clone(); c.material.color.set('#b8301f'); } }); koy('kase', 4.1, 0, -2.2); koy('kase', 5.3, 0, -2.5, 0, .8); koy('zil', 10.4, 0, 1.3);
  S.kapak = alet('kapak'); S.kapak.scale.setScalar(1.13); S.kapak.visible = false; s.add(S.kapak);
  dumanKur(s); konfetiKur(s); canliKur(s, YER.tava, YER.su); boyut();
}
function mutfakKur(s) {
  const L = V.glb.mutfak.scene; const isik = { mutfak: V.doku.isik_mutfak, juri: V.doku.isik_juri }; for (const t of Object.values(isik)) t.channel = 1;
  const DK = { ceviz: 'ceviz', mermer: 'mermer', cini: 'cini', zemin: 'zemin', acik: 'acik' }, on = {};
  L.traverse(o => { if (!o.isMesh) return; let k = o; while (k && !isik[k.name]) k = k.parent; const im = k ? isik[k.name] : isik.mutfak, ad = o.material.name, kod = ad + im.uuid;
    if (!on[kod]) { const e = o.material; let m; if (ad === 'ampul') m = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffdca8').multiplyScalar(1.6) }); else if (/pirinc|bakir/.test(ad)) m = new THREE.MeshStandardMaterial({ color: ad === 'bakir' ? '#d9703a' : '#dba63e', metalness: .85, roughness: .3, envMapIntensity: 1.25 }); else { m = new THREE.MeshBasicMaterial({ color: ad === 'mermer' ? '#d3cbc2' : DK[ad] ? '#ffffff' : e.color, map: DK[ad] ? V.doku[DK[ad]] : null, lightMap: im, lightMapIntensity: Math.PI * 3.2 }); }
      m.side = /perde|yaprak/.test(ad) ? THREE.DoubleSide : THREE.FrontSide; on[kod] = m; }
    o.material = on[kod]; if (/pirinc|bakir/.test(ad)) o.geometry.computeVertexNormals(); o.castShadow = false; o.matrixAutoUpdate = false; o.updateMatrix(); o.frustumCulled = true; });
  s.add(L);
}
// ---------- kişiler ----------
export class Kisi { // ad: 'juri0..2' ya da avatar kodu
  constructor(ad) { const g = this.g = new THREE.Group(), k = kopya(V.glb.sefler.scene), hz = /^juri\d$/.test(ad), hed = hz ? ad : 'juri0', sil = []; k.traverse(o => { if (!o.isSkinnedMesh) return; let a = o; while (a && a.name !== hed) a = a.parent; if (!a) return sil.push(o); o.frustumCulled = false; o.castShadow = true; o.material = Kisi.mal ||= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62, envMapIntensity: 1.35 }); this.m = o; }); for (const o of sil) o.removeFromParent(); if (!hz) this.giy(ad); g.add(k); this.mx = new THREE.AnimationMixer(k); this.ak = {}; for (const c of V.glb.sefler.animations) this.ak[c.name] = this.mx.clipAction(c); this.simdi = null; this.oyna('bekle', 0); this.mx.setTime(Math.random() * 3); this.ad = ad; Kisi.hep.add(this); }
  giy(kod) { const y = avGeo(kod); y.kul = (y.kul || 0) + 1; if (this.y) this.y.kul--; this.y = y; this.m.geometry = y; }
  oyna(ad, gec = .3, hiz = 1) { const a = this.ak[ad]; if (!a || this.simdi === ad) return; const e = this.ak[this.simdi]; a.reset().setEffectiveTimeScale(hiz).setEffectiveWeight(1).play(); if (e && gec) e.crossFadeTo(a, gec, false); else if (e) e.stop(); this.simdi = ad; }
  at() { this.g.removeFromParent(); this.mx.stopAllAction(); if (this.y) { this.y.kul--; this.y = null; } Kisi.hep.delete(this); }
}
Kisi.hep = new Set();
// ---------- duman/buhar ----------
let D; function dumanKur(s) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(.5, 'rgba(255,255,255,.28)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); D = { h: [], s, t }; for (let i = 0; i < 34; i++) { const p = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false })); p.visible = false; s.add(p); D.h.push({ p, y: 0 }); } }
export function duman(x, y, z, koyu = 0, b = .5, g = .3) { const h = D.h.find(h => h.y <= 0); if (!h) return; h.y = 1; h.hz = .55 + Math.random() * .3; h.g = g; h.b = b; h.p.position.set(x, y, z); h.p.material.color.set(koyu > .5 ? '#4a4038' : '#fff8ee'); h.p.material.rotation = Math.random() * 6; h.vx = (Math.random() - .5) * .3; h.p.visible = true; }
// ---------- konfeti ----------
let KF; function konfetiKur(s) { const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(.22, .13), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), 140); m.visible = false; m.frustumCulled = false; const R = ['#c8321f', '#1f8b8c', '#e0a93a', '#fbf1dc', '#7a3b8f'].map(c => new THREE.Color(c)); for (let i = 0; i < 140; i++) m.setColorAt(i, R[i % 5]); s.add(m); KF = { m, p: [], t: 0 }; }
export function konfeti(x, y, z) { KF.m.visible = true; KF.t = 7; KF.p = Array.from({ length: 140 }, () => ({ x: x + (Math.random() - .5) * 9, y: y + Math.random() * 5, z: z + (Math.random() - .5) * 4, v: -1.4 - Math.random() * 1.8, a: Math.random() * 6, b: Math.random() * 6, w: 2 + Math.random() * 5 })); }
// ---------- kamera: ekrana göre çerçevele ----------
export function boyut() { const w = innerWidth, h = innerHeight; S.w = w; S.h = h; const p = Math.min(devicePixelRatio || 1, 2) * S.kal; S.r.setPixelRatio(Math.max(.6, p)); S.r.setSize(w, h, false); S.k.aspect = w / h; S.k.updateProjectionMatrix(); if (S.son) cerceve(...S.son); }
/** merkez, görünmesi gereken genişlik ve derinlik, eğim (derece), panelin kapladığı alt/yan pay */
export function cerceve(ist, m, en, boy, egim, aninda, yon = 0) {
  S.son = [ist, m, en, boy, egim, 0, yon]; const f = 36 * Math.PI / 180, as = S.w / S.h, yan = as > 1.15, orn = ist === 'ornek', gen = ist === 'genis', sef = ist === 'sef', mnu = ist === 'menu', H = sef ? 7.4 : gen || mnu ? 9 : ist === 'juri' && egim < 20 ? 7.6 : 1.2, altP = yan ? (sef || mnu ? .02 : .10) : gen ? .28 : mnu ? .38 : orn ? .13 : Math.min(.6, (S.panel || S.h * .33) / S.h + .01), ustP = orn ? .19 : mnu && !yan ? .2 : sef ? .03 : .1, sagP = yan ? (sef ? .54 : mnu ? .5 : gen || orn ? 0 : .36) : 0;
  const e = egim * Math.PI / 180, kh = 1 - altP - ustP, kw = 1 - sagP; const dy = ((H > 2 ? 0 : boy * Math.sin(e)) + H * Math.cos(e)) / (2 * Math.tan(f / 2) * kh), dx = en / (2 * Math.tan(f / 2) * as * kw), d = Math.max(dy, dx, 4);
  const y = v3(Math.sin(yon) * Math.cos(e), Math.sin(e), Math.cos(yon) * Math.cos(e)); S.hh.set(...m); S.hp.copy(S.hh).addScaledVector(y, d);
  // paneli hesaba kat: görüntü merkezini kaydır
  S.k.setViewOffset(S.w, S.h, S.w * sagP / 2, S.h * (altP - ustP) / 2, S.w, S.h); if (aninda) { S.kp.copy(S.hp); S.kh.copy(S.hh); }
}
const HD = v3(); let gk = 0;
export function kare(dt, t) {
  const k = 1 - Math.exp(-dt * 5.2); S.kp.lerp(S.hp, k); S.kh.lerp(S.hh, k); S.k.position.copy(S.kp); S.k.lookAt(S.kh); S.zmn.value = t;
  HD.copy(S.kh); S.gun.position.set(HD.x - 5.5, HD.y + 15, HD.z + 6.5); S.gun.target.position.copy(HD); const en = S.golgeEn || 5, c = S.gun.shadow.camera; if (gk !== en) { gk = en; c.left = -en; c.right = en; c.top = en; c.bottom = -en; c.updateProjectionMatrix(); }
  canliKare(dt, t); for (const q of Kisi.hep) if (q.g.visible) q.mx.update(dt);
  for (const h of D.h) if (h.y > 0) { h.y -= dt * h.hz; const u = 1 - h.y; h.p.position.y += dt * (1.5 - u * .6); h.p.position.x += h.vx * dt; h.p.scale.setScalar(h.b * (.6 + u * 2.4)); h.p.material.opacity = h.g * Math.sin(Math.PI * Math.min(1, Math.max(0, u))); if (h.y <= 0) h.p.visible = false; }
  if (KF.t > 0) { KF.t -= dt; const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), b = v3(1, 1, 1), p = v3(); KF.p.forEach((o, i) => { o.y += o.v * dt; o.a += o.w * dt; o.b += o.w * .7 * dt; p.set(o.x + Math.sin(o.a) * .3, o.y, o.z); m.compose(p, q.setFromEuler(e.set(o.a, o.b, 0)), b); KF.m.setMatrixAt(i, m); }); KF.m.instanceMatrix.needsUpdate = true; if (KF.t <= 0) KF.m.visible = false; }
  S.r.render(S.s, S.k); if (S.pip) pipCiz();
}
// ---------- rakip penceresi: ana görüntünün üstüne küçük canlı çekim ----------
let PP; export function pipKur(k) { if (!PP) { const s = new THREE.Scene(); s.background = new THREE.Color('#1c6f70'); s.environment = S.s.environment; s.environmentIntensity = .7; const l = new THREE.DirectionalLight('#fff5e8', 2.2); l.position.set(-4, 9, 8); s.add(l, new THREE.HemisphereLight('#fff6ea', '#8a705c', .7)); const m = new THREE.Mesh(new THREE.BoxGeometry(12, .5, 4), new THREE.MeshStandardMaterial({ color: '#e6d8c4', roughness: .35 })); m.position.set(0, -.25, 2.9); s.add(m); PP = { s, k: new THREE.PerspectiveCamera(24, 1, .5, 60) }; PP.k.position.set(1.6, 4.6, 16.5); PP.k.lookAt(0, 3.3, 0); }  k.g.position.set(0, -2.15, 0); PP.s.add(k.g); }
function pipCiz() { const q = S.pip, r = S.r; r.setScissorTest(true); r.setScissor(q.x, S.h - q.y - q.h, q.w, q.h); r.setViewport(q.x, S.h - q.y - q.h, q.w, q.h); PP.k.aspect = q.w / q.h; PP.k.updateProjectionMatrix(); const g = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; r.render(PP.s, PP.k); r.shadowMap.autoUpdate = g; r.setScissorTest(false); r.setViewport(0, 0, S.w, S.h); }

// ---------- küçük çekimler: sahneyi saydam zeminli resme çevir ----------
const LUT = Uint8Array.from({ length: 256 }, (_, i) => { const v = i / 255; return 255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055); }); const RT = {};
export function cek(s, k, w, h) { const r = S.r, t = RT[w + 'x' + h] ||= new THREE.WebGLRenderTarget(w, h, { samples: 4 }), ca = r.getClearAlpha(), tm = r.toneMapping, px = new Uint8Array(w * h * 4); r.toneMapping = THREE.NoToneMapping; r.setRenderTarget(t); r.setClearAlpha(0); r.clear(); r.render(s, k); r.readRenderTargetPixels(t, 0, 0, w, h, px); r.setRenderTarget(null); r.setClearAlpha(ca); r.toneMapping = tm;
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), I = x.createImageData(w, h), D = I.data; for (let j = 0; j < h; j++) for (let i = 0, a = (h - 1 - j) * w * 4, q = j * w * 4; i < w; i++, a += 4, q += 4) { const al = px[a + 3]; if (!al) continue; const m = 255 / al; D[q] = LUT[Math.min(255, px[a] * m | 0)]; D[q + 1] = LUT[Math.min(255, px[a + 1] * m | 0)]; D[q + 2] = LUT[Math.min(255, px[a + 2] * m | 0)]; D[q + 3] = al; } x.putImageData(I, 0, 0); return c; }
export function miniSahne(is = 2.2) { const s = new THREE.Scene(); s.environment = S.s.environment; s.environmentIntensity = .8; const l = new THREE.DirectionalLight('#fff4e6', is); l.position.set(-3, 6, 4); s.add(l, new THREE.HemisphereLight('#fff6ea', '#8a705c', .5)); return s; }
// oyuncu portresi (avatar kodundan)
let PO; const pb = new Map(), pk = []; let pc = false;
function portreCek(kod) { if (!PO) { PO = { s: miniSahne(2), k: new THREE.PerspectiveCamera(13.5, 1, .5, 60), q: new Kisi(kod) }; PO.q.g.rotation.y = -.16; PO.q.mx.setTime(.4); PO.k.position.set(0, 7.2, 17); PO.k.lookAt(0, 7.0, 0); PO.s.add(PO.q.g); Kisi.hep.delete(PO.q); } PO.q.giy(kod); PO.q.g.updateMatrixWorld(true); return cek(PO.s, PO.k, 128, 128).toDataURL('image/png'); }
export function portre(kod, f) { const v = pb.get(kod); if (v) return f(v); pk.push([kod, f]); if (!pc) { pc = true; const is = () => { const e = pk.shift(); if (!e) return void (pc = false); const [k, g] = e; if (!pb.has(k)) { try { pb.set(k, portreCek(k)); } catch (h) { console.warn(h); } if (pb.size > 160) pb.delete(pb.keys().next().value); } if (pb.has(k)) g(pb.get(k)); setTimeout(is, 12); }; setTimeout(is, 0); } }
