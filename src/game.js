/* game: dodge → chain → sit → the train gets worse → again */
{
const $ = id => document.getElementById(id);
const LANE = [-1, 0, 1], TEST = location.hash === '#test';
const ODD = [
  ['starer', 'The Starer'], ['smiler', 'The Smiler'], ['long', 'The Neck'], ['backwards', 'Backwards'], ['veil', 'All Hair'], ['hanger', 'The Hanger'],
  ['blank', 'Nobody'], ['arms', 'Long Arms'], ['giant', 'The Tall One'], ['eyes', 'The Witness'], ['static', 'No Signal'], ['auntie', 'Auntie'],
];
const FROM = { starer: 1, smiler: 1, long: 2, backwards: 2, veil: 3, hanger: 3, blank: 4, eyes: 6, static: 7 };
const WHISPER = [
  'Long day. You close your eyes for a second.', 'Nobody looked up from their phone.', 'Nobody got off.', 'The man beside you isn’t breathing very often.',
  'They are all going the same way as you.', 'You have seen that coat before.', 'Someone saved this seat for you.', 'The city is out there. It looks painted.',
  'They practise smiling when the lights go out.', 'Your reflection got off here.', 'Transfer is not available.', 'The seat is still warm.',
  'They remember your face. They are trying it on.', 'Don’t look at the river.', 'Next stop is yours. It has always been next.', 'The doors open. It is Gangnam again.',
];

let save = { best: 0, far: 0, met: [], runs: 0, mute: false };
try { save = { ...save, ...JSON.parse(localStorage.getItem('to-hongdae-ipgu') || '{}') }; } catch (e) {}
const store = () => { try { localStorage.setItem('to-hongdae-ipgu', JSON.stringify(save)); } catch (e) {} };
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };

const { scene, cam } = Film.init($('view'));
buildPools(scene); Train.init(scene);
const F = Film.fx;

/* ---------- tokens and sparks ---------- */
const coinGeo = (() => { const b = new Bake(); b.add(lathe([[0.075, -0.022], [0.17, -0.03], [0.2, -0.015], [0.2, 0.015], [0.17, 0.03], [0.075, 0.022], [0.075, -0.022]], 22), 0, 0, 0, '#ffc04d', { rx: Math.PI / 2, gain: 1.5 }); b.add(new T.TorusGeometry(0.185, 0.022, 6, 24), 0, 0, 0, '#ffe7a6', { gain: 2.1 }); return b.done(); })();
Pools.coin = new Pool(scene, coinGeo, patch(new T.MeshBasicMaterial({ vertexColors: true })), 150);
const NP = 420, Sparks = (() => {
  const g = new T.BufferGeometry(), pos = new Float32Array(NP * 3), col = new Float32Array(NP * 3), sz = new Float32Array(NP), vel = new Float32Array(NP * 3), life = new Float32Array(NP), max = new Float32Array(NP), base = new Float32Array(NP * 4); let head = 0;
  g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setAttribute('size', new T.BufferAttribute(sz, 1));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { h: { value: 800 }, uBend: U.uBend }, vertexShader: 'attribute float size; attribute vec3 color; uniform float h; uniform vec2 uBend; varying vec3 c; void main(){ c = color; vec4 p = modelViewMatrix*vec4(position,1.); p.xy += uBend*p.z*p.z; gl_Position = projectionMatrix*p; gl_PointSize = size*h/max(.4,-p.z); }', fragmentShader: 'varying vec3 c; void main(){ float d = length(gl_PointCoord-.5); gl_FragColor = vec4(c*smoothstep(.5,.0,d), 1.); }' });
  const pts = new T.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 8; scene.add(pts);
  function emit(x, y, z, vx, vy, vz, r, gg, b, s, l) { const i = head; head = (head + 1) % NP; pos.set([x, y, z], i * 3); vel.set([vx, vy, vz], i * 3); base.set([r, gg, b, s], i * 4); life[i] = max[i] = l; }
  return {
    emit,
    burst(x, y, z, n, c, v = 2.4, s = 0.09, l = 0.55) { for (let i = 0; i < n; i++) { const a = rnd(6.28), u = rnd(-1, 1), q = Math.sqrt(1 - u * u) * v * rnd(0.4, 1); emit(x, y, z, Math.cos(a) * q, u * v * rnd(0.4, 1) + 0.6, Math.sin(a) * q - S.v * 0.55, c[0], c[1], c[2], s * rnd(0.5, 1.3), l * rnd(0.6, 1.2)); } },
    update(dt) {
      for (let i = 0; i < NP; i++) { if (life[i] <= 0) { sz[i] = 0; continue; } life[i] -= dt; const k = Math.max(0, life[i] / max[i]), j = i * 3; pos[j] += vel[j] * dt; pos[j + 1] += vel[j + 1] * dt; pos[j + 2] += vel[j + 2] * dt; vel[j + 1] -= 2.2 * dt; sz[i] = base[i * 4 + 3] * (0.4 + 0.6 * k); for (let q = 0; q < 3; q++) col[j + q] = base[i * 4 + q] * k; }
      for (const k of ['position', 'color', 'size']) g.attributes[k].needsUpdate = true; m.uniforms.h.value = innerHeight * Math.min(devicePixelRatio || 1, 2) * 0.8;
    },
    dust(z) { emit(rnd(-1.6, 1.6), rnd(0.3, 2.2), z - rnd(1, 14), rnd(-0.1, 0.1), rnd(0.1, 0.4) + 0.3, rnd(-0.1, 0.1), 0.35, 0.4, 0.33, 0.022, 3); },
  };
})();

/* ---------- state ---------- */
const S = { state: 'title', v: 0 };
const spare = []; const person = o => (spare.pop() || new Person()).dress(o);
const free = p => { if (p) spare.push(p); };
const hero = new Person();
let legs = [], ents = [], toks = [], crowd = [], hot = null, time = 0;
const weirdOf = l => clamp(l / 11) ;
const speedOf = l => l < 17 ? 7.2 + l * 0.43 : Math.min(17.5, 14.5 + (l - 17) * 0.15);

function leg(l) {
  while (legs.length <= l) {
    const i = legs.length, p = legs[i - 1], len = i === 0 ? 86 : speedOf(i) * (i < 3 ? 11 : 13.5), E = p ? p.E + Math.max(8, Math.round(len / MOD)) : 11;
    const side = i === 0 ? 1 : Math.random() < 0.5 ? -1 : 1;
    legs.push({ E, side, z: -E * MOD + SEAT0 - GOLD * SEATP, start: p ? p.z : SEAT0 - GOLD * SEATP, rival: i >= 2 && Math.random() < 0.45, taken: false, dark: i >= 1 ? [rnd(0.3, 0.45)].concat(i > 4 ? [rnd(0.62, 0.72)] : []) : [0.66] });
  }
  return legs[l];
}

function fill(m) {
  m.folk.forEach(free); m.folk = [];
  const w = weirdOf(S.leg || 0), sit = [-1, 1];
  for (const sd of sit) {
    const goldLeg = legs.find(L => L.E === m.i && L.side === sd), first = m.i === 0 && sd === -1;
    for (let k = 0; k < SEATS; k++) {
      if ((goldLeg || first) && k === GOLD) continue;
      const by = (goldLeg || first) && (k === GOLD - 1 || k === GOLD + 1);
      if (!by && Math.random() > (k === 0 ? 0.04 + w * 0.16 : 0.5)) continue;
      const p = person({ phone: Math.random() < 0.6, long: false });
      if (first && by) { p.dress(k < GOLD ? { cell: CELL.sleep, cloth: CLOTH[0], hair: 'cap', phone: false, long: false, puffer: true, scale: 1.05 } : { cell: CELL.phone, cloth: CLOTH[5], hair: 'long', phone: true, long: false, puffer: false, scale: 1 }); }
      p.root.position.set(sd * 2.0, 0, -m.i * MOD + SEAT0 - k * SEATP); p.root.rotation.y = -sd * Math.PI / 2; p.sitPose(0); p.noShadow = true; p.lookLimit = 0.2;
      if (first && k < GOLD && by) p.head.rotation.set(0.35, 0.1, 0.22);
      p.odd = !first && Math.random() < w * 0.8 ? pick(kinds(S.leg || 0, true)) : null; p.by = by; m.folk.push(p);
    }
  }
}
function kinds(l, seated) { const a = Object.keys(FROM).filter(k => FROM[k] <= Math.max(1, l) && !(k === 'hanger') && !(seated && k === 'backwards')); return a.length ? a : ['starer']; }

