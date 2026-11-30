/* Quest engine, part 2: everything that uses the shared database and asset store — photos per event,
   party (players), photo dates, album carousel, comments and the photo viewer. Turns itself off when the
   page runs outside Claude (no window.claude): the rest of the page still works. */
(() => {
/* ================= photos =================
   Each event (a quest, or a calendar day) is a doc fotos/<key> = {items:[{id, at}]};
   the images themselves live in the artifact's asset store.
   Storage keys (fotos/…, dia-YYYY-MM-DD, perfiles/party, eventos/fechas) keep their original Spanish
   names on purpose: renaming them would hide the photos of trips that are already published. */
const MAXW = 1600;
let db = null, assets = null;
const photoLists = {};       // key -> [{id, at}]
const chain = {};            // key -> pending write promise (one write at a time per doc)
const msgs = {};             // key -> {text, err}
const labels = {};           // key -> human label
const blocks = [];           // [{el, key()}]
const dayEl = document.getElementById('dayph');
const fileIn = document.getElementById('ph-file');
let pickKey = null;

document.querySelectorAll('.quest').forEach(q => {
  const id = q.querySelector('.q-check input')?.id; if (!id) return;
  const el = document.createElement('div'); el.className = 'ph'; el.hidden = true;
  q.querySelector(':scope > div').appendChild(el);
  labels[id] = (q.querySelector('.q-name')?.textContent || '').replace(/^\d+\s+[A-Z]{3}/, '').replace(/^(TOUR|QUEST)/, '').trim();
  blocks.push({el, key: () => id});
});
blocks.push({el: dayEl, key: () => window.__phDay || null});
window.__phDayChanged = () => render(dayEl, window.__phDay);

const urlOf = id => '/_blob/' + id;

/* ================= party: up to six players =================
   Names live in the shared doc perfiles/party; which player this device is lives in localStorage. */
const TRIP = window.TRIP || {};
const DEFAULT_AV = ['...hhhh...', '..hhhhhh..', '.hhhhhhhh.', '.hhsssshh.', '..skssks..', '..ssssss..', '..ssmmss..', '...ssss...', '....ss....', '.cccccccc.'];
const PARTY_CFG = (Array.isArray(TRIP.party) && TRIP.party.length ? TRIP.party : [{id: 'p1', name: 'Player 1', color: '#ffd23f'}]).slice(0, 6);
const PIDS = PARTY_CFG.map(p => p.id);
const PDEF = Object.fromEntries(PARTY_CFG.map(p => [p.id, {name: p.name || p.id, color: p.color || '#ffd23f'}]));
const AV = Object.fromEntries(PARTY_CFG.map(p => [p.id, Array.isArray(p.avatar) && p.avatar.length ? p.avatar : DEFAULT_AV]));
const AVPAL = Object.fromEntries(PARTY_CFG.map(p => [p.id, p.pal || {h: '#4f2a1a', c: '#2d2ba3'}]));
let party = Object.fromEntries(PIDS.map(p => [p, {...PDEF[p]}]));
const PKEY = (TRIP.id || 'quest') + '-player';
let me = null;
try { me = localStorage.getItem(PKEY); } catch (e) {}
if (!PIDS.includes(me)) me = null;
if (!me && PIDS.length === 1) me = PIDS[0];      // a single traveller never has to pick
const validP = p => PIDS.includes(p) ? p : null;
const pName = p => (party[p] && party[p].name) || '';
function avatar(p, px) {
  const rows = AV[p] || AV[PIDS[0]], n = rows.length;
  const c = document.createElement('canvas'); c.width = n; c.height = n; c.className = 'av';
  if (px) { c.style.width = px + 'px'; c.style.height = px + 'px'; }
  const pal = {s: '#f4c9a0', k: '#1a1433', m: '#c0563f', ...(AVPAL[p] || AVPAL[PIDS[0]])};
  const g = c.getContext('2d');
  rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.' && pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x, y, 1, 1); } }));
  return c;
}
const partyBox = document.getElementById('party'), partyRow = document.getElementById('party-row'), partyS = document.getElementById('party-s');
const whoDlg = document.getElementById('who'), whoRow = document.getElementById('who-row');
let editingNames = false, whoResolve = null;
if (PIDS.length === 1) document.getElementById('party-edit').textContent = '✎ NAME';
partyRow.style.setProperty('--np', PIDS.length); whoRow.style.setProperty('--np', PIDS.length);
partyRow.classList.toggle('solo', PIDS.length === 1);
{ const fl = (TRIP.flavor || {}).party; document.getElementById('party-t').textContent = 'PARTY' + (fl ? ' · ' + fl : ''); }
function counts() {
  const n = Object.fromEntries(PIDS.map(p => [p, 0]));
  Object.values(photoLists).forEach(items => items.forEach(it => { if (n[it.by] !== undefined) n[it.by]++; }));
  return n;
}
function member(p, onPick, withCount) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'pl';
  b.style.setProperty('--pc', party[p].color);
  b.setAttribute('aria-pressed', me === p ? 'true' : 'false');
  const nm = document.createElement('span'); nm.className = 'nm'; nm.textContent = pName(p);
  b.append(avatar(p), nm);
  if (withCount) { const ct = document.createElement('span'); ct.className = 'ct'; ct.textContent = '×' + withCount[p] + ' PHOTOS'; b.appendChild(ct); }
  b.addEventListener('click', () => onPick(p));
  return b;
}
function setMe(p) {
  me = p; try { localStorage.setItem(PKEY, p); } catch (e) {}
  renderParty();
}
function renderParty() {
  if (!db) { partyBox.hidden = true; return; }
  partyBox.hidden = false;
  partyS.textContent = me ? 'Playing as ' + pName(me) : 'Who\'s playing on this phone?';
  if (editingNames) return;
  const n = counts();
  partyRow.replaceChildren(...PIDS.map(p => member(p, setMe, n)));
}
document.getElementById('party-edit').addEventListener('click', e => {
  const btn = e.currentTarget;
  if (editingNames) return;
  editingNames = true; btn.hidden = true;
  partyRow.replaceChildren(...PIDS.map(p => {
    const w = document.createElement('div'); w.className = 'pl'; w.style.setProperty('--pc', party[p].color); w.style.cursor = 'default';
    const inp = document.createElement('input'); inp.className = 'pl-in'; inp.maxLength = 14; inp.value = pName(p); inp.dataset.p = p;
    inp.setAttribute('aria-label', 'Player name ' + p.slice(1));
    w.append(avatar(p), inp); return w;
  }));
  const save = document.createElement('button'); save.type = 'button'; save.className = 'btn sm'; save.textContent = 'SAVE NAMES';
  const note = document.createElement('span'); note.className = 'party-h'; 
  const wrap = document.createElement('div'); wrap.style.cssText = 'display:flex;gap:8px;align-items:center;flex-wrap:wrap'; wrap.append(save, note);
  partyRow.after(wrap);
  partyRow.querySelector('input').focus();
  save.addEventListener('click', async () => {
    const next = {};
    PIDS.forEach(p => { const v = partyRow.querySelector(`input[data-p="${p}"]`).value.replace(/\s+/g, ' ').trim().slice(0, 14); next[p] = {name: v || PDEF[p].name, color: party[p].color}; });
    save.disabled = true; save.textContent = '…';
    try {
      await db.doc('perfiles/party').set(next);
      party = next; editingNames = false; wrap.remove(); btn.hidden = false; renderAll();
    } catch (err) {
      save.disabled = false; save.textContent = 'SAVE NAMES';
      note.textContent = err && err.code === 'invalid_argument' ? 'You don\'t have permission to change the names.' : 'Could not save.';
    }
  });
  partyRow.addEventListener('keydown', ev => { if (ev.key === 'Enter') save.click(); });
});
/* resolves the current player, asking with the WHO dialog first when this device hasn't picked one */
function ensurePlayer() {
  if (me) return Promise.resolve(me);
  return new Promise(res => {
    whoResolve = res;
    whoRow.replaceChildren(...PIDS.map(p => member(p, pick => { setMe(pick); const r = whoResolve; whoResolve = null; whoDlg.close(); r && r(pick); })));
    whoDlg.showModal();
  });
}
document.getElementById('who-cancel').addEventListener('click', () => whoDlg.close());
whoDlg.addEventListener('close', () => { if (whoResolve) { const r = whoResolve; whoResolve = null; r(null); } });
/* stable pseudo-random numbers from a photo id, so each print keeps its angle */
function jitter(id, salt) { let h = 2166136261 ^ salt; for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619); return ((h >>> 0) % 1000) / 1000; }
/* draws a photo as a low-res pixel print: cover-cropped onto a tiny canvas, scaled up with pixelated rendering */
const imgCache = {};
function pixelPic(id, w, h, holder) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const draw = im => {
    const k = Math.max(w / im.naturalWidth, h / im.naturalHeight), sw = w / k, sh = h / k;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(im, (im.naturalWidth - sw) / 2, (im.naturalHeight - sh) / 2, sw, sh, 0, 0, w, h);
  };
  let im = imgCache[id];
  if (!im) { im = imgCache[id] = new Image(); im.decoding = 'async'; im.src = urlOf(id); }
  if (im.complete && im.naturalWidth) draw(im);
  else { im.addEventListener('load', () => draw(im), {once: true}); im.addEventListener('error', () => holder.classList.add('miss'), {once: true}); }
  if (im.complete && !im.naturalWidth) holder.classList.add('miss');
  return c;
}
const STEP = 4;   // angles snap to 4° steps so the stack reads as deliberate, not smooth
function pile(key, items) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'ph-pile';
  b.setAttribute('aria-label', `See ${items.length} photos`);
  const top = items.slice(-5);                 // newest on top
  top.forEach((it, j) => {
    const d = document.createElement('span'); d.className = 'pp';
    const a = Math.round(((jitter(it.id, 1) * 2 - 1) * 10) / STEP) * STEP;
    const dx = Math.round((jitter(it.id, 2) * 2 - 1) * 2) * 2, dy = Math.round((jitter(it.id, 3) * 2 - 1) * 1.5) * 2;
    d.style.cssText = `--a:${a}deg;--dx:${dx}px;--dy:${dy}px;z-index:${j + 1}`;
    d.appendChild(pixelPic(it.id, 21, 17, d)); b.appendChild(d);
  });
  const n = document.createElement('span'); n.className = 'n'; n.textContent = '×' + items.length; b.appendChild(n);
  b.addEventListener('click', () => openLb(key, items.length - 1));
  return b;
}
function render(el, key) {
  if (!db || !key) { el.hidden = true; return; }
  const items = photoLists[key] || [], m = msgs[key];
  el.replaceChildren();
  if (items.length > 2) el.appendChild(pile(key, items));
  else items.forEach((it, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ph-t';
    b.setAttribute('aria-label', 'See photo ' + (i + 1));
    b.appendChild(pixelPic(it.id, 25, 25, b));
    b.addEventListener('click', () => openLb(key, i));
    el.appendChild(b);
  });
  if (assets) {
    const a = document.createElement('button'); a.type = 'button'; a.className = 'ph-add';
    a.textContent = '+ PHOTO'; a.disabled = !!chain[key];
    a.addEventListener('click', async () => { if (!(await ensurePlayer())) return; pickKey = key; fileIn.value = ''; fileIn.click(); });
    el.appendChild(a);
  }
  if (m) { const p = document.createElement('p'); p.className = 'ph-msg' + (m.err ? ' err' : ''); p.textContent = m.text; el.appendChild(p); }
  el.hidden = !el.childElementCount;
}
const renderAll = () => { blocks.forEach(b => render(b.el, b.key())); renderDates(); renderAlbum(); renderParty(); if (window.__stageRefresh) window.__stageRefresh(); };
window.__phCount = key => (photoLists[key] || []).length;
const renderKey = key => blocks.forEach(b => { if (b.key() === key) render(b.el, key); });
const say = (key, text, err) => { if (text) msgs[key] = {text, err}; else delete msgs[key]; renderKey(key); };

