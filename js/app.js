(function () {
/* ============================ helpers ============================ */
const $ = s => document.querySelector(s);
const modal = $('#modal'), body = $('#cardBody');
const rr = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const safe = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

$('#kicker').textContent = LOVE.kicker;
$('#herName').textContent = LOVE.herName;
document.title = LOVE.kicker + ' · ' + LOVE.herName;

/* ======================= live time together ======================= */
function tickCounter() {
  const s = new Date(LOVE.startDate + 'T' + (LOVE.startTime || '00:00') + ':00'), n = new Date();
  if (isNaN(s)) return;
  const future = s > n, a = future ? n : s, b = future ? s : n;
  let sec = b.getSeconds() - a.getSeconds(), mi = b.getMinutes() - a.getMinutes(), hr = b.getHours() - a.getHours();
  let d = b.getDate() - a.getDate(), m = b.getMonth() - a.getMonth(), y = b.getFullYear() - a.getFullYear();
  if (sec < 0) { sec += 60; mi--; } if (mi < 0) { mi += 60; hr--; } if (hr < 0) { hr += 24; d--; }
  if (d < 0) { d += new Date(b.getFullYear(), b.getMonth(), 0).getDate(); m--; } if (m < 0) { m += 12; y--; }
  const box = $('#counter'), vals = [[y, 'Years'], [m, 'Months'], [d, 'Days'], [hr, 'Hours'], [mi, 'Minutes'], [sec, 'Seconds']];
  if (box.children.length !== 6) box.innerHTML = vals.map(v => '<div class="u' + (v[1] === 'Seconds' ? ' sec' : '') + '"><b></b><span>' + v[1] + '</span></div>').join('');
  vals.forEach((v, k) => { const e = box.children[k].firstChild; const t = String(v[0]).padStart(2, '0'); if (e.textContent !== t) e.textContent = t; });
  const ms = b - a, N = x => Math.floor(x).toLocaleString();
  const pl = (x, w) => N(x) + ' ' + w + (Math.floor(x) === 1 ? '' : 's');
  const line = [pl(y, 'year'), pl(y * 12 + m, 'month'), pl(ms / 864e5, 'day'), pl(ms / 6e4, 'minute'), pl(ms / 1e3, 'second')].join(', ');
  $('#total').textContent = future ? 'Counting down — ' + line + ' to go' : line;
}
tickCounter(); setInterval(tickCounter, 1000);

/* ======================= petal / sparkle layer ===================== */
const fc = $('#fx'), g = fc.getContext('2d'); let parts = [], FW = 0, FH = 0, fdpr = 1;
function fsize() { fdpr = Math.min(devicePixelRatio || 1, 2); FW = innerWidth; FH = innerHeight; fc.width = FW * fdpr; fc.height = FH * fdpr; }
addEventListener('resize', fsize); fsize();
const PCOL = ['#f06b8c', '#f4a9bd', '#ffd9e2', '#d2123f', '#ff8fa8'];
const SCOL = ['#fff3c4', '#f3d58a', '#ffd9e2', '#ffffff', '#ffb3c6'];
function petal(x, y, o) { parts.push(Object.assign({ k: 'p', x, y, vx: rr(-1.2, 1.2), vy: rr(-.6, .6), rot: rr(0, 6.28), vr: rr(-.05, .05), s: rr(7, 14), c: pick(PCOL), life: 0, max: rr(240, 420), sway: rr(0, 6.28), g: .018 }, o)); }
function heart(x, y, o) { parts.push(Object.assign({ k: 'h', x, y, vx: rr(-.8, .8), vy: rr(-2.6, -1.2), s: rr(14, 26), c: pick(PCOL), life: 0, max: rr(90, 150), rot: 0, vr: 0, g: -.004 }, o)); }
function spark(x, y, o) { parts.push(Object.assign({ k: 's', x, y, vx: rr(-1, 1), vy: rr(-1, 1), s: rr(1.2, 3), c: pick(SCOL), life: 0, max: rr(40, 90), rot: 0, vr: 0, g: .02 }, o)); }
function petalBurst(x, y, n) { for (let i = 0; i < n; i++) { const a = rr(0, 6.28), v = rr(1.5, 5); petal(x, y, { vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.5 }); } }
function firework(x, y) { const c = pick(SCOL); for (let i = 0; i < 70; i++) { const a = rr(0, 6.28), v = rr(1, 5.5); spark(x, y, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: Math.random() < .6 ? c : pick(SCOL), max: rr(60, 110), s: rr(1.5, 3.2), g: .05 }); } }
function drawPetal(p) {
  g.beginPath(); g.moveTo(0, -p.s); g.bezierCurveTo(p.s * .9, -p.s * .5, p.s * .7, p.s * .7, 0, p.s); g.bezierCurveTo(-p.s * .7, p.s * .7, -p.s * .9, -p.s * .5, 0, -p.s); g.fill();
}
function drawHeart(s) { g.beginPath(); g.moveTo(0, s * .35); g.bezierCurveTo(-s, -s * .3, -s * .5, -s * .95, 0, -s * .4); g.bezierCurveTo(s * .5, -s * .95, s, -s * .3, 0, s * .35); g.fill(); }
let lastSpawn = 0;
function fxLoop(now) {
  g.setTransform(fdpr, 0, 0, fdpr, 0, 0); g.clearRect(0, 0, FW, FH);
  if (now - lastSpawn > 1300 && parts.length < 160) { lastSpawn = now; petal(rr(0, FW), -20, { vy: rr(.4, 1), vx: rr(-.3, .6), s: rr(6, 11), max: 1200, g: .002 }); }
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.life++;
    if (p.k === 'p') { p.sway += .03; p.x += p.vx + Math.sin(p.sway) * .6; p.vy += p.g; p.vy = Math.min(p.vy, 2.2); p.vx *= .985; }
    else { p.x += p.vx; p.vx *= .985; p.vy += p.g; }
    p.y += p.vy; p.rot += p.vr;
    const f = p.life / p.max; if (f >= 1 || p.y > FH + 30 || p.y < -60) { parts.splice(i, 1); continue; }
    g.globalAlpha = Math.min(1, (1 - f) * 2.2, p.life / 10) * (p.k === 'p' ? .85 : 1); g.fillStyle = p.c;
    g.save(); g.translate(p.x, p.y);
    if (p.k === 'p') { g.rotate(p.rot); g.scale(.55, 1); drawPetal(p); }
    else if (p.k === 'h') { drawHeart(p.s * (.6 + .4 * Math.min(1, p.life / 12))); }
    else { g.globalCompositeOperation = 'lighter'; g.beginPath(); g.arc(0, 0, p.s, 0, 6.28); g.fill(); }
    g.restore();
  }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  requestAnimationFrame(fxLoop);
}
requestAnimationFrame(fxLoop);