/* ---------- rows ---------- */
const COLORB = ['#f2c230', '#1f8f8a', '#d84b3a', '#e9e2d0', '#3c5fa8'].map(hex), CARD = hex('#b88a56');
function blocker(x, z, l, o = {}) {
  const walk = !o.stay && Math.random() < 0.25 + l * 0.02, odd = o.odd !== undefined ? o.odd : Math.random() < (l === 0 ? 0 : 0.3 + weirdOf(l) * 0.65) ? pick(kinds(l)) : null;
  const p = person({ phone: Math.random() < 0.5, bag: Math.random() < 0.35, pose: Math.random() < 0.4 ? 'strap' : 'stand', ...o.outfit });
  p.root.position.set(x, 0, z); const back = odd === 'backwards' || (!walk && Math.random() < 0.45); p.root.rotation.y = back ? Math.PI + rnd(-0.25, 0.25) : rnd(-0.35, 0.35);
  const e = { k: 'block', x, z, vz: walk ? rnd(1, 1.9) : 0, who: [p], odd, walk, trig: rnd(17, 25), hw: 0.62, hd: 0.36 }; ents.push(e); return e;
}
function bag(x, z) { ents.push({ k: 'low', x, z, vz: 0, who: [], bag: Math.random() < 0.6 ? 0 : 1, col: pick(COLORB), rot: rnd(-0.3, 0.3), hw: 0.62, hd: 0.3 }); }
function hanger(x, z) { const p = person({ hair: 'long', phone: false, long: false }); p.root.rotation.order = 'YXZ'; p.root.position.set(x, 3.02, z); p.root.rotation.set(0, Math.PI, Math.PI); p.noShadow = true; p.hang = true; ents.push({ k: 'high', x, z, vz: 0, who: [p], odd: 'hanger', trig: 30, hw: 0.62, hd: 0.34 }); }
function holders(z, wide, odd) {
  const X = wide ? 1.42 : 1, w = [-1, 1].map(s => { const p = person({ phone: false, scale: 1, cloth: s < 0 ? hex('#c9beaa') : hex('#6d2d38'), hair: s < 0 ? 'long' : 'cap', long: s < 0 }); p.root.position.set(s * X, 0, z); p.root.rotation.y = 0; p.holds = s; p.setArm(s < 0 ? 1 : 0, (X - 0.235) / 0.56 * 1.02); return p; });
  const e = { k: 'high', x: 0, z, vz: 0, who: w, odd: odd ? 'arms' : null, trig: 24, hw: wide ? 9 : 0.5, hd: 0.26, group: true }; ents.push(e);
  if (!wide) for (const s of [-1, 1]) ents.push({ k: 'block', x: s, z, vz: 0, who: [], ghost: true, hw: 0.45, hd: 0.3 });
}
function reach(z) { const s = pick([-1, 1]), p = person({ phone: false, scale: 1, hair: 'long' }); p.root.position.set(s * 1.72, 0, z); p.root.rotation.y = 0; p.crawl = s; p.noShadow = true; p.setArm(s > 0 ? 0 : 1, 5.6); ents.push({ k: 'low', x: 0, z, vz: 0, who: [p], odd: 'arms', trig: 40, hw: 9, hd: 0.26 }); }
function giant(z) { const p = person({ phone: false, long: false, scale: 1, puffer: false, cloth: CLOTH[0], legs: LEGC[0], hair: 'cap', bag: false }); p.root.position.set(0, 0, z); p.root.rotation.y = 0; p.giant = true; p.noShadow = true; p.turn('giant'); p.m = 1; ents.push({ k: 'none', x: 0, z, vz: 0, who: [p], odd: 'giant', trig: 99, hw: 9, hd: 0.4 }); for (const s of [-1, 1]) ents.push({ k: 'block', x: s, z, vz: 0, who: [], ghost: true, hw: 0.56, hd: 0.3 }); }
const coin = (lane, z, y = 0.95) => toks.push({ x: lane, y, z, t: rnd(6) });
const trail = (lane, z, n = 5, arc = 0, y = 0.95) => { for (let i = 0; i < n; i++) coin(lane, z + (n - 1) * 0.65 - i * 1.3, y + arc * Math.sin(Math.PI * i / (n - 1))); };

function row(z, l) {
  const d = clamp(l / 9), opts = [['one', 3 - d * 2], ['two', 1.4 + d * 3.2], ['bags', 0.9], ['mix', 0.8 + d * 1.8], ['hold', l >= 1 ? 0.8 : 0], ['hang', l >= 3 ? 0.6 + d * 0.6 : 0], ['wide', l >= 4 ? 0.8 : 0], ['reach', l >= 4 ? 0.8 : 0], ['giant', l >= 5 ? 0.9 : 0], ['drift', l >= 2 ? 0.8 : 0]];
  let q = rnd(opts.reduce((s, o) => s + o[1], 0)), ty = 'one'; for (const [k, w] of opts) if ((q -= w) < 0) { ty = k; break; }
  if (ty === S.lastRow && ty !== 'two') ty = 'two'; S.lastRow = ty;
  const old = S.safe; let safe = old;
  const near = LANE.filter(x => Math.abs(x - old) === 1), others = s => LANE.filter(x => x !== s);
  if (ty === 'one') { safe = pick(near); blocker(old, z, l); trail(safe, z, 5); }
  if (ty === 'two') { safe = pick(near); for (const x of others(safe)) blocker(x, z + rnd(-0.4, 0.4), l, { stay: true }); trail(safe, z, 5); }
  if (ty === 'drift') { safe = old; const x = pick(near), e = blocker(x, z, l, { stay: true }); if (Math.abs(x) === 1 || old !== 0) e.drift = old; safe = x; e.who[0].seedLean = 1; trail(safe, z - 2, 4); }
  if (ty === 'bags') { for (const x of LANE) if (x === old || Math.random() < 0.75) bag(x, z); trail(old, z, 5, 0.75); }
  if (ty === 'mix') { for (const x of others(old)) blocker(x, z, l, { stay: true }); bag(old, z); trail(old, z, 5, 0.75); }
  if (ty === 'hold') { holders(z, false, Math.random() < weirdOf(l) * 1.4); safe = 0; trail(0, z, 5, 0, 0.5); }
  if (ty === 'wide') { holders(z, true, true); trail(old, z, 5, 0, 0.5); }
  if (ty === 'hang') { safe = pick(near); hanger(old, z); const x = others(old).find(x => x !== safe); if (Math.random() < d) blocker(x, z, l, { stay: true }); trail(Math.random() < 0.5 ? old : safe, z, 5, 0, 0.5); }
  if (ty === 'reach') { reach(z); trail(old, z, 5, 0.75); }
  if (ty === 'giant') { giant(z); safe = 0; trail(0, z, 6); }
  S.safe = safe;
}
/* first ride teaches the three moves, one at a time */
function tutorial() {
  const z = legs[0].start; S.safe = 0;
  const a = blocker(0, z - 22, 0, { stay: true, odd: null }); a.hint = 'side'; trail(-1, z - 22, 5); trail(1, z - 22, 5);
  for (const x of LANE) bag(x, z - 37); ents[ents.length - 1].hint = 'up'; for (const x of LANE) trail(x, z - 37, 5, 0.75);
  holders(z - 52, true, false); ents[ents.length - 1].hint = 'down'; trail(0, z - 52, 5, 0, 0.5);
  blocker(0, z - 64, 0, { stay: true, odd: 'starer', outfit: { phone: true } }).trig = 13; trail(1, z - 65, 7);
  S.rowZ = legs[0].z - 22;
}
function spawn() {
  while (S.rowZ > S.z - 62) {
    let l = S.leg; while (S.rowZ < leg(l).z) l++;
    const L = leg(l), gap = L.rival ? 32 : 15;
    if (S.rowZ < L.z + gap) { /* clear run to the seat, tokens curve toward it */
      if (!L.lead) { L.lead = true; for (let i = 0; i < 6; i++) coin(L.side, L.z + 9 - i * 1.35); S.safe = L.side; }
      S.rowZ = L.z - Math.max(17, speedOf(l + 1) * 1.7); continue;
    }
    row(S.rowZ, l); S.rowZ -= speedOf(l) * lerp(1.42, 0.92, clamp(l / 12)) * lerp(1, 0.84, clamp((l - 12) / 16)) * rnd(0.95, 1.15);
  }
}