async function shrink(file) {
  if (file.type === 'image/gif') return file;
  try {
    const bmp = await createImageBitmap(file, {imageOrientation: 'from-image'});
    const k = Math.min(1, MAXW / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    bmp.close && bmp.close();
    const out = await new Promise(res => c.toBlob(res, 'image/jpeg', 0.85));
    return out || file;
  } catch (e) { return file; }
}
const ERR = {too_large:'The photo is too large (max. 20 MB).', unsupported_type:'That format can\'t be uploaded; try JPG or PNG.',
  quota_or_state:'There\'s no room left for more photos on this page.', rate_limited:'Too many uploads in a row; wait a moment.',
  not_granted:'You don\'t have permission to upload photos here.', quota_exceeded:'There\'s no room left for more photos on this page.'};
const errText = e => ERR[e && e.code] || 'Could not save the photo. Please try again.';

function write(key, items) {
  const prev = chain[key] || Promise.resolve();
  const p = prev.catch(() => {}).then(() => db.collection('fotos').doc(key).set({items, label: labels[key] || key}));
  chain[key] = p;
  p.finally(() => { if (chain[key] === p) { delete chain[key]; renderKey(key); } });
  return p;
}

/* ================= photo dates =================
   Every photo belongs to a day, the same for every viewer anywhere in the world (destination time, TRIP.tz):
   the event's day (calendar day, fixed quest date, or the day picked for the quest) wins;
   otherwise the day the camera recorded in the file; otherwise the upload day at the destination. */
const TZ = TRIP.tz || 'UTC';
const tzFmt = new Intl.DateTimeFormat('sv-SE', {timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false});
const tzStamp = iso => { const d = iso ? new Date(iso) : new Date(); return isNaN(d) ? '' : tzFmt.format(d).replace(' ', 'T'); };   // 'YYYY-MM-DDTHH:MM:SS'
const tzDay = iso => tzStamp(iso).slice(0, 10);
const okDay = v => typeof v === 'string' && /^\d{4}-(1[0-2]|0[1-9])-(0[1-9]|[12]\d|3[01])$/.test(v);
const ymd = v => { const [y, m, d] = v.split('-').map(Number); return new Date(y, m - 1, d); };
const toYmd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
let eventDates = {};                             // quest id -> 'YYYY-MM-DD', shared doc eventos/fechas
function evDay(key) {
  const m = /^dia-(\d{4})-(\d\d)-(\d\d)$/.exec(key);
  if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
  if (QI[key] && QI[key].date) return QI[key].date;
  return okDay(eventDates[key]) ? ymd(eventDates[key]) : null;
}
const photoDay = (key, it) => evDay(key) || (okDay(it.day) ? ymd(it.day) : (it.at ? ymd(tzDay(it.at)) : null));
const photoTime = it => (typeof it.taken === 'string' ? it.taken : '') || tzStamp(it.at);
/* DateTimeOriginal from a JPEG's EXIF block (the resized upload loses it, so read the original file) */
async function exifTaken(file) {
  try {
    const buf = await file.slice(0, 256 * 1024).arrayBuffer(), v = new DataView(buf);
    if (v.getUint16(0) !== 0xFFD8) return null;
    let o = 2;
    while (o + 4 < v.byteLength) {
      const mk = v.getUint16(o), len = v.getUint16(o + 2);
      if (mk === 0xFFE1 && v.getUint32(o + 4) === 0x45786966) {           // 'Exif'
        const t = o + 10, le = v.getUint16(t) === 0x4949;
        const u16 = x => v.getUint16(t + x, le), u32 = x => v.getUint32(t + x, le);
        const str = (x, n) => { let s = ''; for (let i = 0; i < n - 1; i++) s += String.fromCharCode(v.getUint8(t + x + i)); return s; };
        const scan = (ifd, want) => { const n = u16(ifd); for (let i = 0; i < n; i++) { const e = ifd + 2 + i * 12; if (u16(e) === want) return e; } return null; };
        let date = null;
        const exifPtr = scan(u32(4), 0x8769);
        if (exifPtr !== null) { const e = scan(u32(exifPtr + 8), 0x9003); if (e !== null) date = str(u32(e + 8), 20); }
        if (!date) { const e = scan(u32(4), 0x0132); if (e !== null) date = str(u32(e + 8), 20); }
        const m = date && /^(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d):(\d\d)/.exec(date);
        return m ? `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}` : null;
      }
      if ((mk & 0xFF00) !== 0xFF00 || mk === 0xFFDA) break;
      o += 2 + len;
    }
  } catch (e) {}
  return null;
}

/* day picker on quests without a fixed date */
const TRIP_DAYS = (window.__trip && window.__trip.DAYS) || [];
function renderDates() {
  if (!db) return;
  document.querySelectorAll('.quest').forEach(q => {
    const id = q.querySelector('.q-check input')?.id, nm = q.querySelector('.q-name');
    if (!id || !nm || (QI[id] && QI[id].date)) return;
    if (nm.querySelector('.q-sel')) return;      // picker open: leave it alone
    nm.querySelectorAll('[data-dyn]').forEach(x => x.remove());
    const set = okDay(eventDates[id]) ? ymd(eventDates[id]) : null;
    const pick = document.createElement('button'); pick.type = 'button'; pick.className = 'q-pick'; pick.dataset.dyn = '1';
    if (set) {
      const w = document.createElement('span'); w.className = 'q-when'; w.dataset.dyn = '1';
      w.textContent = `${set.getDate()} ${(T.MO || [])[set.getMonth()] || ''}`;
      pick.textContent = '✎'; pick.setAttribute('aria-label', 'Change the day of this quest');
      nm.prepend(w, pick);
    } else {
      pick.textContent = '+ DAY'; pick.setAttribute('aria-label', 'Pick the day of this quest');
      nm.prepend(pick);
    }
    pick.addEventListener('click', () => openPicker(id, nm));
  });
}
function openPicker(id, nm) {
  nm.querySelectorAll('[data-dyn]').forEach(x => x.remove());
  const sel = document.createElement('select'); sel.className = 'q-sel'; sel.dataset.dyn = '1';
  sel.setAttribute('aria-label', 'Which day was it?');
  sel.append(new Option('Which day was it?', ''), ...TRIP_DAYS.map(d => new Option(`${(T.WD || [])[d.getDay()] || ''} ${d.getDate()} ${(T.MO || [])[d.getMonth()] || ''}`, toYmd(d))));
  sel.value = okDay(eventDates[id]) ? eventDates[id] : '';
  let done = false;
  const finish = async save => {
    if (done) return; done = true;
    const v = sel.value;
    sel.remove();
    if (save && v !== (eventDates[id] || '')) {
      const next = {...eventDates}; if (v) next[id] = v; else delete next[id];
      const prev = eventDates; eventDates = next; renderAll();
      try { await db.doc('eventos/fechas').set(next); }
      catch (e) { eventDates = prev; renderAll(); }
      return;
    }
    renderDates();
  };
  sel.addEventListener('change', () => finish(true));
  sel.addEventListener('blur', () => finish(false));
  nm.prepend(sel); sel.focus();
}

fileIn.addEventListener('change', async () => {
  const key = pickKey, files = [...fileIn.files]; if (!key || !files.length || !assets) return;
  const added = [];
  chain[key] = chain[key] || Promise.resolve();
  for (let i = 0; i < files.length; i++) {
    say(key, files.length > 1 ? `Uploading ${i + 1}/${files.length}…` : 'Uploading…');
    try {
      const taken = await exifTaken(files[i]);
      const blob = await shrink(files[i]);
      const r = await assets.upload(blob, blob.type ? undefined : {type: 'image/jpeg'});
      const ev = evDay(key), day = ev ? toYmd(ev) : (taken && okDay(taken.slice(0, 10)) ? taken.slice(0, 10) : tzDay());
      const it = {id: r.id, at: new Date().toISOString(), day};
      if (taken) it.taken = taken;
      if (me) it.by = me;
      added.push(it);
    } catch (e) { say(key, errText(e), true); if (!added.length) { delete chain[key]; renderKey(key); return; } break; }
  }
  const next = [...(photoLists[key] || []), ...added];
  photoLists[key] = next; if (!msgs[key] || !msgs[key].err) say(key, null); else renderKey(key);
  delete chain[key];
  try { await write(key, next); } catch (e) { say(key, errText(e), true); }
});


/* ================= album carousel ================= */
const T = window.__trip || {};
const QI = {};                                   // quest id -> {order, date, color, sprite, name, tag}
document.querySelectorAll('.quest').forEach((q, order) => {
  const id = q.querySelector('.q-check input')?.id; if (!id) return;
  const nm = q.querySelector('.q-name').cloneNode(true);
  const when = nm.querySelector('.q-when')?.textContent || '';
  const tag = nm.querySelector('.q-tag')?.textContent || 'QUEST';
  nm.querySelectorAll('span').forEach(x => x.remove());
  const stage = q.closest('.stage');
  QI[id] = {order, tag, name: nm.textContent.trim(), sprite: q.querySelector('canvas.sprite'),
    date: q.dataset.date && okDay(q.dataset.date) ? ymd(q.dataset.date) : null,
    color: (stage && getComputedStyle(stage).getPropertyValue('--c').trim()) || '#ffd23f'};
});
const dayOf = iso => { const d = iso ? new Date(iso) : new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
const fmt = d => `${(T.WD || [])[d.getDay()] || ''} ${d.getDate()} ${(T.MO || [])[d.getMonth()] || ''}`.trim();
const album = document.getElementById('album'), track = document.getElementById('al-track');
const chips = document.getElementById('al-chips'), empty = document.getElementById('al-empty'), count = document.getElementById('al-count');

function albumList() {
  const list = [];
  Object.keys(photoLists).forEach(key => {
    const items = photoLists[key] || [];
    let kind, info = null, date = null;
    if (/^dia-\d{4}-\d\d-\d\d$/.test(key)) { kind = 'd'; date = ymd(key.slice(4)); }
    else if (QI[key]) { kind = 'm'; info = QI[key]; date = info.date; }
    else kind = 'o';                              // photos of an event no longer on the page
    items.forEach((it, i) => list.push({key, i, it, kind, info, date: photoDay(key, it) || date || dayOf(it.at), t: photoTime(it),
      order: kind === 'm' ? info.order : kind === 'd' ? 1e4 : 2e4}));
  });
  list.sort((a, b) => a.date - b.date || a.order - b.order || a.t.localeCompare(b.t));
  return list;
}
function spriteCopy(src) {
  const c = document.createElement('canvas'); c.width = 16; c.height = 16;
  if (src) c.getContext('2d').drawImage(src, 0, 0);
  return c;
}
function card(e) {
  const f = document.createElement('figure');
  const base = T.baseOf ? T.baseOf(e.date) : null;
  const color = e.kind === 'm' ? e.info.color : (T.BC && T.BC[base]) || '#bdb7e0';
  f.className = 'al-card ' + (e.kind === 'm' ? 'm' : 'd'); f.style.setProperty('--fc', color);
  f.dataset.day = +e.date;
  const pic = document.createElement('button'); pic.type = 'button'; pic.className = 'al-pic';
  const img = document.createElement('img'); img.src = urlOf(e.it.id); img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
  img.onerror = () => pic.classList.add('miss');
  f.dataset.id = e.it.id;
  pic.appendChild(img); pic.addEventListener('click', () => openLb(e.key, e.i, true));
  if (validP(e.it.by)) { const by = document.createElement('span'); by.className = 'al-by'; by.style.setProperty('--pc', party[e.it.by].color); by.title = 'Uploaded by ' + pName(e.it.by); by.appendChild(avatar(e.it.by)); f.appendChild(by); }
  const cap = document.createElement('figcaption');
  const badge = document.createElement('span'); badge.className = 'al-badge'; badge.setAttribute('aria-hidden', 'true');
  const name = document.createElement('span'); name.className = 'al-name';
  const meta = document.createElement('span'); meta.className = 'al-meta';
  if (e.kind === 'm') {
    badge.appendChild(spriteCopy(e.info.sprite));
    name.textContent = e.info.name;
    meta.textContent = `${e.info.tag} · ${fmt(e.date)}`;
  } else {
    const b = document.createElement('b'); b.textContent = e.date.getDate();
    const sm = document.createElement('small'); sm.textContent = (T.MO || [])[e.date.getMonth()] || '';
    badge.append(b, sm);
    const where = T.BN && T.BN[base];
    name.textContent = e.kind === 'd' ? (!where ? 'Day on the road' : base === 'home' ? 'Day of ' + where : 'Day in ' + where) : 'Photo';
    meta.textContent = `DAY · ${fmt(e.date)}`;
  }
  pic.setAttribute('aria-label', `${name.textContent}, ${fmt(e.date)}`);
  const note = document.createElement('p'); note.className = 'al-note';
  { const n = noteOf(e.it); if (n) { const l = noteLine(n.p, n.t, 14); l.classList.add('wrap'); note.appendChild(l); } }
  cap.append(badge, name, meta, note); f.append(pic, cap);
  return f;
}
function renderAlbum() {
  const qa = document.getElementById('qn-album');
  if (!db) { album.hidden = true; if (qa) qa.hidden = true; return; }
  album.hidden = false; if (qa) qa.hidden = false;
  const list = albumList(), keep = track.scrollLeft;
  const frag = document.createDocumentFragment(), days = [];
  let last = null;
  list.forEach(e => {
    const k = +e.date;
    if (k !== last) {
      last = k; days.push({k, d: e.date, n: 0});
      const sep = document.createElement('div'); sep.className = 'al-sep'; sep.dataset.day = k; sep.setAttribute('aria-hidden', 'true');
      sep.innerHTML = `<span class="wd"></span><span class="dn"></span><span class="mo"></span>`;
      sep.children[0].textContent = (T.WD || [])[e.date.getDay()] || ''; sep.children[1].textContent = e.date.getDate(); sep.children[2].textContent = (T.MO || [])[e.date.getMonth()] || '';
      frag.appendChild(sep);
    }
    days[days.length - 1].n++;
    frag.appendChild(card(e));
  });
  track.replaceChildren(frag); track.scrollLeft = keep;
  empty.hidden = list.length > 0; track.hidden = !list.length;
  count.innerHTML = list.length ? `<b>${list.length}</b> ${list.length === 1 ? 'photo' : 'photos'} · <b>${days.length}</b> ${days.length === 1 ? 'day' : 'days'}` : '';
  chips.replaceChildren(...days.map(x => {
    const c = document.createElement('button'); c.type = 'button'; c.className = 'al-chip'; c.dataset.day = x.k;
    c.style.setProperty('--c', (T.BC && T.BC[T.baseOf ? T.baseOf(x.d) : '']) || '#bdb7e0');
    c.textContent = `${x.d.getDate()} ${(T.MO || [])[x.d.getMonth()] || ''}`;
    const sm = document.createElement('small'); sm.textContent = '×' + x.n; c.appendChild(sm);
    c.addEventListener('click', () => { const t = track.querySelector(`.al-sep[data-day="${x.k}"]`); if (t) track.scrollTo({left: t.offsetLeft - track.offsetLeft - 6, behavior: 'smooth'}); });
    return c;
  }));
  syncChip();
}
function syncChip() {
  const x = track.scrollLeft + track.offsetLeft + 40;
  let day = null;
  for (const el of track.children) { if (el.offsetLeft <= x) day = el.dataset.day; else break; }
  chips.querySelectorAll('.al-chip').forEach(c => {
    const on = c.dataset.day === day; c.setAttribute('aria-current', on ? 'true' : 'false');
    if (on && chips.scrollWidth > chips.clientWidth) chips.scrollLeft = Math.max(0, c.offsetLeft - chips.offsetLeft - 20);
  });
}
let ticking = false;
track.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; syncChip(); }); } }, {passive: true});
const stepBy = dir => { const c = track.querySelector('.al-card'); track.scrollBy({left: dir * ((c ? c.offsetWidth : 260) + 18), behavior: 'smooth'}); };
document.getElementById('al-prev').addEventListener('click', () => stepBy(-1));
document.getElementById('al-next').addEventListener('click', () => stepBy(1));
track.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); stepBy(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); stepBy(-1); } });

