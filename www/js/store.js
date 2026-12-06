/* Nido – stato, salvataggio locale, sincronizzazione cloud, logica mansioni */
'use strict';

/* ---------- utilità ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clone = o => JSON.parse(JSON.stringify(o));
const pad2 = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const parseYmd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const todayStr = () => ymd(new Date());
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const addMonths = (d, n) => {
  const x = new Date(d.getFullYear(), d.getMonth() + n, 1);
  const last = new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate();
  x.setDate(Math.min(d.getDate(), last));
  return x;
};
const daysBetween = (a, b) => Math.round((parseYmd(b) - parseYmd(a)) / 86400000);
const fmtDate = s => { const d = parseYmd(s); return `${IT_WEEKDAYS[d.getDay()].slice(0, 3)} ${d.getDate()} ${IT_MONTHS[d.getMonth()].slice(0, 3).toLowerCase()}`; };
const CODE_LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const randCode = (n = 4) => Array.from({ length: n }, () => CODE_LETTERS[Math.floor(Math.random() * CODE_LETTERS.length)]).join('');

/* ---------- stato locale del dispositivo ---------- */
const LOCAL_KEY = 'nido.local.v1';
const HOUSE_KEY = code => 'nido.house.' + code;

const Local = {
  data: null,
  load() {
    try { this.data = JSON.parse(localStorage.getItem(LOCAL_KEY)); } catch (e) { this.data = null; }
    if (!this.data) this.data = {
      deviceId: uid(),
      me: null,                    // { nick, avatar: {type:'emoji'|'img', v}, email }
      houses: [],                  // codici casa
      current: null,
      settings: { music: true, track: 'notte', volume: 0.45, notif: true, sfx: true },
      firebase: null,              // configurazione opzionale incollata dalle impostazioni
      answered: {},                // risposte agli avvisi mansioni: {houseCode|choreId|date: true}
      seenAlerts: {},
    };
    return this.data;
  },
  save() { localStorage.setItem(LOCAL_KEY, JSON.stringify(this.data)); },
};

/* ---------- casa ---------- */
function newHouse(code, name, shape, me) {
  const r = (type, size, name) => ({ id: uid(), type, size, name: name || ROOM_TYPES[type].label });
  const floors = [
    { id: uid(), rooms: [r('cucina', 'M'), r('salotto', 'L')] },
    { id: uid(), rooms: [r('camera', 'L'), r('bagno', 'M')] },
  ];
  const now = Date.now();
  return {
    code, name, shape: shape || 'classica', createdAt: now,
    members: [{ id: me.id, nick: me.nick, avatar: me.avatar, role: 'member', joinedAt: now }],
    floors,
    items: [],
    shopOrder: [],
    chores: [],
    alertTime: '20:00',
    events: [],
    rules: DEFAULT_RULES.map(t => ({ id: uid(), text: t })),
    ruleChanges: [],
    theory: DEFAULT_THEORY.map(t => ({ id: uid(), ...t })),
    alerts: [],
    guests: [],
    pets: [],
  };
}

const HOUSE_FIELDS = ['code', 'name', 'shape', 'createdAt', 'members', 'floors', 'items', 'shopOrder', 'chores', 'alertTime', 'events', 'rules', 'ruleChanges', 'theory', 'alerts', 'guests', 'pets'];

