# Delia

Tre giochi da toccare per bimbi di 2-3 anni, senza testi, punteggi o pubblicità.

- **Zip**: si apre e si chiude trascinando il cursore, e da dentro esce una sorpresa
- **Pop it**: bolle di silicone arcobaleno da schiacciare
- **Verdure**: carota, cetriolo, pomodoro e melanzana da affettare e mettere nella ciotola; poi si versano in padella, si fanno saltare, si mettono nel piatto e si danno da mangiare a un bebè, a cui alla fine si fa il bagnetto e si cambia il pannolino, lo si porta a passeggio e lo si mette a nanna. La storia si salva scena per scena

**Gioca:** https://sandrotaje.github.io/delia/

## Installarlo sul tablet

- **iPad**: apri il link in Safari, Condividi, "Aggiungi alla schermata Home"
- **Android**: apri il link in Chrome, menu, "Aggiungi a schermata Home" o "Installa app"

Dopo la prima apertura funziona anche senza internet.

## Codice

HTML, canvas e Web Audio, senza librerie né build. Per provarlo in locale: `python3 -m http.server`.

| File | Contenuto |
| --- | --- |
| `js/comune.js` | valori da regolare, suoni, coriandoli, disegni condivisi |
| `js/zip.js`, `js/popit.js`, `js/verdure.js` | un gioco per file |
| `js/cucina.js` | la seconda parte delle verdure: padella, piatto e bimbo (per provarla subito: `#cucina` in fondo all'indirizzo) |
| `js/pannolino.js` | il cambio del pannolino (per provarlo subito: `#pannolino`) |
| `js/bagnetto.js` | il bagnetto: spugna, doccetta, asciugamano (per provarlo subito: `#bagnetto`) |
| `js/passeggiata.js` | vestirsi e passeggiata col passeggino (`#passeggiata`, `#strada`) |
| `js/nanna.js` | ciuccio, copertina, culla e luce spenta (`#nanna`) |
| `js/bebe.js` | la testa del bebè, usata in tutte le scene |
| `js/avvio.js` | passaggio tra i giochi, tocchi, ciclo di disegno |
| `sw.js` | funzionamento offline |
