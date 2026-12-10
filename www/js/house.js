/* Nido – casa 2D animata, stanze, zoom, editor della casa, catalogo oggetti */
'use strict';

const HV = { W: 360, X0: 28, X1: 332, FH: 118, T: 5 };
const ROOF_H = { classica: 84, doppia: 84, moderna: 30, baita: 108, torre: 84 };

function hashNum(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return Math.abs(h); }

/* ---------- arredamento animato per tipo di stanza (box 110×90, pavimento a y=90) ---------- */
const ART = {
  bagno: () => `
    <ellipse cx="22" cy="24" rx="11" ry="14" fill="#9fb6e8" opacity=".55" stroke="#c9d6ff" stroke-width="1.5"/>
    <g class="sway" style="animation-duration:4.2s"><line x1="44" y1="30" x2="44" y2="34" stroke="#c9c6ea" stroke-width="1.5"/><rect x="38" y="34" width="12" height="20" rx="2" fill="#e6a3c4"/><rect x="38" y="48" width="12" height="3" fill="#fff" opacity=".5"/></g>
    <rect x="10" y="58" width="20" height="14" rx="3" fill="#e8e6ff"/><path d="M8 72 h24 q0 14 -12 14 q-12 0 -12 -14z" fill="#f4f3ff"/><rect x="14" y="84" width="12" height="6" fill="#d9d6f5"/>
    <path d="M100 0 V14 h-6" stroke="#c9c6ea" stroke-width="2" fill="none"/><path d="M88 14 h12 l-2 4 h-8z" fill="#c9c6ea"/>
    ${[0, 1, 2, 3, 4].map(i => `<circle class="drip" style="animation-delay:${i * .28}s" cx="${89 + i * 2.2}" cy="20" r="1.1" fill="#9fd3f0"/>`).join('')}
    <rect x="48" y="62" width="60" height="22" rx="8" fill="#f4f3ff"/><rect x="50" y="60" width="56" height="6" rx="3" fill="#9fd3f0"/>
    <rect x="54" y="84" width="4" height="6" fill="#d9d6f5"/><rect x="98" y="84" width="4" height="6" fill="#d9d6f5"/>
    ${[0, 1, 2, 3, 4, 5].map(i => `<circle class="bubble" style="animation-delay:${i * .55}s" cx="${58 + i * 8}" cy="58" r="${2 + (i % 3)}" fill="#fff" fill-opacity=".25" stroke="#fff" stroke-opacity=".8" stroke-width=".7"/>`).join('')}`,

  cucina: () => `
    <line x1="10" y1="6" x2="64" y2="6" stroke="#8e88c9" stroke-width="2"/>
    ${[18, 34, 50].map((x, i) => `<g class="sway" style="animation-duration:${3 + i * .6}s"><line x1="${x}" y1="6" x2="${x}" y2="14" stroke="#8e88c9"/><circle cx="${x}" cy="${20 + i % 2 * 2}" r="${6 - i % 2}" fill="#9a98c4"/><rect x="${x - 1}" y="12" width="2" height="4" fill="#9a98c4"/></g>`).join('')}
    <rect x="0" y="60" width="70" height="30" rx="2" fill="#6c5a9c"/><rect x="0" y="57" width="70" height="5" rx="1" fill="#b9a7e8"/>
    <rect x="4" y="66" width="28" height="20" rx="2" fill="#2a2850"/><rect x="7" y="69" width="22" height="9" rx="1" fill="#f0a37a" class="pulse"/>
    <rect x="38" y="66" width="13" height="20" rx="1" fill="#7d6aae"/><rect x="53" y="66" width="13" height="20" rx="1" fill="#7d6aae"/>
    <rect x="10" y="46" width="18" height="11" rx="2" fill="#e6a3c4"/><rect x="8" y="44" width="22" height="3" rx="1" fill="#f0b9d2"/>
    ${[0, 1, 2].map(i => `<path class="steam" style="animation-delay:${i * .8}s" d="M${14 + i * 5} 42 q-3 -5 0 -10 q3 -5 0 -10" stroke="#fff" stroke-opacity=".7" stroke-width="1.5" fill="none" stroke-linecap="round"/>`).join('')}
    <rect x="76" y="22" width="32" height="68" rx="4" fill="#d6d3f2"/><line x1="76" y1="46" x2="108" y2="46" stroke="#a9a5d6"/>
    <rect x="80" y="30" width="2" height="10" rx="1" fill="#8e88c9"/><rect x="80" y="52" width="2" height="12" rx="1" fill="#8e88c9"/>
    <circle cx="96" cy="30" r="2.5" fill="#ff8fa3"/><rect x="92" y="35" width="6" height="7" fill="#fff" class="sway" style="animation-duration:5s"/><circle cx="102" cy="56" r="2.5" fill="#a8e6b4"/>`,

  salotto: () => `
    <rect x="18" y="10" width="38" height="28" rx="5" fill="#2d3576" stroke="#5a5fa8" stroke-width="2"/>
    <path d="M37 18 a4 4 0 0 1 7 3 c0 4 -7 8 -7 8 c0 0 -7 -4 -7 -8 a4 4 0 0 1 7 -3z" fill="#8e88c9"/>
    <path d="M2 60 q0 -10 10 -10 h52 q10 0 10 10 v26 h-72z" fill="#b8789f"/>
    <rect x="0" y="62" width="12" height="24" rx="5" fill="#c98bb0"/><rect x="64" y="62" width="12" height="24" rx="5" fill="#c98bb0"/>
    <rect x="12" y="68" width="52" height="12" rx="3" fill="#a06889"/>
    <rect x="6" y="86" width="4" height="4" fill="#8e88c9"/><rect x="66" y="86" width="4" height="4" fill="#8e88c9"/>
    
    <rect x="82" y="72" width="26" height="18" rx="2" fill="#4a4690"/>
    <rect x="80" y="44" width="30" height="22" rx="2" fill="#1a1a3a"/><rect x="82" y="46" width="26" height="18" rx="1" fill="#8fd3e8" class="flicker"/>
    <rect x="93" y="66" width="4" height="6" fill="#4a4690"/>`,

  camera: () => `
    <rect x="28" y="8" width="34" height="30" rx="3" fill="#1f2558" stroke="#6a66b0" stroke-width="2"/>
    <line x1="45" y1="8" x2="45" y2="38" stroke="#6a66b0" stroke-width="1.5"/><line x1="28" y1="23" x2="62" y2="23" stroke="#6a66b0" stroke-width="1.5"/>
    <path d="M52 13 a5 5 0 1 0 5 7 a4 4 0 1 1 -5 -7z" fill="#f2d58a"/>
    <circle class="twinkle" cx="34" cy="14" r=".9" fill="#fff"/><circle class="twinkle" style="animation-delay:1s" cx="40" cy="31" r=".9" fill="#fff"/>
    <rect x="6" y="46" width="8" height="40" rx="3" fill="#8e6fb8"/><rect x="6" y="64" width="76" height="16" rx="4" fill="#efeaff"/>
    <rect x="16" y="60" width="66" height="22" rx="5" fill="#9d8ae0"/><rect x="16" y="60" width="66" height="5" rx="2" fill="#b8a6ff"/>
    <rect x="14" y="56" width="18" height="9" rx="4" fill="#fff"/>
    <rect x="8" y="82" width="4" height="8" fill="#8e6fb8"/><rect x="76" y="82" width="4" height="8" fill="#8e6fb8"/>
    <g transform="translate(58 46)"><circle cx="0" cy="8" r="6" fill="#8a6a9a"/><circle cx="-4" cy="3" r="2.4" fill="#8a6a9a"/><circle cx="4" cy="3" r="2.4" fill="#8a6a9a"/><circle cx="0" cy="5" r="4.5" fill="#8a6a9a"/><path d="M-2 10 a1.6 1.6 0 0 1 2 -1 a1.6 1.6 0 0 1 2 1 l-2 2.5z" fill="#e6a3c4"/></g>
    <rect x="88" y="66" width="20" height="24" rx="2" fill="#6c5a9c"/><line x1="88" y1="78" x2="108" y2="78" stroke="#5a4a88"/>
    <circle class="pulse" cx="98" cy="52" r="12" fill="#f2d58a" opacity=".18"/>
    <path d="M92 58 h12 l-3 -8 h-6z" fill="#f2d58a"/><rect x="97" y="58" width="2" height="8" fill="#c9c6ea"/>`,

  studio: () => `
    <rect x="6" y="56" width="80" height="5" rx="2" fill="#b9a7e8"/><rect x="10" y="61" width="4" height="29" fill="#8e88c9"/><rect x="76" y="61" width="24" height="0" fill="none"/>
    <rect x="62" y="61" width="22" height="29" rx="1" fill="#6c5a9c"/><line x1="62" y1="75" x2="84" y2="75" stroke="#5a4a88"/>
    <rect x="28" y="24" width="38" height="26" rx="2" fill="#1a1a3a"/><rect x="30" y="26" width="34" height="22" fill="#262a66"/>
    <g class="scroll">${[0, 1, 2, 3, 4, 5].map(i => `<rect x="33" y="${29 + i * 6}" width="${10 + (i * 7) % 18}" height="2" rx="1" fill="${['#a8e6b4', '#b8a6ff', '#e6a3c4'][i % 3]}"/>`).join('')}</g>
    <rect x="44" y="50" width="6" height="6" fill="#4a4690"/>
    <rect x="34" y="52" width="26" height="3" rx="1" fill="#8e88c9"/>
    <path d="M26 66 h20 v6 h-20z" fill="#4a4690"/><rect x="34" y="72" width="4" height="12" fill="#4a4690"/><path d="M28 86 h16" stroke="#4a4690" stroke-width="3" stroke-linecap="round"/>
    <rect x="24" y="52" width="4" height="16" rx="2" fill="#4a4690"/>
    <g transform="translate(96 60)"><path d="M-6 30 h12 l-2 -12 h-8z" fill="#9da8e0"/><g class="sway-b"><path d="M0 18 q-10 -6 -6 -18 q8 6 6 18z" fill="#a8e6b4"/><path d="M0 18 q10 -8 4 -20 q-8 8 -4 20z" fill="#7fcfb6"/></g></g>`,

  sgabuzzino: () => `
    ${[24, 46, 68].map(y => `<rect x="4" y="${y}" width="54" height="3" fill="#8e88c9"/>`).join('')}
    <rect x="8" y="12" width="12" height="12" rx="1" fill="#c9a57a"/><rect x="22" y="15" width="10" height="9" rx="1" fill="#d9b88a"/>
    <rect x="38" y="13" width="6" height="11" rx="2" fill="#e6a3c4"/><rect x="46" y="15" width="6" height="9" rx="2" fill="#8fd3e8"/>
    <rect x="8" y="34" width="8" height="12" rx="2" fill="#a8e6b4"/><rect x="18" y="36" width="8" height="10" rx="2" fill="#f2d58a"/><rect x="32" y="32" width="20" height="14" rx="1" fill="#c9a57a"/>
    <rect x="8" y="56" width="22" height="12" rx="1" fill="#d9b88a"/><rect x="34" y="58" width="16" height="10" rx="2" fill="#b8a6ff"/>
    <rect x="4" y="27" width="3" height="63" fill="#6c64a8"/><rect x="55" y="27" width="3" height="63" fill="#6c64a8"/>
    <g class="sway-b" style="animation-duration:5s"><line x1="72" y1="88" x2="84" y2="20" stroke="#c9a57a" stroke-width="3" stroke-linecap="round"/><path d="M66 90 l4 -16 h8 l-2 16z" fill="#f2d58a"/></g>
    <path d="M88 72 h20 l-3 18 h-14z" fill="#8fd3e8"/><path d="M88 72 q10 -12 20 0" stroke="#c9c6ea" stroke-width="1.5" fill="none"/>
    <circle class="bubble" cx="96" cy="70" r="2" fill="#fff" fill-opacity=".3" stroke="#fff" stroke-width=".6"/>`,

  lavanderia: () => `
    <line x1="52" y1="12" x2="110" y2="12" stroke="#c9c6ea" stroke-width="1"/>
    ${[[58, '#e6a3c4', 14], [74, '#a8e6b4', 12], [90, '#8fd3e8', 15]].map(([x, c, h], i) => `<g class="sway" style="animation-duration:${2.6 + i * .5}s"><rect x="${x}" y="12" width="12" height="${h}" rx="1" fill="${c}"/><rect x="${x + 4}" y="10" width="2" height="4" fill="#f2d58a"/></g>`).join('')}
    <rect x="6" y="40" width="44" height="50" rx="5" fill="#e8e6ff"/><rect x="6" y="40" width="44" height="9" rx="4" fill="#c9c6ea"/>
    <circle cx="14" cy="44.5" r="2" fill="#a8e6b4"/><rect x="30" y="43" width="14" height="3" rx="1" fill="#8e88c9"/>
    <circle cx="28" cy="70" r="15" fill="#4a4690"/><circle cx="28" cy="70" r="12" fill="#8fd3e8" opacity=".55"/>
    <g class="spin"><rect x="21" y="62" width="7" height="5" rx="1" fill="#e6a3c4"/><rect x="29" y="72" width="7" height="5" rx="1" fill="#f2d58a"/><rect x="22" y="73" width="5" height="4" rx="1" fill="#b8a6ff"/><circle cx="28" cy="70" r="12" fill="none"/></g>
    <circle cx="28" cy="70" r="15" fill="none" stroke="#c9c6ea" stroke-width="2"/>
    <path d="M60 70 h40 l-4 20 h-32z" fill="#c9a57a"/><path d="M62 74 h36 M63 80 h34 M64 86 h32" stroke="#a8865c" stroke-width=".8"/>
    <rect x="64" y="64" width="10" height="7" rx="2" fill="#b8a6ff"/><rect x="78" y="63" width="12" height="8" rx="2" fill="#e6a3c4"/>`,

  ingresso: () => `
    <rect x="40" y="20" width="32" height="70" rx="2" fill="#6c5a9c"/><rect x="44" y="24" width="24" height="28" rx="1" fill="#7d6aae"/><rect x="44" y="56" width="24" height="30" rx="1" fill="#7d6aae"/>
    <circle cx="66" cy="56" r="2" fill="#f2d58a"/><circle cx="56" cy="14" r="4" fill="#f2d58a" class="pulse"/>
    <rect x="12" y="18" width="3" height="72" fill="#8e88c9"/><line x1="6" y1="22" x2="21" y2="22" stroke="#8e88c9" stroke-width="2"/>
    <g class="sway" style="animation-duration:4s"><path d="M8 22 h12 l3 30 h-18z" fill="#e6a3c4"/><path d="M14 22 v30" stroke="#c97da3"/></g>
    <rect x="2" y="84" width="10" height="5" rx="2" fill="#4a4690"/><rect x="16" y="84" width="10" height="5" rx="2" fill="#4a4690"/>
    <rect x="38" y="88" width="36" height="3" rx="1" fill="#c9a57a"/>
    <g transform="translate(92 50)"><path d="M0 0 q-10 0 -10 10 h20 q0 -10 -10 -10z" fill="#8fd3e8"/><line x1="0" y1="10" x2="0" y2="38" stroke="#c9c6ea" stroke-width="1.5"/><path d="M0 38 q0 3 3 3" stroke="#c9c6ea" stroke-width="1.5" fill="none"/></g>`,

  cameretta: () => `
    <line x1="30" y1="0" x2="30" y2="10" stroke="#c9c6ea"/>
    <g class="spin-slow"><line x1="16" y1="10" x2="44" y2="10" stroke="#c9c6ea"/><circle cx="16" cy="16" r="3" fill="#f2d58a"/><path d="M44 13 l2 4 h-4z" fill="#e6a3c4"/><circle cx="30" cy="18" r="2.5" fill="#a8e6b4"/><circle cx="30" cy="10" r="1" fill="#c9c6ea"/></g>
    <rect x="8" y="56" width="50" height="22" rx="4" fill="#f4f3ff"/><rect x="8" y="50" width="4" height="40" rx="2" fill="#c9a57a"/><rect x="54" y="50" width="4" height="40" rx="2" fill="#c9a57a"/>
    ${[14, 22, 30, 38, 46].map(x => `<rect x="${x}" y="50" width="2" height="8" fill="#c9a57a"/>`).join('')}
    <rect x="12" y="62" width="42" height="12" rx="3" fill="#a8e6b4"/>
    <rect x="70" y="80" width="10" height="10" fill="#ff8fa3"/><rect x="82" y="80" width="10" height="10" fill="#8fd3e8"/><rect x="76" y="70" width="10" height="10" fill="#f2d58a"/>
    <text x="72.5" y="88" font-size="7" fill="#fff" font-weight="700">A</text><text x="84.5" y="88" font-size="7" fill="#fff" font-weight="700">B</text><text x="78.5" y="78" font-size="7" fill="#fff" font-weight="700">C</text>
    <g transform="translate(100 72)"><g class="float"><circle cx="0" cy="8" r="6" fill="#c9a57a"/><circle cx="-4" cy="2" r="2.4" fill="#c9a57a"/><circle cx="4" cy="2" r="2.4" fill="#c9a57a"/><circle cx="0" cy="4" r="4.5" fill="#c9a57a"/></g></g>`,

  balcone: () => `
    <path d="M0 8 q14 8 28 0 q14 8 28 0 q14 8 28 0 q14 8 26 0" stroke="#8e88c9" fill="none"/>
    ${[6, 20, 34, 48, 62, 76, 90, 104].map((x, i) => `<circle class="twinkle" style="animation-delay:${i * .3}s" cx="${x}" cy="${10 + (i % 2) * 2}" r="2" fill="${['#f2d58a', '#e6a3c4', '#a8e6b4'][i % 3]}"/>`).join('')}
    <rect x="0" y="58" width="110" height="3" fill="#c9c6ea"/><rect x="0" y="88" width="110" height="2" fill="#c9c6ea"/>
    ${Array.from({ length: 12 }, (_, i) => `<rect x="${2 + i * 9.4}" y="61" width="2" height="27" fill="#a9a5d6"/>`).join('')}
    ${[[14, '#a8e6b4'], [50, '#7fcfb6'], [88, '#e6a3c4']].map(([x, c], i) => `<g transform="translate(${x} 44)"><path d="M-7 14 h14 l-2 -10 h-10z" fill="#c9a57a"/><g class="sway-b" style="animation-duration:${3 + i * .7}s"><path d="M0 4 q-10 -6 -6 -18 q8 6 6 18z" fill="${c}"/><path d="M0 4 q10 -8 4 -20 q-8 8 -4 20z" fill="#a8e6b4"/></g></g>`).join('')}`,

  garage: () => `
    <rect x="66" y="10" width="40" height="30" rx="2" fill="#4a4690"/>
    ${[[72, 16], [82, 14], [92, 18], [100, 15]].map(([x, y]) => `<rect x="${x}" y="${y}" width="3" height="14" rx="1" fill="#c9c6ea"/>`).join('')}
    <path d="M8 76 q0 -10 10 -12 l12 -12 q4 -4 10 -4 h22 q6 0 10 6 l8 10 q12 2 12 12 v8 h-84z" fill="#e6a3c4"/>
    <path d="M32 54 h30 l8 10 h-46z" fill="#8fd3e8" opacity=".7"/><line x1="47" y1="54" x2="47" y2="64" stroke="#e6a3c4" stroke-width="2"/>
    <g class="spin-slow"><circle cx="26" cy="84" r="7" fill="#1a1a3a"/><rect x="25" y="78" width="2" height="12" fill="#8e88c9"/></g>
    <g class="spin-slow"><circle cx="74" cy="84" r="7" fill="#1a1a3a"/><rect x="73" y="78" width="2" height="12" fill="#8e88c9"/></g>
    <circle cx="90" cy="72" r="2" fill="#f2d58a" class="pulse"/>`,

  soffitta: () => `
    <circle cx="80" cy="26" r="12" fill="#1f2558" stroke="#6a66b0" stroke-width="2"/><line x1="68" y1="26" x2="92" y2="26" stroke="#6a66b0"/><line x1="80" y1="14" x2="80" y2="38" stroke="#6a66b0"/>
    <g class="sway"><line x1="30" y1="0" x2="30" y2="20" stroke="#c9c6ea"/><circle cx="30" cy="24" r="4" fill="#f2d58a"/><circle cx="30" cy="24" r="9" fill="#f2d58a" opacity=".15" class="pulse"/></g>
    <rect x="4" y="64" width="30" height="26" rx="1" fill="#c9a57a"/><rect x="8" y="46" width="22" height="18" rx="1" fill="#d9b88a"/><line x1="4" y1="70" x2="34" y2="70" stroke="#a8865c"/>
    <rect x="40" y="70" width="24" height="20" rx="1" fill="#b8956a"/>
    <rect x="72" y="66" width="30" height="24" rx="4" fill="#8e6fb8"/><rect x="82" y="62" width="10" height="5" rx="2" fill="none" stroke="#8e6fb8" stroke-width="2"/>
    <path d="M110 0 l-14 0 q6 6 14 14z" fill="none" stroke="#c9c6ea" stroke-width=".6" opacity=".7"/>`,

  frigo: () => `
    <rect x="8" y="2" width="94" height="88" rx="7" fill="#d6d3f2"/>
    <rect x="13" y="6" width="84" height="80" rx="4" fill="#eaf4ff"/>
    <rect x="13" y="6" width="84" height="22" rx="4" fill="#d4ecff"/>
    ${[20, 34, 52, 70, 86].map((x, i) => `<path d="M${x} 8 l2 4 l2 -4" stroke="#fff" stroke-width=".8" fill="none" opacity=".8"/>`).join('')}
    <rect x="13" y="27" width="84" height="2" fill="#b9b5e0"/>
    <rect x="13" y="47" width="84" height="1.6" fill="#9fd3f0" opacity=".7"/><rect x="13" y="67" width="84" height="1.6" fill="#9fd3f0" opacity=".7"/>
    <rect x="15" y="72" width="80" height="13" rx="2" fill="#a8e6b4" opacity=".28"/>
    <circle class="pulse" cx="55" cy="31" r="14" fill="#fff8d0" opacity=".25"/>
    <rect x="102" y="4" width="8" height="84" rx="2" fill="#c9c6ea"/><rect x="103" y="24" width="6" height="2" fill="#8e88c9"/><rect x="103" y="50" width="6" height="2" fill="#8e88c9"/>`,

  teca: () => `
    <rect x="6" y="2" width="98" height="88" rx="3" fill="#6c4f8a"/>
    <rect x="11" y="6" width="88" height="80" rx="2" fill="#1f2050"/>
    <rect x="11" y="6" width="88" height="3" fill="#f2d58a" class="pulse" opacity=".7"/>
    <rect x="11" y="9" width="88" height="20" fill="#f2d58a" opacity=".05"/>
    <rect x="9" y="30" width="92" height="2.4" fill="#8a6ab0"/><rect x="9" y="58" width="92" height="2.4" fill="#8a6ab0"/>
    <rect x="9" y="86" width="92" height="4" fill="#5a3f78"/>
    <line x1="55" y1="6" x2="55" y2="86" stroke="#c9c6ea" stroke-width=".8" opacity=".5"/>
    <path d="M18 80 l18 -70 M24 80 l18 -70 M64 80 l18 -70" stroke="#fff" stroke-width="1.6" opacity=".07"/>
    <circle cx="51" cy="48" r="1.2" fill="#f2d58a"/><circle cx="59" cy="48" r="1.2" fill="#f2d58a"/>`,

  altro: () => `
    <rect x="10" y="40" width="90" height="3" fill="#8e88c9"/>
    ${[14, 20, 26, 32].map((x, i) => `<rect x="${x}" y="${24 + i % 2 * 3}" width="5" height="${16 - i % 2 * 3}" fill="${['#e6a3c4', '#8fd3e8', '#a8e6b4', '#f2d58a'][i]}"/>`).join('')}
    <path class="twinkle" d="M70 22 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3z" fill="#f2d58a"/>
    <rect x="20" y="66" width="70" height="24" rx="4" fill="#6c5a9c"/><rect x="18" y="62" width="74" height="5" rx="2" fill="#b9a7e8"/>
    <g transform="translate(55 50)"><g class="float"><path d="M-6 12 h12 l-2 -8 h-8z" fill="#9da8e0"/><path d="M0 4 q-8 -4 -5 -12 q6 4 5 12z" fill="#a8e6b4"/></g></g>`,
};

