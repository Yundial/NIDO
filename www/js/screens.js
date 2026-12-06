/* Nido – schermate: Spesa, Mansioni, Calendario, Regole e Teoria */
'use strict';

const meNick = () => Local.data.me?.nick || '';
/* gli oggetti "mancanti" della teca dei giochi non finiscono nella lista della spesa */
const inList = (i, status) => i.status === status && !(status === 'missing' && Store.room(i.roomId)?.type === 'teca');

/* =================== SPESA =================== */
const ShopScreen = {
  mode: 'missing', reorder: false,
  roomsOrdered(status) {
    const h = Store.house;
    const rooms = Store.allRooms().filter(r => h.items.some(i => i.roomId === r.id && inList(i, status)));
    const order = h.shopOrder || [];
    return rooms.sort((a, b) => {
      const ia = order.indexOf(a.id), ib = order.indexOf(b.id);
      if (ia >= 0 && ib >= 0) return ia - ib;
      if (ia >= 0) return -1; if (ib >= 0) return 1;
      return a.name.localeCompare(b.name, 'it');
    });
  },
  listText() {
    const h = Store.house;
    let t = `🛒 Lista della spesa – ${h.name}\n`;
    this.roomsOrdered('missing').forEach(r => {
      t += `\n${ROOM_TYPES[r.type].icon} ${r.name.toUpperCase()}\n`;
      const items = h.items.filter(i => i.roomId === r.id && inList(i, 'missing'));
      const cats = {}; items.forEach(i => (cats[i.cat] = cats[i.cat] || []).push(i));
      Object.entries(cats).forEach(([c, l]) => {
        if (Object.keys(cats).length > 1 || (c && c !== 'Varie')) t += `  ${c}:\n`;
        l.forEach(i => t += `   • ${i.name}${i.note ? ` (${i.note})` : ''}\n`);
      });
    });
    return t.trim();
  },
  render() {
    const h = Store.house; if (!h) return;
    const el = $('#screen-spesa .screen-body');
    const status = this.mode;
    const rooms = this.roomsOrdered(status);
    const count = h.items.filter(i => inList(i, status)).length;
    el.innerHTML = `
      <div class="seg">
        <button data-m="missing" class="${status === 'missing' ? 'on' : ''}">🛒 Spesa <span>${h.items.filter(i => inList(i, 'missing')).length}</span></button>
        <button data-m="wish" class="${status === 'wish' ? 'on' : ''}">⭐ Desideri <span>${h.items.filter(i => i.status === 'wish').length}</span></button>
      </div>
      <div class="chip-row">
        <button class="chip" id="sp-add">＋ Aggiungi</button>
        ${status === 'missing' ? `<button class="chip" id="sp-copy">📋 Copia</button><button class="chip" id="sp-share">📤 Invia</button><button class="chip" id="sp-notify">🔔 Avvisa</button>` : ''}
        ${rooms.length > 1 ? `<button class="chip ${this.reorder ? 'on' : ''}" id="sp-order">↕ Ordina</button>` : ''}
      </div>
      ${!count ? `<div class="empty big">${status === 'missing' ? '🧺<br>La lista della spesa è vuota.<br><small>Segna “Manca” sugli oggetti delle stanze o aggiungi qui.</small>' : '⭐<br>Nessun desiderio.<br><small>Segna ★ sugli oggetti che vorresti comprare.</small>'}</div>` : ''}
      ${rooms.map((r, ri) => {
        const items = h.items.filter(i => i.roomId === r.id && inList(i, status));
        const cats = {}; items.forEach(i => (cats[i.cat || 'Varie'] = cats[i.cat || 'Varie'] || []).push(i));
        const multi = Object.keys(cats).length > 1;
        return `<div class="shop-room" data-room="${r.id}">
          <div class="shop-room-head"><span class="grow">${ROOM_TYPES[r.type].icon} ${esc(r.name)}</span>
            ${this.reorder ? `<button class="icon-btn sm" data-up="${ri}" ${ri === 0 ? 'disabled' : ''}>▲</button><button class="icon-btn sm" data-dn="${ri}" ${ri === rooms.length - 1 ? 'disabled' : ''}>▼</button>` : `<span class="muted small">${items.length}</span>`}</div>
          ${Object.entries(cats).map(([c, l]) => `
            ${multi || c !== 'Varie' ? `<div class="shop-cat"><span class="tick">☑</span> ${esc(c)}</div>` : ''}
            ${l.map(i => `<div class="shop-item ${i.cart ? 'in-cart' : ''}" data-item="${i.id}">
              <button class="cb">${i.cart ? '✓' : ''}</button><span class="item-ico sm">${esc(i.icon)}</span>
              <span class="grow">${esc(i.name)}${i.note ? `<small>${esc(i.note)}</small>` : ''}</span>
              ${status === 'wish' ? `<button class="mini-btn" data-bought="${i.id}">Comprato</button>` : ''}
            </div>`).join('')}`).join('')}
        </div>`;
      }).join('')}
      <div style="height:90px"></div>`;
    $('#shop-done').hidden = !(status === 'missing' && count > 0);
    $$('.seg button', el).forEach(b => b.onclick = () => { this.mode = b.dataset.m; this.reorder = false; this.render(); });
    $('#sp-add', el).onclick = () => this.quickAdd();
    if (status === 'missing') {
      $('#sp-copy', el).onclick = async () => toast(await copyText(this.listText()) ? 'Lista copiata' : 'Impossibile copiare');
      $('#sp-share', el).onclick = () => shareText('Lista della spesa', this.listText());
      $('#sp-notify', el).onclick = () => this.notify();
    }
    const ob = $('#sp-order', el); if (ob) ob.onclick = () => { this.reorder = !this.reorder; this.render(); };
    const move = (i, d) => {
      const ids = rooms.map(r => r.id);[ids[i], ids[i + d]] = [ids[i + d], ids[i]];
      Store.update(h => { h.shopOrder = [...ids, ...(h.shopOrder || []).filter(x => !ids.includes(x))]; });
    };
    $$('[data-up]', el).forEach(b => b.onclick = () => move(+b.dataset.up, -1));
    $$('[data-dn]', el).forEach(b => b.onclick = () => move(+b.dataset.dn, 1));
    $$('.shop-room-head', el).forEach(hd => onLongPress(hd, () => { this.reorder = true; this.render(); }));
    $$('.shop-item', el).forEach(row => {
      row.querySelector('.cb').onclick = () => { Sound.tap(); Store.update(h => { const i = h.items.find(x => x.id === row.dataset.item); i.cart = !i.cart; }); };
      row.querySelector('.grow').onclick = () => Catalog.editItem(row.dataset.item);
    });
    $$('[data-bought]', el).forEach(b => b.onclick = () => { Store.update(h => { const i = h.items.find(x => x.id === b.dataset.bought); i.status = 'have'; }); toast('Spostato tra le cose che hai'); });
  },
  quickAdd() {
    const rooms = Store.allRooms();
    if (!rooms.length) return toast('Prima aggiungi una stanza alla casa');
    const w = openSheet(`
      <label class="lbl">Cosa</label><input class="input" id="qa-n" placeholder="es. Latte, Viakal, lampadine…">
      <label class="lbl">Stanza</label><div class="room-pick">${rooms.map((r, i) => `<button data-r="${r.id}" class="${i === 0 ? 'on' : ''}">${ROOM_TYPES[r.type].icon} ${esc(r.name)}</button>`).join('')}</div>
      <label class="lbl">Categoria</label><input class="input" id="qa-c" placeholder="facoltativa: scegli sotto o scrivila" autocomplete="off"><div class="chip-row cat-chips" id="qa-cats"></div>
      <button class="btn primary full mt" id="qa-ok">Aggiungi a ${this.mode === 'missing' ? 'spesa' : 'desideri'}</button>`, { title: 'Aggiungi' });
    let roomId = rooms[0].id;
    const fillCats = () => {
      const r = Store.room(roomId);
      $('#qa-cats', w).innerHTML = [...new Set([...Object.keys(CATALOG[r.type] || {}), ...Store.house.items.filter(i => i.roomId === roomId).map(i => i.cat)])].filter(Boolean).map(c => `<button class="chip" data-c="${esc(c)}">${esc(c)}</button>`).join('');
      $$('#qa-cats .chip', w).forEach(b => b.onclick = () => { $('#qa-c', w).value = b.dataset.c; $$('#qa-cats .chip', w).forEach(x => x.classList.toggle('on', x === b)); });
    };
    fillCats();
    $$('.room-pick button', w).forEach(b => b.onclick = () => { roomId = b.dataset.r; $$('.room-pick button', w).forEach(x => x.classList.toggle('on', x === b)); fillCats(); });
    setTimeout(() => $('#qa-n', w).focus(), 250);
    const ok = () => {
      const name = $('#qa-n', w).value.trim(); if (!name) return;
      const r = Store.room(roomId);
      // cerca nel catalogo un'icona adatta
      let icon = '📦', cat = $('#qa-c', w).value.trim();
      Object.entries(CATALOG[r.type] || {}).forEach(([c, l]) => l.forEach(([ic, n]) => { if (n.toLowerCase() === name.toLowerCase()) { icon = ic; if (!cat) cat = c; } }));
      const existing = Store.house.items.find(i => i.roomId === roomId && i.name.toLowerCase() === name.toLowerCase());
      Store.update(h => {
        if (existing) { const e = h.items.find(i => i.id === existing.id); e.status = this.mode; e.cart = false; }
        else h.items.push({ id: uid(), roomId, name, icon, cat: cat || 'Varie', status: this.mode, addedBy: meNick() });
      });
      $('#qa-n', w).value = ''; $('#qa-n', w).focus(); toast(`${name} aggiunto`);
    };
    $('#qa-ok', w).onclick = ok;
    $('#qa-n', w).onkeydown = e => { if (e.key === 'Enter') ok(); };
  },
  notify() {
    const others = Store.activeMembers().filter(m => m.nick !== meNick());
    const n = Store.house.items.filter(i => inList(i, 'missing')).length;
    const w = openSheet(`
      <p class="muted">Manda un promemoria a chi va a fare la spesa. Lo vedrà appena apre l'app.</p>
      ${others.length ? `<div class="member-pick">${others.map(m => `<button data-n="${esc(m.nick)}">${avatarHTML(m.avatar, 30)} @${esc(m.nick)}</button>`).join('')}</div>` : '<p class="empty">Sei l\'unico in casa per ora. Puoi comunque inviare la lista.</p>'}
      <input class="input mt" id="nt-msg" value="Ti ricordo la lista della spesa (${n} ${n === 1 ? 'cosa' : 'cose'}) 🛒">
      <div class="row gap mt"><button class="btn ghost grow" id="nt-wa">📤 Invia anche fuori</button><button class="btn primary grow" id="nt-ok" ${others.length ? '' : 'disabled'}>🔔 Avvisa</button></div>`, { title: 'Avvisa per la spesa' });
    const sel = new Set();
    $$('.member-pick button', w).forEach(b => b.onclick = () => { b.classList.toggle('on'); b.classList.contains('on') ? sel.add(b.dataset.n) : sel.delete(b.dataset.n); });
    $('#nt-wa', w).onclick = () => shareText('Lista della spesa', $('#nt-msg', w).value + '\n\n' + this.listText());
    $('#nt-ok', w).onclick = () => {
      if (!sel.size) return toast('Scegli almeno una persona');
      Store.update(h => sel.forEach(to => h.alerts.push({ id: uid(), to, from: meNick(), type: 'spesa', text: $('#nt-msg', w).value, at: Date.now() })));
      closeSheet(w); toast('Avviso inviato');
    };
  },
  /* “Ho fatto la spesa” */
  done() {
    const h = Store.house;
    const items = h.items.filter(i => inList(i, 'missing'));
    const rooms = this.roomsOrdered('missing');
    const w = openSheet(`
      <p class="confirm-text">Sei sicuro di aver preso tutto? Scorri la lista fino in fondo.</p>
      <div class="done-list" id="dl">${rooms.map(r => `<div class="shop-room-head">${ROOM_TYPES[r.type].icon} ${esc(r.name)}</div>
        ${items.filter(i => i.roomId === r.id).map(i => `<div class="shop-item" data-item="${i.id}"><button class="cb"></button><span class="item-ico sm">${esc(i.icon)}</span><span class="grow">${esc(i.name)}</span></div>`).join('')}`).join('')}
        <div class="end-mark">— fine lista —</div></div>
      <p class="muted small" id="dl-hint">Seleziona le cose che <b>non</b> hai preso, poi premi OK.</p>
      <div class="row gap mt" id="dl-a"><button class="btn ghost grow" id="dl-no">No, non ho preso qualcosa</button><button class="btn primary grow" id="dl-yes" disabled>Sì, ho preso tutto</button></div>
      <div class="row gap mt" id="dl-b" hidden><button class="btn ghost grow" id="dl-back">Indietro</button><button class="btn primary grow" id="dl-ok">OK</button></div>`, { title: '✅ Ho fatto la spesa', full: true });
    w.classList.add('done-mode');
    const dl = $('#dl', w), yes = $('#dl-yes', w);
    $('#dl-hint', w).hidden = true;
    const check = () => { if (dl.scrollTop + dl.clientHeight >= dl.scrollHeight - 12) yes.disabled = false; };
    dl.addEventListener('scroll', check); setTimeout(check, 300);
    let selecting = false; const notTaken = new Set();
    $$('.shop-item', dl).forEach(row => row.onclick = () => {
      if (!selecting) return;
      const id = row.dataset.item;
      notTaken.has(id) ? notTaken.delete(id) : notTaken.add(id);
      row.classList.toggle('not-taken', notTaken.has(id)); row.querySelector('.cb').textContent = notTaken.has(id) ? '✕' : '';
    });
    const finish = () => {
      const by = meNick();
      Store.update(h => h.items.forEach(i => { if (inList(i, 'missing') && !notTaken.has(i.id)) { i.status = 'have'; i.cart = false; } }));
      closeSheet(w); Sound.success();
      toast(notTaken.size ? `Spesa fatta! Restano ${notTaken.size} cose in lista` : 'Spesa fatta! Lista pulita ✨', 2800);
    };
    yes.onclick = finish;
    $('#dl-no', w).onclick = () => { selecting = true; $('#dl-a', w).hidden = true; $('#dl-b', w).hidden = false; $('#dl-hint', w).hidden = false; dl.classList.add('selecting'); };
    $('#dl-back', w).onclick = () => { selecting = false; notTaken.clear(); $$('.shop-item', dl).forEach(r => { r.classList.remove('not-taken'); r.querySelector('.cb').textContent = ''; }); $('#dl-a', w).hidden = false; $('#dl-b', w).hidden = true; $('#dl-hint', w).hidden = true; dl.classList.remove('selecting'); };
    $('#dl-ok', w).onclick = () => { if (!notTaken.size) return toast('Seleziona cosa non hai preso, oppure torna indietro'); finish(); };
  },
};

