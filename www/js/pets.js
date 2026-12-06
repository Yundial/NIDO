/* Nido – animali di casa (veri o pupazzi): si scelgono, si nominano e si mettono nelle stanze */
'use strict';

/* Disegni: origine in basso al centro, muso verso destra. move: 'walk' (passeggia), 'idle' (resta lì) */
const PET_SPECIES = {
  pinscher: { label: 'Pinscher', group: 'Cani', move: 'walk', draw: () => `
    <rect x="-6.6" y="-8" width="1.4" height="8" fill="#1c1a2e"/><rect x="-4.4" y="-8" width="1.4" height="8" fill="#1c1a2e"/>
    <rect x="4" y="-8" width="1.4" height="8" fill="#1c1a2e"/><rect x="6.2" y="-8" width="1.4" height="8" fill="#1c1a2e"/>
    ${[-6.6, -4.4, 4, 6.2].map(x => `<rect x="${x}" y="-1.6" width="1.4" height="1.6" fill="#c98a4b"/>`).join('')}
    <path class="wag" d="M-7.5 -11 q-2.4 -2 -2 -4.6" stroke="#1c1a2e" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    <ellipse cx="0" cy="-9.6" rx="8.2" ry="3.4" fill="#1c1a2e"/><ellipse cx="5.6" cy="-8.6" rx="2.4" ry="2" fill="#c98a4b"/>
    <path d="M5 -11 l3 -4 l2.4 1.6 l-2.6 4z" fill="#1c1a2e"/>
    <circle cx="9.4" cy="-15.4" r="2.9" fill="#1c1a2e"/><path d="M10.4 -14.6 q3.4 -.6 3.8 1.2 q-1.6 1.2 -4.2 .6z" fill="#c98a4b"/>
    <path d="M7.6 -17 l.2 -4.8 l2.2 3.8z M9.8 -17.6 l1.6 -4.4 l.9 4.6z" fill="#1c1a2e"/>
    <circle cx="10.4" cy="-16" r=".55" fill="#f2d58a"/><circle cx="10.6" cy="-15.2" r=".35" fill="#c98a4b"/><circle cx="14" cy="-13.6" r=".55" fill="#0d0d18"/>` },
  labrador: { label: 'Labrador', group: 'Cani', move: 'walk', draw: () => `
    ${[-7, -4.6, 4.4, 6.8].map(x => `<rect x="${x}" y="-8" width="2.2" height="8" rx="1" fill="#d9a55e"/>`).join('')}
    <path class="wag" d="M-9 -11 q-3 -1 -4 -4" stroke="#d9a55e" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <ellipse cx="0" cy="-10.5" rx="9.6" ry="4.6" fill="#e3b26a"/>
    <circle cx="10" cy="-15.6" r="3.8" fill="#e3b26a"/><path d="M11.6 -15 q4 -.4 4.4 1.6 q-1.8 1.6 -4.8 .8z" fill="#e8c07e"/>
    <path d="M8 -18 q-2.6 2 -1 5.6 q1.6 -.4 2 -3.6z" fill="#c48f48"/>
    <circle cx="11.6" cy="-16.6" r=".6" fill="#2a1a10"/><circle cx="16" cy="-14.2" r=".7" fill="#2a1a10"/>` },
  bassotto: { label: 'Bassotto', group: 'Cani', move: 'walk', draw: () => `
    ${[-8, -6, 6, 8].map(x => `<rect x="${x}" y="-4.6" width="1.8" height="4.6" rx=".8" fill="#7a3f22"/>`).join('')}
    <path class="wag" d="M-11 -6.6 q-3 -1 -3.6 -3.4" stroke="#8a4b2a" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    <ellipse cx="0" cy="-6.6" rx="11.6" ry="3" fill="#8a4b2a"/>
    <circle cx="11.6" cy="-9.4" r="2.8" fill="#8a4b2a"/><path d="M13 -9 q3.6 -.2 3.8 1.4 q-1.6 1 -4 .4z" fill="#8a4b2a"/>
    <path d="M10 -11 q-2 2 -.6 5 q1.4 -.4 1.6 -3z" fill="#5e2e16"/>
    <circle cx="12.6" cy="-10.2" r=".5" fill="#111"/><circle cx="16.8" cy="-8.2" r=".55" fill="#111"/>` },
  gatto_nero: { label: 'Gatto nero', group: 'Gatti', move: 'walk', draw: () => `
    <path class="wag" d="M-6 -2 q-6 0 -6 -7" stroke="#151535" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M-7 0 q0 -11 8 -11 q6 0 6 6 v5z" fill="#151535"/>
    <circle cx="5" cy="-12.5" r="4.4" fill="#151535"/><path d="M1.6 -15.5 l.6 -4.6 l2.6 2.8z M8.4 -15.5 l-.6 -4.6 l-2.6 2.8z" fill="#151535"/>
    <circle cx="3.6" cy="-12.6" r=".8" fill="#a8e6b4"/><circle cx="6.6" cy="-12.6" r=".8" fill="#a8e6b4"/>
    <path d="M4.6 -6 a1 1 0 0 1 1.2 -.6 a1 1 0 0 1 1.2 .6 l-1.2 1.4z" fill="#e6a3c4"/>` },
  gatto_rosso: { label: 'Gatto rosso', group: 'Gatti', move: 'walk', draw: () => `
    <path class="wag" d="M-6 -2 q-6 0 -6 -7" stroke="#e08a3c" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M-7 0 q0 -11 8 -11 q6 0 6 6 v5z" fill="#e89a4a"/>
    <path d="M-4 -8 q2 1 2 3 M-1 -10 q2 1 2 3 M2 -10.6 q1.4 1 1.4 3" stroke="#c46f28" stroke-width="1" fill="none"/>
    <circle cx="5" cy="-12.5" r="4.4" fill="#e89a4a"/><path d="M1.6 -15.5 l.6 -4.6 l2.6 2.8z M8.4 -15.5 l-.6 -4.6 l-2.6 2.8z" fill="#e89a4a"/>
    <circle cx="3.6" cy="-12.6" r=".7" fill="#1d3a1a"/><circle cx="6.6" cy="-12.6" r=".7" fill="#1d3a1a"/><path d="M4.6 -11 h1 l-.5 .7z" fill="#e6a3c4"/>
    <ellipse cx="5" cy="-10.2" rx="2" ry="1.1" fill="#f6d2a8"/>` },
  coniglio: { label: 'Coniglio', group: 'Altri', move: 'walk', draw: () => `
    <circle cx="-6" cy="-5" r="2" fill="#fff"/>
    <ellipse cx="-1" cy="-4.6" rx="6" ry="4.6" fill="#d8d5e8"/>
    <circle cx="4.4" cy="-8" r="3.4" fill="#d8d5e8"/>
    <g class="ear"><ellipse cx="3" cy="-14" rx="1.2" ry="4.2" fill="#d8d5e8"/><ellipse cx="3" cy="-14" rx=".5" ry="3" fill="#e6a3c4"/></g>
    <ellipse cx="5.4" cy="-13.6" rx="1.2" ry="4" fill="#cfcbe2" transform="rotate(18 5.4 -13.6)"/>
    <circle cx="5.4" cy="-8.6" r=".6" fill="#2a1a30"/><circle cx="7.7" cy="-7.4" r=".6" fill="#e6a3c4" class="pulse"/>` },
  criceto: { label: 'Criceto', group: 'Altri', move: 'walk', draw: () => `
    <ellipse cx="0" cy="-3.4" rx="4.6" ry="3.4" fill="#e8a868"/><ellipse cx="1" cy="-2.6" rx="3" ry="2" fill="#fbe7cf"/>
    <circle cx="-1.6" cy="-6.4" r="1.1" fill="#e8a868"/><circle cx="2.4" cy="-6.4" r="1.1" fill="#e8a868"/>
    <circle cx="3" cy="-4.4" r=".5" fill="#111"/><circle cx="4.4" cy="-3.4" r=".45" fill="#e6a3c4"/>` },
  mucca_yak: { label: 'Mucca dell\'Himalaya (yak)', group: 'Altri', move: 'idle', draw: () => `
    ${[-10, -6, 6, 10].map(x => `<rect x="${x - 1.4}" y="-8" width="2.8" height="8" rx="1" fill="#4a2c18"/>`).join('')}
    <path d="M-15 -14 q0 -9 13 -10 q11 -1 14 6 q1 5 -1 9 l-1.6 3 l-1.4 -2 l-1.6 2.4 l-1.4 -2.4 l-1.6 2.4 l-1.4 -2.4 l-1.6 2.4 l-1.4 -2.4 l-1.6 2.4 l-1.4 -2.4 l-1.6 2.4 l-1.4 -2.4 l-1.6 2.4 l-1.4 -2.4 l-1.6 2.4 l-1.6 -3 q-2 -3 -2 -6z" fill="#8a5a34"/>
    <path d="M-12 -18 q3 -2 6 0 M-4 -21 q3 -2 6 0 M4 -19 q3 -2 5 1" stroke="#a87448" stroke-width="1" fill="none"/>
    <path class="wag" d="M-14.6 -15 q-3 2 -2.4 7" stroke="#6e4426" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <g class="nod">
      <path d="M11 -22 q-4 -4 -2 -9 q2 3 5 4z" fill="#efe3c4"/><path d="M19 -22 q4 -4 2 -9 q-2 3 -5 4z" fill="#efe3c4"/>
      <path d="M10 -20 q5 -4 10 0 q2 5 0 9 q-5 3 -10 0 q-2 -4 0 -9z" fill="#8a5a34"/>
      <path d="M10 -19.4 l1.6 3 l1.4 -2.4 l1.6 3 l1.4 -2.6 l1.6 3 l1.4 -2.6 l1.6 2.8" stroke="#a87448" stroke-width="1.4" fill="none" stroke-linejoin="round"/>
      <ellipse cx="15" cy="-11.6" rx="3.6" ry="2.2" fill="#6e4426"/><circle cx="13.6" cy="-11.6" r=".5" fill="#2a1408"/><circle cx="16.4" cy="-11.6" r=".5" fill="#2a1408"/>
    </g>` },
  beccoscarpa: { label: 'Becco a scarpa (shoebill)', group: 'Altri', move: 'idle', draw: () => `
    <line x1="-1.6" y1="0" x2="-1" y2="-13" stroke="#2e3040" stroke-width="1.3"/><line x1="1.6" y1="0" x2="1.2" y2="-13" stroke="#2e3040" stroke-width="1.3"/>
    <path d="M-3.6 0 h3 M.4 0 h3" stroke="#2e3040" stroke-width="1"/>
    <ellipse cx="0" cy="-19" rx="6" ry="8" fill="#7f90ad"/><path d="M-5.6 -18 q-1 6 3 8 q-1 -5 -3 -8z" fill="#5f6f8c"/>
    <path d="M1 -26 q-1 -3 1 -5" stroke="#7f90ad" stroke-width="4" fill="none" stroke-linecap="round"/>
    <g class="nod">
      <circle cx="2.4" cy="-32" r="4.2" fill="#8a9bb7"/><path d="M-1.4 -34.4 q-2.6 -.6 -3 1.4 q1.6 .4 3 -.4z" fill="#8a9bb7"/>
      <path d="M5 -33.6 q7 -.6 9.6 2 q.8 1.2 -.4 2.2 l-1 -.8 q-4 1.6 -8.6 .6z" fill="#cdbd8f"/><path d="M5.2 -31.2 q5 .8 8.6 -.2" stroke="#a8986a" stroke-width=".6" fill="none"/>
      <circle cx="3.6" cy="-33" r="1.1" fill="#f4f0d8"/><circle cx="3.8" cy="-33" r=".55" fill="#1a1a24"/>
    </g>` },
  rana: { label: 'Rana', group: 'Altri', move: 'idle', draw: () => `
    <g class="hop">
      <path d="M-5 0 q-1 -3 2 -3 M5 0 q1 -3 -2 -3" stroke="#5aa84a" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      <ellipse cx="0" cy="-3" rx="5" ry="3" fill="#7fcf6f"/><ellipse cx="0" cy="-2.2" rx="3.2" ry="1.6" fill="#c9eeb0"/>
      <circle cx="-2.4" cy="-5.8" r="1.6" fill="#7fcf6f"/><circle cx="2.4" cy="-5.8" r="1.6" fill="#7fcf6f"/>
      <circle cx="-2.4" cy="-6" r=".8" fill="#111"/><circle cx="2.4" cy="-6" r=".8" fill="#111"/>
      <path d="M-1.6 -3.6 q1.6 1 3.2 0" stroke="#3e7a32" stroke-width=".5" fill="none"/>
    </g>` },
  scolopendra: { label: 'Scolopendra', group: 'Altri', move: 'walk', draw: () => `
    <g class="legs">${Array.from({ length: 11 }, (_, i) => { const x = -11 + i * 2.1; return `<path d="M${x} -1.6 l-1 1.6 M${x} -1.6 l1 1.6" stroke="#f2c14a" stroke-width=".5"/>`; }).join('')}</g>
    ${Array.from({ length: 11 }, (_, i) => `<ellipse cx="${-11 + i * 2.1}" cy="-2" rx="1.3" ry="1.1" fill="${i % 2 ? '#e0802f' : '#c2402a'}"/>`).join('')}
    <path d="M-12 -2 l-2.6 -1 M-12 -2 l-2.6 1" stroke="#f2c14a" stroke-width=".6"/>
    <ellipse cx="12.4" cy="-2.2" rx="1.6" ry="1.3" fill="#7a1a10"/>
    <path d="M13.6 -3 q2 -2 3.6 -1.4 M13.6 -1.6 q2 1 3.4 .6" stroke="#f2c14a" stroke-width=".5" fill="none"/>` },
  tartaruga: { label: 'Tartaruga', group: 'Altri', move: 'walk', draw: () => `
    <rect x="-4.6" y="-2" width="1.6" height="2" fill="#7fb06a"/><rect x="3" y="-2" width="1.6" height="2" fill="#7fb06a"/>
    <path d="M-6 -1.6 q0 -6 6 -6 q6 0 6 6z" fill="#6a8a3a"/><path d="M-3 -2 l1 -3 h4 l1 3 M0 -7.6 v2.6" stroke="#4e6a28" stroke-width=".6" fill="none"/>
    <circle cx="7.4" cy="-2.8" r="1.8" fill="#7fb06a"/><circle cx="8" cy="-3.2" r=".35" fill="#111"/>` },
  pappagallo: { label: 'Pappagallo', group: 'Altri', move: 'idle', draw: () => `
    <line x1="0" y1="0" x2="0" y2="-16" stroke="#c9c6ea" stroke-width="1"/><line x1="-5" y1="-16" x2="5" y2="-16" stroke="#c9a57a" stroke-width="1.2"/>
    <g class="nod"><path d="M-1 -16 q-3 4 -2 9 l1.4 -3 z" fill="#3e9a5a"/><ellipse cx="0" cy="-20" rx="3" ry="4.2" fill="#5ac27a"/>
    <circle cx=".6" cy="-24.2" r="2.4" fill="#5ac27a"/><path d="M2.6 -25 q2 .4 1.6 2.2 l-1.4 -.6z" fill="#f2d58a"/><circle cx="1.2" cy="-24.6" r=".5" fill="#111"/>
    <path d="M-1.6 -21 q-1 3 .4 5" stroke="#e05a4a" stroke-width="1.2" fill="none"/></g>` },
  pesce: { label: 'Pesce rosso', group: 'Altri', move: 'idle', draw: () => `
    <path d="M-7 -11 q-3 6 0 11 h14 q3 -5 0 -11z" fill="#8fd3e8" opacity=".35" stroke="#c9e9f4" stroke-width=".8"/>
    <rect x="-7" y="-1" width="14" height="1" fill="#c9a57a"/>
    <g class="swim"><path d="M-2 -5 q2 -2.4 5 0 q-3 2.4 -5 0z" fill="#f08a3a"/><path d="M-2 -5 l-2 -1.6 v3.2z" fill="#f08a3a"/></g>
    <circle class="bubble" cx="2" cy="-8" r=".6" fill="#fff" opacity=".7"/>` },
};