/* ---------- flow ---------- */
function boardScene() {
  ents.forEach(e => e.who.forEach(free)); ents = []; toks = []; crowd.forEach(free); crowd = []; legs = []; leg(2);
  Object.assign(S, { leg: 0, stops: 0, z: leg(0).start, x: -2, y: 0, lane: 0, v: 0, score: 0, shown: 0, combo: 0, mult: 1, meter: 0, exp: 0, seats: 0, streak: 0, noticed: 0, hop: 0, duck: 0, duckK: 0, ph: 0, slow: 0, dark: 0, light: 1, lightT: 1, safe: 0, rowZ: 0, kick: 0, dist: 0, train: 1, travel: 0, closes: 0, chain: 0, chainT: 0, newMet: 0, heart: 0, side: -1, sitT: 0, tilt: 0, view: 0, run: 0, over: false, side2: -1, lastRow: '' });
  hero.dress(heroOutfit()); hero.root.position.set(-2, 0, S.z); hero.root.rotation.y = Math.PI / 2;
  Train.reset(); Train.adsWrong(false); Train.sign(LINE2[1]); Train.platform(LINE2[1], 0); Train.O.edgeA.value = Train.O.edgeB.value = 999; Train.O.mode.value = 0;
  Object.assign(F, { vig: 1, aberr: 0, blur: 0, sat: 1, cold: 0, flash: 0, fade: 0 });
  $('card').hidden = $('cLine').hidden = true; $('say').className = ''; $('hint').className = ''; S.hint = null; S.hintDone = null; S.killer = null; S.river = 0; S.want = null; $('pops').textContent = '';
  hud(true);
}
function title() { boardScene(); S.state = 'title'; $('title').hidden = false; $('hud').classList.add('off'); snapCam(); }
function ride() {
  Snd.init(); Snd.sleep(false); Snd.hush();
  const from = S.state; if (from !== 'title') { boardScene(); snapCam(); F.fade = 1; }
  for (const k of ['title', 'over', 'paused']) $(k).hidden = true;
  $('hud').classList.remove('off');
  if (save.runs < 2) tutorial(); else { S.rowZ = S.z - 21; }
  save.runs++; store();
  S.sitDone = false; S.state = 'stand'; S.sitT = 0; S.side = -1; S.lane = -1; Snd.play(true); Snd.doors(); Snd.depart();
  Snd.say('이번 열차는 홍대입구행 막차입니다', 0);
  say('Last train. One empty seat.');
}
function sit(L) {
  S.state = 'sit'; S.sitT = 0; S.side = L.side; S.v = 0; S.noticed = 0; S.duck = S.hop = 0; S.y = 0; S.exp && endExpress(); S.lane = L.side; S.fromX = S.x; S.fromZ = S.z; S.toZ = L.z;
  S.seats++; S.streak++; const st = S.stops + 1, big = st % LEGS === 0, w = weirdOf(S.leg);
  const pts = 500 * S.mult + (S.streak - 1) * 250 + (big ? 10000 : 0); S.score += pts; S.meter = Math.min(1, S.meter + 0.1);
  Snd.seat(w, big); buzz([20, 40, 60]); S.kick = 0.4; F.flash = 0.35;
  Sparks.burst(L.side * 1.7, 0.9, L.z, 60, [1.6, 0.95, 0.35], 2.6, 0.1, 1.1);
  const n = LINE2[(st - 1) % LEGS + 1], c = $('card');
  $('cKo').textContent = n[0]; $('cEn').textContent = n[1]; $('cPts').textContent = '+' + pts.toLocaleString('en'); $('cWhy').textContent = big ? 'You arrived' : S.streak > 1 ? `Seat ×${S.mult}, ${S.streak} in a row` : `Seat ×${S.mult}`;
  $('cLine').textContent = WHISPER[(st - 1) % WHISPER.length]; c.hidden = $('cLine').hidden = false; $('say').className = '';
  $('hud').classList.add('off'); setTimeout(() => Snd.say(big ? '이번 역은 홍대입구, 홍대입구역입니다' : `이번 역은 ${n[0]}, ${n[0]}역입니다`, w), 500);
  /* whoever is next to you */
  for (const m of Train.mods) for (const p of m.folk) if (p.by && Math.abs(p.root.position.z - L.z) < 0.8 && Math.sign(p.root.position.x) === L.side) { p.lean = Math.sign(L.z - p.root.position.z) * L.side; p.odd = S.leg >= 1 ? pick(kinds(S.leg, true)) : 'starer'; p.sitTurn = rnd(0.9, 1.5) - Math.min(0.4, S.leg * 0.05); }
  S.big = big; next();
}
function next() {
  const st = ++S.stops; S.leg++; leg(S.leg + 2);
  if (st % LEGS === 0) { S.loop = st / LEGS; }
  $('stop').textContent = LINE2[(st) % LEGS + 1 > LEGS ? 1 : (st % LEGS) + 1][0];
  hud(true);
}
function standUp() { if (S.state !== 'sit') return; S.state = 'stand'; S.sitT = 0; $('card').hidden = $('cLine').hidden = true; $('hud').classList.remove('off'); Snd.doors(); Snd.depart(); if (S.big) say('The doors did not open. Line 2 is a loop.'); Train.sign(LINE2[S.stops % LEGS + 1], S.leg > 4); }
function missSeat(L) {
  L.taken = true; S.streak = 0; next(); Snd.taken(); say(L.stolen ? 'Auntie got the seat.' : 'Missed the seat. Next car.'); Train.sign(LINE2[S.stops % LEGS + 1], S.leg > 4);
}
function hit(e) {
  if (S.exp > 0) { launch(e); return; }
  if (S.safeT > 0) return;
  if (S.noticed > 0) return die(e);
  S.noticed = 10; S.safeT = 1.3; S.combo = 0; S.chain = 0; setMult(); S.kick = 1; S.v *= 0.45; S.slow = 0.25; F.aberr = 1; Snd.hit(); buzz([80, 40, 120]);
  Sparks.burst(S.x, 1, S.z - 0.4, 22, [0.8, 0.9, 1], 3, 0.07); e.done = true; launch(e, true); say('They noticed you.', 1); S.heart = 0;
}
function launch(e, soft) {
  const n = (S.pops = (S.pops || 0) + 1); let any = false;
  const all = ents.filter(q => Math.abs(q.z - e.z) < 0.7 && !q.gone && (q === e || q.group || q.ghost || q.k === 'none' ? Math.abs(q.x - e.x) < 1.5 : false));
  for (const q of all) { q.gone = 0.001; q.done = true; q.fv = [Math.sign((q.x - S.x) || rnd(-1, 1)) * rnd(1.4, 3), soft ? 1.4 : rnd(3, 5), -S.v * (soft ? 0.5 : 1.35), rnd(-7, 7), rnd(-7, 7)]; any = true; }
  if (!soft && any) { Snd.pop(n); buzz(18); score(75 * S.mult, true); S.kick = 0.35; Sparks.burst(e.x > 5 ? S.x : clamp(e.x, -1, 1), 1, e.z, 26, [1.4, 1, 0.4], 4, 0.1); }
}
function die(e) {
  $('say').className = '';   S.state = 'dead'; S.deadT = 0; S.v = 0; S.y = 0; Snd.play(false); Snd.caught(); Snd.hush(); buzz([200, 80, 300]); S.kick = 1.2; F.aberr = 1.4; $('hud').classList.add('off');
  ents.forEach(q => { if (q.z > S.z - 8) q.who.forEach(p => p.hidden = true), q.hide = true; });
  const ks = ['smiler', 'starer', 'long', 'blank', 'eyes', 'veil', 'static', 'smiler', 'starer'];
  const sp = [[0.42, 0.55], [-0.44, 0.6], [-0.02, 1.15], [0.86, 1.15], [-0.88, 1.2], [0.45, 1.8], [-0.5, 1.85], [1.2, 2.3], [-1.2, 2.3]];
  crowd = ks.map((k, i) => { const p = person({ phone: false, bag: false, long: i % 2 > 0, cloth: CLOTH[i % 3] }); p.root.position.set(clamp(S.x + sp[i][0], -1.6, 1.6), 0, S.z + sp[i][1]); p.root.rotation.y = Math.PI; p.turn(k); p.m = 1; p.hidden = true; p.show = 0.45 + i * 0.13; return p; });
  if (e) S.killer = e.odd;
}
function results() {
  if (S.over) return; S.over = true;
  const st = S.stops, n = LINE2[st === 0 ? 0 : (st - 1) % LEGS + 1], left = LEGS - (st % LEGS), sc = Math.floor(S.score), best = sc > save.best;
  $('oKo').textContent = n[0]; $('oEn').textContent = n[1]; $('oLeft').textContent = st >= LEGS && st % LEGS === 0 ? 'You reached Hongdae. The train did not stop.' : `${left} ${left === 1 ? 'stop' : 'stops'} from Hongdae` + (st > LEGS ? `, loop ${(st / LEGS | 0) + 1}` : '');
  $('oScore').textContent = sc.toLocaleString('en'); $('oBest').textContent = best ? 'New best' : 'Best ' + save.best.toLocaleString('en'); $('oBest').classList.toggle('new', best);
  $('oSeats').textContent = S.seats; $('oClose').textContent = S.closes; $('oDist').textContent = Math.round(S.dist) + ' m';
  if (best) { save.best = sc; setTimeout(() => Snd.best(), 350); } save.far = Math.max(save.far, st); store();
  $('oMet').textContent = `Passengers met, ${save.met.length} of ${ODD.length}`; drawMet(); $('over').hidden = false; $('again').focus({ preventScroll: true });
}

