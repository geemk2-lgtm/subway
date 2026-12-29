/* core: renderer, shared materials, cinematic post chain, geometry helpers */
const T = THREE;
const M4 = T.Matrix4, V3 = T.Vector3, O3 = T.Object3D;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, l, dt) => lerp(a, b, 1 - Math.exp(-l * dt));
const smooth = t => (t = clamp(t), t * t * (3 - 2 * t));
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const hex = c => new T.Color(c);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* uniforms shared by every material: the train bends as one body */
const U = {
  uBend: { value: new T.Vector2() },
  uRim: { value: new T.Color(0.5, 0.8, 0.68) },
  uLight: { value: 1 },
  uTime: { value: 0 },
};
T.ShaderChunk.project_vertex = T.ShaderChunk.project_vertex.replace(
  'gl_Position = projectionMatrix * mvPosition;',
  `#ifdef BEND
    mvPosition.xy += uBend * mvPosition.z * mvPosition.z;
  #endif
  gl_Position = projectionMatrix * mvPosition;`);

function patch(mat, rim = 0) {
  mat.defines = { ...(mat.defines || {}), BEND: 1 };
  mat.onBeforeCompile = s => {
    s.uniforms.uBend = U.uBend;
    s.uniforms.uRim = U.uRim;
    s.vertexShader = 'uniform vec2 uBend;\n' + s.vertexShader;
    if (rim) {
      s.fragmentShader = 'uniform vec3 uRim;\n' + s.fragmentShader.replace('#include <opaque_fragment>',
        `float rimF = pow(1.0 - saturate(dot(normalize(vViewPosition), normal)), 2.6);
         outgoingLight += uRim * rimF * ${rim.toFixed(2)} * (0.25 + 0.75 * saturate(normal.y + 0.45)) * (0.25 + diffuseColor.rgb);
         #include <opaque_fragment>`);
    }
  };
  mat.customProgramCacheKey = () => 'bend' + rim;
  return mat;
}

/* ---------- geometry helpers ---------- */
function rbox(w, h, d, r = 0.05, s = 3) {
  const g = new T.BoxGeometry(w, h, d, s, s, s), p = g.attributes.position, n = g.attributes.normal;
  const v = new V3(), c = new V3(), hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r;
  /* pull segment lines to the edge so flats stay flat and corners stay round */
  const snap = (x, half, inner) => { const k = x / half; return Math.abs(k) > 0.99 ? x : Math.sign(k) * inner; };
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    v.set(snap(v.x, w / 2, hx), snap(v.y, h / 2, hy), snap(v.z, d / 2, hz));
    c.set(clamp(v.x, -hx, hx), clamp(v.y, -hy, hy), clamp(v.z, -hz, hz));
    v.sub(c).normalize();
    n.setXYZ(i, v.x, v.y, v.z);
    v.multiplyScalar(r).add(c);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}
const lathe = (pts, seg = 14) => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), seg);

/* bakes many small pieces into one vertex-coloured mesh */
class Bake {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; }
  add(geo, x = 0, y = 0, z = 0, color = '#fff', o = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    const m = new M4().compose(new V3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(o.rx || 0, o.ry || 0, o.rz || 0)), new V3(o.sx || 1, o.sy || 1, o.sz || 1));
    g.applyMatrix4(m);
    const c = hex(color).multiplyScalar(o.gain || 1), a = g.attributes;
    for (let i = 0; i < a.position.count; i++) {
      const py = a.position.getY(i);
      const s = o.ao ? lerp(o.ao, 1, clamp((py - (o.y0 || 0)) / (o.y1 || 1))) : 1;
      this.p.push(a.position.getX(i), py, a.position.getZ(i));
      this.n.push(a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i));
      this.c.push(c.r * s, c.g * s, c.b * s);
      const uv = o.uv || [0, 0, 1, 1];
      this.u.push(uv[0] + a.uv.getX(i) * uv[2], uv[1] + a.uv.getY(i) * uv[3]);
    }
    return this;
  }
  box(w, h, d, x, y, z, color, o) { return this.add(new T.BoxGeometry(w, h, d), x, y, z, color, o); }
  tube(r, len, x, y, z, color, o) { return this.add(new T.CylinderGeometry(r, r, len, 7, 1, true), x, y, z, color, o); }
  done() {
    const g = new T.BufferGeometry(), f = (k, a, s) => g.setAttribute(k, new T.Float32BufferAttribute(a, s));
    f('position', this.p, 3); f('normal', this.n, 3); f('color', this.c, 3); f('uv', this.u, 2);
    return g;
  }
}
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping;
  t.redraw = () => { const x = c.getContext('2d'); x.clearRect(0, 0, w, h); draw(x, w, h); t.needsUpdate = true; };
  t.redraw();
  return t;
}