/* photo comments: one per photo, written only by the player who uploaded it (20 words / 140 characters) */
const NOTE_W = 20, NOTE_C = 140;
const ownerOf = it => validP(it && it.by);              // photos from before the party have no owner: anyone may comment
const canEdit = it => { const o = ownerOf(it); return !o || o === me; };
const noteOf = it => { const n = notesOf(it), o = ownerOf(it); return o ? (n[o] ? {p: o, t: n[o]} : null) : (PIDS.map(p => n[p] ? {p, t: n[p]} : null).find(Boolean) || null); };
const words = t => (t.trim().match(/\S+/g) || []).length;
function clip(t) {
  if (typeof t !== 'string') return '';
  t = t.replace(/\s+/g, ' ').trim();
  const w = t.match(/\S+/g) || [];
  if (w.length > NOTE_W) t = w.slice(0, NOTE_W).join(' ');
  return t.slice(0, NOTE_C);
}
/* {p1: text, ...}; also reads the earlier single-comment shape (note / noteBy) */
function notesOf(it) {
  const out = {}, tidy = t => (typeof t === 'string' ? t.replace(/\s+/g, ' ').trim().slice(0, 140) : '');
  if (it && it.notes && typeof it.notes === 'object') PIDS.forEach(p => { const t = tidy(it.notes[p]); if (t) out[p] = t; });
  else if (it && tidy(it.note)) out[validP(it.noteBy) || 'p1'] = tidy(it.note);
  return out;
}
function noteLine(p, text, px) {
  const d = document.createElement('span'); d.className = 'nl';
  const who = document.createElement('b'); who.style.color = party[p].color; who.textContent = pName(p) + ' ';
  d.append(avatar(p, px), who, text);
  return d;
}
const lbNote = document.getElementById('lb-note');
let editing = null;                              // photo id being edited
function renderNote(it) {
  if (!db) { lbNote.hidden = true; return; }
  if (editing === it.id) return;                 // keep the open editor through live updates
  editing = null; lbNote.hidden = false; lbNote.replaceChildren();
  const n = noteOf(it), o = ownerOf(it), list = document.createElement('div'); list.className = 'nlist';
  if (n) list.appendChild(noteLine(n.p, n.t, 16));
  else { const none = document.createElement('p'); none.className = 'none'; none.textContent = 'No comment yet.'; list.appendChild(none); }
  const row = document.createElement('div'); row.className = 'row';
  const hint = document.createElement('span'); hint.className = 'cnt';
  row.appendChild(hint);
  if (!me && o) {
    hint.textContent = '';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sm alt'; b.textContent = 'PICK PLAYER';
    b.addEventListener('click', async () => { if (await ensurePlayer()) showLb(); });
    row.appendChild(b);
  } else if (canEdit(it)) {
    hint.textContent = '';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sm alt';
    b.textContent = n ? '✎ EDIT' : '✎ COMMENT';
    b.addEventListener('click', async () => { if (await ensurePlayer()) { if (canEdit(it)) openEditor(it); else showLb(); } });
    row.appendChild(b);
  } else {
    if (!n) { lbNote.hidden = true; return; }   // someone else's photo without a comment: nothing to show
  }
  lbNote.append(list, row);
}
function openEditor(it) {
  editing = it.id; lbNote.replaceChildren();
  const ta = document.createElement('textarea'); ta.maxLength = NOTE_C; ta.rows = 3;
  ta.placeholder = 'Your comment'; ta.value = clip((noteOf(it) || {}).t); ta.setAttribute('aria-label', 'Your comment on the photo');
  ta.style.borderColor = party[me].color;
  const row = document.createElement('div'); row.className = 'row';
  const cnt = document.createElement('span'); cnt.className = 'cnt';
  const btns = document.createElement('span'); btns.style.cssText = 'display:flex;gap:8px';
  const cancel = document.createElement('button'); cancel.type = 'button'; cancel.className = 'btn sm alt'; cancel.textContent = 'CANCEL';
  const save = document.createElement('button'); save.type = 'button'; save.className = 'btn sm'; save.textContent = 'SAVE';
  const err = document.createElement('p'); err.className = 'err'; err.hidden = true;
  let lastOk = ta.value;
  const upd = e => {
    if (words(ta.value) > NOTE_W) {
      // a paste gets cut at the limit; typing past it is simply refused
      ta.value = e && e.inputType === 'insertFromPaste' ? (ta.value.match(new RegExp('^(\\s*\\S+){' + NOTE_W + '}')) || [lastOk])[0] : lastOk;
    }
    lastOk = ta.value;
    const n = words(ta.value); cnt.textContent = n >= NOTE_W ? 'LIMIT REACHED' : ''; cnt.classList.toggle('full', n >= NOTE_W);
  };
  ta.addEventListener('input', upd);
  ta.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); save.click(); } if (e.key === 'Escape') { e.preventDefault(); cancel.click(); } });
  cancel.addEventListener('click', () => { editing = null; const now = (photoLists[cur.key] || []).find(x => x.id === it.id) || it; renderNote(now); });
  save.addEventListener('click', async () => {
    const key = cur.key, note = clip(ta.value);
    const next = (photoLists[key] || []).map(x => {
      if (x.id !== it.id) return x;
      if (!canEdit(x)) return x;
      const y = {...x};
      delete y.note; delete y.noteBy;
      if (note) y.notes = {[ownerOf(x) || me]: note}; else delete y.notes;
      return y;
    });
    save.disabled = cancel.disabled = true; save.textContent = '…';
    try {
      await write(key, next); photoLists[key] = next; editing = null;
      renderAll(); showLb();
    } catch (e) {
      save.disabled = cancel.disabled = false; save.textContent = 'SAVE';
      err.hidden = false;
      err.textContent = e && e.code === 'invalid_argument' ? 'You don\'t have permission to comment on this page.' : 'Could not save. Please try again.';
    }
  });
  btns.append(cancel, save); row.append(cnt, btns);
  lbNote.append(ta, row, err); upd(); ta.focus();
}