/* ---------- reward plumbing ---------- */
let lastPop = 0; const STEPS = [10, 26, 48, 76, 110, 150, 200, 260];
function pop(txt, sub, cls = '') { const d = document.createElement('div'); d.className = 'pop ' + cls; d.textContent = txt; if (sub) { const s = document.createElement('span'); s.textContent = sub; d.append(s); } const lane = clamp(S.x, -1, 1); d.style.left = 50 + lane * 13 + '%'; $('pops').append(d); setTimeout(() => d.remove(), 900); while ($('pops').children.length > 4) $('pops').firstChild.remove(); }
let sayT; function say(t, bad) { const e = $('say'); e.textContent = t; e.className = bad ? 'bad on' : 'on'; clearTimeout(sayT); sayT = setTimeout(() => e.className = e.className.replace('on', ''), 2300); }
function score(n, show) { S.score += n; if (show && time - lastPop > 0.09) { lastPop = time; pop('+' + n); } }
function setMult() { const m = 1 + STEPS.filter(n => S.combo >= n).length; if (m > S.mult) { Snd.mult(m); pop('×' + m, null, 'mult'); F.flash = Math.max(F.flash, 0.12); S.kick = Math.max(S.kick, 0.18); bump($('mult')); } S.mult = m; }
const bump = e => { e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); };
function fillMeter(x) { if (S.exp > 0) return; S.meter += x; if (S.meter >= 1) startExpress(); }
function startExpress() { S.meter = 1; S.exp = 5.4; S.noticed = 0; Snd.express(); buzz([30, 30, 30, 30, 90]); pop('급행', 'EXPRESS', 'big'); F.flash = 0.6; S.kick = 0.8; const L = leg(S.leg); for (let z = S.z - 12; z > S.z - 78; z -= 1.7) if (z > L.z + 2 || z < L.z - 4) for (const x of LANE) toks.push({ x, y: 0.95, z, t: z }); }
function endExpress() { S.exp = 0; S.meter = 0; S.safeT = 1.2; Snd.expressEnd(); }
function close(e) { S.closes++; S.combo += 3; const n = 50 * S.mult; S.score += n; S.slow = 0.16; Snd.close(S.mult); buzz(28); pop('CLOSE', '+' + n, 'close'); S.kick = Math.max(S.kick, 0.22); fillMeter(0.075); setMult(); F.aberr = Math.max(F.aberr, 0.35); Sparks.burst(e.hw > 2 ? S.x : e.x, 1.2, S.z, 14, [0.5, 1.4, 0.9], 2.6, 0.07); }
function meet(k) { if (!k || save.met.includes(k)) return; const o = ODD.find(o => o[0] === k); if (!o) return; save.met.push(k); store(); S.newMet++; Snd.met(); say(`New passenger: ${o[1]}  ${save.met.length}/${ODD.length}`); }

/* ---------- controls ---------- */
function act(d) {
  if (S.state !== 'run') return;
  const danger = ents.filter(e => !e.done && e.k !== 'none' && Math.abs(S.x - e.x) < e.hw && S.z > e.z && (S.z - e.z) / Math.max(1, S.v + e.vz) < 0.46);
  if (d === 'left' || d === 'right') { const n = S.lane + (d === 'left' ? -1 : 1); if (n < -1 || n > 1) { S.tilt = d === 'left' ? 0.05 : -0.05; return; } S.lane = n; Snd.lane(); }
  if (d === 'up') { if (S.hop > 0) { S.want = 'up'; return; } S.hop = 0.62; S.duck = 0; Snd.hop(); }
  if (d === 'down') { if (S.hop > 0) S.hop = Math.min(S.hop, 0.1); S.duck = 0.62; Snd.duck(); }
  for (const e of danger) if (e.k === 'block' ? /left|right/.test(d) : e.k === 'low' ? d !== 'down' : d !== 'up') e.close = true;
  if (S.hint && (S.hint === 'side' ? /left|right/.test(d) : S.hint === d)) { S.hintDone = S.hint; }
}
let p0 = null;
const view = $('view');
addEventListener('pointerdown', e => { if (e.target.closest('button')) return; p0 = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false }; });
addEventListener('pointermove', e => {
  if (!p0 || e.pointerId !== p0.id) return; const dx = e.clientX - p0.x, dy = e.clientY - p0.y, th = 22;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < th) return;
  if (p0.last !== undefined && performance.now() - p0.last < 90) return;
  act(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down'); p0.x = e.clientX; p0.y = e.clientY; p0.moved = true; p0.last = performance.now();
});
const tap = () => { if (S.state === 'sit' && S.sitT > 0.9) standUp(); else if (S.state === 'dead' && S.deadT > 1) results(); };
addEventListener('pointerup', e => { if (p0 && !p0.moved && !e.target.closest('button')) tap(); p0 = null; });
addEventListener('pointercancel', () => p0 = null);
/* phones only unlock sound from a finished tap */
for (const ev of ['touchend', 'click']) addEventListener(ev, () => { if (S.state !== 'title') Snd.init(); }, { passive: true });
for (const ev of ['touchmove', 'gesturestart', 'dblclick', 'contextmenu']) document.addEventListener(ev, e => { if (!e.target.closest?.('.sheet')) e.preventDefault(); }, { passive: false });
addEventListener('keydown', e => {
  const k = { ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ArrowUp: 'up', w: 'up', ' ': 'up', ArrowDown: 'down', s: 'down' }[e.key];
  if (S.state === 'title' && (k || e.key === 'Enter')) { e.preventDefault(); if (!e.repeat && !e.target.closest?.('button')) ride(); return; }
  if (k && !e.target.closest?.('button')) { e.preventDefault(); if (!e.repeat) { S.state === 'sit' ? tap() : act(k); } }
  if (e.key === 'r' && !e.repeat && (S.over || S.paused)) { S.paused = false; ride(); }
  if (e.key === 'p' || e.key === 'Escape') pause(!S.paused);
});
function pause(p) { if (p && !['run', 'sit', 'stand'].includes(S.state)) return; S.paused = p; $('paused').hidden = !p; Snd.sleep(p); if (p) $('resume').focus({ preventScroll: true }); }
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(true); Snd.sleep(true); } else if (!S.paused) Snd.sleep(false); });
const on = (id, f) => $(id).addEventListener('click', e => { e.stopPropagation(); Snd.init(); f(); });
on('start', ride); on('again', () => { Snd.ui(); ride(); }); on('pause', () => pause(true)); on('resume', () => pause(false)); on('restart', () => { S.paused = false; ride(); });
const muteUi = () => { $('sound').textContent = Snd.on ? 'Sound on' : 'Sound off'; $('sound').setAttribute('aria-pressed', Snd.on); };
on('sound', () => { save.mute = !Snd.toggle(); store(); muteUi(); });
if (save.mute) Snd.mute(true); muteUi();