/* =================== MANSIONI =================== */
const ChoresScreen = {
  filter: 'all',
  render() {
    const h = Store.house; if (!h) return;
    const el = $('#screen-mansioni .screen-body');
    const today = todayStr();
    const list = h.chores.map(c => ({ c, st: Chores.status(c, today) }));
    const shown = list.filter(({ st }) => this.filter === 'all' || (this.filter === 'todo' ? st.state === 'todo' || st.state === 'skipped' : st.state === 'done'))
      .sort((a, b) => (a.st.state === 'done') - (b.st.state === 'done') || b.c.importance - a.c.importance || a.c.name.localeCompare(b.c.name));
    const away = isAbsent(meNick());
    el.innerHTML = `
      <button class="alert-time" id="ch-time">⏰ Avviso per le <b>molto importanti</b> alle <b>${esc(h.alertTime)}</b> per tutti</button>
      ${away ? '<div class="note">🧳 Oggi risulti fuori casa nel calendario: niente avvisi per te.</div>' : ''}
      <div class="seg mini">${[['all', 'Tutte'], ['todo', 'Da fare'], ['done', 'Fatte']].map(([k, l]) => `<button data-f="${k}" class="${this.filter === k ? 'on' : ''}">${l}</button>`).join('')}</div>
      ${!h.chores.length ? '<div class="empty big">🧹<br>Nessuna faccenda.<br><small>Aggiungi le mansioni di casa con la loro cadenza: giornaliera, settimanale, mensile…</small></div>' : ''}
      ${shown.map(({ c, st }) => {
        const room = c.roomId ? Store.room(c.roomId) : null;
        const miss = Chores.missedText(c, st);
        const line = st.state === 'done' ? `Fatta ${st.doneDate === today ? 'oggi' : fmtDate(st.doneDate)}${st.doneBy ? ' da @' + esc(st.doneBy) : ''} · prossima ${fmtDate(st.next)}`
          : st.state === 'future' ? `Inizia ${fmtDate(st.next)}`
          : st.state === 'skipped' ? 'Segnata come non fatta'
          : c.cadence === 'giornaliera' ? 'Da fare oggi' : `Da fare entro ${fmtDate(st.period.end)}`;
        return `<div class="chore ${st.state}" data-id="${c.id}" style="--c:${c.color}">
          <div class="chore-main"><div class="chore-name">${esc(c.name)}</div>
            <div class="chore-meta"><span class="imp i${c.importance}">${IMPORTANCE[c.importance].short}</span> ${CADENCES[c.cadence].label}${room ? ' · ' + ROOM_TYPES[room.type].icon + ' ' + esc(room.name) : ''}</div>
            <div class="chore-line">${line}</div>${miss ? `<div class="chore-miss">⚠️ ${miss}</div>` : ''}</div>
          <button class="chore-check" ${st.state === 'future' ? 'disabled' : ''}>${st.state === 'done' ? '✓' : ''}</button></div>`;
      }).join('')}
      <div style="height:90px"></div>`;
    $('#ch-time', el).onclick = async () => {
      const v = await promptBox('Orario avviso universale (HH:MM)', h.alertTime, '20:00');
      if (v && /^\d{1,2}:\d{2}$/.test(v)) { Store.update(h => h.alertTime = v.padStart(5, '0')); Notify.reschedule(); }
    };
    $$('.seg button', el).forEach(b => b.onclick = () => { this.filter = b.dataset.f; this.render(); });
    $$('.chore', el).forEach(card => {
      const id = card.dataset.id;
      card.querySelector('.chore-main').onclick = () => this.edit(id);
      card.querySelector('.chore-check').onclick = () => {
        const c = Store.house.chores.find(x => x.id === id), st = Chores.status(c);
        Store.update(h => {
          const cc = h.chores.find(x => x.id === id);
          if (st.state === 'done') Chores.mark(cc, st.doneDate, null);
          else { Object.keys(cc.log || {}).forEach(d => { if (d >= st.period.start && d <= st.period.end && cc.log[d].s === 'skip') delete cc.log[d]; }); Chores.mark(cc, todayStr(), 'done', meNick()); }
        });
        if (st.state !== 'done') Sound.success(); else Sound.tap();
      };
    });
  },
  edit(id) {
    const h = Store.house;
    const c = id ? h.chores.find(x => x.id === id) : { name: '', cadence: 'settimanale', color: CHORE_COLORS[h.chores.length % CHORE_COLORS.length], importance: 2, roomId: '', anchor: todayStr() };
    const w = openSheet(`
      <label class="lbl">Faccenda</label><input class="input" id="ce-n" value="${esc(c.name)}" placeholder="es. Passare l'aspirapolvere">
      <label class="lbl">Cadenza</label><div class="cad-grid">${Object.entries(CADENCES).map(([k, v]) => `<button data-c="${k}" class="${c.cadence === k ? 'on' : ''}">${v.label}</button>`).join('')}</div>
      <label class="lbl">A partire da (fissa il giorno della settimana/mese)</label><input class="input" type="date" id="ce-a" value="${c.anchor}">
      <label class="lbl">Importanza</label><div class="seg mini" id="ce-i">${[3, 2, 1].map(k => `<button data-i="${k}" class="${c.importance === k ? 'on' : ''}">${IMPORTANCE[k].label}</button>`).join('')}</div>
      <p class="muted small">Le “molto importanti” mandano l'avviso a tutti all'orario universale (${esc(h.alertTime)}).</p>
      <label class="lbl">Colore</label><div class="color-row" id="ce-col">${CHORE_COLORS.map(col => `<button style="background:${col}" data-col="${col}" class="${c.color === col ? 'on' : ''}"></button>`).join('')}</div>
      <label class="lbl">Stanza (facoltativa)</label><select class="input" id="ce-r"><option value="">— nessuna —</option>${Store.allRooms().map(r => `<option value="${r.id}" ${r.id === c.roomId ? 'selected' : ''}>${ROOM_TYPES[r.type].icon} ${esc(r.name)}</option>`).join('')}</select>
      <div class="row gap mt">${id ? '<button class="btn danger" id="ce-del">Elimina</button>' : ''}<button class="btn primary grow" id="ce-ok">Salva</button></div>`, { title: id ? 'Modifica mansione' : 'Nuova mansione' });
    let cad = c.cadence, imp = c.importance, col = c.color;
    $$('.cad-grid button', w).forEach(b => b.onclick = () => { cad = b.dataset.c; $$('.cad-grid button', w).forEach(x => x.classList.toggle('on', x === b)); });
    $$('#ce-i button', w).forEach(b => b.onclick = () => { imp = +b.dataset.i; $$('#ce-i button', w).forEach(x => x.classList.toggle('on', x === b)); });
    $$('#ce-col button', w).forEach(b => b.onclick = () => { col = b.dataset.col; $$('#ce-col button', w).forEach(x => x.classList.toggle('on', x === b)); });
    $('#ce-ok', w).onclick = () => {
      const name = $('#ce-n', w).value.trim(); if (!name) return toast('Scrivi la faccenda');
      const data = { name, cadence: cad, importance: imp, color: col, roomId: $('#ce-r', w).value, anchor: $('#ce-a', w).value || todayStr() };
      Store.update(h => {
        if (id) Object.assign(h.chores.find(x => x.id === id), data);
        else h.chores.push({ id: uid(), createdAt: Date.now(), createdBy: meNick(), log: {}, ...data });
      });
      Notify.reschedule(); closeSheet(w);
    };
    if (id) $('#ce-del', w).onclick = async () => { if (await confirmBox('Eliminare questa mansione?', 'Elimina', true)) { Store.update(h => h.chores = h.chores.filter(x => x.id !== id)); Notify.reschedule(); closeSheet(w); } };
  },
};