const petHouse = () => (Store.house.pets = Store.house.pets || []);

/* gli animali di una stanza, nelle stesse coordinate dell'arredamento (riquadro 110×90) */
function petsSVG(room, ext) {
  const h = Store.house; if (!h || !h.pets) return '';
  const list = h.pets.filter(p => p.roomId === room.id && PET_SPECIES[p.species]);
  if (!list.length) return '';
  const onBed = room.type === 'camera' || room.type === 'cameretta';
  const left = -ext + 14, right = 110 + ext - 14;
  let bedK = 0;
  return list.map((p, k) => {
    const sp = PET_SPECIES[p.species];
    let x, y = 90;
    if (p.plush && onBed) { x = room.type === 'camera' ? 36 + (bedK++) * 14 : 22 + (bedK++) * 10; y = room.type === 'camera' ? 64 : 60; }
    else x = left + (right - left) * (k + 1) / (list.length + 1) + ((hashNum(p.id) % 9) - 4);
    const flip = hashNum(p.id) % 2 ? -1 : 1;
    // i pupazzi sono più piccoli; gli animaletti minuscoli un po' più grandi per vederli
    const big = ['mucca_yak', 'beccoscarpa', 'labrador', 'pappagallo'].includes(p.species);
    const tiny = ['rana', 'scolopendra', 'criceto', 'tartaruga'].includes(p.species);
    const sc = p.plush ? (big ? .55 : .8) : tiny ? 1.35 : 1;
    const anim = p.plush ? 'plush' : sp.move === 'walk' ? 'pet-walk' : 'pet-idle';
    const dur = 7 + (hashNum(p.id) % 7);
    return `<g transform="translate(${x.toFixed(1)} ${y})"><g class="${anim}" style="animation-duration:${dur}s;animation-delay:-${hashNum(p.id) % 5}s"><g transform="scale(${flip * sc} ${sc})">${sp.draw()}</g></g></g>`;
  }).join('');
}

