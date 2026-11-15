/* Julescenen på forsiden. Hver fullførte luke legger til noe nytt i bildet. */
(function () {
  'use strict';
  const JK = window.JK, h = JK.h;
  const W = 320, H = 180;

  const S = (JK.scene = { W, H, storm: false });
  S.navn = {
    1: 'Lys i hyttevinduene', 2: 'Røyk fra pipa', 3: 'En snømann', 4: 'Julelys på grana',
    5: 'Et bål', 6: 'Et telt med lys i', 7: 'Månen', 8: 'En hel stjernehimmel',
    9: 'En rev', 10: 'Lyslenke på hytta', 11: 'En spark', 12: 'Nordlys',
    13: 'Isfiske på vannet', 14: 'Et reinsdyr', 15: 'En snølykt', 16: 'Stjerne i toppen av grana',
    17: 'Pakker under treet', 18: 'Julenek med dompap', 19: 'Stjerneskudd', 20: 'En liten nisse',
    21: 'En ugle', 22: 'Krans på døra', 23: 'Nissens slede på himmelen', 24: 'Fyrverkeri!'
  };

  // Fargene til pikseltegningen (luke 10). Indeks 0 = tom.
  S.palett = ['', '#ffffff', '#111827', '#d6403a', '#ff8a3c', '#ffd75e', '#3fae5a', '#1f6e3d',
    '#4aa3ff', '#2b4bb8', '#a66bff', '#ff8fc7', '#8a5a34', '#9aa5b8'];

  const REV = ['o..........o.o', 'oo.........ooo', 'woo.......ooko', '.oooooooooooow', '..oooooooooo..', '..o.o....o.o..', '..k.k....k.k..'];
  const REIN = ['........b.b.', '........bbb.', '.........b..', '........nnn.', '........nnnr', 'nnnnnnnnnn..', 'wnnnnnnnnn..', '.nnnnnnnn...', '.n.n...n.n..', '.n.n...n.n..', '.k.k...k.k..'];
  const NISSE = ['..rr...', '.rrrr..', '.rrrrw.', '.sssss.', '.sksks.', '.wwwww.', 'rrwwwrr', 'rrrwrrr', '.rrrrr.', '.kk.kk.'];
  const UGLE = ['b...b', 'bbbbb', 'bybyb', 'bbobb', 'bwwwb', '.b.b.'];
  const SLEDE = ['.....................k.k', '..................k.kkk.', '.kk...............kkkkkk', 'kkkkk....kkkk.kkkkkkk...', 'kkkkkk.kkkkkkkkkkkkkk...', '.kkkkk....k.k....k.k....', 'k....k..................', '.kkkk...................'];
  const PAL = { o: '#e8762c', w: '#ffffff', k: '#1a1a2e', n: '#8a5a34', b: '#d9c7a0', r: '#d6403a', s: '#f2c9a0', y: '#ffd75e' };

  S.tegn = function (c, t, har) {
    const r = (x, y, w, hh, f) => { c.fillStyle = f; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(hh)); };
    const spr = (x, y, rader, speil) => {
      for (let j = 0; j < rader.length; j++) {
        const rad = rader[j];
        for (let i = 0; i < rad.length; i++) {
          const ch = rad[speil ? rad.length - 1 - i : i];
          if (ch !== '.') r(x + i, y + j, 1, 1, PAL[ch]);
        }
      }
    };
    const gran = (cx, bunn, hoyde, bredde, farge) => {
      const del = hoyde / 3;
      for (let i = 0; i < hoyde; i++) {
        const seg = Math.floor(i / del), lokal = i - seg * del;
        const w = (1 + lokal * 0.8 + seg * 2) * bredde;
        r(cx - w, bunn - hoyde + i, w * 2, 1, lokal < 2 ? '#eaf1ff' : farge);
      }
      r(cx - 1, bunn, 2, 3, '#4a2f1c');
    };

    /* ---- himmel ---- */
    ['#060a1c', '#0a1030', '#0f1840', '#152250', '#1c2d62', '#243a74'].forEach((f, i) => r(0, i * 20, W, 20, f));

    if (har(12)) { // nordlys
      for (let x = 0; x < W; x += 2) {
        const a = Math.sin(x * 0.04 + t * 0.5) + Math.sin(x * 0.013 - t * 0.3);
        const y = 26 + a * 8, hh = 14 + Math.sin(x * 0.07 + t) * 6;
        c.globalAlpha = 0.22 + 0.14 * Math.sin(x * 0.05 + t * 0.8);
        r(x, y, 2, hh, '#4dffa6');
        c.globalAlpha *= 0.6;
        r(x, y + hh, 2, 5, '#a66bff');
      }
      c.globalAlpha = 1;
    }

    const antStjerner = har(8) ? 80 : 18;
    for (let i = 0; i < antStjerner; i++) {
      const blink = har(8) ? Math.sin(t * 1.5 + i * 2.3) : 1;
      if (blink > -0.6) r(h(i) * W, h(i + 200) * 100, 1, 1, blink > 0.2 ? '#ffffff' : '#8fa3d8');
    }

    if (har(7)) { // måne
      for (let dy = -9; dy <= 9; dy++) {
        const w = Math.floor(Math.sqrt(81 - dy * dy));
        r(268 - w, 28 + dy, w * 2, 1, '#fff6c9');
      }
      r(263, 24, 3, 2, '#e3d79d'); r(270, 30, 2, 2, '#e3d79d'); r(266, 33, 2, 1, '#e3d79d');
    }

    if (har(19)) { // stjerneskudd
      const p = (t % 9) / 0.9;
      if (p < 1) {
        const x = 40 + p * 110 + h(Math.floor(t / 9)) * 100, y = 8 + p * 34;
        for (let i = 0; i < 8; i++) { c.globalAlpha = 1 - i / 8; r(x - i * 2, y - i * 0.6, 2, 1, '#fff'); }
        c.globalAlpha = 1;
      }
    }

    if (har(23)) { // sleden
      const p = (t % 26) / 9;
      if (p < 1) spr(Math.round(-30 + p * 380), Math.round(34 - Math.sin(p * Math.PI) * 16), SLEDE);
    }

    if (har(24)) { // fyrverkeri
      const farger = ['#ffd75e', '#ff6b6b', '#6bd5ff', '#b6ff7a'];
      for (let k = 0; k < 3; k++) {
        const tt = t + k * 1.37, runde = Math.floor(tt / 3.6), p = (tt % 3.6) / 1.5;
        if (p >= 1) continue;
        const cx = 40 + h(runde * 3 + k) * 240, cy = 16 + h(runde * 5 + k + 9) * 34;
        c.globalAlpha = 1 - p * p;
        for (let i = 0; i < 18; i++) {
          const a = i / 18 * Math.PI * 2, rad = p * (16 + (i % 3) * 5);
          r(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad + p * p * 8, i % 2 ? 1 : 2, i % 2 ? 1 : 2, farger[(runde + k) % 4]);
        }
        c.globalAlpha = 1;
      }
      c.font = '8px "Press Start 2P", monospace';
      c.textAlign = 'center'; c.textBaseline = 'top';
      c.fillStyle = '#7a1f1c'; c.fillText('GOD JUL!', 161, 7);
      c.fillStyle = Math.sin(t * 3) > 0 ? '#ffd75e' : '#fff3b8'; c.fillText('GOD JUL!', 160, 6);
    }

    /* ---- fjell ---- */
    const fjell = (cx, topp, halv, farge) => {
      for (let y = topp; y < 120; y++) {
        const w = (y - topp) / (120 - topp) * halv + 1;
        const sno = y < topp + 7 + Math.sin(cx + y) * 2;
        r(cx - w, y, w * 2, 1, sno ? '#dfe9ff' : farge);
      }
    };
    fjell(52, 60, 95, '#1a2444'); fjell(292, 68, 75, '#1a2444'); fjell(182, 42, 120, '#222f58');

    /* ---- snøbakke ---- */
    r(0, 118, W, 62, '#dfe9ff'); r(0, 118, W, 2, '#f7faff');
    r(0, 152, W, 28, '#cfdcf7'); r(0, 170, W, 10, '#bfcff0');
    for (let i = 0; i < 60; i++) r(h(i + 300) * W, 122 + h(i + 400) * 56, 2, 1, i % 2 ? '#f7faff' : '#c3d1f2');

    /* ---- islagt vann ---- */
    for (let y = 0; y < 22; y++) {
      const inn = Math.round(Math.pow(Math.abs(y - 10.5) / 10.5, 3) * 18);
      r(212 + inn, 136 + y, 100 - inn * 2, 1, y < 2 ? '#b9d6f2' : '#8fb7e0');
    }
    r(232, 141, 14, 1, '#cfe6fa'); r(270, 151, 20, 1, '#cfe6fa'); r(288, 144, 8, 1, '#cfe6fa');

    /* ---- trær i bakgrunnen ---- */
    gran(12, 122, 26, 1, '#1d5a38'); gran(28, 120, 20, 1, '#17492d'); gran(306, 128, 32, 1.1, '#1d5a38');
    gran(288, 122, 20, 1, '#17492d'); gran(206, 120, 18, 1, '#17492d'); gran(124, 119, 16, 1, '#17492d');

    if (har(21)) { // ugle
      spr(304, 104, UGLE);
      if (Math.sin(t * 0.7) > 0.96) { r(305, 106, 1, 1, PAL.b); r(307, 106, 1, 1, PAL.b); }
    }

    /* ---- hytta ---- */
    const lys = har(1);
    if (har(2)) { // røyk
      for (let i = 0; i < 5; i++) {
        const p = ((t * 0.25 + i / 5) % 1);
        c.globalAlpha = (1 - p) * 0.7;
        r(92 + Math.sin(p * 5 + i) * 3 + p * 10, 72 - p * 34, 3 + p * 4, 3 + p * 3, '#c9d2ea');
      }
      c.globalAlpha = 1;
    }
    r(90, 72, 7, 14, '#5b3a2a'); r(89, 71, 9, 2, '#f7faff');             // pipe
    r(48, 94, 56, 30, '#6b3f26');                                           // vegg
    for (let y = 98; y < 124; y += 5) r(48, y, 56, 1, '#55301c');           // tømmer
    for (let i = 0; i < 18; i++) {                                         // tak
      r(44 + i * 1.6, 94 - i, 64 - i * 3.2, 1, '#7a2a25');
      r(44 + i * 1.6, 93 - i, 64 - i * 3.2, 1, '#f7faff');
    }
    r(42, 93, 68, 2, '#f7faff');
    r(71, 104, 11, 20, '#3d2416'); r(80, 114, 1, 2, '#ffd75e');             // dør
    const vindu = (x) => {
      r(x - 1, 100, 12, 11, '#3d2416');
      r(x, 101, 10, 9, lys ? '#ffcf6b' : '#141a33');
      r(x + 4, 101, 1, 9, '#3d2416'); r(x, 105, 10, 1, '#3d2416');
      if (lys) { c.globalAlpha = 0.3; r(x - 2, 124, 14, 4, '#ffcf6b'); c.globalAlpha = 1; }
    };
    vindu(54); vindu(88);
    if (har(22)) { r(74, 106, 5, 5, '#2e8b4f'); r(75, 107, 3, 3, '#3d2416'); r(76, 106, 1, 1, '#d6403a'); }
    if (har(10)) { // lyslenke
      const lf = ['#ff5a5a', '#ffd75e', '#5ad1ff', '#7dff8a'];
      for (let i = 0; i < 12; i++) {
        const paa = Math.floor(t * 2 + i) % 3 !== 0;
        if (paa) r(46 + i * 5.6, 96 + (i % 2), 2, 2, lf[i % 4]);
      }
    }
    if (har(20)) { // nisse
      spr(34, 114, NISSE);
      if (Math.sin(t * 4) > 0) r(41, 119, 1, 2, PAL.r); else r(41, 121, 1, 2, PAL.r);
    }

    /* ---- reinsdyr og julenek ---- */
    if (har(14)) spr(226, 110 + (Math.sin(t * 0.8) > 0.9 ? 1 : 0), REIN);
    if (har(18)) {
      r(184, 100, 1, 26, '#6b4a2a');
      r(181, 96, 7, 6, '#d9b24a'); r(182, 94, 5, 2, '#e8c765'); r(183, 102, 3, 2, '#b8922f');
      const hopp = Math.sin(t * 2) > 0.8 ? 1 : 0;
      r(187, 97 - hopp, 3, 2, '#d6403a'); r(188, 96 - hopp, 2, 1, '#1a1a2e'); r(190, 97 - hopp, 1, 1, '#1a1a2e');
    }

    /* ---- den store grana ---- */
    gran(150, 128, 60, 1.25, '#1f6e3d');
    if (har(4)) {
      const lf = ['#ff5a5a', '#ffd75e', '#5ad1ff', '#ff8fc7'];
      for (let i = 0; i < 16; i++) {
        const y = 76 + i * 3.2, seg = Math.floor((y - 68) / 20), lokal = (y - 68) - seg * 20;
        const w = (1 + lokal * 0.8 + seg * 2) * 1.25 - 2;
        const x = 150 + (h(i + 60) * 2 - 1) * Math.max(1, w);
        if (Math.floor(t * 1.6 + i * 0.7) % 4 !== 0) r(x, y, 2, 2, lf[i % 4]);
      }
    }
    if (har(16)) {
      const f = Math.sin(t * 4) > 0 ? '#ffd75e' : '#fff3b8';
      r(149, 62, 2, 6, f); r(147, 64, 6, 2, f); r(148, 63, 4, 4, f);
    }
    if (har(17)) {
      r(138, 126, 7, 6, '#d6403a'); r(141, 126, 1, 6, '#ffd75e'); r(138, 128, 7, 1, '#ffd75e');
      r(156, 124, 8, 8, '#4aa3ff'); r(159, 124, 2, 8, '#ffffff'); r(156, 127, 8, 1, '#ffffff');
      r(147, 128, 6, 5, '#3fae5a'); r(149, 128, 1, 5, '#ff8fc7');
    }

    /* ---- telt ---- */
    if (har(6)) {
      for (let i = 0; i < 18; i++) r(277 - i * 0.9, 112 + i, i * 1.8 + 1, 1, '#e8762c');
      for (let i = 0; i < 12; i++) r(277 - i * 0.35, 118 + i, i * 0.7 + 1, 1, '#ffcf6b');
      r(277, 110, 1, 3, '#1a1a2e');
      c.globalAlpha = 0.25; r(262, 130, 32, 3, '#ffcf6b'); c.globalAlpha = 1;
    }

    /* ---- snømann ---- */
    if (har(3)) {
      r(115, 122, 10, 8, '#ffffff'); r(114, 124, 12, 5, '#ffffff');
      r(116, 115, 8, 7, '#ffffff'); r(117, 110, 6, 6, '#ffffff');
      r(116, 108, 8, 1, '#1a1a2e'); r(118, 104, 4, 4, '#1a1a2e');
      r(118, 112, 1, 1, '#1a1a2e'); r(121, 112, 1, 1, '#1a1a2e'); r(120, 113, 3, 1, '#ff8a3c');
      r(116, 116, 8, 1, '#d6403a'); r(122, 116, 2, 4, '#d6403a');
      r(120, 119, 1, 1, '#1a1a2e'); r(120, 122, 1, 1, '#1a1a2e');
      r(111, 116, 5, 1, '#6b4a2a'); r(124, 115, 5, 1, '#6b4a2a');
    }

    /* ---- isfiske ---- */
    if (har(13)) {
      r(248, 147, 8, 3, '#0d1f3d'); r(247, 146, 10, 1, '#e8f3ff');
      r(262, 138, 1, 10, '#6b4a2a');
      for (let i = 0; i < 9; i++) r(261 - i, 138 - i * 0.5, 1, 1, '#6b4a2a');
      r(252, 134, 1, 14, '#dfe9ff');
      const p = (t % 7) / 1.1;
      if (p < 1) {
        const y = 146 - Math.sin(p * Math.PI) * 9;
        r(250, y, 4, 2, '#ff9d7a'); r(254, y - 1, 1, 4, '#ff9d7a'); r(250, y, 1, 1, '#1a1a2e');
      }
    }

    /* ---- snølykt ---- */
    if (har(15)) {
      const fl = Math.sin(t * 9) > 0 ? '#ffcf6b' : '#ffb84a';
      c.globalAlpha = 0.25; r(88, 147, 18, 10, '#ffcf6b'); c.globalAlpha = 1;
      r(91, 152, 12, 4, '#ffffff'); r(92, 148, 10, 4, '#ffffff'); r(94, 145, 6, 3, '#ffffff'); r(96, 143, 2, 2, '#ffffff');
      r(95, 150, 4, 4, fl); r(96, 148, 2, 2, fl);
    }

    /* ---- spark ---- */
    if (har(11)) {
      r(126, 150, 20, 1, '#6b4a2a'); r(145, 149, 1, 1, '#6b4a2a');
      r(132, 138, 1, 12, '#8a5a34'); r(130, 138, 5, 1, '#8a5a34');
      r(133, 144, 7, 2, '#d6403a'); r(139, 146, 1, 4, '#8a5a34');
    }

    /* ---- bål ---- */
    if (har(5)) {
      c.globalAlpha = 0.22 + 0.06 * Math.sin(t * 8); r(158, 146, 30, 12, '#ffb84a'); c.globalAlpha = 1;
      r(166, 153, 14, 2, '#4a2f1c'); r(168, 151, 10, 2, '#6b4a2a');
      for (let i = 0; i < 5; i++) {
        const fh = 4 + Math.abs(Math.sin(t * 7 + i * 1.9)) * 7;
        r(168 + i * 2, 152 - fh, 2, fh, i % 2 ? '#ff8a3c' : '#ffcf6b');
      }
      r(171, 148, 4, 4, '#fff3b8');
      for (let i = 0; i < 3; i++) {
        const p = (t * 0.6 + i / 3) % 1;
        c.globalAlpha = 1 - p; r(170 + Math.sin(p * 9 + i * 2) * 5, 144 - p * 22, 1, 1, '#ffcf6b');
      }
      c.globalAlpha = 1;
    }

    /* ---- rev ---- */
    if (har(9)) {
      const p = (t * 0.03) % 1;
      spr(Math.round(30 + Math.sin(p * Math.PI * 2) * 14), 162, REV, Math.cos(p * Math.PI * 2) < 0);
    }

    /* ---- skilt med egen tegning ---- */
    const teg = JK.data.tegning;
    if (teg && teg.length === 256) {
      r(15, 150, 2, 14, '#6b4a2a');
      r(6, 130, 20, 20, '#4a2f1c'); r(7, 131, 18, 18, '#0b1026');
      for (let i = 0; i < 256; i++) if (teg[i]) r(8 + (i % 16), 132 + Math.floor(i / 16), 1, 1, S.palett[teg[i]]);
      r(6, 129, 20, 1, '#f7faff');
    }

    /* ---- snøfall ---- */
    const ant = S.storm ? 320 : 70, fart = S.storm ? 3 : 1;
    for (let i = 0; i < ant; i++) {
      const x = (h(i + 500) * W + Math.sin(t * 0.7 + i) * 6 + t * (S.storm ? 60 : 3) * h(i + 3)) % W;
      const y = (h(i + 600) * H + t * (9 + h(i + 7) * 14) * fart) % H;
      r(x, y, i % 9 === 0 ? 2 : 1, i % 9 === 0 ? 2 : 1, '#ffffff');
    }
  };

  // Starter animasjonen på et canvas. Stopper av seg selv når canvaset fjernes fra siden.
  S.start = function (cv) {
    const c = cv.getContext('2d');
    c.imageSmoothingEnabled = false;
    const har = (n) => !!JK.data.ferdig[n];
    let sist = 0;
    function loop(naa) {
      if (!cv.isConnected) return;
      if (naa - sist > 45) { sist = naa; S.tegn(c, naa / 1000, har); }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  };
})();
