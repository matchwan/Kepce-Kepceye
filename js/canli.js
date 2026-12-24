// Canlı pişirme: sıçrayan yağ, köpüren tereyağı, kaynayan su, alev. Yalnız görüntü; puanı etkilemez.
import { THREE } from './cekirdek.js';
const SIF = new THREE.Matrix4().makeScale(0, 0, 0), m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), v = new THREE.Vector3(), b = new THREE.Vector3();
let Y, K, A, F, KP, az = 1;
const havuz = (s, geo, mat, n) => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; for (let i = 0; i < n; i++) m.setMatrixAt(i, SIF); s.add(m); return { m, n, i: 0, p: Array.from({ length: n }, () => ({ o: 0 })) }; };
const al = h => { const p = h.p[h.i]; h.i = (h.i + 1) % h.n; return p; };
export function canliKur(s, tava, su) {
  Y = havuz(s, new THREE.SphereGeometry(1, 6, 5), new THREE.MeshStandardMaterial({ color: '#ffd05a', roughness: .1, emissive: '#8a4a00', emissiveIntensity: .5 }), 70);
  K = havuz(s, new THREE.SphereGeometry(1, 10, 5, 0, 6.2832, 0, 1.5), new THREE.MeshStandardMaterial({ color: '#fff3d2', roughness: .12, transparent: true, opacity: .8, depthWrite: false, envMapIntensity: 1.2 }), 170); K.m.renderOrder = 3; Y.m.renderOrder = 3;
  // tavadaki yağ: ısındıkça belirir, parlar, dalgalanır
  const fm = new THREE.MeshStandardMaterial({ color: '#7a3f08', roughness: .16, transparent: true, opacity: 0, envMapIntensity: .7, depthWrite: false }), t = { value: 0 }; fm.onBeforeCompile = q => { q.uniforms.uT = t; q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vS;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvS=position.xy;'); q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vS; uniform float uT;').replace('#include <normal_fragment_maps>', 'vec2 w=vec2(sin(vS.x*9.+uT*3.+sin(vS.y*7.+uT*2.)),cos(vS.y*10.-uT*2.6+sin(vS.x*8.)))*.16; normal=normalize(normal+(viewMatrix*vec4(w.x,0.,w.y,0.)).xyz);'); };
  F = new THREE.Mesh(new THREE.CircleGeometry(1.36, 40), fm); F.rotation.x = -Math.PI / 2; F.position.set(tava[0], tava[1] + .125, tava[2]); F.renderOrder = 1; F.t = t; s.add(F);
  // tencerede kabaran köpük
  const kg = new THREE.SphereGeometry(1.40, 56, 22, 0, 6.2832, 0, 1.571), P = kg.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), g = 1 + .16 * Math.sin(x * 9 + Math.cos(z * 7)) * Math.cos(z * 11 + Math.sin(x * 6)); P.setY(i, P.getY(i) * g); } kg.computeVertexNormals(); KP = new THREE.Mesh(kg, new THREE.MeshStandardMaterial({ color: '#e9dfca', roughness: .4, transparent: true, opacity: 0 })); KP.position.set(su[0], su[1] + 1.10, su[2]); KP.scale.set(1, .001, 1); KP.visible = false; s.add(KP);
  // alev
  const c = document.createElement('canvas'); c.width = 64; c.height = 96; const x = c.getContext('2d'); for (const [r, g, ren] of [[27, 1, '255,90,10,.5'], [19, .8, '255,160,30,.75'], [10, .55, '255,244,190,.95']]) { const d = x.createRadialGradient(32, 66, 1, 32, 66, r); d.addColorStop(0, `rgba(${ren})`); d.addColorStop(1, `rgba(${ren.replace(/,[^,]*$/, ',0')})`); x.fillStyle = d; x.save(); x.translate(32, 66); x.scale(1, 1 + g * .9); x.translate(-32, -66 - g * 6); x.beginPath(); x.ellipse(32, 66, r, r * 1.25, 0, 0, 7); x.fill(); x.restore(); }
  const dk = new THREE.CanvasTexture(c); dk.colorSpace = THREE.SRGBColorSpace; A = Array.from({ length: 26 }, () => { const p = new THREE.Sprite(new THREE.SpriteMaterial({ map: dk, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); p.visible = false; p.center.set(.5, .28); s.add(p); return { p, o: 0 }; }); A.i = 0;
  A.l = new THREE.PointLight('#ff9a3c', 0, 9, 1.4); A.l.position.set(tava[0], tava[1] + 1.6, tava[2]); s.add(A.l);
}
export const azalt = k => { az = k < .8 ? .45 : 1; };
/** yağ damlası: tavadan sıçrar, düşer */
export function sicrat(x, y, z, n = 1, g = 1) { for (let i = 0; i < n; i++) { if (Math.random() > az) continue; const p = al(Y), a = Math.random() * 6.283, h = (.3 + Math.random() * .8) * g; Object.assign(p, { o: 1, x, y, z, vx: Math.cos(a) * h, vz: Math.sin(a) * h, vy: (1.6 + Math.random() * 2.2) * g, r: .013 + Math.random() * .021, yer: y - .02 }); } }
/** yüzeyde büyüyüp patlayan kabarcık */
export function kabar(x, y, z, r, s = .5) { if (Math.random() > az) return; Object.assign(al(K), { o: s, s, x, y, z, r }); }
export function alev(x, y, z, b = 1, s = .5) { const h = A[A.i]; A.i = (A.i + 1) % A.length; Object.assign(h, { o: s, s, b, vx: (Math.random() - .5) * .3 }); h.p.position.set(x, y, z); h.p.visible = true; }
export const film = k => { F.material.opacity += (k - F.material.opacity) * .08; };
export const kopuk = k => { const y = KP.scale.y += (k - KP.scale.y) * .05; KP.visible = y > .02; KP.material.opacity = Math.min(.93, y * 3); return y; };
export function sil() { if (!Y) return; for (const h of [Y, K]) { h.p.forEach((p, i) => { p.o = 0; h.m.setMatrixAt(i, SIF); }); h.m.instanceMatrix.needsUpdate = true; h.ca = 0; } for (const h of A) { h.o = 0; h.p.visible = false; } A.l.intensity = 0; F.material.opacity = 0; KP.scale.y = .001; KP.visible = false; }
export function canliKare(dt, t) {
  F.visible = F.material.opacity > .01; F.t.value = t; let ca = 0;
  Y.p.forEach((p, i) => { if (!(p.o > 0)) return; ca = 1; p.vy -= 9.5 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < p.yer && p.vy < 0) p.o = 0; m4.compose(v.set(p.x, p.y, p.z), q0, b.setScalar(p.o ? p.r : 0)); Y.m.setMatrixAt(i, m4); }); if (ca) Y.m.instanceMatrix.needsUpdate = true;
  let ck = 0; K.p.forEach((p, i) => { if (!(p.o > 0)) return; ck = 1; p.o -= dt; const u = 1 - p.o / p.s, r = p.o <= 0 ? 0 : p.r * (u < .8 ? .25 + .75 * Math.sin(u / .8 * 1.571) : 1 + (u - .8) * 1.1); m4.compose(v.set(p.x, p.y, p.z), q0, b.set(r, r * (u < .8 ? .8 : .8 - (u - .8) * 2.5), r)); K.m.setMatrixAt(i, m4); }); if (ck) K.m.instanceMatrix.needsUpdate = true;
  let is = 0; for (const h of A) if (h.o > 0) { h.o -= dt; const u = 1 - h.o / h.s; h.p.position.y += dt * 1.5 * h.b; h.p.position.x += h.vx * dt; const g = h.b * (.55 + .6 * Math.sin(Math.min(1, u * 1.3) * 2.2)); h.p.scale.set(g * .72, g * 1.35, 1); h.p.material.opacity = Math.sin(Math.PI * Math.min(1, Math.max(.02, u * .9 + .1))); is += h.b * h.p.material.opacity; if (h.o <= 0) h.p.visible = false; } A.l.intensity += (Math.min(15, is * 2.4) - A.l.intensity) * .3;
}