/* =================== CALENDARIO =================== */
const CalScreen = {
  y: new Date().getFullYear(), m: new Date().getMonth(),
  dayInfo(dateStr) {
    const h = Store.house;
    const hol = holidays(+dateStr.slice(0, 4))[dateStr];
    const evs = h.events.filter(e => eventCovers(e, dateStr));
    const dots = h.chores.filter(c => c.cadence !== 'giornaliera' && Chores.occurrencesBetween(c, dateStr, dateStr).length);
    return { hol, evs, dots };
  },
  render() {
    const h = Store.house; if (!h) return;
    const el = $('#screen-calendario .screen-body');
    const first = new Date(this.y, this.m, 1);
    const startOff = (first.getDay() + 6) % 7;
    const start = addDays(first, -startOff);
    const today = todayStr();
    const cells = [];
    for (let i = 0; i < 42; i++) {
      const d = addDays(start, i);
      if (i >= 35 && d.getMonth() !== this.m) break;
      cells.push(d);
    }
    const chip = (txt, cls, color) => `<span class="cal-chip ${cls}" ${color ? `style="background:${color}"` : ''}>${txt}</span>`;
    const skipped = h.chores.map(c => ({ c, st: Chores.status(c, today) })).filter(x => x.st.missed > 0)
      .sort((a, b) => b.st.missed - a.st.missed);
    const upcoming = h.events.filter(e => (e.end || e.start) >= today && !e.yearly).sort((a, b) => a.start.localeCompare(b.start)).slice(0, 6);
    el.innerHTML = `
      <div class="cal-card">
        <div class="cal-head"><h2>${IT_MONTHS[this.m]} <small>${this.y !== new Date().getFullYear() ? this.y : ''}</small></h2>
          <button class="icon-btn" id="cal-prev">‹</button><button class="icon-btn" id="cal-next">›</button><button class="cal-plus" id="cal-add">＋</button></div>
        <div class="cal-grid">
          ${IT_DAYS_SHORT.map(d => `<div class="cal-dow">${d}</div>`).join('')}
          ${cells.map(d => {
            const ds = ymd(d), info = this.dayInfo(ds);
            const chips = [];
            info.evs.slice(0, 1).forEach(e => chips.push(chip((e.yearly && /compl/i.test(e.title) ? '🎂 ' : '') + esc(e.absence && e.members?.length ? '@' + e.members.join(' @') : e.title), 'ev', e.color)));
            if (info.hol && chips.length < 1) chips.push(chip(esc(info.hol), 'hol'));
            const more = info.evs.length + (info.hol ? 1 : 0) - chips.length;
            return `<button class="cal-day ${d.getMonth() !== this.m ? 'other' : ''} ${ds === today ? 'today' : ''}" data-d="${ds}">
              <span class="num">${d.getDate()}</span>${chips.join('')}
              <span class="dots">${info.dots.slice(0, 4).map(c => `<i style="background:${c.color}"></i>`).join('')}${more > 0 ? `<em>+${more}</em>` : ''}</span></button>`;
          }).join('')}
        </div>
      </div>
      <h4 class="sec-title">⚠️ Mansioni saltate</h4>
      ${skipped.length ? skipped.map(({ c, st }) => `<div class="skip-row" style="--c:${c.color}"><i></i><span class="grow">${esc(c.name)}</span><b>${Chores.missedText(c, st)}</b></div>`).join('') : '<div class="empty">Tutto in regola, nessuna mansione saltata 🎉</div>'}
      <h4 class="sec-title">📌 Prossimi impegni</h4>
      ${upcoming.length ? upcoming.map(e => `<div class="ev-row" data-ev="${e.id}"><span class="ev-dot" style="background:${e.color}"></span><span class="grow"><b>${esc(e.title)}</b><small>${fmtDate(e.start)}${e.end && e.end !== e.start ? ' → ' + fmtDate(e.end) : ''}${e.members?.length ? ' · @' + e.members.map(esc).join(' @') : ''}${e.absence ? ' · niente avvisi' : ''}</small></span></div>`).join('') : '<div class="empty">Nessun impegno in arrivo.</div>'}
      <div style="height:40px"></div>`;
    $('#cal-prev', el).onclick = () => { this.m--; if (this.m < 0) { this.m = 11; this.y--; } this.render(); };
    $('#cal-next', el).onclick = () => { this.m++; if (this.m > 11) { this.m = 0; this.y++; } this.render(); };
    $('#cal-add', el).onclick = () => this.editEvent(null, today);
    $$('.cal-day', el).forEach(b => b.onclick = () => this.day(b.dataset.d));
    $$('.ev-row', el).forEach(r => r.onclick = () => this.editEvent(r.dataset.ev));
    // swipe sul calendario non deve cambiare schermata: frecce per il mese
  },
  day(ds) {
    const h = Store.house, info = this.dayInfo(ds);
    const d = parseYmd(ds);
    const chores = h.chores.map(c => ({ c, occ: c.cadence === 'giornaliera' ? ds >= c.anchor : Chores.occurrencesBetween(c, ds, ds).length > 0 })).filter(x => x.occ);
    const w = openSheet(`
      ${info.hol ? `<div class="hol-banner">🎉 ${esc(info.hol)}</div>` : ''}
      <h4 class="sec-title">Impegni</h4>
      ${info.evs.length ? info.evs.map(e => `<div class="ev-row" data-ev="${e.id}"><span class="ev-dot" style="background:${e.color}"></span><span class="grow"><b>${esc(e.title)}</b><small>${e.members?.length ? '@' + e.members.map(esc).join(' @') : 'tutti'}${e.absence ? ' · fuori/impegnato, niente avvisi' : ''}${e.yearly ? ' · ogni anno' : ''}</small></span></div>`).join('') : '<div class="empty">Nessun impegno.</div>'}
      <h4 class="sec-title">Mansioni del giorno</h4>
      ${chores.length ? chores.map(({ c }) => { const log = c.log?.[ds]; return `<div class="skip-row" style="--c:${c.color}"><i></i><span class="grow">${esc(c.name)} <small class="muted">${CADENCES[c.cadence].label.toLowerCase()}</small></span><b>${log ? (log.s === 'done' ? '✓ @' + esc(log.by) : '✕ non fatta') : ''}</b></div>`; }).join('') : '<div class="empty">Nessuna.</div>'}
      <button class="btn primary full mt" id="dy-add">＋ Aggiungi impegno</button>`, { title: `${IT_WEEKDAYS[d.getDay()]} ${d.getDate()} ${IT_MONTHS[d.getMonth()]}` });
    $$('.ev-row', w).forEach(r => r.onclick = () => { closeSheet(w); this.editEvent(r.dataset.ev); });
    $('#dy-add', w).onclick = () => { closeSheet(w); this.editEvent(null, ds); };
  },
  editEvent(id, ds) {
    const h = Store.house;
    const e = id ? h.events.find(x => x.id === id) : { title: '', start: ds, end: ds, members: [], absence: true, yearly: false, color: '#e8b64a' };
    const w = openSheet(`
      <label class="lbl">Cosa</label><input class="input" id="ev-t" value="${esc(e.title)}" placeholder="es. @${esc(meNick())} fuori per lavoro, esame, compleanno…">
      <p class="muted small">Scrivi @soprannome per indicare chi è coinvolto.</p>
      <div class="row gap"><div class="grow"><label class="lbl">Dal</label><input class="input" type="date" id="ev-s" value="${e.start}"></div>
      <div class="grow"><label class="lbl">Al</label><input class="input" type="date" id="ev-e" value="${e.end || e.start}"></div></div>
      <label class="lbl">Chi</label><div class="member-pick">${Store.activeMembers().map(m => `<button data-n="${esc(m.nick)}" class="${(e.members || []).includes(m.nick) ? 'on' : ''}">${avatarHTML(m.avatar, 26)} @${esc(m.nick)}</button>`).join('')}</div>
      <label class="switch"><input type="checkbox" id="ev-abs" ${e.absence ? 'checked' : ''}><span></span> Fuori casa / impegnato: niente avvisi mansioni</label>
      <label class="switch"><input type="checkbox" id="ev-y" ${e.yearly ? 'checked' : ''}><span></span> Ripeti ogni anno (compleanni…)</label>
      <label class="lbl">Colore</label><div class="color-row" id="ev-col">${['#e8b64a', '#4a9a90', '#b8a6ff', '#e6a3c4', '#8fd3e8', '#f0a37a'].map(c => `<button style="background:${c}" data-col="${c}" class="${e.color === c ? 'on' : ''}"></button>`).join('')}</div>
      <div class="row gap mt">${id ? '<button class="btn danger" id="ev-del">Elimina</button>' : ''}<button class="btn primary grow" id="ev-ok">Salva</button></div>`, { title: id ? 'Impegno' : 'Nuovo impegno' });
    let col = e.color; const sel = new Set(e.members || []);
    $$('.member-pick button', w).forEach(b => b.onclick = () => { b.classList.toggle('on'); b.classList.contains('on') ? sel.add(b.dataset.n) : sel.delete(b.dataset.n); });
    $$('#ev-col button', w).forEach(b => b.onclick = () => { col = b.dataset.col; $$('#ev-col button', w).forEach(x => x.classList.toggle('on', x === b)); });
    $('#ev-ok', w).onclick = () => {
      const title = $('#ev-t', w).value.trim(); if (!title) return toast('Scrivi cosa');
      (title.match(/@([\wÀ-ÿ.\-]+)/g) || []).forEach(t => { const m = Store.memberByNick(t.slice(1)); if (m) sel.add(m.nick); });
      let s = $('#ev-s', w).value, en = $('#ev-e', w).value || s; if (en < s) [s, en] = [en, s];
      const data = { title, start: s, end: en, members: [...sel], absence: $('#ev-abs', w).checked && sel.size > 0, yearly: $('#ev-y', w).checked, color: col };
      Store.update(h => { if (id) Object.assign(h.events.find(x => x.id === id), data); else h.events.push({ id: uid(), by: meNick(), ...data }); });
      Notify.reschedule(); closeSheet(w);
    };
    if (id) $('#ev-del', w).onclick = async () => { if (await confirmBox('Eliminare l\'impegno?', 'Elimina', true)) { Store.update(h => h.events = h.events.filter(x => x.id !== id)); closeSheet(w); } };
  },
};

