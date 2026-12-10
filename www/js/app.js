/* Nido – avvio, accesso, navigazione a schede, menù casa, impostazioni */
'use strict';

const App = {
  page: 2,

  async boot() {
    Local.load();
    if (!Local.data.settings.track) Local.data.settings.track = 'notte';
    Sync.init().then(ok => { if (ok && Local.data.current) Store.open(Local.data.current); });
    // la musica parte al primo tocco (i browser non la permettono prima)
    const startAudio = () => { if (Local.data.settings.music) Music.play(Local.data.settings.track); else Music.ensure(); document.removeEventListener('pointerdown', startAudio); };
    document.addEventListener('pointerdown', startAudio);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) Music.suspend();
      else { Music.resume(); this.periodic(); }
    });
    Store.onChange(src => this.renderAll(src));
    if (window.Capacitor?.Plugins?.App) Capacitor.Plugins.App.addListener('backButton', () => this.back());
    window.addEventListener('popstate', () => this.back());

    const join = new URLSearchParams(location.search).get('join');
    if (!Local.data.me) return this.onboardWelcome(join);
    if (!Local.data.houses.length) return this.onboardHouse(join);
    await this.enter(Local.data.current || Local.data.houses[0]);
    if (join) this.joinCode(join);
  },

  back() {
    if (sheetStack.length) return closeSheet();
    if (RoomView.roomId) return RoomView.close();
    if (this.page !== 2) return this.goTo(2);
    if (window.Capacitor?.Plugins?.App) Capacitor.Plugins.App.minimizeApp?.();
  },

  /* ---------- accesso ---------- */
  onboardWelcome(join) {
    const ob = $('#onboarding'); ob.hidden = false; $('#app').hidden = true;
    let avatar = { type: 'emoji', v: AVATAR_EMOJI[Math.floor(Math.random() * 8)] };
    ob.innerHTML = `<div class="ob-card">
      <div class="ob-logo">${shapeIcon('classica').replace('width="40" height="38"', 'width="84" height="80"')}</div>
      <h1>Benvenuto in <span class="accent">Nido</span></h1>
      <p class="muted">La casa condivisa: stanze, spesa, faccende, calendario e regole, tutto in un posto.</p>
      <label class="lbl">Il tuo soprannome</label>
      <input class="input" id="ob-nick" maxlength="20" placeholder="es. Libero" autocomplete="off">
      <label class="lbl">Come ti vedranno nella casa</label>
      <div class="avatar-pick" id="ob-av">${AVATAR_EMOJI.map(e => `<button class="${e === avatar.v ? 'on' : ''}">${e}</button>`).join('')}
        <label class="upload" aria-label="Carica un'immagine">📷<input type="file" accept="image/*" hidden></label></div>
      <input class="input mt" id="ob-ek" placeholder="…oppure tocca qui e scegli qualsiasi emoji dalla tastiera" autocomplete="off">
      <button class="btn primary full mt" id="ob-go">Continua</button>
      ${Sync.config() ? '<button class="btn link full" id="ob-login">Ho già un account con la mail</button>' : ''}
    </div>`;
    $$('#ob-av button', ob).forEach(b => b.onclick = () => { avatar = { type: 'emoji', v: b.textContent }; $$('#ob-av button, #ob-av .upload', ob).forEach(x => x.classList.toggle('on', x === b)); });
    $('#ob-ek', ob).oninput = e => {
      const g = firstEmoji(e.target.value); if (!g) return;
      avatar = { type: 'emoji', v: g }; e.target.value = ''; e.target.blur();
      let b = $$('#ob-av button', ob).find(x => x.textContent === g);
      if (!b) { b = document.createElement('button'); b.textContent = g; $('#ob-av', ob).prepend(b); b.onclick = () => { avatar = { type: 'emoji', v: g }; $$('#ob-av button, #ob-av .upload', ob).forEach(x => x.classList.toggle('on', x === b)); }; }
      $$('#ob-av button, #ob-av .upload', ob).forEach(x => x.classList.toggle('on', x === b));
    };
    $('#ob-av input', ob).onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      avatar = { type: 'img', v: await readImageSquare(f) };
      const up = $('#ob-av .upload', ob); up.innerHTML = `<img src="${avatar.v}"><input type="file" accept="image/*" hidden>`; up.classList.add('on');
      $$('#ob-av button', ob).forEach(x => x.classList.remove('on'));
    };
    $('#ob-go', ob).onclick = () => {
      const nick = $('#ob-nick', ob).value.trim().replace(/^@/, '').replace(/\s+/g, '');
      if (nick.length < 2) return toast('Scegli un soprannome di almeno 2 lettere (senza spazi)');
      Local.data.me = { nick, avatar }; Local.save();
      this.onboardHouse(join);
    };
    const lg = $('#ob-login', ob); if (lg) lg.onclick = () => this.emailDialog('login');
  },

  onboardHouse(join) {
    const ob = $('#onboarding'); ob.hidden = false; $('#app').hidden = true;
    let shape = 'classica';
    ob.innerHTML = `<div class="ob-card">
      <div class="row gap center-v">${avatarHTML(Local.data.me.avatar, 46)}<div><b>Ciao @${esc(Local.data.me.nick)}</b><div class="muted small">Ora scegli la casa</div></div></div>
      <h2 class="mt">🔑 Entra in una casa</h2>
      <p class="muted small">Inserisci il codice di 4 lettere che ti ha dato un coinquilino (o il codice ospite).</p>
      <div class="row gap"><input class="input code-in grow" id="ob-code" maxlength="6" placeholder="ABCD" value="${esc(join || '')}"><button class="btn primary" id="ob-join">Entra</button></div>
      <div class="or">oppure</div>
      <h2>🏡 Crea una nuova casa</h2>
      <input class="input" id="ob-hname" placeholder="Nome, es. Casa Palazzi">
      <div class="shape-grid mt" id="ob-shape">${Object.entries(HOUSE_SHAPES).map(([k, l]) => `<button data-shape="${k}" class="${k === shape ? 'on' : ''}">${shapeIcon(k)}<small>${l}</small></button>`).join('')}</div>
      <button class="btn primary full mt" id="ob-create">Crea casa</button>
      ${!Sync.config() ? '<p class="note small mt">ℹ️ Sincronizzazione non ancora attiva: la casa resta su questo telefono finché non colleghi Firebase (vedi Impostazioni → Sincronizzazione).</p>' : ''}
      ${Local.data.houses.length ? '<button class="btn link full" id="ob-back">← Torna alla tua casa</button>' : ''}
    </div>`;
    $$('#ob-shape button', ob).forEach(b => b.onclick = () => { shape = b.dataset.shape; $$('#ob-shape button', ob).forEach(x => x.classList.toggle('on', x === b)); });
    $('#ob-code', ob).oninput = e => e.target.value = e.target.value.toUpperCase().replace(/[^A-Z]/g, '');
    $('#ob-join', ob).onclick = () => this.joinCode($('#ob-code', ob).value);
    $('#ob-create', ob).onclick = () => this.createHouse($('#ob-hname', ob).value.trim() || 'Casa di ' + Local.data.me.nick, shape);
    const bk = $('#ob-back', ob); if (bk) bk.onclick = () => this.enter(Local.data.current || Local.data.houses[0]);
  },

  async createHouse(name, shape) {
    let code = randCode();
    if (Sync.config() && await Sync.init()) {
      for (let i = 0; i < 6 && await Sync.fetchHouse(code); i++) code = randCode();
    } else while (Store.loadLocalHouse(code)) code = randCode();
    const h = newHouse(code, name, shape, Store.me());
    Store.saveLocalHouse(h);
    if (Sync.isCloud()) { try { await Sync.createHouse(h); } catch (e) { toast('Casa creata solo su questo telefono (errore cloud)'); } }
    Local.data.houses.push(code); Local.save(); Sync.saveProfile();
    await this.enter(code);
    setTimeout(() => openSheet(`<p>La tua casa è pronta. Il codice per farci entrare gli altri è:</p><div class="big-code">${code}</div>
      <p class="muted small">Lo trovi sempre in Impostazioni → Casa. Ho già messo cucina, salotto, camera e bagno: puoi cambiarli da “✏️ Stanze”.</p>
      <button class="btn primary full" data-close>Andiamo</button>`, { title: '🎉 Casa creata', cls: 'small' }), 500);
  },

  async joinCode(raw) {
    const code = String(raw || '').toUpperCase().replace(/[^A-Z]/g, '');
    if (code.length < 4) return toast('Il codice ha 4 lettere');
    const me = Store.me();
    let h = null, guest = null;
    if (Sync.config()) {
      toast('Cerco la casa…');
      const ok = await Sync.init();
      if (!ok) return toast('Non riesco a collegarmi: controlla la connessione');
      h = await Sync.fetchHouse(code);
      if (!h) { const g = await Sync.resolveGuestCode(code); if (g && g.expires > Date.now()) { guest = g; h = await Sync.fetchHouse(g.house); } }
    } else {
      h = Store.loadLocalHouse(code);
      if (!h) {
        const all = Object.keys(localStorage).filter(k => k.startsWith('nido.house.')).map(k => JSON.parse(localStorage.getItem(k)));
        const hg = all.find(x => (x.guests || []).some(g => g.code === code && g.expires > Date.now()));
        if (hg) { h = hg; guest = hg.guests.find(g => g.code === code); }
      }
      if (!h) return openSheet('<p>Nessuna casa con questo codice su questo telefono.</p><p class="muted small">Per entrare nella casa di un altro telefono serve la sincronizzazione attiva (Impostazioni → Sincronizzazione, con Firebase). Le istruzioni sono nel file LEGGIMI del progetto.</p><button class="btn primary full" data-close>Ok</button>', { title: 'Casa non trovata', cls: 'small' });
    }
    if (!h) return toast('Codice non valido o scaduto');
    const clash = (h.members || []).find(m => m.nick.toLowerCase() === me.nick.toLowerCase() && m.id !== me.id);
    if (clash) {
      // dopo una reinstallazione il telefono ha un nuovo identificativo: si può riprendere il proprio profilo
      if (await confirmBox(`In questa casa c'è già <b>@${esc(me.nick)}</b>. Sei tu (per esempio hai reinstallato l'app o cambiato telefono)?`, 'Sì, sono io')) {
        const oldId = clash.id;
        h.members.forEach(m => { if (m.id === oldId) m.id = me.id; });
        if (Sync.isCloud()) await Sync.db.collection('houses').doc(h.code).set({ members: JSON.stringify(h.members) }, { merge: true });
      } else {
        const nn = await promptBox('Allora scegli un altro soprannome', me.nick + '2');
        if (!nn) return;
        this.renameMe(nn.replace(/\s+/g, '').replace(/^@/, ''));
        return this.joinCode(code);
      }
    }
    const realCode = h.code;
    if (!(h.members || []).some(m => m.id === me.id)) {
      h.members = h.members || [];
      h.members.push({ id: me.id, nick: me.nick, avatar: me.avatar, role: guest ? 'guest' : 'member', joinedAt: Date.now(), ...(guest ? { expires: guest.expires } : {}) });
    }
    Store.saveLocalHouse(h);
    if (!Local.data.houses.includes(realCode)) Local.data.houses.push(realCode);
    Local.save();
    await this.enter(realCode);
    Store.update(x => { if (!x.members.some(m => m.id === me.id)) x.members.push(h.members.find(m => m.id === me.id)); });
    Sync.saveProfile();
    toast(guest ? `Sei ospite di ${h.name} fino al ${fmtDate(ymd(new Date(guest.expires)))}` : `Benvenuto in ${h.name}!`, 3000);
  },

  async enter(code) {
    $('#onboarding').hidden = true; $('#app').hidden = false;
    closeAllSheets(); if (RoomView.roomId) RoomView.close();
    await Store.open(code);
    if (!Store.house) {
      // casa solo nel cloud: aspetto i dati
      const h = Sync.config() ? await Sync.fetchHouse(code) : null;
      if (h) { Store.house = h; Store.cleanup(); Store.saveLocalHouse(h); }
      else { Local.data.houses = Local.data.houses.filter(c => c !== code); Local.save(); return Local.data.houses.length ? this.enter(Local.data.houses[0]) : this.onboardHouse(); }
    }
    // tiene aggiornati soprannome e avatar nella casa
    const me = Store.me(), mm = Store.house.members.find(m => m.id === me.id);
    if (mm && (mm.nick !== me.nick || JSON.stringify(mm.avatar) !== JSON.stringify(me.avatar))) Store.update(h => { const x = h.members.find(m => m.id === me.id); x.nick = me.nick; x.avatar = me.avatar; }, { silent: true });
    if (!this.navReady) this.setupNav();
    this.renderAll('open');
    requestAnimationFrame(() => this.goTo(2, false));
    Notify.init().then(() => Notify.reschedule());
    clearInterval(this.iv); this.iv = setInterval(() => this.periodic(), 60000);
    setTimeout(() => this.periodic(), 1200);
  },

  periodic() {
    if (!Store.house) return;
    const d = todayStr(); if (d !== this.lastDay) { this.lastDay = d; this.renderAll('day'); }
    Notify.checkAlerts(); Notify.checkPrompt();
  },

  /* ---------- navigazione ---------- */
  setupNav() {
    this.navReady = true;
    const pager = $('#pager');
    $$('#tabbar button').forEach(b => b.onclick = () => { Sound.tap(); this.goTo(+b.dataset.i); });
    let raf = null;
    pager.addEventListener('scroll', () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const i = Math.round(pager.scrollLeft / pager.clientWidth);
        if (i !== this.page) { this.page = i; this.markTab(); }
      });
    });
    window.addEventListener('resize', () => this.goTo(this.page, false));
    $('#house-switch').onclick = () => this.houseMenu();
    $('#gear-btn').onclick = () => Settings.open();
    $('#bell-btn').onclick = () => this.bellMenu();
    $('#house-edit').onclick = () => HouseEditor.open();
    $('#pets-btn').onclick = () => PetsUI.open();
    $('#chore-add').onclick = () => ChoresScreen.edit(null);
    $('#shop-done').onclick = () => ShopScreen.done();
  },
  goTo(i, smooth = true) {
    const pager = $('#pager');
    pager.scrollTo({ left: i * pager.clientWidth, behavior: smooth ? 'smooth' : 'auto' });
    this.page = i; this.markTab();
  },
  markTab() {
    $$('#tabbar button').forEach(b => { const on = +b.dataset.i === this.page; b.classList.toggle('on', on); b.setAttribute('aria-current', on ? 'page' : 'false'); });
    $$('.screen').forEach((sc, i) => sc.classList.toggle('paused', i !== this.page));   // animazioni ferme dove non si guarda
  },

  renderAll() {
    const h = Store.house; if (!h || $('#app').hidden) return;
    $('#house-name').textContent = h.name; $('#house-title').textContent = h.name;
    try { HouseScreen.render(); } catch (e) { console.error(e); }
    try { ShopScreen.render(); } catch (e) { console.error(e); }
    try { ChoresScreen.render(); } catch (e) { console.error(e); }
    try { CalScreen.render(); } catch (e) { console.error(e); }
    try { RulesScreen.render(); } catch (e) { console.error(e); }
    if (RoomView.roomId) RoomView.render();
    const nShop = h.items.filter(i => inList(i, 'missing')).length;
    $('#shop-badge').hidden = !nShop; $('#shop-badge').textContent = nShop;
    $('#rules-badge').hidden = !Rules.pendingForMe();
    if (Settings.w && document.body.contains(Settings.w)) Settings.draw();
    if (PetsUI.w && document.body.contains(PetsUI.w)) PetsUI.draw();
    this.updateBell();
  },
  updateBell() {
    const h = Store.house; if (!h) return;
    const n = h.alerts.filter(a => a.to === meNick() && Date.now() - a.at < 3 * 86400000).length + Rules.pendingForMe();
    $('#bell-badge').hidden = !n; $('#bell-badge').textContent = n;
  },
  bellMenu() {
    const h = Store.house, me = meNick();
    const al = h.alerts.filter(a => a.to === me).sort((a, b) => b.at - a.at).slice(0, 10);
    const rp = Rules.pendingForMe();
    const today = todayStr();
    const skipped = h.chores.map(c => ({ c, st: Chores.status(c, today) })).filter(x => x.st.missed);
    const w = openSheet(`
      ${rp ? `<button class="bell-row red" id="bl-rules">❗ ${rp} ${rp === 1 ? 'modifica' : 'modifiche'} alle regole da approvare</button>` : ''}
      ${skipped.map(({ c, st }) => `<div class="bell-row">⚠️ <b>${esc(c.name)}</b>: ${Chores.missedText(c, st).toLowerCase()}</div>`).join('')}
      ${al.map(a => `<div class="bell-row">${avatarHTML(Store.memberByNick(a.from)?.avatar, 28)} <span><b>@${esc(a.from)}</b> ${esc(a.text)}<small>${new Date(a.at).toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</small></span></div>`).join('')}
      ${!rp && !al.length && !skipped.length ? '<div class="empty">Nessun avviso. Tutto tranquillo 🌙</div>' : ''}
      <button class="btn ghost full mt" id="bl-check">⏰ Verifica ora le mansioni importanti</button>`, { title: '🔔 Avvisi' });
    const r = $('#bl-rules', w); if (r) r.onclick = () => { closeSheet(w); RulesScreen.tab = 'regole'; this.goTo(4); RulesScreen.render(); };
    $('#bl-check', w).onclick = () => {
      closeSheet(w);
      setTimeout(() => {
        Notify.checkPrompt(true);
        if (!document.querySelector('.sheet-wrap.verify')) toast('Nessuna mansione importante in sospeso');
      }, 300);
    };
  },

  houseMenu() {
    const list = Local.data.houses.map(c => ({ c, h: Store.loadLocalHouse(c) }));
    const w = openSheet(`
      ${list.map(({ c, h }) => `<button class="house-row ${c === Store.house?.code ? 'on' : ''}" data-c="${c}">${shapeIcon(h?.shape || 'classica')}<span class="grow"><b>${esc(h?.name || c)}</b><small>codice ${c} · ${(h?.members || []).length} abitanti</small></span>${c === Store.house?.code ? '✓' : ''}</button>`).join('')}
      <div class="row gap mt"><button class="btn ghost grow" id="hm-ren">✏️ Rinomina</button><button class="btn ghost grow" id="hm-new">＋ Nuova / entra</button></div>`, { title: 'Le tue case' });
    $$('.house-row', w).forEach(b => b.onclick = () => { closeSheet(w); if (b.dataset.c !== Store.house?.code) this.enter(b.dataset.c); });
    $('#hm-ren', w).onclick = async () => { const n = await promptBox('Nuovo nome della casa', Store.house.name); if (n) { Store.update(h => h.name = n); closeSheet(w); } };
    $('#hm-new', w).onclick = () => { closeSheet(w); this.onboardHouse(); };
  },

  renameMe(nn) {
    const old = Local.data.me.nick;
    Local.data.me.nick = nn; Local.save();
    if (Store.house) Store.update(h => {
      h.members.forEach(m => { if (m.id === Local.data.deviceId) m.nick = nn; });
      h.events.forEach(e => e.members = (e.members || []).map(x => x === old ? nn : x));
      h.alerts.forEach(a => { if (a.to === old) a.to = nn; if (a.from === old) a.from = nn; });
    });
    Sync.saveProfile();
  },

  emailDialog(mode) {
    const w = openSheet(`
      <p class="muted small">${mode === 'login' ? 'Accedi per ritrovare soprannome e case su questo telefono.' : 'Collega una mail: i tuoi dati restano salvati e puoi ritrovarli su un altro telefono.'}</p>
      <label class="lbl">Email</label><input class="input" id="em-e" type="email" autocomplete="email">
      <label class="lbl">Password (almeno 6 caratteri)</label><input class="input" id="em-p" type="password" autocomplete="${mode === 'login' ? 'current-password' : 'new-password'}">
      <button class="btn primary full mt" id="em-ok">${mode === 'login' ? 'Accedi' : 'Collega mail'}</button>`, { title: mode === 'login' ? 'Accedi' : '✉️ Collega la mail', cls: 'small' });
    $('#em-ok', w).onclick = async () => {
      const e = $('#em-e', w).value.trim(), p = $('#em-p', w).value;
      if (!e.includes('@') || p.length < 6) return toast('Controlla mail e password');
      try {
        if (mode === 'login') {
          const prof = await Sync.loginEmail(e, p);
          if (prof) {
            Local.data.me = { nick: prof.nick, avatar: JSON.parse(prof.avatar || 'null') || { type: 'emoji', v: '🙂' }, email: e };
            if (prof.deviceId) Local.data.deviceId = prof.deviceId;
            Local.data.houses = prof.houses || []; Local.save();
            closeSheet(w);
            if (Local.data.houses.length) this.enter(Local.data.houses[0]); else this.onboardHouse();
          } else toast('Account trovato ma senza dati salvati');
        } else {
          await Sync.linkEmail(e, p);
          Local.data.me.email = e; Local.save(); closeSheet(w); toast('Mail collegata ✓'); Settings.draw();
        }
      } catch (err) {
        const m = String(err.code || err.message);
        toast(m.includes('email-already') ? 'Mail già usata: prova ad accedere' : m.includes('wrong-password') || m.includes('invalid') ? 'Mail o password errate' : 'Errore: ' + m, 3500);
      }
    };
  },
};

