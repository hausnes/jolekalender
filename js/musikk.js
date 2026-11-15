/* Bakgrunnsmusikk: gamle julesanger spilt som chiptune, laget rett i nettleseren */
(function () {
  'use strict';
  const JK = window.JK;
  const TRINN = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

  function midi(navn) {
    const m = /^([A-G])(#|b)?(\d)$/.exec(navn);
    return TRINN[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (Number(m[3]) + 1) * 12;
  }
  const frekv = (m) => 440 * Math.pow(2, (m - 69) / 12);

  // "E4:2 E4:2 R:4" -> [{m, d}]  (R = pause, d = lengde i åttendedeler)
  function les(tekst) {
    return tekst.trim().split(/\s+/).map((bit) => {
      const [n, d] = bit.split(':');
      return { m: n === 'R' ? null : midi(n), d: Number(d) };
    });
  }
  // Lager en enkel bassgang ut fra én grunntone per takt
  function bass(akkorder, takt, opptakt) {
    const ut = [];
    if (opptakt) ut.push('R:' + opptakt);
    akkorder.trim().split(/\s+/).forEach((a) => {
      const g = midi(a);
      if (takt === 8) ut.push({ m: g, d: 4 }, { m: g + 7, d: 4 });
      else ut.push({ m: g, d: 2 }, { m: g + 7, d: 2 }, { m: g + 7, d: 2 });
    });
    return ut.map((x) => (typeof x === 'string' ? { m: null, d: Number(x.slice(2)) } : x));
  }

  const SANGER = [
    {
      navn: 'Bjelleklang', enhet: 0.17,
      mel: les(
        'E4:2 E4:2 E4:4 E4:2 E4:2 E4:4 E4:2 G4:2 C4:3 D4:1 E4:8 ' +
        'F4:2 F4:2 F4:3 F4:1 F4:2 E4:2 E4:2 E4:1 E4:1 E4:2 D4:2 D4:2 E4:2 D4:4 G4:4 ' +
        'E4:2 E4:2 E4:4 E4:2 E4:2 E4:4 E4:2 G4:2 C4:3 D4:1 E4:8 ' +
        'F4:2 F4:2 F4:3 F4:1 F4:2 E4:2 E4:2 E4:1 E4:1 G4:2 G4:2 F4:2 D4:2 C4:8'),
      bass: bass('C3 C3 C3 C3 F2 C3 D3 G2 C3 C3 C3 C3 F2 C3 G2 C3', 8), okt: 12
    },
    {
      navn: 'Glade jul', enhet: 0.3,
      mel: les(
        'G4:3 A4:1 G4:2 E4:6 G4:3 A4:1 G4:2 E4:6 D5:4 D5:2 B4:6 C5:4 C5:2 G4:6 ' +
        'A4:4 A4:2 C5:3 B4:1 A4:2 G4:3 A4:1 G4:2 E4:6 A4:4 A4:2 C5:3 B4:1 A4:2 G4:3 A4:1 G4:2 E4:6 ' +
        'D5:4 D5:2 F5:3 D5:1 B4:2 C5:6 E5:6 C5:3 G4:1 E4:2 G4:3 F4:1 D4:2 C4:6 R:6'),
      bass: bass('C3 C3 C3 C3 G2 G2 C3 C3 F2 F2 C3 C3 F2 F2 C3 C3 G2 G2 C3 C3 C3 G2 C3 C3', 6), okt: 0
    },
    {
      navn: 'Deck the Halls', enhet: 0.16,
      mel: les(
        'G4:3 F4:1 E4:2 D4:2 C4:2 D4:2 E4:2 C4:2 D4:1 E4:1 F4:1 D4:1 E4:3 D4:1 C4:2 B3:2 C4:4 ' +
        'G4:3 F4:1 E4:2 D4:2 C4:2 D4:2 E4:2 C4:2 D4:1 E4:1 F4:1 D4:1 E4:3 D4:1 C4:2 B3:2 C4:4 ' +
        'D4:3 E4:1 F4:2 D4:2 E4:3 F4:1 G4:2 D4:2 E4:1 F#4:1 G4:2 A4:1 B4:1 C5:2 B4:2 A4:2 G4:4 ' +
        'G4:3 F4:1 E4:2 D4:2 C4:2 D4:2 E4:2 C4:2 A4:1 A4:1 A4:1 A4:1 G4:3 F4:1 E4:2 D4:2 C4:4'),
      bass: bass('C3 C3 G2 C3 C3 C3 G2 C3 G2 C3 G2 G2 C3 C3 F2 C3', 8), okt: 12
    },
    {
      navn: 'Vi ønsker deg en god jul', enhet: 0.2,
      mel: les(
        'G3:2 C4:2 C4:1 D4:1 C4:1 B3:1 A3:2 A3:2 A3:2 D4:2 D4:1 E4:1 D4:1 C4:1 B3:2 G3:2 G3:2 ' +
        'E4:2 E4:1 F4:1 E4:1 D4:1 C4:2 A3:2 G3:1 G3:1 A3:2 D4:2 B3:2 C4:4 ' +
        'G3:2 C4:2 C4:2 C4:2 B3:4 B3:2 C4:2 B3:2 A3:2 G3:4 D4:2 E4:2 D4:2 C4:2 G4:2 G3:2 G3:1 G3:1 ' +
        'A3:2 D4:2 B3:2 C4:4 R:2'),
      bass: bass('C3 F2 D3 G2 E3 A2 G2 C3 C3 G2 A2 G2 C3 G2 G2 C3', 6, 2), okt: 12
    }
  ];

  let ut = null;       // hovedvolum
  let timer = 0;
  let hendelser = [], idx = 0, start = 0, lengde = 0, sangNr = 0;
  const M = (JK.musikk = { paa: false, navn: '' });

  function last(a, naar) {
    const s = SANGER[sangNr % SANGER.length];
    hendelser = [];
    let t = 0;
    for (const n of s.mel) {
      if (n.m != null) hendelser.push({ t: t * s.enhet, f: frekv(n.m + s.okt), d: n.d * s.enhet, v: 0 });
      t += n.d;
    }
    lengde = t * s.enhet;
    t = 0;
    for (const n of s.bass) {
      if (n.m != null) hendelser.push({ t: t * s.enhet, f: frekv(n.m), d: n.d * s.enhet, v: 1 });
      t += n.d;
    }
    hendelser.sort((x, y) => x.t - y.t);
    idx = 0;
    start = naar;
    M.navn = s.navn;
  }

  function note(a, h, naar) {
    const o = a.createOscillator(), g = a.createGain();
    o.type = h.v ? 'triangle' : 'square';
    o.frequency.value = h.f;
    const vol = h.v ? 0.55 : 0.22;
    const slutt = naar + Math.max(0.08, h.d * 0.92);
    g.gain.setValueAtTime(0.0001, naar);
    g.gain.linearRampToValueAtTime(vol, naar + 0.012);
    g.gain.exponentialRampToValueAtTime(vol * 0.45, naar + Math.min(0.25, h.d * 0.6));
    g.gain.setValueAtTime(vol * 0.45, slutt - 0.03);
    g.gain.linearRampToValueAtTime(0.0001, slutt);
    o.connect(g); g.connect(ut);
    o.start(naar); o.stop(slutt + 0.02);
  }

  function planlegg() {
    const a = JK.lydCtx();
    if (!a || !M.paa) return;
    // Hvis fanen har ligget i bakgrunnen, hopp frem i stedet for å spille alt på én gang
    while (idx < hendelser.length && start + hendelser[idx].t < a.currentTime - 0.05) idx++;
    while (idx < hendelser.length && start + hendelser[idx].t < a.currentTime + 0.3) {
      const h = hendelser[idx++];
      note(a, h, Math.max(a.currentTime, start + h.t));
    }
    if (idx >= hendelser.length && a.currentTime > start + lengde + 0.8) {
      sangNr++;
      last(a, a.currentTime + 0.1);
    }
  }

  M.start = function () {
    const a = JK.lydCtx();
    if (!a || M.paa) return;
    if (!ut) {
      ut = a.createGain();
      ut.connect(a.destination);
    }
    ut.gain.value = M.dempet ? 0 : 0.1;
    M.paa = true;
    last(a, a.currentTime + 0.15);
    timer = setInterval(planlegg, 60);
  };
  M.stopp = function () {
    M.paa = false;
    clearInterval(timer);
    if (ut) ut.gain.value = 0;
  };
  // Midlertidig demping (f.eks. mens en video eller beatmaskinen spiller)
  M.demp = function (av) {
    M.dempet = !!av;
    if (ut && M.paa) ut.gain.value = av ? 0 : 0.1;
  };
})();
