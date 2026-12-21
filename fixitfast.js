/* Fix It Fast: a short game on why the same problems keep coming back. (c) 2026 GSST */
(function () {
  var root = document.getElementById('fif');
  if (!root) return;
  var stage = root.querySelector('.fif-stage');
  var svg = root.querySelector('svg');
  var card = root.querySelector('.fif-card');
  var info = root.querySelector('.fif-info');
  var NS = 'http://www.w3.org/2000/svg';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var G = 330; // ground line
  var HOLES = [270, 440, 610, 780];
  var ISSUES = ['Missed deadline', 'Complaint', 'Overspend', 'Staff leaving', 'Rework', 'Low morale',
    'Late report', 'Errors', 'Escalation', 'Delays', 'Backlog', 'Burnout'];
  var LEADERS = [
    { skin: '#f5d1b3', hair: '#58534f', style: 'short', glasses: true, tie: '#8c1f1f', suit: '#263352' },
    { skin: '#cc9973', hair: '#4d2e1a', style: 'bob', glasses: false, tie: null, suit: '#2e385c' },
    { skin: '#eec79e', hair: '#141212', style: 'side', glasses: false, tie: '#cc801a', suit: '#212b45' }
  ];
  var PARTS = {
    hub: { t: 'The system', q: 'These problems are linked below the surface. Changing the leader leaves the links in place. What connects the problems you keep fixing?' },
    mr: { t: 'Measures and rewards', q: 'Fixing a problem is visible and praised; preventing one often goes unnoticed. What does your organisation reward: fixing problems, or preventing them?' },
    inf: { t: 'Information flows', q: 'News of a problem often arrives late, filtered, or not at all. Who sees a problem first, and how long does it take to reach someone who could prevent it?' },
    de: { t: 'Delays', q: 'A decision today may show its effects months later, somewhere else. Which of today\u2019s problems began with a decision made long ago?' },
    be: { t: 'Beliefs', q: '\u201cA good leader fixes problems fast.\u201d Beliefs like this shape where attention goes. What do people here believe about how problems should be handled?' }
  };

  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  // ---------- scenery ----------
  var defs = el('defs', {}, svg);
  defs.innerHTML =
    '<linearGradient id="fif-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6ba8e5"/><stop offset="1" stop-color="#dcedf7"/></linearGradient>' +
    '<linearGradient id="fif-soil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6e4a29"/><stop offset="1" stop-color="#3a2414"/></linearGradient>' +
    '<radialGradient id="fif-glow"><stop offset="0" stop-color="#ffbf4d" stop-opacity=".55"/><stop offset="1" stop-color="#ffa030" stop-opacity="0"/></radialGradient>';
  el('rect', { x: 0, y: 0, width: 960, height: G, fill: 'url(#fif-sky)' }, svg);
  var sky = el('g', { 'aria-hidden': 'true' }, svg);
  [[90, 70, 1], [420, 50, .8], [640, 95, 1.1]].forEach(function (c) {
    var g = el('g', { 'class': 'fif-cloud', transform: 'translate(' + c[0] + ' ' + c[1] + ') scale(' + c[2] + ')' }, sky);
    [[0, 0, 26], [32, -12, 32], [66, 0, 26], [34, 10, 28]].forEach(function (p) { el('circle', { cx: p[0], cy: p[1], r: p[2], fill: '#fff', opacity: .92 }, g); });
  });
  var x = -10, seed = 3;
  function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
  while (x < 970) {
    var w = 40 + rnd() * 60, h = 60 + rnd() * 120;
    el('rect', { x: x, y: G - 30 - h, width: w, height: h + 30, fill: '#9eb3cc' }, sky);
    for (var wy = G - 20 - h; wy < G - 40; wy += 18) for (var wx = x + 8; wx < x + w - 10; wx += 15) el('rect', { x: wx, y: wy, width: 6, height: 8, fill: '#fff', opacity: .35 }, sky);
    x += w + 4 + rnd() * 24;
  }
  for (var i = 0; i < 10; i++) {
    var tx = i * 100 + rnd() * 40, th = 30 + rnd() * 24;
    el('rect', { x: tx - 4, y: G - 20 - th * .4, width: 8, height: th * .4 + 20, fill: '#6b4d2e' }, sky);
    el('circle', { cx: tx, cy: G - 22 - th * .6, r: th * .55, fill: '#4d8c40' }, sky);
  }
  el('rect', { x: 0, y: G - 28, width: 960, height: 34, fill: '#6aa63e' }, svg);
  el('rect', { x: 0, y: G, width: 960, height: 300, fill: 'url(#fif-soil)' }, svg);
  el('rect', { x: 0, y: G - 4, width: 960, height: 12, fill: '#548f2e' }, svg);
  for (i = 0; i < 60; i++) el('circle', { cx: rnd() * 960, cy: G + 30 + rnd() * 260, r: 2 + rnd() * 5, fill: '#1f1208', opacity: .3 }, svg);

  // ---------- network (hidden until reveal) ----------
  var net = el('g', { 'class': 'fif-net', 'aria-hidden': 'true' }, svg);
  var hub = [525, 480];
  var nodes = { mr: [190, 420, 'medal'], inf: [850, 420, 'info'], de: [250, 560, 'clock'], be: [790, 560, 'belief'] };
  var tun = el('g', { fill: 'none', 'stroke-linecap': 'round' }, net);
  var paths = [];
  HOLES.forEach(function (hx) {
    paths.push('M' + hx + ' ' + (G + 10) + 'C' + hx + ' ' + (G + 80) + ' ' + (hub[0] + (hx - hub[0]) * .3) + ' ' + (hub[1] - 110) + ' ' + (hub[0] + (hx - hub[0]) * .12) + ' ' + (hub[1] - 36));
  });
  Object.keys(nodes).forEach(function (k) {
    var n = nodes[k], mx = (hub[0] + n[0]) / 2;
    paths.push('M' + hub[0] + ' ' + hub[1] + 'C' + mx + ' ' + hub[1] + ' ' + mx + ' ' + n[1] + ' ' + n[0] + ' ' + n[1]);
  });
  [[18, '#ffa030', .18], [9, '#ffb84d', .35], [3.5, '#ffe2a6', .95]].forEach(function (s) {
    paths.forEach(function (d) { el('path', { d: d, stroke: s[1], 'stroke-width': s[0], opacity: s[2] }, tun); });
  });
  var sparks = el('g', {}, net);
  if (!reduce) paths.slice(0, HOLES.length).forEach(function (d, j) {
    for (var k = 0; k < 2; k++) {
      var c = el('circle', { r: 5, fill: '#fff3cc' }, sparks);
      var m = el('animateMotion', { dur: '2.2s', repeatCount: 'indefinite', begin: (-(j * .5 + k * 1.1)) + 's', keyPoints: '1;0', keyTimes: '0;1', calcMode: 'linear', path: d }, c);
    }
  });
  function iconMarkup(kind) {
    var s = '<g fill="none" stroke="#ffc24d" stroke-width="3.5" stroke-linecap="round">';
    if (kind === 'medal') s += '<path d="M-11 -18L-3 -2M11 -18L3 -2"/><circle cx="0" cy="8" r="9" fill="#ffc24d"/>';
    if (kind === 'info') s += '<circle cx="0" cy="-12" r="3.5" fill="#ffc24d" stroke="none"/><path d="M0 -3V16"/>';
    if (kind === 'clock') s += '<circle r="15"/><path d="M0 0V-9M0 0L7 3"/>';
    if (kind === 'belief') s += '<ellipse cx="2" cy="-3" rx="15" ry="11"/><circle cx="-11" cy="13" r="3" fill="#ffc24d"/><circle cx="-16" cy="19" r="2" fill="#ffc24d"/>';
    if (kind === 'loop') s += '<path d="M14 -9A16 16 0 1 0 15 7"/><path d="M8 -16L15 -8L5 -5" fill="#ffc24d"/>';
    return s + '</g>';
  }
  function part(key, x, y, kind, label, r) {
    var g = el('g', { 'class': 'fif-part', transform: 'translate(' + x + ' ' + y + ')', tabindex: '-1', role: 'button', 'data-k': key, 'aria-label': label }, net);
    el('circle', { r: r * 2.1, fill: 'url(#fif-glow)' }, g);
    el('circle', { r: r, fill: '#1c2947', stroke: '#ffc24d', 'stroke-width': 3 }, g);
    g.insertAdjacentHTML('beforeend', iconMarkup(kind));
    var t = el('text', { y: r + 26, 'text-anchor': 'middle', 'class': 'fif-plabel' }, g);
    t.textContent = label;
    return g;
  }
  var partEls = [part('hub', hub[0], hub[1], 'loop', 'The system', 32)];
  Object.keys(nodes).forEach(function (k) { partEls.push(part(k, nodes[k][0], nodes[k][1], nodes[k][2], PARTS[k].t, 27)); });

  // ---------- holes and moles ----------
  var holes = HOLES.map(function (hx, i) {
    var g = el('g', { 'class': 'fif-hole', role: 'button', tabindex: '-1', 'aria-label': 'Hole ' + (i + 1) + ', empty' }, svg);
    el('rect', { x: hx - 85, y: G - 210, width: 170, height: 232, fill: 'transparent' }, g);
    el('ellipse', { 'class': 'fif-rim', cx: hx, cy: G + 2, rx: 52, ry: 16, fill: '#64401f' }, g);
    el('ellipse', { cx: hx, cy: G + 2, rx: 37, ry: 11, fill: '#170d06' }, g);
    var clip = el('clipPath', { id: 'fif-c' + i }, defs);
    el('rect', { x: hx - 110, y: G - 240, width: 220, height: 242 }, clip);
    var wrap = el('g', { 'clip-path': 'url(#fif-c' + i + ')' }, g);
    var m = el('g', { 'class': 'fif-mole', transform: 'translate(' + hx + ' ' + (G + 200) + ')' }, wrap);
    // sign
    el('path', { d: 'M18 -70V-20', stroke: '#73501f', 'stroke-width': 6 }, m);
    var sg = el('rect', { x: -70, y: -124, width: 160, height: 40, rx: 6, fill: '#eed6a8', stroke: '#8c6130', 'stroke-width': 2.5 }, m);
    var st = el('text', { x: 10, y: -97, 'text-anchor': 'middle', 'class': 'fif-sign' }, m);
    // body
    el('rect', { x: -30, y: -80, width: 60, height: 100, rx: 28, fill: '#54402e' }, m);
    el('rect', { x: -16, y: -44, width: 32, height: 58, rx: 15, fill: '#8c6e57' }, m);
    [-11, 11].forEach(function (dx) {
      el('circle', { cx: dx, cy: -58, r: 8, fill: '#fff' }, m);
      el('circle', { cx: dx, cy: -57, r: 4, fill: '#120d0a' }, m);
    });
    el('ellipse', { cx: 0, cy: -45, rx: 7, ry: 5, fill: '#eb8c99' }, m);
    var burst = el('path', { 'class': 'fif-burst', d: starPath(hx, G - 50), fill: '#ffd24d', opacity: 0 }, g);
    return { g: g, m: m, sign: sg, st: st, x: hx, up: false, label: '', burst: burst, timer: null };
  });
  function starPath(cx, cy) {
    var d = '';
    for (var a = 0; a < 16; a++) {
      var r = a % 2 ? 26 : 62, ang = a * Math.PI / 8;
      d += (a ? 'L' : 'M') + (cx + Math.cos(ang) * r).toFixed(1) + ' ' + (cy + Math.sin(ang) * r * .7).toFixed(1);
    }
    return d + 'Z';
  }

  // ---------- leader ----------
  var leaderLayer = el('g', {}, svg);
  function leaderMarkup(d) {
    var top = '<path d="M-30 -236A30 30 0 0 1 30 -236Z" fill="' + d.hair + '"/>';
    var hair = top;
    if (d.style === 'bob') hair += '<rect x="-34" y="-244" width="13" height="42" rx="6" fill="' + d.hair + '"/><rect x="21" y="-244" width="13" height="42" rx="6" fill="' + d.hair + '"/>';
    else if (d.style === 'side') hair += '<path d="M-29 -242C-10 -266 18 -258 31 -238L29 -254Z" fill="' + d.hair + '"/>';
    else hair += '<circle cx="-24" cy="-232" r="6" fill="#8c8986"/><circle cx="24" cy="-232" r="6" fill="#8c8986"/>';
    var glasses = d.glasses ? '<g fill="none" stroke="#1a1412" stroke-width="2.5"><rect x="-20" y="-245" width="18" height="14" rx="5"/><rect x="2" y="-245" width="18" height="14" rx="5"/></g>' : '';
    var tie = d.tie ? '<path d="M-4 -198H4L3 -170L0 -164L-3 -170Z" fill="' + d.tie + '"/>' : '';
    return '<g stroke-linecap="round">' +
      '<path d="M-12 -90L-17 -8M12 -90L17 -8" stroke="#1f2333" stroke-width="18"/>' +
      '<rect x="-26" y="-14" width="26" height="11" rx="5" fill="#0d0d10"/><rect x="6" y="-14" width="26" height="11" rx="5" fill="#0d0d10"/>' +
      '<rect x="-32" y="-202" width="64" height="116" rx="20" fill="' + d.suit + '"/>' +
      '<path d="M-11 -200H11L0 -162Z" fill="#f7f7fa"/>' + tie +
      '<rect x="-7" y="-214" width="14" height="14" fill="' + d.skin + '"/>' +
      '<circle cx="0" cy="-238" r="28" fill="' + d.skin + '"/>' + hair + glasses +
      '<circle cx="-10" cy="-238" r="3.4" fill="#1a1412"/><circle cx="10" cy="-238" r="3.4" fill="#1a1412"/>' +
      '<path class="fif-mouth" d="M-7 -222H7" stroke="#1a1412" stroke-width="3" fill="none"/>' +
      '<g transform="translate(16 -182)"><g class="fif-armr">' +
      '<path d="M0 0H48" stroke="' + d.suit + '" stroke-width="17"/><circle cx="54" cy="0" r="9" fill="' + d.skin + '"/>' +
      '<path d="M54 0H140" stroke="#80521f" stroke-width="9"/><rect x="128" y="-30" width="40" height="60" rx="9" fill="#bf8c4a"/>' +
      '</g></g></g>';
  }
  var leaderG = null, leaderN = 0;
  function showLeader(n, from) {
    var g = el('g', { 'class': 'fif-leader', transform: 'translate(' + (from === 'right' ? 1100 : 120) + ' ' + (G - 2) + ') scale(.82)' }, leaderLayer);
    g.innerHTML = leaderMarkup(LEADERS[n]);
    var tag = el('g', {}, g);
    el('rect', { x: -46, y: -306, width: 92, height: 28, rx: 14, fill: LEADERS[n].suit }, tag);
    var tt = el('text', { x: 0, y: -286, 'text-anchor': 'middle', 'class': 'fif-tag' }, tag); tt.textContent = 'Leader ' + (n + 1);
    leaderG = g; leaderN = n;
    if (from === 'right') {
      requestAnimationFrame(function () { requestAnimationFrame(function () { g.setAttribute('transform', 'translate(120 ' + (G - 2) + ') scale(.82)'); }); });
    }
  }
  function dismissLeader() {
    var old = leaderG; if (!old) return;
    old.classList.add('fif-tired');
    old.setAttribute('transform', 'translate(-200 ' + (G - 2) + ') scale(.82)');
    setTimeout(function () { if (old.parentNode) old.parentNode.removeChild(old); }, reduce ? 0 : 1300);
  }
  function swing() {
    if (!leaderG || reduce) return;
    leaderG.classList.remove('fif-swing'); void leaderG.getBBox(); leaderG.classList.add('fif-swing');
  }

  // ---------- scoreboard ----------
  var sb = el('g', { 'class': 'fif-board', 'aria-hidden': 'true' }, svg);
  el('rect', { x: 700, y: 22, width: 236, height: 84, rx: 10, fill: '#161b22', stroke: '#737a85', 'stroke-width': 3 }, sb);
  var t1 = el('text', { x: 716, y: 56, 'class': 'fif-board-t' }, sb); t1.textContent = 'Problems fixed:';
  var scoreT = el('text', { x: 918, y: 56, 'text-anchor': 'end', 'class': 'fif-board-n' }, sb); scoreT.textContent = '0';
  var t2 = el('text', { x: 716, y: 92, 'class': 'fif-board-t' }, sb); t2.textContent = 'Still appearing:';
  el('rect', { x: 862, y: 72, width: 58, height: 26, rx: 6, fill: '#c22924' }, sb);
  var yes = el('text', { x: 891, y: 91, 'text-anchor': 'middle', 'class': 'fif-board-y' }, sb); yes.textContent = 'YES';
  var bar = el('rect', { x: 700, y: 112, width: 236, height: 6, rx: 3, fill: '#ffc24d' }, svg);

  // ---------- game flow ----------
  var score = 0, running = false, roundEnd = 0, spawnT = null, issueI = 0, tick = null;
  function setCard(html) { card.innerHTML = html; card.hidden = false; var b = card.querySelector('button'); if (b) b.focus({ preventScroll: true }); }
  function hideCard() { card.hidden = true; }

  function pop() {
    if (!running) return;
    var free = holes.filter(function (h) { return !h.up; });
    if (free.length) {
      var h = free[Math.floor(Math.random() * free.length)];
      h.label = ISSUES[issueI++ % ISSUES.length];
      h.st.textContent = h.label;
      var w = Math.max(120, h.label.length * 11 + 30);
      h.sign.setAttribute('width', w); h.sign.setAttribute('x', 10 - w / 2);
      h.up = true;
      h.m.setAttribute('transform', 'translate(' + h.x + ' ' + G + ')');
      h.g.setAttribute('tabindex', '0');
      h.g.setAttribute('aria-label', h.label + '. Press to fix.');
      var left = roundEnd - Date.now();
      var stay = 1100 + Math.max(0, left / 15000) * 700;
      h.timer = setTimeout(function () { sink(h); }, reduce ? stay + 900 : stay);
    }
    var left2 = roundEnd - Date.now();
    var gap = 520 + Math.max(0, left2 / 15000) * 600;
    spawnT = setTimeout(pop, reduce ? gap + 500 : gap);
  }
  function sink(h) {
    clearTimeout(h.timer); h.up = false;
    h.m.setAttribute('transform', 'translate(' + h.x + ' ' + (G + 200) + ')');
    h.g.setAttribute('tabindex', '-1');
    h.g.setAttribute('aria-label', 'Hole ' + (HOLES.indexOf(h.x) + 1) + ', empty');
  }
  function hit(h) {
    if (!h.up || !running) return;
    score++; scoreT.textContent = score;
    swing();
    if (!reduce) { h.burst.classList.remove('fif-boom'); void h.burst.getBBox(); h.burst.classList.add('fif-boom'); }
    sink(h);
  }
  holes.forEach(function (h) {
    h.g.addEventListener('pointerdown', function (e) { e.preventDefault(); hit(h); });
    h.g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit(h); } });
  });

  function startRound(n) {
    hideCard();
    score = 0; scoreT.textContent = '0';
    running = true; roundEnd = Date.now() + 15000;
    root.classList.add('fif-playing');
    clearInterval(tick);
    tick = setInterval(function () {
      var left = Math.max(0, roundEnd - Date.now());
      bar.setAttribute('width', 236 * left / 15000);
      if (!left) endRound(n);
    }, 100);
    setTimeout(pop, 400);
  }
  function endRound(n) {
    running = false; clearInterval(tick); clearTimeout(spawnT);
    root.classList.remove('fif-playing');
    holes.forEach(sink);
    if (n === 0) {
      setCard('<p class="fif-q">You fixed <strong>' + score + '</strong> problems. Did they stop coming?</p>' +
        '<p>Perhaps a different leader would do better.</p>' +
        '<button type="button" class="btn btn-primary" data-act="lead2">Try a new leader</button>');
    } else {
      setCard('<p class="fif-q">A new leader fixed <strong>' + score + '</strong> problems. The problems kept coming.</p>' +
        '<p>Same result with a different leader. What might be causing this?</p>' +
        '<button type="button" class="btn btn-primary" data-act="reveal">Look below the surface</button>');
    }
  }
  function reveal() {
    hideCard();
    root.classList.add('fif-revealed');
    partEls.forEach(function (p) { p.setAttribute('tabindex', '0'); p.removeAttribute('aria-hidden'); });
    net.removeAttribute('aria-hidden');
    info.hidden = false;
    info.innerHTML = '<p class="fif-q">Below the surface, the problems are linked.</p><p>Click or tap each part to explore it. Start with <strong>The system</strong> in the middle.</p>';
    var seen = {};
    function show(k) {
      seen[k] = true;
      partEls.forEach(function (p) { p.classList.toggle('fif-on', p.getAttribute('data-k') === k); });
      var done = Object.keys(seen).length >= 2;
      info.innerHTML = '<p class="fif-q">' + PARTS[k].t + '</p><p>' + PARTS[k].q + '</p>' +
        (done ? '<div class="fif-end"><p class="fif-q">What would you look at before you swing again?</p>' +
          '<div class="actions"><a class="btn btn-primary" href="#world">See how one change ripples</a>' +
          '<a class="btn btn-ghost" href="model.html">Try the five questions</a>' +
          '<button type="button" class="btn btn-ghost" data-act="again">Play again</button></div></div>' : '');
    }
    partEls.forEach(function (p) {
      p.addEventListener('click', function () { show(p.getAttribute('data-k')); });
      p.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(p.getAttribute('data-k')); } });
    });
    partEls[0].focus({ preventScroll: true });
  }
  function reset() {
    root.classList.remove('fif-revealed');
    partEls.forEach(function (p) { p.setAttribute('tabindex', '-1'); p.classList.remove('fif-on'); });
    info.hidden = true;
    leaderLayer.innerHTML = ''; leaderG = null;
    showLeader(0);
    issueI = 0;
    startRound(0);
  }
  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b) return;
    var a = b.getAttribute('data-act');
    if (a === 'play') startRound(0);
    if (a === 'lead2') { hideCard(); dismissLeader(); setTimeout(function () { showLeader(1, 'right'); setTimeout(function () { startRound(1); }, reduce ? 0 : 1300); }, reduce ? 0 : 600); }
    if (a === 'reveal') reveal();
    if (a === 'again') reset();
  });

  showLeader(0);
  setCard('<p class="fif-q">Problems keep popping up.</p><p>Click or tap each one to fix it. You have 15 seconds.</p>' +
    '<button type="button" class="btn btn-primary" data-act="play">Play</button>');
  card.querySelector('button').blur();
})();