const SIDE_PLANT = (x, y, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -1 : 1} 1)"><path d="M-7 0 h14 l-2 -12 h-10z" fill="#9da8e0"/><g class="sway-b" style="animation-duration:4.5s"><path d="M0 -12 q-12 -8 -7 -24 q10 8 7 24z" fill="#a8e6b4"/><path d="M0 -12 q12 -10 5 -26 q-9 10 -5 26z" fill="#7fcfb6"/></g></g>`;

/* gruppo SVG di una singola stanza */
function roomSVG(room, x, y, w, h, opts = {}) {
  const t = ROOM_TYPES[room.type] || ROOM_TYPES.altro;
  const lampC = hashNum(room.id) % 2 ? '#f6e7a8' : '#b5f5b8';
  const s = Math.min(opts.maxScale || 1.15, (w - 6) / 110, (h - 24) / 90);
  const ax = x + (w - 110 * s) / 2, ay = y + h - 6 - 90 * s;
  const ext = Math.max(0, (w - 4 - 110 * s) / (2 * s));
  const dec = decorSVG(room, ext);
  const cid = 'c' + room.id + (opts.suffix || '');
  const lampX = x + w / 2 + (w > 150 ? -w * .22 : 0);
  const fs = opts.labelSize || 8;
  const full = `${t.icon} ${esc(room.name)}`;
  const label = full.length * fs * .58 + 12 <= w - 8 ? full : t.icon;
  const lw = label === t.icon ? fs + 10 : full.length * fs * .58 + 12;
  const items = Store.house && room.type !== 'teca' ? Store.house.items.filter(i => i.roomId === room.id && i.status === 'missing').length : 0;
  return `<g class="room" data-room="${room.id}">
    <defs><clipPath id="${cid}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath>
    <linearGradient id="b${cid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lampC}" stop-opacity=".38"/><stop offset="1" stop-color="${lampC}" stop-opacity="0"/></linearGradient></defs>
    <g clip-path="url(#${cid})">
      <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${t.wall}"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#bricks)" opacity=".5"/>
      <rect x="${x}" y="${y + h - 7}" width="${w}" height="7" fill="${t.floor}"/>
      <polygon class="beam" points="${lampX - 6},${y + 20} ${lampX + 6},${y + 20} ${lampX + w * .22 + 12},${y + h - 7} ${lampX - w * .22 - 12},${y + h - 7}" fill="url(#b${cid})"/>
      <line x1="${lampX}" y1="${y}" x2="${lampX}" y2="${y + 10}" stroke="#7fa08a" stroke-width="1.5"/>
      <path d="M${lampX - 10} ${y + 18} q10 -10 20 0z" fill="#6f8f79"/><ellipse cx="${lampX}" cy="${y + 18.5}" rx="5" ry="2.5" fill="${lampC}"/>
      <g transform="translate(${ax} ${ay}) scale(${s})">${(ART[room.type] || ART.altro)()}${dec.svg}${petsSVG(room, ext)}</g>
      ${w > 175 && !dec.usesLeft ? SIDE_PLANT(x + 16, y + h - 7) : ''}
    </g>
    ${opts.noLabel ? '' : `<g class="room-label"><rect x="${x + 4}" y="${y + 4}" width="${lw}" height="${fs + 6}" rx="${(fs + 6) / 2}" fill="#0d0e2b" opacity=".55"/>
      <text x="${x + 9}" y="${y + fs + 6.5}" font-size="${fs}" fill="#ecebff" font-weight="700">${label}</text></g>`}
    ${items && !opts.noBadge ? `<g><circle cx="${x + w - 10}" cy="${y + 11}" r="6.5" fill="#ff8fa3"/><text x="${x + w - 10}" y="${y + 14}" font-size="8" text-anchor="middle" fill="#2a1030" font-weight="800">${items}</text></g>` : ''}
    <rect class="room-hit" x="${x}" y="${y}" width="${w}" height="${h}" fill="transparent"/>
  </g>`;
}

