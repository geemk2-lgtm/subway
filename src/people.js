/* people: one jointed figure used for the hero, commuters and everything they turn into */
const CELL = { phone: 0, sleep: 1, calm: 2, mask: 3, hero: 4, starer: 5, smiler: 6, blank: 7, eyes: 8, none: 9, long: 10, static: 11, hollow: 12, tired: 13, auntie: 14, auntie2: 15 };

function drawFaces(glow) {
  return (g, W) => {
    const S = W / 4, INK = '#1b1413';
    const cell = (i, f) => { g.save(); g.beginPath(); g.rect((i % 4) * S, (i / 4 | 0) * S, S, S); g.clip(); g.translate((i % 4) * S, (i / 4 | 0) * S); g.scale(S / 256, S / 256); g.lineCap = 'round'; g.lineJoin = 'round'; f(); g.restore(); };
    const el = (x, y, rx, ry, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, r, 0, 7); g.fill(); };
    const ln = (pts, w, c = INK) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(pts[0], pts[1]); if (pts.length === 6) g.quadraticCurveTo(...pts.slice(2)); else for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.stroke(); };
    const blush = () => { el(66, 150, 24, 14, 'rgba(214,92,72,.22)'); el(190, 150, 24, 14, 'rgba(214,92,72,.22)'); };
    const nose = () => ln([128, 122, 134, 142, 124, 144], 5, 'rgba(110,55,40,.45)');
    const lids = (y, d = 8) => { ln([62, y, 82, y + d, 102, y], 7); ln([154, y, 174, y + d, 194, y], 7); };
    const brows = (y, t = 0) => { ln([60, y + t, 80, y - 6, 104, y], 7, 'rgba(27,20,19,.75)'); ln([152, y, 176, y - 6, 196, y + t], 7, 'rgba(27,20,19,.75)'); };
    const ringEye = (x, y, r, p) => { if (glow) { el(x, y, r, r, 'rgba(190,215,200,.5)'); el(x, y, p, p, '#000'); } else { el(x, y, r + 5, r + 6, 'rgba(60,30,30,.5)'); el(x, y, r, r, '#f4f1e6'); el(x, y, p, p, '#050505'); } };
    if (glow) { g.fillStyle = '#000'; g.fillRect(0, 0, W, W); }
    if (!glow) {
      cell(0, () => { brows(88); lids(116, 10); nose(); blush(); ln([112, 178, 128, 182, 144, 178], 6); });
      cell(1, () => { brows(92, 4); lids(118, 14); nose(); blush(); el(128, 182, 9, 7, INK); });
      cell(2, () => { brows(88); el(82, 118, 9, 12, INK); el(174, 118, 9, 12, INK); el(85, 113, 3, 4, '#fff'); el(177, 113, 3, 4, '#fff'); nose(); blush(); ln([110, 180, 146, 180], 6); });
      cell(3, () => { brows(84); el(82, 110, 9, 11, INK); el(174, 110, 9, 11, INK); g.fillStyle = '#f3f5f2'; g.beginPath(); g.moveTo(46, 142); g.quadraticCurveTo(128, 112, 210, 142); g.lineTo(200, 200); g.quadraticCurveTo(128, 256, 56, 200); g.fill(); ln([128, 128, 128, 232], 4, '#cbd3ce'); ln([46, 144, 10, 128], 5, '#e6ebe7'); ln([210, 144, 246, 128], 5, '#e6ebe7'); });
      cell(4, () => { brows(90, 5); el(82, 120, 10, 12, INK); el(174, 120, 10, 12, INK); el(85, 115, 4, 5, '#fff'); el(177, 115, 4, 5, '#fff'); nose(); blush(); ln([116, 182, 128, 176, 140, 182], 6); });
      cell(13, () => { brows(92, 8); lids(114, 5); ln([66, 132, 82, 138, 98, 132], 4, 'rgba(90,40,60,.45)'); ln([158, 132, 174, 138, 190, 132], 4, 'rgba(90,40,60,.45)'); nose(); ln([108, 186, 128, 176, 148, 186], 6); });
      cell(14, () => { brows(84, -3); lids(114, -10); nose(); blush(); ln([92, 172, 128, 200, 164, 172], 8, '#a02c33'); });
    }
    /* what they turn into: clean shapes, no gore, just wrong */
    cell(5, () => { ringEye(80, 112, 33, 7); ringEye(176, 112, 33, 7); if (!glow) { nose(); ln([120, 192, 136, 192], 6); } });
    cell(6, () => {
      if (!glow) { ln([58, 96, 82, 76, 104, 100], 8); ln([152, 100, 174, 76, 198, 96], 8); }
      g.beginPath(); g.moveTo(14, 120); g.quadraticCurveTo(128, 214, 242, 120); g.quadraticCurveTo(200, 236, 128, 240); g.quadraticCurveTo(56, 236, 14, 120);
      g.fillStyle = glow ? 'rgba(150,170,155,.5)' : '#fbf8ec'; g.fill();
      if (!glow) { g.save(); g.clip(); for (let x = 20; x < 250; x += 15) ln([x, 100, 128 + (x - 128) * 0.86, 250], 2.5, '#8d8576'); ln([10, 146, 128, 232, 246, 146], 3, '#8d8576'); g.restore(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke(); }
    });
    cell(7, () => { if (!glow) { el(80, 116, 26, 16, 'rgba(120,60,50,.16)'); el(176, 116, 26, 16, 'rgba(120,60,50,.16)'); el(128, 182, 28, 8, 'rgba(120,60,50,.13)'); } });
    cell(8, () => { for (const [x, y, r] of [[80, 92, 21], [176, 92, 21], [128, 58, 15], [128, 124, 17], [58, 148, 14], [198, 148, 14], [96, 178, 16], [160, 178, 16], [128, 218, 12], [40, 104, 9], [216, 104, 9]]) ringEye(x, y, r, r * 0.34); });
    cell(10, () => { if (glow) { el(84, 116, 5, 5, '#cfe'); el(172, 116, 5, 5, '#cfe'); } else { el(80, 118, 25, 33, '#0a0707', 0.25); el(176, 118, 25, 33, '#0a0707', -0.25); ln([104, 204, 128, 180, 152, 204], 7); } });
    cell(11, () => { g.save(); g.beginPath(); g.ellipse(128, 134, 100, 116, 0, 0, 7); g.clip(); g.fillStyle = glow ? '#4d6f66' : '#0a0f0d'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '225,255,244' : '0,0,0'},${Math.random() * .8})`; g.fillRect(Math.random() * 256, (Math.random() * 64 | 0) * 4, 4 + Math.random() * 16, 3); } g.restore(); });
    cell(12, () => { if (glow) { el(82, 116, 7, 7, '#fff'); el(174, 116, 7, 7, '#fff'); } else { el(82, 116, 24, 28, '#060404'); el(174, 116, 24, 28, '#060404'); el(128, 190, 14, 24, '#060404'); } });
    cell(15, () => { ringEye(80, 108, 27, 6); ringEye(176, 108, 27, 6); if (!glow) { nose(); g.fillStyle = '#a02c33'; g.beginPath(); g.moveTo(40, 160); g.quadraticCurveTo(128, 210, 216, 160); g.quadraticCurveTo(128, 246, 40, 160); g.fill(); ln([54, 170, 128, 212, 202, 170], 6, '#f7f0e2'); } });
  };
}

/* hair is the head sphere pushed outward by direction; the front opens for the face */
function hairGeo(kind) {
  const g = new T.SphereGeometry(1, 20, 15), p = g.attributes.position, v = new V3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const { x, y, z } = v; let r = 1.13;
    const line = { cap: 0.42, bob: 0.4, long: 0.44, perm: 0.4, bun: 0.5, veil: 9 }[kind];
    const face = kind !== 'veil' && z > 0.12 && y < line - Math.abs(x) * 0.25;
    if (kind === 'perm') r = 1.24 + 0.09 * Math.sin(x * 11 + y * 4) * Math.sin(z * 11 + y * 9);
    if (kind === 'cap' && y < -0.28) r = 0.9;
    if (kind === 'bun' && y < -0.35) r = 0.9;
    if (face) r = 0.86;
    v.multiplyScalar(r);
    if (!face && y < 0) {
      if (kind === 'bob') { const k = Math.min(1, -y * 1.7); v.y = -k * 1.12; const s = 1.16 / Math.max(0.3, Math.hypot(x, z)); v.x = lerp(v.x, x * s, k); v.z = lerp(v.z, z * s, k); }
      if (kind === 'long' || kind === 'veil') { const k = Math.min(1, -y * 1.5), L = kind === 'veil' ? 3.1 : 2.6; v.y = -k * L; const s = (kind === 'veil' ? 1.2 : 1.14) / Math.max(0.3, Math.hypot(x, z)); v.x = lerp(v.x, x * s * (1 - 0.12 * k), k); v.z = lerp(v.z, z * s * (kind === 'long' ? 0.95 : 1), k); }
    }
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  /* fine strands: darken alternating meridians */
  const c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const s = (i % 2 ? 0.78 : 1.12) * (0.75 + 0.25 * clamp(p.getY(i) + 1)); c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = s; }
  g.setAttribute('color', new T.BufferAttribute(c, 3));
  return g;
}
function shade(g, f) {
  const p = g.attributes.position, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const s = f ? f(p.getX(i), p.getY(i), p.getZ(i)) : 1; c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = s; }
  g.setAttribute('color', new T.BufferAttribute(c, 3)); return g;
}

const Pools = {};
let faceMat;
function buildPools(scene) {
  const lam = patch(new T.MeshLambertMaterial({ vertexColors: true }), 1.5);
  const add = (k, g, cap) => Pools[k] = new Pool(scene, g, lam, cap);
  const ao = (x, y) => 0.62 + 0.38 * clamp(y * 1.3 + 0.15);
  add('coat', shade(lathe([[0, 0], [0.86, 0], [0.98, 0.05], [0.94, 0.3], [0.9, 0.55], [0.86, 0.78], [0.72, 0.9], [0.42, 0.98], [0, 1.0]]), ao), 150);
  const puff = [[0, -0.02], [0.8, 0]]; for (let i = 0; i < 4; i++) { const y = i * 0.225, k = [1.02, 1.03, 0.97, 0.8][i]; puff.push([1.0 * k, y + 0.05], [1.07 * k, y + 0.11], [1.0 * k, y + 0.17], [(i === 3 ? 0.78 : 0.93) * k, y + 0.222]); } puff.push([0.42, 0.98], [0, 1.0]);
  add('puffer', shade(lathe(puff, 16), (x, y) => ao(x, y) * (0.82 + 0.18 * Math.abs(Math.sin((y + 0.0) * Math.PI / 0.225)))), 120);
  add('skirt', shade(lathe([[0.95, -1], [1.08, -0.95], [1.02, -0.5], [0.96, 0], [0.9, 0.05]]), (x, y) => 0.6 + 0.4 * clamp(y + 1)), 90);
  add('limb', shade(lathe([[0, 0.05], [0.7, 0.03], [1, -0.08], [0.95, -0.5], [0.86, -0.92], [0.55, -1.02], [0, -1.04]].reverse(), 8), (x, y) => 0.75 + 0.25 * clamp(1 + y)), 1100);
  add('head', shade(new T.SphereGeometry(1, 20, 14), (x, y, z) => 0.8 + 0.2 * clamp(y + 0.7)), 150);
  for (const k of ['cap', 'bob', 'long', 'perm', 'bun', 'veil']) add(k, hairGeo(k), 60);
  add('knob', shade(new T.SphereGeometry(1, 10, 8)), 420);
  add('shoe', shade(rbox(1, 1, 1, 0.3, 3)), 300);
  add('box', shade(rbox(1, 1, 1, 0.14, 3), (x, y) => 0.75 + 0.5 * clamp(y + 0.3)), 90);
  add('ring', shade(new T.TorusGeometry(1, 0.13, 6, 18)), 12);
  add('visor', shade(new T.CylinderGeometry(1, 1.12, 0.12, 20, 1, false, -1.35, 2.7)), 10);
  Pools.glow = new Pool(scene, new T.BoxGeometry(1, 1, 1), patch(new T.MeshBasicMaterial()), 160);
  /* contact shadows */
  const sh = canvasTex(64, 64, g => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(0,0,0,.85)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const sg = new T.PlaneGeometry(1, 1); sg.rotateX(-Math.PI / 2);
  Pools.shadow = new Pool(scene, sg, patch(new T.MeshBasicMaterial({ map: sh, transparent: true, depthWrite: false })), 130);
  Pools.shadow.mesh.renderOrder = 2;

  const tex = canvasTex(1024, 1024, drawFaces(false)), glo = canvasTex(1024, 1024, drawFaces(true));
  faceMat = new T.ShaderMaterial({
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    uniforms: { t: { value: tex }, g: { value: glo }, uBend: U.uBend, uLight: U.uLight, uTime: U.uTime, fc: { value: scene.fog.color }, fn: { value: 1 }, ff: { value: 50 } },
    vertexShader: `attribute float aCell; uniform vec2 uBend; varying vec2 v; varying float d; varying float n;
      void main(){ vec4 p = modelViewMatrix * instanceMatrix * vec4(position, 1.); d = -p.z; p.xy += uBend*p.z*p.z;
        n = .72 + .28*normalize(mat3(instanceMatrix)*normal).y;
        v = (vec2(mod(aCell, 4.), 3. - floor(aCell/4. + .01)) + clamp(uv, .012, .988)) / 4.; gl_Position = projectionMatrix * p; }`,
    fragmentShader: `uniform sampler2D t, g; uniform float uLight, fn, ff; uniform vec3 fc; varying vec2 v; varying float d, n;
      void main(){ vec4 c = texture2D(t, v); vec3 e = texture2D(g, v).rgb; float gl = max(e.r, max(e.g, e.b));
        float f = smoothstep(fn, ff, d); vec3 col = c.rgb/max(c.a,.01)*.62*uLight*n;
        col = mix(col, fc, f) + e*(.35 + 1.5*(1.-uLight))*(1.-f*.7);
        float a = max(c.a, gl*(1.-uLight)); if (a < .02) discard; gl_FragColor = vec4(col, a); }`,
  });
  const fg = new T.SphereGeometry(1.025, 14, 12, Math.PI / 2 - 1.12, 2.24, 0.62, 1.95);
  Pools.face = new Pool(scene, fg, faceMat, 150, true);
  Pools.face.mesh.renderOrder = 3;
  if (scene.userData.fontsReady) scene.userData.fontsReady.then(() => {});
}

const SKIN = ['#f0c6a4', '#e8b894', '#f4d2b6', '#dba985'].map(hex);
const HAIR = ['#0d0a0a', '#1a1110', '#2a1a14', '#0b0c10'].map(hex);
const GREY = hex('#77716d'), PALE = hex('#d9d4c8'), BLACK = hex('#0a0a0c'), WHITE = hex('#e9e6dc'), SCREEN = hex('#a8d8ff').multiplyScalar(1.7);
/* Seoul in winter: long black padding, camel, navy, cream, one dusty pink */
const CLOTH = ['#17181c', '#1b1c21', '#22262f', '#8d6a45', '#2b3950', '#c9c0ae', '#5c6166', '#7b3b3a', '#4a5a4b', '#b98a8c'].map(hex);
const LEGC = ['#14151a', '#1d2430', '#26262a', '#39404c'].map(hex);

class Person {
  constructor() {
    const o = () => new O3(), kid = (p, y = 0, x = 0, z = 0) => { const n = o(); n.position.set(x, y, z); p.add(n); return n; };
    this.root = o(); this.parts = [];
    this.hip = kid(this.root, 0.74); this.torso = kid(this.hip);
    this.neck = kid(this.torso, 0.56); this.head = kid(this.neck, 0.08);
    this.arm = [-1, 1].map(s => { const u = kid(this.torso, 0.475, s * 0.196); const f = kid(u, -0.27); return { u, f, s }; });
    this.leg = [-1, 1].map(s => { const u = kid(this.hip, 0.02, s * 0.095); const f = kid(u, -0.37); return { u, f, s }; });
    const part = (parent, pool, x, y, z, sx, sy, sz) => { const n = kid(parent, y, x, z); n.scale.set(sx, sy, sz); const p = { n, pool, color: WHITE, on: true }; this.parts.push(p); return p; };
    const P = this.P = {};
    P.torso = part(this.torso, 'coat', 0, 0, 0, 0.215, 0.56, 0.155);
    P.skirt = part(this.hip, 'skirt', 0, 0.04, 0, 0.215, 0.42, 0.165);
    P.neck = part(this.neck, 'limb', 0, 0.12, 0, 0.055, 0.16, 0.055);
    P.head = part(this.head, 'head', 0, 0.15, 0, 0.142, 0.172, 0.15);
    P.hair = part(this.head, 'cap', 0, 0.155, 0, 0.142, 0.172, 0.15);
    P.extra = part(this.head, 'visor', 0, 0.21, 0.03, 0.17, 0.2, 0.2);
    P.face = part(this.head, 'face', 0, 0.15, 0, 0.142, 0.172, 0.15);
    P.au = this.arm.map(a => part(a.u, 'limb', 0, 0.02, 0, 0.062, 0.3, 0.064));
    P.af = this.arm.map(a => part(a.f, 'limb', 0, 0, 0, 0.056, 0.26, 0.056));
    P.hand = this.arm.map(a => part(a.f, 'knob', 0, -0.285, 0, 0.042, 0.052, 0.042));
    P.lu = this.leg.map(a => part(a.u, 'limb', 0, 0, 0, 0.088, 0.38, 0.092));
    P.lf = this.leg.map(a => part(a.f, 'limb', 0, 0, 0, 0.07, 0.36, 0.074));
    P.shoe = this.leg.map(a => part(a.f, 'shoe', 0, -0.355, 0.035, 0.115, 0.085, 0.235));
    P.phone = part(this.arm[1].f, 'box', 0, -0.32, 0.045, 0.078, 0.155, 0.014);
    P.scr = part(this.arm[1].f, 'glow', 0, -0.32, 0.054, 0.066, 0.14, 0.004);
    P.bag = part(this.torso, 'box', 0, 0.28, -0.2, 0.3, 0.38, 0.16);
    P.cupA = part(this.head, 'knob', -0.165, 0.15, 0, 0.032, 0.058, 0.055);
    P.cupB = part(this.head, 'knob', 0.165, 0.15, 0, 0.032, 0.058, 0.055);
    P.band = part(this.head, 'ring', 0, 0.165, -0.005, 0.168, 0.2, 0.15);
    this.shadow = new M4();
  }
  /* back to an ordinary commuter */
  dress(o = {}) {
    const P = this.P, r = this.root;
    this.weird = null; this.m = 0; this.mt = 0; this.seed = rnd(100); this.look = 0; this.lookLimit = 0.35; this.pose = o.pose || 'stand'; this.t0 = rnd(6);
    this.still = false; this.hidden = false; this.stopT = 0; this.jit = 0; this.fly = null; this.reach = 1; this.noShadow = false;
    r.position.set(0, 0, 0); r.rotation.set(0, 0, 0, 'YXZ'); r.scale.setScalar(o.scale || rnd(0.96, 1.06));
    this.setLeg(1); this.setNeck(0.08); this.setArms(1); this.setHead(1);
    for (const n of [this.hip, this.torso, this.neck, this.head, ...this.arm.flatMap(a => [a.u, a.f]), ...this.leg.flatMap(a => [a.u, a.f])]) n.rotation.set(0, 0, 0);
    const skin = o.skin || pick(SKIN), cloth = o.cloth || pick(CLOTH), lc = o.legs || pick(LEGC), long = o.long ?? Math.random() < 0.38;
    const hair = o.hair || pick(['cap', 'cap', 'bob', 'long', 'cap', 'bun', 'long']);
    this.base = { hair, cell: o.cell ?? pick([0, 0, 2, 3, 3, 13, 2]), skin };
    P.torso.pool = o.puffer ?? Math.random() < 0.45 ? 'puffer' : 'coat'; P.torso.color = cloth;
    P.skirt.on = long; P.skirt.color = cloth;
    P.neck.color = P.head.color = skin; P.hair.pool = hair; P.hair.color = o.hairColor || pick(HAIR); P.hair.on = true;
    P.face.color = this.base.cell; P.face.on = true;
    for (const i of [0, 1]) { P.au[i].color = P.af[i].color = cloth; P.hand[i].color = skin; P.lu[i].color = P.lf[i].color = lc; P.shoe[i].color = o.shoes || (Math.random() < 0.35 ? WHITE : BLACK); }
    P.phone.on = P.scr.on = !!o.phone; P.phone.color = BLACK; P.scr.color = SCREEN;
    P.bag.on = !!o.bag; P.bag.color = o.bagColor || pick(CLOTH); P.bag.n.scale.set(0.3, 0.38, 0.16);
    P.cupA.on = P.cupB.on = P.band.on = !!o.cans; P.cupA.color = P.cupB.color = P.band.color = o.cansColor || WHITE;
    P.extra.on = !!o.visor; P.extra.color = o.visorColor || hex('#c94f6d');
    for (const p of this.parts) if (p.pool !== 'face') p.n.visible = true;
    return this;
  }
  setNeck(l) { this.neckL = l; this.head.position.y = l; this.P.neck.n.position.y = l + 0.04; this.P.neck.n.scale.y = l + 0.08; }
  setLeg(k) { this.legK = k; this.hip.position.y = 0.76 * k - 0.02; for (let i = 0; i < 2; i++) { this.leg[i].f.position.y = -0.37 * k; this.P.lu[i].n.scale.y = 0.38 * k; this.P.lf[i].n.scale.y = 0.36 * k; this.P.shoe[i].n.position.y = -0.36 * k + 0.012; } }
  setArm(i, k) { const a = this.arm[i]; a.f.position.y = -0.27 * k; this.P.au[i].n.scale.y = 0.29 * k; this.P.af[i].n.scale.y = 0.26 * k; this.P.hand[i].n.position.y = -0.285 * k; }
  setArms(k) { this.setArm(0, k); this.setArm(1, k); }
  setHead(k) { this.head.scale.setScalar(k); }

  sitPose(t = 0) {
    this.hip.position.y = 0.5; this.torso.rotation.x = -0.06 + 0.015 * Math.sin(t * 1.3 + this.seed);
    for (const l of this.leg) { l.u.rotation.x = -1.5; l.f.rotation.x = 1.42; l.u.rotation.y = l.s * 0.06; }
    this.P.skirt.on = false;
    if (this.P.phone.on) { this.arm[1].u.rotation.set(-0.55, 0, -0.18); this.arm[1].f.rotation.set(-1.55, 0, 0); this.arm[0].u.rotation.set(-0.45, 0, 0.2); this.arm[0].f.rotation.set(-1.45, 0, 0.35); }
    else for (const a of this.arm) { a.u.rotation.set(-0.42, 0, -a.s * 0.1); a.f.rotation.set(-0.85, 0, -a.s * 0.45); }
  }
  standPose(t) {
    const s = Math.sin(t * 1.4 + this.seed);
    this.torso.rotation.set(0.02, 0, s * 0.025); this.root.rotation.z = s * 0.012;
    for (const l of this.leg) { l.u.rotation.set(0, 0, l.s * 0.05); l.f.rotation.x = 0; }
    if (this.P.phone.on) { this.arm[1].u.rotation.set(-0.45, 0, -0.2); this.arm[1].f.rotation.set(-1.65, 0, 0); this.arm[0].u.rotation.set(0.05, 0, -0.06); this.arm[0].f.rotation.set(-0.2, 0, 0); }
    else if (this.pose === 'strap') { this.arm[1].u.rotation.set(-2.75 + s * 0.03, 0, -0.12); this.arm[1].f.rotation.set(-0.35, 0, 0); this.arm[0].u.rotation.set(0.04, 0, -0.08); this.arm[0].f.rotation.set(-0.2, 0, 0); }
    else for (const a of this.arm) { a.u.rotation.set(s * 0.04, 0, a.s * 0.07); a.f.rotation.set(-0.18, 0, 0); }
  }
  walkPose(ph, amp = 1, lean = 0.06) {
    this.torso.rotation.set(lean, Math.sin(ph) * 0.09 * amp, 0);
    this.hip.position.y = 0.74 * this.legK + Math.abs(Math.cos(ph)) * 0.035 * amp - 0.012;
    this.leg.forEach((l, i) => { const s = Math.sin(ph + i * Math.PI); l.u.rotation.set(-s * 0.62 * amp - 0.05, 0, 0); l.f.rotation.x = Math.max(0, Math.cos(ph + i * Math.PI)) * 0.95 * amp + 0.06; });
    this.arm.forEach((a, i) => { const s = Math.sin(ph + (1 - i) * Math.PI); if (i && this.P.phone.on) { a.u.rotation.set(-0.5, 0, -0.2); a.f.rotation.set(-1.6, 0, 0); return; } a.u.rotation.set(-s * 0.55 * amp, 0, a.s * 0.09); a.f.rotation.x = -0.35 - Math.max(0, s) * 0.45 * amp; });
  }
  /* aim the head at a world point; ordinary necks have limits, theirs do not */
  gaze(px, py, pz, w, dt) {
    const r = this.root, dx = px - r.position.x, dz = pz - r.position.z;
    let yaw = Math.atan2(dx, dz) - r.rotation.y - this.torso.rotation.y; yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw));
    const lim = this.lookLimit; yaw = clamp(yaw, -lim, lim) * w;
    const pitch = clamp(-Math.atan2(py - (r.position.y + 1.45 + this.neckL), Math.hypot(dx, dz)), -0.7, 0.9) * w;
    const k = 1 - Math.exp(-9 * dt);
    this.head.rotation.y += (yaw - this.head.rotation.y) * k;
    this.head.rotation.x += (pitch + (this.P.phone.on && w < 0.5 ? 0.42 : 0) - this.head.rotation.x) * k;
  }
  turn(kind) { if (this.weird) return; this.weird = kind; this.mt = 1; this.stepClock = 0; }
  /* apply the wrongness, in stop-motion steps */
  warp(t, dt) {
    if (!this.weird) return 0;
    this.m = Math.min(1, this.m + dt * 2.1);
    const q = Math.ceil(this.m * 7) / 7, e = q * q * (3 - 2 * q), P = this.P, k = this.weird, tick = Math.floor(t * 9 + this.seed), j = Math.sin(tick * 12.9) * 0.5;
    this.lookLimit = lerp(0.35, 9, e);
    if (q > 0.4) {
      const c = CELL[k]; if (c !== undefined) P.face.color = c;
      if (k === 'backwards') P.face.color = CELL.hollow;
      if (k === 'arms') P.face.color = CELL.smiler;
      if (k === 'giant') P.face.color = CELL.long;
      if (k === 'hanger') P.face.color = CELL.starer;
      if (k === 'veil') { P.hair.pool = 'veil'; P.face.on = false; P.extra.on = false; }
      if (k === 'auntie') P.face.color = CELL.auntie2;
      if (k !== 'auntie') P.head.color = P.neck.color = PALE;
      P.phone.on = P.scr.on = false;
    }
    const roll = { starer: 0.5, smiler: -0.32, long: 0.25, blank: 0.2, eyes: 0.7, static: 0, veil: 0.12, backwards: 0, hanger: 0 }[k] || 0;
    this.head.rotation.z = e * (roll + j * 0.1);
    if (k === 'long') { this.setNeck(lerp(0.08, 0.72, e)); this.neck.rotation.set(0.22 * e, 0, Math.sin(t * 1.7 + this.seed) * 0.16 * e); }
    if (k === 'eyes') this.setHead(lerp(1, 1.32, e));
    if (k === 'static') { this.setHead(lerp(1, 1.16, e)); this.head.position.x = e * j * 0.045; }
    if (k === 'smiler') { this.torso.rotation.x += 0.26 * e; this.setArms(lerp(1, 1.55, e)); }
    if (k === 'blank') { this.setLeg(lerp(1, 1.22, e)); this.setArms(lerp(1, 1.4, e)); }
    if (k === 'veil') this.torso.rotation.x += 0.12 * e;
    return e;
  }
  push() {
    if (this.hidden) return;
    this.root.updateMatrixWorld(true);
    for (const p of this.parts) if (p.on) Pools[p.pool].push(p.n.matrixWorld, p.color);
    if (!this.noShadow) { const r = this.root.position; _sh.makeScale(0.85, 1, 0.75); _sh.setPosition(r.x, 0.012, r.z); Pools.shadow.push(_sh); }
  }
}
const _sh = new M4(), WHITE1 = new T.Color(1, 1, 1);
{ const p = Pool.prototype.push; Pool.prototype.push = function (m, c = WHITE1) { p.call(this, m, c); }; }
const heroOutfit = () => ({ puffer: true, cloth: hex('#e2541f'), skin: SKIN[0], hair: 'bob', hairColor: hex('#120c0b'), legs: hex('#1d222c'), shoes: WHITE, long: false, cans: true, cansColor: hex('#f2ead8'), bag: true, bagColor: hex('#efe3c8'), cell: CELL.hero, scale: 1 });
const auntieOutfit = () => ({ puffer: true, cloth: hex('#8a2f6b'), hair: 'perm', hairColor: hex('#1b1012'), legs: hex('#31263f'), shoes: WHITE, long: false, visor: true, cell: CELL.auntie, scale: 0.93, bag: false });