/* =================== REGOLE E TEORIA =================== */
const Rules = {
  voters(ch) { return Store.activeMembers().filter(m => m.nick !== ch.author).map(m => m.nick); },
  pendingForMe() {
    const h = Store.house; if (!h) return 0;
    return h.ruleChanges.filter(c => c.status === 'pending' && c.author !== meNick() && !c.votes?.[meNick()]).length;
  },
  /* applica o scarta le modifiche secondo la maggioranza */
  resolve(h) {
    h.ruleChanges.forEach(ch => {
      if (ch.status !== 'pending') return;
      const voters = Store.activeMembers().filter(m => m.nick !== ch.author).map(m => m.nick);
      const ok = voters.filter(v => ch.votes?.[v] === 'ok').length, no = voters.filter(v => ch.votes?.[v] === 'no').length;
      if (ok > voters.length / 2 || voters.length === 0) {
        ch.status = 'approved'; ch.closedAt = Date.now();
        if (ch.type === 'add') h.rules.push({ id: ch.ruleId, text: ch.text });
        if (ch.type === 'edit') { const r = h.rules.find(x => x.id === ch.ruleId); if (r) r.text = ch.text; }
        if (ch.type === 'del') h.rules = h.rules.filter(x => x.id !== ch.ruleId);
      } else if (ok + (voters.length - ok - no) <= voters.length / 2) {   // la maggioranza non è più raggiungibile
        ch.status = 'rejected'; ch.closedAt = Date.now();
      }
    });
    const closed = h.ruleChanges.filter(c => c.status !== 'pending').sort((a, b) => b.closedAt - a.closedAt);
    h.ruleChanges = [...h.ruleChanges.filter(c => c.status === 'pending'), ...closed.slice(0, 15)];
  },
  propose(type, ruleId, text, oldText) {
    Store.update(h => {
      h.ruleChanges.push({ id: uid(), type, ruleId: ruleId || uid(), text, oldText, author: meNick(), at: Date.now(), votes: {}, status: 'pending' });
      this.resolve(h);
    });
    toast(Store.activeMembers().length > 1 ? 'Modifica proposta: serve l\'ok della maggioranza' : 'Regola aggiornata');
  },
};