/* click / tap on the garden → petals and a gentle bloom */
$('#gl').addEventListener('pointerdown', e => { petalBurst(e.clientX, e.clientY, 12); for (let i = 0; i < 3; i++) heart(e.clientX + rr(-20, 20), e.clientY, {}); fxs.kick(.9); fxs.spinV += rr(-.5, .5); });

/* ============================== modal ============================== */
let onClose = null;
function openModal(html, o = {}) {
  closeModal(true);
  body.innerHTML = html; $('.card').scrollTop = 0;
  modal.classList.toggle('bottom', !!o.bottom); modal.classList.toggle('wide', !!o.wide); onClose = o.onClose || null;
  modal.classList.add('open'); fxs.zoomT = o.zoom || .93;
  const first = body.querySelector('button,textarea'); if (first && !o.noFocus) setTimeout(() => first.focus({ preventScroll: true }), 50);
}
function closeModal(quiet) {
  if (onClose) { const f = onClose; onClose = null; f(); }
  modal.classList.remove('open'); fxs.zoomT = 1; fxs.hairT = 1;
}
modal.addEventListener('pointerdown', e => { if (e.target === modal) closeModal(); });
$('.close').addEventListener('click', () => closeModal());
addEventListener('keydown', e => { if (e.key === 'Escape') { if (lb.classList.contains('open')) lbClose(); else closeModal(); } });