const Store = {
  house: null,
  listeners: [],
  onChange(fn) { this.listeners.push(fn); },
  emit(src) { this.listeners.forEach(f => f(src)); },

  me() {
    const m = Local.data.me;
    return m ? { id: Local.data.deviceId, nick: m.nick, avatar: m.avatar } : null;
  },
  loadLocalHouse(code) {
    try { return JSON.parse(localStorage.getItem(HOUSE_KEY(code))); } catch (e) { return null; }
  },
  saveLocalHouse(h) { localStorage.setItem(HOUSE_KEY(h.code), JSON.stringify(h)); },

  /* modifica la casa corrente, salva e sincronizza */
  update(fn, opts = {}) {
    if (!this.house) return;
    fn(this.house);
    this.saveLocalHouse(this.house);
    Sync.push(this.house);
    if (!opts.silent) this.emit('local');
  },

  async open(code) {
    let h = this.loadLocalHouse(code);
    this.house = h;
    Local.data.current = code; Local.save();
    Sync.subscribe(code, remote => {
      this.house = Object.assign(this.house || {}, remote);
      this.cleanup();
      this.saveLocalHouse(this.house);
      this.emit('remote');
    });
    if (h) { this.cleanup(); this.emit('open'); }
  },

  /* rimuove ospiti scaduti, avvisi vecchi */
  cleanup() {
    const h = this.house; if (!h) return;
    const now = Date.now();
    h.members = (h.members || []).filter(m => !m.expires || m.expires > now);
    h.guests = (h.guests || []).filter(g => g.expires > now);
    h.alerts = (h.alerts || []).filter(a => now - a.at < 14 * 86400000);
    ['members', 'floors', 'items', 'shopOrder', 'chores', 'events', 'rules', 'ruleChanges', 'theory', 'alerts', 'guests', 'pets']
      .forEach(k => { if (!Array.isArray(h[k])) h[k] = []; });
    if (!h.alertTime) h.alertTime = '20:00';
    if (!h.shape) h.shape = 'classica';
  },

  activeMembers() { return (this.house?.members || []); },
  memberByNick(n) { return this.activeMembers().find(m => m.nick.toLowerCase() === String(n).toLowerCase()); },
  allRooms() { return (this.house?.floors || []).flatMap((f, fi) => f.rooms.map(r => ({ ...r, floor: fi }))); },
  room(id) { return this.allRooms().find(r => r.id === id); },
};