function petIcon(species, size = 44) {
  return `<svg viewBox="-20 -38 40 42" width="${size}" height="${size}" class="pet-ico">${PET_SPECIES[species].draw()}</svg>`;
}

const PetsUI = {
  open() {
    this.w = openSheet('<div id="pets-body"></div>', { title: '🐾 Animali di casa', full: true });
    this.draw();
  },
  draw() {
    const body = this.w && $('#pets-body', this.w); if (!body) return;
    const pets = petHouse();
    body.innerHTML = `
      <p class="muted small">Animali veri o pupazzi: scegli la stanza e compaiono nel disegno. I pupazzi stanno fermi (e in camera vanno sul letto).</p>
      ${pets.length ? pets.map(p => { const r = Store.room(p.roomId); return `<button class="pet-row" data-pet="${p.id}">${petIcon(p.species, 46)}
        <span class="grow"><b>${esc(p.name)}</b><small>${esc(PET_SPECIES[p.species]?.label || '')}${p.plush ? ' · pupazzo' : ''} · ${r ? ROOM_TYPES[r.type].icon + ' ' + esc(r.name) : 'nessuna stanza'}</small></span><span class="chev">›</span></button>`; }).join('')
        : '<div class="empty">Nessun animale per ora.</div>'}
      <h4 class="sec-title">Aggiungi</h4>
      ${['Cani', 'Gatti', 'Altri'].map(g => `<div class="cat-head">${g}</div><div class="pet-grid">${Object.entries(PET_SPECIES).filter(([, s]) => s.group === g).map(([k, s]) => `<button data-sp="${k}">${petIcon(k, 52)}<small>${esc(s.label)}</small></button>`).join('')}</div>`).join('')}`;
    $$('[data-pet]', body).forEach(b => b.onclick = () => this.edit(b.dataset.pet));
    $$('[data-sp]', body).forEach(b => b.onclick = () => this.edit(null, b.dataset.sp));
  },
  edit(id, species) {
    const rooms = Store.allRooms();
    if (!rooms.length) return toast('Prima aggiungi una stanza');
    const p = id ? petHouse().find(x => x.id === id) : { species, name: PET_SPECIES[species].label.split(' (')[0], roomId: (rooms.find(r => r.type === 'salotto') || rooms[0]).id, plush: false };
    const w = openSheet(`
      <div class="center">${petIcon(p.species, 96)}</div>
      <label class="lbl">Nome</label><input class="input" id="pe-n" value="${esc(p.name)}" maxlength="24">
      <label class="lbl">Stanza</label><div class="room-pick">${rooms.map(r => `<button data-r="${r.id}" class="${r.id === p.roomId ? 'on' : ''}">${ROOM_TYPES[r.type].icon} ${esc(r.name)}</button>`).join('')}</div>
      <label class="switch"><input type="checkbox" id="pe-pl" ${p.plush ? 'checked' : ''}><span></span> È un pupazzo (sta fermo)</label>
      <div class="row gap mt">${id ? '<button class="btn danger" id="pe-del">Rimuovi</button>' : ''}<button class="btn primary grow" id="pe-ok">${id ? 'Salva' : 'Aggiungi'}</button></div>`,
      { title: PET_SPECIES[p.species].label });
    let roomId = p.roomId;
    $$('.room-pick button', w).forEach(b => b.onclick = () => { roomId = b.dataset.r; $$('.room-pick button', w).forEach(x => x.classList.toggle('on', x === b)); });
    $('#pe-ok', w).onclick = () => {
      const data = { name: $('#pe-n', w).value.trim() || PET_SPECIES[p.species].label, roomId, plush: $('#pe-pl', w).checked };
      Store.update(h => { h.pets = h.pets || []; if (id) Object.assign(h.pets.find(x => x.id === id), data); else h.pets.push({ id: uid(), species: p.species, ...data }); });
      closeSheet(w); this.draw(); toast(id ? 'Salvato' : `${data.name} è in casa 🐾`);
    };
    if (id) $('#pe-del', w).onclick = async () => {
      if (await confirmBox(`Rimuovere ${esc(p.name)}?`, 'Rimuovi', true)) { Store.update(h => h.pets = h.pets.filter(x => x.id !== id)); closeSheet(w); this.draw(); }
    };
  },
};