/* ============================== gallery ============================ */
const lb = document.createElement('div'); lb.id = 'lb';
lb.innerHTML = '<button class="x" aria-label="Close">×</button><button class="pv" aria-label="Previous">‹</button><img alt=""><div class="cap"></div><button class="nx" aria-label="Next">›</button>';
document.body.appendChild(lb);
let lbIdx = 0, lbList = [];
function lbShow(i) { lbIdx = (i + lbList.length) % lbList.length; const it = lbList[lbIdx]; lb.querySelector('img').src = it.src; lb.querySelector('img').alt = it.caption || ''; lb.querySelector('.cap').textContent = it.caption || ''; }
function lbClose() { lb.classList.remove('open'); }
lb.querySelector('.x').onclick = lbClose; lb.querySelector('.pv').onclick = e => { e.stopPropagation(); lbShow(lbIdx - 1); }; lb.querySelector('.nx').onclick = e => { e.stopPropagation(); lbShow(lbIdx + 1); };
lb.addEventListener('click', e => { if (e.target === lb) lbClose(); });
addEventListener('keydown', e => { if (!lb.classList.contains('open')) return; if (e.key === 'ArrowLeft') lbShow(lbIdx - 1); else if (e.key === 'ArrowRight') lbShow(lbIdx + 1); });
function gallery() {
  const items = LOVE.gallery || [];
  openModal('<h2>Your gifts</h2><div class="grid">' + items.map((it, i) =>
    '<button class="ph" data-i="' + i + '" aria-label="' + esc(it.caption || 'Photo ' + (i + 1)) + '"><img src="' + esc(it.src) + '" alt="' + esc(it.caption || '') + '" loading="lazy"><span>' + esc(it.caption || '') + '</span></button>').join('') + '</div>', { wide: true, noFocus: true });
  body.querySelectorAll('.ph').forEach(b => {
    const img = b.querySelector('img');
    img.addEventListener('error', () => { b.classList.add('empty'); img.remove(); b.querySelector('span').remove(); });
    b.onclick = () => { if (b.classList.contains('empty')) return; lbList = items.filter(it => it.src); lbShow(items.indexOf(items[+b.dataset.i])); lb.classList.add('open'); petalBurst(innerWidth / 2, innerHeight / 2, 8); };
  });
  petalBurst(innerWidth / 2, innerHeight * .3, 12);
}