/* ---------- sincronizzazione (Firebase opzionale) ---------- */
const FB_VER = '10.12.2';
const Sync = {
  mode: 'local', db: null, auth: null, user: null, unsub: null, lastSent: {}, timer: null, ready: null,

  config() {
    if (Local.data.firebase && Local.data.firebase.apiKey) return Local.data.firebase;
    if (window.NIDO_FIREBASE_CONFIG && window.NIDO_FIREBASE_CONFIG.apiKey) return window.NIDO_FIREBASE_CONFIG;
    return null;
  },
  loadScript(src) {
    return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  },
  init() {
    if (this.ready) return this.ready;
    this.ready = (async () => {
      const cfg = this.config();
      if (!cfg) return false;
      try {
        const base = `https://www.gstatic.com/firebasejs/${FB_VER}/`;
        await this.loadScript(base + 'firebase-app-compat.js');
        await this.loadScript(base + 'firebase-auth-compat.js');
        await this.loadScript(base + 'firebase-firestore-compat.js');
        if (!firebase.apps.length) firebase.initializeApp(cfg);
        this.auth = firebase.auth();
        this.db = firebase.firestore();
        try { await this.db.enablePersistence({ synchronizeTabs: true }); } catch (e) {}
        this.user = this.auth.currentUser || await new Promise(r => { const u = this.auth.onAuthStateChanged(x => { u(); r(x); }); });
        if (!this.user) this.user = (await this.auth.signInAnonymously()).user;
        this.mode = 'cloud';
        return true;
      } catch (e) {
        console.warn('Sync non disponibile', e);
        this.mode = 'local';
        return false;
      }
    })();
    return this.ready;
  },
  isCloud() { return this.mode === 'cloud'; },

  async fetchHouse(code) {
    if (!(await this.init())) return null;
    const snap = await this.db.collection('houses').doc(code).get();
    return snap.exists ? this.decode(snap.data()) : null;
  },
  decode(d) {
    const h = {};
    HOUSE_FIELDS.forEach(k => { if (d[k] !== undefined) { try { h[k] = JSON.parse(d[k]); } catch (e) { h[k] = d[k]; } } });
    return h;
  },
  async createHouse(h) {
    if (!(await this.init())) return false;
    const data = {}; HOUSE_FIELDS.forEach(k => data[k] = JSON.stringify(h[k]));
    data.updatedAt = Date.now();
    await this.db.collection('houses').doc(h.code).set(data);
    HOUSE_FIELDS.forEach(k => this.lastSent[k] = data[k]);
    return true;
  },
  /* invia solo i campi cambiati, così due persone che modificano sezioni diverse non si sovrascrivono */
  push(h) {
    if (!this.isCloud()) return;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      const diff = {};
      HOUSE_FIELDS.forEach(k => { const v = JSON.stringify(h[k]); if (this.lastSent[k] !== v) { diff[k] = v; this.lastSent[k] = v; } });
      if (!Object.keys(diff).length) return;
      diff.updatedAt = Date.now(); diff.updatedBy = Local.data.me?.nick || '';
      this.db.collection('houses').doc(h.code).set(diff, { merge: true }).catch(e => toast('Errore di sincronizzazione'));
    }, 500);
  },
  async subscribe(code, cb) {
    if (this.unsub) { this.unsub(); this.unsub = null; }
    if (!(await this.init())) return;
    this.lastSent = {};
    this.unsub = this.db.collection('houses').doc(code).onSnapshot(snap => {
      if (!snap.exists || snap.metadata.hasPendingWrites) return;
      const d = snap.data();
      HOUSE_FIELDS.forEach(k => { if (d[k] !== undefined) this.lastSent[k] = d[k]; });
      cb(this.decode(d));
    });
  },
  async saveGuestCode(gcode, houseCode, expires) {
    if (!(await this.init())) return;
    await this.db.collection('guests').doc(gcode).set({ house: houseCode, expires });
  },
  async resolveGuestCode(gcode) {
    if (!(await this.init())) return null;
    const s = await this.db.collection('guests').doc(gcode).get();
    return s.exists ? s.data() : null;
  },

  /* account email */
  async linkEmail(email, pass) {
    if (!(await this.init())) throw new Error('Sincronizzazione non attiva');
    const cred = firebase.auth.EmailAuthProvider.credential(email, pass);
    const u = this.auth.currentUser;
    if (u && u.isAnonymous) await u.linkWithCredential(cred);
    else if (!u) await this.auth.signInWithEmailAndPassword(email, pass);
    this.user = this.auth.currentUser;
    await this.saveProfile();
  },
  async loginEmail(email, pass) {
    if (!(await this.init())) throw new Error('Sincronizzazione non attiva');
    await this.auth.signInWithEmailAndPassword(email, pass);
    this.user = this.auth.currentUser;
    const s = await this.db.collection('users').doc(this.user.uid).get();
    return s.exists ? s.data() : null;
  },
  async saveProfile() {
    if (!this.isCloud() || !this.user || this.user.isAnonymous) return;
    const L = Local.data;
    await this.db.collection('users').doc(this.user.uid).set({
      nick: L.me?.nick || '', avatar: JSON.stringify(L.me?.avatar || null), deviceId: L.deviceId,
      houses: L.houses, email: this.user.email, updatedAt: Date.now(),
    }, { merge: true });
  },
};

