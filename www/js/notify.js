/* Nido – avvisi: notifiche del telefono (APK) e avvisi interni all'app */
'use strict';

const Notify = {
  LN() { return window.Capacitor?.Plugins?.LocalNotifications || null; },

  async init() {
    const LN = this.LN();
    if (!LN) return;
    try {
      await LN.requestPermissions();
      await LN.registerActionTypes({ types: [{ id: 'CHORE', actions: [{ id: 'yes', title: 'Sì, fatto' }, { id: 'no', title: 'No' }] }] });
      LN.addListener('localNotificationActionPerformed', ev => {
        const x = ev.notification?.extra || {};
        if (x.kind !== 'chore') return;
        if (ev.actionId === 'yes' || ev.actionId === 'no') this.answer(x.house, x.chore, x.date, ev.actionId === 'yes');
        else setTimeout(() => this.checkPrompt(true), 800);
      });
    } catch (e) { console.warn(e); }
  },

  /* programma gli avvisi dei prossimi 7 giorni per le mansioni molto importanti */
  async reschedule() {
    const LN = this.LN(), h = Store.house;
    if (!LN || !h) return;
    try {
      const pend = await LN.getPending();
      if (pend.notifications?.length) await LN.cancel({ notifications: pend.notifications.filter(n => n.id < 900000).map(n => ({ id: n.id })) });
      if (!Local.data.settings.notif) return;
      const me = meNick(), out = [];
      const [hh, mm] = h.alertTime.split(':').map(Number);
      for (let d = 0; d < 7; d++) {
        const day = addDays(new Date(), d), ds = ymd(day);
        if (isAbsent(me, ds)) continue;
        const at = new Date(day.getFullYear(), day.getMonth(), day.getDate(), hh, mm);
        if (at <= new Date()) continue;
        const due = h.chores.filter(c => c.importance === 3 && (c.cadence === 'giornaliera' ? ds >= c.anchor : Chores.occurrencesBetween(c, ds, ds).length));
        due.forEach((c, i) => {
          if (d === 0 && Chores.status(c).state === 'done') return;
          const st = Chores.status(c, ds);
          out.push({
            id: (hashNum(c.id) % 100000) * 8 + d, title: `${h.name}: ${c.name}`,
            body: `Hai fatto “${c.name}”?` + (d === 0 && st.missed ? ` (${Chores.missedText(c, st).toLowerCase()})` : ''),
            schedule: { at, allowWhileIdle: true }, actionTypeId: 'CHORE', extra: { kind: 'chore', house: h.code, chore: c.id, date: ds },
          });
        });
      }
      out.forEach(n => n.id = n.id % 899999);
      if (out.length) await LN.schedule({ notifications: out });
    } catch (e) { console.warn('notifiche', e); }
  },

  answer(houseCode, choreId, date, yes) {
    if (Store.house?.code !== houseCode) return;
    const c0 = Store.house.chores.find(x => x.id === choreId); if (!c0) return;
    const pStart = Chores.status(c0, date).period?.start || date;
    Store.update(h => {
      const c = h.chores.find(x => x.id === choreId);
      if (yes) Chores.mark(c, date, 'done', meNick());
      else if (Chores.status(c, date).state !== 'done') Chores.mark(c, date, 'skip', meNick());
    });
    Local.data.answered[`${houseCode}|${choreId}|${pStart}`] = true;
    Local.save();
  },

  /* finestra interna “Verifica mansioni” dopo l'orario universale */
  checkPrompt(force) {
    const h = Store.house; if (!h || !Local.data.me) return;
    if (document.querySelector('.sheet-wrap.verify')) return;
    const me = meNick(), now = new Date(), today = todayStr();
    if (isAbsent(me, today)) return;
    const [hh, mm] = h.alertTime.split(':').map(Number);
    if (!force && now.getHours() * 60 + now.getMinutes() < hh * 60 + mm) return;
    const list = h.chores.filter(c => c.importance === 3).map(c => ({ c, st: Chores.status(c, today) }))
      .filter(({ c, st }) => st.state === 'todo' && !Local.data.answered[`${h.code}|${c.id}|${st.period.start}`]);
    if (!list.length) return;
    const w = openSheet(`
      <p class="muted">È l'ora del controllo delle faccende molto importanti.</p>
      ${list.map(({ c, st }) => `<div class="verify-row" data-id="${c.id}" data-p="${st.period.start}" style="--c:${c.color}">
        <div><b>${esc(c.name)}</b><small>${CADENCES[c.cadence].label}${st.missed ? ' · ⚠️ ' + Chores.missedText(c, st).toLowerCase() : ''}</small></div>
        <div class="row gap"><button class="mini-btn no" data-a="no">No, non l'ho fatto</button><button class="mini-btn ok" data-a="yes">Sì, l'ho fatto</button></div></div>`).join('')}
    `, { title: '⏰ Verifica mansioni', cls: 'verify' });
    w.classList.add('verify');
    $$('.verify-row', w).forEach(row => $$('button', row).forEach(b => b.onclick = () => {
      const yes = b.dataset.a === 'yes';
      Store.update(h => { const c = h.chores.find(x => x.id === row.dataset.id); if (yes) Chores.mark(c, today, 'done', me); else Chores.mark(c, today, 'skip', me); });
      Local.data.answered[`${h.code}|${row.dataset.id}|${row.dataset.p}`] = true; Local.save();
      row.classList.add('answered'); row.innerHTML = `<span>${yes ? '✅ Fatto, grazie!' : '📝 Segnata come non fatta: te la ricorderò.'}</span>`;
      if (yes) Sound.success();
      if (!$$('.verify-row:not(.answered)', w).length) setTimeout(() => closeSheet(w), 900);
    }));
  },

  /* avvisi tra coinquilini (es. lista della spesa) */
  checkAlerts() {
    const h = Store.house; if (!h) return;
    const me = meNick();
    const mine = h.alerts.filter(a => a.to === me && !Local.data.seenAlerts[a.id]);
    if (!mine.length) { App.updateBell(); return; }
    mine.forEach(a => {
      Local.data.seenAlerts[a.id] = Date.now();
      const LN = this.LN();
      if (LN && document.hidden) LN.schedule({ notifications: [{ id: 900000 + (hashNum(a.id) % 99999), title: `@${a.from}`, body: a.text, schedule: { at: new Date(Date.now() + 500) } }] }).catch(() => { });
    });
    Local.save();
    const a = mine[mine.length - 1];
    const w = openSheet(`<div class="alert-card">${avatarHTML(Store.memberByNick(a.from)?.avatar, 44)}<div><b>@${esc(a.from)}</b><p>${esc(a.text)}</p></div></div>
      <button class="btn primary full mt" id="al-go">🛒 Apri la lista della spesa</button>`, { title: '🔔 Avviso', cls: 'small' });
    $('#al-go', w).onclick = () => { closeSheet(w); App.goTo(3); };
    Sound.success(); App.updateBell();
  },
};
