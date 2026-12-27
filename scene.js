// 3D world: island, props, puff pal, accessories, particles
const World = (() => {
const T = THREE, R = Math.random, host = document.getElementById('scene');
const scene = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, .1, 200);
const ren = new T.WebGLRenderer({antialias:true, alpha:true});
ren.setPixelRatio(Math.min(devicePixelRatio, 2)); ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap;
host.appendChild(ren.domElement);
const ctl = new T.OrbitControls(cam, ren.domElement);
cam.position.set(0, 3.2, 9.86); ctl.target.set(0, 1.5, 0); ctl.enablePan = false;
ctl.minDistance = 8; ctl.enableZoom = false; ctl.maxDistance = 20; ctl.minPolarAngle = ctl.maxPolarAngle = 1.4;
const hemi = new T.HemisphereLight(0xffffff, 0xffc4d6, .7), sun = new T.DirectionalLight(0xfff1d0, .65);
sun.position.set(5, 10, 7); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, {left:-8, right:8, top:8, bottom:-8});
const rim = new T.DirectionalLight(0xff9ecb, .45); rim.position.set(-6, 3, -5); scene.add(hemi, sun, rim); scene.fog = new T.Fog(0xd8f3ff, 22, 55);

const M = (c, o) => new T.MeshStandardMaterial(Object.assign({color:c, roughness:.45}, o));
const S = r => new T.SphereGeometry(r, 24, 18), C = (a, b, h, n=24) => new T.CylinderGeometry(a, b, h, n);
const To = (r, t, a, n=40) => new T.TorusGeometry(r, t, 12, n, a);
function add(p, geo, mat, x=0, y=0, z=0, s) {
  const m = new T.Mesh(geo, mat); m.position.set(x, y, z); if (s) m.scale.set(...s);
  m.castShadow = m.receiveShadow = true; p.add(m); return m;
}
const group = (p=scene) => { const g = new T.Group(); p.add(g); return g; };
function starGeo(r) {
  const s = new T.Shape();
  for (let i = 0; i < 10; i++) { const a = i*Math.PI/5 + Math.PI/2, d = i%2 ? r*.5 : r; s[i?'lineTo':'moveTo'](Math.cos(a)*d, Math.sin(a)*d); }
  return new T.ExtrudeGeometry(s, {depth:r*.25, bevelSize:r*.12, bevelThickness:r*.12, bevelSegments:3});
}

// soft contact shadow so the pet sits on your background art
const sh = document.createElement('canvas'); sh.width = sh.height = 128;
const g2 = sh.getContext('2d'), gr = g2.createRadialGradient(64, 64, 0, 64, 64, 64);
gr.addColorStop(0, 'rgba(40,30,80,.5)'); gr.addColorStop(1, 'rgba(40,30,80,0)'); g2.fillStyle = gr; g2.fillRect(0, 0, 128, 128);
const blob = add(scene, new T.PlaneGeometry(4.4, 3), new T.MeshBasicMaterial({map:new T.CanvasTexture(sh), transparent:true, depthWrite:false}), 0, -.1, 0);
blob.rotation.x = -Math.PI/2; blob.castShadow = blob.receiveShadow = false;

// backgrounds: assets/bg/world1..10 (.jpg, .png or .webp), with a gradient until you add them
const FALLBACK = ['#6fbdf0,#e4f7ff','#ffb3d1,#fff0f6','#241b55,#7a63b8','#59b7ff,#fff6d6','#b9a7ee,#ffe4ef','#3fc7c0,#d6fff4','#5f9e6e,#e9f7c9','#9cc7ee,#ffffff','#ff9d6e,#ffe9a8','#14123a,#4b3a8f'];
const bg = i => ['jpg','png','webp'].map(e => `url('assets/bg/world${i+1}.${e}') center/cover`).join() + `, linear-gradient(${FALLBACK[i]})`;
const setWorld = i => host.style.background = bg(i);

// hero puff
const puff = group(), body = group(puff); body.position.y = 1.35;
const skin = new T.MeshPhysicalMaterial({color:0xff8fb8, emissive:0xff8fb8, emissiveIntensity:.14, roughness:.12, clearcoat:1, transparent:true, opacity:.94});
const dark = M(0x35203a, {roughness:.15}), white = M(0xffffff), gold = M(0xffd166, {metalness:.25, roughness:.3});
add(body, S(1.3), skin, 0, 0, 0, [1,1.1,.95]);
const eyes = [];
[-1,1].forEach(k => {
  add(body, S(.3), skin, k*1.25, -.2, .1, [1,.75,.8]); add(body, S(.42), skin, k*.65, -1.15, .7, [1,.7,1.1]);
  eyes.push(add(body, S(.13), dark, k*.42, .3, 1.14)); add(body, S(.035), white, k*.42+.05, .35, 1.265);
  add(body, S(.17), M(0xff6f9f), k*.68, .05, 1.05, [1,.6,.35]);
});
add(body, new T.CircleGeometry(.22, 24, Math.PI, Math.PI), dark, 0, .1, 1.26);
const sprout = group(body); add(sprout, C(.04,.05,.4), M(0x6fbf5f), 0, 1.55); add(sprout, starGeo(.28), gold, 0, 1.95);

