/* Selve kalenderen: forside, luker, premier og navigasjon */
(function () {
  'use strict';
  const JK = window.JK, el = JK.el, K = JK.K, data = JK.data;
  const app = document.getElementById('app');
  const musikkKnapp = document.getElementById('musikk-knapp');
  let stoppAktiv = null;   // rydder opp etter luka som er åpen
  const STILLE = { video: 1, sequencer: 1 };   // luketyper der bakgrunnsmusikken dempes

  const luke = (n) => K.luker.find((l) => l.dag === n);
  const antallFerdig = () => K.luker.filter((l) => data.ferdig[l.dag]).length;

  /* ---------- Musikk ---------- */
  function oppdaterMusikkKnapp() {
    musikkKnapp.textContent = data.musikk ? '🎵 PÅ' : '🔇 AV';
    musikkKnapp.classList.toggle('av', !data.musikk);
  }
  musikkKnapp.addEventListener('click', (e) => {
    e.stopPropagation();
    data.musikk = !data.musikk; JK.lagre();
    if (data.musikk) JK.musikk.start(); else JK.musikk.stopp();
    oppdaterMusikkKnapp();
  });
  // Nettlesere tillater ikke lyd før brukeren har trykket på noe
  const forsteTrykk = () => {
    document.removeEventListener('pointerdown', forsteTrykk);
    document.removeEventListener('keydown', forsteTrykk);
    if (data.musikk) JK.musikk.start();
  };
  document.addEventListener('pointerdown', forsteTrykk);
  document.addEventListener('keydown', forsteTrykk);
  oppdaterMusikkKnapp();

  /* ---------- Forside ---------- */
  function visHjem() {
    rydd();
    const naa = JK.dagNaa();
    const ferdige = antallFerdig();
    const cv = el('canvas', { width: JK.scene.W, height: JK.scene.H, class: 'scene', 'aria-label': 'Julescene i pikselgrafikk' });

    let status;
    if (naa === 0) {
      const d = JK.dagerTilStart();
      status = 'Første luke åpner 1. desember – ' + (d === 1 ? 'bare 1 dag' : d + ' dager') + ' igjen!';
    } else if (new Date().getFullYear() > K.aar && !JK.admin) status = 'God jul! Alle lukene er åpne.';
    else if (data.ferdig[naa]) status = 'I dag er det ' + naa + '. desember. Dagens luke er fullført ⭐';
    else status = 'I dag er det ' + naa + '. desember. Dagens luke venter på deg!';

    const rutenett = el('div', { class: 'luker' }, K.luker.map((l) => {
      const aapen = l.dag <= naa, gjort = !!data.ferdig[l.dag];
      const b = el('button', {
        class: 'luke f' + (l.dag % 4) + (aapen ? '' : ' laast') + (gjort ? ' ferdig' : '') + (l.dag === naa && !gjort ? ' idag' : ''),
        'aria-label': 'Luke ' + l.dag + (aapen ? (gjort ? ', fullført' : '') : ', låst')
      },
        el('span', { class: 'tall', text: l.dag }),
        gjort ? el('span', { class: 'ikon', text: l.ikon }) : null,
        gjort ? el('span', { class: 'stjerne', text: '⭐' }) : null,
        aapen ? null : el('span', { class: 'laas', text: '🔒' }));
      b.addEventListener('click', () => {
        if (!aapen) {
          const igjen = l.dag - naa;
          b.classList.remove('rist'); void b.offsetWidth; b.classList.add('rist');
          JK.lyd.feil();
          JK.toast(naa === 0 ? 'Luke ' + l.dag + ' åpner ' + l.dag + '. desember. Ingen sniktitting! 🎅'
            : 'Luke ' + l.dag + ' åpner om ' + (igjen === 1 ? '1 dag' : igjen + ' dager') + '. Ingen sniktitting! 🎅');
          return;
        }
        JK.lyd.klikk();
        b.classList.add('aapner');
        setTimeout(() => { location.hash = '#/luke/' + l.dag; }, 280);
      });
      return b;
    }));

    const kuponger = K.luker.filter((l) => l.kupong && data.ferdig[l.dag]);
    const nyeste = K.luker.filter((l) => data.ferdig[l.dag]).map((l) => JK.scene.navn[l.dag]);

    app.append(el('div', null,
      el('header', { class: 'topp' },
        el('h1', null, el('span', { class: 'jul', text: 'JULE' }), 'KALENDER'),
        el('p', { class: 'undertittel', text: status })),
      JK.admin ? el('p', { class: 'admin', text: '🔧 Testmodus: later som det er ' + naa + '. desember' }) : null,
      el('div', { class: 'scene-boks' }, cv),
      el('div', { class: 'fremgang' },
        el('div', { class: 'fremgang-tekst', text: '⭐ ' + ferdige + ' / 24 luker fullført' }),
        el('div', { class: 'strek' }, el('div', { class: 'fyll', style: 'width:' + (ferdige / 24 * 100) + '%' })),
        el('p', { class: 'liten', text: ferdige === 0 ? 'Hver luke du fullfører, legger til noe nytt i julescenen over. Hva dukker opp?' : ferdige === 24 ? 'Julescenen er komplett. God jul! 🎄' : 'I scenen så langt: ' + nyeste.join(' · ') })),
      rutenett,
      kuponger.length ? el('section', { class: 'kort premieskap' }, el('h2', { text: '🏆 Premieskapet' }),
        kuponger.map((l) => el('div', { class: 'kupong' }, el('span', { class: 'kupong-luke', text: 'Luke ' + l.dag }), el('span', { text: l.kupong }))),
        el('p', { class: 'liten', text: 'Vis kupongen til pappa for å løse den inn.' })) : null,
      el('footer', { class: 'bunn', text: 'Laget med ❤ av pappa · God jul!' })
    ));
    JK.scene.start(cv);
    window.scrollTo(0, 0);
  }

  /* ---------- En luke ---------- */
  function visLuke(n) {
    rydd();
    const l = luke(n);
    const merke = el('span', { class: 'merke', text: data.ferdig[n] ? '⭐ Fullført' : '' });
    const innhold = el('div', { class: 'innhold' });
    app.append(
      el('div', { class: 'side' },
        el('nav', { class: 'luke-topp' },
          el('a', { class: 'knapp tilbake', href: '#/', text: '< Kalenderen' }),
          merke),
        el('h2', { class: 'luke-tittel' }, el('span', { class: 'luke-nr', text: 'Luke ' + n }), ' ' + l.ikon + ' ' + l.tittel),
        el('p', { class: 'intro', text: l.intro }),
        data.ferdig[n] && l.kupong ? el('div', { class: 'kupong' }, el('span', { class: 'kupong-luke', text: 'Premie' }), el('span', { text: l.kupong })) : null,
        innhold)
    );
    if (STILLE[l.type]) JK.musikk.demp(true);
    const ferdig = () => {
      if (data.ferdig[n]) return;
      data.ferdig[n] = true; JK.lagre();
      merke.textContent = '⭐ Fullført';
      setTimeout(() => visPremie(l), 700);
    };
    const stopp = JK.typer[l.type](innhold, l, ferdig);
    stoppAktiv = () => { if (typeof stopp === 'function') stopp(); JK.musikk.demp(false); };
    window.scrollTo(0, 0);
  }

  function visPremie(l) {
    if (location.hash !== '#/luke/' + l.dag) return;
    const lukk = () => bakgrunn.remove();
    const konfetti = el('div', { class: 'konfetti' });
    const tegn = ['⭐', '🎄', '❄️', '🎁', '🔔', '✨'];
    for (let i = 0; i < 28; i++) {
      konfetti.append(el('span', { text: tegn[i % tegn.length], style: 'left:' + (Math.random() * 100) + '%;animation-delay:' + (Math.random() * 1.2) + 's;animation-duration:' + (2.2 + Math.random() * 2) + 's' }));
    }
    const bakgrunn = el('div', { class: 'modal' }, konfetti,
      el('div', { class: 'modal-boks', role: 'dialog', 'aria-modal': 'true' },
        el('div', { class: 'stor-stjerne', text: '⭐' }),
        el('h2', { text: 'Luke ' + l.dag + ' fullført!' }),
        el('p', { text: 'Nytt i julescenen:' }),
        el('p', { class: 'premie-navn', text: JK.scene.navn[l.dag] }),
        l.kupong ? el('div', { class: 'kupong' }, el('span', { class: 'kupong-luke', text: 'Premie' }), el('span', { text: l.kupong })) : null,
        l.dag === 24 ? el('p', { class: 'julehilsen', text: K.julehilsen }) : null,
        el('div', { class: 'verktoy' },
          el('button', { class: 'knapp', text: 'Se julescenen', onclick: () => { lukk(); location.hash = '#/'; } }),
          el('button', { class: 'knapp liten-knapp', text: 'Bli her', onclick: lukk }))));
    document.body.append(bakgrunn);
  }

  /* ---------- Navigasjon ---------- */
  function rydd() {
    if (stoppAktiv) { try { stoppAktiv(); } catch (e) { /* ignorer */ } stoppAktiv = null; }
    document.querySelectorAll('.modal').forEach((m) => m.remove());
    app.innerHTML = '';
  }
  function rute() {
    const m = /^#\/luke\/(\d+)$/.exec(location.hash);
    if (m) {
      const n = Number(m[1]);
      if (luke(n) && n <= JK.dagNaa()) return visLuke(n);
      JK.toast('Den luka er ikke åpen ennå 🎅');
      history.replaceState(null, '', location.pathname + location.search + '#/');
    }
    visHjem();
  }
  window.addEventListener('hashchange', rute);
  rute();

  /* ---------- Påskeegg (eller juleegg?): ↑↑↓↓←→←→ gir snøstorm ---------- */
  const HEMMELIG = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight'];
  let pos = 0;
  window.addEventListener('keydown', (e) => {
    pos = e.key === HEMMELIG[pos] ? pos + 1 : (e.key === HEMMELIG[0] ? 1 : 0);
    if (pos === HEMMELIG.length) {
      pos = 0;
      JK.scene.storm = !JK.scene.storm;
      JK.toast(JK.scene.storm ? '❄️ SNØSTORM! Du fant den hemmelige koden.' : 'Stormen har lagt seg.');
      JK.lyd.vinn();
    }
  });
})();