/* lightbox */
const lb = document.getElementById('lb'), lbImg = document.getElementById('lb-img'), lbCap = document.getElementById('lb-cap');
const lbDel = document.getElementById('lb-del'), lbPrev = document.getElementById('lb-prev'), lbNext = document.getElementById('lb-next');
let cur = null, armed = false;
function showLb() {
  const items = photoLists[cur.key] || [];
  if (!items.length) { lb.close(); return; }
  cur.i = Math.max(0, Math.min(cur.i, items.length - 1));
  const it = items[cur.i];
  lbImg.src = urlOf(it.id);
  const pd = photoDay(cur.key, it), when = pd ? pd.toLocaleDateString('en', {day: 'numeric', month: 'short'}) : '';
  /* opened from the album: the counter and ◀ ▶ run through the whole album, crossing days and attractions */
  const L = cur.album ? albumList() : null, pos = L ? L.findIndex(e => e.it.id === it.id) : -1;
  if (L && pos >= 0) {
    const e = L[pos], lab = document.createElement('b');
    lab.style.cssText = 'font-weight:400;color:var(--paper)';
    lab.textContent = (e.kind === 'm' ? e.info.name : 'Day ' + fmt(e.date)) + ' · ';
    lbCap.replaceChildren(lab, `${pos + 1}/${L.length} · `);
  } else lbCap.replaceChildren(`${cur.i + 1}/${items.length} · `);
  if (validP(it.by)) { lbCap.append(avatar(it.by, 16), ' '); const n = document.createElement('span'); n.style.color = party[it.by].color; n.textContent = pName(it.by); lbCap.append('uploaded by ', n, when ? ' · ' + when : ''); }
  else lbCap.append(when || '');
  lbPrev.hidden = lbNext.hidden = (L && pos >= 0 ? L.length : items.length) < 2;
  lbDel.hidden = !assets || !canEdit(it); armed = false; lbDel.textContent = 'DELETE';
  if (editing && editing !== it.id) editing = null;
  renderNote(it);
}
function openLb(key, i, album) { cur = {key, i, album: !!album}; editing = null; showLb(); if (!lb.open) lb.showModal(); }
function step(dir) {
  const items = photoLists[cur.key] || [];
  if (cur.album) {
    const L = albumList(), id = items[cur.i] && items[cur.i].id, pos = L.findIndex(e => e.it.id === id);
    if (L.length && pos >= 0) { const e = L[(pos + dir + L.length) % L.length]; cur.key = e.key; cur.i = e.i; showLb(); return; }
  }
  const n = items.length; if (!n) return;
  cur.i = (cur.i + dir + n) % n; showLb();
}
lbPrev.addEventListener('click', () => step(-1));
lbNext.addEventListener('click', () => step(1));
/* swipe left / right on the photo */
let tx = null, ty = null;
lbImg.addEventListener('touchstart', e => { const t = e.touches[0]; tx = t.clientX; ty = t.clientY; }, {passive: true});
lbImg.addEventListener('touchend', e => {
  if (tx === null) return;
  const t = e.changedTouches[0], dx = t.clientX - tx, dy = t.clientY - ty; tx = ty = null;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
}, {passive: true});
document.getElementById('lb-close').addEventListener('click', () => lb.close());
lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
lb.addEventListener('close', () => {
  editing = null;
  if (cur && cur.album) {
    const it = (photoLists[cur.key] || [])[cur.i], c = it && track.querySelector(`.al-card[data-id="${it.id}"]`);
    if (c) track.scrollTo({left: c.offsetLeft - track.offsetLeft - 6});
  }
});
lb.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') lbPrev.click(); if (e.key === 'ArrowRight') lbNext.click(); });
lbDel.addEventListener('click', async () => {
  if (!armed) { armed = true; lbDel.textContent = 'SURE?'; return; }
  const key = cur.key, items = photoLists[key] || [], gone = items[cur.i]; if (!gone || !canEdit(gone)) return;
  let nb = null;
  if (cur.album) { const L = albumList(), pos = L.findIndex(e => e.it.id === gone.id); nb = L[pos + 1] || L[pos - 1] || null; if (nb && nb.it.id === gone.id) nb = null; }
  const next = items.filter(x => x !== gone);
  photoLists[key] = next; renderAll();
  if (nb) { cur.key = nb.key; cur.i = Math.max(0, (photoLists[nb.key] || []).findIndex(x => x.id === nb.it.id)); }
  if (cur.album && !nb) lb.close(); else showLb();
  try { await write(key, next); await assets.delete(gone.id).catch(() => {}); }
  catch (e) { say(key, errText(e), true); }
});