/* =================== IMPOSTAZIONI =================== */
const Settings = {
  w: null,
  open() { this.w = openSheet('<div id="set-body"></div>', { title: '⚙️ Impostazioni', full: true, onClose: () => { this.w = null; } }); this.draw(); },
  draw() {
    const body = this.w && $('#set-body', this.w); if (!body) return;
    const L = Local.data, S = L.settings, h = Store.house, me = Store.me();
    const isGuest = h.members.find(m => m.id === me.id)?.role === 'guest';
    const cfg = Sync.config();
    body.innerHTML = `
      <div class="set-sec"><h4>👤 Account</h4>
        <div class="row gap center-v">${avatarHTML(L.me.avatar, 52)}<div class="grow"><b>@${esc(L.me.nick)}</b><div class="muted small">${L.me.email ? '✉️ ' + esc(L.me.email) : 'Mail non collegata'}</div></div></div>
        <div class="row gap mt"><button class="btn ghost grow" id="st-nick">Soprannome</button><button class="btn ghost grow" id="st-av">Avatar</button></div>
        ${!L.me.email ? `<button class="btn ghost full mt" id="st-mail" ${cfg ? '' : 'disabled'}>✉️ Collega la mail per salvare i dati</button>${cfg ? '' : '<p class="muted small">Si attiva quando è collegata la sincronizzazione (sotto).</p>'}` : ''}
      </div>

      <div class="set-sec"><h4>🏠 Casa</h4>
        <div class="row gap center-v"><div class="grow"><b>${esc(h.name)}</b><div class="muted small">Codice per entrare</div></div><div class="code-pill" id="st-code">${h.code}</div></div>
        <div class="row gap mt"><button class="btn ghost grow" id="st-inv">📤 Invita</button><button class="btn ghost grow" id="st-hren">Rinomina</button><button class="btn ghost grow" id="st-hed">Stanze</button></div>
        ${isGuest ? `<p class="note small">Sei ospite fino al ${fmtDate(ymd(new Date(h.members.find(m => m.id === me.id).expires)))}.</p>` : ''}
        <h5>Abitanti</h5>
        ${h.members.map(m => `<div class="member-row">${avatarHTML(m.avatar, 32)}<span class="grow">@${esc(m.nick)}${m.id === me.id ? ' <small>(tu)</small>' : ''}<small>${m.role === 'guest' ? 'ospite fino al ' + fmtDate(ymd(new Date(m.expires))) : 'coinquilino'}${isAbsent(m.nick) ? ' · 🧳 fuori oggi' : ''}</small></span>${m.id !== me.id ? `<button class="mini-btn" data-kick="${m.id}">Rimuovi</button>` : ''}</div>`).join('')}
        <button class="btn danger-ghost full mt" id="st-leave">Esci da questa casa</button>
      </div>

      <div class="set-sec"><h4>🧳 Ospite temporaneo</h4>
        <p class="muted small">Crea un codice/link per chi resta da voi qualche giorno: potrà fare tutto come un coinquilino, finché il link non scade. Per un coinquilino fisso basta dargli il codice della casa.</p>
        <div class="row gap"><input class="input" id="gs-n" type="number" min="1" max="365" value="3" style="width:90px"><select class="input grow" id="gs-u"><option value="1">giorni</option><option value="7">settimane</option><option value="30">mesi</option></select></div>
        <div class="chip-row">${[[1, 1], [2, 1], [3, 1], [5, 1], [1, 7], [2, 7], [1, 30]].map(([n, u]) => `<button class="chip" data-gq="${n},${u}">${n} ${u === 1 ? (n === 1 ? 'giorno' : 'giorni') : u === 7 ? (n === 1 ? 'settimana' : 'settimane') : 'mese'}</button>`).join('')}</div>
        <button class="btn primary full mt" id="gs-make">Crea link ospite</button>
        ${h.guests.map(g => `<div class="member-row"><span class="code-pill sm">${g.code}</span><span class="grow"><small>scade ${fmtDate(ymd(new Date(g.expires)))}</small></span><button class="mini-btn" data-gshare="${g.code}">Invia</button><button class="mini-btn" data-grev="${g.code}">Revoca</button></div>`).join('')}
      </div>

      <div class="set-sec"><h4>🎵 Musica e suoni</h4>
        <label class="switch"><input type="checkbox" id="mu-on" ${S.music ? 'checked' : ''}><span></span> Musica di sottofondo</label>
        <label class="lbl">Volume</label><input type="range" id="mu-vol" min="0" max="1" step="0.05" value="${S.volume}">
        <div class="track-list">${Object.entries(TRACKS).map(([k, t]) => `<button data-tr="${k}" class="${S.track === k ? 'on' : ''}"><b>${t.label}${k === 'notte' ? ' <small>(base)</small>' : ''}</b><small>${t.desc}</small></button>`).join('')}</div>
        <label class="switch"><input type="checkbox" id="mu-sfx" ${S.sfx ? 'checked' : ''}><span></span> Suoni dei tocchi</label>
      </div>

      <div class="set-sec"><h4>🔔 Notifiche</h4>
        <label class="switch"><input type="checkbox" id="nt-on" ${S.notif ? 'checked' : ''}><span></span> Avvisi mansioni molto importanti</label>
        <div class="row gap center-v"><span class="grow">Orario universale (per tutti)</span><input class="input" type="time" id="nt-time" value="${h.alertTime}" style="width:120px"></div>
        <p class="muted small">Nei giorni in cui il calendario ti segna fuori casa o impegnato non ti arrivano avvisi.${window.Capacitor ? '' : ' Le notifiche col telefono bloccato funzionano nell\'APK; nella versione web l\'avviso compare quando apri l\'app.'}</p>
      </div>

      <div class="set-sec"><h4>☁️ Sincronizzazione</h4>
        <p class="small">Stato: <b>${Sync.isCloud() ? '🟢 collegata (Firebase)' : cfg ? '🟡 configurata, in collegamento…' : '⚪ solo su questo telefono'}</b></p>
        <p class="muted small">Serve per condividere la casa tra più telefoni (Android e iPhone). Incolla qui la configurazione web del tuo progetto Firebase, oppure mettila nel file js/firebase-config.js prima di compilare.</p>
        <textarea class="input" id="fb-cfg" rows="4" placeholder='{"apiKey":"…","authDomain":"…","projectId":"…","appId":"…"}'>${L.firebase ? esc(JSON.stringify(L.firebase)) : ''}</textarea>
        <button class="btn ghost full mt" id="fb-save">Salva e ricarica</button>
      </div>

      <div class="set-sec"><h4>💾 Backup</h4>
        <div class="row gap"><button class="btn ghost grow" id="bk-exp">Esporta</button><button class="btn ghost grow" id="bk-imp">Importa</button></div>
      </div>
      <p class="muted small center">Nido · versione 0.2</p>`;

    $('#st-nick', body).onclick = async () => { const n = await promptBox('Nuovo soprannome', L.me.nick); if (n) { const nn = n.replace(/\s+/g, '').replace(/^@/, ''); if (Store.memberByNick(nn) && Store.memberByNick(nn).id !== me.id) return toast('Soprannome già usato in casa'); App.renameMe(nn); this.draw(); } };
    $('#st-av', body).onclick = () => this.avatarPicker();
    const sm = $('#st-mail', body); if (sm) sm.onclick = () => App.emailDialog('link');
    $('#st-code', body).onclick = async () => { await copyText(h.code); toast('Codice copiato'); };
    $('#st-inv', body).onclick = () => shareText('Entra in casa su Nido', `Entra nella casa “${h.name}” su Nido con il codice: ${h.code}${location.protocol.startsWith('http') && !location.hostname.includes('localhost') ? '\n' + location.origin + location.pathname + '?join=' + h.code : ''}`);
    $('#st-hren', body).onclick = async () => { const n = await promptBox('Nome della casa', h.name); if (n) Store.update(x => x.name = n); };
    $('#st-hed', body).onclick = () => HouseEditor.open();
    $$('[data-kick]', body).forEach(b => b.onclick = async () => {
      const m = h.members.find(x => x.id === b.dataset.kick);
      if (await confirmBox(`Rimuovere @${esc(m.nick)} dalla casa?`, 'Rimuovi', true)) Store.update(x => x.members = x.members.filter(y => y.id !== m.id));
    });
    $('#st-leave', body).onclick = async () => {
      if (!await confirmBox(`Uscire da “${esc(h.name)}”? Potrai rientrare col codice ${h.code}.`, 'Esci', true)) return;
      Store.update(x => x.members = x.members.filter(y => y.id !== me.id));
      Local.data.houses = Local.data.houses.filter(c => c !== h.code); Local.save(); Sync.saveProfile();
      closeAllSheets();
      if (Local.data.houses.length) App.enter(Local.data.houses[0]); else App.onboardHouse();
    };
    $$('[data-gq]', body).forEach(b => b.onclick = () => { const [n, u] = b.dataset.gq.split(','); $('#gs-n', body).value = n; $('#gs-u', body).value = u; });
    $('#gs-make', body).onclick = async () => {
      const days = Math.max(1, +$('#gs-n', body).value || 1) * +$('#gs-u', body).value;
      const code = randCode(5), expires = Date.now() + days * 86400000;
      Store.update(x => x.guests.push({ code, expires, createdBy: me.nick }));
      try { await Sync.saveGuestCode(code, h.code, expires); } catch (e) { }
      this.shareGuest(code, expires);
    };
    $$('[data-gshare]', body).forEach(b => b.onclick = () => { const g = h.guests.find(x => x.code === b.dataset.gshare); this.shareGuest(g.code, g.expires); });
    $$('[data-grev]', body).forEach(b => b.onclick = () => Store.update(x => x.guests = x.guests.filter(g => g.code !== b.dataset.grev)));

    $('#mu-on', body).onchange = e => { S.music = e.target.checked; Local.save(); if (S.music) Music.play(S.track); else Music.stop(); };
    $('#mu-vol', body).oninput = e => { S.volume = +e.target.value; Local.save(); Music.setVolume(S.volume); };
    $$('[data-tr]', body).forEach(b => b.onclick = () => { S.track = b.dataset.tr; S.music = true; Local.save(); Music.stop(); Music.play(S.track); this.draw(); });
    $('#mu-sfx', body).onchange = e => { S.sfx = e.target.checked; Local.save(); };
    $('#nt-on', body).onchange = e => { S.notif = e.target.checked; Local.save(); Notify.reschedule(); };
    $('#nt-time', body).onchange = e => { if (e.target.value) { Store.update(x => x.alertTime = e.target.value); Notify.reschedule(); } };
    $('#fb-save', body).onclick = () => {
      const t = $('#fb-cfg', body).value.trim();
      if (!t) { L.firebase = null; Local.save(); return location.reload(); }
      try {
        const m = t.match(/\{[\s\S]*\}/); let txt = m ? m[0] : t;
        txt = txt.replace(/(\w+)\s*:/g, '"$1":').replace(/'/g, '"').replace(/""/g, '"').replace(/,\s*}/g, '}');
        const c = JSON.parse(txt); if (!c.apiKey || !c.projectId) throw 0;
        L.firebase = c; Local.save(); location.reload();
      } catch (e) { toast('Configurazione non valida: copia l\'oggetto firebaseConfig per intero', 3500); }
    };
    $('#bk-exp', body).onclick = async () => {
      const data = JSON.stringify({ nido: 1, local: L, houses: L.houses.map(c => Store.loadLocalHouse(c)).filter(Boolean) });
      await copyText(data); toast('Backup copiato negli appunti: incollalo in una nota o mandalo a te stesso', 3500);
      shareText('Backup Nido', data);
    };
    $('#bk-imp', body).onclick = async () => {
      const t = await promptBox('Incolla qui il backup');
      try {
        const d = JSON.parse(t); if (!d.nido) throw 0;
        d.houses.forEach(hh => Store.saveLocalHouse(hh));
        Object.assign(L, d.local); Local.save(); location.reload();
      } catch (e) { if (t) toast('Backup non valido'); }
    };
  },
  shareGuest(code, expires) {
    const h = Store.house;
    const link = location.protocol.startsWith('http') && !location.hostname.includes('localhost') ? location.origin + location.pathname + '?join=' + code : '';
    const w = openSheet(`<p>Codice ospite per <b>${esc(h.name)}</b>, valido fino al <b>${fmtDate(ymd(new Date(expires)))}</b>:</p>
      <div class="big-code">${code}</div>${link ? `<p class="muted small center">${esc(link)}</p>` : ''}
      <button class="btn primary full" id="gsh">📤 Invia all'ospite</button>`, { title: '🧳 Link ospite', cls: 'small' });
    $('#gsh', w).onclick = () => shareText('Sei ospite su Nido', `Ciao! Sei ospite nella casa “${h.name}” su Nido fino al ${fmtDate(ymd(new Date(expires)))}. Entra con il codice ${code}${link ? '\n' + link : ''}`);
  },
  avatarPicker() {
    const cur = Local.data.me.avatar;
    const w = openSheet(`<div class="emoji-own"><span class="emoji-prev" id="ap-prev">${cur?.type === 'img' ? `<img src="${cur.v}" alt="">` : esc(cur?.v || '🙂')}</span>
      <input class="input" id="ap-ek" placeholder="Tocca qui e scegli qualsiasi emoji" autocomplete="off"></div>
      <div class="avatar-pick" id="ap">${AVATAR_EMOJI.map(e => `<button>${e}</button>`).join('')}<label class="upload" aria-label="Carica un'immagine">📷<input type="file" accept="image/*" hidden></label></div>
      <p class="muted small">Puoi usare qualsiasi emoji della tastiera, oppure caricare un PNG, una memoji o una foto (verrà ritagliata a cerchio).</p>`, { title: 'Avatar', cls: 'small' });
    const set = av => { Local.data.me.avatar = av; Local.save(); Store.update(h => { const m = h.members.find(x => x.id === Local.data.deviceId); if (m) m.avatar = av; }); Sync.saveProfile(); closeSheet(w); this.draw(); };
    $$('#ap button', w).forEach(b => b.onclick = () => set({ type: 'emoji', v: b.textContent }));
    $('#ap-ek', w).oninput = e => { const g = firstEmoji(e.target.value); if (g) set({ type: 'emoji', v: g }); };
    $('#ap input[type=file]', w).onchange = async e => { const f = e.target.files[0]; if (f) set({ type: 'img', v: await readImageSquare(f) }); };
  },
};

window.addEventListener('DOMContentLoaded', () => App.boot());
