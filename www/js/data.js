/* Nido – dati di base: tipi di stanza, catalogo oggetti, teoria precaricata */
'use strict';

const ROOM_TYPES = {
  bagno:      { label: 'Bagno',        icon: '🛁', wall: '#2c3a6e', floor: '#3a4a86' },
  cucina:     { label: 'Cucina',       icon: '🍳', wall: '#2f3b63', floor: '#46507e' },
  salotto:    { label: 'Salotto',      icon: '🛋️', wall: '#2a2f66', floor: '#3b3f80' },
  camera:     { label: 'Camera',       icon: '🛏️', wall: '#30306c', floor: '#43428a' },
  studio:     { label: 'Studio',       icon: '💻', wall: '#283766', floor: '#384a80' },
  sgabuzzino: { label: 'Sgabuzzino',   icon: '🧹', wall: '#2b2c58', floor: '#3a3b70' },
  lavanderia: { label: 'Lavanderia',   icon: '🧺', wall: '#2a3b6a', floor: '#3a5082' },
  ingresso:   { label: 'Ingresso',     icon: '🚪', wall: '#2e2f62', floor: '#40427c' },
  cameretta:  { label: 'Cameretta',    icon: '🧸', wall: '#33306e', floor: '#48448c' },
  balcone:    { label: 'Balcone',      icon: '🌿', wall: '#263c5e', floor: '#35527a' },
  garage:     { label: 'Garage',       icon: '🚗', wall: '#2a2d50', floor: '#3a3e68' },
  soffitta:   { label: 'Soffitta',     icon: '📦', wall: '#2d2b5a', floor: '#3d3a72' },
  frigo:      { label: 'Frigo',        icon: '🧊', wall: '#26365e', floor: '#34487a' },
  teca:       { label: 'Teca giochi',  icon: '🎲', wall: '#2c2a5c', floor: '#3c3a76' },
  altro:      { label: 'Altra stanza', icon: '✨', wall: '#2b2e64', floor: '#3c407e' },
};

const SIZES = { S: { label: 'Piccola', w: 1 }, M: { label: 'Media', w: 2 }, L: { label: 'Grande', w: 3 } };
const FLOOR_CAPACITY = 8;   // somma dei pesi (S=1, M=2, L=3) oltre la quale il piano diventa affollato
const MAX_FLOORS = 6;

const HOUSE_SHAPES = {
  classica: 'Classica',
  doppia:   'Doppio tetto',
  moderna:  'Moderna',
  baita:    'Baita',
  torre:    'Torretta',
};

