/* Nido – gli oggetti aggiunti a una stanza compaiono nel disegno (stanza e casa) */
'use strict';

const PASTEL = ['#e6a3c4', '#8fd3e8', '#a8e6b4', '#f2d58a', '#b8a6ff', '#f0a37a', '#7fcfb6', '#c79bf2'];
const pastel = s => PASTEL[hashNum(s) % PASTEL.length];

/* Disegni semplici, origine in basso al centro (y negativa verso l'alto). w = larghezza occupata */
const SPRITES = [
  // ---- piccoli (mensole, lavandino, ripiani)
  [/spazzolin/, 'small', 6, c => `<rect x="-2.6" y="-6" width="5.2" height="6" rx="1" fill="#8fd3e8"/><line x1="-.6" y1="-5.5" x2="-1.6" y2="-12" stroke="#fff" stroke-width="1.1" stroke-linecap="round"/><rect x="-2.6" y="-13.5" width="2" height="3" rx=".6" fill="#e6a3c4"/><line x1=".8" y1="-5.5" x2="1.8" y2="-11" stroke="#f2d58a" stroke-width="1.1" stroke-linecap="round"/>`],
  [/dentifric/, 'small', 9, c => `<rect x="-4.5" y="-3" width="8" height="3" rx="1.3" fill="#fff"/><rect x="2.8" y="-2.6" width="2" height="2.2" fill="#ff8fa3"/><rect x="-3" y="-2.3" width="3" height="1" fill="#8fd3e8"/>`],
  [/carta igien|rotolo/, 'small', 7, c => `<rect x="-3.2" y="-6.4" width="6.4" height="6.4" rx="1" fill="#f4f3ff"/><ellipse cx="0" cy="-6.4" rx="3.2" ry="1.1" fill="#d9d6f5"/><ellipse cx="0" cy="-6.4" rx="1" ry=".45" fill="#8e88c9"/>`],
  [/fazzolett/, 'small', 8, c => `<rect x="-3.5" y="-4" width="7" height="4" rx=".8" fill="${c}"/><path d="M-1 -4 q1 -3 2 0z" fill="#fff"/>`],
  [/phon|asciugacapell/, 'small', 9, c => `<circle cx="-1" cy="-5" r="3.2" fill="${c}"/><rect x="1" y="-6.4" width="4" height="2.8" rx=".8" fill="${c}"/><rect x="-2.2" y="-3" width="2.2" height="4" rx=".8" fill="#4a4690"/>`],
  [/piastra/, 'small', 9, c => `<rect x="-4.5" y="-2.5" width="9" height="2.5" rx="1.2" fill="#4a4690"/><rect x="-1" y="-2.4" width="5" height="1" fill="${c}"/>`],
  [/rasoio/, 'small', 5, c => `<rect x="-1" y="-7" width="2" height="7" rx="1" fill="${c}"/><rect x="-2.5" y="-8.5" width="5" height="2" rx=".8" fill="#c9c6ea"/>`],
  [/candel/, 'small', 5, c => `<rect x="-2" y="-5" width="4" height="5" rx=".6" fill="#f4f3ff"/><path class="pulse" d="M0 -9 q2 2 0 3.6 q-2 -1.6 0 -3.6z" fill="#f2d58a"/>`],
  [/^libri|quadern|riviste/, 'small', 8, c => `<rect x="-4" y="-8" width="2.4" height="8" fill="#e6a3c4"/><rect x="-1.4" y="-9" width="2.4" height="9" fill="#8fd3e8"/><rect x="1.2" y="-7" width="2.4" height="7" fill="#f2d58a"/>`],
  [/pian|fior|basilic/, 'small', 8, c => `<path d="M-3 0 h6 l-1 -4 h-4z" fill="#c9a57a"/><g class="sway-b"><path d="M0 -4 q-5 -3 -3 -9 q4 3 3 9z" fill="#a8e6b4"/><path d="M0 -4 q5 -4 2 -10 q-4 4 -2 10z" fill="#7fcfb6"/></g>`],
  [/microond/, 'small', 14, c => `<rect x="-6.5" y="-8" width="13" height="8" rx="1" fill="#d6d3f2"/><rect x="-5.5" y="-7" width="8" height="6" rx=".6" fill="#2a2850"/><rect x="-4.5" y="-6" width="6" height="4" fill="#f2d58a" class="pulse" opacity=".7"/><circle cx="4.5" cy="-5.5" r=".8" fill="#8e88c9"/>`],
  [/macchina caff|moka|caffettier/, 'small', 8, c => `<path d="M-3 0 h6 l-1 -5 h-4z" fill="#8e88c9"/><path d="M-2.6 -5 h5.2 l-1 -4 h-3.2z" fill="#6c64a8"/><path class="steam" d="M0 -10 q-1.5 -2 0 -4" stroke="#fff" stroke-width=".8" fill="none"/>`],
  [/tostapan/, 'small', 9, c => `<rect x="-4.5" y="-6" width="9" height="6" rx="2" fill="${c}"/><rect x="-2.5" y="-7.5" width="1.5" height="2" fill="#c9a57a"/><rect x="1" y="-7.5" width="1.5" height="2" fill="#c9a57a"/>`],
  [/bollitor|teiera/, 'small', 8, c => `<path d="M-3.5 0 h7 l-1 -7 h-5z" fill="${c}"/><rect x="-1" y="-8.5" width="2" height="1.6" fill="#4a4690"/><path d="M3 -6 q2.5 1 0 3.5" stroke="${c}" stroke-width="1" fill="none"/>`],
  [/frullator/, 'small', 6, c => `<rect x="-2.5" y="-3" width="5" height="3" fill="#4a4690"/><path d="M-2.5 -3 h5 l-.8 -6 h-3.4z" fill="#8fd3e8" opacity=".7"/>`],
  [/piatt|ciotol|bicchier|tazz/, 'small', 8, c => `<ellipse cx="0" cy="-1" rx="4" ry="1.1" fill="#f4f3ff"/><ellipse cx="0" cy="-2.4" rx="4" ry="1.1" fill="#e8e6ff"/><ellipse cx="0" cy="-3.8" rx="4" ry="1.1" fill="#f4f3ff"/>`],
  [/posat|colte/, 'small', 5, c => `<rect x="-2" y="-5" width="4" height="5" rx=".8" fill="#c9a57a"/><line x1="-1" y1="-5" x2="-1" y2="-8" stroke="#c9c6ea"/><line x1="1" y1="-5" x2="1" y2="-8.5" stroke="#c9c6ea"/>`],
  [/padell|pentol/, 'small', 9, c => `<ellipse cx="-1" cy="-1.5" rx="3.6" ry="1.5" fill="#4a4690"/><rect x="2" y="-2.2" width="3" height="1" fill="#4a4690"/>`],
  [/latte|bibit|succo/, 'small', 5, c => `<path d="M-2 0 h4 v-6 l-2 -1.5 l-2 1.5z" fill="${/latte/.test(c) ? '#fff' : c}"/><rect x="-2" y="-4" width="4" height="1.5" fill="#8fd3e8"/>`],
  [/uova/, 'small', 8, c => `<rect x="-4" y="-2" width="8" height="2" fill="#c9a57a"/><ellipse cx="-2" cy="-3" rx="1.3" ry="1.7" fill="#f4f3ff"/><ellipse cx="1" cy="-3" rx="1.3" ry="1.7" fill="#f4f3ff"/>`],
  [/frutt|mel|banan|arance/, 'small', 8, c => `<path d="M-4 -2 q4 3 8 0z" fill="#c9a57a"/><circle cx="-1.6" cy="-3" r="1.7" fill="#ff8fa3"/><circle cx="1.6" cy="-3" r="1.7" fill="#a8e6b4"/><circle cx="0" cy="-4.6" r="1.6" fill="#f2d58a"/>`],
  [/verdur|insalat/, 'small', 7, c => `<circle cx="0" cy="-3" r="3" fill="#a8e6b4"/><path d="M-2 -4 q2 -2 4 0" stroke="#7fcfb6" fill="none"/>`],
  [/pane/, 'small', 8, c => `<ellipse cx="0" cy="-2.2" rx="4" ry="2.2" fill="#d9b88a"/><path d="M-2 -3.5 l1 1 M0 -3.8 l1 1 M2 -3.5 l1 1" stroke="#a8865c" stroke-width=".6"/>`],
  [/pasta|riso|farin|zuccher|biscott|^caff|^te$|^tè$|legum|pelat|^sale$|cereal/, 'small', 6, c => `<rect x="-2.6" y="-7" width="5.2" height="7" rx=".8" fill="${c}"/><rect x="-2.6" y="-7" width="5.2" height="1.6" fill="#fff" opacity=".45"/>`],
  [/olio|aceto/, 'small', 4, c => `<rect x="-1.5" y="-7" width="3" height="7" rx="1" fill="#f2d58a"/><rect x="-.6" y="-9" width="1.2" height="2" fill="#a8e6b4"/>`],
  [/pile|batteri/, 'small', 5, c => `<rect x="-2" y="-4" width="1.6" height="4" fill="#f2d58a"/><rect x=".4" y="-4" width="1.6" height="4" fill="#f2d58a"/>`],
  [/lampadin/, 'small', 4, c => `<circle cx="0" cy="-4" r="2" fill="#f2d58a" class="pulse"/><rect x="-1" y="-2" width="2" height="2" fill="#c9c6ea"/>`],
  [/sveglia/, 'small', 6, c => `<circle cx="0" cy="-3.2" r="3" fill="${c}"/><circle cx="0" cy="-3.2" r="2" fill="#fff"/><line x1="0" y1="-3.2" x2="0" y2="-4.6" stroke="#4a4690" stroke-width=".5"/>`],
  [/caricator|ciabatt|modem|router/, 'small', 8, c => `<rect x="-4" y="-2.5" width="8" height="2.5" rx="1" fill="#4a4690"/><circle cx="2" cy="-1.3" r=".6" fill="#a8e6b4" class="pulse"/>`],
  [/penn|matit|graffett/, 'small', 5, c => `<rect x="-2" y="-4" width="4" height="4" fill="#8e88c9"/><line x1="-1" y1="-4" x2="-1.5" y2="-8" stroke="#f2d58a"/><line x1="1" y1="-4" x2="1.5" y2="-7.5" stroke="#e6a3c4"/>`],
  [/console|playstation|xbox|switch/, 'small', 10, c => `<rect x="-5" y="-3" width="10" height="3" rx=".8" fill="#1a1a3a"/><circle cx="3" cy="-1.5" r=".6" fill="#8fd3e8" class="pulse"/><path d="M-3 -4.2 q-2 0 -2 1.6 q0 1 1 1 l1 -.8 h2 l1 .8 q1 0 1 -1 q0 -1.6 -2 -1.6z" transform="translate(0 -3)" fill="#4a4690"/>`],
  [/^casse$|altoparl|speaker/, 'small', 8, c => `<rect x="-4" y="-8" width="3" height="8" rx=".6" fill="#6c64a8"/><rect x="1" y="-8" width="3" height="8" rx=".6" fill="#6c64a8"/><circle cx="-2.5" cy="-3" r=".9" fill="#c9c6ea"/><circle cx="2.5" cy="-3" r=".9" fill="#c9c6ea"/>`],
  [/smacchiat|ammorbid|detersiv|sapon|shampo|balsam|bagnoschium|crema|collutor|deodor|profum|^gel/, 'small', 5, c => `<rect x="-2.2" y="-8" width="4.4" height="8" rx="1.2" fill="${c}"/><rect x="-1" y="-10" width="2" height="2.2" fill="#f4f3ff"/><rect x="-2.2" y="-5" width="4.4" height="1.5" fill="#fff" opacity=".4"/>`],


  // ---- appesi a un gancio (origine = gancio, pendono verso il basso)
  [/accappat/, 'hang', 12, c => `<circle cx="0" cy="0" r="1" fill="#c9c6ea"/><path d="M-1 1 h2 l5 4 v20 h-12 v-20z" fill="${c}"/><path d="M-1 1 l-2 8 M1 1 l2 8" stroke="#fff" stroke-opacity=".5" stroke-width=".8"/><rect x="-6" y="14" width="12" height="1.6" fill="#fff" opacity=".4"/>`],
  [/asciugaman|telo|strofinacc/, 'hang', 9, c => `<circle cx="0" cy="0" r="1" fill="#c9c6ea"/><g class="sway"><rect x="-4" y="1" width="8" height="13" rx="1" fill="${c}"/><rect x="-4" y="10" width="8" height="1.4" fill="#fff" opacity=".5"/></g>`],
  [/giacc|cappott|giubbott|borsa|grembiul|zaino/, 'hang', 11, c => `<circle cx="0" cy="0" r="1" fill="#c9c6ea"/><g class="sway" style="animation-duration:4.4s"><path d="M-1 1 h2 l4 3 v16 h-10 v-16z" fill="${c}"/><line x1="0" y1="2" x2="0" y2="20" stroke="#14153a" stroke-opacity=".3"/></g>`],
  // ---- a parete (origine = centro)
  [/specchi/, 'wall', 12, c => `<ellipse cx="0" cy="0" rx="5" ry="7" fill="#9fb6e8" opacity=".6" stroke="#c9d6ff" stroke-width="1.2"/><path d="M-2 -3 l2 -2" stroke="#fff" stroke-width=".8"/>`],
  [/quadr|poster|foto/, 'wall', 14, c => `<rect x="-6" y="-5" width="12" height="10" rx="1" fill="#2d3576" stroke="#8e88c9" stroke-width="1.2"/><path d="M-4 3 l3 -4 l2 2 l2 -3 l2 5z" fill="${c}"/>`],
  [/orolog/, 'wall', 10, c => `<circle r="4.4" fill="#f4f3ff" stroke="#8e88c9"/><line x1="0" y1="0" x2="0" y2="-3" stroke="#14153a" stroke-width=".7"/><line x1="0" y1="0" x2="2" y2="0" stroke="#14153a" stroke-width=".7"/>`],
  [/portachiav|chiavi$/, 'wall', 8, c => `<rect x="-4" y="-1.5" width="8" height="2" rx=".6" fill="#c9a57a"/><path d="M-2 .5 v3 M2 .5 v3" stroke="#f2d58a" stroke-width=".8"/><circle cx="-2" cy="4" r=".9" fill="#f2d58a"/><circle cx="2" cy="4" r=".9" fill="#f2d58a"/>`],
  [/chiavi ingles|attrezzi da muro/, 'wall', 12, c => `<rect x="-6" y="-4" width="12" height="8" rx="1" fill="#4a4690"/><path d="M-4 -2 l3 3 M1 -2 v4 M3 -2 l2 3" stroke="#c9c6ea" stroke-width="1"/>`],
  // ---- altri piccoli
  [/burro/, 'small', 6, c => `<rect x="-3" y="-2.6" width="6" height="2.6" rx=".5" fill="#f6e08a"/><rect x="-3" y="-2.6" width="6" height=".8" fill="#fff" opacity=".6"/>`],
  [/formagg/, 'small', 7, c => `<path d="M-3.4 0 h6.8 v-3.6 l-6.8 -1.6z" fill="#f2d58a"/><circle cx="-.6" cy="-1.6" r=".6" fill="#d8b85a"/><circle cx="1.8" cy="-2.4" r=".5" fill="#d8b85a"/>`],
  [/yogurt/, 'small', 5, c => `<path d="M-2.2 0 h4.4 l.6 -5 h-5.6z" fill="#f4f3ff"/><rect x="-2.8" y="-5.6" width="5.6" height="1" fill="${c}"/>`],
  [/carne|bistec|pollo/, 'small', 8, c => `<ellipse cx="0" cy="-1.8" rx="3.6" ry="1.8" fill="#e8848c"/><path d="M-2 -2 q2 -1 4 0" stroke="#fbd" stroke-width=".6" fill="none"/>`],
  [/^pesce|tonno|salmon/, 'small', 8, c => `<path d="M-3 -2 q2.6 -2.4 5.6 0 q-3 2.4 -5.6 0z" fill="#8fd3e8"/><path d="M-3 -2 l-1.6 -1.4 v2.8z" fill="#8fd3e8"/><circle cx="1.4" cy="-2.3" r=".35" fill="#14153a"/>`],
  [/coperta|plaid|lenzuol|piumon|cuscin|calzin|magliett|vestit|maglion|pigiam/, 'small', 8, c => `<rect x="-4" y="-2" width="8" height="2" rx=".6" fill="${c}"/><rect x="-3.6" y="-4" width="7.2" height="2" rx=".6" fill="${pastel(c + 'x')}"/><rect x="-3.2" y="-5.8" width="6.4" height="1.8" rx=".6" fill="${c}"/>`],
  [/mouse/, 'small', 4, c => `<ellipse cx="0" cy="-1.2" rx="1.4" ry="1.2" fill="#c9c6ea"/>`],
  [/tastier/, 'small', 11, c => `<rect x="-5.4" y="-1.6" width="10.8" height="1.6" rx=".4" fill="#c9c6ea"/><path d="M-4.6 -1 h9.2" stroke="#8e88c9" stroke-width=".4" stroke-dasharray=".8 .5"/>`],
  [/torcia/, 'small', 7, c => `<rect x="-3.4" y="-2" width="6" height="2" rx=".8" fill="#4a4690"/><path d="M2.6 -2.4 l1.6 -.6 v4 l-1.6 -.6z" fill="#f2d58a" class="pulse"/>`],
  [/carta stampant|risma|cartucc/, 'small', 7, c => `<rect x="-3.4" y="-3" width="6.8" height="3" fill="#f4f3ff"/><rect x="-3.4" y="-2" width="6.8" height="1" fill="${c}"/>`],
  [/colori|pastell|pennarell/, 'small', 6, c => `${[-2, -.6, .8, 2.2].map((x, i) => `<rect x="${x - .5}" y="-6" width="1" height="6" fill="${PASTEL[i]}"/>`).join('')}`],
  [/annaffiat/, 'small', 8, c => `<path d="M-3 0 h5 v-5 h-5z" fill="${c}"/><path d="M2 -4 l3 -3" stroke="${c}" stroke-width="1.2"/><path d="M-3 -5 q2.5 -3 5 0" stroke="${c}" fill="none"/>`],
  [/semi|bustin/, 'small', 4, c => `<rect x="-1.8" y="-4.4" width="3.6" height="4.4" fill="${c}"/><circle cx="0" cy="-2.6" r=".8" fill="#a8e6b4"/>`],
  [/piumino/, 'small', 6, c => `<line x1="0" y1="0" x2="0" y2="-5" stroke="#c9a57a" stroke-width=".8"/><ellipse cx="0" cy="-7" rx="2.6" ry="2.4" fill="${c}"/>`],
  [/filo interd|cotton|cotone/, 'small', 4, c => `<rect x="-1.6" y="-3.6" width="3.2" height="3.6" rx=".6" fill="#f4f3ff"/><rect x="-1.6" y="-3.6" width="3.2" height="1" fill="${c}"/>`],
  [/mollett/, 'small', 6, c => `<path d="M-2.6 -1 h5.2 M-2 -2.4 h4" stroke="${c}" stroke-width="1"/>`],
  // ---- altri grandi
  [/cassetta attrezz|attrezzi$/, 'floor', 12, c => `<rect x="-6" y="-6" width="12" height="6" rx="1" fill="#e05a4a"/><path d="M-3 -6 v-2 h6 v2" stroke="#4a4690" stroke-width="1" fill="none"/><rect x="-6" y="-4" width="12" height="1" fill="#b8443a"/>`],
  [/gomm|pneumat/, 'floor', 12, c => `<ellipse cx="0" cy="-2" rx="6" ry="2.4" fill="#1a1a3a"/><ellipse cx="0" cy="-5" rx="6" ry="2.4" fill="#1a1a3a"/><ellipse cx="0" cy="-5" rx="2.6" ry="1" fill="#4a4690"/>`],
  [/terricc|sacco/, 'floor', 10, c => `<path d="M-5 0 h10 l-1 -9 q-4 -2 -8 0z" fill="#8a6a4a"/><rect x="-3" y="-6" width="6" height="2.6" fill="#a8e6b4"/>`],
  [/gabinett|^wc$|bidet/, 'floor', 14, c => `<rect x="-6" y="-20" width="9" height="8" rx="2" fill="#e8e6ff"/><path d="M-7 -12 h13 q0 8 -6 8 q-7 0 -7 -8z" fill="#f4f3ff"/><rect x="-4" y="-4" width="5" height="4" fill="#d9d6f5"/>`],

  // ---- teca dei giochi e cartone
  [/^scatol(a|e)$|^cartone/, 'floor', 16, c => `<rect x="-8" y="-12" width="16" height="12" rx="1" fill="#c9a57a"/><path d="M-8 -12 l3 -3 h16 l-3 3" fill="#d9b88a"/><rect x="-2" y="-12" width="4" height="12" fill="#e8d4a8" opacity=".6"/>`],
  [/scacch|dama|backgammon/, 'game', 14, c => `<rect x="-7" y="-3" width="14" height="3" fill="#c9a57a"/>${[-6, -2, 2].map(x => `<rect x="${x}" y="-3" width="2" height="1.5" fill="#3a2a1a"/>`).join('')}<path d="M3 -3 v-4 h1.6 v-1.6 h-1 v-1.4 h2.6 v1.4 h-1 v1.6 h1.6 v4z" fill="#f4f3ff"/><path d="M-4 -3 q0 -4 1.6 -5.6 q1.6 1.6 1.6 5.6z" fill="#1a1a3a"/>`],
  [/^uno$|carte|poker|exploding|mazzo/, 'game', 7, c => `<rect x="-3.4" y="-6" width="6.8" height="6" rx=".8" fill="${c}"/><rect x="-2.4" y="-5" width="4.8" height="4" rx=".6" fill="#fff" opacity=".5"/>`],
  [/jenga/, 'game', 7, c => `${[0, 1, 2, 3, 4, 5].map(r => `<rect x="-3" y="${-2.2 * (r + 1)}" width="6" height="2" fill="${r % 2 ? '#d9b88a' : '#c9a57a'}" stroke="#a8865c" stroke-width=".3"/>`).join('')}`],
  [/^dadi/, 'game', 7, c => `<rect x="-3.6" y="-3.4" width="3.4" height="3.4" rx=".6" fill="#f4f3ff"/><rect x=".4" y="-3" width="3" height="3" rx=".6" fill="#ff8fa3"/><circle cx="-1.9" cy="-1.7" r=".4" fill="#14153a"/>`],
  // ---- grandi (sul pavimento)
  [/lavandin|lavabo/, 'sink', 16, c => `<rect x="-2" y="-14" width="4" height="14" fill="#d9d6f5"/><path d="M-8 -18 h16 q0 5 -8 5 q-8 0 -8 -5z" fill="#f4f3ff"/><rect x="-1" y="-21" width="2" height="3" fill="#c9c6ea"/>`],
  [/^aspirapolv/, 'floor', 12, c => `<ellipse cx="0" cy="-4" rx="6" ry="4" fill="${c}"/><circle cx="-3" cy="-.8" r="1.2" fill="#1a1a3a"/><circle cx="3" cy="-.8" r="1.2" fill="#1a1a3a"/><path d="M4 -6 q6 -6 4 -18" stroke="#c9c6ea" stroke-width="1.3" fill="none"/>`],
  [/scop|mocio|spazzol/, 'floor', 8, c => `<g class="sway-b" style="animation-duration:5s"><line x1="0" y1="-5" x2="2" y2="-26" stroke="#c9a57a" stroke-width="1.6" stroke-linecap="round"/><path d="M-4 0 l1 -6 h6 l1 6z" fill="${c}"/></g>`],
  [/^secchi/, 'floor', 10, c => `<path d="M-5 -9 h10 l-1.5 9 h-7z" fill="${c}"/><path d="M-5 -9 q5 -6 10 0" stroke="#c9c6ea" fill="none"/>`],
  [/lampad|abat/, 'floor', 10, c => `<circle class="pulse" cx="0" cy="-22" r="8" fill="#f2d58a" opacity=".18"/><path d="M-5 -20 h10 l-2 -6 h-6z" fill="#f2d58a"/><line x1="0" y1="-20" x2="0" y2="0" stroke="#c9c6ea" stroke-width="1.2"/><ellipse cx="0" cy="0" rx="4" ry="1" fill="#c9c6ea"/>`],
  [/sedi|sgabell|poltron/, 'floor', 12, c => `<rect x="-5" y="-9" width="10" height="2.5" rx="1" fill="${c}"/><rect x="3" y="-20" width="2.4" height="13" rx="1" fill="${c}"/><line x1="-4" y1="-7" x2="-4" y2="0" stroke="#4a4690" stroke-width="1.4"/><line x1="4" y1="-7" x2="4" y2="0" stroke="#4a4690" stroke-width="1.4"/>`],
  [/tavol|scrivan|comodin/, 'floor', 18, c => `<rect x="-9" y="-12" width="18" height="2.5" rx="1" fill="#b9a7e8"/><rect x="-8" y="-10" width="2" height="10" fill="#8e88c9"/><rect x="6" y="-10" width="2" height="10" fill="#8e88c9"/>`],
  [/^armadi|^libreri|^cassettier|^mobil|^scarpier/, 'floor', 16, c => `<rect x="-8" y="-30" width="16" height="30" rx="1.5" fill="#6c5a9c"/><line x1="0" y1="-29" x2="0" y2="-1" stroke="#5a4a88"/><circle cx="-1.5" cy="-15" r=".8" fill="#f2d58a"/><circle cx="1.5" cy="-15" r=".8" fill="#f2d58a"/>`],
  [/^asciugatric|^lavastovigl|^lavatric/, 'floor', 16, c => `<rect x="-8" y="-20" width="16" height="20" rx="2" fill="#e8e6ff"/><circle cx="0" cy="-9" r="5.5" fill="#4a4690"/><g class="spin"><rect x="-3" y="-11" width="3" height="2.4" fill="${c}"/><circle cx="0" cy="-9" r="4.5" fill="none"/></g><rect x="-6" y="-18.5" width="5" height="1.6" fill="#8e88c9"/>`],
  [/^forno|^frigor|^congelat/, 'floor', 14, c => `<rect x="-7" y="-26" width="14" height="26" rx="2" fill="#d6d3f2"/><line x1="-7" y1="-16" x2="7" y2="-16" stroke="#a9a5d6"/><rect x="-5.5" y="-23" width="1.4" height="5" fill="#8e88c9"/>`],
  [/ferro da stiro|stiro/, 'floor', 16, c => `<line x1="-8" y1="-12" x2="8" y2="-12" stroke="#c9c6ea" stroke-width="2"/><line x1="-6" y1="-12" x2="4" y2="0" stroke="#8e88c9"/><line x1="6" y1="-12" x2="-4" y2="0" stroke="#8e88c9"/><path d="M-2 -13 h6 q0 -3 -3 -3z" fill="${c}"/>`],
  [/stendin/, 'floor', 18, c => `<line x1="-9" y1="-14" x2="9" y2="-14" stroke="#c9c6ea" stroke-width="1.2"/><line x1="-8" y1="-14" x2="-3" y2="0" stroke="#8e88c9"/><line x1="8" y1="-14" x2="3" y2="0" stroke="#8e88c9"/><g class="sway"><rect x="-6" y="-14" width="5" height="6" fill="#e6a3c4"/></g><g class="sway" style="animation-duration:4s"><rect x="1" y="-14" width="5" height="7" fill="#8fd3e8"/></g>`],
  [/cest/, 'floor', 12, c => `<path d="M-6 -8 h12 l-1.5 8 h-9z" fill="#c9a57a"/><rect x="-3" y="-10" width="4" height="3" rx="1" fill="${c}"/>`],
  [/tappet|zerbin/, 'floor', 18, c => `<ellipse cx="0" cy="-.6" rx="9" ry="1.6" fill="${c}" opacity=".8"/>`],
  [/bici/, 'floor', 22, c => `<circle cx="-7" cy="-5" r="5" fill="none" stroke="#c9c6ea" stroke-width="1.3"/><circle cx="7" cy="-5" r="5" fill="none" stroke="#c9c6ea" stroke-width="1.3"/><path d="M-7 -5 l5 -7 h7 l2 7 M-2 -12 l4 7" stroke="${c}" stroke-width="1.3" fill="none"/>`],
  [/^scala/, 'floor', 10, c => `<line x1="-4" y1="0" x2="-2" y2="-26" stroke="#c9c6ea" stroke-width="1.3"/><line x1="4" y1="0" x2="2" y2="-26" stroke="#c9c6ea" stroke-width="1.3"/>${[-5, -11, -17, -23].map(y => `<line x1="-3.4" y1="${y}" x2="3.4" y2="${y}" stroke="#c9c6ea"/>`).join('')}`],
  [/^tv|^televis|^monitor/, 'floor', 18, c => `<rect x="-9" y="-20" width="18" height="12" rx="1" fill="#1a1a3a"/><rect x="-8" y="-19" width="16" height="10" fill="#8fd3e8" class="flicker"/><rect x="-1" y="-8" width="2" height="8" fill="#4a4690"/><rect x="-5" y="-1" width="10" height="1" fill="#4a4690"/>`],
  [/pc|computer|portatil/, 'small', 9, c => `<rect x="-4" y="-6" width="8" height="5.5" rx=".6" fill="#1a1a3a"/><rect x="-3.4" y="-5.4" width="6.8" height="4.3" fill="#262a66"/><rect x="-5" y="-.6" width="10" height="1" rx=".5" fill="#8e88c9"/>`],
  [/termosifon|stufa/, 'floor', 16, c => `<rect x="-8" y="-14" width="16" height="11" rx="2" fill="#d6d3f2"/>${[-5, -2, 1, 4].map(x => `<rect x="${x}" y="-13" width="1.5" height="9" fill="#a9a5d6"/>`).join('')}<line x1="-6" y1="-3" x2="-6" y2="0" stroke="#a9a5d6"/><line x1="6" y1="-3" x2="6" y2="0" stroke="#a9a5d6"/>`],
];

