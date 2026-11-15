/* ============================================================
   INNHOLDET I JULEKALENDEREN
   Her kan du endre tekster, quiz-spørsmål, videoer og premier
   uten å røre resten av koden.
   ============================================================ */
window.KALENDER = {
  aar: 2026,

  // Admin/test: legg til ?nisse=alle (alle luker åpne), ?nisse=12 (lat som det er
  // 12. desember) eller ?nisse=nullstill (slett all fremgang) i adresselinjen.
  // Bytt gjerne ordet «nisse» til noe hemmelig.
  adminTag: 'nisse',

  // Vises når luke 24 er fullført.
  julehilsen:
    'Du har klart alle 24 lukene – for en innsats! ' +
    'Nå er julescenen ferdig, og den er din. ' +
    'Du er en godbit, takk for at du er akkurat den du er. God jul! 🎄',

  luker: [
    {
      dag: 1, tittel: 'Pakkeregn', ikon: '🎁', type: 'spill', spill: 'fangst',
      intro: 'Sekken til nissen har revnet over fjellet! Styr kjelken og fang pakkene før de lander i snøen.',
      oppsett: {
        spiller: '🛷', gode: ['🎁', '🎄', '⭐', '🔔'], onde: ['🧦', '🧨'], maal: 20, navn: 'Pakker',
        hjelp: 'Fang 20 pakker! Dra fingeren/musa (eller bruk piltastene) for å styre kjelken. Styr unna gamle sokker og kinaputter – du har tre liv.'
      }
    },
    {
      dag: 2, tittel: 'Julequiz', ikon: '❓', type: 'quiz', krav: 5,
      intro: 'Hvor mye kan du egentlig om jula? Klarer du minst 5 av 7, venter det en premie.',
      kupong: 'Du velger film på neste filmkveld 🎬',
      sporsmaal: [
        // Det FØRSTE svaret er alltid det riktige. Rekkefølgen stokkes når quizen vises.
        { sp: 'Hva heter reinsdyret med den røde nesa?', svar: ['Rudolf', 'Rasmus', 'Robert', 'Roar'] },
        { sp: 'Hvilken dato feirer vi Lucia?', svar: ['13. desember', '6. desember', '21. desember', '1. desember'] },
        { sp: 'Hva gjemmer man i risgrøten på julaften?', svar: ['En mandel', 'En rosin', 'En mynt', 'En nøtt'] },
        { sp: 'Hvilket land sender hvert år et stort juletre til Trafalgar Square i London?', svar: ['Norge', 'Sverige', 'Finland', 'Canada'], fakta: 'Oslo har sendt et tre til London hvert år siden 1947, som takk for hjelpen under krigen.' },
        { sp: 'Hva kaller vi kvelden 23. desember?', svar: ['Lille julaften', 'Førjulskvelden', 'Nissekvelden', 'Juleforkvelden'] },
        { sp: 'Hvor mange lys brenner i adventsstaken fjerde søndag i advent?', svar: ['4', '3', '7', '24'] },
        { sp: 'Hva spiser nissen i sangen «På låven sitter nissen»?', svar: ['Julegrøt', 'Pepperkaker', 'Ribbe', 'Lutefisk'] }
      ]
    },
    {
      dag: 3, tittel: 'Tur-memory', ikon: '🃏', type: 'memory',
      intro: 'Finn alle parene! Snu to kort om gangen og husk hvor de ligger.',
      kort: ['🎣', '🏕️', '🔥', '🚲', '⛰️', '🎮', '🐟', '🍝']
    },
    {
      dag: 4, tittel: 'Nissens beatmaskin', ikon: '🎹', type: 'sequencer',
      intro: 'Lag din egen julelåt! Trykk på rutene for å legge inn toner og trommer, og trykk Spill. Musikken går i loop mens du bygger.'
    },
    {
      dag: 5, tittel: 'Bålmester', ikon: '🔥', type: 'utfordring',
      intro: 'Dagens oppdrag foregår ute! Klarer du å tenne et bål og lage noe godt på det? Ta med en voksen – og gjerne en venn.',
      video: 'NMRgAp2nXVs', videoTekst: 'Tips: slik tenner du bål med tennstål',
      steg: [
        'Finn tørr ved, kvister og never',
        'Bygg bålet – pyramide eller pagode, du bestemmer',
        'Tenn bålet med tennstål, eller med bare ÉN fyrstikk',
        'Lag noe godt: pinnebrød, pølser eller kakao',
        'Slokk bålet skikkelig og rydd opp etter deg'
      ]
    },
    {
      dag: 6, tittel: 'Hinderløype for ekorn', ikon: '🐿️', type: 'video',
      intro: 'En tidligere NASA-ingeniør ble lei av at ekornene stjal fuglematen. Løsningen? Verdens villeste hinderløype. (Videoen er på engelsk.)',
      video: 'hFZFjoX2cGg',
      oppdrag: 'Hva kan DU bygge? Lag en fuglemater av en melkekartong, eller en kulebane av papprør og teip. Heng fuglemateren utenfor vinduet og se hvem som kommer på besøk!'
    },
    {
      dag: 7, tittel: 'Isfiske', ikon: '🎣', type: 'spill', spill: 'isfiske',
      intro: 'Isen har lagt seg på vannet, og under svømmer fisken. Har du tålmodighet og timing?'
    },
    {
      dag: 8, tittel: 'Hemmelig melding', ikon: '🔐', type: 'kode',
      intro: 'Vi har snappet opp en kodet melding fra nissens verksted! Bokstavene er forskjøvet i alfabetet. Vri på kodehjulet til teksten gir mening, og finn kodeordet.',
      klartekst: 'GODT JOBBA, AGENT! NISSEN HAR GJEMT NØKKELEN TIL VERKSTEDET UNDER DEN STØRSTE GRANA. KODEORDET ER PEPPERKAKE.',
      skift: 5, kodeord: 'PEPPERKAKE'
    },
    {
      dag: 9, tittel: 'Nissepadel', ikon: '🎾', type: 'spill', spill: 'padel',
      intro: 'Nissen utfordrer deg til padelkamp! Husk at veggene er med i spillet.'
    },
    {
      dag: 10, tittel: 'Pikselkunstner', ikon: '🎨', type: 'tegning',
      intro: 'Tegn din egen pikselkunst! Det du lager, blir hengt opp på et skilt i julescenen på forsiden. Du kan komme tilbake og tegne noe nytt når du vil.',
      tips: { tekst: 'Vil du lære mer? Se «How To Pixel Art In 10 Minutes»', video: 'v-ibXM3xBjg' }
    },
    {
      dag: 11, tittel: 'Gamerquiz', ikon: '🎮', type: 'quiz', krav: 6,
      intro: 'Nå skal vi se hvem som egentlig kan spillene sine. Minst 6 av 8 riktige gir premie!',
      kupong: '30 minutter ekstra spilletid 🎮',
      sporsmaal: [
        { sp: 'Minecraft: Hva trenger du for å lage en fakkel?', svar: ['Pinne og kull', 'Pinne og flint', 'Planke og redstone', 'Kull og jern'] },
        { sp: 'Minecraft: Hva heter den grønne skapningen som sniker seg innpå deg og eksploderer?', svar: ['Creeper', 'Enderman', 'Zombie', 'Ghast'] },
        { sp: 'Horizon Zero Dawn: Hva heter hovedpersonen?', svar: ['Aloy', 'Ellie', 'Lara', 'Senua'] },
        { sp: 'Stormworks: Hva handler spillet først og fremst om?', svar: ['Å bygge kjøretøy og dra på redningsoppdrag', 'Å bygge byer', 'Å kjøre billøp', 'Å utforske verdensrommet'] },
        { sp: 'Roblox: Hva heter pengene i spillet?', svar: ['Robux', 'V-Bucks', 'Rocoins', 'Blox'] },
        { sp: 'Minecraft: Hvilken blokk bygger du portalen til Nether av?', svar: ['Obsidian', 'Diamant', 'Netherrack', 'Bedrock'] },
        { sp: 'Arc Raiders: Hva kalles maskinene du kjemper mot?', svar: ['ARC', 'Titans', 'Sentinels', 'Hunters'] },
        { sp: 'Hvilket land kommer både Minecraft og Arc Raiders fra?', svar: ['Sverige', 'USA', 'Japan', 'Norge'], fakta: 'Mojang (Minecraft) og Embark Studios (Arc Raiders) holder begge til i Stockholm.' }
      ]
    },
    {
      dag: 12, tittel: 'Hemmelig nisse', ikon: '🤫', type: 'utfordring',
      intro: 'I dag er DU nissen. Oppdraget: spre julestemning uten å bli oppdaget!',
      steg: [
        'Gjør noe hyggelig hjemme uten at noen vet det var deg (rydd ut av oppvaskmaskina, re opp en seng …)',
        'Send en melding til en venn eller en besteforelder og si noe fint',
        'Lag en liten overraskelse til noen: et hjemmelaget julekort, en tegning eller en kopp kakao'
      ]
    },
    {
      dag: 13, tittel: 'Lucia-labyrinten', ikon: '🕯️', type: 'spill', spill: 'labyrint',
      intro: 'Det er Lucia, og ute er det bekmørkt. Finn veien hjem til hytta gjennom snølabyrinten – med bare en liten lykt å lyse med.'
    },
    {
      dag: 14, tittel: 'Straffekast', ikon: '🤾', type: 'spill', spill: 'straffe',
      intro: 'Sju meter. Nissen står i mål, og han er overraskende kjapp. Klarer du å sette fem?'
    },
    {
      dag: 15, tittel: 'Verdensrekord-flyet', ikon: '✈️', type: 'video',
      intro: 'Dette papirflyet har fløyet over 69 meter – lenger enn en håndballbane og et halvt! Her viser han som fant det opp, hvordan du bretter det. (Videoen er på engelsk.)',
      video: 'EDiC9iMcWTc',
      oppdrag: 'Finn et A4-ark og brett flyet. Mål hvor langt det flyr, og utfordre resten av familien til flykonkurranse. Hvem kaster lengst?'
    },
    {
      dag: 16, tittel: 'Redningsaksjon', ikon: '🚁', type: 'spill', spill: 'heli',
      intro: 'Mayday, mayday! Tre nisser har drevet til havs på hvert sitt isflak. Fly ut med redningshelikopteret og hent dem hjem.'
    },
    {
      dag: 17, tittel: 'Carbonara-kokken', ikon: '🍝', type: 'spill', spill: 'fangst',
      intro: 'Ekte carbonara lages av egg, bacon, ost, pepper og pasta. Ikke fløte. Og i hvert fall ikke ananas.',
      oppsett: {
        spiller: '🍲', gode: ['🥚', '🥓', '🧀', '🍝', '🧂'], onde: ['🍍', '🍦', '🧦'], maal: 25, navn: 'Ingredienser',
        hjelp: 'Fang 25 ekte carbonara-ingredienser i gryta. Styr unna ananas, is og sokker – tre feil, og middagen er ødelagt!'
      }
    },
    {
      dag: 18, tittel: 'Tur- og sportsquiz', ikon: '⛰️', type: 'quiz', krav: 7,
      intro: 'Fjell, fiske, bål og ball. Minst 7 av 10 riktige gir premie!',
      kupong: 'Du bestemmer middagen en dag 🍝',
      sporsmaal: [
        { sp: 'Hva er fjellvettregel nummer 1?', svar: ['Planlegg turen og meld fra hvor du går', 'Ta alltid med sjokolade', 'Gå aldri alene', 'Start tidlig om morgenen'] },
        { sp: 'Fullfør fjellvettregelen: «Vend i tide, det er ingen skam å …»', svar: ['snu', 'hvile', 'spørre', 'fryse'] },
        { sp: 'Hva heter Norges høyeste fjell?', svar: ['Galdhøpiggen', 'Glittertind', 'Snøhetta', 'Gaustatoppen'], fakta: 'Galdhøpiggen er 2469 meter høyt.' },
        { sp: 'Hvilken fisk vandrer fra havet og opp i elva for å gyte?', svar: ['Laks', 'Torsk', 'Makrell', 'Sei'] },
        { sp: 'Hvilke tre ting må et bål ha for å brenne?', svar: ['Brensel, oksygen og varme', 'Ved, never og fyrstikker', 'Vind, ved og papir', 'Kull, luft og bensin'] },
        { sp: 'Når er det generelt bålforbud i og nær skog og mark i Norge?', svar: ['15. april – 15. september', '1. juni – 1. august', 'Hele året', '1. mai – 1. oktober'] },
        { sp: 'Hva kalles retten til å ferdes fritt og telte i norsk natur?', svar: ['Allemannsretten', 'Turloven', 'Friluftsplikten', 'Vandreretten'] },
        { sp: 'Hvilken vei peker den røde enden av kompassnåla?', svar: ['Nord', 'Sør', 'Øst', 'Mot nærmeste fjell'] },
        { sp: 'Hvor mange spillere er det på banen i en vanlig padelkamp?', svar: ['4', '2', '6', '8'] },
        { sp: 'Hvor mange spillere har et håndballag på banen samtidig?', svar: ['7', '6', '5', '11'] }
      ]
    },
    {
      dag: 19, tittel: 'Stjernejakt', ikon: '✨', type: 'utfordring',
      intro: 'I kveld går turen ut i mørket. Desember er den beste tiden på året for å se stjerner! (Er det overskyet? Ta turen en annen kveld – luka venter.)',
      steg: [
        'Kle deg godt og ta med hodelykt – og gjerne en venn eller en voksen',
        'Finn et mørkt sted og skru av lykta i ett helt minutt, så øynene venner seg til mørket',
        'Finn Karlsvogna, og bruk den til å finne Polarstjernen',
        'Finn Orion – se etter de tre stjernene på rekke i beltet',
        'Varm deg med noe godt i koppen etterpå'
      ]
    },
    {
      dag: 20, tittel: 'Vintersykling', ikon: '🚴', type: 'spill', spill: 'runner',
      intro: 'Piggdekkene er på! Sykle 400 meter gjennom vinterskogen uten å kræsje.'
    },
    {
      dag: 21, tittel: 'Knekk koden', ikon: '🧩', type: 'mastermind',
      intro: 'I dag er det vintersolverv – årets mørkeste dag. Fra i morgen snur sola! Men først: Nissen har låst verkstedet med en fargekode. Klarer du å knekke den?'
    },
    {
      dag: 22, tittel: 'Maskinjakt', ikon: '🏹', type: 'spill', spill: 'bue',
      intro: 'Maskinene har inntatt vinterskogen. Spenn buen, sikt godt – og husk at pila faller i en bue.'
    },
    {
      dag: 23, tittel: 'Rampenissene', ikon: '🎅', type: 'spill', spill: 'whack',
      intro: 'Lille julaften! Rampenissene har gjemt seg i pakkene og tyvsmaker på julegodteriet. Ta dem på fersken!'
    },
    {
      dag: 24, tittel: 'Nissens leveringsrute', ikon: '🛷', type: 'spill', spill: 'levering',
      intro: 'Julaften! Nissen har fått vondt i ryggen og trenger en vikar. Sleden er klar – slipp pakkene rett ned i pipene.'
    }
  ]
};