const wear = {}, W = k => wear[k] = group(body);
let g = W('crown'); add(g, C(.5,.45,.28), gold, 0, 1.45); for (let n = 0; n < 5; n++) { const a = n*1.256; add(g, new T.ConeGeometry(.13,.35,12), gold, Math.sin(a)*.42, 1.72, Math.cos(a)*.42); }
g = W('chef'); add(g, C(.55,.55,.4), white, 0, 1.45); [-.35,0,.35].forEach(x => add(g, S(.4), white, x, 1.85));
g = W('glasses'); const pink = M(0xff5fa2); [-1,1].forEach(k => add(g, To(.29,.07,Math.PI*2,5), pink, k*.42, .3, 1.32).rotation.z = Math.PI/2); add(g, C(.035,.035,.3), pink, 0, .32, 1.32).rotation.z = Math.PI/2;
g = W('scarf'); const yel = M(0xffd166); const ring = add(g, To(1.25,.17), yel, 0, -.4); ring.rotation.x = Math.PI/2; ring.scale.y = .96; add(g, new T.BoxGeometry(.35,.8,.15), yel, .6, -.8, 1.15).rotation.z = .2;
g = W('bowtie'); const blue = M(0x8ecae6); [-1,1].forEach(k => add(g, new T.ConeGeometry(.24,.45,16), blue, k*.24, -.45, 1.3).rotation.z = k*Math.PI/2); add(g, S(.11), white, 0, -.45, 1.35);
g = W('backpack'); add(g, S(.6), M(0xb9783f), 0, -.2, -1.35, [1,1.1,.7]); add(g, S(.62), M(0x80502c), 0, .15, -1.35, [1,.45,.75]);
g = W('wings'); [-1,1].forEach(k => [0,1,2].forEach(n => add(g, S(.55), white, k*(1.25+n*.35), .5-n*.28, -.8, [1-n*.15,.45,.2]).rotation.z = k*.5));
for (const k in wear) wear[k].visible = false;
function setWear(list) { for (const k in wear) wear[k].visible = list.includes(k); sprout.visible = !list.includes('crown') && !list.includes('chef'); }

const friends = group();
function setPals(colors) {
  friends.traverse(o => o.geometry && o.geometry.dispose()); friends.clear();
  colors.forEach((c, n) => {
    const p = group(friends), a = -1.5 + n*.375; p.position.set(Math.sin(a)*3.7, .35, Math.cos(a)*3.2);
    add(p, S(.38), M(c)); [-1,1].forEach(k => add(p, S(.05), dark, k*.13, .08, .36));
  });
}

let squash = 0, vel = 0, jy = 0, jv = 0, happy = 0;
const bits = [], bitGeo = starGeo(.14), bitMats = [0xffd166,0xff8fb8,0x8ecae6].map(c => M(c, {emissive:c, emissiveIntensity:.35}));
function burst(at, n=8) {
  for (let i = 0; i < n; i++) { const m = add(scene, bitGeo, bitMats[i%3], at.x, at.y, at.z); bits.push({m, v:new T.Vector3(R()*6-3, R()*5, R()*3), life:.8}); }
}
const ray = new T.Raycaster();
function hit(x, y) {
  ray.setFromCamera({x:x/innerWidth*2-1, y:-y/innerHeight*2+1}, cam);
  const h = ray.intersectObject(puff, true)[0]; if (!h) return null;
  vel = -3.2; burst(h.point);
  const v = h.point.clone().project(cam);
  return {x:(v.x+1)*innerWidth/2, y:(1-v.y)*innerHeight/2};
}
function jump() { jv = 6; happy = 1.5; vel = -2; burst({x:0, y:2.5, z:1}, 16); }
let far = false;
function view() { far = !far; cam.position.set(far?8:0, far?6:4.6, far?12:11.5); }
function size() { const w = innerWidth, h = innerHeight; ren.setSize(w, h); cam.aspect = w/h; cam.fov = w<h ? 60 : 40; cam.updateProjectionMatrix(); }
addEventListener('resize', size); size();

const clock = new T.Clock(); let t = 0;
(function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), .033); t += dt;
  vel += (-180*squash - 9*vel)*dt; squash += vel*dt;
  jv -= 16*dt; jy = Math.max(0, jy + jv*dt); happy -= dt;
  const b = squash + Math.sin(t*2.4)*.025;
  puff.scale.set(1-b*.6, 1+b, 1-b*.6); puff.position.y = jy;
  eyes.forEach(e => e.scale.y = happy > 0 || t%4 < .12 ? .15 : 1);
  friends.children.forEach((p, n) => p.position.y = .35 + Math.abs(Math.sin(t*2+n))*.25);
  
  
  for (let i = bits.length; i--;) { const p = bits[i]; p.life -= dt; p.v.y -= 9*dt; p.m.position.addScaledVector(p.v, dt); p.m.rotation.z += dt*6; p.m.scale.setScalar(Math.max(p.life, 0)); if (p.life <= 0) { scene.remove(p.m); bits.splice(i, 1); } }
  ctl.update(); ren.render(scene, cam);
})();
return {quality:(r, shadows) => { ren.setPixelRatio(r); ren.setSize(innerWidth, innerHeight); sun.castShadow = shadows; },
  shift:(x, y) => cam.setViewOffset(innerWidth, innerHeight, x, y, innerWidth, innerHeight),
  front:() => { far = false; cam.position.set(0, 3.2, 9.86); puff.rotation.set(0, 0, 0); }, setWorld, setWear, setPals:() => {}, bg, hit, jump, view, canvas:ren.domElement, setColor:c => { skin.color.set(c); skin.emissive.set(c); },
  scene, puff, body, add, M, S, group, burst, shut:v => happy = v, kick:v => vel = v,
  screen:y => { const v = new T.Vector3(0, y, 0).project(cam); return {x:(v.x+1)*innerWidth/2, y:(1-v.y)*innerHeight/2}; }};
})();