/* ---------- casa intera ---------- */
function houseLayout(h) {
  const n = Math.max(1, h.floors.length);
  const rh = ROOF_H[h.shape] || 84;
  const top = 26 + rh;
  const groundY = top + n * HV.FH;
  const rooms = [];
  h.floors.forEach((f, fi) => {
    const fy = top + (n - 1 - fi) * HV.FH;
    const total = f.rooms.reduce((a, r) => a + SIZES[r.size].w, 0) || 1;
    const inner = HV.X1 - HV.X0 - HV.T * (f.rooms.length + 1);
    let x = HV.X0 + HV.T;
    f.rooms.forEach(r => {
      const w = inner * SIZES[r.size].w / total;
      rooms.push({ room: r, floor: fi, x, y: fy + HV.T, w, h: HV.FH - HV.T });
      x += w + HV.T;
    });
  });
  return { n, rh, top, groundY, H: groundY + 46, rooms };
}

function roofSVG(shape, top, rh) {
  const L = HV.X0 - 14, R = HV.X1 + 14, cx = (HV.X0 + HV.X1) / 2, by = top;
  const stroke = 'stroke="#8e88c9" stroke-width="3" stroke-linejoin="round"';
  if (shape === 'moderna') return `
    <rect x="${HV.X0 - 8}" y="${by - 12}" width="${HV.X1 - HV.X0 + 16}" height="12" rx="2" fill="#2a2b66" ${stroke}/>
    <g transform="translate(${HV.X0 + 70} ${by - 30})">${[0, 1, 2].map(i => `<path d="M${i * 26} 18 l8 -14 h18 l-8 14z" fill="#3b4f9a" stroke="#8fd3e8" stroke-width="1"/>`).join('')}</g>
    <rect x="${HV.X0 + 20}" y="${by - 26}" width="10" height="14" fill="#2a2b66" stroke="#8e88c9" stroke-width="2"/>`;
  if (shape === 'doppia') {
    const m = cx;
    return `
      <rect x="${HV.X1 - 70}" y="${by - rh + 4}" width="20" height="${rh - 30}" fill="#2a2b66" stroke="#8e88c9" stroke-width="2"/>
      <polygon points="${L},${by} ${(L + m) / 2},${by - rh} ${m},${by}" fill="#1d1e4f" ${stroke}/>
      <polygon points="${m},${by} ${(m + R) / 2},${by - rh + 10} ${R},${by}" fill="#1d1e4f" ${stroke}/>
      <circle cx="${(L + m) / 2}" cy="${by - rh * .42}" r="11" fill="#2b336e" stroke="#8e88c9" stroke-width="2"/><circle class="pulse" cx="${(L + m) / 2}" cy="${by - rh * .42}" r="7" fill="#f2d58a" opacity=".6"/>
      <rect x="${(m + R) / 2 - 12}" y="${by - rh * .45}" width="24" height="18" rx="2" fill="#2b336e" stroke="#8e88c9" stroke-width="2"/>`;
  }
  if (shape === 'baita') return `
    <rect x="${HV.X1 - 64}" y="${by - rh + 10}" width="20" height="${rh - 40}" fill="#3a2a4a" stroke="#8e88c9" stroke-width="2"/>
    <polygon points="${L - 8},${by + 4} ${cx},${by - rh} ${R + 8},${by + 4}" fill="#2a1f45" ${stroke}/>
    ${[1, 2, 3, 4].map(i => `<line x1="${cx - (cx - L) * i / 5}" y1="${by - rh + rh * i / 5}" x2="${cx + (R - cx) * i / 5}" y2="${by - rh + rh * i / 5}" stroke="#4a3a6a" stroke-width="2"/>`).join('')}
    <polygon points="${cx - 16},${by - rh * .35} ${cx},${by - rh * .62} ${cx + 16},${by - rh * .35}" fill="#f2d58a" opacity=".55" class="pulse"/>`;
  if (shape === 'torre') return `
    <polygon points="${L},${by} ${cx + 20},${by - rh} ${R},${by}" fill="#1d1e4f" ${stroke}/>
    <rect x="${HV.X0 + 6}" y="${by - rh - 6}" width="44" height="${rh + 6}" fill="#25265e" stroke="#8e88c9" stroke-width="3"/>
    <polygon points="${HV.X0},${by - rh - 6} ${HV.X0 + 28},${by - rh - 46} ${HV.X0 + 56},${by - rh - 6}" fill="#3b2f6b" ${stroke}/>
    <line x1="${HV.X0 + 28}" y1="${by - rh - 46}" x2="${HV.X0 + 28}" y2="${by - rh - 60}" stroke="#8e88c9" stroke-width="2"/>
    <path class="sway" d="M${HV.X0 + 28} ${by - rh - 60} h14 l-4 4 l4 4 h-14z" fill="#e6a3c4"/>
    <circle cx="${HV.X0 + 28}" cy="${by - rh * .5}" r="9" fill="#2b336e" stroke="#8e88c9" stroke-width="2"/><circle class="pulse" cx="${HV.X0 + 28}" cy="${by - rh * .5}" r="5" fill="#f2d58a" opacity=".6"/>`;
  // classica
  return `
    <rect x="${HV.X1 - 62}" y="${by - rh + 6}" width="20" height="${rh - 26}" fill="#2a2b66" stroke="#8e88c9" stroke-width="2"/>
    ${[0, 1, 2].map(i => `<circle class="smoke" style="animation-delay:${i * 1.3}s" cx="${HV.X1 - 52}" cy="${by - rh + 2}" r="${4 + i}" fill="#c9c6ea" opacity=".0"/>`).join('')}
    <polygon points="${L},${by} ${cx},${by - rh} ${R},${by}" fill="#1d1e4f" ${stroke}/>
    <circle cx="${cx}" cy="${by - rh * .42}" r="13" fill="#2b336e" stroke="#8e88c9" stroke-width="2"/>
    <line x1="${cx - 13}" y1="${by - rh * .42}" x2="${cx + 13}" y2="${by - rh * .42}" stroke="#8e88c9" stroke-width="1.5"/><line x1="${cx}" y1="${by - rh * .42 - 13}" x2="${cx}" y2="${by - rh * .42 + 13}" stroke="#8e88c9" stroke-width="1.5"/>`;
}

