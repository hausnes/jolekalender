# jolekalender

Jolekalender 2026 – en retro julekalender i pikselgrafikk med 24 luker: småspill, quiz, utfordringer, videoer, en beatmaskin og en pikseltegner. Ren HTML, CSS og JavaScript, uten byggesteg.

## Kjøre lokalt

Åpne `index.html` rett i nettleseren, eller start en enkel server:

```
python -m http.server 8000
```

## Testing (admin)

Legg til en tag i adresselinja:

| Adresse | Hva skjer |
| --- | --- |
| `?nisse=alle` | Alle luker er åpne |
| `?nisse=12` | Later som det er 12. desember |
| `?nisse=nullstill` | Sletter all fremgang på denne enheten |

Ordet `nisse` kan byttes ut i `js/innhold.js` (`adminTag`).

## Endre innhold

Alt av tekster, quizspørsmål, videoer og premier ligger i `js/innhold.js`.

- **Quiz:** det første svaret i lista er alltid det riktige. Rekkefølgen blir stokket.
- **Video:** `video` er ID-en fra YouTube-adressa (det som står etter `watch?v=`).
- **Premier:** feltet `kupong` på en luke blir vist i premieskapet når luka er fullført.
- **Julehilsen:** `julehilsen` vises når luke 24 er fullført.

## Filer

| Fil | Innhold |
| --- | --- |
| `js/innhold.js` | De 24 lukene |
| `js/core.js` | Lagring, dato/admin, lyd og spillramme |
| `js/musikk.js` | Julemusikk som chiptune (laget i nettleseren) |
| `js/scene.js` | Julescenen på forsiden |
| `js/spill.js` | Canvas-spillene |
| `js/typer.js` | Quiz, memory, beatmaskin, utfordring, video, kode, tegning, fargekode |
| `js/app.js` | Forside, luker, premier og navigasjon |

Fremgangen lagres i `localStorage` i nettleseren, så den følger enheten (mobil og PC har hver sin).