/* ============================== make a wish ======================== */
function wish() {
  const saved = safe.get('lily-wish');
  openModal('<div class="wish"><h2>Make a wish</h2><textarea id="wt" maxlength="160" placeholder="' + esc(LOVE.wish.prompt) + '">' + esc(saved || '') + '</textarea>' +
    '<div class="row"><button class="bloom" id="bl" aria-label="Hold to bloom"><svg viewBox="0 0 108 108"><circle cx="54" cy="54" r="52"/></svg>Hold<br>to bloom</button></div><div class="msg" id="ms"></div></div>',
    { bottom: true, zoom: 1, noFocus: true });
  const bl = $('#bl'), ring = bl.querySelector('circle'), ms = $('#ms'); let holding = false, t0 = 0, done = false, raf = 0;
  const loop = now => {
    if (!holding) return;
    const p = Math.min(1, (now - t0) / 1800);
    ring.style.strokeDashoffset = 326.7 * (1 - p); fxs.hairT = 1 + p * 2.4; fxs.zoomT = 1 + p * .05;
    if (Math.random() < .5 + p) spark(innerWidth / 2 + rr(-170, 170), innerHeight * .55 + rr(-120, 120), { vy: rr(-1.6, -.4), vx: rr(-.4, .4), g: -.005 });
    if (p >= 1) return complete();
    raf = requestAnimationFrame(loop);
  };
  const complete = () => {
    holding = false; done = true; const w = $('#wt').value.trim(); if (w) safe.set('lily-wish', w);
    ms.textContent = LOVE.wish.done; fxs.hairT = 1; fxs.zoomT = 1; fxs.kick(2.4); fxs.spinV += 1.4;
    petalBurst(innerWidth / 2, innerHeight * .5, 40); for (let i = 0; i < 4; i++) setTimeout(() => firework(rr(FW * .2, FW * .8), rr(FH * .15, FH * .5)), i * 260);
    ring.style.strokeDashoffset = 0;
  };
  const down = e => { if (done) return; e.preventDefault(); holding = true; t0 = performance.now(); ms.textContent = ''; raf = requestAnimationFrame(loop); };
  const up = () => { if (done || !holding) return; holding = false; cancelAnimationFrame(raf); ring.style.strokeDashoffset = 326.7; fxs.hairT = 1; fxs.zoomT = 1; ms.textContent = 'Keep holding — let it bloom…'; };
  bl.addEventListener('pointerdown', down); addEventListener('pointerup', up); bl.addEventListener('pointerleave', up);
  bl.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !holding) down(e); }); bl.addEventListener('keyup', up);
}

/* ============================== the question ======================= */
function ask() {
  const A = LOVE.ask; let stopDodge = null;
  openModal('<div class="ask"><h2>♡</h2><div class="big">' + esc(A.intro) + '</div><div class="row"><button class="btn" id="nxt">' + esc(A.next) + '</button></div></div>', { onClose: () => { if (stopDodge) stopDodge(); } });
  $('#nxt').onclick = () => {
    petalBurst(innerWidth / 2, innerHeight * .45, 14);
    $('.ask').innerHTML = '<h2>So…</h2><div class="big">' + esc(A.question) + '</div><div class="row" id="ar"><button class="btn" id="yes">' + esc(A.yes) + '</button><button class="btn ghost nowrap" id="no">' + esc(A.no[0]) + '</button></div>';
    const no = $('#no'), yes = $('#yes'); let tries = 0, lx = innerWidth / 2, ly = innerHeight / 2;
    const dodge = () => {
      tries++; no.textContent = A.no[tries % A.no.length];
      const r = no.getBoundingClientRect(), w = r.width, h = r.height;
      if (no.parentNode !== document.body) {              // the card's blur traps fixed children, so hop out to <body>
        no.style.position = 'fixed'; no.style.left = r.left + 'px'; no.style.top = r.top + 'px'; no.style.margin = '0';
        document.body.appendChild(no); no.getBoundingClientRect();
      }
      const y = yes.getBoundingClientRect();
      let best = null, bd = -1;
      for (let k = 0; k < 40; k++) {                       // pick a spot far from the cursor and from "Yes"
        const x = rr(12, innerWidth - w - 12), t = rr(12, innerHeight - h - 12), cx = x + w / 2, cy = t + h / 2;
        const d = Math.hypot(cx - lx, cy - ly), overlap = x < y.right + 16 && x + w > y.left - 16 && t < y.bottom + 16 && t + h > y.top - 16;
        if (!overlap && d > bd) { bd = d; best = [x, t]; if (d > 260) break; }
      }
      best = best || [12, 12];
      no.style.position = 'fixed'; no.style.zIndex = 30; no.style.left = best[0] + 'px'; no.style.top = best[1] + 'px';
      heart(r.left + w / 2, r.top, {});
    };
    const near = e => {                                   // runs away whenever the cursor gets close
      lx = e.clientX; ly = e.clientY; const r = no.getBoundingClientRect();
      const dx = Math.max(r.left - lx, 0, lx - r.right), dy = Math.max(r.top - ly, 0, ly - r.bottom);
      if (Math.hypot(dx, dy) < 110) dodge();
    };
    addEventListener('pointermove', near);
    stopDodge = () => { removeEventListener('pointermove', near); no.remove(); };
    const block = e => { e.preventDefault(); e.stopPropagation(); lx = e.clientX || lx; ly = e.clientY || ly; dodge(); };
    no.addEventListener('pointerdown', block); no.addEventListener('click', block); no.addEventListener('focus', () => dodge());
    yes.onclick = () => {
      stopDodge();
      $('.ask').innerHTML = '<h2>Yes ♡</h2><div class="big">' + esc(A.reply) + '</div>';
      fxs.kick(3); fxs.spinV += 2; fxs.hairT = 1.6;
      petalBurst(innerWidth / 2, innerHeight * .5, 70);
      for (let n = 0; n < 9; n++) setTimeout(() => { firework(rr(FW * .1, FW * .9), rr(FH * .1, FH * .55)); for (let j = 0; j < 3; j++) heart(rr(0, FW), FH + 10, { vy: rr(-4, -2), s: rr(16, 32) }); }, n * 330);
    };
    setTimeout(() => yes.focus({ preventScroll: true }), 50);
  };
}