function skySVG(H) {
  const stars = Array.from({ length: 26 }, (_, i) => {
    const x = (hashNum('sx' + i) % 360), y = (hashNum('sy' + i) % 110) + 4;
    return `<circle class="twinkle" style="animation-delay:${(i % 7) * .6}s;animation-duration:${2.5 + i % 4}s" cx="${x}" cy="${y}" r="${i % 5 ? .9 : 1.6}" fill="#fff"/>`;
  }).join('');
  return `${stars}
    <g transform="translate(318 30)"><circle r="15" fill="#f2e3b0"/><circle cx="7" cy="-5" r="13" fill="#3b2f6b"/></g>
    <g class="cloud" style="animation-duration:70s"><ellipse cx="60" cy="50" rx="26" ry="7" fill="#fff" opacity=".07"/><ellipse cx="74" cy="45" rx="14" ry="7" fill="#fff" opacity=".07"/></g>
    <g class="cloud" style="animation-duration:95s;animation-delay:-40s"><ellipse cx="220" cy="78" rx="30" ry="7" fill="#fff" opacity=".06"/></g>`;
}

function peopleSVG(h, L) {
  const rooms = L.rooms; if (!rooms.length) return '';
  const today = todayStr();
  let out = '', outside = [];
  const perRoom = {};
  h.members.forEach((m, i) => {
    if (isAbsent(m.nick, today)) { outside.push(m); return; }
    const r = rooms[hashNum(m.nick + h.code) % rooms.length];
    perRoom[r.room.id] = (perRoom[r.room.id] || 0) + 1;
    const k = perRoom[r.room.id] - 1;
    const x = r.x + r.w * (.3 + ((hashNum(m.nick) % 40) / 100)) + k * 16;
    const y = r.y + r.h - 18;
    out += personSVG(m, Math.min(x, r.x + r.w - 12), y, i);
  });
  outside.forEach((m, i) => {
    const x = HV.X1 + 8 - i * 0, y = L.groundY + 16 + i * 0;
    out += `<g opacity=".85" transform="translate(${HV.X1 - 10 - i * 22} ${L.groundY + 14})">${avatarSVG(m, 0, 0, 8)}<text x="9" y="9" font-size="9">🧳</text></g>`;
  });
  return out;
}
function avatarSVG(m, x, y, r) {
  const cid = 'av' + hashNum(m.nick) + '_' + Math.round(x) + '_' + Math.round(y);
  if (m.avatar?.type === 'img') return `<defs><clipPath id="${cid}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath></defs>
    <circle cx="${x}" cy="${y}" r="${r + 1.5}" fill="#ecebff"/><image href="${m.avatar.v}" x="${x - r}" y="${y - r}" width="${r * 2}" height="${r * 2}" clip-path="url(#${cid})"/>`;
  return `<circle cx="${x}" cy="${y}" r="${r + 1.5}" fill="#ecebff"/><circle cx="${x}" cy="${y}" r="${r}" fill="#2b2c66"/>
    <text x="${x}" y="${y + r * .38}" font-size="${r * 1.15}" text-anchor="middle">${esc(m.avatar?.v || '🙂')}</text>`;
}
function personSVG(m, x, y, i) {
  return `<g class="walker" style="animation-duration:${7 + (hashNum(m.nick) % 6)}s;animation-delay:-${i * 1.7}s">
    <g class="bob">${avatarSVG(m, x, y, 9)}</g>
    <text x="${x}" y="${y + 17}" font-size="6.5" text-anchor="middle" fill="#ecebff" font-weight="700" paint-order="stroke" stroke="#0d0e2b" stroke-width="2">${esc(m.nick)}</text></g>`;
}