/* Catalogo: per ogni tipo di stanza, categorie con oggetti [emoji, nome] */
const CATALOG = {
  bagno: {
    'Sanitari': [['🚽','Gabinetto'],['🚿','Doccia'],['🛁','Vasca'],['🚰','Lavandino'],['🪞','Specchio']],
    'Igiene personale': [['🪥','Spazzolino'],['🦷','Dentifricio'],['🧴','Shampoo'],['🧴','Balsamo'],['🧼','Bagnoschiuma'],['🧼','Sapone mani'],['💨','Deodorante'],['🪒','Rasoio'],['🧵','Filo interdentale'],['🦻','Cotton fioc'],['💧','Collutorio'],['🧴','Crema corpo']],
    'Prodotti per pulire': [['🧪','Anticalcare'],['🧴','Sgrassatore'],['🫧','Detergente WC'],['🪟','Spray vetri'],['⚗️','Candeggina'],['🧽','Spugne'],['🧤','Guanti']],
    'Carta e tessili': [['🧻','Carta igienica'],['🤧','Fazzoletti'],['🏳️','Asciugamani'],['🥋','Accappatoio'],['🟫','Tappetino']],
    'Elettrico': [['💨','Phon'],['🔥','Piastra'],['🪒','Rasoio elettrico'],['🪥','Spazzolino elettrico'],['🫧','Lavatrice']],
  },
  cucina: {
    'Elettrodomestici': [['🧊','Frigorifero'],['🔥','Forno'],['📡','Microonde'],['🍽️','Lavastoviglie'],['☕','Macchina caffè'],['🍞','Tostapane'],['🫖','Bollitore'],['🌀','Frullatore']],
    'Dispensa': [['🍝','Pasta'],['🍚','Riso'],['🫒','Olio'],['🧂','Sale'],['🍬','Zucchero'],['☕','Caffè'],['🌾','Farina'],['🥫','Pelati'],['🍪','Biscotti'],['🍞','Pane'],['🫘','Legumi'],['🍵','Tè']],
    'Frigo': [['🥛','Latte'],['🥚','Uova'],['🧈','Burro'],['🧀','Formaggio'],['🥬','Verdura'],['🍎','Frutta'],['🍗','Carne'],['🐟','Pesce'],['🥤','Bibite'],['🍦','Yogurt']],
    'Stoviglie': [['🍽️','Piatti'],['🥛','Bicchieri'],['🍴','Posate'],['🍳','Padelle'],['🍲','Pentole'],['🔪','Coltelli'],['🥣','Ciotole']],
    'Prodotti per pulire': [['🫧','Detersivo piatti'],['💊','Pastiglie lavastoviglie'],['🧽','Spugne'],['🧴','Sgrassatore'],['🗑️','Sacchi spazzatura'],['🧻','Rotolo carta'],['🧂','Sale lavastoviglie'],['✨','Brillantante']],
  },
  salotto: {
    'Arredo': [['🛋️','Divano'],['🪑','Sedie'],['🪵','Tavolino'],['📚','Libreria'],['🪴','Piante'],['🖼️','Quadri'],['🕯️','Candele'],['🧶','Coperta']],
    'Elettrico': [['📺','TV'],['🎮','Console'],['🔊','Casse'],['💡','Lampada'],['🔌','Ciabatta'],['📶','Modem'],['🔋','Pile']],
    'Prodotti per pulire': [['🪶','Piumino polvere'],['🧴','Lucida mobili'],['🧹','Scopa']],
  },
  camera: {
    'Arredo': [['🛏️','Letto'],['🗄️','Armadio'],['🪞','Specchio'],['🪑','Comodino'],['🧸','Peluche']],
    'Tessili': [['🛏️','Lenzuola'],['🧶','Piumone'],['🛌','Cuscini'],['🧦','Calzini'],['👕','Magliette']],
    'Elettrico': [['💡','Abat-jour'],['🔌','Caricatore'],['⏰','Sveglia'],['🌡️','Termosifone']],
  },
  cameretta: {
    'Arredo': [['🛏️','Lettino'],['🧸','Giochi'],['📚','Libri'],['🎨','Colori']],
    'Tessili': [['🛏️','Lenzuola'],['🧶','Coperta']],
  },
  studio: {
    'Postazione': [['💻','PC'],['🖥️','Monitor'],['🖱️','Mouse'],['⌨️','Tastiera'],['🪑','Sedia'],['💡','Lampada']],
    'Cancelleria': [['✏️','Matite'],['🖊️','Penne'],['📓','Quaderni'],['📎','Graffette'],['🖨️','Carta stampante'],['🖋️','Cartucce']],
  },
  sgabuzzino: {
    'Attrezzi': [['🧹','Scopa'],['🪣','Secchio'],['🧽','Mocio'],['🌀','Aspirapolvere'],['🪜','Scala'],['🧰','Cassetta attrezzi'],['🔦','Torcia']],
    'Prodotti per pulire': [['🧴','Detersivo pavimenti'],['⚗️','Candeggina'],['🧴','Sgrassatore'],['🧤','Guanti'],['🗑️','Sacchi spazzatura'],['🧻','Panni microfibra']],
    'Scorte': [['🧻','Carta igienica'],['💡','Lampadine'],['🔋','Pile']],
  },
  lavanderia: {
    'Elettrodomestici': [['🫧','Lavatrice'],['🌀','Asciugatrice'],['♨️','Ferro da stiro']],
    'Bucato': [['🧴','Detersivo lavatrice'],['🌸','Ammorbidente'],['🧪','Smacchiatore'],['🧂','Anticalcare lavatrice'],['🧺','Cesto panni'],['📎','Mollette'],['🪢','Stendino']],
  },
  ingresso: {
    'Arredo': [['🧥','Appendiabiti'],['👟','Scarpiera'],['🔑','Portachiavi'],['☂️','Ombrelli'],['🟫','Zerbino']],
  },
  balcone: {
    'Verde': [['🪴','Piante'],['🌱','Terriccio'],['🚿','Annaffiatoio'],['🌼','Semi']],
    'Arredo': [['🪑','Sedie'],['🪵','Tavolino'],['🧺','Stendino']],
  },
  garage: {
    'Attrezzi': [['🧰','Cassetta attrezzi'],['🚲','Bici'],['🛞','Gomme'],['🪜','Scala'],['🔧','Chiavi inglesi']],
  },
  soffitta: {
    'Deposito': [['📦','Scatoloni'],['🎄','Addobbi'],['🧳','Valigie'],['👗','Vestiti stagione']],
  },
  frigo: {
    'Freezer': [['🍦','Gelato'],['🧊','Ghiaccio'],['🍕','Pizza surgelata'],['🫛','Piselli surgelati'],['🥦','Verdure surgelate'],['🐟','Bastoncini di pesce']],
    'Latticini e uova': [['🥛','Latte'],['🥚','Uova'],['🧈','Burro'],['🧀','Formaggio'],['🍦','Yogurt'],['🧀','Mozzarella'],['🥛','Panna']],
    'Carne e pesce': [['🥓','Prosciutto'],['🍗','Pollo'],['🥩','Carne'],['🐟','Pesce'],['🌭','Würstel']],
    'Frutta e verdura': [['🍎','Mele'],['🍋','Limoni'],['🥕','Carote'],['🥬','Insalata'],['🍅','Pomodori'],['🍓','Fragole']],
    'Bevande': [['💧','Acqua'],['🧃','Succo'],['🥤','Bibite'],['🍺','Birra'],['🍷','Vino']],
    'Salse e avanzi': [['🍅','Ketchup'],['🥚','Maionese'],['🍯','Marmellata'],['🥡','Avanzi']],
  },
  teca: {
    'Giochi da tavolo': [['🎩','Monopoly'],['🌍','Risiko'],['🔤','Scarabeo'],['🔎','Cluedo'],['❓','Trivial Pursuit'],['🏝️','Catan'],['🎨','Dixit'],['🚂','Ticket to Ride'],['🗣️','Taboo'],['✏️','Pictionary'],['🧱','Jenga'],['🧩','Puzzle']],
    'Carte': [['🃏','UNO'],['🂡','Carte napoletane'],['🐱','Exploding Kittens'],['🃏','Carte da poker']],
    'Classici': [['♟️','Scacchi'],['⚫','Dama'],['🎲','Backgammon'],['🎲','Dadi']],
  },
  altro: {
    'Varie': [['📦','Scatola'],['💡','Lampadina'],['🪴','Pianta']],
  },
};