/* ================================ music ============================ */
/* ================================ music ============================ */
let audio = null, curSong = -1, playing = false, seeking = false;
const SONGS = () => LOVE.songs || [];
const fmt = s => isFinite(s) ? Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0') : '0:00';

function getAudio() {
  if (audio) return audio;
  audio = new Audio(); audio.preload = 'metadata';
  audio.volume = +(safe.get('lily-vol') ?? .7);
  audio.addEventListener('ended', () => playSong(curSong + 1));
  audio.addEventListener('play', () => { playing = true; refreshMusicUI(); });
  audio.addEventListener('pause', () => { playing = false; refreshMusicUI(); });
  audio.addEventListener('timeupdate', refreshTime);
  audio.addEventListener('loadedmetadata', refreshTime);
  audio.addEventListener('error', () => { playing = false; refreshMusicUI(); const n = $('#mnote'); if (n) n.textContent = 'Could not load that song — check the file name in config.js'; });
  return audio;
}
function refreshTime() {
  const a = audio, sk = $('#seek'); if (!a || !sk) return;
  if (!seeking) sk.value = a.duration ? (a.currentTime / a.duration) * 1000 : 0;
  $('#tc').textContent = fmt(a.currentTime); $('#td').textContent = fmt(a.duration);
}
function refreshMusicUI() {
  const b = $('#musicBtn'); b.classList.toggle('on', playing); b.querySelector('span').textContent = playing ? 'Music on' : 'Music';
  document.querySelectorAll('.song').forEach((el, i) => { el.classList.toggle('now', i === curSong); el.firstChild.textContent = i === curSong && playing ? '♪' : '▶'; });
  const mt = $('#mt'); if (mt) mt.textContent = playing ? '❚❚' : '▶';
  const np = $('#np'); if (np) np.textContent = curSong >= 0 ? SONGS()[curSong].title : 'Choose a song';
}
function playSong(i) {
  const list = SONGS(); if (!list.length) return;
  curSong = (i + list.length) % list.length;
  const a = getAudio(), n = $('#mnote'); if (n) n.textContent = '';
  a.src = list[curSong].src; a.play().catch(() => {}); refreshMusicUI();
}
function musicPanel() {
  const list = SONGS();
  openModal('<h2>Our Songs</h2>' + (list.length ?
    '<div class="songs">' + list.map((s, i) => '<button class="song" data-i="' + i + '"><span>▶</span>' + esc(s.title) + '</button>').join('') + '</div>' +
    '<div class="np" id="np"></div>' +
    '<div class="seekrow"><span id="tc">0:00</span><input type="range" id="seek" min="0" max="1000" value="0" aria-label="Seek"><span id="td">0:00</span></div>' +
    '<div class="ctl"><button id="mp">Prev</button><button id="mb">−10s</button><button id="mt" class="big" aria-label="Play or pause">▶</button><button id="mf">+10s</button><button id="mn">Next</button></div>' +
    '<div class="volrow"><span>Vol</span><input type="range" id="vol" min="0" max="100" aria-label="Volume"></div><div id="mnote"></div>'
    : '<p style="text-align:center">Add your songs in js/config.js</p>'), { bottom: true, zoom: 1, noFocus: true });
  if (!list.length) return;
  const a = getAudio(), sk = $('#seek'), vol = $('#vol');
  vol.value = Math.round(a.volume * 100);
  vol.oninput = () => { a.volume = vol.value / 100; safe.set('lily-vol', a.volume); };
  sk.addEventListener('pointerdown', () => seeking = true);
  sk.addEventListener('change', () => seeking = false);
  sk.addEventListener('input', () => { if (a.duration) a.currentTime = sk.value / 1000 * a.duration; $('#tc').textContent = fmt(a.currentTime); });
  $('#mb').onclick = () => { if (curSong >= 0) a.currentTime = Math.max(0, a.currentTime - 10); };
  $('#mf').onclick = () => { if (curSong >= 0 && a.duration) a.currentTime = Math.min(a.duration - .1, a.currentTime + 10); };
  $('#mp').onclick = () => { if (curSong >= 0 && a.currentTime > 3) a.currentTime = 0; else playSong((curSong < 0 ? 0 : curSong) - 1); };
  $('#mn').onclick = () => playSong(curSong + 1);
  $('#mt').onclick = () => { if (curSong < 0) playSong(0); else if (a.paused) a.play(); else a.pause(); };
  body.querySelectorAll('.song').forEach(el => el.onclick = () => playSong(+el.dataset.i));
  refreshMusicUI(); refreshTime();
}

