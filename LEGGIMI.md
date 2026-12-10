# Nido – la casa condivisa

App per gestire la casa insieme: casa 2D animata con le stanze, oggetti per stanza, spesa, faccende, calendario, regole e teoria.
Un solo codice per **Android (APK)** e **iPhone (web-app da schermata Home)**.

## Struttura

```
www/                  l'app (HTML, CSS, JS) – è tutto qui
  js/firebase-config.js   ← incolla qui la configurazione Firebase
resources/            icona dell'app
.github/workflows/    compilazione automatica di APK e versione iPhone
firestore.rules       regole di sicurezza da copiare in Firebase
```

## 1. Compilare l'APK (come per le altre app)

1. Crea un nuovo repository su GitHub (es. `NIDO`) e carica **tutto il contenuto** di questa cartella, compresa la cartella nascosta `.github`.
2. Vai su **Actions**: parte da solo “Nido – APK Android e web-app iPhone”.
3. Finito (5–8 minuti), apri l'esecuzione → in fondo, sotto **Artifacts**, scarica **Nido-APK** → dentro c'è `Nido.apk`.
4. Installalo sul telefono (consenti l'installazione da fonti sconosciute).

## 2. Versione iPhone

1. Nel repository: **Settings → Pages → Source: GitHub Actions**.
2. Rilancia il workflow (Actions → Run workflow). Il passaggio “Pubblica la versione per iPhone” ti dà un link tipo `https://yundial.github.io/NIDO/`.
3. Sull'iPhone apri il link con **Safari → Condividi → Aggiungi alla schermata Home**. Si apre a tutto schermo come un'app.

Nota: su iPhone l'avviso delle mansioni compare quando apri l'app (non arriva col telefono bloccato). Sull'APK invece le notifiche arrivano anche ad app chiusa.

## 3. Condividere la casa tra più telefoni (Firebase, gratis)

Senza questo passaggio l'app funziona, ma ogni casa resta sul singolo telefono.

1. Vai su <https://console.firebase.google.com> → **Aggiungi progetto** (es. `nido-casa`), Analytics non serve.
2. **Build → Authentication → Inizia** → in “Metodo di accesso” attiva **Anonimo** e **Email/password**.
3. **Build → Firestore Database → Crea database** (modalità produzione, regione `europe-west`).
4. Nella scheda **Regole** di Firestore incolla il contenuto di `firestore.rules` e pubblica.
5. **Impostazioni progetto (ingranaggio) → Le tue app → icona Web `</>`** → registra l'app → copia l'oggetto `firebaseConfig`.
6. Incollalo in `www/js/firebase-config.js` al posto di `null` e ricarica su GitHub: APK e versione iPhone si aggiornano da soli.
   (In alternativa si può incollare dentro l'app: Impostazioni → Sincronizzazione.)

Da quel momento: chi crea una casa riceve un **codice di 4 lettere**, gli altri lo inseriscono in “Entra in una casa” e vedono tutti la stessa casa, in tempo reale.

## Cosa c'è nella versione 0.1

- **Accesso**: soprannome (unico nella casa) + avatar (emoji o immagine/memoji caricata). Più case, rinominabili, menù a tendina in alto a sinistra. Mail collegabile per salvare i dati.
- **Casa** (schermata centrale): casa 2D notturna in 5 forme (classica, doppio tetto, moderna, baita, torretta), fino a 6 piani. Stanze piccola/media/grande che si dispongono da sole come riquadri; avviso se un piano è troppo pieno. Animazioni: bolle nella vasca, doccia che gocciola, vapore dalla pentola, lavatrice che gira, piante e asciugamani che dondolano, TV, gatto, abitanti che si muovono. Tocchi una stanza → zoom dentro.
- **Stanza**: catalogo di oggetti per tipo di stanza, oggetti personalizzati (marche, note), categorie a blocchi; ogni oggetto è ✓ c'è / Manca / ★ desiderio.
- **Spesa** (a destra): lista per stanza e categoria, stanze ordinabili, copia/invia, avviso a un coinquilino, **Ho fatto la spesa** con controllo di ciò che non hai preso. Scheda Desideri.
- **Regole e teoria** (ultima a destra): le modifiche alle regole restano in rosso finché la maggioranza degli altri non dà l'ok (chi propone non vota). Teoria già pronta: lavatrice e colori, delicati, lavastoviglie, etichette, calcare, ordine di pulizia, frigo, macchie.
- **Mansioni** (a sinistra): cadenza, colore, importanza (molto importante / normale / poco importante), conteggio dei giorni o delle volte saltate. Avviso a orario universale per le molto importanti con “Sì, l'ho fatto / No”.
- **Calendario** (ultima a sinistra): impegni per chiunque con @soprannome; “fuori casa / impegnato” blocca gli avvisi di quella persona; ripetizione annuale (compleanni); festività italiane; pallini colorati per le mansioni non giornaliere; sotto, l'elenco delle mansioni saltate.
- **Ospite temporaneo**: codice/link valido per giorni, settimane o mesi.
- **Musica**: 5 brani generati dall'app (Notte in casa è quello base), volume, suoni dei tocchi.

## Aggiornamenti senza perdere i dati (dalla versione 0.2)

- L'APK ora è firmato sempre con la stessa chiave (`signing/nido-debug.keystore`): ogni nuovo APK si installa **sopra** il precedente e i dati restano.
- **Una sola volta**, passando dalla 0.1 alla 0.2, Android chiederà di disinstallare la vecchia app (era firmata con una chiave diversa). Prima fai **Impostazioni → Backup → Esporta**, poi dopo l'installazione **Importa**. Se usi già la casa condivisa con Firebase, basta rientrare col codice e rispondere "Sì, sono io".