const EMOJI_PICK = ['🧴','🧼','🫧','🧽','🧻','🪥','🦷','💨','🪒','🧪','⚗️','🧤','🍝','🍚','🥛','🥚','🧀','🍎','🥬','🍗','☕','🍞','🍪','🥫','🧂','🍬','🫒','🍽️','🍴','🍳','🔪','🗑️','💡','🔌','🔋','📺','🛏️','🛋️','🪑','🪴','🧸','📚','✏️','🧹','🪣','🧺','👕','🧦','🎁','✨','📦','❤️','⭐'];

const AVATAR_EMOJI = ['🙂','😎','🤓','😺','🐶','🦊','🐻','🐼','🐸','🐵','🦁','🐯','🐰','🐨','👩','👨','🧑','👧','🧔','👱','👩‍🦰','🧑‍🦱','👵','🧙'];

const CHORE_COLORS = ['#a8e6b4','#b8a6ff','#e6a3c4','#f2d58a','#8fd3e8','#f0a37a','#7fcfb6','#c79bf2','#e8b64a','#ff8fa3'];

const CADENCES = {
  giornaliera:   { label: 'Giornaliera',     days: 1 },
  settimanale:   { label: 'Settimanale',     days: 7 },
  bisettimanale: { label: 'Ogni 2 settimane', days: 14 },
  mensile:       { label: 'Mensile',         months: 1 },
  trimestrale:   { label: 'Trimestrale',     months: 3 },
  semestrale:    { label: 'Semestrale',      months: 6 },
  annuale:       { label: 'Annuale',         months: 12 },
};

const IMPORTANCE = {
  3: { label: 'Molto importante', short: 'Alta',   color: '#ff8fa3' },
  2: { label: 'Normale',          short: 'Media',  color: '#f2d58a' },
  1: { label: 'Poco importante',  short: 'Bassa',  color: '#8fd3e8' },
};

const DEFAULT_RULES = [
  'Chi cucina non lava i piatti: li lava chi non ha cucinato.',
  'La spazzatura si porta giù quando il sacco è pieno, non quando trabocca.',
  'Gli ospiti per la notte si avvisano almeno un giorno prima.',
  'Silenzio dopo le 23:00 nei giorni feriali.',
];