/* ============================ midnight fireworks =================== */
const FWC = Object.assign({ auto: true, time: '00:00', date: '', sound: true,
  title: 'Happy Anniversary', message: " " }, LOVE.fireworks || {});
let showing = false, fwCtx = null;
const FWCOL = [['#ffd9e2', '#ff8fa8', '#f06b8c'], ['#fff3c4', '#f3d58a', '#ffffff'], ['#ffb3c6', '#d2123f', '#ffd9e2'], ['#ffffff', '#f3d58a', '#ffb3c6']];

function unlockAudio() {                     // browsers only allow sound after she has touched the page once
  if (!FWC.sound) return;
  try { fwCtx = fwCtx || new (window.AudioContext || window.webkitAudioContext)(); fwCtx.resume(); } catch (e) {}
}
addEventListener('pointerdown', unlockAudio, { once: true });
function boom(vol) {                         // soft low "thump" for each burst
  if (!FWC.sound || !fwCtx || fwCtx.state !== 'running') return;
  try {
    const len = fwCtx.sampleRate * .5, buf = fwCtx.createBuffer(1, len, fwCtx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    const src = fwCtx.createBufferSource(), lp = fwCtx.createBiquadFilter(), gn = fwCtx.createGain();
    src.buffer = buf; lp.type = 'lowpass'; lp.frequency.value = 420; gn.gain.value = vol || .3;
    src.connect(lp); lp.connect(gn); gn.connect(fwCtx.destination); src.start();
  } catch (e) {}
}

function burstAt(x, y, kind, cols) {
  const sc = Math.max(.6, Math.min(1.3, Math.min(FW, FH) / 700));
  const mk = (vx, vy, o) => spark(x, y, Object.assign({ vx: vx * sc, vy: vy * sc, c: pick(cols), s: rr(1.6, 3.2), max: rr(70, 120), g: .02 }, o));
  if (kind === 'heart' || kind === 'bigheart') {
    const k = kind === 'bigheart' ? .36 : .21;
    for (let i = 0; i < 100; i++) {
      const t = i / 100 * 6.2832;
      mk(16 * Math.pow(Math.sin(t), 3) * k, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * k, { g: .012, max: rr(95, 130), c: cols[0] });
    }
  } else if (kind === 'ring') {
    for (let i = 0; i < 64; i++) { const a = i / 64 * 6.2832; mk(Math.cos(a) * 3.6, Math.sin(a) * 3.6, { g: .015 }); }
  } else if (kind === 'willow') {
    for (let i = 0; i < 80; i++) { const a = rr(0, 6.2832), v = rr(1, 3.4); mk(Math.cos(a) * v, Math.sin(a) * v, { g: .045, max: rr(110, 170), c: cols[1] }); }
  } else {                                   // peony
    for (let i = 0; i < 100; i++) { const a = rr(0, 6.2832), v = rr(.8, 4.8); mk(Math.cos(a) * v, Math.sin(a) * v, {}); }
  }
  boom(kind === 'bigheart' ? .5 : .3);
}
function rocket(x, y, kind, cols) {
  const x0 = x + rr(-60, 60), y0 = FH + 10, dur = rr(750, 1050), t0 = performance.now();
  (function up(now) {
    const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 2.2);
    spark(x0 + (x - x0) * e, y0 + (y - y0) * e, { vx: rr(-.3, .3), vy: rr(.3, 1.2), s: rr(1, 2), c: '#ffe9b0', max: rr(14, 26), g: .02 });
    if (p < 1) requestAnimationFrame(up); else burstAt(x, y, kind, cols);
  })(t0);
}