function houseSVG(h) {
  const L = houseLayout(h);
  const bodyFill = h.shape === 'baita' ? '#2a1f45' : '#1b1c4a';
  return { L, svg: `<svg id="house-svg" viewBox="0 0 ${HV.W} ${L.H}" preserveAspectRatio="xMidYMax meet" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <pattern id="bricks" width="24" height="12" patternUnits="userSpaceOnUse"><rect width="24" height="12" fill="none"/>
        <rect x="1" y="1" width="10" height="4.5" rx="1" fill="#ffffff" opacity=".035"/><rect x="13" y="1" width="10" height="4.5" rx="1" fill="#ffffff" opacity=".03"/>
        <rect x="-5" y="7" width="10" height="4.5" rx="1" fill="#ffffff" opacity=".03"/><rect x="7" y="7" width="10" height="4.5" rx="1" fill="#ffffff" opacity=".04"/><rect x="19" y="7" width="10" height="4.5" rx="1" fill="#ffffff" opacity=".03"/></pattern>
    </defs>
    ${skySVG(L.H)}
    ${roofSVG(h.shape, L.top, L.rh)}
    <rect x="${HV.X0}" y="${L.top}" width="${HV.X1 - HV.X0}" height="${L.groundY - L.top}" fill="${bodyFill}" stroke="#8e88c9" stroke-width="3"/>
    ${L.rooms.map(r => roomSVG(r.room, r.x, r.y, r.w, r.h)).join('')}
    <path d="M0 ${L.groundY} q90 -8 180 0 t180 0 V${L.H} H0z" fill="#24265a"/>
    <path d="M0 ${L.groundY + 8} q120 -6 240 2 t140 -2 V${L.H} H0z" fill="#1d1f4c"/>
    ${[18, 46, 300, 340].map((x, i) => `<g transform="translate(${x} ${L.groundY + 2})"><g class="sway-b" style="animation-duration:${3 + i * .4}s"><path d="M0 0 q-2 -8 0 -12 M3 0 q2 -7 5 -10 M-3 0 q-3 -6 -6 -8" stroke="#7fcfb6" stroke-width="1.6" fill="none" stroke-linecap="round"/></g></g>`).join('')}
    ${peopleSVG(h, L)}
  </svg>` };
}

/* ---------- schermata casa ---------- */
const HouseScreen = {
  zoomed: null,
  render() {
    const h = Store.house; if (!h) return;
    const el = $('#screen-casa .house-stage');
    const { L, svg } = houseSVG(h);
    this.layout = L;
    if (svg !== this.lastSvg || !el.firstElementChild) {      // ridisegna solo se qualcosa è cambiato
      this.lastSvg = svg;
      el.innerHTML = svg;
      $$('.room', el).forEach(g => {
        g.setAttribute('role', 'button'); g.setAttribute('tabindex', '0');
        g.setAttribute('aria-label', 'Entra in ' + (Store.room(g.dataset.room)?.name || 'stanza'));
        g.addEventListener('click', () => this.zoomTo(g.dataset.room));
        g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.zoomTo(g.dataset.room); } });
      });
    }
    const crowded = h.floors.some(f => f.rooms.reduce((a, r) => a + SIZES[r.size].w, 0) > FLOOR_CAPACITY);
    $('#house-warn').hidden = !crowded;
    const absent = h.members.filter(m => isAbsent(m.nick)).map(m => '@' + m.nick);
    $('#house-sub').textContent = `${h.members.length} ${h.members.length === 1 ? 'abitante' : 'abitanti'} · ${Store.allRooms().length} stanze` + (absent.length ? ` · fuori: ${absent.join(', ')}` : '');
  },

  zoomTo(roomId) {
    if (Zoom.busy) return;
    const r = this.layout.rooms.find(x => x.room.id === roomId); if (!r) return;
    const hit = $(`#house-svg .room[data-room="${roomId}"] .room-hit`);
    Sound.whoosh();
    RoomView.open(roomId, { rect: hit.getBoundingClientRect(), w: r.w, h: r.h });
  },
};

/* ---------- transizione casa ⇄ stanza ----------
   Un "ritaglio" della stanza vola dalla sua posizione nella casa fino al riquadro grande,
   rallentando molto alla fine; nell'ultimo tratto si dissolve nella schermata della stanza. */