const DEFAULT_THEORY = [
  { icon: '🧺', title: 'Dividere i colori in lavatrice', body:
`Prima di caricare, separa i capi in **quattro mucchi**:
- **Bianchi**: lenzuola, asciugamani e intimo bianchi. Si possono lavare a 40–60 °C.
- **Chiari e pastello**: grigio chiaro, beige, rosa, azzurro. 30–40 °C.
- **Scuri**: nero, blu notte, jeans. 30 °C, meglio rovesciati.
- **Colorati accesi**: rosso, arancio, verde. 30 °C, soprattutto i primi lavaggi perché stingono.
Consiglio: un **foglietto acchiappacolore** salva i lavaggi misti quando c'è poca roba.
Controlla sempre le tasche (fazzoletti!) e chiudi le cerniere.` },
  { icon: '🌸', title: 'Lavare i delicati', body:
`- Usa il programma **Delicati** o **Lana** a **30 °C** (o a freddo).
- Centrifuga bassa: **400–600 giri**.
- Metti reggiseni, calze sottili e capi con pizzo in un **sacchetto a rete**.
- Usa un detersivo per delicati e niente candeggina.
- Lana e cachemire: stendili **in piano** su un asciugamano, non appesi, così non si deformano.
- Seta: meglio a mano con acqua tiepida, senza strizzare.` },
  { icon: '🍽️', title: 'Usare bene la lavastoviglie', body:
`- **Togli i residui** di cibo col tovagliolo, ma non serve sciacquare i piatti.
- **Cestello sotto**: piatti, pentole e padelle con la parte sporca rivolta verso il centro.
- **Cestello sopra**: bicchieri, tazze e ciotole a testa in giù, inclinati.
- **Posate**: manici in basso, coltelli con la punta in giù.
- Non lavare: legno, ghisa, coltelli buoni, pentole antiaderenti vecchie, cristallo pregiato.
- Ricarica il **sale** e il **brillantante** quando si accende la spia.
- Una volta al mese: pulisci il **filtro** sul fondo e fai un ciclo a vuoto caldo con un po' di aceto o un prodotto apposito.` },
  { icon: '🏷️', title: 'Simboli delle etichette', body:
`- **Vaschetta con numero**: temperatura massima di lavaggio.
- **Vaschetta con la mano**: solo lavaggio a mano.
- **Vaschetta barrata**: non lavare in acqua.
- **Triangolo barrato**: niente candeggina.
- **Quadrato con cerchio**: si può usare l'asciugatrice; barrato = no.
- **Ferro con punti**: un punto = basso, due = medio, tre = alto.
- **Cerchio**: lavaggio a secco in tintoria.` },
  { icon: '🚿', title: 'Bagno senza calcare', body:
`- Dopo la doccia passa il **tergivetro** sul box: 20 secondi che evitano le macchie.
- Una volta a settimana: **anticalcare** su rubinetti e piastrelle, lascia agire 5 minuti e risciacqua.
- Per il soffione: mettilo in un sacchetto con **aceto** per qualche ora.
- Mai mischiare **candeggina** con anticalcare o ammoniaca: libera gas tossici.` },
  { icon: '🧹', title: 'Ordine giusto per pulire', body:
`- Si pulisce **dall'alto verso il basso**: prima mensole e mobili, poi il pavimento.
- E **dal secco al bagnato**: prima polvere e aspirapolvere, poi lavare.
- Inizia dalla stanza più lontana e vai verso l'uscita.
- Apri le finestre mentre usi i detergenti.` },
  { icon: '🧊', title: 'Frigorifero in ordine', body:
`- **Ripiano alto**: avanzi, latticini, cose pronte.
- **Ripiani centrali**: uova, yogurt, formaggi.
- **Ripiano basso** (il più freddo): carne e pesce crudi, ben chiusi.
- **Cassetti**: frutta e verdura.
- **Sportello**: bevande, salse, burro (è la zona meno fredda).
- Primo entrato, primo uscito: le cose nuove vanno dietro.` },
  { icon: '🧽', title: 'Macchie comuni', body:
`- **Vino rosso**: tampona subito, sale o acqua frizzante, poi lavaggio.
- **Unto**: talco o bicarbonato sopra per 30 minuti, poi sapone per piatti.
- **Sangue**: solo acqua **fredda**, mai calda.
- **Caffè**: acqua tiepida e un goccio di aceto.
- Non strofinare: si tampona dall'esterno verso l'interno.` },
];

const IT_MONTHS = ['Gennaio','Febbraio','Marzo','Aprile','Maggio','Giugno','Luglio','Agosto','Settembre','Ottobre','Novembre','Dicembre'];
const IT_DAYS_SHORT = ['L','M','M','G','V','S','D'];
const IT_WEEKDAYS = ['domenica','lunedì','martedì','mercoledì','giovedì','venerdì','sabato'];
