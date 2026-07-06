# Mappa interattiva — Servizio Ciclo passivo

Sito statico, navigabile e pubblicabile su GitHub Pages, che presenta in forma di mappa interattiva il Servizio Ciclo passivo dell'Università degli Studi di Bergamo, con focus sul ruolo del responsabile del servizio.

## Finalità del progetto

Strumento visuale a supporto di un corso di formazione sulle soft skills. Il sito aiuta un gruppo di lavoro a comprendere cosa fa il responsabile del servizio, quali sono dimensione e componenti del servizio, dove si trova, da quali funzioni e uffici dipende per operare, quali stakeholder segue e quali sono i punti delicati da gestire sul piano organizzativo, relazionale e delle soft skills.

## Struttura del repository

```
ciclo-passivo/
├── index.html   struttura delle sezioni e della mappa
├── style.css    stile (palette istituzionale, layout responsive, presentazione)
├── script.js    logica: caricamento dati, rendering, mappa, filtri, presentazione
├── data.json    tutti i contenuti in forma strutturata
└── README.md    questo file
```

Tutti i contenuti stanno in `data.json` e vengono caricati via JavaScript: per modificare testi, nominativi o schede è sufficiente intervenire su quel file, senza toccare il codice.

## Come aprire il sito localmente

Il sito carica `data.json` tramite `fetch`. Aprendo `index.html` con un doppio clic (protocollo `file://`) molti browser bloccano questa richiesta. Va quindi avviato un piccolo server locale dalla cartella del progetto.

Con Python:

```
cd ciclo-passivo
python3 -m http.server 8000
```

Poi apri `http://localhost:8000` nel browser. In alternativa, con Node installato, `npx serve`.

## Come pubblicarlo con GitHub Pages

1. crea un repository su GitHub e carica i file della cartella (`index.html` in radice).
2. vai su **Settings › Pages**.
3. alla voce **Build and deployment**, come *Source* scegli **Deploy from a branch**.
4. seleziona il branch (ad esempio `main`) e la cartella `/ (root)`, poi **Save**.
5. dopo qualche minuto il sito è online all'indirizzo indicato da GitHub (`https://<utente>.github.io/<repo>/`).

Su GitHub Pages `fetch` di `data.json` funziona senza bisogno di configurazioni.

## Interazioni disponibili

Mappa centrale con nodi cliccabili che aprono la sezione corrispondente, navigazione laterale con evidenziazione della sezione attiva, card espandibili nella sezione "Cosa fa", filtro stakeholder interni ed esterni, filtro dei punti delicati per area (contabile, relazionale, organizzativa, controllo), interruttore "Sintesi / Dettagli" per la lettura, modalità presentazione che mostra una sezione alla volta con frecce e tastiera.

## Fonti utilizzate

Il sito è costruito a partire da fonti pubbliche dell'Università degli Studi di Bergamo:

- Funzionigramma: https://trasparenza.unibg.it/sites/trasparenza/files/trasparenza/all_2_funzionigramma_firmato_prot_0.pdf
- Posizioni organizzative: https://trasparenza.unibg.it/amministrazione-trasparente/personale/posizioni-organizzative
- CV pubblico del responsabile: https://trasparenza.unibg.it/sites/trasparenza/files/trasparenza/cv_europass_per_pubblicazione_in_at_-_sergio_grazioli-signed.pdf
- Rubrica del Servizio Ciclo passivo: https://www.unibg.it/rubrica/ciclo-passivo

## Nota metodologica

Il sito è costruito a partire da fonti pubbliche dell'Università degli Studi di Bergamo: funzionigramma, pagina delle posizioni organizzative, CV pubblico e rubrica del Servizio Ciclo passivo. Alcune sezioni, in particolare quelle relative ai punti delicati e alle soft skills, sono ricostruzioni organizzative ragionate e non attribuzioni personali.

La rubrica consente di ricavare il personale afferente al servizio, ma non consente di conoscere dall'esterno la distribuzione effettiva dei carichi, le mansioni puntuali o le criticità operative interne.

## Nota su dati personali e pubblicazione

La sezione "Dimensione e componenti" riporta undici nominativi reali. Se il sito viene pubblicato su GitHub Pages diventa pubblico e indicizzabile dai motori di ricerca, in un contesto diverso da quello per cui i dati compaiono nelle fonti istituzionali. Prima della pubblicazione online conviene valutare se mantenere i nominativi completi o adottare una versione ridotta (solo il responsabile in qualità di posizione organizzativa, oppure elenco aggregato o anonimizzato). Per passare a una versione anonimizzata è sufficiente modificare l'elenco in `data.json`, senza toccare il codice.
