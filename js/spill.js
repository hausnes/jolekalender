/* Alle canvas-spillene. Hvert spill er en funksjon som returnerer en definisjon til JK.lagSpill. */
(function () {
  'use strict';
  const JK = window.JK, clamp = JK.clamp, velg = JK.velg, emo = JK.emo, h = JK.h;
  const r = (c, x, y, w, hh, f) => { c.fillStyle = f; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(hh)); };

  // Flytter g.x mot pekeren eller med piltastene
  function styrX(g, dt, fart, min, max) {
    if (g.keys.ArrowLeft) { g.x -= fart * dt; g.mus = false; }
    else if (g.keys.ArrowRight) { g.x += fart * dt; g.mus = false; }
    else if (g.mus) g.x += clamp(g.p.x - g.x, -fart * 1.6 * dt, fart * 1.6 * dt);
    g.x = clamp(g.x, min, max);
  }

  /* ================= FANGST (luke 1) ================= */
  JK.spill.fangst = (o) => ({
    w: 240, h: 320, hjelp: o.hjelp,
    start(g) { g.x = 120; g.ting = []; g.poeng = 0; g.liv = 3; g.neste = 0.5; g.rist = 0; g.mus = false; },
    oppdater(g, dt) {
      styrX(g, dt, 280, 16, 224);
      g.rist = Math.max(0, g.rist - dt);
      g.neste -= dt;
      if (g.neste <= 0) {
        const ond = Math.random() < 0.3;
        g.ting.push({ x: 18 + Math.random() * 204, y: -12, e: velg(ond ? o.onde : o.gode), ond, v: 75 + Math.random() * 40 + g.poeng * 3 });
        g.neste = Math.max(0.36, 0.95 - g.poeng * 0.022);
      }
      for (const t of g.ting) {
        t.y += t.v * dt;
        if (t.y > 272 && t.y < 300 && Math.abs(t.x - g.x) < 22) {
          t.borte = true;
          if (t.ond) { g.liv--; g.rist = 0.3; JK.lyd.feil(); if (g.liv <= 0) g.tap('Uff! Du fikk for mye rart i fangsten.'); }
          else { g.poeng++; JK.lyd.pling(); if (g.poeng >= o.maal) g.vinn(); }
        }
      }
      g.ting = g.ting.filter((t) => !t.borte && t.y < 335);
      g.hud((o.navn || 'Poeng') + ': ' + g.poeng + '/' + o.maal + '   ' + '❤️'.repeat(Math.max(0, g.liv)));
    },
    tegn(g, c) {
      JK.natt(c, 240, 320, 298);
      for (const t of g.ting) emo(c, t.e, t.x, t.y, 20);
      const dx = g.rist > 0 ? Math.sin(g.rist * 80) * 3 : 0;
      emo(c, o.spiller, g.x + dx, 286, 30);
    }
  });

  /* ================= ISFISKE (luke 7) ================= */
  JK.spill.isfiske = () => ({
    w: 240, h: 320,
    hjelp: 'Hold inne (eller hold mellomrom) for å senke kroken, slipp for å sveive opp. Dra opp fisk verdt 10 poeng før tiden er ute. Gullfisken gir 3 poeng – men støvler koster deg 5 sekunder!',
    start(g) { g.dyp = 86; g.fisk = []; g.paa = null; g.poeng = 0; g.tid = 60; g.neste = 0; g.melding = ''; g.mt = 0; },
    oppdater(g, dt) {
      g.tid -= dt;
      const ned = g.p.nede || g.keys[' '] || g.keys.ArrowDown;
      g.dyp = clamp(g.dyp + (ned ? 130 : -(g.paa ? 95 : 150)) * dt, 86, 306);
      g.neste -= dt;
      if (g.neste <= 0 && g.fisk.length < 7) {
        const x = Math.random();
        const type = x < 0.14 ? '🥾' : x < 0.26 ? '🐠' : '🐟';
        const dir = Math.random() < 0.5 ? 1 : -1;
        g.fisk.push({ x: dir > 0 ? -14 : 254, y: 112 + Math.random() * 190, dir, v: (type === '🐠' ? 75 : 32) + Math.random() * 40, e: type });
        g.neste = 0.5 + Math.random() * 0.8;
      }
      for (const f of g.fisk) {
        if (f === g.paa) { f.x = 120; f.y = g.dyp + 8; continue; }
        f.x += f.dir * f.v * dt;
        if (!g.paa && Math.abs(f.x - 120) < 10 && Math.abs(f.y - g.dyp - 4) < 9) { g.paa = f; JK.lyd.klikk(); }
      }
      if (g.paa && g.dyp <= 87) {
        const e = g.paa.e;
        if (e === '🥾') { g.tid -= 5; g.melding = 'En støvel! −5 sek'; JK.lyd.feil(); }
        else { const p = e === '🐠' ? 3 : 1; g.poeng += p; g.melding = '+' + p; JK.lyd.pling(); }
        g.mt = 1.2; g.paa.borte = true; g.paa = null;
      }
      g.mt -= dt;
      g.fisk = g.fisk.filter((f) => !f.borte && f.x > -20 && f.x < 260);
      g.hud('Fangst: ' + g.poeng + '/10   ⏱ ' + Math.max(0, Math.ceil(g.tid)));
      if (g.poeng >= 10) g.vinn('Skitt fiske! Det blir laks til middag.');
      else if (g.tid <= 0) g.tap('Tiden er ute! Du fikk ' + g.poeng + ' poeng.');
    },
    tegn(g, c) {
      JK.natt(c, 240, 320, 62);
      r(c, 0, 62, 240, 14, '#eaf2ff'); r(c, 0, 74, 240, 3, '#b7cdf0');
      ['#1b4f8a', '#174476', '#133963', '#0f2e50', '#0b233e'].forEach((f, i) => r(c, 0, 77 + i * 49, 240, 49, f));
      r(c, 110, 62, 20, 15, '#1b4f8a');
      for (let i = 0; i < 12; i++) r(c, (h(i + 9) * 240 + g.t * 6 * (i % 2 ? 1 : -1) + 480) % 240, 100 + i * 18, 6, 1, '#2a66a8');
      emo(c, '🧑', 96, 46, 24);
      r(c, 104, 44, 17, 1, '#6b4a2a'); r(c, 120, 44, 1, g.dyp - 44, '#dfe9ff');
      r(c, 118, g.dyp, 5, 1, '#ffd75e'); r(c, 118, g.dyp, 1, 5, '#ffd75e'); r(c, 118, g.dyp + 4, 4, 1, '#ffd75e');
      for (const f of g.fisk) emo(c, f.e, f.x, f.y, 18, f.dir > 0 && f !== g.paa);
      if (g.mt > 0) {
        c.font = '8px "Press Start 2P", monospace'; c.textAlign = 'center'; c.fillStyle = '#ffd75e';
        c.fillText(g.melding, 120, 30 - (1.2 - g.mt) * 10);
      }
    }
  });

  /* ================= PADEL (luke 9) ================= */
  JK.spill.padel = () => ({
    w: 240, h: 320,
    hjelp: 'Første til 5 poeng vinner! Dra fingeren/musa (eller bruk piltastene) for å flytte racketen. Treffer du ballen ytterst på racketen, får den mer vinkel.',
    start(g) { g.x = 120; g.ax = 120; g.du = 0; g.ni = 0; g.mus = false; this.serve(g, 1); },
    serve(g, retning) { g.b = { x: 120, y: 160, vx: (Math.random() - 0.5) * 90, vy: 150 * retning }; g.pause = 0.9; },
    oppdater(g, dt) {
      styrX(g, dt, 300, 26, 214);
      const b = g.b;
      const maal = b.vy < 0 ? b.x + Math.sin(g.t * 2.3) * 16 : 120;
      const afart = 78 + g.du * 11;
      g.ax = clamp(g.ax + clamp(maal - g.ax, -afart * dt, afart * dt), 24, 216);
      g.hud('Du ' + g.du + ' – ' + g.ni + ' Nissen');
      if (g.pause > 0) { g.pause -= dt; return; }
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.x < 9) { b.x = 9; b.vx = Math.abs(b.vx); JK.lyd.klikk(); }
      if (b.x > 231) { b.x = 231; b.vx = -Math.abs(b.vx); JK.lyd.klikk(); }
      if (b.vy > 0 && b.y >= 288 && b.y <= 302 && Math.abs(b.x - g.x) < 26) {
        b.vy = -Math.min(340, Math.abs(b.vy) * 1.05); b.vx = (b.x - g.x) * 7; b.y = 288; JK.lyd.hopp();
      }
      if (b.vy < 0 && b.y <= 32 && b.y >= 18 && Math.abs(b.x - g.ax) < 24) {
        b.vy = Math.min(340, Math.abs(b.vy) * 1.05); b.vx = (b.x - g.ax) * 6 + (Math.random() - 0.5) * 50; b.y = 32; JK.lyd.hopp();
      }
      if (b.y > 330) { g.ni++; JK.lyd.feil(); if (g.ni >= 5) g.tap('Nissen vant ' + g.ni + '–' + g.du + '. Omkamp?'); else this.serve(g, -1); }
      if (b.y < -10) { g.du++; JK.lyd.pling(); if (g.du >= 5) g.vinn('Game, set og match!'); else this.serve(g, 1); }
    },
    tegn(g, c) {
      r(c, 0, 0, 240, 320, '#1d5fa8'); r(c, 0, 0, 5, 320, '#9fd0f5'); r(c, 235, 0, 5, 320, '#9fd0f5');
      r(c, 5, 60, 230, 2, '#fff'); r(c, 5, 258, 230, 2, '#fff'); r(c, 119, 60, 2, 200, '#fff');
      for (let x = 5; x < 235; x += 8) r(c, x, 159, 5, 2, '#e4ecff');
      emo(c, '🎅', g.ax, 12, 20);
      r(c, g.ax - 22, 24, 44, 6, '#3fae5a'); r(c, g.x - 24, 290, 48, 6, '#d6403a'); r(c, g.x - 24, 290, 48, 2, '#ff8a80');
      r(c, g.b.x - 3, g.b.y - 3, 6, 6, '#e6ff4d'); r(c, g.b.x - 2, g.b.y - 4, 4, 8, '#e6ff4d');
    }
  });

  /* ================= LABYRINT (luke 13) ================= */
  JK.spill.labyrint = () => {
    const N = 10, T = 21, R = 11; // celler, fliser, pikselstørrelse
    return {
      w: T * R, h: T * R,
      hjelp: 'Finn veien til hytta! Hold fingeren/musa i den retningen du vil gå, eller bruk piltastene. Finner du stearinlys på veien, lyser lykta lenger.',
      start(g) {
        const m = []; for (let y = 0; y < T; y++) { m.push([]); for (let x = 0; x < T; x++) m[y].push(1); }
        const stakk = [[0, 0]]; const sett = {}; sett['0,0'] = 1; m[1][1] = 0;
        while (stakk.length) {
          const [cx, cy] = stakk[stakk.length - 1];
          const valg = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => {
            const nx = cx + dx, ny = cy + dy;
            return nx >= 0 && ny >= 0 && nx < N && ny < N && !sett[nx + ',' + ny];
          });
          if (!valg.length) { stakk.pop(); continue; }
          const [dx, dy] = velg(valg);
          m[cy * 2 + 1 + dy][cx * 2 + 1 + dx] = 0; m[(cy + dy) * 2 + 1][(cx + dx) * 2 + 1] = 0;
          sett[(cx + dx) + ',' + (cy + dy)] = 1; stakk.push([cx + dx, cy + dy]);
        }
        // noen ekstra åpninger så det finnes flere veier
        for (let i = 0; i < 8; i++) {
          const x = 2 + Math.floor(Math.random() * (T - 4)), y = 2 + Math.floor(Math.random() * (T - 4));
          if ((x % 2) !== (y % 2)) m[y][x] = 0;
        }
        g.m = m; g.px = 1; g.py = 1; g.vent = 0; g.skritt = 0; g.lysfunn = 0;
        g.sett = m.map((rad) => rad.map(() => false));
        g.lys = [];
        while (g.lys.length < 3) {
          const x = 1 + 2 * Math.floor(Math.random() * N), y = 1 + 2 * Math.floor(Math.random() * N);
          if (x + y > 6 && x + y < 34 && !g.lys.some((l) => l.x === x && l.y === y)) g.lys.push({ x, y });
        }
      },
      oppdater(g, dt) {
        g.vent -= dt;
        let dx = 0, dy = 0;
        if (g.keys.ArrowLeft) dx = -1; else if (g.keys.ArrowRight) dx = 1; else if (g.keys.ArrowUp) dy = -1; else if (g.keys.ArrowDown) dy = 1;
        let alt = null;
        if (!dx && !dy && g.p.nede) {
          const vx = g.p.x - (g.px + 0.5) * R, vy = g.p.y - (g.py + 0.5) * R;
          if (Math.abs(vx) > 5 || Math.abs(vy) > 5) {
            const hor = [Math.sign(vx), 0], ver = [0, Math.sign(vy)];
            const forst = Math.abs(vx) > Math.abs(vy) ? hor : ver;
            alt = forst === hor ? ver : hor;
            dx = forst[0]; dy = forst[1];
          }
        }
        if ((dx || dy) && g.vent <= 0) {
          if (g.m[g.py + dy][g.px + dx] && alt && (alt[0] || alt[1]) && !g.m[g.py + alt[1]][g.px + alt[0]]) { dx = alt[0]; dy = alt[1]; }
          if (!g.m[g.py + dy][g.px + dx]) {
            g.px += dx; g.py += dy; g.skritt++; g.vent = 0.11;
            const i = g.lys.findIndex((l) => l.x === g.px && l.y === g.py);
            if (i >= 0) { g.lys.splice(i, 1); g.lysfunn++; JK.lyd.pling(); }
            if (g.px === T - 2 && g.py === T - 2) g.vinn('Hjemme i varmen! Du brukte ' + g.skritt + ' skritt.');
          }
        }
        g.hud('🕯️ ' + g.lysfunn + '/3   Skritt: ' + g.skritt);
      },
      tegn(g, c) {
        const rad = 2.6 + g.lysfunn * 1.1 + Math.sin(g.t * 6) * 0.08;
        r(c, 0, 0, T * R, T * R, '#000');
        for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
          const d = Math.hypot(x - g.px, y - g.py);
          if (d <= rad + 0.5) g.sett[y][x] = true;
          if (!g.sett[y][x]) continue;
          const lys = clamp((rad + 0.7 - d) / 1.6, 0.16, 1);
          c.globalAlpha = lys;
          if (g.m[y][x]) { r(c, x * R, y * R, R, R, '#27406e'); r(c, x * R, y * R, R, 3, '#e4ecff'); }
          else r(c, x * R, y * R, R, R, '#aebfe6');
        }
        c.globalAlpha = 1;
        for (const l of g.lys) if (g.sett[l.y][l.x]) emo(c, '🕯️', l.x * R + R / 2, l.y * R + R / 2, 10);
        if (g.sett[T - 2][T - 2]) emo(c, '🏠', (T - 2) * R + R / 2, (T - 2) * R + R / 2, 11);
        const x = g.px * R, y = g.py * R;
        r(c, x + 3, y + 1, 5, 3, '#d6403a'); r(c, x + 3, y + 4, 5, 3, '#f2c9a0'); r(c, x + 2, y + 7, 7, 3, '#2b4bb8'); r(c, x + 9, y + 5, 2, 2, '#ffd75e');
      }
    };
  };

  /* ================= STRAFFEKAST (luke 14) ================= */
  JK.spill.straffe = () => ({
    w: 240, h: 320,
    hjelp: 'Siktet flytter seg av seg selv. Trykk (eller mellomrom) for å skyte dit siktet er akkurat da! Du har 8 kast og må score 5. Pass på – siktet kan havne utenfor stolpene.',
    start(g) { g.k = 120; g.kmaal = 120; g.maal = 0; g.kast = 0; g.ball = null; g.sikt = 120; g.tekst = ''; g.tt = 0; },
    skyt(g) {
      if (g.ball || g.tt > 0) return;
      g.ball = { tx: g.sikt, p: 0 }; g.kast++; JK.lyd.skudd();
    },
    trykk(g) { this.skyt(g); },
    tast(g, k) { if (k === ' ') this.skyt(g); },
    oppdater(g, dt) {
      g.hud('Mål: ' + g.maal + '/5   Kast igjen: ' + (8 - g.kast));
      if (g.tt > 0) {
        g.tt -= dt;
        if (g.tt <= 0) {
          if (g.maal >= 5) g.vinn('For en skytter! ' + g.maal + ' mål.');
          else if (g.maal + (8 - g.kast) < 5) g.tap('Nissen reddet for mange. Du fikk ' + g.maal + ' mål.');
        }
        return;
      }
      const fart = 2.2 + g.maal * 0.25;
      g.sikt = 120 + 92 * Math.sin(g.t * fart + Math.sin(g.t * 1.3) * 1.2);
      if (g.ball) {
        g.ball.p += dt / 0.42;
        g.k += clamp(g.ball.tx - g.k, -(95 + g.maal * 12) * dt, (95 + g.maal * 12) * dt);
        if (g.ball.p >= 1) {
          const x = g.ball.tx;
          if (x < 44 || x > 196) { g.tekst = 'Utenfor!'; JK.lyd.feil(); }
          else if (Math.abs(x - g.k) < 19) { g.tekst = 'Reddet!'; JK.lyd.feil(); }
          else { g.tekst = 'MÅÅÅL!'; g.maal++; JK.lyd.pling(); }
          g.ball = null; g.tt = 1;
        }
      } else {
        if (Math.abs(g.kmaal - g.k) < 3) g.kmaal = 60 + Math.random() * 120;
        g.k += clamp(g.kmaal - g.k, -70 * dt, 70 * dt);
      }
      g.k = clamp(g.k, 56, 184);
    },
    tegn(g, c) {
      r(c, 0, 0, 240, 320, '#2f6fb3'); r(c, 0, 0, 240, 104, '#1f4f86');
      for (let a = 0; a <= 40; a++) { const v = Math.PI * a / 40; r(c, 120 - Math.cos(v) * 112, 104 + Math.sin(v) * 80, 3, 3, '#ffd75e'); }
      r(c, 0, 104, 240, 2, '#fff'); r(c, 104, 250, 32, 2, '#fff');
      r(c, 40, 36, 160, 68, '#16324f');
      for (let x = 44; x < 200; x += 8) r(c, x, 36, 1, 68, '#3d6a94');
      for (let y = 44; y < 104; y += 8) r(c, 40, y, 160, 1, '#3d6a94');
      for (let i = 0; i < 9; i++) { const f = i % 2 ? '#fff' : '#d6403a'; r(c, 36, 32 + i * 8, 4, 8, f); r(c, 200, 32 + i * 8, 4, 8, f); }
      for (let i = 0; i < 21; i++) r(c, 36 + i * 8, 32, 8, 4, i % 2 ? '#fff' : '#d6403a');
      emo(c, '🎅', g.k, 84, 30); r(c, g.k - 18, 78, 6, 4, '#d6403a'); r(c, g.k + 12, 78, 6, 4, '#d6403a');
      if (!g.ball && g.tt <= 0) {
        r(c, g.sikt - 6, 67, 12, 2, '#ffd75e'); r(c, g.sikt - 1, 62, 2, 12, '#ffd75e');
        r(c, g.sikt - 3, 22, 6, 3, '#ffd75e'); r(c, g.sikt - 1, 25, 2, 3, '#ffd75e');
      }
      let bx = 120, by = 262, s = 18;
      if (g.ball) { const p = Math.min(1, g.ball.p); bx = 120 + (g.ball.tx - 120) * p; by = 262 - 192 * p - Math.sin(p * Math.PI) * 20; s = 18 - p * 7; }
      if (g.ball || g.tt <= 0) emo(c, '🏐', bx, by, s);
      emo(c, '🧍', 120, 292, 30);
      if (g.tt > 0) {
        c.font = '14px "Press Start 2P", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillStyle = '#0b1026'; c.fillText(g.tekst, 121, 171); c.fillStyle = g.tekst === 'MÅÅÅL!' ? '#ffd75e' : '#fff'; c.fillText(g.tekst, 120, 170);
      }
    }
  });

  /* ================= REDNINGSHELIKOPTER (luke 16) ================= */
  JK.spill.heli = () => {
    const BASE = { x0: 6, x1: 60, y: 150 };
    return {
      w: 320, h: 200,
      hjelp: 'Hold inne for å gi gass – helikopteret flyr mot fingeren/musa. (Tastatur: pil opp + pil venstre/høyre.) Land MYKT på isflakene for å plukke opp nissene, og fly dem hjem til basen. Unngå vannet!',
      start(g) {
        g.x = 33; g.y = BASE.y - 7; g.vx = 0; g.vy = 0; g.landet = true; g.ombord = 0; g.reddet = 0; g.ret = 1;
        g.flak = [118, 200, 282].map((x, i) => ({ x0: x - 19, x1: x + 19, y: 184, nisse: true, fase: i * 2 }));
      },
      oppdater(g, dt) {
        let gass = false, ax = 0;
        if (g.p.nede) { gass = true; ax = clamp((g.p.x - g.x) * 4, -170, 170); }
        if (g.keys.ArrowUp || g.keys[' ']) gass = true;
        if (g.keys.ArrowLeft) ax = -170; if (g.keys.ArrowRight) ax = 170;
        if (g.landet && !gass) { g.hud(this.status(g, 0)); return; }
        g.landet = false;
        const forrige = g.y + 7;
        g.vy += (gass ? -150 : 110) * dt;
        if (gass) g.vx += ax * dt;
        g.vx -= g.vx * 0.9 * dt;
        g.vy = clamp(g.vy, -120, 200);
        g.x += g.vx * dt; g.y += g.vy * dt;
        if (Math.abs(g.vx) > 8) g.ret = Math.sign(g.vx);
        if (g.x < 12) { g.x = 12; g.vx = 0; } if (g.x > 308) { g.x = 308; g.vx = 0; }
        if (g.y < 12) { g.y = 12; g.vy = 0; }
        const bunn = g.y + 7;
        const plattformer = [BASE].concat(g.flak);
        for (const p of plattformer) {
          if (g.vy >= 0 && bunn >= p.y && forrige <= p.y + 1 && g.x > p.x0 + 3 && g.x < p.x1 - 3) {
            if (g.vy > 80 || Math.abs(g.vx) > 70) return g.tap('Krasj! Du må lande mykere.');
            g.y = p.y - 7; g.vy = 0; g.vx = 0; g.landet = true;
            if (p.nisse) { p.nisse = false; g.ombord++; JK.lyd.pling(); }
            if (p === BASE && g.ombord) {
              g.reddet += g.ombord; g.ombord = 0; JK.lyd.pling();
              if (g.reddet >= 3) return g.vinn('Alle nissene er trygt hjemme!');
            }
          }
        }
        if (!g.landet && bunn > BASE.y + 2 && g.x < BASE.x1 + 10) return g.tap('Krasj i klippen!');
        if (bunn >= 190) return g.tap('Plask! Helikopteret havnet i sjøen.');
        g.hud(this.status(g, g.vy));
      },
      status(g, vy) {
        return 'Reddet: ' + g.reddet + '/3   Om bord: ' + g.ombord + '   Fart: ' + (vy > 80 ? 'FOR FORT!' : 'ok');
      },
      tegn(g, c) {
        JK.natt(c, 320, 200, 200);
        for (let dy = -8; dy <= 8; dy++) { const w = Math.floor(Math.sqrt(64 - dy * dy)); r(c, 270 - w, 26 + dy, w * 2, 1, '#fff6c9'); }
        r(c, 0, 188, 320, 12, '#123a66');
        for (let i = 0; i < 20; i++) r(c, (i * 17 + g.t * 12) % 330 - 6, 189 + (i % 3) * 3, 7, 1, '#2f6aa8');
        r(c, 0, BASE.y, BASE.x1, 50, '#3b4763'); r(c, 0, BASE.y, BASE.x1, 3, '#e4ecff'); r(c, 0, BASE.y + 3, BASE.x1, 2, '#ffd75e');
        c.font = '8px "Press Start 2P", monospace'; c.textAlign = 'center'; c.textBaseline = 'top'; c.fillStyle = '#ffd75e'; c.fillText('H', 33, 160);
        for (const f of g.flak) {
          r(c, f.x0, f.y, f.x1 - f.x0, 6, '#eaf2ff'); r(c, f.x0 + 3, f.y + 6, f.x1 - f.x0 - 6, 3, '#b7cdf0');
          if (f.nisse) emo(c, '🎅', (f.x0 + f.x1) / 2, f.y - 8 - (Math.sin(g.t * 5 + f.fase) > 0.5 ? 2 : 0), 14);
        }
        for (let i = 0; i < g.reddet; i++) emo(c, '🎅', 12 + i * 12, BASE.y - 8, 12);
        const x = Math.round(g.x), y = Math.round(g.y), d = g.ret;
        r(c, x - 8, y - 3, 16, 8, '#d6403a'); r(c, x + (d > 0 ? 2 : -7), y - 2, 5, 4, '#9fd0f5');
        r(c, x - (d > 0 ? 17 : -8), y - 1, 9, 3, '#d6403a'); r(c, x - (d > 0 ? 18 : -16), y - 4, 2, 5, '#d6403a');
        r(c, x - 1, y - 6, 2, 3, '#1a1a2e');
        const rot = g.landet ? 12 : (Math.floor(g.t * 30) % 2 ? 14 : 5);
        r(c, x - rot, y - 7, rot * 2, 1, '#dfe9ff');
        r(c, x - 7, y + 6, 14, 1, '#1a1a2e'); r(c, x - 5, y + 5, 1, 1, '#1a1a2e'); r(c, x + 4, y + 5, 1, 1, '#1a1a2e');
      }
    };
  };

  /* ================= NISSESPRINTEN (luke 17) ================= */
  JK.spill.sprint = () => {
    const PX = 14, MAAL = 150, GO = 1.6, MAKS = 9.5;
    const IS = [[38, 46], [78, 87], [116, 124]];
    const KAKER = [22, 60, 100, 134];
    const VENSTRE = ['ArrowLeft', 'a', 'A'], HOYRE = ['ArrowRight', 'd', 'D'];
    const paaIs = (d) => IS.some(([a, b]) => d >= a && d <= b);
    const sek = (t) => t.toFixed(1).replace('.', ',');
    const skrift = (c, tekst, x, y, str, farge) => {
      c.font = str + 'px "Press Start 2P", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = '#0b1026'; c.fillText(tekst, x + 1, y + 1); c.fillStyle = farge; c.fillText(tekst, x, y);
    };
    return {
      w: 320, h: 200,
      hjelp: 'Trykk så fort du kan på skjermen (bruk gjerne begge tomlene!) – eller veksle mellom ← og → på tastaturet. Ta igjen sleden før den letter! Pepperkaker gir turbo. Men på isen må du slutte å trykke og bare gli – ellers går du på trynet.',
      start(g) {
        g.d = 0; g.v = 0; g.fall = 0; g.sd = 24; g.sv = 0; g.sy = 0; g.side = null;
        g.kaker = KAKER.slice(); g.slutt = null; g.melding = ''; g.mt = 0; g.puff = []; g.steg = 0;
      },
      si(g, tekst) { g.melding = tekst; g.mt = 1.1; },
      tramp(g) {
        if (g.slutt) return;
        if (g.t < GO) {
          if (!g.fall) { g.fall = GO - g.t + 0.8; this.si(g, 'Tjuvstart!'); JK.lyd.feil(); }
          return;
        }
        if (g.fall > 0) return;
        if (paaIs(g.d)) { g.fall = 0.9; g.v = Math.max(g.v * 0.3, 2.5); this.si(g, 'Au! Glatt!'); JK.lyd.feil(); return; }
        g.v = Math.min(g.v + 1.15, Math.max(g.v, MAKS));
        g.steg++;
        JK.tone(180 + Math.random() * 80, 0.03, 'square', 0.025);
        g.puff.push({ x: g.d * PX - 6, y: 167, vx: -20 - Math.random() * 30, t: 0.35 });
      },
      trykk(g) { this.tramp(g); },
      tast(g, k) {
        const side = VENSTRE.includes(k) ? 'v' : HOYRE.includes(k) ? 'h' : null;
        if (!side) return;
        if (side === g.side && g.t >= GO && !g.fall) { this.si(g, 'Veksle ← →'); return; }
        g.side = side;
        this.tramp(g);
      },
      oppdater(g, dt) {
        const rt = g.t - GO;
        g.mt -= dt;
        for (const p of g.puff) { p.t -= dt; p.x += p.vx * dt; }
        g.puff = g.puff.filter((p) => p.t > 0);

        if (g.slutt) {
          const s = g.slutt;
          s.t -= dt;
          g.sv += 3 * dt; g.sd += g.sv * dt; g.sy += 45 * dt;
          if (s.vunnet) g.d = g.sd;
          else { g.v -= g.v * 2 * dt; g.d += g.v * dt; }
          if (s.t <= 0) s.vunnet ? g.vinn(s.msg) : g.tap(s.msg);
          return;
        }

        g.fall = Math.max(0, g.fall - dt);
        const is = paaIs(g.d);
        g.v -= g.v * (is ? 0.12 : 1.0) * dt;
        if (is) g.v = Math.max(g.v, 2.5); // glir alltid av isen
        g.d += g.v * dt;
        for (let i = g.kaker.length - 1; i >= 0; i--) {
          if (g.d >= g.kaker[i]) { g.kaker.splice(i, 1); g.v += 3; this.si(g, 'Turbo!'); JK.lyd.pling(); }
        }
        if (rt > 0) { g.sv = Math.min(1, rt / 1.5) * (5.1 + 0.05 * rt); g.sd += g.sv * dt; }

        const avstand = Math.max(0, g.sd - g.d - 1.2);
        g.hud('⏱ ' + sek(Math.max(0, rt)) + '   Sleden: ' + Math.ceil(avstand) + ' m foran');
        if (avstand <= 0) {
          const rek = JK.data.rekord || (JK.data.rekord = {});
          const ny = !rek.sprint || rt < rek.sprint;
          if (ny) { rek.sprint = rt; JK.lagre(); }
          g.slutt = { vunnet: true, t: 1.5, msg: 'Du rakk sleden på ' + sek(rt) + ' sekunder!' + (ny ? ' Ny rekord!' : ' (Rekorden din er ' + sek(rek.sprint) + ')') };
          JK.lyd.hopp();
        } else if (g.sd >= MAAL) {
          g.slutt = { vunnet: false, t: 1.5, msg: 'Sleden lettet uten deg! Du var ' + Math.ceil(avstand) + ' meter unna.' };
        }
      },
      tegn(g, c) {
        JK.natt(c, 320, 200, 118);
        const cam = g.d * PX - 100;
        // Fjell og skog i bakgrunnen
        for (let i = 0; i < 6; i++) {
          const x = ((i * 90 - cam * 0.12) % 540 + 540) % 540 - 90;
          for (let y = 0; y < 40; y++) r(c, x + 45 - y, 78 + y, y * 2, 1, y < 6 ? '#dfe9ff' : '#1c2748');
        }
        for (let i = 0; i < 9; i++) {
          const x = ((i * 55 - cam * 0.45) % 495 + 495) % 495 - 40;
          for (let y = 0; y < 24; y++) r(c, x - y * 0.35, 100 + y, y * 0.7 + 1, 1, y % 8 < 2 ? '#eaf1ff' : '#17492d');
        }
        // Løypa
        r(c, 0, 146, 320, 26, '#d3def6'); r(c, 0, 146, 320, 1, '#b7c6ea'); r(c, 0, 171, 320, 1, '#b7c6ea');
        for (let i = 0; i < 14; i++) r(c, ((i * 31 - cam) % 434 + 434) % 434 - 30, 152 + (i % 3) * 7, 8, 1, '#c3d0ee');
        c.font = '6px "Press Start 2P", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
        for (let m = Math.max(10, Math.ceil(cam / PX / 10) * 10); m < MAAL && m * PX - cam < 340; m += 10) {
          const x = m * PX - cam;
          r(c, x, 130, 1, 16, '#6b7aa8'); c.fillStyle = '#fff'; c.fillText(m, x, 126);
        }
        for (const [a, b] of IS) {
          const x0 = a * PX - cam, w = (b - a) * PX;
          if (x0 > 330 || x0 + w < -10) continue;
          r(c, x0, 147, w, 24, '#9fd8f5'); r(c, x0, 147, w, 1, '#e8f7ff');
          for (let i = 0; i < w / 18; i++) r(c, x0 + 6 + i * 18 + (i % 2) * 5, 152 + (i % 3) * 6, 7, 1, '#fff');
          emo(c, '⚠️', x0 - 18, 137, 11);
        }
        const fx = MAAL * PX - cam;
        if (fx < 360) { r(c, fx, 104, 2, 42, '#8a5a34'); r(c, fx - 30, 104, 32, 12, '#d6403a'); c.fillStyle = '#fff'; c.fillText('AVGANG', fx - 14, 110); }
        for (const k of g.kaker) emo(c, '🍪', k * PX - cam, 158, 12);
        for (const p of g.puff) r(c, p.x - cam, p.y - (0.35 - p.t) * 18, 2, 2, '#fff');

        // Sleden
        const sx = g.sd * PX - cam, sy = 156 - g.sy;
        if (sx < 360) {
          emo(c, '🦌', sx + 46, sy - 4, 18, true); emo(c, '🦌', sx + 28, sy - 4, 18, true);
          r(c, sx + 9, sy - 1, 14, 1, '#d9c7a0');
          emo(c, '🛷', sx, sy + 2, 22, true);
          if (g.slutt && g.slutt.vunnet) emo(c, '🎅', sx - 2, sy - 8, 14);
        } else {
          skrift(c, '🛷 ' + Math.ceil(g.sd - g.d) + ' m ➜', 270, 138, 7, '#ffd75e');
        }

        // Nissen
        if (!(g.slutt && g.slutt.vunnet)) {
          const x = Math.round(g.d * PX - cam);
          if (g.fall > 0 && g.t >= GO) {
            r(c, x - 10, 161, 15, 7, '#d6403a'); r(c, x - 4, 161, 2, 7, '#1a1a2e');
            emo(c, '🎅', x + 10, 162, 14); emo(c, '💫', x + 8, 148 + Math.sin(g.t * 10) * 2, 12);
          } else {
            const gli = paaIs(g.d) || g.v < 0.4;
            const fot = gli ? 0 : (Math.floor(g.d * 2.4) % 2 ? 3 : -3);
            const bob = gli ? 0 : Math.abs(Math.sin(g.d * 2.4 * Math.PI / 2)) * 2;
            r(c, x - 3 + fot, 160, 3, 7, '#1a1a2e'); r(c, x + 1 - fot, 160, 3, 7, '#1a1a2e');
            r(c, x - 6, 149 - bob, 12, 12, '#d6403a'); r(c, x - 6, 155 - bob, 12, 2, '#1a1a2e'); r(c, x - 1, 155 - bob, 2, 2, '#ffd75e');
            emo(c, '🎅', x, 142 - bob, 16);
          }
        }

        // Kart over løypa
        r(c, 20, 8, 280, 2, '#6b7aa8'); r(c, 299, 4, 2, 10, '#ffd75e');
        r(c, 20 + Math.min(1, g.sd / MAAL) * 278, 6, 5, 5, '#ffd75e');
        r(c, 20 + Math.min(1, g.d / MAAL) * 278, 5, 5, 7, '#d6403a');

        // Fartsmåler
        r(c, 10, 182, 82, 9, '#0b1026');
        r(c, 11, 183, Math.min(1, g.v / MAKS) * 80, 7, g.v >= g.sv ? '#3fae5a' : '#d6403a');
        r(c, 11 + Math.min(1, g.sv / MAKS) * 80, 181, 1, 11, '#ffd75e');
        c.font = '6px "Press Start 2P", monospace'; c.textAlign = 'left'; c.fillStyle = '#1a2242'; c.fillText('FART', 96, 187);

        if (g.tilstand !== 'spill') return;
        if (g.t < GO + 0.6) skrift(c, g.t < 0.8 ? 'KLAR…' : g.t < GO ? 'FERDIG…' : 'GÅ!', 160, 62, 16, g.t < GO ? '#fff' : '#ffd75e');
        else if (g.steg < 6 && !g.slutt) skrift(c, 'TRYKK!  ← → ← →', 160, 62, 9, '#fff');
        if (g.mt > 0) skrift(c, g.melding, 160, 84 - (1.1 - g.mt) * 8, 9, '#ffd75e');
      }
    };
  };

  /* ================= VINTERSYKLING (luke 20) ================= */
  JK.spill.runner = () => ({
    w: 320, h: 160,
    hjelp: 'Trykk (eller mellomrom) for å hoppe – du kan hoppe én gang til mens du er i lufta. Kom deg 400 meter uten å kræsje!',
    start(g) { g.y = 130; g.vy = 0; g.hopp = 0; g.m = 0; g.hinder = []; g.neste = 1.2; g.fart = 120; },
    hoppNaa(g) { if (g.hopp < 2) { g.vy = -255; g.hopp++; JK.lyd.hopp(); } },
    trykk(g) { this.hoppNaa(g); },
    tast(g, k) { if (k === ' ' || k === 'ArrowUp') this.hoppNaa(g); },
    oppdater(g, dt) {
      g.fart = Math.min(235, 120 + g.m * 0.3);
      g.m += g.fart * dt / 12;
      g.vy += 720 * dt; g.y += g.vy * dt;
      if (g.y >= 130) { g.y = 130; g.vy = 0; g.hopp = 0; }
      g.neste -= dt;
      if (g.neste <= 0) {
        const type = velg([{ e: '⛄', hh: 18 }, { e: '🪵', hh: 11 }, { e: '🎁', hh: 14 }, { e: '🌲', hh: 22 }]);
        g.hinder.push({ x: 340, e: type.e, hh: type.hh });
        g.neste = 0.85 + Math.random() * 1.0;
      }
      for (const o of g.hinder) {
        o.x -= g.fart * dt;
        if (Math.abs(o.x - 50) < 12 && g.y > 130 - o.hh + 3) return g.tap('Kræsj! Du kom ' + Math.floor(g.m) + ' meter.');
      }
      g.hinder = g.hinder.filter((o) => o.x > -20);
      g.hud(Math.floor(g.m) + ' / 400 m');
      if (g.m >= 400) g.vinn('400 meter på piggdekk – rått!');
    },
    tegn(g, c) {
      JK.natt(c, 320, 160, 130);
      const s = g.m * 12;
      for (let i = 0; i < 5; i++) {
        const x = ((i * 110 - s * 0.08) % 550 + 550) % 550 - 110;
        for (let y = 0; y < 50; y++) r(c, x + 50 - y, 80 + y, y * 2, 1, y < 8 ? '#dfe9ff' : '#1c2748');
      }
      for (let i = 0; i < 7; i++) {
        const x = ((i * 70 - s * 0.35) % 490 + 490) % 490 - 40;
        for (let y = 0; y < 22; y++) r(c, x - y * 0.35, 108 + y, y * 0.7 + 1, 1, y % 8 < 2 ? '#eaf1ff' : '#17492d');
      }
      for (let i = 0; i < 12; i++) r(c, ((i * 37 - s) % 444 + 444) % 444 - 20, 138 + (i % 4) * 5, 10, 1, '#b7c6ea');
      for (const o of g.hinder) emo(c, o.e, o.x, 130 - o.hh / 2, o.hh + 4);
      emo(c, '🚴', 50, g.y - 11, 24, true);
    }
  });

  /* ================= MASKINJAKT / BUESKYTING (luke 22) ================= */
  JK.spill.bue = () => {
    const FRA = { x: 34, y: 150 };
    return {
      w: 320, h: 200,
      hjelp: 'Trykk og dra BAKOVER (som en sprettert) for å spenne buen, og slipp for å skyte. Jo lenger du drar, jo hardere skudd. Treff 5 maskiner – du har 14 piler.',
      start(g) { g.piler = 14; g.treff = 0; g.skudd = []; g.dra = null; g.maal = []; g.nr = 0; this.nytt(g); this.nytt(g); },
      nytt(g) {
        const i = g.nr++;
        g.maal.push({ x: 170 + Math.random() * 130, y: 50 + Math.random() * 90, amp: 12 + Math.random() * 26, s: 0.9 + Math.random() * 1.3 + g.treff * 0.1, f: i * 1.7, hor: i % 3 === 2 });
      },
      trykk(g, x, y) { if (g.piler > 0) g.dra = { x, y }; },
      kraft(g) {
        let vx = (g.dra.x - g.p.x) * 4.2, vy = (g.dra.y - g.p.y) * 4.2;
        const l = Math.hypot(vx, vy);
        if (l > 430) { vx *= 430 / l; vy *= 430 / l; }
        return { vx, vy, l };
      },
      slipp(g) {
        if (!g.dra) return;
        const k = this.kraft(g); g.dra = null;
        if (k.l < 60) return;
        g.skudd.push({ x: FRA.x, y: FRA.y, vx: k.vx, vy: k.vy }); g.piler--; JK.lyd.skudd();
      },
      pos(g, m) { const a = Math.sin(g.t * m.s + m.f) * m.amp; return m.hor ? { x: m.x + a, y: m.y } : { x: m.x, y: m.y + a }; },
      oppdater(g, dt) {
        for (const s of g.skudd) {
          s.vy += 300 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
          for (const m of g.maal) {
            const p = this.pos(g, m);
            if (!m.truffet && Math.hypot(p.x - s.x, p.y - s.y) < 12) { m.truffet = true; s.borte = true; g.treff++; JK.lyd.pling(); }
          }
          if (s.x > 330 || s.y > 186 || s.x < -10) s.borte = true;
        }
        g.skudd = g.skudd.filter((s) => !s.borte);
        const igjen = g.maal.filter((m) => !m.truffet);
        const nye = g.maal.length - igjen.length;
        g.maal = igjen;
        g.hud('Treff: ' + g.treff + '/5   Piler: ' + g.piler);
        if (g.treff >= 5) return g.vinn('Blink! Skogen er trygg igjen.');
        for (let i = 0; i < nye; i++) this.nytt(g);
        if (g.piler <= 0 && !g.skudd.length) g.tap('Tomt for piler! Du traff ' + g.treff + '.');
      },
      tegn(g, c) {
        JK.natt(c, 320, 200, 184);
        for (let i = 0; i < 6; i++) { const x = 120 + i * 38; for (let y = 0; y < 30; y++) r(c, x - y * 0.4, 154 + y, y * 0.8 + 1, 1, y % 10 < 2 ? '#eaf1ff' : '#17492d'); }
        for (const m of g.maal) { const p = this.pos(g, m); emo(c, '🤖', p.x, p.y, 20); r(c, p.x - 3, p.y - 14, 6, 2, '#5ad1ff'); }
        emo(c, '🧝', FRA.x - 8, 162, 30);
        c.strokeStyle = '#8a5a34'; c.lineWidth = 2; c.beginPath(); c.arc(FRA.x - 4, FRA.y, 12, -1.2, 1.2); c.stroke();
        if (g.dra && g.p.nede) {
          const k = this.kraft(g);
          for (let i = 1; i <= 9; i++) {
            const t = i * 0.07;
            r(c, FRA.x + k.vx * t, FRA.y + k.vy * t + 150 * t * t, 2, 2, k.l < 60 ? '#6b7aa8' : '#ffd75e');
          }
        }
        c.strokeStyle = '#f7faff'; c.lineWidth = 2;
        for (const s of g.skudd) {
          const l = Math.hypot(s.vx, s.vy) || 1;
          c.beginPath(); c.moveTo(s.x - s.vx / l * 10, s.y - s.vy / l * 10); c.lineTo(s.x, s.y); c.stroke();
          r(c, s.x - 1, s.y - 1, 3, 3, '#ffd75e');
        }
      }
    };
  };

  /* ================= RAMPENISSENE (luke 23) ================= */
  JK.spill.whack = () => {
    const hull = [];
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) hull.push({ x: 42 + i * 78, y: 80 + j * 84 });
    return {
      w: 240, h: 300,
      hjelp: 'Rampenissene titter opp av pakkene. Trykk på dem før de forsvinner! Ta 15 nisser på 40 sekunder. Men la katten være i fred – den koster deg 3 sekunder.',
      start(g) { g.aktiv = hull.map(() => null); g.poeng = 0; g.tid = 40; g.neste = 0.6; },
      trykk(g, x, y) {
        hull.forEach((hl, i) => {
          const a = g.aktiv[i];
          if (a && !a.tatt && Math.abs(x - hl.x) < 34 && Math.abs(y - (hl.y - 14)) < 38) {
            a.tatt = true; a.t = 0.25;
            if (a.e === '🐱') { g.tid -= 3; JK.lyd.feil(); } else { g.poeng++; JK.lyd.pling(); }
          }
        });
      },
      oppdater(g, dt) {
        g.tid -= dt; g.neste -= dt;
        if (g.neste <= 0) {
          const ledig = hull.map((_, i) => i).filter((i) => !g.aktiv[i]);
          if (ledig.length) g.aktiv[velg(ledig)] = { e: Math.random() < 0.16 ? '🐱' : '🎅', t: Math.max(0.6, 1.05 - g.poeng * 0.03), maks: 0 };
          g.neste = Math.max(0.38, 0.8 - g.poeng * 0.025);
        }
        g.aktiv.forEach((a, i) => { if (a) { a.t -= dt; a.maks += dt; if (a.t <= 0) g.aktiv[i] = null; } });
        g.hud('Tatt: ' + g.poeng + '/15   ⏱ ' + Math.max(0, Math.ceil(g.tid)));
        if (g.poeng >= 15) g.vinn('Alle rampenissene er tatt på fersken!');
        else if (g.tid <= 0) g.tap('Tiden er ute! Du tok ' + g.poeng + ' nisser.');
      },
      tegn(g, c) {
        r(c, 0, 0, 240, 300, '#5b2a22');
        for (let y = 0; y < 300; y += 20) r(c, 0, y, 240, 1, '#4a2019');
        for (let i = 0; i < 12; i++) r(c, i * 22 + (i % 2) * 6, 8 + (i % 3) * 4, 5, 5, ['#ffd75e', '#3fae5a', '#d6403a', '#5ad1ff'][i % 4]);
        hull.forEach((hl, i) => {
          const a = g.aktiv[i];
          if (a) {
            const opp = a.tatt ? a.t / 0.25 : Math.min(1, a.maks / 0.12);
            emo(c, a.tatt ? (a.e === '🐱' ? '🙀' : '💫') : a.e, hl.x, hl.y - 6 - opp * 22, 30);
          }
          emo(c, '🎁', hl.x, hl.y + 10, 40);
        });
      }
    };
  };

  /* ================= NISSENS LEVERINGSRUTE (luke 24) ================= */
  JK.spill.levering = () => ({
    w: 320, h: 200,
    hjelp: 'Trykk (eller mellomrom) for å slippe en pakke. Treff pipene! Lever 10 pakker – du har 22 i sekken. Husk at husene beveger seg mens pakken faller.',
    start(g) { g.hus = []; g.x = 190; g.pakker = 22; g.levert = 0; g.fall = []; g.cd = 0; g.gnist = []; while (g.x < 700) this.nyttHus(g); },
    nyttHus(g) {
      const w = 34 + Math.floor(Math.random() * 22), hh = 34 + Math.floor(Math.random() * 46);
      g.hus.push({ x: g.x, w, hh, pipe: 8 + Math.floor(Math.random() * (w - 22)), farge: velg(['#8a3b34', '#3b5c8a', '#6b5a34', '#4a6b4f', '#7a4a7a']), fikk: false });
      g.x += w + 26 + Math.floor(Math.random() * 40);
    },
    slippPakke(g) {
      if (g.cd > 0 || g.pakker <= 0) return;
      g.fall.push({ x: 74, y: this.sledeY(g) + 8, vy: 20 }); g.pakker--; g.cd = 0.3; JK.lyd.klikk();
    },
    sledeY(g) { return 30 + Math.sin(g.t * 1.6) * 7; },
    trykk(g) { this.slippPakke(g); },
    tast(g, k) { if (k === ' ') this.slippPakke(g); },
    oppdater(g, dt) {
      const fart = 62 + g.levert * 4;
      g.cd -= dt;
      for (const hu of g.hus) hu.x -= fart * dt;
      g.x -= fart * dt;
      g.hus = g.hus.filter((hu) => hu.x + hu.w > -10);
      while (g.x < 380) this.nyttHus(g);
      for (const p of g.fall) {
        const fy = p.y;
        p.vy += 320 * dt; p.y += p.vy * dt;
        for (const hu of g.hus) {
          const topp = 190 - hu.hh, px0 = hu.x + hu.pipe, pt = topp - 22;
          if (p.x > px0 - 2 && p.x < px0 + 14 && fy <= pt + 4 && p.y >= pt) {
            p.borte = true; hu.fikk = true; g.levert++; JK.lyd.pling();
            for (let i = 0; i < 6; i++) g.gnist.push({ x: px0 + 6, y: pt, vx: (Math.random() - 0.5) * 60, vy: -30 - Math.random() * 50, t: 0.6 });
          } else if (!p.borte && p.x > hu.x - 2 && p.x < hu.x + hu.w + 2 && p.y >= topp - 8) { p.borte = true; JK.lyd.feil(); }
        }
        if (p.y > 188) p.borte = true;
      }
      g.fall = g.fall.filter((p) => !p.borte);
      for (const s of g.gnist) { s.t -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 150 * dt; }
      g.gnist = g.gnist.filter((s) => s.t > 0);
      g.hud('Levert: ' + g.levert + '/10   🎁 ' + g.pakker);
      if (g.levert >= 10) g.vinn('Alle pakkene er levert. God jul!');
      else if (g.pakker <= 0 && !g.fall.length) g.tap('Sekken er tom! Du leverte ' + g.levert + ' pakker.');
    },
    tegn(g, c) {
      JK.natt(c, 320, 200, 190);
      for (const hu of g.hus) {
        const topp = 190 - hu.hh, x = Math.round(hu.x);
        r(c, x + hu.pipe, topp - 22, 12, 22, '#5b3a2a'); r(c, x + hu.pipe - 1, topp - 23, 14, 3, '#f7faff');
        for (let i = 0; i < 12; i++) { r(c, x - 3 + i * (hu.w + 6) / 24, topp - i, (hu.w + 6) * (1 - i / 12), 1, '#3d2416'); }
        r(c, x - 3, topp - 1, hu.w + 6, 2, '#f7faff');
        r(c, x, topp, hu.w, hu.hh, hu.farge);
        for (let wy = topp + 8; wy < 180; wy += 16) for (let wx = x + 6; wx < x + hu.w - 10; wx += 14) r(c, wx, wy, 7, 8, hu.fikk ? '#ffcf6b' : '#1a2242');
      }
      for (const p of g.fall) emo(c, '🎁', p.x, p.y, 13);
      for (const s of g.gnist) r(c, s.x, s.y, 2, 2, '#ffd75e');
      const y = this.sledeY(g);
      emo(c, '🦌', 104, y, 18, true); emo(c, '🛷', 74, y + 2, 20, true); emo(c, '🎅', 72, y - 7, 13);
      r(c, 84, y + 2, 12, 1, '#d9c7a0');
    }
  });
})();