/* oggetti già disegnati nell'arredamento di base: non vengono duplicati */
const BASE_DRAWN = {
  bagno: /^gabinett|^wc$|^doccia|^vasca|^specchi|^asciugaman/,
  cucina: /^frigor|^forno|^padell|^fornell/,
  salotto: /^divan|^tv$|^quadr/,
  camera: /^letto|^comodin|^peluche|^abat|^lenzuol|^piumon|^cuscin/,
  studio: /^pc$|^monitor|^sedia|^scrivan/,
  sgabuzzino: /^scopa|^secchi/,
  lavanderia: /^lavatric|^cesto/,
  ingresso: /^appendiab|^zerbin|^ombrell/,
  cameretta: /^lettin|^giochi|^peluche|^lenzuol/,
  balcone: /^piant/,
  garage: /^cassetta attrezzi/,
  soffitta: /^scatolon|^valig/,
  frigo: /^frigor/,
  teca: /^teca$/,
  altro: /^$/,
};

/* posti liberi nel disegno di base (coordinate del riquadro 110×90, pavimento a y=90) */
const SLOTS = {
  bagno:      { shelves: [[54, 86, 44]], floor: [40], stack: [34, 47], sink: 40, wall: [[62, 8], [76, 8]] },
  cucina:     { shelves: [[34, 70, 36], [38, 68, 57]], floor: [92], stack: [38, 68], wall: [[68, 8]] },
  salotto:    { shelves: [[60, 108, 30], [84, 108, 72]], floor: [78, 14], stack: [14, 30], wall: [[64, 6], [82, 6]] },
  camera:     { shelves: [[66, 108, 30], [90, 106, 66]], floor: [86, 20], stack: [84, 108], wall: [[78, 4], [96, 4]] },
  studio:     { shelves: [[70, 108, 30], [8, 26, 56], [68, 84, 56]], floor: [100, 50], stack: [62, 84], wall: [[80, 4], [96, 4]] },
  sgabuzzino: { shelves: [[62, 108, 30]], floor: [100, 66], stack: [6, 54], wall: [[96, 6]] },
  lavanderia: { shelves: [[8, 48, 40]], floor: [104], stack: [50, 60], wall: [[16, 8], [34, 8]] },
  ingresso:   { shelves: [[76, 108, 32]], floor: [28, 82], stack: [76, 108], wall: [[84, 6], [100, 6]] },
  cameretta:  { shelves: [[66, 108, 34]], floor: [64], stack: [60, 70], wall: [[72, 8], [90, 8]] },
  balcone:    { shelves: [[24, 44, 58], [60, 80, 58]], floor: [30, 70], stack: [96, 108], wall: [[50, 18]] },
  garage:     { shelves: [[66, 106, 44]], floor: [100], stack: [4, 20], wall: [[52, 8]] },
  soffitta:   { shelves: [[40, 66, 52]], floor: [68], stack: [36, 66], wall: [[56, 10]] },
  frigo:      { shelves: [[16, 94, 26], [16, 94, 46], [16, 94, 66], [16, 94, 85]], floor: [], stack: [16, 40], wall: [], itemScale: 1.5, noShelf: true, freezer: true },
  teca:       { shelves: [[13, 53, 30], [57, 97, 30], [13, 53, 58], [57, 97, 58], [13, 53, 86], [57, 97, 86]], floor: [], stack: [13, 30], wall: [], itemScale: 1, noShelf: true, games: true },
  altro:      { shelves: [[44, 100, 40], [24, 88, 62]], floor: [10, 100], stack: [96, 108], wall: [[62, 6]] },
};

