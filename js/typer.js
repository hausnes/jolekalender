/* Luketyper som ikke er canvas-spill: quiz, memory, beatmaskin, utfordring, video, kode, tegning, fargekode */
(function () {
  'use strict';
  const JK = window.JK, el = JK.el;

  function videoBoks(id) {
    return el('div', { class: 'video' }, el('iframe', {
      src: 'https://www.youtube-nocookie.com/embed/' + id + '?rel=0',
      title: 'Video', allowfullscreen: true, loading: 'lazy',
      allow: 'accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen'
    }));
  }

  /* ================= QUIZ ================= */
  JK.typer.quiz = function (vert, luke, ferdig) {
    const boks = el('div', { class: 'kort quiz' });
    vert.append(boks);
    let nr, riktige;
    function start() { nr = 0; riktige = 0; vis(); }
    function vis() {
      boks.innerHTML = '';
      const q = luke.sporsmaal[nr];
      const fasit = q.svar[0];
      boks.append(
        el('div', { class: 'liten', text: 'Spørsmål ' + (nr + 1) + ' av ' + luke.sporsmaal.length + '  ·  Riktige: ' + riktige }),
        el('h3', { text: q.sp })
      );
      const knapper = el('div', { class: 'svar' });
      const etter = el('div', { class: 'etter' });
      JK.stokk(q.svar).forEach((s) => {
        const b = el('button', { class: 'knapp svarknapp', text: s });
        b.addEventListener('click', () => {
          const rett = s === fasit;
          if (rett) { riktige++; JK.lyd.pling(); } else JK.lyd.feil();
          knapper.querySelectorAll('button').forEach((k) => {
            k.disabled = true;
            if (k.textContent === fasit) k.classList.add('rett');
          });
          if (!rett) b.classList.add('galt');
          etter.append(
            el('p', { text: (rett ? '✅ Riktig! ' : '❌ Riktig svar: ' + fasit + '. ') + (q.fakta || '') }),
            el('button', { class: 'knapp', text: nr + 1 < luke.sporsmaal.length ? 'Neste >' : 'Se resultatet', onclick: () => { nr++; nr < luke.sporsmaal.length ? vis() : slutt(); } })
          );
        });
        knapper.append(b);
      });
      boks.append(knapper, etter);
    }
    function slutt() {
      boks.innerHTML = '';
      const ok = riktige >= luke.krav;
      boks.append(
        el('h3', { text: 'Du fikk ' + riktige + ' av ' + luke.sporsmaal.length + ' riktige!' }),
        el('p', { text: ok ? '🎉 Det holdt i massevis!' : 'Du trenger minst ' + luke.krav + ' riktige. Prøv en gang til – nå vet du jo litt mer!' }),
        el('button', { class: 'knapp', text: ok ? 'Ta quizen på nytt' : 'Prøv igjen', onclick: start })
      );
      if (ok) { JK.lyd.vinn(); ferdig(); }
    }
    start();
  };

  /* ================= MEMORY ================= */
  JK.typer.memory = function (vert, luke, ferdig) {
    const info = el('div', { class: 'spill-hud', text: 'Trekk: 0' });
    const brett = el('div', { class: 'memory' });
    vert.append(info, brett);
    function start() {
      brett.innerHTML = '';
      let apne = [], trekk = 0, funnet = 0, laast = false;
      info.textContent = 'Trekk: 0';
      JK.stokk(luke.kort.concat(luke.kort)).forEach((tegn) => {
        const k = el('button', { class: 'memkort', 'aria-label': 'Kort' }, el('span', { text: tegn }));
        k.addEventListener('click', () => {
          if (laast || k.classList.contains('snudd')) return;
          k.classList.add('snudd'); JK.lyd.klikk();
          apne.push({ k, tegn });
          if (apne.length < 2) return;
          trekk++; info.textContent = 'Trekk: ' + trekk;
          const [a, b] = apne; apne = [];
          if (a.tegn === b.tegn) {
            a.k.classList.add('funnet'); b.k.classList.add('funnet'); funnet++; JK.lyd.pling();
            if (funnet === luke.kort.length) {
              JK.lyd.vinn();
              info.textContent = '🎉 Alle parene funnet på ' + trekk + ' trekk!';
              vert.append(el('button', { class: 'knapp midt', text: 'Spill igjen', onclick: (e) => { e.target.remove(); start(); } }));
              ferdig();
            }
          } else {
            laast = true;
            setTimeout(() => { a.k.classList.remove('snudd'); b.k.classList.remove('snudd'); laast = false; }, 800);
          }
        });
        brett.append(k);
      });
    }
    start();
  };

  /* ================= BEATMASKIN ================= */
  JK.typer.sequencer = function (vert, luke, ferdig) {
    const RADER = [
      { n: 'C5', f: 523.25 }, { n: 'A4', f: 440 }, { n: 'G4', f: 392 }, { n: 'E4', f: 329.63 }, { n: 'D4', f: 293.66 }, { n: 'C4', f: 261.63 },
      { n: 'Bass', f: 130.81, bass: true },
      { n: 'Hi-hat', t: 'hat' }, { n: 'Skarp', t: 'skarp' }, { n: 'Stortr.', t: 'bass' }
    ];
    const STEG = 16;
    let m = JK.data.beat;
    if (!m || m.length !== RADER.length) m = RADER.map(() => new Array(STEG).fill(0));
    let bpm = JK.data.bpm || 110, lydtype = 'square', spiller = false, timer = 0, steg = 0, nesteTid = 0, runder = 0, meldt = false;

    const rutenett = el('div', { class: 'seq' });
    const celler = RADER.map((rad, ri) => {
      const radEl = el('div', { class: 'seq-rad' + (rad.t ? ' tromme' : rad.bass ? ' bassrad' : '') }, el('span', { class: 'seq-navn', text: rad.n }));
      const liste = [];
      for (let s = 0; s < STEG; s++) {
        const c = el('button', { class: 'seq-celle' + (s % 4 === 0 ? ' slag' : '') + (m[ri][s] ? ' paa' : ''), 'aria-label': rad.n + ' steg ' + (s + 1) });
        c.addEventListener('click', () => {
          m[ri][s] = m[ri][s] ? 0 : 1;
          c.classList.toggle('paa', !!m[ri][s]);
          if (m[ri][s]) lyd(ri, 0);
          lagre();
        });
        radEl.append(c); liste.push(c);
      }
      rutenett.append(radEl);
      return liste;
    });

    function lagre() { JK.data.beat = m; JK.data.bpm = bpm; JK.lagre(); }
    function antall() { return m.reduce((s, rad) => s + rad.reduce((a, b) => a + b, 0), 0); }
    function lyd(ri, naar) {
      const rad = RADER[ri];
      if (rad.t) JK.tromme(rad.t, naar);
      else if (rad.bass) JK.tone(rad.f, 0.3, 'triangle', 0.2, naar);
      else JK.tone(rad.f, 0.28, lydtype, lydtype === 'triangle' ? 0.16 : 0.07, naar);
    }
    function tikk() {
      const a = JK.lydCtx();
      if (!a) return;
      if (nesteTid < a.currentTime - 0.2) nesteTid = a.currentTime + 0.05;
      while (nesteTid < a.currentTime + 0.12) {
        const s = steg, forsink = Math.max(0, nesteTid - a.currentTime);
        for (let ri = 0; ri < RADER.length; ri++) if (m[ri][s]) lyd(ri, forsink);
        setTimeout(() => {
          rutenett.querySelectorAll('.naa').forEach((x) => x.classList.remove('naa'));
          if (spiller) celler.forEach((rad) => rad[s].classList.add('naa'));
        }, forsink * 1000);
        nesteTid += 60 / bpm / 4;
        steg = (steg + 1) % STEG;
        if (steg === 0) {
          runder++;
          if (!meldt && runder >= 2 && antall() >= 8) { meldt = true; status.textContent = '🎉 For en låt! Fortsett å bygge så mye du vil.'; ferdig(); }
        }
      }
    }
    function spill(paa) {
      spiller = paa;
      clearInterval(timer);
      spillKnapp.textContent = paa ? '⏹️ Stopp' : '▶️ Spill';
      if (paa) {
        const a = JK.lydCtx();
        if (!a) return;
        steg = 0; runder = 0; nesteTid = a.currentTime + 0.08;
        timer = setInterval(tikk, 25);
      } else rutenett.querySelectorAll('.naa').forEach((x) => x.classList.remove('naa'));
    }
    function sett(ny) {
      m = ny;
      celler.forEach((rad, ri) => rad.forEach((c, s) => c.classList.toggle('paa', !!m[ri][s])));
      lagre();
    }

    const spillKnapp = el('button', { class: 'knapp', text: '▶️ Spill', onclick: () => spill(!spiller) });
    const tempoTekst = el('span', { text: bpm + ' BPM' });
    const tempo = el('input', { type: 'range', min: 60, max: 170, value: bpm, 'aria-label': 'Tempo' });
    tempo.addEventListener('input', () => { bpm = Number(tempo.value); tempoTekst.textContent = bpm + ' BPM'; lagre(); });
    const lydvalg = el('select', { 'aria-label': 'Lyd' },
      el('option', { value: 'square', text: 'Lyd: 8-bit' }), el('option', { value: 'triangle', text: 'Lyd: Fløyte' }), el('option', { value: 'sawtooth', text: 'Lyd: Synth' }));
    lydvalg.addEventListener('change', () => { lydtype = lydvalg.value; });
    const status = el('p', { class: 'liten', text: 'Legg inn minst 8 lyder og la låta gå to runder for å fullføre luka.' });

    function bjelleklang() {
      const ny = RADER.map(() => new Array(STEG).fill(0));
      [0, 2, 4, 8, 10, 12].forEach((s) => { ny[3][s] = 1; });          // E E E – E E E
      [0, 8].forEach((s) => { ny[6][s] = 1; }); ny[6][12] = 1;
      for (let s = 0; s < STEG; s += 2) ny[7][s] = 1;
      [4, 12].forEach((s) => { ny[8][s] = 1; });
      [0, 6, 8, 14].forEach((s) => { ny[9][s] = 1; });
      sett(ny);
    }
    function tilfeldig() {
      const ny = RADER.map(() => new Array(STEG).fill(0));
      for (let s = 0; s < STEG; s++) {
        if (Math.random() < 0.55) ny[Math.floor(Math.random() * 6)][s] = 1;
        if (s % 4 === 0) ny[9][s] = 1;
        if (s % 8 === 4) ny[8][s] = 1;
        if (s % 2 === 0 && Math.random() < 0.8) ny[7][s] = 1;
        if (s % 8 === 0) ny[6][s] = 1;
      }
      sett(ny);
    }

    vert.append(
      el('div', { class: 'kort' },
        el('div', { class: 'verktoy' }, spillKnapp, el('label', { class: 'tempo' }, tempo, tempoTekst), lydvalg),
        el('div', { class: 'seq-rull' }, rutenett),
        el('div', { class: 'verktoy' },
          el('button', { class: 'knapp liten-knapp', text: '🔔 Bjelleklang-start', onclick: bjelleklang }),
          el('button', { class: 'knapp liten-knapp', text: '🎲 Tilfeldig', onclick: tilfeldig }),
          el('button', { class: 'knapp liten-knapp', text: '🗑️ Tøm', onclick: () => sett(RADER.map(() => new Array(STEG).fill(0))) })),
        status)
    );
    return () => { spiller = false; clearInterval(timer); };
  };

  /* ================= UTFORDRING ================= */
  JK.typer.utfordring = function (vert, luke, ferdig) {
    const huket = (JK.data.sjekk[luke.dag] = JK.data.sjekk[luke.dag] || []);
    const knapp = el('button', { class: 'knapp midt', text: 'Oppdrag utført! ⭐', onclick: () => { JK.lyd.vinn(); ferdig(); } });
    const oppdater = () => { knapp.disabled = !luke.steg.every((_, i) => huket[i]); };
    const liste = el('div', { class: 'sjekkliste' }, luke.steg.map((s, i) => {
      const boks = el('input', { type: 'checkbox' });
      boks.checked = !!huket[i];
      boks.addEventListener('change', () => { huket[i] = boks.checked; JK.lagre(); JK.lyd.klikk(); oppdater(); });
      return el('label', null, boks, el('span', { text: s }));
    }));
    oppdater();
    const kort = el('div', { class: 'kort' }, el('h3', { text: 'Dagens oppdrag' }), liste, el('p', { class: 'liten', text: 'Huk av etter hvert som du blir ferdig. Du kan komme tilbake senere – avkrysningene blir lagret.' }), knapp);
    vert.append(kort);
    if (luke.video) vert.append(el('div', { class: 'kort' }, el('h3', { text: luke.videoTekst || 'Tips' }), videoBoks(luke.video)));
  };

  /* ================= VIDEO ================= */
  JK.typer.video = function (vert, luke, ferdig) {
    vert.append(
      el('div', { class: 'kort' }, videoBoks(luke.video),
        el('p', { class: 'liten' }, 'Vises ikke videoen? ', el('a', { href: 'https://www.youtube.com/watch?v=' + luke.video, target: '_blank', rel: 'noopener', text: 'Åpne den på YouTube' }))),
      el('div', { class: 'kort' }, el('h3', { text: '🛠 Din tur!' }), el('p', { text: luke.oppdrag }),
        el('button', { class: 'knapp midt', text: 'Jeg har sett videoen ⭐', onclick: () => { JK.lyd.vinn(); ferdig(); } }))
    );
  };

  /* ================= HEMMELIG KODE (Cæsar-chiffer) ================= */
  JK.typer.kode = function (vert, luke, ferdig) {
    const ALFA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZÆØÅ';
    const flytt = (tekst, n) => tekst.split('').map((ch) => {
      const i = ALFA.indexOf(ch);
      return i < 0 ? ch : ALFA[(i + n + ALFA.length * 2) % ALFA.length];
    }).join('');
    const kodet = flytt(luke.klartekst.toUpperCase(), luke.skift);
    const ut = el('p', { class: 'kodetekst', text: kodet });
    const hjul = el('div', { class: 'kodehjul' });
    const tall = el('strong', { text: '0' });
    const skyv = el('input', { type: 'range', min: 0, max: ALFA.length - 1, value: 0, 'aria-label': 'Kodehjul' });
    function oppdater() {
      const n = Number(skyv.value);
      tall.textContent = n;
      ut.textContent = flytt(kodet, -n);
      hjul.textContent = ALFA + '\n' + flytt(ALFA, -n);
    }
    skyv.addEventListener('input', oppdater);
    oppdater();
    const felt = el('input', { type: 'text', class: 'tekstfelt', placeholder: 'Kodeord', autocomplete: 'off', autocapitalize: 'characters', maxlength: 30 });
    const svar = el('p', { class: 'liten', text: ' ' });
    const sjekk = () => {
      if (felt.value.trim().toUpperCase() === luke.kodeord.toUpperCase()) { svar.textContent = '🎉 Riktig kodeord! Verkstedet er åpent.'; JK.lyd.vinn(); ferdig(); }
      else { svar.textContent = '❌ Det var ikke kodeordet. Har du vridd hjulet riktig?'; JK.lyd.feil(); }
    };
    felt.addEventListener('keydown', (e) => { if (e.key === 'Enter') sjekk(); });
    vert.append(
      el('div', { class: 'kort' }, el('h3', { text: 'Meldingen' }), ut,
        el('label', { class: 'tempo' }, 'Kodehjul: ', skyv, tall), hjul,
        el('p', { class: 'liten', text: 'Øverste rad er bokstaven i den kodede meldingen, nederste rad er hva den egentlig betyr.' })),
      el('div', { class: 'kort' }, el('h3', { text: 'Hva er kodeordet?' }), el('div', { class: 'verktoy' }, felt, el('button', { class: 'knapp', text: 'Sjekk', onclick: sjekk })), svar)
    );
  };

  /* ================= PIKSELTEGNING ================= */
  JK.typer.tegning = function (vert, luke, ferdig) {
    const N = 16, PAL = JK.scene.palett;
    let bilde = (JK.data.tegning && JK.data.tegning.length === N * N) ? JK.data.tegning.slice() : new Array(N * N).fill(0);
    let farge = 3, verktoy = 'tegn', nede = false;
    const cv = el('canvas', { width: N * 12, height: N * 12, class: 'tegnebrett' });
    const c = cv.getContext('2d');
    function tegn() {
      for (let i = 0; i < N * N; i++) {
        const x = i % N, y = Math.floor(i / N);
        c.fillStyle = bilde[i] ? PAL[bilde[i]] : ((x + y) % 2 ? '#141c3d' : '#101733');
        c.fillRect(x * 12, y * 12, 12, 12);
      }
    }
    function fyll(i, fra, til) {
      if (fra === til) return;
      const ko = [i];
      while (ko.length) {
        const j = ko.pop();
        if (bilde[j] !== fra) continue;
        bilde[j] = til;
        const x = j % N;
        if (x > 0) ko.push(j - 1); if (x < N - 1) ko.push(j + 1);
        if (j >= N) ko.push(j - N); if (j < N * (N - 1)) ko.push(j + N);
      }
    }
    function bruk(e) {
      const b = cv.getBoundingClientRect();
      const x = Math.floor((e.clientX - b.left) / b.width * N), y = Math.floor((e.clientY - b.top) / b.height * N);
      if (x < 0 || y < 0 || x >= N || y >= N) return;
      const i = y * N + x;
      if (verktoy === 'fyll') fyll(i, bilde[i], farge);
      else bilde[i] = verktoy === 'visk' ? 0 : farge;
      tegn();
    }
    cv.addEventListener('pointerdown', (e) => { nede = true; try { cv.setPointerCapture(e.pointerId); } catch (_) { /* ignorer */ } bruk(e); e.preventDefault(); });
    cv.addEventListener('pointermove', (e) => { if (nede && verktoy !== 'fyll') bruk(e); });
    cv.addEventListener('pointerup', () => { nede = false; });
    cv.addEventListener('pointercancel', () => { nede = false; });

    const palett = el('div', { class: 'palett' });
    PAL.forEach((f, i) => {
      if (!i) return;
      const b = el('button', { class: 'fargeknapp' + (i === farge ? ' valgt' : ''), style: 'background:' + f, 'aria-label': 'Farge ' + i });
      b.addEventListener('click', () => {
        farge = i; if (verktoy === 'visk') velgVerktoy('tegn');
        palett.querySelectorAll('.valgt').forEach((x) => x.classList.remove('valgt')); b.classList.add('valgt');
      });
      palett.append(b);
    });
    const vknapper = {};
    function velgVerktoy(v) { verktoy = v; for (const k in vknapper) vknapper[k].classList.toggle('aktiv', k === v); }
    [['tegn', '✏️ Tegn'], ['visk', '🧽 Visk'], ['fyll', '🪣 Fyll']].forEach(([v, t]) => {
      vknapper[v] = el('button', { class: 'knapp liten-knapp', text: t, onclick: () => velgVerktoy(v) });
    });
    velgVerktoy('tegn');
    const svar = el('p', { class: 'liten', text: 'Trykk Lagre når du er fornøyd, så henger vi det opp i julescenen.' });
    function lagre() {
      if (bilde.filter(Boolean).length < 10) { svar.textContent = 'Tegn litt mer først – minst 10 piksler!'; JK.lyd.feil(); return; }
      JK.data.tegning = bilde.slice(); JK.lagre();
      svar.textContent = '🎉 Lagret! Se etter skiltet nede til venstre i julescenen.';
      JK.lyd.vinn(); ferdig();
    }
    function lastNed() {
      const stor = el('canvas', { width: 512, height: 512 }), sc = stor.getContext('2d');
      for (let i = 0; i < N * N; i++) if (bilde[i]) { sc.fillStyle = PAL[bilde[i]]; sc.fillRect((i % N) * 32, Math.floor(i / N) * 32, 32, 32); }
      el('a', { href: stor.toDataURL('image/png'), download: 'pikselkunst.png' }).click();
    }
    tegn();
    vert.append(
      el('div', { class: 'kort' }, el('div', { class: 'tegne-ramme' }, cv), palett,
        el('div', { class: 'verktoy' }, vknapper.tegn, vknapper.visk, vknapper.fyll,
          el('button', { class: 'knapp liten-knapp', text: '🗑️ Tøm', onclick: () => { bilde.fill(0); tegn(); } })),
        el('div', { class: 'verktoy' }, el('button', { class: 'knapp', text: '💾 Lagre', onclick: lagre }),
          el('button', { class: 'knapp liten-knapp', text: '⬇️ Last ned som bilde', onclick: lastNed })),
        svar)
    );
    if (luke.tips) vert.append(el('p', { class: 'liten midt-tekst' }, el('a', { href: 'https://www.youtube.com/watch?v=' + luke.tips.video, target: '_blank', rel: 'noopener', text: luke.tips.tekst + ' ↗' })));
  };

  /* ================= FARGEKODE (Mastermind) ================= */
  JK.typer.mastermind = function (vert, luke, ferdig) {
    const FARGER = ['🔴', '🟢', '🔵', '🟡', '🟣', '🟠'], MAKS = 5;
    const FORKLAR = '✅ = riktig plass. ↔️ = fargen er med, men på en annen plass. ✖️ = fargen er ikke i koden.';
    const boks = el('div', { class: 'kort mm' });
    vert.append(boks);
    function start() {
      const kode = JK.stokk(FARGER).slice(0, 4);
      let gjett = [], forsok = 0, slutt = false;
      boks.innerHTML = '';
      const historikk = el('div', { class: 'mm-historikk' });
      const rad = el('div', { class: 'mm-rad naa' });
      const status = el('p', { class: 'liten', text: 'Koden har 4 ulike farger, og du har ' + MAKS + ' forsøk. ' + FORKLAR });
      const plasser = [0, 1, 2, 3].map((i) => el('button', { class: 'mm-plass', 'aria-label': 'Plass ' + (i + 1), onclick: () => { if (!slutt) { gjett[i] = null; tegn(); } } }));
      const sjekkKnapp = el('button', { class: 'knapp', text: 'Sjekk', onclick: sjekk });
      rad.append(...plasser, sjekkKnapp);
      const valg = el('div', { class: 'mm-valg' }, FARGER.map((f) => el('button', {
        class: 'mm-farge', text: f, 'aria-label': 'Farge', onclick: () => {
          if (slutt) return;
          let i = 0; while (i < 4 && gjett[i]) i++;
          if (i < 4) { gjett[i] = f; JK.lyd.klikk(); tegn(); }
        }
      })));
      function tegn() {
        plasser.forEach((p, i) => { p.textContent = gjett[i] || ''; });
        sjekkKnapp.disabled = slutt || [0, 1, 2, 3].some((i) => !gjett[i]);
      }
      function sjekk() {
        forsok++;
        // Én markering per plass: rett = riktig plass, nesten = fargen er i koden, men på en annen plass
        const merke = gjett.map((f, i) => (kode[i] === f ? 'rett' : 'bom'));
        gjett.forEach((f, i) => {
          if (merke[i] !== 'bom') return;
          const k = kode.indexOf(f);
          // fargen finnes i koden, plassen dens er ikke allerede truffet, og den er ikke markert tidligere i raden
          if (k >= 0 && gjett[k] !== f && gjett.indexOf(f) === i) merke[i] = 'nesten';
        });
        const rett = merke.filter((m) => m === 'rett').length;
        const TEGN = { rett: '✅', nesten: '↔️', bom: '✖️' };
        historikk.append(el('div', { class: 'mm-rad' }, el('span', { class: 'mm-nr', text: forsok + '.' }),
          gjett.map((f, i) => el('span', { class: 'mm-brikke ' + merke[i] }, el('span', { text: f }), el('span', { class: 'mm-merke', text: TEGN[merke[i]] })))));
        if (rett === 4) {
          slutt = true; status.textContent = '🎉 Koden er knekt på ' + forsok + ' forsøk! Verkstedet er åpent.'; JK.lyd.vinn(); ferdig(); nyKnapp();
        } else if (forsok >= MAKS) {
          slutt = true; status.textContent = 'Tomt for forsøk! Koden var ' + kode.join(' ') + '. Trykk «Ny kode» for å prøve igjen.'; JK.lyd.feil(); nyKnapp();
        } else {
          const igjen = MAKS - forsok;
          status.textContent = (igjen === 1 ? 'Siste forsøk! ' : igjen + ' forsøk igjen. ') + FORKLAR; JK.lyd.klikk();
        }
        gjett = []; tegn();
      }
      function nyKnapp() { boks.append(el('button', { class: 'knapp midt', text: 'Ny kode', onclick: start })); }
      boks.append(historikk, rad, valg, status);
      tegn();
    }
    start();
  };
})();