/* ---------- hud ---------- */
$('dots').innerHTML = LINE2.map((_, i) => `<i${i === LEGS ? ' class="end"' : ''}></i>`).join('');
function hud(force) {
  if (force) { const k = S.stops % LEGS; [...$('dots').children].forEach((d, i) => d.classList.toggle('done', i <= k)); $('stop').textContent = LINE2[k + 1][0]; $('stopEn').textContent = LINE2[k + 1][1]; }
  const L = leg(S.leg), k = S.stops % LEGS, f = clamp((L.start - S.z) / (L.start - L.z)); $('train').style.left = (k + f) / LEGS * 100 + '%';
  const s = Math.floor(S.shown).toLocaleString('en'); if ($('score').textContent !== s) $('score').textContent = s;
  const m = '×' + S.mult; if ($('mult').firstChild.data !== m) $('mult').firstChild.data = m;
  $('mult').style.setProperty('--m', (S.exp > 0 ? S.exp / 5.4 : S.meter) * 360 + 'deg'); $('mult').classList.toggle('exp', S.exp > 0);
  const d = Math.max(0, S.z - L.z) | 0, near = d < 42 && S.state === 'run'; $('seat').textContent = near ? (L.side < 0 ? '← Seat on the left' : 'Seat on the right →') : `Seat ${d} m`; $('seat').classList.toggle('near', near);
}
function drawMet() {
  const box = $('met'); if (!box.children.length) box.innerHTML = ODD.map(o => `<figure><canvas width="112" height="112"></canvas><figcaption></figcaption></figure>`).join('');
  const atlas = faceMat.uniforms.t.value.image;
  ODD.forEach(([k, n], i) => {
    const f = box.children[i], g = f.firstChild.getContext('2d'), got = save.met.includes(k); g.clearRect(0, 0, 112, 112); g.save(); g.translate(56, 58);
    if (k === 'hanger') g.rotate(Math.PI); if (k === 'long') { g.scale(0.72, 0.72); g.translate(0, -26); g.fillStyle = got ? '#d9d4c8' : '#25332d'; g.fillRect(-9, 20, 18, 84); } if (k === 'giant') g.scale(0.6, 0.6); if (k === 'starer') g.rotate(0.3);
    g.fillStyle = got ? '#0d0a0a' : '#1b2722'; g.beginPath(); g.ellipse(0, -5, 41, 47, 0, 0, 7); g.fill(); if (k === 'veil') g.fillRect(-41, -5, 82, 60);
    if (k !== 'veil') { g.fillStyle = got ? (k === 'auntie' ? '#f0c6a4' : '#d9d4c8') : '#25332d'; g.beginPath(); g.ellipse(0, 4, 34, 41, 0, 0, 7); g.fill(); }
    const c = { arms: CELL.smiler, giant: CELL.long, hanger: CELL.starer, backwards: CELL.hollow, auntie: CELL.auntie2, veil: CELL.none }[k] ?? CELL[k];
    if (got) g.drawImage(atlas, (c % 4) * 256, (c / 4 | 0) * 256, 256, 256, -36, -32, 72, 72); g.restore();
    f.lastChild.textContent = got ? n : 'Not met'; f.className = got ? 'got' : '';
  });
}

/* ---------- people per frame ---------- */
function animate(p, e, dt, t) {
  if (p.hang) { p.leg.forEach(l => { l.u.rotation.x = 0; l.f.rotation.x = 0; }); const s = Math.sin(t * 1.6 + p.seed) * 0.09; p.root.rotation.z = Math.PI + s; p.arm.forEach(a => { a.u.rotation.set(0, 0, a.s * 2.95); a.f.rotation.set(-0.1, 0, 0); }); p.setArms(0.8); p.warp(t, dt); p.head.rotation.set(0.05, 0, s * 2); return; }
  if (p.giant) {
    p.setLeg(2.45); p.hip.position.y = 1.96; p.leg.forEach(l => { l.u.rotation.set(-0.1, 0, l.s * 0.62); l.f.rotation.set(0.12, 0, -l.s * 0.5); });
    p.torso.rotation.set(1.42, 0, 0); p.warp(t, dt); p.setNeck(0.42); p.neck.rotation.set(0.85 + Math.sin(t * 1.3) * 0.08, 0, Math.sin(t * 0.9) * 0.18); p.head.rotation.set(-2.1, 0, Math.sin(t * 1.1) * 0.3);
    p.setArms(1.9); p.arm.forEach(a => { a.u.rotation.set(-1.5, 0, a.s * 1.25); a.f.rotation.set(-0.5, 0, -a.s * 0.25 + Math.sin(t * 2 + a.s) * 0.1); }); return;
  }
  if (p.crawl) { const s = p.crawl; p.hip.position.y = 0.3; p.leg.forEach(l => { l.u.rotation.set(-2.1, 0, l.s * 0.25); l.f.rotation.x = 2.3; }); p.torso.rotation.set(0.35, 0, s * 0.35); const i = s > 0 ? 0 : 1; p.arm[i].u.rotation.set(-0.25, 0, -s * (1.62 - 0.35)); p.arm[i].u.rotation.z = -s * 1.42 - s * 0.35 + s * 0.02; p.arm[i].f.rotation.set(0, 0, s * (0.2 + Math.sin(t * 3 + p.seed) * 0.02)); p.arm[1 - i].u.rotation.set(-0.6, 0, 0); p.warp(t, dt); p.gaze(S.x, 1.5, S.z, 1, dt); return; }
  if (e && e.walk) p.walkPose(t * 5.2 + p.seed, 0.8, 0.02); else p.standPose(t);
  if (p.holds) { const i = p.holds < 0 ? 1 : 0; p.root.rotation.z = 0; p.torso.rotation.set(0, 0, 0); p.arm[i].u.rotation.set(-0.12, 0, -p.holds * (1.5 + Math.sin(t * 1.5) * 0.02)); p.arm[i].f.rotation.set(0, 0, p.holds * 0.02); }
  if (e && e.drift !== undefined) p.torso.rotation.z += (e.x - e.drift) * 0.16;
  const w = p.warp(t, dt); if (p.weird === 'arms' && !p.holds) p.setArms(1);
  p.gaze(S.x, 1.5, S.z, p.weird ? 1 : S.noticed > 0 ? 1 : 0, dt); if (S.noticed > 0) p.lookLimit = Math.max(p.lookLimit, 2);
}
function updateFolk(dt, t) {
  for (const m of Train.mods) {
    const dz = m.g.position.z - S.z; if (dz > 16 || dz < -58) continue;
    for (const p of m.folk) {
      const d = p.root.position.z - S.z, ad = Math.abs(d); if (d > 5) continue;
      const act = ad < 15 || !p.still;
      if (act) {
        if (S.state === 'sit' && p.sitTurn !== undefined && S.sitT > p.sitTurn && !p.weird) { p.turn(p.odd); Snd.morph(); }
        else if (p.odd && !p.weird && !p.by && d < 0 && ad < 11) p.turn(p.odd);
        p.sitPose(t); const w = p.warp(t, dt);
        if (p.sitTurn !== undefined && p.weird) { p.torso.rotation.z = damp(p.torso.rotation.z, p.lean * 0.17, 5, dt); const c = cam.position, camT = S.leg % 3 !== 0; p.gaze(camT ? c.x : S.x, camT ? c.y : 1.2, camT ? c.z : S.z, 1, dt); }
        else if (S.state === 'title') { if (titleLook === p) p.gaze(cam.position.x, cam.position.y, cam.position.z, 1, dt * 0.6); else if (!p.by) p.gaze(0, 0, 0, 0, dt); }
        else { const lk = p.weird || S.noticed > 0 || S.dark > 0 ? 1 : 0; if (lk) p.lookLimit = Math.max(p.lookLimit, 1.4); p.gaze(S.x, 1.5, S.z, lk, dt); }
        p.still = ad >= 15;
      }
      p.push();
    }
  }
}
let titleLook = null, titleT = 3;

const mm = new M4(), mq = new T.Quaternion(), mp = new V3(), ms = new V3(), me = new T.Euler();
const put = (pool, x, y, z, sx, sy, sz, c, ry = 0, rx = 0, rz = 0) => Pools[pool].push(mm.compose(mp.set(x, y, z), mq.setFromEuler(me.set(rx, ry, rz)), ms.set(sx, sy, sz)), c);
const STEEL = hex('#9aa5a1'), TAPE = hex('#e6d3a8'), GREENL = hex('#35ffa6').multiplyScalar(0.8), GOLDL = hex('#ffc861').multiplyScalar(2);