const Zoom = {
  busy: false,
  easeOut: t => 1 - Math.pow(1 - t, 4),
  easeInOut: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
  /* stesso disegno della stanza nella casa: lo zoom è un semplice ingrandimento, quindi resta fluido */
  flyer(room, w, h, rect) {
    const f = document.createElement('div');
    f.className = 'zoom-fly';
    f.style.left = rect.left + 'px'; f.style.top = rect.top + 'px';
    f.style.width = rect.width + 'px'; f.style.height = rect.height + 'px';
    f.innerHTML = `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
      <defs><pattern id="bricksfly" width="24" height="12" patternUnits="userSpaceOnUse"><rect x="1" y="1" width="10" height="4.5" rx="1" fill="#fff" opacity=".035"/><rect x="7" y="7" width="10" height="4.5" rx="1" fill="#fff" opacity=".04"/></pattern></defs>
      ${roomSVG(room, 0, 0, w, h, { suffix: 'fly', noBadge: true }).replace('url(#bricks)', 'url(#bricksfly)')}</svg>`;
    return f;
  },
  /* trasformazione che porta il riquadro "a" sopra il riquadro "b" (scala uniforme, centrata) */
  fit(a, b) {
    const k = Math.min(b.width / a.width, b.height / a.height);
    return { k, x: b.left + (b.width - a.width * k) / 2 - a.left, y: b.top + (b.height - a.height * k) / 2 - a.top };
  },
  apply(el, T, e) {
    const k = 1 + (T.k - 1) * e;
    el.style.transform = `translate3d(${T.x * e}px, ${T.y * e}px, 0) scale(${k})`;
  },
  run(ms, frame, done) {
    const t0 = performance.now();
    const step = now => {
      const t = Math.min(1, Math.max(0, (now - t0) / ms));
      frame(t);
      if (t < 1) requestAnimationFrame(step); else done();
    };
    requestAnimationFrame(step);
  },
  start() { this.busy = true; document.body.classList.add('zooming'); },
  end() { this.busy = false; document.body.classList.remove('zooming'); },

  /* entrata: la stanza si ingrandisce fino al riquadro grande, frena molto alla fine,
     intanto la schermata della stanza compare in dissolvenza sotto */
  into(room, from, view, hero) {
    this.start();
    const to = hero.getBoundingClientRect();
    const bg = document.createElement('div'); bg.className = 'zoom-bg';
    const fly = this.flyer(room, from.w, from.h, from.rect);
    const T = this.fit(from.rect, to);
    fly.style.borderRadius = (22 / T.k) + 'px';
    view.style.transition = 'none'; view.style.opacity = 0; view.classList.add('open');
    document.body.append(bg, fly);
    this.run(900, t => {
      this.apply(fly, T, this.easeOut(t));
      bg.style.opacity = Math.min(1, t * 2);
      view.style.opacity = Math.max(0, (t - .55) / .45);
    }, () => {
      view.style.opacity = 1;
      this.run(220, t => { fly.style.opacity = 1 - t; }, () => {
        fly.remove(); bg.remove(); view.style.transition = ''; view.style.opacity = ''; this.end();
      });
    });
  },
  /* uscita: il riquadro grande torna al suo posto nella casa */
  out(room, view, hero, target, done) {
    this.start();
    const from = hero.getBoundingClientRect();
    const L = HouseScreen.layout.rooms.find(x => x.room.id === room.id);
    const bg = document.createElement('div'); bg.className = 'zoom-bg'; bg.style.opacity = 1;
    const fly = this.flyer(room, L.w, L.h, target);
    const T = this.fit(target, from);
    fly.style.borderRadius = (22 / T.k) + 'px';
    this.apply(fly, T, 1);
    document.body.append(bg, fly);
    view.style.transition = 'none';
    this.run(680, t => {
      view.style.opacity = Math.max(0, 1 - t * 3);
      this.apply(fly, T, 1 - this.easeInOut(t));
      bg.style.opacity = 1 - Math.max(0, (t - .2) / .8);
    }, () => {
      done();
      view.classList.remove('open'); view.style.opacity = ''; view.style.transition = '';
      this.run(200, t => { fly.style.opacity = 1 - t; }, () => { fly.remove(); bg.remove(); this.end(); });
    });
  },
};

const RoomView = {
  roomId: null, filter: 'all',
  open(roomId, from) {
    this.roomId = roomId; this.filter = 'all';
    const v = $('#room-view');
    v.classList.remove('open');
    v.hidden = false;
    this.render();
    const hero = $('.room-hero', v), room = Store.room(roomId);
    $('#screen-casa').classList.add('behind');
    if (from && hero && !matchMedia('(prefers-reduced-motion: reduce)').matches) Zoom.into(room, from, v, hero);
    else requestAnimationFrame(() => v.classList.add('open'));
  },
  close() {
    const v = $('#room-view'), id = this.roomId;
    if (Zoom.busy || !id) return;
    Sound.whoosh();
    const finish = () => { v.hidden = true; this.roomId = null; $('#screen-casa').classList.remove('behind'); };
    const hit = $(`#house-svg .room[data-room="${id}"] .room-hit`);
    const hero = $('.room-hero', v), room = Store.room(id);
    const target = hit && hit.getBoundingClientRect();
    const visible = target && App.page === 2 && target.width > 0 && target.bottom > 0 && target.top < innerHeight;
    if (visible && hero && room && HouseScreen.layout && !matchMedia('(prefers-reduced-motion: reduce)').matches) Zoom.out(room, v, hero, target, finish);
    else { v.classList.remove('open'); setTimeout(finish, 300); }
  },
  render() {
    const room = Store.room(this.roomId);
    if (!room) { if (this.roomId) this.close(); return; }
    const t = ROOM_TYPES[room.type];
    const v = $('#room-view');
    const items = Store.house.items.filter(i => i.roomId === room.id);
    const nMiss = items.filter(i => i.status === 'missing').length, nWish = items.filter(i => i.status === 'wish').length;
    const shown = items.filter(i => this.filter === 'all' || (this.filter === 'missing' ? i.status === 'missing' : i.status === 'wish'));
    const cats = {};
    shown.forEach(i => (cats[i.cat || 'Varie'] = cats[i.cat || 'Varie'] || []).push(i));
    const LR = HouseScreen.layout?.rooms.find(x => x.room.id === room.id);
    let hw = LR ? LR.w : 300, hh = LR ? LR.h : 113;
    if (hw / hh < 1.25) hw = hh * 1.6;          // stanze strette: il riquadro grande si allarga un po'
    v.innerHTML = `
      <div class="room-top">
        <button class="icon-btn" id="rv-back">‹</button>
        <div class="grow"><div class="rv-title">${t.icon} ${esc(room.name)}</div><div class="muted small">${t.label} · ${SIZES[room.size].label.toLowerCase()} · piano ${room.floor === 0 ? 'terra' : room.floor}</div></div>
        <button class="icon-btn" id="rv-edit" title="Modifica stanza">✏️</button>
      </div>
      <div class="room-hero" style="aspect-ratio:${hw}/${hh}"><svg viewBox="0 0 ${hw} ${hh}" preserveAspectRatio="xMidYMid meet">
        <defs><pattern id="bricks2" width="24" height="12" patternUnits="userSpaceOnUse"><rect x="1" y="1" width="10" height="4.5" rx="1" fill="#fff" opacity=".04"/><rect x="7" y="7" width="10" height="4.5" rx="1" fill="#fff" opacity=".04"/></pattern></defs>
        ${roomSVG(room, 0, 0, hw, hh, { suffix: 'hero', noLabel: true, noBadge: true }).replace('url(#bricks)', 'url(#bricks2)')}
        ${Store.house.members.filter(m => !isAbsent(m.nick) && Store.allRooms()[hashNum(m.nick + Store.house.code) % Store.allRooms().length]?.id === room.id).map((m, i) => personSVG(m, hw * .3 + i * 22, hh - 18, i)).join('')}
      </svg></div>
      <div class="seg">
        <button data-f="all" class="${this.filter === 'all' ? 'on' : ''}">Tutto <span>${items.length}</span></button>
        <button data-f="missing" class="${this.filter === 'missing' ? 'on' : ''}">${room.type === 'teca' ? '❔ Manca' : '🛒 Spesa'} <span>${nMiss}</span></button>
        <button data-f="wish" class="${this.filter === 'wish' ? 'on' : ''}">⭐ Desideri <span>${nWish}</span></button>
      </div>
      <div class="room-list">
        ${!shown.length ? `<div class="empty">${this.filter === 'all' ? 'Stanza vuota. Aggiungi quello che c\'è qui dentro: sanitari, prodotti, elettrodomestici…' : 'Niente qui.'}</div>` : ''}
        ${Object.entries(cats).map(([c, list]) => `
          <div class="cat-block"><div class="cat-head">${esc(c)}<span>${list.length}</span></div>
          ${list.map(i => `<div class="item-row" data-item="${i.id}">
            <span class="item-ico">${esc(i.icon || '📦')}</span>
            <span class="item-name grow">${esc(i.name)}${i.note ? `<small>${esc(i.note)}</small>` : ''}</span>
            <span class="tri">
              <button data-st="have" class="${i.status === 'have' ? 'on have' : ''}" title="Ce l'ho">✓</button>
              <button data-st="missing" class="${i.status === 'missing' ? 'on miss' : ''}" title="Manca">Manca</button>
              <button data-st="wish" class="${i.status === 'wish' ? 'on wish' : ''}" title="Lista desideri">★</button>
            </span></div>`).join('')}</div>`).join('')}
      </div>
      <div class="room-actions"><button class="btn primary grow" id="rv-add">＋ Aggiungi oggetti</button></div>`;
    $('#rv-back').onclick = () => this.close();
    $('#rv-edit').onclick = () => HouseEditor.editRoom(room.id);
    $('#rv-add').onclick = () => Catalog.open(room.id);
    $$('.seg button', v).forEach(b => b.onclick = () => { this.filter = b.dataset.f; this.render(); });
    $$('.item-row', v).forEach(row => {
      const id = row.dataset.item;
      $$('.tri button', row).forEach(b => b.onclick = e => {
        e.stopPropagation(); Sound.tap();
        Store.update(h => { const it = h.items.find(x => x.id === id); if (it) { it.status = b.dataset.st; it.cart = false; } });
      });
      row.querySelector('.item-name').onclick = () => Catalog.editItem(id);
    });
  },
};