const fwBanner = document.createElement('div'); fwBanner.id = 'fwBanner';
fwBanner.innerHTML = '<div class="t"></div><div class="m"></div>'; document.body.appendChild(fwBanner);

function grandShow() {
  if (showing) return; showing = true; unlockAudio();
  closeModal(); if (typeof lbClose === 'function') lbClose();           // clear anything covering the sky
  fc.classList.add('show');
  fwBanner.querySelector('.t').textContent = FWC.title; fwBanner.querySelector('.m').textContent = FWC.message; fwBanner.classList.add('on');
  fxs.kick(2.4); fxs.spinV += 1.4; fxs.hairT = 1.6;
  const at = (ms, fn) => setTimeout(fn, ms), kinds = ['peony', 'heart', 'ring', 'willow', 'peony', 'heart', 'ring'];
  for (let i = 0; i < 24; i++) at(500 + i * 480 + rr(0, 220), () => rocket(rr(FW * .12, FW * .88), rr(FH * .14, FH * .52), kinds[i % kinds.length], pick(FWCOL)));
  at(13200, () => {                                                      // finale
    for (let i = 0; i < 9; i++) at(i * 120, () => rocket(FW * (.1 + i * .1), rr(FH * .15, FH * .45), pick(['peony', 'willow', 'ring']), pick(FWCOL)));
    rocket(FW / 2, FH * .34, 'bigheart', FWCOL[0]); petalBurst(FW / 2, FH * .4, 60);
  });
  at(17500, () => fwBanner.classList.remove('on'));
  at(19000, () => { fc.classList.remove('show'); showing = false; fxs.hairT = 1; });
}
$('#fwBtn').addEventListener('click', () => {
  if (!showing) grandShow();
  else rocket(rr(FW * .15, FW * .85), rr(FH * .15, FH * .5), pick(['peony', 'heart', 'ring', 'willow']), pick(FWCOL));   // press again for extra bursts
});

let lastDay = '';
function checkMidnight() {
  if (!FWC.auto) return;
  const n = new Date(), hm = FWC.time.split(':').map(Number);
  if (n.getHours() !== hm[0] || n.getMinutes() !== hm[1]) return;
  const day = n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0');
  if ((FWC.date && FWC.date !== day) || lastDay === day) return;
  lastDay = day; grandShow();
}
setInterval(checkMidnight, 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) checkMidnight(); });
/* ============================== wiring ============================= */
const ACT = { gallery, wish, ask, music: musicPanel };
document.querySelectorAll('#dock button').forEach(b => b.addEventListener('click', () => { $('#hint').style.display = 'none'; ACT[b.dataset.act](); }));
})();