const RulesScreen = {
  tab: 'regole', open: {},
  render() {
    const h = Store.house; if (!h) return;
    const el = $('#screen-regole .screen-body');
    el.innerHTML = `<div class="seg"><button data-t="regole" class="${this.tab === 'regole' ? 'on' : ''}">📜 Regole ${Rules.pendingForMe() ? '<span class="bang">!</span>' : ''}</button><button data-t="teoria" class="${this.tab === 'teoria' ? 'on' : ''}">💡 Teoria</button></div>
      <div id="rt-body"></div>`;
    $$('.seg button', el).forEach(b => b.onclick = () => { this.tab = b.dataset.t; this.render(); });
    this.tab === 'regole' ? this.rules($('#rt-body', el)) : this.theory($('#rt-body', el));
  },
  rules(el) {
    const h = Store.house, me = meNick();
    const pending = h.ruleChanges.filter(c => c.status === 'pending');
    const pend = id => pending.find(c => c.ruleId === id);
    const history = h.ruleChanges.filter(c => c.status !== 'pending').slice(0, 5);
    const voteBox = ch => {
      const voters = Rules.voters(ch);
      const ok = voters.filter(v => ch.votes?.[v] === 'ok').length;
      const mine = ch.votes?.[me];
      return `<div class="vote">
        <span class="muted small">${ch.type === 'add' ? 'Nuova regola' : ch.type === 'edit' ? 'Modifica' : 'Eliminazione'} proposta da <b>@${esc(ch.author)}</b> · ${ok}/${voters.length} ok (serve la maggioranza)</span>
        ${ch.author === me ? `<button class="mini-btn" data-withdraw="${ch.id}">Ritira</button>`
          : mine ? `<span class="small">Hai votato ${mine === 'ok' ? '👍' : '👎'}</span>`
          : `<span class="row gap"><button class="mini-btn ok" data-vote="${ch.id}" data-v="ok">👍 Ok</button><button class="mini-btn no" data-vote="${ch.id}" data-v="no">👎 No</button></span>`}</div>`;
    };
    el.innerHTML = `
      ${Rules.pendingForMe() ? `<div class="note red">❗ Ci sono modifiche alle regole da approvare. Leggile e dai il tuo ok o no.</div>` : ''}
      <ol class="rules">
        ${h.rules.map(r => { const ch = pend(r.id); return `<li class="${ch ? 'changed' : ''}" data-rule="${r.id}">
          ${ch && ch.type === 'edit' ? `<s>${esc(r.text)}</s><div class="red-text">${esc(ch.text)}</div>` : ch && ch.type === 'del' ? `<s class="red-text">${esc(r.text)}</s>` : `<span>${esc(r.text)}</span>`}
          ${ch ? voteBox(ch) : ''}</li>`; }).join('')}
        ${pending.filter(c => c.type === 'add').map(ch => `<li class="changed new"><div class="red-text">${esc(ch.text)}</div>${voteBox(ch)}</li>`).join('')}
      </ol>
      ${!h.rules.length && !pending.length ? '<div class="empty">Nessuna regola. Aggiungine una.</div>' : ''}
      <button class="btn ghost full" id="ru-add">＋ Nuova regola</button>
      ${history.length ? `<h4 class="sec-title">Ultime decisioni</h4>${history.map(c => `<div class="hist ${c.status}">${c.status === 'approved' ? '✅' : '❌'} @${esc(c.author)} · ${c.type === 'add' ? 'aggiunta' : c.type === 'edit' ? 'modifica' : 'eliminazione'}: <i>${esc(c.text || c.oldText)}</i></div>`).join('')}` : ''}
      <div style="height:40px"></div>`;
    $('#ru-add', el).onclick = async () => { const t = await promptBox('Nuova regola', '', 'es. I piatti si lavano entro sera'); if (t) Rules.propose('add', null, t); };
    $$('[data-rule]', el).forEach(li => li.querySelector('span, s, .red-text')?.addEventListener('click', () => this.ruleMenu(li.dataset.rule)));
    $$('[data-vote]', el).forEach(b => b.onclick = () => {
      Store.update(h => { const ch = h.ruleChanges.find(c => c.id === b.dataset.vote); ch.votes = ch.votes || {}; ch.votes[me] = b.dataset.v; Rules.resolve(h); });
      Sound.tap();
    });
    $$('[data-withdraw]', el).forEach(b => b.onclick = () => Store.update(h => h.ruleChanges = h.ruleChanges.filter(c => c.id !== b.dataset.withdraw)));
  },
  ruleMenu(id) {
    const h = Store.house, r = h.rules.find(x => x.id === id); if (!r) return;
    if (h.ruleChanges.some(c => c.status === 'pending' && c.ruleId === id)) return toast('C\'è già una modifica in attesa su questa regola');
    const w = openSheet(`<p>${esc(r.text)}</p><div class="row gap mt"><button class="btn danger grow" id="rm-del">Proponi eliminazione</button><button class="btn primary grow" id="rm-ed">Modifica</button></div>`, { title: 'Regola', cls: 'small' });
    $('#rm-ed', w).onclick = async () => { closeSheet(w); const t = await promptBox('Modifica regola', r.text); if (t && t !== r.text) Rules.propose('edit', id, t, r.text); };
    $('#rm-del', w).onclick = () => { closeSheet(w); Rules.propose('del', id, '', r.text); };
  },
  theory(el) {
    const h = Store.house;
    el.innerHTML = `<p class="muted small">Trucchi e istruzioni per la casa, per chi ha un dubbio al momento giusto.</p>
      ${h.theory.map(t => `<div class="theory ${this.open[t.id] ? 'open' : ''}" data-id="${t.id}">
        <button class="theory-head"><span class="t-ico">${esc(t.icon || '💡')}</span><span class="grow">${esc(t.title)}</span><span class="chev">›</span></button>
        <div class="theory-body">${miniMd(t.body)}<div class="row gap"><button class="mini-btn" data-ed="${t.id}">✏️ Modifica</button></div></div></div>`).join('')}
      <button class="btn ghost full mt" id="th-add">＋ Nuova sezione</button><div style="height:40px"></div>`;
    $$('.theory-head', el).forEach(b => b.onclick = () => { const id = b.parentElement.dataset.id; this.open[id] = !this.open[id]; b.parentElement.classList.toggle('open'); });
    $$('[data-ed]', el).forEach(b => b.onclick = () => this.editTheory(b.dataset.ed));
    $('#th-add', el).onclick = () => this.editTheory(null);
  },
  editTheory(id) {
    const t = id ? Store.house.theory.find(x => x.id === id) : { icon: '💡', title: '', body: '' };
    const w = openSheet(`
      <div class="row gap"><input class="input" id="te-i" value="${esc(t.icon)}" style="width:64px;text-align:center"><input class="input grow" id="te-t" value="${esc(t.title)}" placeholder="Titolo, es. Come stendere le camicie"></div>
      <label class="lbl">Come si fa</label><textarea class="input" id="te-b" rows="10" placeholder="Righe che iniziano con “- ” diventano un elenco. **grassetto**">${esc(t.body)}</textarea>
      <div class="row gap mt">${id ? '<button class="btn danger" id="te-del">Elimina</button>' : ''}<button class="btn primary grow" id="te-ok">Salva</button></div>`, { title: id ? 'Modifica sezione' : 'Nuova sezione', full: true });
    $('#te-ok', w).onclick = () => {
      const data = { icon: $('#te-i', w).value.trim() || '💡', title: $('#te-t', w).value.trim(), body: $('#te-b', w).value };
      if (!data.title) return toast('Serve un titolo');
      Store.update(h => { if (id) Object.assign(h.theory.find(x => x.id === id), data); else h.theory.push({ id: uid(), ...data }); });
      closeSheet(w);
    };
    if (id) $('#te-del', w).onclick = async () => { if (await confirmBox('Eliminare la sezione?', 'Elimina', true)) { Store.update(h => h.theory = h.theory.filter(x => x.id !== id)); closeSheet(w); } };
  },
};