/* ---------- catalogo oggetti ---------- */
const Catalog = {
  open(roomId) {
    const room = Store.room(roomId);
    const cat = CATALOG[room.type] || CATALOG.altro;
    const existing = new Set(Store.house.items.filter(i => i.roomId === roomId).map(i => i.name.toLowerCase()));
    const customCats = [...new Set(Store.house.items.filter(i => i.roomId === roomId).map(i => i.cat))].filter(c => c && !cat[c]);
    const w = openSheet(`
      <p class="muted small">Tocca per aggiungere alla stanza. Puoi scegliere subito se c'è, manca o lo desideri.</p>
      <div class="seg mini" id="cat-st"><button data-s="have" class="on">✓ C'è</button><button data-s="missing">🛒 Manca</button><button data-s="wish">★ Desiderio</button></div>
      ${Object.entries(cat).map(([c, list]) => `<div class="cat-head">${esc(c)}</div>
        <div class="cat-grid">${list.map(([ic, n]) => `<button class="cat-tile ${existing.has(n.toLowerCase()) ? 'has' : ''}" data-c="${esc(c)}" data-i="${ic}" data-n="${esc(n)}"><span>${ic}</span><small>${esc(n)}</small></button>`).join('')}</div>`).join('')}
      <div class="cat-head">Altro</div>
      <button class="btn ghost full" id="cat-custom">✏️ Oggetto personalizzato (es. una marca precisa)</button>
      ${customCats.length ? `<p class="muted small mt">Categorie tue: ${customCats.map(esc).join(', ')}</p>` : ''}
    `, { title: 'Catalogo · ' + esc(room.name), full: true });
    let st = 'have';
    $$('#cat-st button', w).forEach(b => b.onclick = () => { st = b.dataset.s; $$('#cat-st button', w).forEach(x => x.classList.toggle('on', x === b)); });
    $$('.cat-tile', w).forEach(b => b.onclick = () => {
      Store.update(h => h.items.push({ id: uid(), roomId, name: b.dataset.n, icon: b.dataset.i, cat: b.dataset.c, status: st, addedBy: Local.data.me.nick }));
      b.classList.add('has', 'pop'); setTimeout(() => b.classList.remove('pop'), 300);
      toast(`${b.dataset.n} aggiunto`);
    });
    $('#cat-custom', w).onclick = () => this.editItem(null, roomId);
  },

  editItem(id, roomId) {
    const it = id ? Store.house.items.find(i => i.id === id) : { name: '', icon: '📦', cat: '', status: 'have', note: '', roomId };
    const room = Store.room(it.roomId);
    const cats = [...new Set([...Object.keys(CATALOG[room.type] || {}), ...Store.house.items.filter(i => i.roomId === room.id).map(i => i.cat)])].filter(Boolean);
    const w = openSheet(`
      <label class="lbl">Nome</label><input class="input" id="it-n" value="${esc(it.name)}" placeholder="es. Chanteclair, phon, balsamo…">
      <label class="lbl">Categoria (blocco)</label>
      <input class="input" id="it-c" value="${esc(it.cat)}" placeholder="Scegli sotto o scrivine una nuova" autocomplete="off">
      <div class="chip-row cat-chips" id="it-cc">${cats.map(c => `<button class="chip ${c === it.cat ? 'on' : ''}" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>
      <label class="lbl">Icona</label>
      <div class="emoji-own"><span class="emoji-prev" id="it-prev">${esc(it.icon)}</span><input class="input" id="it-ek" placeholder="Tocca qui e scegli un'emoji dalla tastiera" autocomplete="off"></div>
      <div class="emoji-grid" id="it-e">${EMOJI_PICK.map(e => `<button class="${e === it.icon ? 'on' : ''}">${e}</button>`).join('')}</div>
      <label class="lbl">Nota</label><input class="input" id="it-note" value="${esc(it.note || '')}" placeholder="es. quello al cocco, formato grande">
      <label class="lbl">Stanza</label><select class="input" id="it-r">${Store.allRooms().map(r => `<option value="${r.id}" ${r.id === it.roomId ? 'selected' : ''}>${ROOM_TYPES[r.type].icon} ${esc(r.name)}</option>`).join('')}</select>
      <label class="lbl">Stato</label><div class="seg mini" id="it-s">${[['have', '✓ C\'è'], ['missing', '🛒 Manca'], ['wish', '★ Desiderio']].map(([k, l]) => `<button data-s="${k}" class="${it.status === k ? 'on' : ''}">${l}</button>`).join('')}</div>
      <div class="row gap mt">${id ? '<button class="btn danger" id="it-del">Elimina</button>' : ''}<button class="btn primary grow" id="it-ok">Salva</button></div>
    `, { title: id ? 'Modifica oggetto' : 'Nuovo oggetto' });
    let icon = it.icon, status = it.status;
    const setIcon = (e, btn) => { icon = e; $('#it-prev', w).textContent = e; $$('#it-e button', w).forEach(x => x.classList.toggle('on', x === btn)); };
    $$('#it-e button', w).forEach(b => b.onclick = () => setIcon(b.textContent, b));
    $('#it-ek', w).oninput = e => { const g = firstEmoji(e.target.value); if (g) { setIcon(g, null); e.target.value = ''; e.target.blur(); } };
    $$('#it-cc .chip', w).forEach(b => b.onclick = () => { $('#it-c', w).value = b.dataset.c; $$('#it-cc .chip', w).forEach(x => x.classList.toggle('on', x === b)); });
    $('#it-c', w).oninput = e => $$('#it-cc .chip', w).forEach(x => x.classList.toggle('on', x.dataset.c.toLowerCase() === e.target.value.trim().toLowerCase()));
    $$('#it-s button', w).forEach(b => b.onclick = () => { status = b.dataset.s; $$('#it-s button', w).forEach(x => x.classList.toggle('on', x === b)); });
    $('#it-ok', w).onclick = () => {
      const name = $('#it-n', w).value.trim(); if (!name) return toast('Scrivi un nome');
      const data = { name, icon, cat: $('#it-c', w).value.trim() || 'Varie', note: $('#it-note', w).value.trim(), roomId: $('#it-r', w).value, status };
      Store.update(h => {
        if (id) Object.assign(h.items.find(i => i.id === id), data);
        else h.items.push({ id: uid(), addedBy: Local.data.me.nick, ...data });
      });
      closeSheet(w);
    };
    if (id) $('#it-del', w).onclick = async () => {
      if (await confirmBox(`Eliminare “${esc(it.name)}”?`, 'Elimina', true)) { Store.update(h => h.items = h.items.filter(i => i.id !== id)); closeSheet(w); }
    };
  },
};

/* ---------- editor della casa (piani e stanze a riquadri) ---------- */
const HouseEditor = {
  open() {
    const w = openSheet('<div id="he-body"></div>', { title: '🏠 Modifica casa', full: true, onClose: () => { } });
    this.w = w; this.draw();
  },
  draw() {
    const h = Store.house, body = $('#he-body', this.w); if (!body) return;
    body.innerHTML = `
      <label class="lbl">Forma della casa</label>
      <div class="shape-grid">${Object.entries(HOUSE_SHAPES).map(([k, l]) => `<button data-shape="${k}" class="${h.shape === k ? 'on' : ''}">${shapeIcon(k)}<small>${l}</small></button>`).join('')}</div>
      <p class="muted small mt">Le stanze si dispongono da sole come riquadri: piccola = 1, media = 2, grande = 3 spazi. Ogni piano ne regge comodamente ${FLOOR_CAPACITY}; oltre, la casa ti avvisa. Le altre stanze si stringono in automatico.</p>
      ${h.floors.map((f, fi) => ({ f, fi })).reverse().map(({ f, fi }) => {
        const used = f.rooms.reduce((a, r) => a + SIZES[r.size].w, 0);
        return `<div class="floor-card">
          <div class="row"><b class="grow">${fi === 0 ? 'Piano terra' : fi + '° piano'}</b>
            <span class="cap ${used > FLOOR_CAPACITY ? 'over' : ''}">${used}/${FLOOR_CAPACITY}</span>
            ${h.floors.length > 1 ? `<button class="icon-btn sm" data-delfloor="${fi}" title="Elimina piano">🗑️</button>` : ''}</div>
          <div class="floor-row">${f.rooms.map(r => `<button class="room-chip" style="flex:${SIZES[r.size].w}" data-edit="${r.id}">${ROOM_TYPES[r.type].icon}<small>${esc(r.name)}</small><i>${r.size}</i></button>`).join('')}
            <button class="room-chip add" data-add="${fi}">＋</button></div>
          ${used > FLOOR_CAPACITY ? '<p class="warn small">Piano affollato: le stanze diventano minuscole. Sposta qualcosa su un altro piano.</p>' : ''}
        </div>`;
      }).join('')}
      ${h.floors.length < MAX_FLOORS ? '<button class="btn ghost full" id="he-addfloor">＋ Aggiungi piano</button>' : `<p class="warn small">Hai raggiunto ${MAX_FLOORS} piani.</p>`}`;
    $$('[data-shape]', body).forEach(b => b.onclick = () => { Store.update(h => h.shape = b.dataset.shape); this.draw(); });
    $$('[data-edit]', body).forEach(b => b.onclick = () => this.editRoom(b.dataset.edit));
    $$('[data-add]', body).forEach(b => b.onclick = () => this.addRoom(+b.dataset.add));
    $$('[data-delfloor]', body).forEach(b => b.onclick = async () => {
      const fi = +b.dataset.delfloor, f = h.floors[fi];
      if (f.rooms.length && !await confirmBox(`Il piano ha ${f.rooms.length} stanze: verranno eliminate insieme ai loro oggetti. Continuare?`, 'Elimina', true)) return;
      Store.update(h => { const ids = h.floors[fi].rooms.map(r => r.id); h.items = h.items.filter(i => !ids.includes(i.roomId)); h.floors.splice(fi, 1); });
      this.draw();
    });
    const af = $('#he-addfloor', body); if (af) af.onclick = () => { Store.update(h => h.floors.push({ id: uid(), rooms: [] })); this.draw(); };
  },
  addRoom(fi) {
    const w = openSheet(`
      <div class="type-grid">${Object.entries(ROOM_TYPES).map(([k, t]) => `<button data-t="${k}"><span>${t.icon}</span><small>${t.label}</small></button>`).join('')}</div>
      <label class="lbl">Grandezza</label><div class="seg mini" id="ar-s">${Object.entries(SIZES).map(([k, s]) => `<button data-s="${k}" class="${k === 'M' ? 'on' : ''}">${s.label}</button>`).join('')}</div>
      <label class="lbl">Nome (facoltativo)</label><input class="input" id="ar-n" placeholder="es. Bagno piccolo, Camera di Chiara">
      <button class="btn primary full mt" id="ar-ok" disabled>Aggiungi stanza</button>`, { title: 'Nuova stanza · ' + (fi === 0 ? 'piano terra' : fi + '° piano') });
    let type = null, size = 'M';
    $$('.type-grid button', w).forEach(b => b.onclick = () => { type = b.dataset.t; $$('.type-grid button', w).forEach(x => x.classList.toggle('on', x === b)); $('#ar-ok', w).disabled = false; if (type === 'sgabuzzino' || type === 'ingresso') { size = 'S'; $$('#ar-s button', w).forEach(x => x.classList.toggle('on', x.dataset.s === 'S')); } });
    $$('#ar-s button', w).forEach(b => b.onclick = () => { size = b.dataset.s; $$('#ar-s button', w).forEach(x => x.classList.toggle('on', x === b)); });
    $('#ar-ok', w).onclick = () => {
      const name = $('#ar-n', w).value.trim() || ROOM_TYPES[type].label;
      const used = Store.house.floors[fi].rooms.reduce((a, r) => a + SIZES[r.size].w, 0) + SIZES[size].w;
      Store.update(h => h.floors[fi].rooms.push({ id: uid(), type, size, name }));
      if (used > FLOOR_CAPACITY) toast('Attenzione: il piano è affollato, le stanze diventano strette', 3200);
      closeSheet(w); this.draw();
    };
  },
  editRoom(id) {
    const r = Store.room(id); if (!r) return;
    const h = Store.house;
    const f = h.floors[r.floor], idx = f.rooms.findIndex(x => x.id === id);
    const w = openSheet(`
      <label class="lbl">Nome</label><input class="input" id="er-n" value="${esc(r.name)}">
      <label class="lbl">Tipo</label><select class="input" id="er-t">${Object.entries(ROOM_TYPES).map(([k, t]) => `<option value="${k}" ${k === r.type ? 'selected' : ''}>${t.icon} ${t.label}</option>`).join('')}</select>
      <label class="lbl">Grandezza</label><div class="seg mini" id="er-s">${Object.entries(SIZES).map(([k, s]) => `<button data-s="${k}" class="${k === r.size ? 'on' : ''}">${s.label}</button>`).join('')}</div>
      <label class="lbl">Posizione</label>
      <div class="row gap"><button class="btn ghost grow" id="er-l" ${idx === 0 ? 'disabled' : ''}>← Sinistra</button><button class="btn ghost grow" id="er-r" ${idx === f.rooms.length - 1 ? 'disabled' : ''}>Destra →</button></div>
      <div class="row gap mt"><button class="btn ghost grow" id="er-up" ${r.floor >= h.floors.length - 1 ? 'disabled' : ''}>↑ Piano sopra</button><button class="btn ghost grow" id="er-dn" ${r.floor === 0 ? 'disabled' : ''}>↓ Piano sotto</button></div>
      <div class="row gap mt"><button class="btn danger" id="er-del">Elimina</button><button class="btn primary grow" id="er-ok">Salva</button></div>`, { title: 'Stanza' });
    let size = r.size;
    $$('#er-s button', w).forEach(b => b.onclick = () => { size = b.dataset.s; $$('#er-s button', w).forEach(x => x.classList.toggle('on', x === b)); });
    const move = fn => { Store.update(fn); closeSheet(w); this.draw(); };
    $('#er-l', w).onclick = () => move(h => { const a = h.floors[r.floor].rooms; [a[idx - 1], a[idx]] = [a[idx], a[idx - 1]]; });
    $('#er-r', w).onclick = () => move(h => { const a = h.floors[r.floor].rooms; [a[idx + 1], a[idx]] = [a[idx], a[idx + 1]]; });
    $('#er-up', w).onclick = () => move(h => { const [x] = h.floors[r.floor].rooms.splice(idx, 1); h.floors[r.floor + 1].rooms.push(x); });
    $('#er-dn', w).onclick = () => move(h => { const [x] = h.floors[r.floor].rooms.splice(idx, 1); h.floors[r.floor - 1].rooms.push(x); });
    $('#er-ok', w).onclick = () => move(h => { const x = h.floors[r.floor].rooms[idx]; x.name = $('#er-n', w).value.trim() || x.name; x.type = $('#er-t', w).value; x.size = size; });
    $('#er-del', w).onclick = async () => {
      const n = h.items.filter(i => i.roomId === id).length;
      if (!await confirmBox(`Eliminare ${esc(r.name)}${n ? ` e i suoi ${n} oggetti` : ''}?`, 'Elimina', true)) return;
      move(h => { h.floors[r.floor].rooms.splice(idx, 1); h.items = h.items.filter(i => i.roomId !== id); });
      if (RoomView.roomId === id) RoomView.close();
    };
  },
};

function shapeIcon(k) {
  const p = {
    classica: '<polygon points="4,18 20,4 36,18" /><rect x="8" y="18" width="24" height="18"/>',
    doppia: '<polygon points="2,18 11,6 20,18"/><polygon points="20,18 29,8 38,18"/><rect x="6" y="18" width="28" height="18"/>',
    moderna: '<rect x="6" y="10" width="28" height="4"/><rect x="8" y="14" width="24" height="22"/>',
    baita: '<polygon points="2,22 20,2 38,22"/><rect x="9" y="22" width="22" height="14"/>',
    torre: '<polygon points="4,18 22,6 36,18"/><rect x="5" y="10" width="9" height="26"/><polygon points="3,10 9.5,1 16,10"/><rect x="8" y="18" width="26" height="18"/>',
  }[k];
  return `<svg viewBox="0 0 40 38" width="40" height="38" fill="#2b2c66" stroke="#b8a6ff" stroke-width="1.6" stroke-linejoin="round">${p}</svg>`;
}
