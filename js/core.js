/* Kjerne: hjelpefunksjoner, lagring, dato/admin, lyd og spillramme */
(function () {
  'use strict';
  const K = window.KALENDER;
  const JK = (window.JK = { typer: {}, spill: {}, K });

  /* ---------- DOM ---------- */
  const el = (JK.el = function (tag, attrs, ...barn) {
    const e = document.createElement(tag);
    if (attrs) {
      for (const k in attrs) {
        const v = attrs[k];
        if (v == null || v === false) continue;
        if (k === 'class') e.className = v;
        else if (k === 'text') e.textContent = v;
        else if (k === 'html') e.innerHTML = v;
        else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
        else e.setAttribute(k, v === true ? '' : v);
      }
    }
    for (const b of barn.flat()) {
      if (b == null || b === false) continue;
      e.append(b.nodeType ? b : document.createTextNode(String(b)));
    }
    return e;
  });

  JK.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  JK.velg = (liste) => liste[Math.floor(Math.random() * liste.length)];
  JK.stokk = function (liste) {
    const a = liste.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  // Fast «tilfeldig» tall 0..1 ut fra et heltall (samme hver gang)
  JK.h = function (i) {
    const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };

  /* ---------- Lagring ---------- */
  const NOKKEL = 'julekalender-' + K.aar;
  let data = null;
  try { data = JSON.parse(localStorage.getItem(NOKKEL)); } catch (e) { /* ignorer */ }
  data = Object.assign({ ferdig: {}, musikk: true, sjekk: {} }, data || {});
  JK.data = data;
  JK.lagre = function () {
    try { localStorage.setItem(NOKKEL, JSON.stringify(data)); } catch (e) { /* ignorer */ }
  };

  /* ---------- Dato og admin ---------- */
  const param = new URLSearchParams(location.search);
  let tag = param.get(K.adminTag);
  if (tag === 'nullstill') {
    try { localStorage.removeItem(NOKKEL); } catch (e) { /* ignorer */ }
    location.replace(location.pathname);
  }
  JK.admin = tag != null;
  // Høyeste luke som er åpen akkurat nå (0 = ingen, 24 = alle)
  JK.dagNaa = function () {
    if (tag != null) {
      const n = parseInt(tag, 10);
      return n >= 0 ? Math.min(24, n) : 24;
    }
    const d = new Date();
    if (d.getFullYear() > K.aar) return 24;
    if (d.getFullYear() < K.aar || d.getMonth() < 11) return 0;
    return Math.min(24, d.getDate());
  };
  JK.dagerTilStart = function () {
    const d = new Date();
    const start = new Date(K.aar, 11, 1);
    return Math.max(0, Math.ceil((start - d) / 864e5));
  };

  /* ---------- Lyd ---------- */
  let ac = null;
  JK.lydCtx = function () {
    if (!ac) {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return null;
      ac = new A();
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  };
  // Spill en tone. naar = sekunder fra nå.
  JK.tone = function (frekv, lengde, type, vol, naar, maal) {
    const a = JK.lydCtx();
    if (!a) return;
    const o = a.createOscillator(), g = a.createGain();
    const t = a.currentTime + (naar || 0);
    o.type = type || 'square';
    o.frequency.setValueAtTime(frekv, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol || 0.07, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + lengde);
    o.connect(g); g.connect(maal || a.destination);
    o.start(t); o.stop(t + lengde + 0.03);
  };
  let stoyBuf = null;
  JK.tromme = function (slag, naar) {
    const a = JK.lydCtx();
    if (!a) return;
    const t = a.currentTime + (naar || 0);
    if (slag === 'bass') {
      const o = a.createOscillator(), g = a.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(150, t);
      o.frequency.exponentialRampToValueAtTime(40, t + 0.14);
      g.gain.setValueAtTime(0.5, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      o.connect(g); g.connect(a.destination);
      o.start(t); o.stop(t + 0.22);
      return;
    }
    if (!stoyBuf) {
      stoyBuf = a.createBuffer(1, a.sampleRate * 0.3, a.sampleRate);
      const d = stoyBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = stoyBuf;
    f.type = 'highpass';
    f.frequency.value = slag === 'hat' ? 7000 : 1500;
    const len = slag === 'hat' ? 0.05 : 0.16;
    g.gain.setValueAtTime(slag === 'hat' ? 0.12 : 0.22, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + len);
    s.connect(f); f.connect(g); g.connect(a.destination);
    s.start(t); s.stop(t + len + 0.02);
  };
  JK.lyd = {
    klikk() { JK.tone(660, 0.05, 'square', 0.04); },
    pling() { JK.tone(880, 0.08, 'square', 0.05); JK.tone(1320, 0.14, 'square', 0.05, 0.07); },
    feil() { JK.tone(180, 0.22, 'sawtooth', 0.07); JK.tone(120, 0.3, 'sawtooth', 0.07, 0.1); },
    hopp() { JK.tone(420, 0.1, 'square', 0.04); JK.tone(640, 0.1, 'square', 0.04, 0.05); },
    skudd() { JK.tone(300, 0.12, 'triangle', 0.1); },
    vinn() { [523, 659, 784, 1047, 1319].forEach((f, i) => JK.tone(f, 0.22, 'square', 0.06, i * 0.1)); }
  };

  /* ---------- Toast ---------- */
  let toastTimer = 0;
  JK.toast = function (tekst) {
    const t = document.getElementById('toast');
    t.textContent = tekst;
    t.classList.add('vis');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('vis'), 3200);
  };

  /* ---------- Tegnehjelp for spill ---------- */
  const EMOJI_FONT = 'px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
  JK.emo = function (c, tegn, x, y, str, speil) {
    c.font = str + EMOJI_FONT;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    if (speil) {
      c.save(); c.translate(Math.round(x), Math.round(y)); c.scale(-1, 1);
      c.fillText(tegn, 0, 0); c.restore();
    } else {
      c.fillText(tegn, Math.round(x), Math.round(y));
    }
  };
  // Nattehimmel med stjerner og snøbakke
  JK.natt = function (c, W, H, bakke) {
    const band = ['#070b1f', '#0b1230', '#101a42', '#162454', '#1d2f66'];
    const bh = Math.ceil(bakke / band.length);
    band.forEach((f, i) => { c.fillStyle = f; c.fillRect(0, i * bh, W, bh); });
    c.fillStyle = '#fff';
    for (let i = 0; i < 28; i++) c.fillRect(Math.floor(JK.h(i) * W), Math.floor(JK.h(i + 40) * bakke * 0.8), 1, 1);
    c.fillStyle = '#e4ecff'; c.fillRect(0, bakke, W, H - bakke);
    c.fillStyle = '#c9d6f5'; c.fillRect(0, bakke + 6, W, H - bakke);
    c.fillStyle = '#f7faff'; c.fillRect(0, bakke, W, 2);
  };

  /* ---------- Spillramme ----------
     def = { w, h, hjelp, start(g), oppdater(g, dt), tegn(g, ctx),
             trykk?(g,x,y), slipp?(g,x,y), tast?(g,key) }
     Returnerer en funksjon som stopper spillet. */
  JK.lagSpill = function (vert, def, ferdig) {
    const W = def.w, H = def.h;
    const hud = el('div', { class: 'spill-hud' }, ' ');
    const cv = el('canvas', { width: W, height: H });
    const lag = el('div', { class: 'spill-lag' });
    const ramme = el('div', { class: 'spill-ramme' }, cv, lag);
    const boks = el('div', { class: 'spill' }, hud, ramme);
    ramme.style.maxWidth = 'min(100%, calc((100vh - 200px) * ' + (W / H).toFixed(4) + '))';
    vert.append(boks);

    const ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const g = {
      ctx, W, H, keys: {}, p: { x: W / 2, y: H / 2, nede: false }, mus: false, t: 0, tilstand: 'intro',
      hud(s) { if (hud.textContent !== s) hud.textContent = s; },
      vinn(msg) {
        if (g.tilstand !== 'spill') return;
        g.tilstand = 'vunnet';
        JK.lyd.vinn();
        visLag('🎉 ' + (msg || 'Du klarte det!'), 'Spill igjen');
        if (ferdig) ferdig();
      },
      tap(msg) {
        if (g.tilstand !== 'spill') return;
        g.tilstand = 'tapt';
        JK.lyd.feil();
        visLag(msg || 'Å nei! Det gikk ikke helt.', 'Prøv igjen');
      }
    };

    function visLag(tekst, knapp) {
      lag.innerHTML = '';
      lag.append(el('p', { text: tekst }), el('button', { class: 'knapp', text: knapp, onclick: start }));
      lag.hidden = false;
    }
    function start() {
      JK.lydCtx();
      lag.hidden = true;
      g.t = 0; g.keys = {}; g.p.nede = false;
      def.start(g);
      g.tilstand = 'spill';
    }

    function pos(e) {
      const r = cv.getBoundingClientRect();
      g.p.x = (e.clientX - r.left) * W / r.width;
      g.p.y = (e.clientY - r.top) * H / r.height;
      g.mus = true;
    }
    cv.addEventListener('pointerdown', (e) => {
      pos(e); g.p.nede = true;
      try { cv.setPointerCapture(e.pointerId); } catch (_) { /* ignorer */ }
      if (g.tilstand === 'spill' && def.trykk) def.trykk(g, g.p.x, g.p.y);
      e.preventDefault();
    });
    cv.addEventListener('pointermove', pos);
    const opp = () => {
      if (!g.p.nede) return;
      g.p.nede = false;
      if (g.tilstand === 'spill' && def.slipp) def.slipp(g, g.p.x, g.p.y);
    };
    cv.addEventListener('pointerup', (e) => { pos(e); opp(); });
    cv.addEventListener('pointercancel', opp);
    cv.addEventListener('contextmenu', (e) => e.preventDefault());

    const STYRETASTER = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '];
    const ned = (e) => {
      if (g.tilstand !== 'spill') return;
      if (STYRETASTER.includes(e.key)) e.preventDefault();
      if (!g.keys[e.key]) {
        g.keys[e.key] = true;
        if (def.tast) def.tast(g, e.key);
      }
    };
    const slipp = (e) => { g.keys[e.key] = false; };
    window.addEventListener('keydown', ned);
    window.addEventListener('keyup', slipp);

    let raf = 0, sist = performance.now(), stoppet = false;
    function loop(naa) {
      if (stoppet) return;
      const dt = Math.min(0.05, (naa - sist) / 1000);
      sist = naa;
      if (g.tilstand === 'spill') { g.t += dt; def.oppdater(g, dt); }
      def.tegn(g, ctx);
      raf = requestAnimationFrame(loop);
    }
    def.start(g);
    visLag(def.hjelp, 'Start');
    raf = requestAnimationFrame(loop);

    return function stopp() {
      stoppet = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', ned);
      window.removeEventListener('keyup', slipp);
    };
  };

  JK.typer.spill = function (vert, luke, ferdig) {
    const lag = JK.spill[luke.spill];
    return JK.lagSpill(vert, lag(luke.oppsett || {}), ferdig);
  };
})();