function drawBag(e) {
  const o = e.off || [0, 0, 0, 0, 0], x = e.x + o[0], y = o[1], z = e.z + o[2];
  if (e.bag) { put('box', x, y + 0.2, z, 0.62, 0.4, 0.46, CARD, e.rot + o[3], o[4]); put('box', x + 0.04, y + 0.5, z, 0.46, 0.24, 0.36, CARD, e.rot - 0.3 + o[3], o[4]); put('box', x, y + 0.402, z, 0.1, 0.01, 0.47, TAPE, e.rot + o[3], o[4]); }
  else { put('box', x, y + 0.36, z, 0.5, 0.56, 0.27, e.col, e.rot + o[3], o[4]); for (const s of [-1, 1]) { put('box', x + s * 0.1, y + 0.36, z + 0.002, 0.03, 0.5, 0.285, STEEL, e.rot + o[3], o[4]); put('knob', x + s * 0.18, y + 0.045, z, 0.045, 0.045, 0.045, BLACK); } put('box', x, y + 0.66, z, 0.2, 0.05, 0.035, BLACK, e.rot + o[3], o[4]); }
  mm.makeScale(0.95, 1, 0.75).setPosition(e.x, 0.012, e.z); if (!e.gone) Pools.shadow.push(mm);
}
function updateEnts(dt, t) {
  let slowHint = null;
  for (let i = ents.length - 1; i >= 0; i--) {
    const e = ents[i]; if (S.state === 'run' && !e.gone) { e.z += e.vz * dt; }
    const d = S.z - e.z;
    if (d < -5 || e.gone > 1.1) { e.who.forEach(free); ents.splice(i, 1); continue; }
    if (e.drift !== undefined && d < 24 && d > 0 && S.state === 'run') { const w = clamp((24 - d) / 12); const from = e.x0 ?? (e.x0 = e.x); e.x = lerp(from, e.drift, smooth(w)); if (w >= 1) delete e.drift; }
    if (e.odd && !e.turned && d < e.trig && d > 0 && S.dark <= 0) { e.turned = true; e.who.forEach(p => p.turn(e.odd)); if (d > 3 && e.odd !== 'giant') Snd.morph(); }
    if (e.gone) { e.gone += dt; const o = e.off || (e.off = [0, 0, 0, 0, 0]), f = e.fv; o[0] += f[0] * dt; o[1] = Math.max(0, o[1] + f[1] * dt); f[1] -= 9 * dt; o[2] += f[2] * dt; o[3] += f[3] * dt; o[4] += f[4] * dt; }
    if (e.k === 'low' && !e.who.length) { if (d < 58 && !e.hide) drawBag(e); }
    else for (const p of e.who) {
      if (d > 56) continue;
      if (!e.gone) { p.root.position.z = e.z; if (!e.group && !p.crawl && !p.giant) p.root.position.x = e.x; animate(p, e, dt, t); }
      else { const o = e.off, f = e.fv; p.root.position.x += f[0] * dt; p.root.position.y = Math.max(0, o[1]); p.root.position.z += f[2] * dt; p.root.rotation.x += f[4] * dt * 0.7; p.root.rotation.y += f[3] * dt; }
      p.push();
    }
    if (S.state !== 'run' || e.done || e.k === 'none') { if (e.k === 'none' && d < 0) meet(e.odd); if (e.k === 'none' && S.exp > 0 && Math.abs(d) < 0.5 && !e.gone) launch(e); continue; }
    const inX = Math.abs(S.x - e.x) < e.hw, tti = d / Math.max(1, S.v + e.vz);
    if (e.hint && tti < 0.95 && tti > 0 && S.hintDone !== e.hint) slowHint = e.hint;
    if (inX && Math.abs(d) < e.hd + 0.18) { const ok = e.k === 'low' ? S.y > 0.34 : e.k === 'high' ? S.duckK > 0.45 : false; if (!ok) { hit(e); if (S.state !== 'run') return; continue; } }
    if (d < -0.55) { e.done = true; if (e.close && !(S.exp > 0)) close(e); else if (!e.ghost) { S.combo += 1; setMult(); } if (e.turned || e.group) meet(e.odd); if (e.rival) { score(300 * S.mult, true); say('You beat Auntie.'); } }
  }
  if (S.hint !== slowHint) { S.hint = slowHint; $('hint').className = slowHint ? 'on ' + slowHint : ''; $('hintT').textContent = { side: 'Swipe left or right', up: 'Swipe up to hop', down: 'Swipe down to duck' }[slowHint] || $('hintT').textContent; }
}

/* ---------- camera ---------- */
const cp = new V3(), cl = new V3(), tp = new V3(), tl = new V3(); let cfov = 60;
function aim(t) {
  const por = cam.aspect < 0.8, st = S.state; let fov = por ? 70 : 54, k = 7;
  if (st === 'title' || st === 'sit') {
    const s = S.side, wide = por ? 0 : 0.35, q = st === 'title' ? Math.sin(t * 0.16) * 0.22 : Math.min(1, S.sitT / 3) * 0.3 - 0.15, z = st === 'sit' ? S.toZ : S.z;
    tp.set(-s * (por ? 1.42 : 1.0), st === 'title' ? 1.42 : 1.36, z + 0.42 + q); tl.set(s * 2, st === 'title' ? (por ? 1.32 : 1.18) : (por ? 1.4 : 1.1), z - 0.02 + q * 0.4 + (st === 'title' && !por ? 0.95 : 0)); fov = por ? 66 : 44; k = st === 'title' ? 3 : 5.5;
  } else if (st === 'dead') { const q = Math.min(1, S.deadT / 3); tp.set(S.x * 0.6 + Math.sin(q * 1.2) * 0.25, 1.52, S.z - 2.55 + q * 0.35); tl.set(S.x * 0.85, por ? 1.12 : 1.4, S.z + 1); fov = por ? 64 : 50; k = 7; if (S.over) { k = 2.5; if (por) { tl.y = 0.42; tp.z -= 0.75; } else { cl.x = damp(cl.x, S.x - 1.1, 2, 0.016); tl.x = S.x - 1.1; } } }
  else { const bob = calm ? 0 : Math.abs(Math.sin(S.ph)) * 0.022; tp.set(S.x * 0.72, 2.24 + bob + S.y * 0.1 - S.duckK * 0.25, S.z + (por ? 4.15 : 3.7)); tl.set(S.x * 0.84, 0.62 + S.y * 0.15, S.z - 5); fov += (S.v - 7) * 0.75 + (S.exp > 0 ? 11 : 0); k = st === 'stand' ? 4.6 : 15; }
  return { fov, k };
}
function snapCam() { const a = aim(time); cp.copy(tp); cl.copy(tl); cfov = a.fov; }
function moveCam(dt, t) {
  const { fov, k } = aim(t), z0 = S.state === 'run' && S.camRun;
  cp.x = damp(cp.x, tp.x, k * 0.8, dt); cp.y = damp(cp.y, tp.y, k, dt); cp.z = z0 ? tp.z : damp(cp.z, tp.z, k * 1.3, dt); cl.x = damp(cl.x, tl.x, k * 0.8, dt); cl.y = damp(cl.y, tl.y, k, dt); cl.z = z0 ? tl.z : damp(cl.z, tl.z, k * 1.3, dt);
  if (S.state === 'run' && !S.camRun) { S.catch = (S.catch || 0) + dt; const q = clamp(S.catch / 0.5); cp.z = lerp(cp.z, tp.z, q); cl.z = lerp(cl.z, tl.z, q); if (q >= 1) { S.camRun = true; S.catch = 0; } }
  cfov = damp(cfov, fov, 4, dt); if (Math.abs(cam.fov - cfov) > 0.02) { cam.fov = cfov; cam.updateProjectionMatrix(); }
  S.kick = Math.max(0, S.kick - dt * 2.2); const sh = calm ? 0 : S.kick * S.kick * 0.09, tr = calm ? 0 : 0.004;
  cam.position.set(cp.x + Math.sin(t * 61) * sh + Math.sin(t * 13) * tr, cp.y + Math.sin(t * 53) * sh + Math.sin(t * 17) * tr, cp.z); cam.lookAt(cl);
  S.tilt = damp(S.tilt, S.state === 'run' ? (S.x - S.lane) * -0.035 : 0, 8, dt); cam.rotateZ(S.tilt + (S.state === 'dead' ? 0.05 : 0) + Math.sin(t * 0.7) * 0.004);
}

