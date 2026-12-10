// Plug4Picks site (Dec 2026): live record, Beehiiv sign-up boxes, pinned scroll scenes, Free Guides & Tools.
(function () {
  'use strict';
  var RECORD_URL = 'https://plug4picks-props.vercel.app/api/public/record';
  var BEEHIIV_FORM = 'adcc6931-ad84-445c-bff9-58f6c826180f';
  var clamp = function (v) { return Math.max(0, Math.min(1, v)); };
  var ease = function (t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- Email boxes: Beehiiv's own form, so every sign-up lands on the list and gets the welcome email
  $$('[data-signup]').forEach(function (box) {
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://subscribe-forms.beehiiv.com/v3/loader.js';
    s.setAttribute('data-beehiiv-form', BEEHIIV_FORM);
    box.appendChild(s);
  });

  // ---- Live record (updates every morning at 7:00 AM PT; the numbers already on the page are the fallback)
  var sign = function (n, d) { return (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n).toFixed(d); };
  function fill(key, text, n) {
    $$('[data-r="' + key + '"]').forEach(function (el) {
      el.textContent = text;
      if (n !== undefined) { el.classList.toggle('down', n < 0); }
    });
  }
  function show(side, r) {
    if (!r) return;
    fill(side + '.wl', r.w + '–' + r.l + (r.p ? '–' + r.p : ''));
    if (r.roi != null) fill(side + '.roi', sign(r.roi, 1) + '% ROI', r.roi);
    if (r.winPct != null) fill(side + '.win', r.winPct.toFixed(1) + '%');
    if (r.units != null) fill(side + '.units', sign(r.units, 2) + 'u', r.units);
    if (r.clv != null) fill(side + '.clv', sign(r.clv, 1) + '%', r.clv);
    fill(side + '.count', r.graded + ' graded');
  }
  if ($$('[data-r]').length && window.fetch) {
    fetch(RECORD_URL, { mode: 'cors' }).then(function (res) { return res.ok ? res.json() : null; }).then(function (d) {
      if (!d || !d.vip) return;
      show('vip', d.vip); show('free', d.free);
      showPicks(d.vipPicks);
      if (d.updatedLabel) fill('stamp', 'Last updated ' + d.updatedLabel);
    }).catch(function () {});
  }


  // ---- Every VIP pick, graded: finished games only, from the same 7 AM PT feed as the record
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function showPicks(list) {
    var box = document.getElementById('pickRows');
    if (!box || !list || !list.length) return;
    var sec = document.getElementById('picks'); if (sec) sec.hidden = false;
    var day = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', month: 'short', day: 'numeric' });
    var sport = { SOCCER: 'Soccer' };
    box.innerHTML = list.map(function (p) {
      var u = (+p.units) + 'u';
      return '<div class="prow" role="listitem"><span class="dt">' + day.format(new Date(p.kickoff)) + '<small>' + esc(sport[p.sport] || p.sport) + '</small></span>' +
        '<span class="gm">' + esc(p.matchup) + '<span class="pk" data-u="' + u + '">' + esc(p.pick) + (p.odds != null ? ' (' + (p.odds > 0 ? '+' : '') + p.odds + ')' : '') + '</span></span>' +
        '<span class="un num">' + u + '</span><span class="res ' + esc(p.result) + '" aria-label="' + ({ W: 'Win', L: 'Loss', P: 'Push' }[p.result] || p.result) + '">' + esc(p.result) + '</span></div>';
    }).join('');
  }

  // ---- Pinned scroll scenes (desktop only; phones get the stacked version)
  var hero = document.getElementById('hero');
  var rec = document.getElementById('record');
  // An optional scroll box (#sc) lets a preview run the scenes inside a fixed-height frame; the live site scrolls the window.
  var SC = document.getElementById('sc');
  function progress(el, vh) { var r = el.getBoundingClientRect(); var top0 = SC ? SC.getBoundingClientRect().top : 0; return clamp(-(r.top - top0) / (r.height - vh)); }
  function fit(stage, vw, vh) {
    var mob = vw <= 900;
    var h = Number(stage.getAttribute(mob ? 'data-fit-m' : 'data-fit')) || 800;
    var w = mob ? 360 : 1160;
    var s = Math.min(mob ? 1.15 : 1, (vw - (mob ? 24 : 48)) / w, (vh - (mob ? 24 : 40)) / h);
    stage.style.transform = 'scale(' + s + ')';
    stage.style.marginTop = Math.max(0, (vh - h * s) / 2) + 'px';
  }
  function setStyle(el, o) { if (el) for (var k in o) el.style[k] = o[k]; }
  function heroFrame(p) {
    var t = ease(clamp(p / .22));
    var size, left, top;
    if (MOB) { size = lerp(220, 120, t); left = 180 - size / 2; top = lerp(10, 0, t); }
    else { size = lerp(440, 340, t); left = lerp(580 - 220, 820, t); top = lerp(90, 130, t); }
    var copy = hero.querySelector('.hero-copy');
    if (copy) copy.style.top = MOB ? lerp(250, 150, t) + 'px' : '';
    setStyle(hero.querySelector('[data-hero="logo"]'), { width: size + 'px', height: size + 'px', left: left + 'px', top: top + 'px', borderRadius: size * .14 + 'px' });
    var hs = size * 2;
    setStyle(hero.querySelector('[data-hero="halo"]'), { width: hs + 'px', height: hs + 'px', left: (left + size / 2 - hs / 2) + 'px', top: (top + size / 2 - hs / 2) + 'px' });
    setStyle(hero.querySelector('[data-hero="cue"]'), { opacity: String(1 - clamp(p / .1)) });
    var at = [.24, .34, .44, .54];
    $$('[data-step]', hero).forEach(function (el) {
      var st = +el.getAttribute('data-step');
      var k = MOB && st === 0 ? 1 : clamp((p - at[st]) / .08);
      setStyle(el, { opacity: String(k), transform: 'translateY(' + (1 - k) * 24 + 'px)', pointerEvents: k > .5 ? 'auto' : 'none' });
    });
  }
  var ROW_TOP = [110, 200, 290, 390];
  var ROW_TOP_M = [52, 134, 234, 326];
  var MOB = false;
  function recFrame(p) {
    var m = ease(clamp((p - .12) / .3));
    var q = function (sel) { return rec.querySelector('[data-rec="' + sel + '"]'); };
    if (MOB) {
      setStyle(q('vip'), { left: '0px', width: lerp(360, 176, m) + 'px', top: '0px', height: lerp(214, 452, m) + 'px' });
      setStyle(q('free'), { left: lerp(0, 184, m) + 'px', width: lerp(360, 176, m) + 'px', top: lerp(234, 0, m) + 'px', height: lerp(214, 452, m) + 'px' });
      setStyle(rec.querySelector('.vip-cta'), { left: '0px', width: '176px' });
      setStyle(rec.querySelector('.free-cta'), { left: '184px', width: '176px' });
    } else {
      setStyle(q('vip'), { left: lerp(0, 270, m) + 'px', width: lerp(560, 430, m) + 'px', top: '0px', height: '520px' });
      setStyle(q('free'), { left: lerp(600, 730, m) + 'px', width: lerp(560, 430, m) + 'px', top: '0px', height: '520px' });
      setStyle(rec.querySelector('.vip-cta'), { left: '270px', width: '430px' });
      setStyle(rec.querySelector('.free-cta'), { left: '730px', width: '430px' });
    }
    var fade = 1 - clamp((p - .12) / .16);
    setStyle(q('vipRec'), { opacity: String(fade), visibility: fade ? 'visible' : 'hidden' });
    setStyle(q('freeRec'), { opacity: String(fade), visibility: fade ? 'visible' : 'hidden' });
    setStyle(q('headA'), { opacity: String(fade) });
    var hb = clamp((p - .26) / .1);
    setStyle(q('headB'), { opacity: String(hb), transform: 'translateY(' + (1 - hb) * 20 + 'px)' });
    for (var i = 0; i < 4; i++) {
      var k = clamp((p - (.42 + i * .07)) / .06);
      $$('[data-row="' + i + '"], [data-label="' + i + '"]', rec).forEach(function (el) {
        var pad = el.hasAttribute('data-label') && i > 0 ? 13 : 0;
        setStyle(el, { top: (MOB ? ROW_TOP_M[i] : ROW_TOP[i] + pad) + 'px', opacity: String(k), transform: 'translateY(' + (1 - k) * 16 + 'px)' });
      });
    }
    var fabEl = document.getElementById('fab');
    if (fabEl) fabEl.classList.toggle('hide-scene', MOB && p > .6 && p < 1);
    var c = clamp((p - .7) / .06);
    setStyle(q('ctas'), { opacity: String(c), pointerEvents: c > .5 ? 'auto' : 'none' });
  }
  function frame() {
    var vw = SC ? SC.clientWidth : window.innerWidth, vh = SC ? SC.clientHeight : window.innerHeight;
    if (SC) document.documentElement.style.setProperty('--vh', vh + 'px');
    MOB = vw <= 900;
    $$('.stage[data-fit]').forEach(function (s) { fit(s, vw, vh); });
    if (hero) heroFrame(reduce ? 1 : progress(hero, vh));
    if (rec) recFrame(reduce ? 1 : progress(rec, vh));
  }
  if (hero || rec) {
    var ticking = false;
    var onScroll = function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; frame(); }); } };
    document.addEventListener('scroll', onScroll, { passive: true, capture: true });
    window.addEventListener('resize', onScroll);
    frame();
  }

  // ---- Floating Free Picks button: hides while the Telegram card is on screen
  var fab = document.getElementById('fab'), social = document.getElementById('social');
  if (fab && social && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { es.forEach(function (e) { fab.classList.toggle('hide', e.isIntersecting); }); }, { threshold: .2 }).observe(social);
  }

  // ---- Free Guides & Tools: unit calculator and streak chart
  var calc = document.getElementById('calc');
  if (calc) {
    var input = document.getElementById('bankroll');
    var pct = 2;
    var COLORS = { 1: '#6EE898', 2: '#E8C467', 3: '#F87171' };
    var money = function (n) { return '$' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }); };
    var draw = function () {
      var bank = Math.max(0, Number(String(input.value).replace(/[^0-9.]/g, '')) || 0);
      document.getElementById('unit').textContent = money(Math.round(bank * pct) / 100);
      document.getElementById('unitNote').textContent = pct + '% of ' + money(bank);
      $$('.choice[data-pct]', calc).forEach(function (b) {
        var k = +b.getAttribute('data-pct');
        b.setAttribute('aria-pressed', String(k === pct));
        b.querySelector('[data-u]').textContent = money(Math.round(bank * k) / 100);
      });
      var svg = '<g stroke="rgba(255,235,200,.08)">';
      for (var g = 0; g <= 3; g++) svg += '<line x1="70" y1="' + (30 + g * 80) + '" x2="620" y2="' + (30 + g * 80) + '"/>';
      svg += '</g><g fill="rgba(245,239,227,.5)" font-size="12" font-family="JetBrains Mono, monospace">';
      for (g = 0; g <= 3; g++) svg += '<text x="0" y="' + (34 + g * 80) + '">' + money(Math.round(bank * (1 - g * .1))) + '</text>';
      svg += '</g>';
      [1, 2, 3].forEach(function (k) {
        var on = k === pct, y = 30 + k * 80;
        svg += '<polyline points="70,30 520,' + y + '" stroke="' + COLORS[k] + '" stroke-width="' + (on ? 4 : 2) + '" opacity="' + (on ? 1 : .3) + '" fill="none"/>';
        svg += '<text x="530" y="' + (y + 5) + '" fill="' + COLORS[k] + '" opacity="' + (on ? 1 : .45) + '" font-size="14" font-weight="700" font-family="JetBrains Mono, monospace">' + k + '% ' + money(Math.round(bank * (1 - k * .1))) + '</text>';
      });
      var chart = document.getElementById('streakChart');
      chart.innerHTML = svg;
      chart.setAttribute('aria-label', 'After ten straight losses at ' + pct + '% units, ' + money(Math.round(bank * (1 - pct * .1))) + ' is left');
      document.getElementById('streakNote').textContent = 'At ' + pct + '%, ten straight losses leave you ' + money(Math.round(bank * (1 - pct * .1))) + '. Bad streaks happen to every bettor. Small units keep you in the game.';
    };
    input.addEventListener('input', draw);
    $$('.choice[data-pct]', calc).forEach(function (b) { b.addEventListener('click', function () { pct = +b.getAttribute('data-pct'); draw(); }); });
    draw();
  }

  // ---- Risk a unit vs win a unit ledgers
  var led = document.getElementById('ledgers');
  if (led) {
    var WIN_BETS = [[-110,'W'],[-110,'W'],[-115,'L'],[-110,'W'],[-105,'W'],[-110,'L'],[-112,'W'],[-108,'W'],[-115,'L'],[-110,'W']];
    var LOSS_BETS = [[-110,'L'],[-110,'W'],[-115,'L'],[-110,'L'],[-105,'W'],[-110,'L'],[-112,'L'],[-108,'L'],[-115,'L'],[-110,'W']];
    var cash = function (n) { return (n > 0 ? '+' : n < 0 ? '−' : '') + '$' + Math.abs(n).toFixed(2); };
    var ledger = function (bets, mode) {
      var net = 0, risked = 0, w = 0, l = 0, rows = '';
      bets.forEach(function (b, i) {
        var odds = Math.abs(b[0]), win = b[1] === 'W';
        var stake = mode === 'risk' ? 100 : odds;
        var amt = win ? (mode === 'risk' ? 10000 / odds : 100) : -stake;
        net += amt; risked += stake; win ? w++ : l++;
        rows += '<li class="' + (win ? 'w' : 'l') + '"><span class="num">#' + (i + 1) + ' · ' + b[0] + '</span><b class="num">' + cash(amt) + '</b></li>';
      });
      return '<ul class="bets">' + rows + '</ul><div class="sum"><div><span>Record</span><b class="num">' + w + '–' + l + '</b></div><div><span>Risked</span><b class="num">$' + risked.toLocaleString("en-US") + '</b></div><div><span>Total</span><b class="num ' + (net >= 0 ? 'green' : 'neg') + '">' + cash(net) + '</b></div></div>';
    };
    $$('[data-ledger]', led).forEach(function (box) {
      var parts = box.getAttribute('data-ledger').split(':');
      box.insertAdjacentHTML('beforeend', ledger(parts[0] === 'win' ? WIN_BETS : LOSS_BETS, parts[1]));
    });
    var pick = function (mode) {
      $$('.choice[data-mode]', led).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-mode') === mode)); });
      $$('[data-ledger]', led).forEach(function (box) { box.classList.toggle('on', box.getAttribute('data-ledger').split(':')[1] === mode); });
    };
    $$('.choice[data-mode]', led).forEach(function (b) { b.addEventListener('click', function () { pick(b.getAttribute('data-mode')); }); });
    pick('risk');
  }
})();