/* wiring */
(async () => {
  try { db = await window.claude?.use?.('db'); } catch (e) { db = null; }
  if (!db) return;
  try { assets = await window.claude.use('assets'); } catch (e) { assets = null; }
  renderAll();
  db.doc('perfiles/party').onSnapshot(d => {
    const v = d.exists ? d.data() : null;
    party = {};
    PIDS.forEach(p => { const x = v && v[p]; party[p] = {name: (x && typeof x.name === 'string' && x.name.trim().slice(0, 14)) || PDEF[p].name, color: PDEF[p].color}; });
    renderAll(); if (lb.open && cur) showLb();
  }, () => {});
  db.doc('eventos/fechas').onSnapshot(d => {
    const v = d.exists ? d.data() : null, next = {};
    if (v) Object.keys(v).forEach(k => { if (QI[k] && okDay(v[k])) next[k] = v[k]; });
    eventDates = next; renderAll(); if (lb.open && cur) showLb();
  }, () => {});
  db.collection('fotos').onSnapshot(snap => {
    snap.docs.forEach(d => { if (!chain[d.id]) { const v = d.data(); photoLists[d.id] = Array.isArray(v && v.items) ? v.items.filter(x => x && typeof x.id === 'string' && /^[0-9a-f]{32}$/.test(x.id)) : []; } });
    snap.docChanges().forEach(c => { if (c.type === 'removed' && !chain[c.doc.id]) delete photoLists[c.doc.id]; });
    renderAll();
    if (lb.open && cur) showLb();
  }, () => {});
})();
})();