const normName = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();

function decorKind(item) {
  const n = normName(item.name);
  const sp = SPRITES.find(([re]) => re.test(n));
  if (sp && ['floor', 'hang', 'wall', 'sink'].includes(sp[1])) return { kind: sp[1], sp };
  if (/pulir|pulizia|deposito/i.test(item.cat || '') ) return { kind: 'box', sp: null };
  if (sp) return { kind: sp[1], sp };
  if (/elettrodom|arredo|attrezz|sanitari|postazione/i.test(item.cat || '')) return { kind: 'floor', sp: null };
  return { kind: 'small', sp: null };
}

/* restituisce gli elementi da disegnare dentro il gruppo dell'arredamento (stesse coordinate) */
function decorSVG(room, ext) {
  const h = Store.house; if (!h) return { svg: '', usesLeft: false };
  const base = BASE_DRAWN[room.type] || BASE_DRAWN.altro;
  const items = h.items.filter(i => i.roomId === room.id && (i.status === 'have' || i.status === 'missing') && !base.test(normName(i.name)));
  if (!items.length) return { svg: '', usesLeft: false };
  const slot = SLOTS[room.type] || SLOTS.altro;
  const op = i => i.status === 'missing' ? ' opacity=".35"' : '';
  const emo = (i, size) => `<text x="0" y="-1" font-size="${size}" text-anchor="middle">${esc(i.icon || '📦')}</text>`;
  const groups = { small: [], floor: [], box: [], sink: [], hang: [], wall: [], game: [] };
  items.forEach(i => { const d = decorKind(i); groups[d.kind].push({ i, sp: d.sp }); });
  let out = '';

  // lavandino: si disegna per primo, sopra ci va il bicchiere degli spazzolini
  let sinkTop = null;
  if (groups.sink.length) {
    const { i, sp } = groups.sink[0];
    const x = slot.sink ?? slot.floor[0];
    out += `<g transform="translate(${x} 90)"${op(i)}>${sp[3](pastel(i.name))}</g>`;
    sinkTop = { x, y: 72 };
  }
  // ripiani: mensola disegnata solo se serve
  // frigo e teca: tutto va sui ripiani interni, più grande
  if (slot.noShelf) {
    const all = [...groups.small, ...groups.floor, ...groups.box, ...groups.hang, ...groups.wall, ...groups.sink, ...groups.game];
    groups.small = all; groups.floor = []; groups.box = []; groups.hang = []; groups.wall = []; groups.sink = []; groups.game = [];
  } else { groups.small.push(...groups.game); groups.game = []; }
  const small = groups.small;
  if (small.length) {
    const sc = slot.itemScale || 1;
    const brush = sinkTop ? small.filter(s => /spazzolin|dentifric|sapone/.test(normName(s.i.name))) : [];
    let bx = sinkTop ? sinkTop.x - 5 : 0;
    brush.forEach(({ i, sp }) => { out += `<g transform="translate(${bx} ${sinkTop.y}) scale(.85)"${op(i)}>${sp ? sp[3](pastel(i.name)) : emo(i, 8)}</g>`; bx += 5; });
    let rest = small.filter(s => !brush.includes(s));
    const shelves = slot.shelves.map(s => [...s]);
    if (ext > 6 && !slot.noShelf) shelves.push([110 + 4, 110 + ext - 4, 40]);
    const drawn = new Set();
    const gameBox = i => { const hh = 13 + hashNum(i.name) % 6, c = pastel(i.name); return `<rect x="-5" y="${-hh}" width="10" height="${hh}" rx="1" fill="${c}" stroke="#14153a" stroke-width=".4"/><rect x="-5" y="${-hh + 2}" width="10" height="2" fill="#fff" opacity=".45"/><text x="0" y="${-hh / 2 + 3}" font-size="6.5" text-anchor="middle">${esc(i.icon || '🎲')}</text>`; };
    const place = (list, startShelf, onlyShelf) => {
      let si = startShelf, x = null;
      list.forEach(s => {
        const isGame = slot.games && !s.sp;
        const w = ((isGame ? 10 : (s.sp ? s.sp[2] : 8)) + 1.5) * sc;
        while (si < shelves.length && (onlyShelf === undefined || si === onlyShelf)) {
          const [x1, x2, y] = shelves[si];
          if (x === null) x = x1;
          if (x + w <= x2) {
            if (!drawn.has(si) && !slot.noShelf) { const isTop = y < 50 && !(room.type === 'cucina' && si === 1); if (isTop) out += `<rect x="${x1 - 2}" y="${y}" width="${x2 - x1 + 4}" height="2" rx="1" fill="#8e88c9"/>`; drawn.add(si); }
            const body = isGame ? gameBox(s.i) : s.sp ? s.sp[3](pastel(s.i.name)) : emo(s.i, 8);
            out += `<g transform="translate(${x + w / 2} ${y}) scale(${sc})"${op(s.i)}>${body}</g>`;
            x += w; break;
          }
          si++; x = null;
        }
      });
    };
    if (slot.freezer) {
      const cold = rest.filter(s => /freez|surgel|congel/i.test(s.i.cat || '') || /gelat|ghiacc|surgel/.test(normName(s.i.name)));
      place(cold, 0, 0);
      place(rest.filter(s => !cold.includes(s)), 1);
    } else place(rest, 0);
  }
  // prodotti per pulire: scatole impilate
  if (groups.box.length) {
    const [x1, x2] = slot.stack;
    const cols = Math.max(1, Math.floor((x2 - x1) / 9));
    groups.box.slice(0, cols * 4).forEach(({ i }, k) => {
      const c = k % cols, r = Math.floor(k / cols);
      out += `<rect x="${x1 + c * 9}" y="${90 - 7.5 * (r + 1)}" width="8.4" height="7" rx="1.2" fill="${pastel(i.name)}" stroke="#14153a" stroke-width=".5"${op(i)}/>`;
    });
  }
  // appesi e a parete: prima negli spazi laterali, poi nei punti liberi del muro
  const hw = [...groups.hang.map(g => ({ ...g, k: 'hang' })), ...groups.wall.map(g => ({ ...g, k: 'wall' }))];
  if (hw.length) {
    const spots = [];
    if (ext > 9) { spots.push([110 + ext / 2, 10]); spots.push([-ext / 2, 10]); }
    spots.push(...(slot.wall || []));
    hw.slice(0, spots.length).forEach(({ i, sp, k }, n) => {
      const [x, y] = spots[n];
      out += `<g transform="translate(${x} ${k === 'wall' ? y + 10 : y})"${op(i)}>${sp ? sp[3](pastel(i.name)) : `<text y="10" font-size="12" text-anchor="middle">${esc(i.icon)}</text>`}</g>`;
    });
  }
  // oggetti grandi sul pavimento: prima negli spazi laterali, poi davanti all'arredo
  let usesLeft = false;
  if (groups.floor.length) {
    const spots = [];
    if (ext > 10) { for (let x = 110 + 10; x < 110 + ext - 6; x += 20) spots.push(x); for (let x = -10; x > -ext + 6; x -= 20) spots.push(x); }
    spots.push(...slot.floor);
    groups.floor.slice(0, spots.length).forEach(({ i, sp }, k) => {
      if (spots[k] < 0) usesLeft = true;
      out += `<g transform="translate(${spots[k]} 90)"${op(i)}>${sp ? sp[3](pastel(i.name)) : emo(i, 16)}</g>`;
    });
  }
  return { svg: out, usesLeft };
}
