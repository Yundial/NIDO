/* Nido – piccoli componenti di interfaccia: fogli, avvisi, conferme, avatar */
'use strict';

function toast(msg, ms = 2200) {
  $$('.toast').forEach(x => x.remove());
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t);
  requestAnimationFrame(() => t.classList.add('show'));
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, ms);
}

const sheetStack = [];
function openSheet(html, opts = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'sheet-wrap' + (opts.full ? ' full' : '');
  wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-modal', 'true');
  wrap.innerHTML = `<div class="sheet-bg"></div><div class="sheet ${opts.cls || ''}">
    <div class="sheet-grip"></div>
    ${opts.title ? `<div class="sheet-head"><h3>${opts.title}</h3><button class="icon-btn" data-close aria-label="Chiudi">✕</button></div>` : ''}
    <div class="sheet-body">${html}</div></div>`;
  document.body.appendChild(wrap);
  sheetStack.push(wrap);
  requestAnimationFrame(() => wrap.classList.add('open'));
  wrap.querySelector('.sheet-bg').addEventListener('click', () => { if (!opts.modal) closeSheet(wrap); });
  wrap.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => closeSheet(wrap)));
  wrap._onClose = opts.onClose;
  if (opts.onMount) opts.onMount(wrap.querySelector('.sheet-body'), wrap);
  Sound.tap();
  return wrap;
}
function closeSheet(wrap) {
  wrap = wrap || sheetStack[sheetStack.length - 1];
  if (!wrap) return;
  const i = sheetStack.indexOf(wrap); if (i >= 0) sheetStack.splice(i, 1);
  wrap.classList.remove('open');
  setTimeout(() => wrap.remove(), 260);
  if (wrap._onClose) wrap._onClose();
}
function closeAllSheets() { [...sheetStack].forEach(s => closeSheet(s)); }

function confirmBox(text, ok = 'Conferma', danger = false) {
  return new Promise(res => {
    const w = openSheet(`<p class="confirm-text">${text}</p>
      <div class="row gap"><button class="btn ghost grow" data-no>Annulla</button>
      <button class="btn ${danger ? 'danger' : 'primary'} grow" data-yes>${ok}</button></div>`, {
      cls: 'small', onClose: () => res(false),
    });
    w.querySelector('[data-yes]').onclick = () => { w._onClose = null; closeSheet(w); res(true); };
    w.querySelector('[data-no]').onclick = () => closeSheet(w);
  });
}
function promptBox(title, value = '', placeholder = '') {
  return new Promise(res => {
    const w = openSheet(`<input class="input" id="pb-in" value="${esc(value)}" placeholder="${esc(placeholder)}">
      <div class="row gap mt"><button class="btn ghost grow" data-no>Annulla</button><button class="btn primary grow" data-yes>OK</button></div>`, {
      title, cls: 'small', onClose: () => res(null),
    });
    const inp = w.querySelector('#pb-in'); setTimeout(() => inp.focus(), 250);
    const ok = () => { w._onClose = null; const v = inp.value.trim(); closeSheet(w); res(v || null); };
    w.querySelector('[data-yes]').onclick = ok;
    inp.onkeydown = e => { if (e.key === 'Enter') ok(); };
    w.querySelector('[data-no]').onclick = () => closeSheet(w);
  });
}

function avatarHTML(av, size = 36, extra = '') {
  if (av && av.type === 'img') return `<span class="avatar ${extra}" style="width:${size}px;height:${size}px"><img src="${av.v}" alt=""></span>`;
  return `<span class="avatar ${extra}" style="width:${size}px;height:${size}px;font-size:${Math.round(size * .6)}px">${esc(av?.v || '🙂')}</span>`;
}

/* ridimensiona un'immagine caricata (PNG, memoji…) a un piccolo quadrato */
function readImageSquare(file, size = 128) {
  return new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onload = () => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas'); c.width = c.height = size;
        const g = c.getContext('2d');
        const s = Math.min(img.width, img.height);
        g.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
        res(c.toDataURL('image/png'));
      };
      img.onerror = rej; img.src = fr.result;
    };
    fr.onerror = rej; fr.readAsDataURL(file);
  });
}

/* pressione prolungata */
function onLongPress(el, fn, ms = 450) {
  let t = null, moved = false;
  el.addEventListener('pointerdown', e => { moved = false; t = setTimeout(() => { if (!moved) { fn(e); if (navigator.vibrate) navigator.vibrate(15); } }, ms); });
  el.addEventListener('pointermove', () => { moved = true; });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => el.addEventListener(ev, () => clearTimeout(t)));
}

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch (e) {
    const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (e2) {}
    ta.remove(); return ok;
  }
}
async function shareText(title, text) {
  if (window.Capacitor?.Plugins?.Share) { try { await Capacitor.Plugins.Share.share({ title, text }); return true; } catch (e) { return false; } }
  if (navigator.share) { try { await navigator.share({ title, text }); return true; } catch (e) { return false; } }
  window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank');
  return true;
}

/* semplice markdown: **grassetto**, righe con "- " come elenco */
function miniMd(s) {
  const lines = esc(s).split('\n');
  let out = '', inList = false;
  lines.forEach(l => {
    l = l.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    if (/^\s*- /.test(l)) { if (!inList) { out += '<ul>'; inList = true; } out += '<li>' + l.replace(/^\s*- /, '') + '</li>'; }
    else { if (inList) { out += '</ul>'; inList = false; } if (l.trim()) out += '<p>' + l + '</p>'; }
  });
  if (inList) out += '</ul>';
  return out;
}

/* prima emoji (anche composta, es. 👩‍🍳 o 🇮🇹) di un testo scritto con la tastiera */
function firstEmoji(text) {
  const t = String(text || '').trim(); if (!t) return '';
  let g = t;
  if (window.Intl && Intl.Segmenter) g = [...new Intl.Segmenter('it', { granularity: 'grapheme' }).segment(t)][0].segment;
  else g = Array.from(t).slice(0, 2).join('');
  return /\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(g) ? g : '';
}
