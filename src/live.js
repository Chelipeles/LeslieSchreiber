// The moving parts of the home page. Everything here is optional: without it the page still reads in full.
(() => {
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const read = (s, k) => { try { return window[s].getItem(k); } catch { return null; } };
const save = (s, k, v) => { try { window[s].setItem(k, v); } catch { /* private mode */ } };
const saved = read('localStorage', 'motion');
let moving = saved ? saved === 'on' : !reduce.matches;
const listeners = [];
const setMotion = on => { moving = on; root.classList.toggle('still', !on); listeners.forEach(f => f()); };

const toggle = document.querySelector('.motion');
const paintToggle = () => { toggle.textContent = moving ? 'Pause motion' : 'Play motion'; };
if (toggle) {
  toggle.hidden = false;
  listeners.push(paintToggle);
  toggle.addEventListener('click', () => { setMotion(!moving); save('localStorage', 'motion', moving ? 'on' : 'off'); });
}

/* ---------- The hanging mobile ---------- */
const canvas = document.querySelector('.mobile');
if (canvas) hang(canvas);

function hang(canvas) {
  const stage = canvas.parentElement, ctx = canvas.getContext('2d');
  // Lengths are fractions of the drawing size. rest: resting turn. face: which way the cut-out faces.
  const bird = (img, w, len) => ({ img, w, len });
  const tree = {
    len: .14, l: .27, r: .24, leafL: 1, leafR: -1,
    left: { len: .09, l: .13, r: .13, left: bird('kraft', .19, .13), right: bird('charcoal', .13, .21) },
    right: { len: .075, l: .15, r: .12,
      left: { len: .15, l: .12, r: .13, leafL: 1, left: bird('coral', .125, .07), right: bird('sand', .18, .15) },
      right: bird('olive', .19, .12) },
  };
  const nodes = [];
  (function init(n, depth) {
    Object.assign(n, { sway: 0, vs: 0, turn: 0, vt: 0, tilt: 0, vl: 0, depth, seed: Math.random() * 100, x: 0, y: 0 });
    nodes.push(n);
    if (n.left) { init(n.left, depth + 1); init(n.right, depth + 1); }
  })(tree, 0);

  const art = {}, shade = {};
  const load = name => new Promise((ok, no) => {
    const i = new Image(); i.onload = () => ok(art[name] = i); i.onerror = no; i.src = stage.dataset.art + name + '.webp';
  });
  // Soft silhouettes, made once, become the shadows on the wall.
  const silhouette = i => {
    const c = document.createElement('canvas'), pad = 40; c.width = i.width + pad * 2; c.height = i.height + pad * 2;
    const g = c.getContext('2d'); g.shadowColor = 'rgba(62,46,28,1)'; g.shadowBlur = 22; g.shadowOffsetX = 4000; g.drawImage(i, pad - 4000, pad); return c;
  };

  let W, H, S, ox, dpr;
  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, 2); W = stage.clientWidth; H = stage.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    S = Math.min(W * .84, H * .92); ox = W * .47;
    draw();
  };

  const wind = { x: -1e4, y: 0, vx: 0 };
  let gust = 0;
  function step(t, dt) {
    for (const n of nodes) {
      const near = Math.exp(-((n.x - wind.x) ** 2 + (n.y - wind.y) ** 2) / (2 * (S * .13) ** 2));
      const push = wind.vx * near + gust * .25, k = 1 + n.depth * .35;
      const air = Math.sin(t * .55 + n.seed) * .5 + Math.sin(t * .23 + n.seed * 2) * .5;
      n.vs += (-9 * n.sway - .9 * n.vs + air * .10 + push * 1.6) * dt; n.sway += n.vs * dt;
      n.vt += (-.9 * n.turn - .35 * n.vt + air * .42 * k + push * 9) * dt; n.turn += n.vt * dt;
      n.vl += (-14 * n.tilt - 1.1 * n.vl + air * .16 + push * 1.8) * dt; n.tilt += n.vl * dt;
      n.sway = Math.max(-.5, Math.min(.5, n.sway)); n.tilt = Math.max(-.35, Math.min(.35, n.tilt));
    }
    wind.vx *= Math.exp(-dt * 7); gust *= Math.exp(-dt * 3);
  }

  const wires = [], things = [];
  function place(n, x, y, z, turn) {
    const a = turn + n.turn * .55, yy = y + Math.cos(n.sway) * n.len * S, xx = x + Math.sin(n.sway) * n.len * S;
    wires.push([x, y, xx, yy, 0]); n.x = xx; n.y = yy;
    if (n.img) { things.push({ n, x: xx, y: yy, z, turn: a, img: n.img, w: n.w * S }); return; }
    const c = Math.cos(a), s = Math.sin(a);
    const end = (d, k) => [xx + d * k * S * c, yy + d * S * (Math.sin(n.tilt) + .12) , z + d * k * s];
    const L = end(n.l, -1), R = end(n.r, 1);
    L[1] = yy + n.l * S * (.13 - Math.sin(n.tilt)); R[1] = yy + n.r * S * (.13 + Math.sin(n.tilt));
    wires.push([L[0], L[1], R[0], R[1], 1, xx, yy]);
    if (n.leafL) things.push({ x: L[0], y: L[1], z: L[2], leaf: -.9, img: 'leaf', w: .085 * S, turn: a });
    if (n.leafR) things.push({ x: R[0], y: R[1], z: R[2], leaf: .9, img: 'leaf', w: .085 * S, turn: a });
    place(n.left, L[0], L[1], L[2], a); place(n.right, R[0], R[1], R[2], a);
  }

  function paint(shadow) {
    ctx.lineCap = 'round'; ctx.lineWidth = shadow ? 2.2 : 1.3; ctx.strokeStyle = shadow ? 'rgba(62,46,28,.16)' : '#8b6b35';
    for (const w of wires) {
      ctx.beginPath(); ctx.moveTo(w[0], w[1]);
      if (w[4]) ctx.quadraticCurveTo(2 * w[5] - (w[0] + w[2]) / 2, 2 * w[6] - (w[1] + w[3]) / 2, w[2], w[3]); else ctx.lineTo(w[2], w[3]);
      ctx.stroke();
    }
    for (const o of things) {
      const i = shadow ? shade[o.img] : art[o.img], real = art[o.img], q = o.w * (1 + o.z * .35) / real.width;
      let f = Math.cos(o.turn); f = Math.sign(f || 1) * Math.max(Math.abs(f), .1);
      ctx.save(); ctx.translate(o.x, o.y);
      if (o.leaf) { ctx.rotate(o.leaf); ctx.scale(q, q); ctx.drawImage(i, -real.width * .39 - (i.width - real.width) / 2, -(i.height + real.height) / 2); }
      else {
        ctx.rotate(o.n.sway * .6 + o.n.tilt * .5); ctx.scale(f * q, q);
        ctx.drawImage(i, -i.width / 2, real.height * .36 - i.height / 2 );
      }
      ctx.restore();
    }
  }

  function draw() {
    if (!art.leaf || !shade.leaf) return;
    wires.length = things.length = 0;
    place(tree, ox, Math.max(0, H * .3 - S * .3), 0, 0); if (wires[0][1] > 0) wires.push([wires[0][0], 0, wires[0][0], wires[0][1], 0]);
    things.sort((a, b) => a.z - b.z);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.save(); ctx.globalAlpha = .42; ctx.translate(S * .13, S * .1); paint(true); ctx.restore();
    paint(false);
  }

  let on = true, raf = 0, last = 0, ready = false;
  const loop = now => {
    raf = 0; if (!moving || !on) return;
    const dt = Math.min((now - last) / 1000 || .016, .033); last = now;
    step(now / 1000, dt); draw(); raf = requestAnimationFrame(loop);
  };
  const wake = () => { if (ready && !raf && moving && on) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  listeners.push(wake);
  new IntersectionObserver(([e]) => { on = e.isIntersecting; wake(); }).observe(stage);

  let px, pt;
  stage.addEventListener('pointermove', e => {
    const b = stage.getBoundingClientRect(), x = e.clientX - b.left;
    if (pt && e.timeStamp - pt < 120) wind.vx = Math.max(-2.2, Math.min(2.2, wind.vx * .6 + (x - px) / Math.max(e.timeStamp - pt, 8) * .9));
    wind.x = x; wind.y = e.clientY - b.top; px = x; pt = e.timeStamp;
  });
  stage.addEventListener('pointerdown', e => { const b = stage.getBoundingClientRect(); wind.x = e.clientX - b.left; wind.y = e.clientY - b.top; wind.vx = wind.x > b.width / 2 ? -2 : 2; });
  let sy = scrollY;
  addEventListener('scroll', () => { gust = Math.max(-1, Math.min(1, gust + (scrollY - sy) / 900)); sy = scrollY; }, { passive: true });

  Promise.all(['kraft', 'charcoal', 'olive', 'coral', 'sand', 'leaf'].map(load)).then(() => {
    for (const k in art) shade[k] = silhouette(art[k]);
    size();
    for (let i = 0; i < 240; i++) step(i / 60, 1 / 60);   // settle into a natural pose
    ready = true; stage.classList.add('live'); draw(); new ResizeObserver(size).observe(stage); wake();
  }).catch(() => { /* keep the photograph */ });
}

/* ---------- The family map ---------- */
const map = document.querySelector('.map');
if (map) familyMap(map);

function familyMap(map) {
  map.hidden = false;
  const shelf = map.querySelector('.shelf'), svg = map.querySelector('.threads'), out = map.querySelector('.needs');
  const fig = Object.fromEntries([...map.querySelectorAll('.fig')].map(f => [f.dataset.who, f]));
  const cards = [...out.querySelectorAll('[data-need]')], picks = [...map.querySelectorAll('input')];
  const TIES = { egg: 'Egg donation agreement', sperm: 'Known-donor contract', embryo: 'Embryo donation contract', carrier: 'Surrogacy contract' };
  const NS = 'http://www.w3.org/2000/svg';
  let old = [];

  function update(e) {
    const on = id => map.querySelector('#m-' + id).checked;
    // A donated embryo already includes both egg and sperm.
    if (e?.target.checked) {
      if (e.target.value === 'embryo') ['egg', 'sperm'].forEach(k => { map.querySelector('#m-' + k).checked = false; });
      if (['egg', 'sperm'].includes(e.target.value)) map.querySelector('#m-embryo').checked = false;
    }
    const left = ['embryo', 'egg', 'sperm'].filter(on), right = on('carrier') ? ['carrier'] : [];
    const core = on('two') ? ['one', 'child', 'other'] : ['one', 'child'];
    const row = [...left, ...core, ...right];
    const w = shelf.clientWidth, h = shelf.clientHeight, tall = Math.min(h * .4, w * .24), gapIn = tall * .4;
    // Family stands close together; helpers stand a little apart. The whole group is centred.
    const xs = {}, inner = (core.length - 1) * gapIn, helpers = left.length + right.length, edge = Math.max(w * .1, 40);
    const room = helpers ? Math.min(w * .19, (w - 2 * edge - inner) / helpers) : 0;
    const start = (w - inner - room * helpers) / 2 + room * left.length;
    left.forEach((k, i) => { xs[k] = start - room * (left.length - i); });
    core.forEach((k, i) => { xs[k] = start + i * gapIn; });
    right.forEach(k => { xs[k] = start + inner + room; });
    shelf.classList.toggle('tight', helpers > 1 && room < 100);

    for (const [k, f] of Object.entries(fig)) {
      const there = row.includes(k); f.classList.toggle('here', there);
      f.style.height = (k === 'child' ? tall * .6 : tall) + 'px';
      if (there) f.style.left = xs[k] + 'px';
    }

    const base = h * .765, top = base - tall * .96;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.replaceChildren();
    const ties = [...left, ...right];
    ties.forEach((k, i) => {
      const a = k === 'carrier' ? xs[core.at(-1) === 'child' ? 'one' : 'other'] : xs.one, b = xs[k];
      const lift = top - h * (.1 + .13 * (k === 'carrier' ? 0 : left.length - 1 - left.indexOf(k)));
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', `M${a} ${top} C${a} ${lift} ${b} ${lift} ${b} ${top}`); p.setAttribute('pathLength', 1);
      if (!old.includes(k)) p.classList.add('fresh');
      svg.append(p);
    });
    old = ties;

    cards.forEach(c => { const k = c.dataset.need; c.hidden = !(k === 'parentage' || ties.includes(k) || (k === 'plan' && !ties.length)); });
    const names = { egg: 'an egg donor', sperm: 'a sperm donor I know', embryo: 'an embryo donor', carrier: 'a gestational carrier' };
    const who = on('two') ? 'My partner and I are' : 'I am', help = ties.map(k => names[k]);
    const list = help.length > 1 ? help.slice(0, -1).join(', ') + ' and ' + help.at(-1) : help[0];
    map.dataset.message = `${who} hoping to build a family${list ? ' with the help of ' + list : ''}. I would like to talk about what we need to put in place.`.replace('what we', on('two') ? 'what we' : 'what I');
    map.dataset.topic = ties.includes('carrier') ? 'Gestational carriers' : ties.includes('embryo') ? 'Embryo donation' : ties.length ? 'Egg & sperm donation' : 'Intended parents';
    map.querySelector('.said').textContent = `Agreements to discuss: ${[...ties.map(k => TIES[k]), 'confirming parentage'].join(', ')}.`;
  }
  picks.forEach(p => p.addEventListener('change', update));
  new ResizeObserver(() => update()).observe(shelf);
  map.querySelector('.send').addEventListener('click', () => {
    const f = document.querySelector('form'); f.elements.message.value = map.dataset.message; f.elements.topic.value = map.dataset.topic;
    f.closest('section').scrollIntoView({ behavior: moving ? 'smooth' : 'auto' }); f.elements.name.focus({ preventScroll: true });
  });
}

/* ---------- Births while you read (average rate from the yearly figure) ---------- */
const birth = document.querySelector('.births');
if (birth) {
  birth.hidden = false;
  const every = 365.25 * 864e5 / Number(birth.dataset.year), num = birth.querySelector('b'), sky = birth.closest('section');
  const began = Number(read('sessionStorage', 'arrived')) || Date.now(); save('sessionStorage', 'arrived', began);
  let shown = -1, seen = false;
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(sky);
  const tick = () => {
    const n = Math.floor((Date.now() - began) / every);
    if (n !== shown) {
      if (shown >= 0 && seen && moving) {
        const i = new Image(); i.src = birth.dataset.bird; i.alt = ''; i.className = 'flyby'; i.style.top = 12 + Math.random() * 45 + '%';
        i.addEventListener('animationend', () => i.remove()); sky.append(i);
      }
      shown = n; num.textContent = n.toLocaleString('en-US');
    }
    birth.style.setProperty('--next', ((Date.now() - began) % every) / every);
  };
  tick(); setInterval(tick, 250);
}

/* ---------- Numbers count up the first time they are seen ---------- */
const nums = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; nums.unobserve(e.target); if (!moving) return;
  const el = e.target, end = Number(el.dataset.count), dec = Number(el.dataset.dec || 0), suffix = el.dataset.suffix || '', full = el.textContent, t0 = performance.now();
  const run = t => { const k = Math.min((t - t0) / 1600, 1), v = end * (1 - (1 - k) ** 4); el.textContent = k < 1 ? v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suffix : full; if (k < 1) requestAnimationFrame(run); };
  requestAnimationFrame(run);
}), { threshold: .6 });
document.querySelectorAll('[data-count]').forEach(n => nums.observe(n));

/* ---------- The thread that draws itself through the steps ---------- */
const thread = document.querySelector('.thread');
if (thread) {
  const path = thread.querySelector('path'), dot = thread.querySelector('circle'), len = path.getTotalLength(), steps = [...document.querySelectorAll('.step')];
  const sew = () => {
    const b = thread.getBoundingClientRect(), k = moving ? Math.max(0, Math.min(1, (innerHeight * .92 - b.top) / (innerHeight * .55))) : 1, p = path.getPointAtLength(len * k);
    path.style.clipPath = `inset(-12px ${100 - p.x / 12}% -12px -12px)`; dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y);
    steps.forEach((s, i) => s.classList.toggle('sewn', k > [.06, .42, .78][i]));
  };
  addEventListener('scroll', sew, { passive: true }); addEventListener('resize', sew); listeners.push(sew); sew();
}

setMotion(moving);
})();