/* ---------- instanced pools: every human in the train is ~20 draw calls ---------- */
class Pool {
  constructor(scene, geo, mat, cap, cell) {
    this.cap = cap; this.n = 0;
    this.mesh = new T.InstancedMesh(geo, mat, cap);
    this.mesh.frustumCulled = false; this.mesh.count = 0;
    this.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    if (cell) {
      this.cells = new T.InstancedBufferAttribute(new Float32Array(cap), 1).setUsage(T.DynamicDrawUsage);
      geo.setAttribute('aCell', this.cells);
    } else {
      this.mesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(cap * 3), 3).setUsage(T.DynamicDrawUsage);
    }
    scene.add(this.mesh);
  }
  begin() { this.n = 0; }
  push(m, c) {
    if (this.n >= this.cap) return;
    m.toArray(this.mesh.instanceMatrix.array, this.n * 16);
    if (this.cells) this.cells.array[this.n] = c;
    else { const a = this.mesh.instanceColor.array, i = this.n * 3; a[i] = c.r; a[i + 1] = c.g; a[i + 2] = c.b; }
    this.n++;
  }
  end() {
    this.mesh.count = this.n;
    this.mesh.visible = this.n > 0;
    this.mesh.instanceMatrix.needsUpdate = true;
    (this.cells || this.mesh.instanceColor).needsUpdate = true;
  }
}

