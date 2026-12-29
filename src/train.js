/* train: the endless carriage, what slides past its windows, the golden seat */
const MOD = 7.2, SEATP = 0.62, SEAT0 = -2.86, SEATS = 7, GOLD = 3;
const LINE2 = [
  ['강남', 'Gangnam'], ['서초', 'Seocho'], ['방배', 'Bangbae'], ['사당', 'Sadang'], ['낙성대', 'Nakseongdae'], ['서울대입구', 'Seoul Nat’l Univ.'], ['봉천', 'Bongcheon'], ['신림', 'Sillim'],
  ['신대방', 'Sindaebang'], ['구로디지털단지', 'Guro Digital Complex'], ['대림', 'Daerim'], ['신도림', 'Sindorim'], ['문래', 'Mullae'], ['영등포구청', 'Yeongdeungpo-gu Office'], ['당산', 'Dangsan'], ['합정', 'Hapjeong'], ['홍대입구', 'Hongdae Ipgu'],
];
const LEGS = LINE2.length - 1;
/* scenery on the leg that ends at station i: real above-ground stretches of the line */
const VIEW = i => i === 15 ? 2 : (i >= 8 && i <= 10) ? 1 : 0;

const Train = (() => {
  const mods = []; let scene, outside, seatGlow, seatFx, portal, led, ads, lights = {}, straps, platTex, base, signMesh;
  const X = 2.32;
  const KF = '"Gothic A1","Apple SD Gothic Neo","Noto Sans KR",sans-serif';

  function shell(variant) {
    const s = new Bake(), G = '#cfd6d0', W = '#e9ece4', ST = '#aab3b0', DK = '#2b3532', TEAL = '#11785a', PINK = '#ee86a4';
    const zc = -MOD / 2;
    for (const sd of [-1, 1]) {
      const ry = -sd * Math.PI / 2;
      /* wall below and above the window, over the bench */
      s.box(0.06, 0.98, MOD, sd * X, 0.49, zc, G, { ao: 0.45, y1: 1 });
      s.box(0.06, 0.4, MOD, sd * X, 2.13, zc, W);
      s.box(0.3, 0.04, MOD, sd * (X - 0.1), 2.37, zc, W, { rz: -sd * 0.75 });
      s.box(0.05, 0.05, MOD, sd * (X - 0.03), 0.98, zc, ST);
      /* window posts */
      for (const z of [-2.3, -4.7, -7.05]) s.box(0.07, 0.98, z === -4.7 ? 0.14 : 0.36, sd * X, 1.45, z, G);
      /* doors: two leaves, green sill line */
      for (const d of [-0.62, -1.58]) {
        s.box(0.05, 0.98, 0.92, sd * (X - 0.05), 0.5, d, '#c3ccc8', { ao: 0.5, y1: 1 });
        s.box(0.05, 0.16, 0.92, sd * (X - 0.05), 1.93, d, '#c3ccc8');
        for (const e of [-0.42, 0.42]) s.box(0.05, 0.98, 0.09, sd * (X - 0.05), 1.45, d + e, '#c3ccc8');
        s.box(0.052, 0.05, 0.92, sd * (X - 0.055), 0.86, d, '#00a562');
      }
      s.box(0.02, 1.9, 0.022, sd * (X - 0.08), 0.98, -1.1, DK);
      for (const z of [-0.1, -2.1]) s.box(0.1, 2.05, 0.07, sd * (X - 0.05), 1.02, z, ST);
      /* bench */
      for (let k = 0; k < SEATS; k++) {
        const z = SEAT0 - k * SEATP, c = k === 0 ? PINK : TEAL;
        s.add(rbox(0.5, 0.1, 0.59, 0.045), sd * (X - 0.31), 0.45, z, c, { gain: 0.95 });
        s.add(rbox(0.09, 0.5, 0.59, 0.04), sd * (X - 0.08), 0.74, z, c, { rz: sd * 0.1, gain: 0.8 });
      }
      s.box(0.4, 0.3, SEATS * SEATP, sd * (X - 0.24), 0.24, SEAT0 - 3 * SEATP, '#7c8784', { ao: 0.3, y1: 0.4 });
      /* rails and poles */
      for (const z of [SEAT0 + 0.38, SEAT0 - 6 * SEATP - 0.38]) {
        s.tube(0.018, 2.45, sd * 1.66, 1.22, z, '#dfe7e4');
        s.tube(0.016, 0.62, sd * 1.95, 1.2, z, '#dfe7e4', { rz: Math.PI / 2 });
      }
      s.tube(0.018, MOD, sd * 1.42, 2.12, zc, '#dfe7e4', { rx: Math.PI / 2 });
      for (const z of [-1.1, -4.7]) s.tube(0.012, 0.38, sd * 1.42, 2.3, z, '#dfe7e4');
      /* ceiling sides */
      s.box(1.1, 0.04, MOD, sd * 1.62, 2.47, zc, '#a3ada8', { rz: -sd * 0.08 });
    }
    s.box(1.3, 0.05, MOD, 0, 2.56, zc, '#68736e');
    for (let i = 0; i < 6; i++) s.box(0.7, 0.03, 0.05, 0, 2.53, -0.6 - i * 1.2, '#8c9893');
    return s.done();
  }
  function lamps() {
    const s = new Bake(), c = '#effff6';
    for (const sd of [-1, 1]) {
      s.box(0.11, 0.03, MOD - 1.3, sd * 0.86, 2.475, -MOD / 2, c, { gain: 2.5 });
      s.box(0.2, 0.004, MOD - 1.3, sd * 0.86, -2.475, -MOD / 2, c, { gain: 1.15 }); // seen through the glossy floor
      s.box(0.012, 0.012, MOD, sd * 1.36, 0.006, -MOD / 2, '#00c878', { gain: 0.8 });
    }
    return s.done();
  }
  function drawAds(g) {
    const A = [['오늘도 수고했어요', 'You did well today', '#f0b83f', '#221a08'], ['달빛침대', 'Sleep at home tonight', '#27365f', '#e7ecff'], ['미소치과', 'Your smile, brighter', '#e9efe9', '#0c6b4c'], ['홍대 겨울 페스타', 'This Friday, Hongdae', '#d3472a', '#fff1df'],
      ['오늘도 타셨네요', 'You are riding again', '#f0b83f', '#221a08'], ['집은 없어요', 'There is no home', '#27365f', '#e7ecff'], ['더 크게 웃으세요', 'Smile wider', '#e9efe9', '#0c6b4c'], ['내리지 마세요', 'Do not get off', '#d3472a', '#fff1df']];
    A.forEach(([k, e, b, f], i) => {
      const x = (i % 2) * 512, y = (i / 2 | 0) * 128; g.fillStyle = b; g.fillRect(x, y, 512, 128); g.fillStyle = f; g.textBaseline = 'middle';
      g.font = `800 52px ${KF}`; g.fillText(k, x + 28, y + 50); g.font = `500 23px ${KF}`; g.fillText(e, x + 30, y + 98);
      g.globalAlpha = 0.9;
      if (i % 4 === 2) { g.strokeStyle = f; g.lineWidth = 9; g.beginPath(); g.arc(x + 432, y + (i > 3 ? 34 : 44), i > 3 ? 58 : 34, 0.35, Math.PI - 0.35); g.stroke(); }
      else { g.beginPath(); g.arc(x + 440, y + 64, 34, 0, 7); g.fill(); if (i % 4 === 1) { g.fillStyle = b; g.beginPath(); g.arc(x + 454, y + 54, 30, 0, 7); g.fill(); } if (i > 3 && i % 4 !== 1) { g.fillStyle = b; g.beginPath(); g.arc(x + 440, y + 64, 9, 0, 7); g.fill(); } }
      g.globalAlpha = 1;
    });
  }
  function adPanels(v) {
    const s = new Bake();
    [-1, 1].forEach((sd, j) => [-3.6, -5.8].forEach((z, i) => { const n = (v + i + j * 2 + (v > 1 ? 1 : 0)) % 4; s.add(new T.PlaneGeometry(1.24, 0.31), sd * (X - 0.045), 2.115, z, '#fff', { ry: -sd * Math.PI / 2, uv: [(n % 2) * 0.5, 0.75 - (n / 2 | 0) * 0.25, 0.5, 0.25] }); }));
    return s.done();
  }
  function drawSkyline(g, W, H) {
    const hz = H * 0.5, sky = g.createLinearGradient(0, 0, 0, hz);
    sky.addColorStop(0, '#050a18'); sky.addColorStop(0.6, '#122042'); sky.addColorStop(0.9, '#46406a'); sky.addColorStop(1, '#a0626b'); g.fillStyle = sky; g.fillRect(0, 0, W, hz);
    let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(230,235,255,${r() * 0.6})`; g.fillRect(r() * W, r() * hz * 0.6, 1.6, 1.6); }
    g.fillStyle = '#fdf3d8'; g.shadowColor = '#ffe9b0'; g.shadowBlur = 50; g.beginPath(); g.arc(W * 0.3, hz * 0.3, 17, 0, 7); g.fill(); g.shadowBlur = 0;
    g.fillStyle = '#1b2140'; g.beginPath(); g.moveTo(0, hz); for (let x = 0; x <= W; x += 16) g.lineTo(x, hz - 34 - 30 * Math.sin(x / W * Math.PI * 4) - 13 * Math.sin(x / W * Math.PI * 14)); g.lineTo(W, hz); g.fill();
    const tx = W * 0.62; g.fillStyle = '#232a4e'; g.fillRect(tx - 2, hz - 150, 4, 90); g.fillRect(tx - 9, hz - 112, 18, 13); g.fillStyle = '#7ff0ff'; g.fillRect(tx - 9, hz - 107, 18, 3); g.fillStyle = '#ff5b4a'; g.fillRect(tx - 1.5, hz - 152, 3, 3);
    for (const [n, c, hmin, hmax] of [[110, '#141a33', 24, 92], [80, '#0a0e1e', 14, 66]]) for (let i = 0; i < n; i++) {
      const w = 12 + r() * 32, h = hmin + r() * r() * hmax * 1.4, x = i / n * W; g.fillStyle = c; g.fillRect(x, hz - h, w, h);
      for (let yy = hz - h + 5; yy < hz - 4; yy += 6) for (let xx = x + 3; xx < x + w - 3; xx += 5) if (r() < 0.36) { g.fillStyle = pick2(r, ['#ffd48a', '#ffe9c4', '#ffb765', '#bfe4ff']); g.globalAlpha = 0.35 + r() * 0.65; g.fillRect(xx, yy, 2.4, 2.8); g.globalAlpha = 1; }
    }
    g.save(); g.translate(0, hz * 2); g.scale(1, -1); g.globalAlpha = 0.62; g.drawImage(g.canvas, 0, 0, W, hz, 0, 0, W, hz); g.restore();
    const wt = g.createLinearGradient(0, hz, 0, H); wt.addColorStop(0, 'rgba(10,16,34,.1)'); wt.addColorStop(1, 'rgba(3,6,14,.95)'); g.fillStyle = wt; g.fillRect(0, hz, W, H - hz);
    for (let i = 0; i < 420; i++) { g.fillStyle = `rgba(4,8,18,${r() * 0.6})`; g.fillRect(r() * W, hz + r() * (H - hz), 40 + r() * 130, 1.6); }
  }
  const pick2 = (r, a) => a[r() * a.length | 0];
  let platName = LINE2[0], platWeird = 0;
  function drawPlatform(g, W, H) {
    g.fillStyle = '#c7cfc8'; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(70,90,82,.35)'; g.lineWidth = 2; for (let x = 0; x < W; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.fillStyle = '#00a84d'; g.fillRect(0, H * 0.33, W, 20);
    /* station nameplate */
    g.fillStyle = '#fbfcf8'; g.beginPath(); g.roundRect ? g.roundRect(W * 0.2, H * 0.2, W * 0.6, H * 0.4, 18) : g.rect(W * 0.2, H * 0.2, W * 0.6, H * 0.4); g.fill();
    g.fillStyle = '#00a84d'; g.fillRect(W * 0.2, H * 0.5, W * 0.6, 18);
    g.fillStyle = '#16211c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${platName[0].length > 5 ? 56 : 82}px ${KF}`; g.fillText(platName[0], W / 2, H * 0.33); g.font = `600 27px ${KF}`; g.fillText(platName[1], W / 2, H * 0.455); g.textAlign = 'left';
    /* people waiting; later, all of them facing you */
    let s = 11 + platName[0].charCodeAt(0); const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 5 + platWeird * 9; i++) { const x = r() * W, h = H * (0.4 + r() * 0.07), y = H; g.fillStyle = 'rgba(9,15,13,.94)'; g.beginPath(); g.ellipse(x, y - h, 23, 29, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, y + 30, 50, h - 8, 0, Math.PI, 0); g.fill(); if (platWeird > 0.4) { g.fillStyle = '#f5fff9'; g.beginPath(); g.arc(x - 8, y - h, 3.4, 0, 7); g.arc(x + 8, y - h, 3.4, 0, 7); g.fill(); } }
  }
  const O = { uBend: U.uBend, uTime: U.uTime, sky: { value: null }, plat: { value: null }, travel: { value: 0 }, sp: { value: 1 }, mode: { value: 0 }, edgeA: { value: 999 }, edgeB: { value: 999 }, red: { value: 0 }, dim: { value: 1 } };
  function buildOutside() {
    O.sky.value = canvasTex(2048, 512, drawSkyline, true); O.plat.value = platTex = canvasTex(1024, 512, drawPlatform, true);
    const m = new T.ShaderMaterial({
      uniforms: O, side: T.DoubleSide,
      vertexShader: `uniform vec2 uBend; varying vec3 w; void main(){ vec4 q = modelMatrix*vec4(position,1.); w = q.xyz; vec4 p = viewMatrix*q; p.xy += uBend*p.z*p.z; gl_Position = projectionMatrix*p; }`,
      fragmentShader: `uniform sampler2D sky, plat; uniform float travel, sp, mode, edgeA, edgeB, uTime, red, dim; varying vec3 w;
        float band(float x, float c, float s){ x = (x-c)/s; return exp(-x*x); }
        void main(){
          float s = w.z - travel; float blur = .12 + sp*1.5;
          /* tunnel: wet concrete, cables, passing lamps */
          float k = fract(s/9.)*9. - 4.5; float lamp = band(k, 0., blur)*band(w.y, 1.72, .07)*(1.6/(.35+blur));
          vec3 tun = vec3(.010,.016,.015)*(1.+.6*band(w.y,1.2,.05)+.5*band(w.y,1.33,.03)) + vec3(1.,.82,.5)*lamp + vec3(.05,.04,.022)*band(k,0.,blur*2.2)*band(w.y,1.6,.6)*2.;
          tun += vec3(.9,.08,.05)*red*band(k,0.,blur)*band(w.y,1.72,.12);
          vec3 d = normalize(w - cameraPosition); float a = atan(d.x, d.z);
          vec2 uv = vec2(a*.42 + travel*.0009, .5 + d.y*.95 + .015);
          vec3 city = texture2D(sky, uv).rgb*2.1;
          float tr = fract(s/6.5)*6.5 - 3.25;
          vec3 riv = city*(1. - .8*band(tr, 0., .16 + sp*.5)*(1./(1.+sp*1.6))) * (1.-.75*step(w.y,1.02));
          riv += vec3(.25,.36,.7)*.04;
          float t2 = fract(s/14.)*14. - 7.;
          city += vec3(1.,.8,.5)*band(t2,0.,blur*.8)*band(w.y,1.9,.05)*(1.4/(.4+blur));
          vec3 c = mode < .5 ? tun : (mode < 1.5 ? city : riv);
          if (w.z > edgeA && w.z < edgeB) c = texture2D(plat, vec2((w.x > 0. ? 1. : -1.)*(w.z - edgeA)/4.96, (w.y - .1)/2.48)).rgb*.95;
          gl_FragColor = vec4(c*dim, 1.);
        }`,
    });
    outside = new T.Group();
    for (const sd of [-1, 1]) { const p = new T.Mesh(new T.PlaneGeometry(110, 3.4, 60, 1), m); p.rotation.y = Math.PI / 2; p.position.set(sd * 3.1, 1.5, -36); p.frustumCulled = false; outside.add(p); }
    const back = new T.Mesh(new T.PlaneGeometry(14, 6), new T.MeshBasicMaterial({ color: 0x020504, side: T.DoubleSide })); back.position.set(0, 1.5, 18); outside.add(back);
    scene.add(outside);
  }
  function drawLed(st, creepy) {
    return (g, W, H) => { g.fillStyle = '#04110b'; g.fillRect(0, 0, W, H); g.fillStyle = creepy ? '#ff5a3c' : '#5dffab'; g.textBaseline = 'middle'; g.font = `700 44px ${KF}`; g.fillText('이번역', 24, H / 2 + 2); g.fillStyle = '#ffd27a'; g.font = `800 ${st[0].length > 5 ? 46 : 58}px ${KF}`; g.fillText(st[0], 190, H / 2 + 2); g.fillStyle = 'rgba(0,0,0,.4)'; for (let y = 0; y < H; y += 4) g.fillRect(0, y, W, 1.4); };
  }
  let ledDraw = drawLed(LINE2[1]);

  function init(sc) {
    scene = sc;
    const vc = patch(new T.MeshLambertMaterial({ vertexColors: true }), 0.35), glow = patch(new T.MeshBasicMaterial({ vertexColors: true }));
    lights.lampMat = glow;
    const floorT = canvasTex(256, 512, (g, W, H) => { g.fillStyle = '#59625d'; g.fillRect(0, 0, W, H); for (let i = 0; i < 5200; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '255,255,250' : '15,25,20'},${Math.random() * .16})`; g.fillRect(Math.random() * W, Math.random() * H, 2, 2); } const e = g.createLinearGradient(0, 0, W, 0); e.addColorStop(0, 'rgba(0,0,0,.72)'); e.addColorStop(.24, 'rgba(0,0,0,.12)'); e.addColorStop(.5, 'rgba(0,0,0,0)'); e.addColorStop(.76, 'rgba(0,0,0,.12)'); e.addColorStop(1, 'rgba(0,0,0,.72)'); g.fillStyle = e; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, 0, W, 3); }, true);
    const floorM = patch(new T.MeshLambertMaterial({ map: floorT, transparent: true, opacity: 0.8, depthWrite: true }));
    const floorG = new T.PlaneGeometry(4.6, MOD, 1, 6); floorG.rotateX(-Math.PI / 2); floorG.translate(0, 0, -MOD / 2);
    ads = canvasTex(1024, 512, drawAds, true); const adM = patch(new T.MeshLambertMaterial({ map: ads, emissive: 0xffffff, emissiveMap: ads, emissiveIntensity: 0.35 }));
    led = canvasTex(512, 80, (g, W, H) => ledDraw(g, W, H)); const ledM = patch(new T.MeshBasicMaterial({ map: led, color: hex('#fff').multiplyScalar(1.5) }));
    const ledB = new Bake(); for (const sd of [-1, 1]) ledB.add(new T.PlaneGeometry(0.98, 0.155), sd * (X - 0.09), 2.1, -1.1, '#fff', { ry: -sd * Math.PI / 2 }); const ledG = ledB.done();
    const glassB = new Bake(); for (const sd of [-1, 1]) { glassB.add(new T.PlaneGeometry(4.6, 0.98), sd * (X - 0.02), 1.46, -4.7, '#fff', { ry: -sd * Math.PI / 2 }); glassB.add(new T.PlaneGeometry(1.9, 0.98), sd * (X - 0.04), 1.46, -1.1, '#fff', { ry: -sd * Math.PI / 2 }); }
    const glassT = canvasTex(128, 64, (g, W, H) => { g.fillStyle = 'rgba(150,200,180,.05)'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(235,255,246,.055)'; for (const [x, w] of [[14, 14], [36, 5], [92, 9]]) { g.beginPath(); g.moveTo(x + 24, 0); g.lineTo(x + 24 + w, 0); g.lineTo(x + w, H); g.lineTo(x, H); g.fill(); } });
    const glassM = patch(new T.MeshBasicMaterial({ map: glassT, transparent: true, depthWrite: false })), glassG = glassB.done();
    const shG = shell(0), lpG = lamps();
    for (let i = 0; i < 12; i++) {
      const g = new T.Group(), f = new T.Mesh(floorG, floorM); f.renderOrder = 1;
      const gl = new T.Mesh(glassG, glassM); gl.renderOrder = 4;
      g.add(new T.Mesh(shG, vc), new T.Mesh(lpG, glow), f, new T.Mesh(adPanels(i % 4), adM), new T.Mesh(ledG, ledM), gl);
      for (const m of g.children) m.frustumCulled = false;
      scene.add(g); mods.push({ g, i: null, folk: [] });
    }
    straps = new Pool(scene, (() => { const b = new Bake(); b.box(0.022, 0.19, 0.008, 0, -0.095, 0, '#cfd6cf'); b.add(new T.TorusGeometry(0.055, 0.011, 6, 14), 0, -0.24, 0, '#f2f4ea', { ry: Math.PI / 2 }); return b.done(); })(), vc, 260);

    /* light rig */
    lights.hemi = new T.HemisphereLight(0xe6fff2, 0x24322c, 2.0); lights.key = new T.DirectionalLight(0xf3fff6, 1.55); lights.key.position.set(0.25, 1, 0.5);
    lights.seat = new T.PointLight(0xffb45a, 0, 9, 1.6); lights.hero = new T.PointLight(0xfff0d8, 2.2, 6, 1.8);
    scene.add(lights.hemi, lights.key, lights.key.target, lights.seat, lights.hero);

    /* the golden seat */
    seatFx = new T.Group();
    const gm = patch(new T.MeshBasicMaterial({ vertexColors: true, fog: false })); const sb = new Bake(); sb.add(rbox(0.52, 0.12, 0.6, 0.05), 0.01, 0.46, 0, '#ffb23e', { gain: 1.7 }); sb.add(rbox(0.1, 0.52, 0.6, 0.045), 0.235, 0.75, 0, '#ff9c2a', { rz: 0.1, gain: 1.35 });
    seatGlow = new T.Mesh(sb.done(), gm);
    const beamT = canvasTex(64, 128, (g, W, H) => { for (let y = 0; y < H; y++) { const a = Math.pow(1 - y / H, 0.9) * 0.55 + 0.06, r = g.createLinearGradient(0, 0, W, 0); r.addColorStop(0, 'rgba(255,190,90,0)'); r.addColorStop(0.5, `rgba(255,205,120,${a})`); r.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = r; g.fillRect(0, y, W, 1); } });
    const bm = patch(new T.MeshBasicMaterial({ map: beamT, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false, side: T.DoubleSide }));
    for (let i = 0; i < 3; i++) { const p = new T.Mesh(new T.PlaneGeometry(1.7, 2.4), bm); p.position.set(-0.4, 1.28, 0); p.rotation.y = i * Math.PI / 3; p.renderOrder = 6; seatFx.add(p); }
    const pool = new T.Mesh(new T.CircleGeometry(1.7, 28), patch(new T.MeshBasicMaterial({ map: canvasTex(64, 64, g => { const r = g.createRadialGradient(32, 32, 1, 32, 32, 32); r.addColorStop(0, 'rgba(255,190,90,.75)'); r.addColorStop(1, 'rgba(255,170,60,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }), transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false })));
    pool.rotation.x = -Math.PI / 2; pool.position.set(-0.95, 0.02, 0); pool.renderOrder = 6; seatFx.add(pool, seatGlow); seatFx.beam = bm; scene.add(seatFx);

    /* gangway between cars */
    const pb = new Bake(), pc = '#8b9692';
    for (const [w, h, x, y] of [[0.5, 2.6, -2.12, 1.3], [0.5, 2.6, 2.12, 1.3], [4.6, 0.3, 0, 2.46]]) { pb.box(w, h, 0.5, x, y, 0, '#38423f'); pb.box(w + 0.03, h, 0.06, x, y - 0.01, 0.27, pc); pb.box(w + 0.03, h, 0.06, x, y - 0.01, -0.27, pc); }
    pb.box(4.4, 0.012, 0.5, 0, 0.008, 0, '#5d6a65'); for (const s of [-1, 1]) pb.box(0.035, 2.3, 0.02, s * 1.84, 1.15, 0.31, '#00b86f', { gain: 1.1 }); pb.box(3.7, 0.02, 0.02, 0, 2.3, 0.31, '#00b86f', { gain: 1.1 });
    portal = [0, 1].map(() => { const m = new T.Mesh(pb.done(), vc); m.frustumCulled = false; scene.add(m); return m; });
    buildOutside();
    document.fonts && Promise.all(['500', '700', '800'].map(w => document.fonts.load(`${w} 40px "Gothic A1"`, '이번역홍대입구강남'))).then(() => { ads.redraw(); led.redraw(); platTex.redraw(); }).catch(() => {});
  }
  function reset() { for (const m of mods) m.i = null; }

  const sm = new M4(), se = new T.Euler(), sq = new T.Quaternion(), sv = new V3(), one = new V3(1, 1, 1);
  /* recycle carriages around z; fill(mod) seats passengers */
  function follow(z, t, sway, fill) {
    const first = Math.floor(-z / MOD) - 1; let near = 0;
    for (let i = first; i < first + mods.length; i++) {
      const m = mods[((i % mods.length) + mods.length) % mods.length];
      if (m.i !== i) { m.i = i; m.g.position.z = -i * MOD; fill(m); }
    }
    straps.begin();
    for (let i = first; i < first + 7; i++) for (let k = 0; k < 7; k++) for (const sd of [-1, 1]) {
      const zz = -i * MOD + SEAT0 - k * SEATP; if (zz > z + 5) continue;
      sq.setFromEuler(se.set(Math.sin(t * 2.1 + k * 0.7 + i) * 0.07, 0, sway * 1.6 + Math.sin(t * 2.7 + k + i * 2) * 0.09));
      straps.push(sm.compose(sv.set(sd * 1.42, 2.11, zz), sq, one));
    }
    straps.end();
    outside.position.z = z;
  }
  return {
    init, reset, follow, lights, mods, O,
    setLight(l, view, river = 0) {
      lights.key.color.setRGB(lerp(0.95, 0.45, river), lerp(1, 0.62, river), lerp(0.97, 1.25, river)); lights.key.position.set(lerp(0.25, 1.1, river), 1, 0.5);
      lights.hemi.intensity = 0.12 + 1.2 * l; lights.key.intensity = 1.75 * l; lights.lampMat.color.setScalar(0.03 + 0.97 * l); U.uLight.value = 0.12 + 0.88 * l; U.uRim.value.setRGB(...(view ? [0.42, 0.5, 0.85] : [0.45, 0.78, 0.62])).multiplyScalar(0.25 + 0.75 * l);
    },
    seat(x, z, on, t) { seatFx.position.set(Math.sign(x) * (X - 0.32), 0, z); seatFx.scale.x = Math.sign(x); seatFx.visible = on > 0.01; seatFx.beam.color.setScalar(on * (0.8 + 0.1 * Math.sin(t * 2.3))); seatGlow.material.color.setScalar(0.3 + 0.7 * on); lights.seat.position.set(Math.sign(x) * 1.5, 1.5, z); lights.seat.intensity = 11 * on; },
    portals(a, b) { portal[0].position.z = a; portal[1].position.z = b; },
    sign(st, creepy) { ledDraw = drawLed(st, creepy); led.redraw(); },
    platform(st, w) { platName = st; platWeird = w; platTex.redraw(); },
    adsWrong(w) { ads.offset.y = w ? -0.5 : 0; },
  };
})();