/* ---------- logica delle mansioni ---------- */
const Chores = {
  step(chore, k) {
    const a = parseYmd(chore.anchor);
    const c = CADENCES[chore.cadence];
    return c.days ? addDays(a, c.days * k) : addMonths(a, c.months * k);
  },
  /* indice del periodo che contiene la data */
  periodIndex(chore, dateStr) {
    const d = parseYmd(dateStr), a = parseYmd(chore.anchor);
    if (d < a) return -1;
    const c = CADENCES[chore.cadence];
    if (c.days) return Math.floor(daysBetween(chore.anchor, dateStr) / c.days);
    let k = Math.floor(((d.getFullYear() - a.getFullYear()) * 12 + d.getMonth() - a.getMonth()) / c.months);
    while (k > 0 && this.step(chore, k) > d) k--;
    while (this.step(chore, k + 1) <= d) k++;
    return k;
  },
  period(chore, k) {
    const s = this.step(chore, k), e = addDays(this.step(chore, k + 1), -1);
    return { start: ymd(s), end: ymd(e) };
  },
  doneIn(chore, p) {
    const log = chore.log || {};
    return Object.keys(log).find(d => d >= p.start && d <= p.end && log[d].s === 'done');
  },
  skippedExplicit(chore, p) {
    const log = chore.log || {};
    return Object.keys(log).some(d => d >= p.start && d <= p.end && log[d].s === 'skip');
  },
  status(chore, today = todayStr()) {
    const k = this.periodIndex(chore, today);
    if (k < 0) return { state: 'future', next: chore.anchor, missed: 0 };
    const p = this.period(chore, k);
    const done = this.doneIn(chore, p);
    const missed = this.missed(chore, k);
    const dueToday = p.start === today;
    return {
      state: done ? 'done' : (this.skippedExplicit(chore, p) ? 'skipped' : 'todo'),
      doneDate: done, doneBy: done ? chore.log[done].by : null,
      period: p, dueToday, missed,
      next: ymd(this.step(chore, k + 1)),
    };
  },
  /* periodi consecutivi passati senza esecuzione */
  missed(chore, k) {
    const created = chore.createdAt ? ymd(new Date(chore.createdAt)) : chore.anchor;
    let n = 0;
    for (let i = k - 1; i >= 0 && n < 500; i--) {
      const p = this.period(chore, i);
      if (p.end < created) break;
      if (this.doneIn(chore, p)) break;
      n++;
    }
    return n;
  },
  missedText(chore, st) {
    if (!st.missed) return '';
    if (chore.cadence === 'giornaliera') return st.missed === 1 ? 'Non fatta da 1 giorno' : `Non fatta da ${st.missed} giorni`;
    return st.missed === 1 ? 'Saltata 1 volta' : `Saltata ${st.missed} volte`;
  },
  /* date di scadenza (inizio periodo) in un intervallo, per i pallini del calendario */
  occurrencesBetween(chore, from, to) {
    const out = [];
    let k = Math.max(0, this.periodIndex(chore, from));
    if (this.periodIndex(chore, from) < 0) k = 0;
    for (let i = 0; i < 400; i++, k++) {
      const s = ymd(this.step(chore, k));
      if (s > to) break;
      if (s >= from) out.push(s);
    }
    return out;
  },
  mark(chore, date, state, by) {
    chore.log = chore.log || {};
    if (state === null) delete chore.log[date];
    else chore.log[date] = { s: state, by };
    // tiene il registro leggero: solo gli ultimi 400 eventi
    const keys = Object.keys(chore.log).sort();
    if (keys.length > 400) keys.slice(0, keys.length - 400).forEach(k => delete chore.log[k]);
  },
};

/* ---------- assenze dal calendario ---------- */
function eventCovers(ev, dateStr) {
  if (ev.yearly) {
    const md = dateStr.slice(5);
    const s = ev.start.slice(5), e = (ev.end || ev.start).slice(5);
    return s <= e ? (md >= s && md <= e) : (md >= s || md <= e);
  }
  return dateStr >= ev.start && dateStr <= (ev.end || ev.start);
}
function isAbsent(nick, dateStr = todayStr()) {
  const h = Store.house; if (!h) return false;
  return (h.events || []).some(ev => ev.absence && (ev.members || []).some(m => m.toLowerCase() === nick.toLowerCase()) && eventCovers(ev, dateStr));
}

/* ---------- festività italiane ---------- */
function easter(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25),
    g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4,
    l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
    month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(y, month - 1, day);
}
function holidays(y) {
  const e = easter(y);
  const list = [
    [`${y}-01-01`, 'Capodanno'], [`${y}-01-06`, 'Epifania'], [ymd(e), 'Pasqua'], [ymd(addDays(e, 1)), 'Pasquetta'],
    [`${y}-04-25`, 'Liberazione'], [`${y}-05-01`, 'Festa del lavoro'], [`${y}-06-02`, 'Repubblica'],
    [`${y}-08-15`, 'Ferragosto'], [`${y}-11-01`, 'Ognissanti'], [`${y}-12-08`, 'Immacolata'],
    [`${y}-12-25`, 'Natale'], [`${y}-12-26`, 'Santo Stefano'], [`${y}-12-31`, 'San Silvestro'],
  ];
  return Object.fromEntries(list);
}
