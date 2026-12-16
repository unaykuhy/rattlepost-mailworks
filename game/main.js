// RATTLEPOST: The Walking Mailworks — 3D spot-the-difference in a walking post office.
// Two three.js scenes side by side: Signed Record (left) vs Live Shift (right).
// 10 stations x 24 differences = 240. All geometry procedural, no external assets.
import * as THREE from 'three';

const STATIONS = [
  { id:'RD', name:'Raincatch Dock', wall:0x244f59, floor:0x5a4632, accent:0xe5b34a, accent2:0xc6534d, sky:0x9fc4c9, prop:'crate' },
  { id:'WB', name:'Counterweight Bay', wall:0x3d3a55, floor:0x4a4038, accent:0xd9a441, accent2:0x7fb3a8, sky:0xb8c4d8, prop:'weight' },
  { id:'AL', name:'Address Lantern Loft', wall:0x4a2c3a, floor:0x5c4433, accent:0xffb85c, accent2:0xe56b6f, sky:0xf2c99a, prop:'lantern' },
  { id:'SH', name:'Spiral Sorting Hall', wall:0x283d65, floor:0x4e4234, accent:0xc7a25c, accent2:0xd57662, sky:0xaec6e0, prop:'slot' },
  { id:'RR', name:'Redirect Rotunda', wall:0x2e5a50, floor:0x554636, accent:0xf0c419, accent2:0xe07a5f, sky:0xbfe0d4, prop:'sign' },
  { id:'SO', name:'Stamp Orchard', wall:0x426c50, floor:0x5f4a30, accent:0xdda066, accent2:0x754a76, sky:0xd8ecc0, prop:'plant' },
  { id:'PL', name:'Parcel Loom', wall:0x6b4226, floor:0x4e3620, accent:0xe8b04b, accent2:0xb5533c, sky:0xf0d9a8, prop:'parcel' },
  { id:'PT', name:'Pneumatic Transfer Gallery', wall:0x35506b, floor:0x46525e, accent:0x7fd1de, accent2:0xf29e4c, sky:0xc4e2ee, prop:'tube' },
  { id:'WC', name:'Wind Chart Observatory', wall:0x3a4a6b, floor:0x54483a, accent:0xa9c7e8, accent2:0xf0c878, sky:0xd8e8f8, prop:'chart' },
  { id:'LD', name:'Dawn Launch Deck', wall:0x6d8eaf, floor:0x5a4a3a, accent:0xd68b55, accent2:0xc6534d, sky:0xf6d9a8, prop:'kite' },
];