/* ---------- renderer + film look ---------- */
const Film = (() => {
  let R, scene, cam, main, a, b, quad, qcam, qscene, mats, dpr = 1, W = 1, H = 1;
  const fx = { vig: 1, aberr: 0, blur: 0, sat: 1, tint: new T.Color(1, 1, 1), fade: 0, flash: 0, bloom: 0.85, cold: 0 };
  const vs = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }';
  function init(canvas) {
    R = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', alpha: false });
    R.autoClear = true; R.setClearColor(0x020504);
    R.info.autoReset = false;
    scene = new T.Scene(); scene.fog = new T.Fog(0x04110d, 10, 58);
    cam = new T.PerspectiveCamera(66, 1, 0.08, 140);
    qcam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); qscene = new T.Scene();
    quad = new T.Mesh(new T.PlaneGeometry(2, 2)); quad.frustumCulled = false; qscene.add(quad);
    const mk = (fs, u) => new T.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
    mats = {
      bright: mk(`varying vec2 v; uniform sampler2D t; uniform vec2 px;
        vec3 s(vec2 o){ vec3 c = min(texture2D(t, v + o*px).rgb, vec3(6.)); float l = max(c.r, max(c.g, c.b)); return c * smoothstep(.72, 1.5, l); }
        void main(){ gl_FragColor = vec4((s(vec2(-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.)))*.25, 1.); }`,
        { t: { value: null }, px: { value: new T.Vector2() } }),
      blur: mk(`varying vec2 v; uniform sampler2D t; uniform vec2 d;
        void main(){ vec3 c = texture2D(t, v).rgb*.227;
          c += (texture2D(t, v+d*1.385).rgb + texture2D(t, v-d*1.385).rgb)*.316;
          c += (texture2D(t, v+d*3.231).rgb + texture2D(t, v-d*3.231).rgb)*.0703;
          gl_FragColor = vec4(c, 1.); }`, { t: { value: null }, d: { value: new T.Vector2() } }),
      comp: mk(`varying vec2 v; uniform sampler2D t, g; uniform float time, vig, aberr, blur, sat, fade, flash, bloom, cold, asp; uniform vec3 tint;
        float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + time*7.13) * 43758.5453); }
        vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14), 0., 1.); }
        void main(){
          vec2 c = v - vec2(.5, .56); float r2 = dot(c, c);
          vec2 ab = c * r2 * (.012 + aberr*.09);
          vec3 col = vec3(texture2D(t, v-ab).r, texture2D(t, v).g, texture2D(t, v+ab).b);
          if (blur > .01) { vec3 s = col; for (int i = 1; i < 6; i++) s += texture2D(t, v - c*blur*r2*float(i)*.085).rgb; col = s/6.; }
          col += texture2D(g, v).rgb * bloom;
          float l = dot(col, vec3(.25,.6,.15));
          col = mix(vec3(l), col, sat);
          col *= tint;
          col = aces(col*1.02);
          /* split tone: green-black shadows, milk highlights */
          col += vec3(-.006, .008, .006) * (1.-smoothstep(0., .45, l));
          col = mix(col, col*vec3(1.03,1.01,.94), smoothstep(.4, 1., l));
          float q = length(c*vec2(mix(1., asp, .35), 1.));
          col *= 1. - smoothstep(.28, .92, q)*(.62*vig);
          col = mix(col, col*vec3(.55,.72,.86), cold*smoothstep(.15,.6,q));
          col = pow(max(col, 0.), vec3(1./2.2));
          col += (h(gl_FragCoord.xy) - .5) * .034;
          col = mix(col, vec3(1., .97, .88), flash);
          gl_FragColor = vec4(col*(1.-fade), 1.);
        }`, { t: { value: null }, g: { value: null }, time: { value: 0 }, vig: { value: 1 }, aberr: { value: 0 }, blur: { value: 0 }, sat: { value: 1 }, fade: { value: 0 }, flash: { value: 0 }, bloom: { value: 1 }, cold: { value: 0 }, asp: { value: 1 }, tint: { value: fx.tint } }),
    };
    const rt = (w, h, o = {}) => new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, depthBuffer: false, ...o });
    main = rt(4, 4, { depthBuffer: true, samples: 4 }); a = rt(4, 4); b = rt(4, 4);
    dpr = Math.min(devicePixelRatio || 1, 2);
    resize(); addEventListener('resize', resize);
    return { R, scene, cam };
  }
  function resize() {
    W = innerWidth || 1; H = innerHeight || 1;
    R.setPixelRatio(dpr); R.setSize(W, H, false);
    const w = Math.max(2, W * dpr | 0), h = Math.max(2, H * dpr | 0);
    main.setSize(w, h); a.setSize(Math.ceil(w / 4), Math.ceil(h / 4)); b.setSize(Math.ceil(w / 4), Math.ceil(h / 4));
    cam.aspect = W / H; cam.updateProjectionMatrix();
  }
  const pass = (m, to) => { quad.material = m; R.setRenderTarget(to); R.render(qscene, qcam); };
  function render(time) {
    R.info.reset();
    R.setRenderTarget(main); R.render(scene, cam);
    const u = mats.bright.uniforms; u.t.value = main.texture; u.px.value.set(1 / main.width, 1 / main.height); pass(mats.bright, a);
    for (const k of [1, 2.4]) {
      const q = mats.blur.uniforms;
      q.t.value = a.texture; q.d.value.set(k / a.width, 0); pass(mats.blur, b);
      q.t.value = b.texture; q.d.value.set(0, k / a.height); pass(mats.blur, a);
    }
    const c = mats.comp.uniforms;
    c.t.value = main.texture; c.g.value = a.texture; c.time.value = time % 61; c.asp.value = W / H;
    for (const k of ['vig', 'aberr', 'blur', 'sat', 'fade', 'flash', 'bloom', 'cold']) c[k].value = fx[k];
    pass(mats.comp, null);
  }
  /* quietly trade pixels for smoothness on slower phones */
  let acc = 0, cnt = 0;
  function pace(ms) {
    if (ms > 120) return;
    acc += ms; if (++cnt < 50) return;
    const avg = acc / cnt; acc = cnt = 0;
    if (avg > 21 && dpr > 0.8) { dpr = Math.max(0.8, dpr * 0.84); resize(); }
  }
  return { init, render, pace, fx, info: () => ({ dpr, calls: R.info.render.calls, tris: R.info.render.triangles }) };
})();