/* ---------- main step ---------- */
function step(raw) {
  time += raw; const t = time; let dt = raw;
  S.slow = Math.max(0, S.slow - raw); if (S.slow > 0 && S.state === 'run') dt *= 0.45; if (S.hint) dt *= S.hintDone === S.hint ? 1 : 0.16;
  U.uTime.value = t; const w = weirdOf(S.leg), L = leg(S.leg), view = S.state === 'title' ? 0 : VIEW((S.stops - (S.state === 'sit' ? 1 : 0)) % LEGS + 1);
  for (const k in Pools) Pools[k].begin();

  /* hero */
  const H = hero, R = H.root;
  if (S.state === 'run') {
    const vt = speedOf(S.leg) * (S.exp > 0 ? 1.62 : 1) * (S.noticed > 0 ? 0.95 : 1); S.v = damp(S.v, vt, 2.4, dt); const dz = S.v * dt; S.z -= dz; S.dist += dz; S.score += dz * S.mult;
    S.x = lerp(S.x, S.lane, 1 - Math.exp(-15 * dt)); S.ph += dt * (4.6 + S.v * 0.72);
    if (S.hop > 0) { S.hop = Math.max(0, S.hop - dt); const q = 1 - S.hop / 0.62; S.y = 3.8 * q * (1 - q); if (!S.hop) { S.y = 0; Snd.land(); S.kick = Math.max(S.kick, 0.12); Sparks.burst(S.x, 0.05, S.z, 6, [0.5, 0.5, 0.45], 1.2, 0.05, 0.3); if (S.want) { S.want = null; act('up'); } } }
    if (S.duck > 0 && S.hop <= 0) S.duck = Math.max(0, S.duck - dt); S.duckK = damp(S.duckK, S.duck > 0 ? 1 : 0, 24, dt);
    H.setLeg(1); H.walkPose(S.ph, 0.75 + Math.min(0.5, S.v * 0.025), 0.05 + S.v * 0.012 + S.duckK * 0.85); H.hip.position.y -= S.duckK * 0.36;
    if (S.duckK > 0.1) H.leg.forEach(l => { l.u.rotation.x -= S.duckK * 0.95; l.f.rotation.x += S.duckK * 1.25; });
    if (S.y > 0) { const q = Math.min(1, S.y * 2); H.leg.forEach((l, i) => { l.u.rotation.x = lerp(l.u.rotation.x, i ? -1.25 : -0.7, q); l.f.rotation.x = lerp(l.f.rotation.x, 1.4, q); }); H.arm.forEach(a => a.u.rotation.z = a.s * 1.1 * q); }
    R.position.set(S.x, S.y, S.z); R.rotation.set(0, Math.PI - (S.lane - S.x) * 0.6, (S.lane - S.x) * 0.22);
    H.head.rotation.set(-S.duckK * 0.55, 0, 0); S.safeT = Math.max(0, (S.safeT || 0) - dt);
    H.hidden = S.safeT > 0 && S.exp <= 0 && S.noticed > 0 && Math.sin(t * 38) > 0.55;
  } else if (S.state === 'sit' || S.state === 'title') {
    S.sitT += raw; const q = S.state === 'title' ? 1 : smooth(S.sitT / 0.5), a = -S.side * Math.PI / 2, z = S.state === 'title' ? S.z : S.toZ; H.hidden = false; H.setLeg(1);
    if (q < 0.5) H.walkPose(S.ph += raw * 9, 0.6); else { H.sitPose(t); H.torso.rotation.y = 0; H.arm.forEach(x => { x.u.rotation.set(-0.5, 0, -x.s * 0.12); x.f.rotation.set(-0.95, 0, -x.s * 0.55); }); }
    if (S.state === 'sit') { S.z = lerp(S.fromZ, S.toZ, q); S.x = lerp(S.fromX, S.side * 2, q); }
    R.position.set(S.x, q < 1 && q > 0 ? Math.sin(q * Math.PI) * 0.12 : 0, z === undefined ? S.z : S.z); R.rotation.set(0, lerp(Math.PI, a < 0 ? a + Math.PI * 2 : a, q), 0);
    const nod = S.state === 'title' ? 0.34 + Math.sin(t * 0.8) * 0.05 : clamp((S.sitT - 0.5) * 1.4) * 0.3 * (S.sitT < 1.7 ? 1 : 0.1); H.head.rotation.set(damp(H.head.rotation.x, nod, 5, raw), 0, S.state === 'title' ? 0.06 : 0); H.P.face.color = S.state === 'title' || (S.sitT > 0.7 && S.sitT < 1.7) ? CELL.sleep : CELL.hero;
    if (S.state === 'sit' && S.sitT > (S.big ? 4.6 : 3.1)) standUp();
  } else if (S.state === 'stand') {
    S.sitT += raw; const q = smooth(S.sitT / 0.6); H.P.face.color = CELL.hero; H.hidden = false; S.x = lerp(S.side * 2, S.side, q); if (q < 0.35) H.sitPose(t); else { H.leg.forEach(l => l.u.rotation.y = 0); H.setLeg(1); H.walkPose(S.ph += raw * 8, 0.6 * q); }
    const a = -S.side * Math.PI / 2; R.position.set(S.x, 0, S.z); R.rotation.set(0, lerp(a < 0 ? a + Math.PI * 2 : a, Math.PI, q), 0); H.head.rotation.set(0, 0, 0);
    if (S.sitT > 0.6) { S.state = 'run'; S.v = 3; S.lane = S.side; S.camRun = false; S.catch = 0; S.safeT = 0; S.run++; }
  } else if (S.state === 'dead') {
    S.deadT += raw; H.hidden = false; H.setLeg(1); H.standPose(t); H.P.face.color = S.deadT > 0.5 ? CELL.hollow : CELL.hero; R.position.set(S.x, 0, S.z); R.rotation.set(0, Math.PI, 0); H.P.face.color = CELL.hero; H.head.rotation.set(-0.08, Math.sin(t * 34) * 0.015, 0); H.arm.forEach(a => { a.u.rotation.set(0, 0, a.s * 0.06); a.f.rotation.set(-0.1, 0, 0); });
    for (const p of crowd) { if (p.hidden && S.deadT > p.show) { p.hidden = false; if (!calm) S.light = 0.12; } p.standPose(t); p.setNeck(0.08); p.warp(t, raw); p.torso.rotation.x += 0.13; p.gaze(S.deadT > 1.7 ? cam.position.x : S.x, 1.45, S.deadT > 1.7 ? cam.position.z : S.z, 1, raw); p.push(); }
    if (S.deadT > 2.35) results();
  }
  H.push();

  /* leg events */
  if (S.state === 'run') {
    spawn(); const d = S.z - L.z, f = (L.start - S.z) / (L.start - L.z);
    if (L.dark.length && f > L.dark[0] && S.dark <= 0) { L.dark.shift(); S.dark = S.leg === 0 ? 0.5 : 1.05; S.swapped = false; Snd.dark(); }
    if (L.rival && !L.rivalIn && d < 33 && S.exp <= 0) { L.rivalIn = true; const p = person(auntieOutfit()); p.root.position.set(L.side, 0, S.z - 11); p.root.rotation.y = Math.PI; const e = { k: 'block', x: L.side, z: S.z - 11, vz: 0, who: [p], odd: 'auntie', walk: true, rival: true, trig: 6, hw: 0.6, hd: 0.34 }; ents.push(e); L.auntie = e; say('Auntie wants your seat.'); }
    if (L.auntie && !L.auntie.gone && L.auntie.z < S.z) { const e = L.auntie; e.vz = -S.v * 0.56; if (e.z < L.z + 0.4 && !e.done) { L.stolen = true; } }
    if (!L.plat && !view && d < S.v * 2.6 + 5) { L.plat = true; Train.platform(LINE2[S.stops % LEGS + 1], w); Train.O.edgeA.value = S.z - 95; Train.O.edgeB.value = S.z - 40; }
    if (d < 0.35) { const ok = !L.stolen && (S.lane === L.side || S.exp > 0) && S.hop <= 0.4; if (ok) sit(L); else missSeat(L); }
  }
  /* lights out: this is when they change */
  if (S.dark > 0) { S.dark -= dt; const lim = S.leg === 0 ? 0.25 : 0.55; if (!S.swapped && S.dark < lim) { S.swapped = true; Train.adsWrong(w > 0.12 && Math.random() < 0.75); for (const e of ents) if (e.odd && !e.turned && S.z - e.z < 48 && S.z > e.z) { e.turned = true; e.who.forEach(p => { p.turn(e.odd); p.m = 1; }); } } S.lightT = S.leg === 0 ? 0.35 : 0.05; if (S.dark <= 0) { S.lightT = 1; Snd.lightsOn(); } }
  else S.lightT = S.state === 'dead' ? 0.62 : 1;
  S.light = damp(S.light, S.lightT, S.lightT < S.light ? 26 : 13, raw); if (!calm && w > 0.3 && S.state === 'run' && Math.random() < 0.0025 * w) S.light *= 0.55;
  S.river = damp(S.river || 0, view === 2 ? 1 : 0, 1.5, raw); Train.setLight(S.light * (1 - 0.5 * S.river) * (1 - w * 0.16), view, S.river);
  if (view === 2 && !S.riverSaid && S.state === 'run') { S.riverSaid = true; say('The Han River. The lights dim by themselves.'); } if (view !== 2) S.riverSaid = false;

  /* chains, meters */
  S.chainT -= dt; if (S.chainT < 0) S.chain = 0;
  if (S.exp > 0) { S.exp -= dt; if (S.exp <= 0) endExpress(); }
  if (S.noticed > 0) { S.noticed -= dt; S.heart -= raw; if (S.heart <= 0) { S.heart = lerp(0.95, 0.62, S.noticed / 10); if (S.state === 'run') Snd.heart(); S.beat = 1; } if (S.noticed <= 0) say('They lost interest.'); }
  S.beat = Math.max(0, (S.beat || 0) - raw * 2.6);

  updateEnts(dt, t);
  /* tokens */
  const mag = S.exp > 0 ? 2.6 : 0.62;
  for (let i = toks.length - 1; i >= 0; i--) {
    const c = toks[i], d = S.z - c.z; if (d < -2.5) { toks.splice(i, 1); continue; } if (d > 50) continue;
    if (S.state === 'run' && Math.abs(d) < (S.exp > 0 ? 1.6 : 0.65) && Math.abs(c.x - S.x) < mag && Math.abs(c.y - (S.y + (S.duckK > 0.4 ? 0.55 : 0.95))) < 0.8) {
      toks.splice(i, 1); S.chain++; S.chainT = 0.9; S.combo++; Snd.token(S.chain - 1); score(10 * S.mult); fillMeter(0.0105); setMult(); bump($('score')); Sparks.burst(c.x, c.y, c.z, 7, [1.5, 0.95, 0.3], 1.9, 0.075, 0.4); continue;
    }
    put('coin', c.x, c.y + Math.sin(t * 3 + c.z) * 0.035, c.z, 1, 1, 1, undefined, t * 3.4 + c.z * 0.4);
  }
  /* express: the carriage becomes light */
  const ex = S.exp > 0 ? Math.min(1, S.exp * 3) : 0;
  if (ex > 0) for (let i = 0; i < 26; i++) { const z = S.z + 5 - ((i * 7.31 + t * 46) % 60), s = i % 2 ? 1 : -1, y = 0.25 + (i * 0.377 % 1) * 2.1; put('glow', s * 2.1, y, z, 0.012, 0.012, 4 + i % 3 * 2, i % 3 ? GREENL : GOLDL); }
  if (Math.random() < 0.28) Sparks.dust(S.z);
  if (L && !L.taken && (S.state === 'run' || S.state === 'stand') && S.z - L.z < 60 && Math.random() < 0.5) Sparks.emit(L.side * 1.95 + rnd(-0.4, 0.4), rnd(0.4, 0.8), L.z + rnd(-0.4, 0.4), 0, rnd(0.5, 1.1) + 0.8, 0, 1, 0.65, 0.25, 0.05, 1.5);
  Sparks.update(dt);

  /* the seat, the gangways, the outside */
  const G = S.state === 'title' ? legs[0] : S.state === 'sit' || S.state === 'stand' ? { side: S.side, z: S.z, on: S.state === 'sit' ? 0.2 : 0 } : L; let gOn = G.on ?? (G.taken ? 0 : 1);
  if (S.state === 'title') { gOn = 0; } if (S.state === 'stand' && S.sitT > 0.3) { hotSeat(L, smooth((S.sitT - 0.3) / 0.3), t); } else hotSeat(G, gOn, t);
  Train.portals(L.z - 7.1 - 0.9, L.start - 8);
  S.train = damp(S.train, S.state === 'sit' ? 0 : 1, S.state === 'sit' ? 2.6 : 1.1, raw); const tv = S.train * (S.exp > 0 ? 40 : 21) * raw; S.travel += tv; const O = Train.O; O.travel.value = S.travel; O.sp.value = S.train * (S.exp > 0 ? 1.3 : 0.8);
  if (O.edgeA.value < 900) { const rel = S.state === 'run' ? 0 : 0; O.edgeA.value += tv; O.edgeB.value += tv; if (S.state === 'run' && L.plat) { const g = O.edgeB.value; if (g < S.z - 60) O.edgeB.value = S.z - 60; } if (S.state === 'sit' || S.state === 'stand') { if (O.edgeB.value < S.z + 40) O.edgeB.value = Math.min(S.z + 40, O.edgeB.value + raw * 60); } if (O.edgeA.value > S.z + 12) O.edgeA.value = O.edgeB.value = 999; }
  O.mode.value = view; O.red.value = S.noticed > 0 ? 0.6 : 0; O.dim.value = 1;
  const sway = Math.sin(t * 0.31) * 0.6 + Math.sin(t * 0.13) * 0.4, bt = S.state === 'run' ? 1 : S.state === 'stand' ? S.sitT / 0.6 : 0; U.uBend.value.x = damp(U.uBend.value.x, sway * 0.0021 * bt, 2, raw); U.uBend.value.y = damp(U.uBend.value.y, (-0.0002 + Math.sin(t * 0.21) * 0.00035) * bt, 2, raw);
  Train.follow(S.z, t, -sway * 0.12, fill);
  if (S.state === 'title') { titleT -= raw; if (titleT < 0) { titleT = titleLook ? rnd(3, 5) : rnd(2.2, 3); if (titleLook) titleLook = null; else { const c = Train.mods.flatMap(m => m.folk).filter(p => p.by && Math.abs(p.root.position.z - S.z) < 1); titleLook = c[c.length > 1 ? 1 : 0]; if (titleLook) { titleLook.lookLimit = 1.2; S.light = calm ? 0.8 : 0.4; } } } } else titleLook = null;
  updateFolk(dt, t);

  /* shadow pooled last so everything has one */
  scene.fog.near = lerp(2, 7, S.light); scene.fog.far = lerp(30, 54, S.light); scene.fog.color.setRGB(...(view === 2 ? [0.014, 0.026, 0.075] : view ? [0.012, 0.016, 0.04] : [0.008, 0.026, 0.02])).lerp(FOGR, w * 0.35);
  const fu = faceMat.uniforms; fu.fn.value = scene.fog.near; fu.ff.value = scene.fog.far;
  moveCam(raw, t); for (const k in Pools) Pools[k].end();

  /* film */
  F.flash = Math.max(0, F.flash - raw * 1.5); F.fade = Math.max(0, F.fade - raw * 3.2); F.aberr = damp(F.aberr, ex * 0.5 + S.beat * 0.3 + (S.state === 'dead' ? 0.35 : 0), 5, raw); F.blur = damp(F.blur, calm ? 0 : ex * 1.5 + (S.hint ? 0 : clamp((S.v - 10) / 8) * 0.35), 5, raw);
  F.sat = damp(F.sat, S.state === 'dead' ? 0.42 : S.noticed > 0 ? 0.62 : S.exp > 0 ? 1.28 : 1.06 - w * 0.14, 4, raw); F.vig = damp(F.vig, 0.85 + w * 0.25 + (S.noticed > 0 ? 0.35 + S.beat * 0.5 : 0) + (S.state === 'dead' ? 0.5 : 0), 9, raw); F.cold = damp(F.cold, S.noticed > 0 || S.state === 'dead' ? 1 : 0, 4, raw);
  F.tint.setRGB(lerp(1, 0.96, w), 1.0, lerp(0.98, 0.93, w)); if (S.state === 'sit') F.tint.setRGB(1.06, 1, 0.9); if (S.river > 0.01 && S.state !== 'sit') F.tint.lerp(NIGHT, S.river);

  S.shown = S.shown + (S.score - S.shown) * Math.min(1, raw * 14) ; if (S.score - S.shown < 1) S.shown = S.score;
  Object.assign(Snd.st, { weird: S.state === 'title' ? 0 : w, energy: clamp((S.mult - 1) / 6 + S.seats * 0.03), express: S.exp > 0, bpm: 98 + Math.min(34, S.leg * 2.6), train: S.train, dread: S.state === 'sit' && S.sitT > 1.2 && S.leg > 1 ? 1 : S.hint ? 1 : 0 });
  hud();
}
const NIGHT = new T.Color(0.86, 0.97, 1.2), FOGR = new T.Color(0.035, 0.012, 0.012);
function hotSeat(L, on, t) { Train.seat(L.side, L.z, on, t); Train.lights.hero.position.set(S.x, 1.9, S.z + 0.9); }

/* ---------- loop ---------- */
let last = 0, frozen = false;
function frame(now) {
  requestAnimationFrame(frame); if (frozen) return; const ms = now - last; last = now;
  if (S.paused || document.hidden) return; Film.pace(ms); step(Math.min(0.05, Math.max(0.001, ms / 1000))); Film.render(time);
}
title(); step(0.016); Film.render(time); $('load').hidden = true; $('start').disabled = false; last = performance.now(); requestAnimationFrame(frame);
addEventListener('resize', () => { if (S.paused) Film.render(time); });
if (TEST) window.__g = { S, leg, save, act, ride, step, sit, die, hit, legs: () => legs, ents: () => ents, toks: () => toks, startExpress, standUp, results, pause, boardScene, snapCam, render: () => Film.render(time), freeze: f => { frozen = f; last = performance.now(); }, row, clear: () => { ents.forEach(e => e.who.forEach(free)); ents = []; toks = []; }, make: { blocker, bag, hanger, holders, reach, giant }, info: Film.info, F };
}