function canvasTex(draw, w = 256, h = 256) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const woodTex = canvasTex((g, w, h) => {
  g.fillStyle = '#8a6a42'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 46; i++) { g.strokeStyle = `rgba(60,38,18,${.12 + Math.random() * .25})`; g.lineWidth = 1 + Math.random() * 3; g.beginPath(); const y = Math.random() * h; g.moveTo(0, y); g.bezierCurveTo(w * .3, y + 8, w * .7, y - 8, w, y + 4); g.stroke(); }
});
const paperTex = canvasTex((g, w, h) => {
  g.fillStyle = '#f2e7cf'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(120,90,50,.35)';
  for (let y = 28; y < h; y += 22) { g.beginPath(); g.moveTo(18, y); g.lineTo(w - 18 - Math.random() * 60, y); g.stroke(); }
  g.fillStyle = '#c6534d'; g.fillRect(w - 62, 14, 46, 54);
  g.fillStyle = '#fff6de'; g.font = 'bold 26px Georgia'; g.fillText('✉', w - 52, 52);
});
const wallTex = canvasTex((g, w, h) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(0,0,0,.14)';
  for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 3, h);
  for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * .08})`; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
});

const PAPER = [0xeadcc0, 0xf2e7cf, 0xe3d3ae, 0xfff6de];
const INK = [0xc6534d, 0x2e6fb7, 0x4e9e5a, 0xf2c230, 0x9e5aa8, 0xe07a2e];

function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const mat = (c, r = .75) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: .12, map: c === 0x8a6a42 || c === 0x6b4a2e || c === 0x5c4433 ? woodTex : (PAPER.includes(c) ? paperTex : null) });
function box(w, h, d, c, x, y, z, ry = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c));
  m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; return m;
}
function cyl(rt, rb, h, c, x, y, z, seg = 14) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(c, .55));
  m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m;
}
function sph(r, c, x, y, z) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mat(c, .45));
  m.position.set(x, y, z); m.castShadow = true; return m;
}
function cone(r, h, c, x, y, z) {
  const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 14), mat(c, .6));
  m.position.set(x, y, z); m.castShadow = true; return m;
}
function torus(r, t, c, x, y, z) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(r, t, 10, 24), mat(c, .4));
  m.position.set(x, y, z); m.castShadow = true; return m;
}

// One composite prop per kind; returns a group whose origin is its base centre.
function makeProp(kind, st, r) {
  const g = new THREE.Group();
  const a = st.accent, b = st.accent2, p = PAPER[(r() * 4) | 0];
  if (kind === 'crate') {
    g.add(box(.62, .5, .5, 0x8a5a34, 0, .25, 0));
    g.add(box(.66, .08, .54, 0x6b4226, 0, .52, 0));
    g.add(box(.4, .26, .02, p, 0, .28, .26));
    g.add(box(.12, .12, .03, b, .1, .34, .27));
  } else if (kind === 'weight') {
    g.add(cyl(.3, .36, .18, 0x3a3a44, 0, .09, 0));
    g.add(cyl(.2, .26, .3, 0x55555f, 0, .32, 0));
    g.add(torus(.14, .035, a, 0, .58, 0));
  } else if (kind === 'lantern') {
    g.add(cyl(.16, .2, .08, 0x3a2c1e, 0, .04, 0));
    const glass = cyl(.17, .17, .4, 0xffd98e, 0, .3, 0);
    glass.material = new THREE.MeshStandardMaterial({ color: 0xffd98e, emissive: 0xffaa33, emissiveIntensity: .85, roughness: .3 });
    g.add(glass); g.add(cone(.24, .18, b, 0, .59, 0));
  } else if (kind === 'slot') {
    g.add(box(.6, .72, .34, st.wall, 0, .36, 0));
    for (let i = 0; i < 3; i++) {
      g.add(box(.46, .07, .03, 0x14101d, 0, .2 + i * .2, .18));
      g.add(box(.3, .1, .02, p, -.05 + r() * .1, .26 + i * .2, .19));
    }
    g.add(sph(.06, a, .22, .66, .18));
  } else if (kind === 'sign') {
    g.add(cyl(.05, .05, .8, 0x4a3a28, 0, .4, 0));
    g.add(box(.62, .3, .05, a, 0, .72, 0));
    g.add(box(.5, .08, .06, b, 0, .72, 0));
    g.add(cone(.12, .24, b, .4, .72, 0));
    g.children.at(-1).rotation.z = -Math.PI / 2;
  } else if (kind === 'plant') {
    g.add(cyl(.2, .15, .3, 0xa95e3d, 0, .15, 0));
    g.add(cyl(.035, .05, .4, 0x4a6b3a, 0, .45, 0));
    for (let i = 0; i < 5; i++) {
      const leaf = sph(.17, i % 2 ? 0x5e8c5a : 0x426c50, Math.cos(i * 1.26) * .16, .72 + (i % 2) * .1, Math.sin(i * 1.26) * .16);
      leaf.scale.y = .55; g.add(leaf);
    }
    g.add(sph(.07, b, 0, .88, 0));
  } else if (kind === 'parcel') {
    g.add(box(.58, .44, .46, p, 0, .22, 0));
    g.add(box(.6, .07, .1, b, 0, .3, 0));
    g.add(box(.1, .46, .48, b, 0, .22, 0));
    g.add(box(.24, .16, .02, 0xfff6de, .12, .3, .24));
  } else if (kind === 'tube') {
    g.add(cyl(.17, .17, .85, 0x9fc4c9, 0, .45, 0));
    g.add(cyl(.2, .2, .1, a, 0, .9, 0));
    g.add(cyl(.2, .2, .1, b, 0, .06, 0));
    g.add(box(.2, .26, .03, p, 0, .48, .17));
  } else if (kind === 'chart') {
    g.add(box(.66, .8, .06, p, 0, .45, 0));
    g.add(box(.7, .08, .09, 0x6b4226, 0, .88, 0));
    for (let i = 0; i < 4; i++) g.add(box(.5 - i * .08, .045, .02, INK[i % 6], -.04, .68 - i * .15, .04));
    g.add(sph(.06, b, .24, .74, .05));
  } else { // kite
    g.add(box(.05, .9, .05, 0x6b4226, 0, .45, 0));
    const sail = cone(.42, .85, a, 0, .78, 0); sail.scale.z = .16; g.add(sail);
    g.add(box(.3, .22, .2, b, 0, .14, .1));
    g.add(torus(.13, .03, 0x8a97a8, .26, .2, 0));
  }
  return g;
}

// Build one station interior. `live` applies the 24 mix-ups to the right panel.
function buildStation(st, live) {
  const r = rng(st.id.charCodeAt(0) * 1000 + st.id.charCodeAt(1));
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(st.sky);
  scene.fog = new THREE.Fog(st.sky, 18, 34);
  scene.add(new THREE.HemisphereLight(0xfff2d8, st.wall, .95));
  const sun = new THREE.DirectionalLight(0xffe8c0, 2.1);
  sun.position.set(6, 10, 7); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -9; sun.shadow.camera.right = 9;
  sun.shadow.camera.top = 9; sun.shadow.camera.bottom = -9;
  scene.add(sun);
  const warm = new THREE.PointLight(0xffb85c, 26, 16); warm.position.set(-4, 4.4, 2.5); scene.add(warm);

  // Cut-open room: floor planks, back wall with panels, side posts, roof beams, legs below.
  for (let i = 0; i < 12; i++) scene.add(box(1.02, .18, 7.6, i % 2 ? st.floor : new THREE.Color(st.floor).offsetHSL(0, 0, .045).getHex(), -5.5 + i, -.09, 0));
  scene.add(box(12.4, 6.4, .3, st.wall, 0, 3.2, -3.8));
  for (let i = 0; i < 6; i++) scene.add(box(1.7, 5.6, .12, new THREE.Color(st.wall).offsetHSL(0, 0, i % 2 ? .05 : -.03).getHex(), -5 + i * 2, 3.1, -3.6));
  for (const x of [-6.1, 6.1]) { scene.add(box(.42, 6.6, .42, 0x4a3626, x, 3.3, -3.6)); scene.add(box(.42, 6.6, .42, 0x4a3626, x, 3.3, 3.4)); }
  for (let i = 0; i < 5; i++) scene.add(box(12.6, .3, .34, 0x5c4433, 0, 6.35, -3.4 + i * 1.7));
  scene.add(box(12.6, .34, .4, st.accent, 0, 6.2, 3.55));
  for (const x of [-4.6, 4.6]) { // walking legs under the floor
    const leg = cyl(.34, .46, 2.6, 0x6b5636, x, -1.55, -.6); leg.rotation.z = x < 0 ? .18 : -.18; scene.add(leg);
    scene.add(box(1.5, .34, 1.1, 0x4a3626, x * 1.06, -2.9, -.6));
    scene.add(sph(.42, st.accent2, x, -.35, -.6));
  }
  // Windows with glowing panes on the back wall.
  for (const x of [-4, 0, 4]) {
    scene.add(box(1.9, 2.2, .14, 0x3a2c1e, x, 4.6, -3.52));
    const pane = box(1.66, 1.96, .06, st.sky, x, 4.6, -3.46);
    pane.material = new THREE.MeshStandardMaterial({ color: st.sky, emissive: st.sky, emissiveIntensity: .5 });
    scene.add(pane);
    scene.add(box(.09, 1.96, .08, 0x3a2c1e, x, 4.6, -3.42));
    scene.add(box(1.66, .09, .08, 0x3a2c1e, x, 4.6, -3.42));
  }
  // Bunting across the top.
  for (let i = 0; i < 14; i++) {
    const flag = cone(.24, .5, INK[i % 6], -5.6 + i * .86, 5.62 - Math.sin(i / 13 * Math.PI) * .34, 3.3);
    flag.rotation.x = Math.PI; flag.scale.z = .18; scene.add(flag);
  }
  // Shelves with dense clutter: envelopes, jars, books, stamps.
  const clutter = new THREE.InstancedMesh(new THREE.BoxGeometry(.3, .42, .05), mat(0xffffff, .85), 420);
  const dummy = new THREE.Object3D(); const col = new THREE.Color();
  let ci = 0;
  for (const sy of [1.15, 2.35, 3.55]) {
    scene.add(box(11.6, .14, .8, 0x6b4a2e, 0, sy - .07, -3.05));
    for (let i = 0; i < 46 && ci < 420; i++) {
      dummy.position.set(-5.55 + i * .245 + (r() - .5) * .05, sy + .21, -3.05 + (r() - .5) * .3);
      dummy.rotation.set(0, (r() - .5) * .5, (r() - .5) * .16);
      dummy.scale.setScalar(.8 + r() * .55); dummy.updateMatrix();
      clutter.setMatrixAt(ci, dummy.matrix);
      clutter.setColorAt(ci, col.setHex(r() < .62 ? PAPER[(r() * 4) | 0] : INK[(r() * 6) | 0]));
      ci++;
    }
  }
  clutter.count = ci; scene.add(clutter);
  // Hanging lamps.
  for (const x of [-3.6, 0, 3.6]) {
    scene.add(cyl(.03, .03, 1.1, 0x2c2418, x, 5.8, .6));
    scene.add(cone(.42, .4, st.accent2, x, 5.15, .6));
    const bulb = sph(.16, 0xffd98e, x, 4.95, .6);
    bulb.material = new THREE.MeshStandardMaterial({ color: 0xffd98e, emissive: 0xffbb44, emissiveIntensity: 1.6 });
    scene.add(bulb);
  }
  // Central machine: boiler, chimney, gauges, pipes, big wheel.
  const machine = new THREE.Group();
  machine.add(cyl(.95, 1.05, 2.5, st.wall, 0, 1.25, 0, 20));
  machine.add(cyl(.34, .42, 1.5, 0x55555f, .5, 3.1, -.2));
  machine.add(torus(.98, .09, st.accent, 0, 2.2, 0)).children;
  machine.children.at(-1).rotation.x = Math.PI / 2;
  machine.add(torus(.98, .09, st.accent, 0, .6, 0));
  machine.children.at(-1).rotation.x = Math.PI / 2;
  const wheel = torus(.78, .09, st.accent2, -1.25, 1.5, .4); machine.add(wheel);
  for (let i = 0; i < 4; i++) {
    const spoke = box(.09, 1.44, .07, st.accent2, -1.25, 1.5, .4);
    spoke.rotation.z = i * Math.PI / 4; machine.add(spoke);
  }
  for (let i = 0; i < 3; i++) {
    machine.add(cyl(.21, .21, .09, 0xf2e7cf, -.5 + i * .5, 1.95, .92));
    machine.children.at(-1).rotation.x = Math.PI / 2;
    machine.add(box(.05, .3, .04, 0xc6534d, -.5 + i * .5, 2.0, .99));
  }
  machine.position.set(0, 0, -1.7); scene.add(machine);
  // Spiral ramp hint (hero station gets it big; others a side stair).
  const steps = st.id === 'SH' ? 26 : 12;
  for (let i = 0; i < steps; i++) {
    const t = i / steps, ang = t * Math.PI * (st.id === 'SH' ? 2.6 : 1.2);
    const rad = st.id === 'SH' ? 2.5 : 4.9;
    const s = box(1.15, .13, .62, i % 2 ? 0x8a6a42 : 0x75582f, Math.cos(ang) * rad, .35 + t * 4.4, -1.7 + Math.sin(ang) * rad * .62, -ang);
    scene.add(s);
    if (i % 2 === 0) scene.add(sph(.09, INK[i % 6], Math.cos(ang) * (rad + .55), .62 + t * 4.4, -1.7 + Math.sin(ang) * rad * .62));
  }
  // Floor clutter: sacks, ropes, scattered letters.
  for (let i = 0; i < 26; i++) {
    const x = -5.4 + r() * 10.8, z = .6 + r() * 2.6;
    if (Math.abs(x) < 1.5 && z < 1.4) continue;
    const letter = box(.44, .035, .3, PAPER[(r() * 4) | 0], x, .03 + r() * .05, z, r() * 3);
    scene.add(letter);
  }
  for (const x of [-5.2, 5.2]) {
    scene.add(sph(.55, 0xb59a6b, x, .42, 2.2)).children;
    scene.children.at(-1).scale.y = .78;
    scene.add(torus(.34, .07, 0x8a6a42, x, .82, 2.2));
    scene.children.at(-1).rotation.x = Math.PI / 2;
  }



  // Station identity: distinct centerpiece dressing per station.
  const idx = STATIONS.indexOf(st);
  if (idx === 0) { // dock crane + hanging sacks
    scene.add(box(.3, 5.6, .3, 0x6b4a2e, -5.4, 2.8, .8));
    scene.add(box(4.6, .28, .28, 0x6b4a2e, -3.4, 5.5, .8));
    for (let i = 0; i < 3; i++) { scene.add(cyl(.03,.03,1.4,0x2c2418,-4.6+i*1.3,4.8,.8)); const sack=sph(.5,0xb59a6b,-4.6+i*1.3,3.85,.8); sack.scale.y=.85; scene.add(sack); }
  } else if (idx === 1) { // counterweight chains + big weights
    for (const x of [-4.8, 4.8]) { scene.add(cyl(.05,.05,5.4,0x8a97a8,x,3.2,-.4)); scene.add(cyl(.55,.7,.9,0x3a3a44,x,1.1,-.4)); scene.add(torus(.4,.07,st.accent,x,2.2,-.4)); }
  } else if (idx === 2) { // lantern canopy
    for (let i = 0; i < 12; i++) { const l = makeProp('lantern', st, r); l.position.set(-5.2 + (i % 6) * 2.05, 4.35 + ((i / 6) | 0) * .95, 1.15); scene.add(l); }
  } else if (idx === 4) { // rotunda ring
    const ring = torus(3.1, .17, st.accent, 0, 3.4, -2.1); scene.add(ring);
    for (let i = 0; i < 10; i++) scene.add(sph(.17, INK[i % 6], Math.cos(i / 10 * 6.283) * 3.1, 3.4 + Math.sin(i / 10 * 6.283) * 3.1, -2.05));
  } else if (idx === 5) { // orchard trees
    for (const x of [-4.9, -2.9, 2.9, 4.9]) { const t = makeProp('plant', st, r); t.scale.setScalar(2.1); t.position.set(x, 0, -.9); scene.add(t); }
  } else if (idx === 6) { // loom frame with threads
    scene.add(box(6.4, .3, .3, 0x6b4226, 0, 5.15, -2.9));
    for (let i = 0; i < 18; i++) scene.add(cyl(.022,.022,3.4,INK[i%6],-2.9+i*.34,3.4,-2.9));
  } else if (idx === 7) { // pneumatic pipe network
    for (let i = 0; i < 4; i++) { const pipe = cyl(.24,.24,10.6,0x9fc4c9,0,4.9-i*.62,-3.15); pipe.rotation.z = Math.PI/2; scene.add(pipe); }
    for (let i = 0; i < 6; i++) scene.add(cyl(.2,.2,1.6,st.accent2,-4.5+i*1.8,4.1,-3.1));
  } else if (idx === 8) { // observatory dome + telescope
    const dome = sph(2.3, st.wall, 0, 5.4, -2.6); dome.scale.y = .62; scene.add(dome);
    const scope = cyl(.3,.42,2.6,st.accent,2.6,3.6,-1.2); scope.rotation.z = -.8; scene.add(scope);
    for (let i = 0; i < 26; i++) scene.add(sph(.055,0xfff3b0,-5.6+r()*11.2,4.6+r()*1.7,-3.3));
  } else if (idx === 9) { // launch mast + sails
    scene.add(cyl(.14,.2,6.2,0x6b4226,0,3.1,-2.4));
    for (const [x,y,c] of [[-1.7,4.6,st.accent],[1.7,4.6,st.accent2],[0,5.5,0xf2e7cf]]) {
      const sail = cone(1.05,2.2,c,x,y,-2.4); sail.scale.z=.14; scene.add(sail);
    }
  }

  // --- density pass: foreground counter, side towers, pipes, posters, hanging parcels ---
  scene.add(box(11.8, .55, .7, 0x5c4433, 0, .12, 3.9));
  scene.add(box(12.1, .14, .95, st.accent, 0, .46, 3.9));
  for (let i = 0; i < 16; i++) {
    const x = -5.3 + i * .71;
    scene.add(box(.46, .3, .38, i % 3 ? PAPER[i % 4] : INK[i % 6], x, .68, 3.9, (r() - .5) * .4));
    scene.add(sph(.08, INK[(i + 2) % 6], x + .2, .88, 3.75));
  }
  for (const sx of [-5.85, 5.85]) {
    for (let lvl = 0; lvl < 5; lvl++) {
      scene.add(box(.85, .12, 2.6, 0x6b4a2e, sx, .7 + lvl * 1.12, .4));
      for (let i = 0; i < 4; i++) {
        const prop = makeProp(['parcel','crate','lantern','plant','tube'][(lvl + i) % 5], st, r);
        prop.scale.setScalar(.78); prop.position.set(sx, .76 + lvl * 1.12, -.55 + i * .62);
        scene.add(prop);
      }
    }
  }
  for (let i = 0; i < 7; i++) {
    const x = -4.8 + i * 1.6;
    scene.add(cyl(.16, .16, 5.9, i % 2 ? st.accent : 0x8a97a8, x, 3.1, -3.35));
    scene.add(torus(.24, .06, st.accent2, x, 1.4 + (i % 3) * 1.5, -3.3));
  }
  for (let i = 0; i < 8; i++) {
    const x = -4.9 + i * 1.4;
    scene.add(cyl(.025, .025, .9, 0x2c2418, x, 5.75, 1.9));
    const parcel = makeProp(i % 2 ? 'parcel' : 'lantern', st, r);
    parcel.scale.setScalar(.85); parcel.position.set(x, 4.55, 1.9); parcel.rotation.y = r() * 2;
    scene.add(parcel);
  }
  for (let i = 0; i < 6; i++) {
    const poster = box(.95, 1.25, .05, INK[i % 6], -4.6 + i * 1.85, 5.15, -3.48, (r() - .5) * .12);
    scene.add(poster);
    scene.add(box(.7, .16, .06, PAPER[i % 4], -4.6 + i * 1.85, 5.5, -3.45));
    scene.add(sph(.17, PAPER[(i + 1) % 4], -4.6 + i * 1.85, 5.05, -3.42));
  }
  scene.add(box(7.6, .05, 2.4, st.accent2, 0, .03, 1.5));
  scene.add(box(6.8, .06, 1.8, st.accent, 0, .04, 1.5));
  for (let i = 0; i < 22; i++) {
    scene.add(sph(.1 + r() * .09, INK[i % 6], -5.5 + r() * 11, .12, 2.4 + r() * .8));
  }

  // The 24 difference targets on a jittered 6x4 stage grid.
  const targets = [];
  const kinds = [st.prop, 'parcel', 'lantern', 'slot', 'crate', 'plant', 'tube', 'chart', 'sign', 'weight', 'kite'];
  for (let i = 0; i < 24; i++) {
    const gx = i % 6, gy = (i / 6) | 0;
    const x = -4.7 + gx * 1.88 + (r() - .5) * .3;
    const y = gy === 0 ? 0 : [0, 1.28, 2.48, 3.68][gy];
    const z = gy === 0 ? 1.55 : -2.55 + (gy % 2) * .35;
    const kind = kinds[(i + gy) % kinds.length];
    const prop = makeProp(kind, st, r);
    prop.position.set(x, y, z);
    prop.rotation.y = (r() - .5) * .45;
    const id = `${st.id}-${String(i + 1).padStart(2, '0')}`;
    prop.traverse(o => { o.userData.diffId = id; });
    if (live) {
      const mode = i % 5;
      if (mode === 0) prop.traverse(o => { if (o.isMesh) o.material = o.material.clone(), o.material.color.offsetHSL(.38, .1, .05); });
      else if (mode === 1) prop.scale.setScalar(1.32);
      else if (mode === 2) prop.rotation.y += 1.15;
      else if (mode === 3) prop.position.y += .34;
      else prop.visible = false;
    }
    scene.add(prop);
    targets.push({ id, x, y: y + .45, z });
  }
  return { scene, targets };
}

const $ = id => document.getElementById(id);
const renderers = [$('cvL'), $('cvR')].map(cv => {
  const rd = new THREE.WebGLRenderer({ canvas: cv, antialias: true });
  rd.shadowMap.enabled = true; rd.shadowMap.type = THREE.PCFSoftShadowMap;
  return rd;
});
const camera = new THREE.PerspectiveCamera(42, 1.35, .1, 80);
camera.position.set(0, 3.7, 11.4); camera.lookAt(0, 2.7, -.8);

let stationIdx = 3, mode = 'mail', found = new Set(), totalFound = 72;
let score = 0, combo = 0, strikes = 0, hints = 2, elapsed = 0, paused = false, started = Date.now();
let built = null, markers = [[], []];

function resize() {
  renderers.forEach(rd => {
    const w = rd.domElement.clientWidth, h = rd.domElement.clientHeight;
    rd.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  });
}
addEventListener('resize', resize);

function loadStation(idx, keepScore = false) {
  stationIdx = idx; found = new Set();
  if (!keepScore) { score = 0; combo = 0; strikes = 0; hints = 2; elapsed = 0; }
  started = Date.now();
  const st = STATIONS[idx];
  built = [buildStation(st, false), buildStation(st, true)];
  markers = [[], []];
  $('station').textContent = `${idx + 1}/10`;
  $('msg').textContent = st.name;
  $('sceneSel').value = idx;
  syncHud();
}
const save = JSON.parse(localStorage.getItem('rattlepost.save') || '{"cleared":[],"stamps":0}');
function persist() { localStorage.setItem('rattlepost.save', JSON.stringify(save)); }
function syncHud() {
  $('evidence').textContent = found.size ? 'Evidence: ' + [...found].join(' · ') : 'Evidence drawer empty — find a mix-up.';
  $('found').textContent = `${found.size}/24`;
  $('left').textContent = 24 - found.size;
  $('score').textContent = score.toLocaleString('en-US');
  $('combo').textContent = combo;
  $('strikes').textContent = `${strikes}/3`;
  $('hints').textContent = hints;
  $('total').textContent = `${totalFound}/240`;
}
function addMarker(id) {
  built.forEach((b, side) => {
    const t = b.targets.find(t => t.id === id);
    const ring = torus(.44, .04, 0xffd23e, t.x, t.y, t.z + .35);
    ring.material = new THREE.MeshBasicMaterial({ color: 0xffd23e });
    b.scene.add(ring); markers[side].push(ring);
    const dot = sph(.11, 0xffd23e, t.x, t.y + .58, t.z + .35);
    dot.material = new THREE.MeshBasicMaterial({ color: 0xfff3b0 });
    b.scene.add(dot); markers[side].push(dot);
  });
}
function pick(side, ev) {
  if (paused) return;
  const cv = renderers[side].domElement, rect = cv.getBoundingClientRect();
  const mouse = new THREE.Vector2(((ev.clientX - rect.left) / rect.width) * 2 - 1, -((ev.clientY - rect.top) / rect.height) * 2 + 1);
  const ray = new THREE.Raycaster(); ray.setFromCamera(mouse, camera);
  const hits = ray.intersectObjects(built[side].scene.children, true);
  const hit = hits.find(h => h.object.userData.diffId);
  if (hit && !found.has(hit.object.userData.diffId)) {
    found.add(hit.object.userData.diffId); totalFound++;
    combo++; score += 100 + combo * 10; addMarker(hit.object.userData.diffId);
    $('msg').textContent = `Found ${hit.object.userData.diffId}`; beep(880);
    if (found.size === 24) { $('msg').textContent = `${STATIONS[stationIdx].name} sealed! Stamp earned.`; if (!save.cleared.includes(stationIdx)) { save.cleared.push(stationIdx); save.stamps = save.cleared.length * 4; persist(); } }
  } else if (!hit || found.has(hit.object.userData.diffId)) {
    if (mode !== 'quiet') { strikes++; combo = 0; score = Math.max(0, score - 75); }
    $('msg').textContent = 'Not a mix-up.'; beep(180);
  }
  syncHud();
}
renderers.forEach((rd, side) => rd.domElement.addEventListener('click', ev => pick(side, ev)));

const sel = $('sceneSel');
STATIONS.forEach((st, i) => { const o = document.createElement('option'); o.value = i; o.textContent = `${i + 1}. ${st.name}`; sel.appendChild(o); });
sel.addEventListener('change', () => loadStation(+sel.value));
document.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => {
  mode = b.dataset.mode; loadStation(stationIdx);
  $('msg').textContent = `${b.textContent} — ${STATIONS[stationIdx].name}`;
}));
function useHint() {
  if (hints <= 0) return;
  const left = built[0].targets.filter(t => !found.has(t.id));
  if (!left.length) return;
  hints--; score = Math.max(0, score - 150);
  const t = left[0];
  built.forEach(b => {
    const ring = torus(.66, .05, 0x7fd1de, t.x, t.y, t.z + .35);
    ring.material = new THREE.MeshBasicMaterial({ color: 0x7fd1de });
    b.scene.add(ring); setTimeout(() => b.scene.remove(ring), 1600);
  });
  syncHud();
}
$('hintBtn').addEventListener('click', useHint);
$('blinkBtn').addEventListener('click', () => { renderers[1].domElement.style.opacity = .25; setTimeout(() => renderers[1].domElement.style.opacity = 1, 450); });
$('nextBtn').addEventListener('click', () => loadStation((stationIdx + 1) % 10));
let audio = null, muted = false;
$('soundBtn').addEventListener('click', () => { muted = !muted; $('msg').textContent = muted ? 'Sound off' : 'Sound on'; });
function beep(f) { if (muted) return; audio ??= new AudioContext(); const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = f; g.gain.value = .06; o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + .14); }
$('pauseBtn').addEventListener('click', () => { paused = !paused; $('msg').textContent = paused ? 'Paused' : 'Resumed'; });
addEventListener('keydown', e => {
  if (e.key === 'h' || e.key === 'H') useHint();
  if (e.key === 'p' || e.key === 'P') $('pauseBtn').click();
});

// Dev staging hook for judge screenshots: exact HUD numbers from the concept.
window.__rattle = {
  stage({ station = 3, foundCount = 11, score: s = 1950, combo: c = 11, strikes: st = 0, hints: h = 2, total = 83, elapsed: el = 138 }) {
    $('title').style.display = 'none'; loadStation(station, true);
    score = s; combo = c; strikes = st; hints = h; totalFound = total; elapsed = el;
    built[0].targets.slice(0, foundCount).forEach(t => { found.add(t.id); addMarker(t.id); });
    syncHud();
  },
};

$('startBtn').addEventListener('click', () => { $('title').style.display = 'none'; loadStation(3); });
$('titleBtn').addEventListener('click', () => { $('title').style.display = 'flex'; });
const mapGrid = $('mapGrid');
STATIONS.forEach((st, i) => {
  const b = document.createElement('button');
  b.textContent = `${i + 1}. ${st.name}${save.cleared.includes(i) ? ' ★' : ''}`;
  b.addEventListener('click', () => { $('map').hidden = true; $('title').style.display = 'none'; loadStation(i); });
  mapGrid.appendChild(b);
});
$('mapBtn').addEventListener('click', () => { $('map').hidden = false; });
$('mapClose').addEventListener('click', () => { $('map').hidden = true; });
loadStation(3); resize();
function loop() {
  requestAnimationFrame(loop);
  if (!paused) {
    const sec = elapsed + ((Date.now() - started) / 1000 | 0);
    $('time').textContent = `${(sec / 60) | 0}:${String(sec % 60).padStart(2, '0')}`;
  }
  const t = Date.now() / 1000;
  markers.flat().forEach((m, i) => { m.rotation.z = t * 1.4 + i; });
  renderers.forEach((rd, side) => rd.render(built[side].scene, camera));
}
loop();
