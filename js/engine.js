/* Quest engine, part 1: builds the page from window.TRIP (trip.js) — hero, stats, stages, sprites,
   animated map with languages and place bubbles, calendar, countdown, mission checkboxes, stage toggles. */
(() => {
/* =====================================================================
   QUEST ENGINE · builds the page from window.TRIP (trip.js)
   Everything trip-specific comes from TRIP; nothing below names a place.
   ===================================================================== */
const TRIP = window.TRIP;
const app = document.getElementById('app');
const fail = msg => { app.replaceChildren(); const w = document.createElement('div'); w.className = 'win'; w.style.marginTop = '20px'; const p = document.createElement('p'); p.textContent = msg; w.appendChild(p); app.appendChild(w); };
if (!TRIP || !Array.isArray(TRIP.stages)) { fail('Trip configuration not found (trip.js).'); return; }
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const tx = v => v == null ? '' : typeof v === 'string' ? v : (v.en ?? Object.values(v)[0] ?? '');
const MO = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'], WD = ['SUN','MON','TUE','WED','THU','FRI','SAT'];
const ymd = v => { const [y, m, d] = String(v).split('-').map(Number); return new Date(y, m - 1, d); };
const toYmd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const badgeOf = v => { const d = ymd(v); return `${d.getDate()} ${MO[d.getMonth()]}`; };
const START = ymd(TRIP.start), END = ymd(TRIP.end);
const NDAYS = Math.round((END - START) / 864e5) + 1;
if (!(NDAYS > 0)) { fail('Check start and end in trip.js: the trip has no days.'); return; }
const DAYS = Array.from({length: NDAYS}, (_, i) => new Date(START.getFullYear(), START.getMonth(), START.getDate() + i));
const KEYP = TRIP.id || 'quest';
const STAGES = TRIP.stages;
const QUESTS_ALL = STAGES.flatMap(s => (s.quests || []).map(q => ({...q, stage: s.id})));
const warn = (...a) => console.warn('[trip.js]', ...a);

/* ================= build the page ================= */
document.title = TRIP.title || document.title;
$('kicker').textContent = (TRIP.hero || {}).kicker || '';
$('h1-big').textContent = (TRIP.hero || {}).big || '';
$('h1-sub').textContent = (TRIP.hero || {}).sub || '';
document.querySelectorAll('[data-flavor]').forEach(e => { e.textContent = (TRIP.flavor || {})[e.dataset.flavor] || ''; });

/* stats */
{
  const dl = $('stats');
  const val = v => v === 'days' ? NDAYS : v === 'nights' ? NDAYS - 1 : v === 'bases' ? STAGES.filter(s => s.kind !== 'bonus').length
    : v === 'tours' ? QUESTS_ALL.filter(q => q.tour).length : v;
  (TRIP.stats || []).forEach(([label, v]) => {
    const d = el('div'), dt = el('dt', null, label), dd = el('dd');
    if (v === 'quests') { dd.append(el('span', null, '0'), el('small')); dd.firstChild.id = 'qdone'; dd.lastChild.append('/', el('span', null, '0')); dd.lastChild.lastChild.id = 'qtotal'; }
    else dd.textContent = val(v);
    d.append(dt, dd); dl.appendChild(d);
  });
  dl.style.setProperty('--n', Math.min(6, Math.max(1, (TRIP.stats || []).length)));
}

/* stages + quests */
const spriteCv = (name, cls = 'sprite') => { const c = el('canvas', cls); c.dataset.sprite = name || ''; c.width = 16; c.height = 16; c.setAttribute('aria-hidden', 'true'); return c; };
{
  const host = $('stages'), fin = $('finale');
  STAGES.forEach(s => {
    const a = el('article', 'win stage'); a.id = s.id; a.style.setProperty('--c', s.color || '#ffd23f');
    const head = el('header', 'st-head'), tt = el('div', 'st-title');
    tt.appendChild(el('p', 'st-tag', tx(s.tag)));
    const h3 = el('h3'); if (s.jp) h3.appendChild(el('span', 'jp', s.jp)); h3.append(s.name || s.id); tt.appendChild(h3);
    const dt = el('p', 'st-date'); dt.appendChild(el('b', null, tx(s.when))); if (tx(s.detail)) dt.append(' · ' + tx(s.detail)); tt.appendChild(dt);
    head.append(spriteCv(s.sprite), tt); a.appendChild(head);
    if (s.text) a.appendChild(el('p', null, s.text));
    if (s.tip) a.appendChild(el('p', 'tip', s.tip));
    if (s.chips && s.chips.length) { const ul = el('ul', 'chips'); s.chips.forEach(c => ul.appendChild(el('li', null, c))); a.appendChild(ul); }
    if (s.quests && s.quests.length) {
      const ul = el('ul', 'quests');
      s.quests.forEach(q => {
        const li = el('li', 'quest'); if (q.date) li.dataset.date = q.date;
        const body = el('div'), nm = el('p', 'q-name');
        if (q.date) nm.appendChild(el('span', 'q-when', badgeOf(q.date)));
        nm.appendChild(el('span', 'q-tag' + (q.tour ? '' : ' side'), q.tour ? 'TOUR' : 'QUEST'));
        nm.append(q.jp ? `${q.jp} · ${q.name}` : q.name);
        body.appendChild(nm);
        if (q.desc) body.appendChild(el('p', 'q-desc', q.desc));
        if (q.link && /^https?:\/\//.test(q.link.href || '')) { const l = el('a', 'q-link', q.link.text || q.link.href); l.href = q.link.href; l.target = '_blank'; l.rel = 'noopener'; body.appendChild(l); }
        const lab = el('label', 'q-check'), inp = el('input'); inp.type = 'checkbox'; inp.id = q.id;
        lab.append(inp, el('span', 'box'), 'OK');
        li.append(spriteCv(q.sprite), body, lab); ul.appendChild(li);
      });
      a.appendChild(ul);
    }
    host.insertBefore(a, fin);
  });
  const F = TRIP.finale || {};
  fin.replaceChildren(spriteCv(F.sprite || 'plane'), el('p', 'clear', 'GAME CLEAR'));
  if (F.jp) { const p = el('p'); p.appendChild(el('span', 'jp', F.jp)); fin.appendChild(p); }
  if (F.line) fin.appendChild(el('p', null, F.line));
  if (F.note) fin.appendChild(el('p', 'note', F.note));
}

/* ================= sprites ================= */
const PAL = {k:'#1a1433',K:'#07061a',w:'#fffaf0',n:'#f4ecd8',r:'#e8432f',R:'#9c2a24',y:'#ffd23f',o:'#ff8c42',
  b:'#a0592e',B:'#4f2a1a',g:'#7fd16a',G:'#2e7d4f',c:'#a6ecf3',C:'#2f6fd6',p:'#ffc4d4',P:'#ff6f91',s:'#c3c9d9',S:'#6b7290',v:'#cdb8ff',V:'#5b3fc4'};
const SPR = {
  plane:["................","................","......kk........","......kwk.......",".......kwk......","kk......kwk.....",
    "kwk..kkkkwwkkk..","kwwkkwwwwwwwwwkk","kwwwwCwCwCwCwwwk",".kkkkkkkwwwkkkk.","........kwk.....",".......kwk......",
    "......kwk.......","......kk........","................","................"],
  ramen:["................","..........b...b.",".........b...b..","........b...b...",".......b...b....",".kkkkkkkkkkkkkk.",
    "kwnnnnyynnnGgnwk","knnyyynnnggnnbnk",".krrrrrrrrrrrrk.",".krwrrwrrwrrwrk.","..krrrrrrrrrrk..","...krrrrrrrrk...",
    "....kkkkkkkk....",".....kRRRRk.....",".....kkkkkk.....","................"],
  onsen:["................","...w....w....w..","..w....w....w...","...w....w....w..","..w....w....w...","...w....w....w..",
    "................",".kkkkkkkkkkkkkk.",".kcCcCcCcCcCcCk.",".kCCCCCCCCCCCCk.","..kCCCCCCCCCCk..","..kCCCCCCCCCCk..",
    "...kCCCCCCCCk...","....kkkkkkkk....","................","................"],
  onsen2:["................","..w....w....w...","...w....w....w..","..w....w....w...","...w....w....w..","..w....w....w...",
    "................",".kkkkkkkkkkkkkk.",".kCcCcCcCcCcCck.",".kCCCCCCCCCCCCk.","..kCCCCCCCCCCk..","..kCCCCCCCCCCk..",
    "...kCCCCCCCCk...","....kkkkkkkk....","................","................"],
  peach:["................","......G.........",".....GgG..GG....","....GggGkGggG...",".....GG.k.GG....","......kkkkk.....",
    "....kkPppppkk...","...kPPpppppnnk..","..kPPPppppppnk..","..kPPPPpppppnk..","..kPPPPPppppppk.","..kPPPPPPpppppk.",
    "...kPPPPPPpppk..","....kkPPPPPkk...","......kkkkk.....","................"],
  castle:["......y..y......",".....kRRRRk.....","....kRRRRRRk....",".....kwkkwk.....",".....kwwwwk.....","...kkRRRRRRkk...",
    "..kRRRRRRRRRRk..","....kwkwwkwk....","....kwwwwwwk....",".kkkRRRRRRRRkkk.","kRRRRRRRRRRRRRRk","..kwwkwwwwkwwk..",
    "..kwwwwwwwwwwk..",".kSSSSSSSSSSSSk.","kSsSSsSSsSSsSSSk","kkkkkkkkkkkkkkkk"],
  tower:[".......kk.......",".......rr.......",".......rr.......","......krrk......","......kwwk......","......krrk......",
    ".....kyyyyk.....",".....krwwrk.....",".....krkkrk.....","....krk..krk....","....kwk..kwk....","...kyyyyyyyyk...",
    "...krk....krk...","..kwk......kwk..","..krk......krk..",".kkk........kkk."],
  torii:["................",".kkkkkkkkkkkkkk.","krrrrrrrrrrrrrrk",".kkkkkkkkkkkkkk.","...krk.kk.krk...",".kkkkkkkkkkkkkk.",
    ".krrrrrrrrrrrrk.",".kkkrkkkkkkrkkk.","...krk....krk...","...krk....krk...","...krk....krk...","...krk....krk...",
    "...krk....krk...","..kkkkk..kkkkk..","..kSSSk..kSSSk..","..kkkkk..kkkkk.."],
  daruma:["................","......kkkk......","....kkrrrrkk....","...krrrrrrrrk...","..krrwwwwwwrrk..","..krwwwwwwwwrk..",".krrwkkwwkkwrrk.",".krrwwwwwwwwrrk.",".krrrwwkkwwrrrk.",".krrrrwwwwrrrrk.",".kRrrrrrrrrrrRk.",".kRryyrrrryyrRk.","..kRrrrrrrrrRk..","...kRRRRRRRRk...","....kkkkkkkk....","................"],
  fuji:["................","................","................","......wwww......",".....wwwwww.....","....wwvwwvww....","...vVwVVwVwVv...","..VVVVVVVVVVVV..",".VVVVVVVVVVVVVV.","VVVVVVVVVVVVVVVV","VVVVVVVVVVVVVVVV","VVVVVVVVVVVVVVVV",".rr.o..rr..o.rr.","rrrooorrrroorrrr","RRRRRRRRRRRRRRRR","................"],
  bike:["................","................","................","................","...........sss..","...BBB.....r.k..","....r......r....","....rrrrrrrr....",".....r....rr....","..sss.r..r.sss..",".s...sr.r.s.r.s.","s..yrrry.s..y..s",".s...s....s...s.","..sss......sss..","................","................"],
  boat:["................","..cw............","..wc............","..cw............","..wc......k.....","..cw......kr....",
    "..wc......krr...",".wcww.....k.....","wcwcww.kkkkkkkkk","CCCCCCCkbbbbbbbk","CcCCCCCCkbbbbbkC","CCCCcCCCCkkkkkCC",
    "CCCCCCCcCCCCcCCC","CcCCCCCCCCCCCCCC","................","................"],
  volcano:["................","......w..w......",".....w..w.......","......w..w......",".....w..w.......","................",
    ".....kkkkkk.....","....kbBBBBbk....","...kbbbbbbbbk...","..kbbbGbbbbbbk..",".kGbbGGGbbbGGbk.","kGGGGGGGGGGGGGGk",
    "kGgGGGgGGGGgGGGk","kkkkkkkkkkkkkkkk","................","................"],
  lake:["................","................","...k............","..kwk......k....",".kwSSk....kwk...","kSSSSSk..kSSSk..",
    "SSSSSSSkkSSSSSk.","SSSSSSSSSSSSSSSk","GGGgGGGGGGgGGGGG","CCCCCCCCCCCCCCCC","CcwCCCCCCCcwCCCC","CCCCCcwCCCCCCCCC",
    "CCCCCCCCCCCCCcwC","CCCCCCCCCCCCCCCC","................","................"],
  pad:["................","................","................","..kkkkkkkkkkkk..",".kssssssssssssk.","ksssSssssssssrsk",
    "kssSSSsSSsSsrsrk","ksssSssssssssrsk","kssssssssssssssk","kssssskkkkkssssk",".kssk.....kssssk",".kkk.......kkkk.",
    "................","................","................","................"],
  reclining:["................","................","................","................","................","..kk............",
    ".kyyk...........","kyyyykkkkkkkk...","kyoyyyyyyyyyykk.","kyyyyyyyyyyyyyyk",".kkyyyoyyyyyyyyk","...kyyyyyyyyykyk",
    "kkkkkkkkkkkkkkkk","kRRRRRRRRRRRRRRk","kkkkkkkkkkkkkkkk","................"],
  otorii:[".kkkkkkkkkkkkkk.","krrrrrrrrrrrrrrk",".kkkkkkkkkkkkkk.","...krk.kk.krk...",".kkkkkkkkkkkkkk.",".krrrrrrrrrrrrk.",
    ".kkkrkkkkkkrkkk.","...krk....krk...","...krk....krk...","...krk....krk...","CCCkrkCCCCkrkCCC","CcCkRkCCcCkRkCcC",
    "CCCCRCCCCCCRCCCC","CCcCCCCcCCCCCCcC","CCCCCCCCCcCCCCCC","CcCCCCCCCCCCCcCC"],
  wheel:["......ssss......","....ssPrrPss....","...s...r....s...","..s.r..r..r..s..","..P..r.r.r...P..",".s....rrr.....s.",
    ".srrrrryrrrrrrs.",".s....rrr.....s.","..P..r.r.r...P..","..s.r..r..r..s..","...s...r....s...","....ssPrrPss....",
    "......sys.......",".....s.y.s......","....s..y..s.....","CCCCCCCCCCCCCCCC"],
  arcade:["...kkkkkkkkkk...","...kPPPPPPPPk...","...kPyyyyyyPk...","...kkkkkkkkkk...","...kVkkkkkkVk...","...kVkCcCCkVk...",
    "...kVkCCcCkVk...","...kVkCCCCkVk...","...kVkkkkkkVk...","..kVVVVVVVVVVk..","..kVrVVVVyVrVk..","...kVVVVVVVVk...",
    "...kVVVsVVVVk...","...kVVVsVVVVk...","...kVVVVVVVVk...","...kkkkkkkkkk..."],
  towers:["......k.........",".....kSk........",".....kSk...kk...","....kSySk..kSk..","....kSSSk..kSk..","....kSySk.kSySk.",
    "..kkkSSSk.kSSSk.","..kSkSySk.kSySk.","..kykSSSkkkSSSk.","..kSkSySkSkSySk.","..kykSSSkykSSSk.","..kSkSySkSkSySk.",
    "..kykSSSkykSSSk.","..kSkSySkSkSySk.","PPPPPPPPPPPPPPPP","kkkkkkkkkkkkkkkk"],
  hachiko:["................","...kk.kk........","...kbkkbk.......","..kbbbbbbk......","..kbkbbbbk......",".kBbbbbbbk......",
    "..kknnbbbk......","....knnbbbk.....","....knnbbbbk..kk","....knnbbbbbk.kbk","....knnbbbbbbkbk.","....kbbbbbbbbbk..",
    "....kbkbbbbbbbk..","....kbkbbkbbbbk..","....kkkkkkkkkkk..","SSSSSSSSSSSSSSSS"],
  steak:["................","................","................","....kkkkkkk.....","..kkPPPPPPPkk...",".kPPPwPPpPPPPk..",
    ".kPpPPPPwPPPPPk.","kPPwPPpPPPPPwPk.","kPPPPPPwPPpPPPk.",".kPPpPPPPPPPPk..","..kkPPPPPPPkk...","sssssskkkkksssss",
    ".ssssssssssssss.","..ssssssssssss..","................","................"],
  pagoda:[".......kk.......",".......yy.......",".......yy.......","....kkkkkkkk....",".....krrrrk.....","...kkkkkkkkkk...",
    "....krrwwrrk....","..kkkkkkkkkkkk..","...krrrwwrrrk...",".kkkkkkkkkkkkkk.","..krrrrwwrrrrk..","kkkkkkkkkkkkkkkk",
    "..krrrrwwrrrrk..","..krrrrwwrrrrk..",".kSSSSSSSSSSSSk.","kkkkkkkkkkkkkkkk"],
  deer:["................",".B.B............",".BBB............","..B.............","..kbk...........",".kbbbk..........",
    "kkbbbk..........","..kbbk..........","..kbbbkkkkkkkk..","..kbbbbnbbnbbbk.","...kbbbbbbbnbbk.","...kbbnbbbbbbbk.",
    "....kbbbbbbbbk..","....kb.kb.kb.kb.","....kb.kb.kb.kb.","....kk.kk.kk.kk."],
  port:["................",".......kk.......","......krrk......",".....kwwwwk.....","......krrk......","......krrk......",
    ".......rr.......",".......rr.......","......krrk......","......krrk......",".....krrrrk.....",".....krwwrk.....",
    "....krrrrrrk....","...kkkkkkkkkk...","CCCCCCCCCCCCCCCC","CcCCCCCcCCCCCCcC"],
  buddha:["................","......kkkk......",".....kGgGgk.....","....kGgGgGgk....","....kGGGGGGk....","...kkGkGGkGkk...",
    "...kGGGGGGGGk...","...kkGGkkGGkk...",".....kGGGGk.....","...kkGGGGGGkk...","..kGGGGggGGGGk..",".kGGGGgGGgGGGGk.",
    ".kGGGkkggkkGGGk.","kGGGGGGGGGGGGGGk","kSSSSSSSSSSSSSSk","kkkkkkkkkkkkkkkk"],
};
const VARIANT = {
  'castle-osaka': ['castle',{R:'#3fa37a'}],
  'castle-himeji':['castle',{R:'#8a93a8'}],
  'castle-kuma':  ['castle',{R:'#3a3550',w:'#5a5274'}],
  'onsen-k':      ['onsen',{C:'#5b3fc4',c:'#cdb8ff'}],
  'buddha':       ['buddha',{G:'#4f8a78',g:'#8cc4ae'}],
};
Object.assign(SPR, TRIP.sprites || {});
Object.assign(VARIANT, TRIP.spriteVariants || {});
function paint(ctx, rows, ox, oy, over) {
  for (let y = 0; y < rows.length; y++) {
    const r = rows[y];
    for (let x = 0; x < r.length; x++) {
      const ch = r[x];
      if (ch === '.') continue;
      ctx.fillStyle = (over && over[ch]) || PAL[ch];
      ctx.fillRect(ox + x, oy + y, 1, 1);
    }
  }
}
const animated = [];
document.querySelectorAll('canvas.sprite').forEach(cv => {
  const name = cv.dataset.sprite;
  const [base, over] = VARIANT[name] || [name, null];
  cv.width = 16; cv.height = 16;
  const ctx = cv.getContext('2d');
  if (!SPR[base]) { console.warn('[trip.js] unknown sprite:', name); return; }
  paint(ctx, SPR[base], 0, 0, over);
  if (base === 'onsen') animated.push({ctx, over});
});
if (!reduce && animated.length) {
  let f = 0;
  setInterval(() => {
    f ^= 1;
    animated.forEach(a => { a.ctx.clearRect(0,0,16,16); paint(a.ctx, f ? SPR.onsen2 : SPR.onsen, 0, 0, a.over); });
  }, 450);
}

/* ================= hero scene ================= */
const scene = document.getElementById('scene');
const sx = scene.getContext('2d');
const SW = 160, SH = 96;
const SKY = ['#1a1240','#22144c','#2e1858','#3f1c60','#561f63','#732460','#952c58','#b8394f','#d84d45','#f06a3a','#ff8c38','#ffa94a'];
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const stars = Array.from({length: 30}, () => ({x: Math.floor(rnd()*SW), y: Math.floor(rnd()*34), ph: Math.floor(rnd()*30)}));
const LEAF = ['#e8432f','#ff7a2f','#ffb13a','#c2282f'];
const leaves = Array.from({length: 22}, () => ({x: rnd()*SW, y: rnd()*SH, v: .35 + rnd()*.6, ph: rnd()*6.28, c: LEAF[Math.floor(rnd()*4)], big: rnd() < .45}));
const TREES = [[6,80,8],[17,84,5],[44,82,6],[57,85,4],[92,85,5],[138,81,8],[152,84,6],[124,85,4]];
const px = (c, x, y, w = 1, h = 1) => { sx.fillStyle = c; sx.fillRect(x, y, w, h); };

/* a bullet train crossing the bottom of the scene; stripe = colour of its side line */
function drawTrain(t, stripe, base = 87) {
  const per = 240, tx0 = -60 + (t % per) * 1.6;
  if (tx0 >= SW) return;
  const L = 52, top = base - 6;
  for (let c = 0; c < L; c++) {
    const x = Math.round(tx0) + c;
    if (x < 0 || x >= SW) continue;
    const nose = c > L - 12 ? Math.round((c - (L - 12)) * 0.42) : 0;
    for (let y = top + nose; y <= base; y++) {
      let col = '#f2f2ff';
      if (y === base) col = '#8b8fb0';
      else if (y === base - 2) col = stripe;
      else if (y === base - 4 && c % 4 !== 0 && c < L - 12 && c > 2) col = '#1f2860';
      else if (y === top + nose && nose) col = '#d7d9f2';
      px(col, x, y);
    }
  }
}
const bands = (cols, bh, y0 = 0) => {   // sky in flat bands with dithered seams
  cols.forEach((c, i) => px(c, 0, y0 + i*bh, SW, bh));
  for (let i = 1; i < cols.length; i++) for (let x = (i & 1); x < SW; x += 2) px(cols[i-1], x, y0 + i*bh);
};
const disc = (cx, cy, r, col, cut) => {   // sun or moon; cut = retro gaps in the lower half
  for (let y = -r; y <= r; y++) {
    if (cut && y > 2 && y % 3 === 0) continue;
    const hw = Math.floor(Math.sqrt(r*r - y*y));
    px(typeof col === 'function' ? col((y + r) / (2*r)) : col, cx - hw, cy + y, hw*2 + 1, 1);
  }
};
const bird = (x, y, t, c = '#1a1240') => {   // a gull in two flapping frames
  const up = (t >> 3) & 1;
  px(c, x, y); px(c, x - 1, y - up); px(c, x + 1, y - up); px(c, x - 2, y - 1 + up); px(c, x + 2, y - 1 + up);
};
const flyBy = (t, speed, off, span = SW + 20) => ((t * speed + off) % span) - 10;

function drawScene(t) {
  // sky bands with dithered seams
  const bh = 6;
  SKY.forEach((c, i) => px(c, 0, i*bh, SW, bh));
  for (let i = 1; i < SKY.length; i++) for (let x = (i & 1); x < SW; x += 2) px(SKY[i-1], x, i*bh);
  // stars
  stars.forEach(s => {
    const on = (t + s.ph) % 30;
    if (on < 24) px(on < 3 ? '#fff6c8' : '#cfc6ff', s.x, s.y);
    if (on === 1) { px('#fff6c8', s.x-1, s.y); px('#fff6c8', s.x+1, s.y); px('#fff6c8', s.x, s.y-1); px('#fff6c8', s.x, s.y+1); }
  });
  // "diamond Fuji": sun sitting on the summit, with retro cut lines
  const cx = 118, cy = 33, r = 13;
  for (let y = -r; y <= r; y++) {
    if (y > 2 && (y % 3 === 0)) continue;
    const hw = Math.floor(Math.sqrt(r*r - y*y));
    const k = (y + r) / (2*r);
    px(k < .35 ? '#fff0a0' : k < .7 ? '#ffc65a' : '#ff8a4a', cx - hw, cy + y, hw*2 + 1, 1);
  }
  // Fuji
  const JAG = [0,2,1,3,1,0,2,4,1,2];
  for (let y = 30; y < 86; y++) {
    const dy = y - 30;
    const hw = Math.round(3 + dy*0.78 + dy*dy*0.005);
    for (let x = cx - hw; x <= cx + hw; x++) {
      if (x < 0 || x >= SW) continue;
      const shade = x > cx + dy*0.18;
      const snow = dy < 10 + JAG[((x % 10) + 10) % 10];
      px(snow ? (shade ? '#c8bff0' : '#f3efff') : (shade ? '#2f2163' : '#43307d'), x, y);
    }
  }
  // mid hills
  for (let x = 0; x < SW; x++) {
    const top = 72 + Math.round(3*Math.sin(x/11) + 2*Math.sin(x/5 + 1));
    px('#251a52', x, top, 1, SH - top);
  }
  // pagoda
  const pc = 28, pk = '#120a2c';
  px(pk, pc, 46, 1, 12); px(pk, pc-1, 49, 3, 1); px(pk, pc-1, 52, 3, 1);
  for (let i = 0; i < 5; i++) {
    const by = 86 - i*6, bw = Math.max(1, 4 - Math.floor(i*0.6)), rw = 8 - i;
    px(pk, pc - bw, by - 4, bw*2 + 1, 4);
    px(pk, pc - rw, by - 6, rw*2 + 1, 2);
    px(pk, pc - rw - 1, by - 7); px(pk, pc + rw + 1, by - 7);
    if (i % 2 === 0) px('#ffd23f', pc, by - 3);
  }
  // near hills
  for (let x = 0; x < SW; x++) {
    const top = 80 + Math.round(2*Math.sin(x/7 + 2));
    px('#1a1240', x, top, 1, SH - top);
  }
  // momiji trees
  TREES.forEach(([tx, ty, tr]) => {
    px('#2a1a1a', tx, ty, 1, 88 - ty);
    for (let y = -tr; y <= tr; y++) for (let x = -tr; x <= tr; x++) {
      if (x*x + y*y > tr*tr) continue;
      const h = ((tx + x)*7 + (ty + y)*13) % 4;
      const lit = y < -tr/3 && x < tr/3;
      px(lit ? (h < 2 ? '#ffb13a' : '#ff7a2f') : LEAF[h], tx + x, ty - tr + y);
    }
  });
  // torii
  const tc = 72;
  px('#9c2a24', tc+1, 78, 1, 10); px('#9c2a24', tc+8, 78, 1, 10);
  px('#e8432f', tc-1, 76, 12, 1); px('#1a1433', tc-2, 75, 14, 1); px('#1a1433', tc-3, 74); px('#1a1433', tc+12, 74);
  px('#e8432f', tc, 79, 10, 1);
  // ground + track
  px('#100b28', 0, 87, SW, SH - 87);
  px('#5b5480', 0, 88, SW, 1);
  for (let x = (t*3) % 4; x < SW; x += 4) px('#2d2754', x, 89, 2, 1);
  drawTrain(t, '#2f6fd6');
  // falling momiji
  leaves.forEach(l => {
    if (!reduce) {
      l.y += l.v; l.x += Math.sin(t/6 + l.ph) * .55 + .15;
      if (l.y > SH) { l.y = -3; l.x = rnd()*SW; }
      if (l.x > SW + 2) l.x = -2;
    }
    const x = Math.round(l.x), y = Math.round(l.y);
    px(l.c, x, y);
    if (l.big) { px(l.c, x-1, y); px(l.c, x+1, y); px(l.c, x, y-1); px(l.c, x, y+1); }
  });
}
/* a neutral theme for destinations without a scene of their own */
const NIGHT_SKY = ['#120d38','#17104a','#1f1458','#2a1a66','#371f70','#46257a','#562c80','#663283'];
function drawNight(t) {
  const bh = 12;
  NIGHT_SKY.forEach((c, i) => px(c, 0, i*bh, SW, bh));
  for (let i = 1; i < NIGHT_SKY.length; i++) for (let x = (i & 1); x < SW; x += 2) px(NIGHT_SKY[i-1], x, i*bh);
  stars.forEach(s => { const on = (t + s.ph) % 30; if (on < 24) px(on < 3 ? '#fff6c8' : '#cfc6ff', s.x, s.y + 4); });
  const cx = 122, cy = 26, r = 9;
  for (let y = -r; y <= r; y++) { const hw = Math.floor(Math.sqrt(r*r - y*y)); px('#fff0c8', cx - hw, cy + y, hw*2 + 1, 1); }
  for (let x = 0; x < SW; x++) { const top = 64 + Math.round(5*Math.sin(x/14) + 3*Math.sin(x/6 + 2)); px('#2a1d5c', x, top, 1, SH - top); }
  for (let x = 0; x < SW; x++) { const top = 76 + Math.round(3*Math.sin(x/9 + 1)); px('#1a1240', x, top, 1, SH - top); }
  px('#100b28', 0, 87, SW, SH - 87);
}
/* mountain: dawn over snowy peaks, a lake, pines and falling snow */
const HERO_PEAKS = [[18, 34, .95], [58, 22, 1.05], [96, 30, .9], [134, 20, 1], [166, 34, .9]];
const PINES = [[3, 9], [9, 13], [16, 8], [27, 11], [118, 9], [128, 14], [137, 10], [146, 12], [155, 8]];
const SNOW = Array.from({length: 26}, () => ({x: rnd()*SW, y: rnd()*SH, v: .25 + rnd()*.35, ph: rnd()*6.28}));
function drawMountain(t) {
  bands(['#1c1650','#272066','#352b7c','#4a3a8e','#66489a','#8a58a0','#b56b9e','#df8496'], 9);
  px('#df8496', 0, 72, SW, 4);
  stars.forEach(s => { if (s.y < 22 && (t + s.ph) % 30 < 24) px('#cfc6ff', s.x, s.y); });
  disc(40, 54, 9, k => k < .5 ? '#fff0a0' : '#ffc65a');
  for (let x = 0; x < SW; x++) {   // far range: the nearest peak decides the slope, snow on top, shade on its east face
    let top = 99, pk = null;
    HERO_PEAKS.forEach(p => { const v = p[1] + Math.abs(x - p[0]) * p[2] + ((x * 7) % 3); if (v < top) { top = v; pk = p; } });
    for (let y = Math.max(0, Math.round(top)); y < 74; y++) {
      const shade = x > pk[0], snow = y - pk[1] < 9 + ((x * 5) % 4);
      px(snow ? (shade ? '#c8bff0' : '#f3efff') : (shade ? '#3b2f78' : '#55459a'), x, y);
    }
  }
  for (let x = 0; x < SW; x++) { const top = 64 + Math.round(4*Math.sin(x/13 + 1) + 2*Math.sin(x/5)); px('#2a215e', x, top, 1, 74 - top); }
  px('#3d3a8a', 0, 74, SW, 12);   // lake with the peaks' glow shimmering on it
  for (let y = 75; y < 86; y += 2) for (let x = ((y * 7 + (t >> 2)) % 9); x < SW; x += 9) px(y < 79 ? '#c8bff0' : '#6a63b0', x, y, 3, 1);
  px('#100b28', 0, 86, SW, SH - 86);
  PINES.forEach(([x, h]) => {
    for (let i = 0; i < h; i++) { const hw = Math.floor(i * .4); px('#120a2c', x - hw, 86 - h + i, hw*2 + 1, 1); }
    px('#120a2c', x, 86, 1, 2);
  });
  bird(Math.round(flyBy(t, .45, 0)), 30 + Math.round(2*Math.sin(t/20)), t);
  bird(Math.round(flyBy(t, .45, 14)), 35 + Math.round(2*Math.sin(t/17)), t + 4);
  SNOW.forEach(f => {
    if (!reduce) { f.y += f.v; f.x += Math.sin(t/9 + f.ph) * .3; if (f.y > SH) { f.y = -2; f.x = rnd()*SW; } }
    px('#fffaf0', Math.round(f.x), Math.round(f.y));
  });
}

/* beach: sunset sea with a palm, a sailboat and gulls */
function drawBeach(t) {
  bands(SKY.slice(0, 10), 6);
  disc(98, 58, 15, k => k < .35 ? '#fff0a0' : k < .7 ? '#ffc65a' : '#ff8a4a', true);
  bands(['#4a2a7a','#3b2470','#2f1f66','#271a5c'], 5, 60);
  for (let y = 61; y < 80; y += 2) {   // sun's path on the water
    const hw = Math.max(1, 13 - Math.round((y - 60) * .35)), dx = Math.round(2*Math.sin(t/5 + y));
    for (let x = 98 - hw + dx; x <= 98 + hw + dx; x += 4) px(y < 70 ? '#ffd23f' : '#ff8a4a', x, y, 2, 1);
  }
  stars.forEach(s => { if ((t + s.ph) % 30 === 0) px('#fff6c8', s.x, 62 + (s.y % 16)); });
  const bx = Math.round(flyBy(t, .25, 30, SW + 40)) - 10;   // sailboat on the horizon
  px('#120a2c', bx - 3, 59, 8, 1); px('#120a2c', bx - 2, 60, 6, 1); px('#120a2c', bx, 50, 1, 9);
  for (let i = 0; i < 8; i++) px('#f6eedb', bx + 1, 51 + i, Math.max(1, Math.round(i * .6)), 1);
  for (let x = 0; x < SW; x++) {   // shore: foam over the sand
    const top = 80 + Math.round(1.5*Math.sin(x/8 + t/10));
    px('#c98a5a', x, top, 1, SH - top);
    px('#f6eedb', x, top, 1, 1);
    if ((x + (t >> 1)) % 5 === 0) px('#a6ecf3', x, top - 1);
  }
  for (let y = 86; y < SH; y++) for (let x = (y & 1); x < SW; x += 6) px('#b07448', x, y);
  const sway = Math.round(2 * Math.sin(t / 14));   // palm: curved trunk and drooping fronds
  for (let i = 0; i < 40; i++) { const y = 94 - i, x = 20 + Math.round(i * i * .006 + i * .1) + (i > 30 ? Math.round(sway * (i - 30) / 10) : 0); px('#2a1a1a', x, y, 2, 1); }
  const top = [26 + sway, 54];
  [[-14, 4], [-9, 9], [-3, 11], [5, 10], [11, 6], [15, 2]].forEach(([dx, dy]) => {
    const n = Math.max(Math.abs(dx), dy);
    for (let i = 0; i <= n; i++) { const k = i / n; px('#1a3a2a', top[0] + Math.round(dx * k), top[1] - 3 + Math.round(dy * k * k + (-4 + 4 * k) * (1 - k) * 2), 2, 1); }
  });
  px('#4f2a1a', top[0], top[1] - 2, 2, 2);
  bird(Math.round(flyBy(t, .6, 70)), 22 + Math.round(3*Math.sin(t/15)), t);
  bird(Math.round(flyBy(t, .6, 82)), 27 + Math.round(3*Math.sin(t/13)), t + 3);
}

/* city: night skyline with twinkling windows, a radio tower and an elevated train */
const skyline = (h0, h1, w0, w1) => { const b = []; for (let x = -2; x < SW;) { const w = w0 + Math.floor(rnd()*(w1 - w0 + 1)); b.push([x, w, h0 + Math.floor(rnd()*(h1 - h0))]); x += w + (rnd() < .3 ? 1 : 0); } return b; };
const CITY_FAR = skyline(26, 50, 6, 12), CITY_NEAR = skyline(12, 34, 7, 14);
const WIN = ['#ffd23f', '#ffb13a', '#a6ecf3', '#fff0c8'];
function drawCity(t) {
  bands(NIGHT_SKY, 12);
  stars.forEach(s => { const on = (t + s.ph) % 30; if (on < 24) px(on < 3 ? '#fff6c8' : '#cfc6ff', s.x, s.y); });
  disc(128, 18, 7, '#fff0c8');
  px('#efe0b0', 125, 16, 2, 2); px('#efe0b0', 130, 20, 2, 1);
  CITY_FAR.forEach(([x, w, h]) => px('#2a1d5c', x, 84 - h, w, h));
  const tw = 52;   // radio tower, red light blinking on top
  for (let y = 22; y < 84; y++) { const hw = Math.floor((y - 22) / 9); px('#2a1d5c', tw - hw, y, hw*2 + 1, 1); }
  px('#2a1d5c', tw, 14, 1, 8);
  if (t % 30 < 15) { px('#e8432f', tw, 13); px('#ff6f91', tw - 1, 13); px('#ff6f91', tw + 1, 13); }
  CITY_NEAR.forEach(([x, w, h]) => {
    px('#1a1240', x, 84 - h, w, h);
    for (let y = 84 - h + 2; y < 81; y += 3) for (let wx = x + 1; wx < x + w - 1; wx += 2) {
      const slot = Math.floor((t + wx * 5) / 90), hsh = (Math.imul(wx, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(slot, 83492791)) >>> 0;
      if (hsh % 100 < 32) px(WIN[hsh % 4], wx, y);
    }
  });
  px('#100b28', 0, 84, SW, SH - 84);   // viaduct and train
  px('#5b5480', 0, 88, SW, 1);
  for (let x = 4; x < SW; x += 16) px('#2d2754', x, 89, 2, SH - 89);
  drawTrain(t, '#e8432f');
}
const THEMES = {'japan-autumn': drawScene, night: drawNight, mountain: drawMountain, beach: drawBeach, city: drawCity};
const drawHero = THEMES[(TRIP.hero || {}).theme] || drawNight;

/* ================= map ================= */
const M = TRIP.map || {};
const map = document.getElementById('map');
const mx = map.getContext('2d');
const MW = M.width || 160, MH = M.height || 111, LON0 = M.west, LAT1 = M.north;
const CS = M.cosLat || Math.cos(((M.north || 0) - 3) * Math.PI / 180), MK = MW / ((M.east - LON0) * CS);
map.width = MW; map.height = MH; map.style.aspectRatio = `${MW} / ${MH}`;
const P = (lon, lat) => [(lon - LON0) * CS * MK, (LAT1 - lat) * MK];
const LAND = M.land || [];
const off = document.createElement('canvas'); off.width = MW; off.height = MH;
const ox = off.getContext('2d');
ox.fillStyle = '#000';
LAND.forEach(poly => {
  ox.beginPath();
  poly.forEach(([lo, la], i) => { const [x, y] = P(lo, la); i ? ox.lineTo(x, y) : ox.moveTo(x, y); });
  ox.closePath(); ox.fill();
});
const alpha = ox.getImageData(0, 0, MW, MH).data;
const N = MW*MH, land = new Uint8Array(N);
for (let i = 0; i < N; i++) land[i] = alpha[i*4 + 3] > 110 ? 1 : 0;
// distance to the opposite kind (BFS from coast both ways)
const dist = new Int16Array(N).fill(-1), q = [];
for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
  const i = y*MW + x;
  const nb = [[1,0],[-1,0],[0,1],[0,-1]].some(([a, b]) => {
    const X = x + a, Y = y + b;
    return X >= 0 && Y >= 0 && X < MW && Y < MH && land[Y*MW + X] !== land[i];
  });
  if (nb) { dist[i] = 1; q.push(i); }
}
for (let h = 0; h < q.length; h++) {
  const i = q[h], x = i % MW, y = (i / MW) | 0;
  [[1,0],[-1,0],[0,1],[0,-1]].forEach(([a, b]) => {
    const X = x + a, Y = y + b;
    if (X < 0 || Y < 0 || X >= MW || Y >= MH) return;
    const j = Y*MW + X;
    if (dist[j] === -1 && land[j] === land[i]) { dist[j] = dist[i] + 1; q.push(j); }
  });
}
const hex = h => [parseInt(h.slice(1,3),16), parseInt(h.slice(3,5),16), parseInt(h.slice(5,7),16)];
const baseImg = mx.createImageData(MW, MH);
const deepSea = [];
for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
  const i = y*MW + x, d = dist[i] === -1 ? 99 : dist[i];
  let c;
  if (land[i]) {
    if (d === 1) c = '#f0d99a';
    else if (d <= 3) c = '#79c860';
    else if (d <= 6) c = ((x + y) & 1) ? '#5fb05a' : '#69bb5c';
    else c = ((x + y) & 1) ? '#3f8a4c' : '#4e9c54';
  } else {
    if (d === 1) c = '#0b1238';
    else if (d <= 3) c = ((x + y) & 1) ? '#2b52b0' : '#2f5ab9';
    else c = ((x*3 + y*5) % 11 === 0) ? '#24358c' : '#1c2a74';
    if (d > 5) deepSea.push([x, y]);
  }
  const [r, g, b] = hex(c);
  baseImg.data.set([r, g, b, 255], i*4);
}
seed = 99;
const waves = deepSea.length ? Array.from({length: 34}, () => { const p = deepSea[Math.floor(rnd()*deepSea.length)]; return {x: p[0], y: p[1], ph: Math.floor(rnd()*24)}; }) : [];

const mpx = (c, x, y, w = 1, h = 1) => { mx.fillStyle = c; mx.fillRect(Math.round(x), Math.round(y), w, h); };
const PEAKS = M.peaks || [];
const MOUNTAINS = M.mountains || [];
const FUJI_S = ["...ww...","..wwww..",".wSwwSw.","SSSSSSSS"];

const BASES = {};
STAGES.forEach(s => { if (s.map && s.map.at) BASES[s.id] = {at: s.map.at, c: s.color, pos: s.map.pos || 't', label: s.map.label || {en: s.name}}; });
const SPOTS_CFG = M.spots || [];
const STARS = [...SPOTS_CFG.filter(sp => !sp.mountain).map(sp => sp.at), ...(M.stars || [])];
const labels = document.getElementById('labels');
const addLabel = (key, txt, at, pos, c, q) => {
  const [x, y] = P(...at);
  const el = document.createElement('button'); el.type = 'button';
  el.className = 'lbl ' + pos + (q ? ' q' : '');
  el.dataset.k = key; el.setAttribute('aria-expanded', 'false');
  el.textContent = txt;
  el.style.left = (x / MW * 100) + '%';
  el.style.top = (y / MH * 100) + '%';
  if (c) el.style.setProperty('--c', c);
  labels.appendChild(el);
};
Object.entries(BASES).forEach(([k, b]) => addLabel(k, tx(b.label), b.at, b.pos, b.c));
SPOTS_CFG.forEach(sp => addLabel(sp.key, tx(sp.label), sp.at, sp.pos || 't', sp.mountain ? '#f6eedb' : null, !sp.mountain));

const WP = M.waypoints || {};
const LEGS = (M.legs || []).filter(L => L.path && L.path.every(k => WP[k] || warn('unknown waypoint:', k)));
if (!LEGS.length) LEGS.push({path: [], pts: [[MW / 2, MH / 2]], when: '', jp: '', say: {en: ''}});
// polyline in map pixels for each leg
LEGS.forEach(L => {
  let pts = L.pts || L.path.map(k => P(...WP[k]));
  if (L.fly && pts.length === 2) {
    const [a, b] = pts, c = L.via ? P(...L.via) : [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 12];
    pts = Array.from({length: 61}, (_, i) => {
      const t = i/60, u = 1 - t;
      return [u*u*a[0] + 2*u*t*c[0] + t*t*b[0], u*u*a[1] + 2*u*t*c[1] + t*t*b[1]];
    });
  }
  L.pts = pts;
  L.cum = [0];
  for (let i = 1; i < pts.length; i++) L.cum.push(L.cum[i-1] + Math.hypot(pts[i][0]-pts[i-1][0], pts[i][1]-pts[i-1][1]));
  L.len = L.cum[L.cum.length - 1];
  L.pix = [];
  for (let s = 0; s <= L.len; s += 0.7) L.pix.push(at(L, s));
});
function at(L, s) {
  if (L.pts.length === 1) return L.pts[0];
  let i = 1;
  while (i < L.cum.length - 1 && L.cum[i] < s) i++;
  const seg = L.cum[i] - L.cum[i-1] || 1, k = Math.min(1, Math.max(0, (s - L.cum[i-1]) / seg));
  const a = L.pts[i-1], b = L.pts[i];
  return [a[0] + (b[0]-a[0])*k, a[1] + (b[1]-a[1])*k];
}

/* ================= map language + place bubbles ================= */
/* Map languages are free: TRIP.langs lists any codes (en, es, it, pt-BR…). Interface texts of the map come
   built in for the languages in UI; for another one, write them in TRIP.ui[code] (missing keys use English).
   TRIP.nativeLang = the destination's own script (ja, ko, zh…): those names show as a coloured second name
   in the bubbles, and the `jp` field of stages and places holds the name in that script. */
const UI = {
  es: {map: 'MAPA', base: 'Base', quest: 'Misión', trail: 'Ruta recorrida', hint: 'Toca un nombre del mapa', pause: 'PAUSA', play: 'SEGUIR', close: 'Cerrar',
       see: 'VER ETAPA ↓', from: 'Desde', photos: '×{n} FOTOS', tour: 'TOUR', mission: 'MISIÓN', none: 'Aún sin lugares registrados.'},
  en: {map: 'MAP', base: 'Base', quest: 'Quest', trail: 'Route so far', hint: 'Tap a place name', pause: 'PAUSE', play: 'PLAY', close: 'Close',
       see: 'SEE STAGE ↓', from: 'From', photos: '×{n} PHOTOS', tour: 'TOUR', mission: 'QUEST', none: 'No places registered yet.'},
  pt: {map: 'MAPA', base: 'Base', quest: 'Missão', trail: 'Rota percorrida', hint: 'Toque num nome do mapa', pause: 'PAUSA', play: 'SEGUIR', close: 'Fechar',
       see: 'VER ETAPA ↓', from: 'De', photos: '×{n} FOTOS', tour: 'TOUR', mission: 'MISSÃO', none: 'Ainda sem lugares registrados.'},
  fr: {map: 'CARTE', base: 'Base', quest: 'Quête', trail: 'Trajet parcouru', hint: 'Touchez un nom sur la carte', pause: 'PAUSE', play: 'REPRENDRE', close: 'Fermer',
       see: 'VOIR L’ÉTAPE ↓', from: 'Depuis', photos: '×{n} PHOTOS', tour: 'TOUR', mission: 'QUÊTE', none: 'Aucun lieu pour l’instant.'},
  it: {map: 'MAPPA', base: 'Base', quest: 'Missione', trail: 'Percorso fatto', hint: 'Tocca un nome sulla mappa', pause: 'PAUSA', play: 'RIPRENDI', close: 'Chiudi',
       see: 'VEDI TAPPA ↓', from: 'Da', photos: '×{n} FOTO', tour: 'TOUR', mission: 'MISSIONE', none: 'Ancora nessun luogo.'},
  de: {map: 'KARTE', base: 'Basis', quest: 'Quest', trail: 'Bisherige Route', hint: 'Tippe auf einen Ortsnamen', pause: 'PAUSE', play: 'WEITER', close: 'Schließen',
       see: 'ZUR ETAPPE ↓', from: 'Ab', photos: '×{n} FOTOS', tour: 'TOUR', mission: 'QUEST', none: 'Noch keine Orte eingetragen.'},
  ja: {map: 'マップ', base: '拠点', quest: 'クエスト', trail: '通ったルート', hint: '地名をタップ', pause: '一時停止', play: '再開', close: '閉じる',
       see: 'ステージへ ↓', from: '拠点：', photos: '{n}枚', tour: 'ツアー', mission: 'クエスト', none: 'まだ登録された場所はありません。'},
  ko: {map: '지도', base: '거점', quest: '퀘스트', trail: '지나온 길', hint: '지명을 눌러 보세요', pause: '일시정지', play: '재생', close: '닫기',
       see: '스테이지로 ↓', from: '거점:', photos: '사진 {n}장', tour: '투어', mission: '퀘스트', none: '아직 등록된 장소가 없어요.'},
  zh: {map: '地图', base: '据点', quest: '任务', trail: '走过的路线', hint: '点击地名', pause: '暂停', play: '继续', close: '关闭',
       see: '前往关卡 ↓', from: '据点：', photos: '{n}张照片', tour: '跟团', mission: '任务', none: '还没有登记的地点。'},
};
const LANGS = [...new Set((Array.isArray(TRIP.langs) ? TRIP.langs : ['en']).filter(l => typeof l === 'string' && /^[a-z]{2,3}(-[A-Za-z0-9]{2,8})?$/.test(l)))];
if (!LANGS.length) LANGS.push('en');
const uiOf = l => UI[l] || UI[l.split('-')[0]] || null;
LANGS.forEach(l => { UI[l] = {...UI.en, ...(uiOf(l) || {}), ...((TRIP.ui || {})[l] || {})}; });
const NATIVE = TRIP.nativeLang || null;
const LANG_NAMES = {ja: '日本語', ko: '한국어', zh: '中文', ...(TRIP.langNames || {})};
let lang = LANGS[0];
try { const v = localStorage.getItem(KEYP + '-lang'); if (LANGS.includes(v)) lang = v; } catch (e) {}
{
  const box = document.querySelector('.lang');
  box.replaceChildren(...LANGS.map(l => { const b = el('button', null, LANG_NAMES[l] || l.toUpperCase()); b.type = 'button'; b.dataset.l = l; b.lang = l; return b; }));
  box.hidden = LANGS.length < 2;
}
const pick = (v, l) => v == null ? '' : typeof v === 'string' ? v : (v[l] ?? v[String(l).split('-')[0]] ?? v.en ?? Object.values(v)[0] ?? '');
const native = v => (NATIVE && v && typeof v === 'object' && v[NATIVE]) || '';
const LBL = {};   // label text on the map, per language
Object.entries(BASES).forEach(([k, b]) => { LBL[k] = b.label; });
SPOTS_CFG.forEach(sp => { LBL[sp.key] = sp.label; });
const SPOT = {};  // place labels: which quests they hold and which base they hang off
SPOTS_CFG.forEach(sp => { SPOT[sp.key] = {qs: sp.quests || [], stage: sp.stage, note: sp.note}; });
const STAGE_BY = Object.fromEntries(STAGES.map(s => [s.id, s]));
const stageLine = (s, l) => { const w = pick(s.when, l), d = pick(s.detail, l); return w && d ? w + (l === 'ja' ? '・' : ' · ') + d : w || d; };
const QN = Object.fromEntries(QUESTS_ALL.map(q => [q.id, q.names || (NATIVE && q.jp ? {en: q.name, [NATIVE]: q.jp} : q.name)]));
SPOTS_CFG.forEach(sp => (sp.quests || []).forEach(id => QN[id] || warn(`spot "${sp.key}" points to a place that does not exist:`, id)));
const MON = {JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6, JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12};
const CJK = l => /^(ja|ko|zh)\b/.test(l);
function fmtDay(d) {   // '21 OCT' -> '21 OCT' / '10月21日' / '21 OTT' (the badges in trip.js are written in English)
  if (lang === 'en' || !d) return d;
  const m = d.match(/^(\d+)?\s*(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)\s*(\?)?$/);
  if (!m) return d;
  let s;
  try { s = new Intl.DateTimeFormat(lang, m[1] ? {month: 'short', day: 'numeric'} : {month: 'short'}).format(new Date(2001, MON[m[2]] - 1, +(m[1] || 1))); }
  catch (e) { return d; }
  return s.toLocaleUpperCase(lang) + (m[3] ? (CJK(lang) ? '?' : ' ?') : '');
}
const legText = L => pick(L.say, lang);
const T = k => (UI[lang] || UI.en)[k];
const mapBox = document.querySelector('.map');
let bub = null, bubKey = null;
function qInfo(id) {
  const input = document.getElementById(id), li = input && input.closest('.quest');
  const when = li && li.querySelector('.q-when'), tag = li && li.querySelector('.q-tag');
  const n = window.__phCount ? window.__phCount(id) : 0;
  return {li, done: !!(input && input.checked), when: when ? fmtDay(when.textContent.trim()) : '', tour: tag && tag.textContent.trim() === 'TOUR', photos: n,
    name: pick(QN[id] || id, lang)};
}
function closeBub() {
  if (bub) { bub.remove(); bub = null; }
  labels.querySelectorAll('.lbl[aria-expanded="true"]').forEach(l => l.setAttribute('aria-expanded', 'false'));
  bubKey = null;
}
function openBub(key) {
  const lbl = labels.querySelector(`.lbl[data-k="${key}"]`); if (!lbl) return;
  closeBub(); bubKey = key; lbl.setAttribute('aria-expanded', 'true');
  const spot = SPOT[key], stageKey = spot ? spot.stage : key, art = document.getElementById(stageKey), S = STAGE_BY[stageKey];
  const color = getComputedStyle(lbl).getPropertyValue('--c').trim() || '#ffd23f';
  bub = document.createElement('div'); bub.className = 'bub'; bub.setAttribute('role', 'dialog');
  bub.style.setProperty('--c', color);
  const inner = document.createElement('div'); inner.className = 'bub-in';
  const x = document.createElement('button'); x.type = 'button'; x.className = 'bub-x'; x.textContent = '✕'; x.setAttribute('aria-label', T('close'));
  x.addEventListener('click', () => { closeBub(); lbl.focus(); });
  const k = document.createElement('p'); k.className = 'bub-k';
  const t = document.createElement('p'); t.className = 'bub-t';
  const d = document.createElement('p'); d.className = 'bub-d';
  k.textContent = S ? pick(S.tag, lang) : '';
  if (spot) {
    const nat = native(LBL[key]);
    if (nat) { const jp = document.createElement('span'); jp.className = 'jp'; jp.textContent = nat; t.appendChild(jp); }
    if (!(nat && lang === NATIVE)) t.append(pick(LBL[key], lang));
    d.textContent = S ? `${T('from')} ${lang === NATIVE ? (S.jp || S.name) : S.name}` : '';
  } else if (S) {
    if (S.jp) { const jp = document.createElement('span'); jp.className = 'jp'; jp.textContent = S.jp; t.appendChild(jp); }
    if (!(S.jp && lang === NATIVE)) t.append(S.name);
    d.textContent = stageLine(S, lang);
  }
  bub.setAttribute('aria-label', t.textContent);
  inner.append(k, t, d);
  const ids = spot ? spot.qs : (art ? [...art.querySelectorAll('.q-check input')].map(i => i.id) : []);
  if (ids.length) {
    const ul = document.createElement('ul'); ul.className = 'bub-l';
    ids.forEach(id => {
      const q = qInfo(id), li = document.createElement('li'), b = document.createElement('button'); b.type = 'button';
      const w = document.createElement('span'); w.className = 'w' + (q.tour ? '' : ' side'); w.textContent = q.when || (q.tour ? T('tour') : '✦');
      const nm = document.createElement('span'); nm.textContent = q.name;
      const ex = document.createElement('span'); ex.className = 'x';
      if (q.photos) ex.append(T('photos').replace('{n}', q.photos) + ' ');
      if (q.done) { const ok = document.createElement('span'); ok.className = 'ok'; ok.textContent = '✓'; ex.appendChild(ok); }
      b.append(w, nm, ex);
      b.addEventListener('click', () => { closeBub(); if (q.li) { if (window.__openStageOf) window.__openStageOf(q.li); q.li.scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block: 'center'}); q.li.classList.remove('flash'); void q.li.offsetWidth; q.li.classList.add('flash'); } });
      li.appendChild(b); ul.appendChild(li);
    });
    inner.appendChild(ul);
  } else if (spot && spot.note) {
    const n = document.createElement('p'); n.className = 'bub-n'; n.textContent = pick(spot.note, lang); inner.appendChild(n);
  } else {
    const n = document.createElement('p'); n.className = 'bub-n'; n.textContent = T('none'); inner.appendChild(n);
  }
  if (!spot && art) {
    const go = document.createElement('button'); go.type = 'button'; go.className = 'bub-go'; go.textContent = T('see');
    go.addEventListener('click', () => { closeBub(); art.scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block: 'start'}); });
    inner.appendChild(go);
  }
  bub.append(x, inner);
  mapBox.appendChild(bub);
  placeBub(lbl);
}
function placeBub(lbl) {
  const box = mapBox.getBoundingClientRect(), r = lbl.getBoundingClientRect();
  const w = bub.offsetWidth, h = bub.offsetHeight, cx = r.left + r.width / 2 - box.left;
  const left = Math.max(4, Math.min(box.width - w - 4, cx - w / 2));
  bub.style.left = left + 'px'; bub.style.setProperty('--tx', Math.max(12, Math.min(w - 12, cx - left)) + 'px');
  // open toward whichever side of the screen has more room; scroll inside the bubble when even that is too short
  const inner = bub.querySelector('.bub-in'), roomBelow = window.innerHeight - r.bottom - 14, roomAbove = r.top - 14;
  const down = roomBelow >= h || roomBelow >= roomAbove;
  const room = down ? roomBelow : roomAbove;
  if (h > room) inner.style.maxHeight = Math.max(120, room - 30) + 'px';
  if (down) { bub.classList.add('down'); bub.style.top = (r.bottom - box.top + 10) + 'px'; bub.style.bottom = ''; }
  else { bub.classList.add('up'); bub.style.bottom = (box.height - (r.top - box.top) + 10) + 'px'; bub.style.top = ''; }
}
labels.addEventListener('click', e => { const l = e.target.closest('.lbl'); if (!l) return; e.stopPropagation(); bubKey === l.dataset.k ? closeBub() : openBub(l.dataset.k); });
document.addEventListener('click', e => { if (bub && !bub.contains(e.target)) closeBub(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && bub) { const k = bubKey; closeBub(); const l = labels.querySelector(`.lbl[data-k="${k}"]`); l && l.focus(); } });
let rsz = null;
window.addEventListener('resize', () => { clearTimeout(rsz); rsz = setTimeout(() => { layoutLabels(); if (bub) openBub(bubKey); }, 120); });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { layoutLabels(); });

/* place each label at the first spot around its point that stays inside the map and clear of the others (bases first) */
const SPOTS = ['t', 'b', 'r', 'l', 'tr', 'tl', 'br', 'bl'];
function layoutLabels() {
  const box = mapBox.getBoundingClientRect(); if (!box.width) return;
  const placed = [], els = [...labels.querySelectorAll('.lbl')];
  els.sort((a, b) => a.classList.contains('q') - b.classList.contains('q'));
  const hit = (a, b) => !(a.right + 2 <= b.left || b.right + 2 <= a.left || a.bottom + 1 <= b.top || b.bottom + 1 <= a.top);
  els.forEach(el => {
    const own = el.dataset.pos || (el.dataset.pos = SPOTS.find(p => el.classList.contains(p)) || 't');
    let best = null, bestCost = Infinity;
    for (const pos of [own, ...SPOTS.filter(p => p !== own)]) {
      el.classList.remove(...SPOTS); el.classList.add(pos);
      const rc = el.getBoundingClientRect();
      const out = Math.max(0, box.left + 2 - rc.left) + Math.max(0, rc.right - box.right + 2) + Math.max(0, box.top + 2 - rc.top) + Math.max(0, rc.bottom - box.bottom + 2);
      let cost = out * 50;
      placed.forEach(o => { if (hit(rc, o)) cost += (Math.min(rc.right, o.right) - Math.max(rc.left, o.left) + 2) * (Math.min(rc.bottom, o.bottom) - Math.max(rc.top, o.top) + 1); });
      if (cost < bestCost) { bestCost = cost; best = pos; }
      if (cost === 0) break;
    }
    el.classList.remove(...SPOTS); el.classList.add(best);
    placed.push(el.getBoundingClientRect());
  });
}
function applyLang() {
  document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === lang ? 'true' : 'false'));
  document.getElementById('map-h').textContent = T('map');
  document.querySelectorAll('#map-section [data-i]').forEach(el => { el.textContent = T(el.dataset.i); });
  map.setAttribute('aria-label', pick(M.aria, lang));
  document.getElementById('map-section').setAttribute('lang', lang);
  labels.querySelectorAll('.lbl').forEach(l => { const v = LBL[l.dataset.k]; if (v) l.textContent = pick(v, lang); });
  layoutLabels();
  const tg = document.getElementById('toggle'); if (tg) tg.textContent = paused ? T('play') : T('pause');
  if (sayLeg) { const L = sayLeg; clearInterval(sayTimer); say(L); }
  if (bub) openBub(bubKey);
}
document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => {
  lang = b.dataset.l; try { localStorage.setItem(KEYP + '-lang', lang); } catch (e) {}
  applyLang();
}));

const WALK = [[".kkkk..","kyyyyk.",".knnk..","kCCCCkb","kCCCCkb",".kkkk..",".k..k.."],
              [".kkkk..","kyyyyk.",".knnk..","kCCCCkb","kCCCCkb",".kkkk..","..kk..."]];
const PLANE = ["...k...","..ww...","kwwwwwk","..ww...","...k..."];

const sayEl = document.getElementById('say');
let sayTimer = null, sayLeg = null;
function say(L) {
  clearInterval(sayTimer); sayLeg = L;
  sayEl.innerHTML = '';
  L = {...L, t: legText(L), d: fmtDay(L.when || ''), j: L.jp || ''};
  const d = document.createElement('span'); d.className = 'd'; d.textContent = L.d;
  const j = document.createElement('span'); j.className = 'j'; j.textContent = L.j;
  const t = document.createElement('span');
  sayEl.append(d, j, t);
  if (reduce) { t.textContent = L.t; return; }
  let n = 0;
  sayTimer = setInterval(() => { n++; t.textContent = L.t.slice(0, n); if (n >= L.t.length) clearInterval(sayTimer); }, 32);
}

const st = {leg: 0, s: 0, pause: 34, trail: new Map(), done: false};
function stepMap(t) {
  const L = LEGS[st.leg];
  if (st.pause > 0) st.pause--;
  else if (st.s < L.len) {
    st.s = Math.min(L.len, st.s + (L.fly ? 2.2 : 1.3));
    const [x, y] = at(L, st.s);
    st.trail.set(Math.round(x) + ',' + Math.round(y), 1);
  } else if (st.leg < LEGS.length - 1) {
    st.leg++; st.s = 0; st.pause = LEGS[st.leg].end ? 6 : 26; say(LEGS[st.leg]);
  } else if (!st.done) {
    st.done = true; st.pause = 70;
  } else {
    st.leg = 0; st.s = 0; st.pause = 34; st.trail.clear(); st.done = false; say(LEGS[0]);
  }
  drawMap(t);
}
function drawMap(t) {
  mx.putImageData(baseImg, 0, 0);
  // sea sparkles
  waves.forEach(w => {
    const f = (t + w.ph) % 24;
    if (f < 7) { mpx('#6f8ff0', w.x, w.y); mpx('#6f8ff0', w.x+1, w.y-1); mpx('#6f8ff0', w.x+2, w.y); }
  });
  // mountains + Fuji
  PEAKS.forEach(([lo, la]) => { const [x, y] = P(lo, la); mpx('#8a6a4a', x, y-1); mpx('#6b4f38', x-1, y, 3, 1); });
  MOUNTAINS.forEach(([lo, la]) => { const [x, y] = P(lo, la);
    FUJI_S.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.') mpx(r[i] === 'w' ? '#ffffff' : '#7b6aa8', x - 4 + i, y - 3 + j); }); });
  // whole route, dotted
  LEGS.forEach(L => L.pix.forEach(([x, y], i) => { if (i % 3 === 0) mpx('rgba(246,238,219,.55)', x, y); }));
  // travelled trail
  mx.fillStyle = '#ffd23f';
  st.trail.forEach((_, k) => { const [x, y] = k.split(','); mx.fillRect(+x, +y, 1, 1); });
  // quests
  STARS.forEach((pt, i) => {
    const [x, y] = P(...pt), c = (t + i*3) % 10 < 5 ? '#ffd23f' : '#fff3b0';
    mpx(c, x, y); mpx(c, x-1, y); mpx(c, x+1, y); mpx(c, x, y-1); mpx(c, x, y+1);
  });
  // bases
  const target = LEGS[st.leg].to;
  Object.entries(BASES).forEach(([k, b]) => {
    const [x, y] = P(...b.at);
    mpx('#07061a', x-2, y-2, 5, 5);
    mpx(k === target && t % 6 < 3 ? '#ffffff' : b.c, x-1, y-1, 3, 3);
  });
  // traveller
  const L = LEGS[st.leg];
  const [x, y] = at(L, st.s);
  if (L.fly && st.s > 0 && st.s < L.len) {
    PLANE.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.') mpx(PAL[r[i]], x - 3 + i, y - 2 + j); });
  } else {
    const fr = WALK[(st.pause === 0 && st.s < L.len) ? (Math.floor(t/2) % 2) : 0];
    const bob = st.pause > 0 && t % 8 < 4 ? -1 : 0;
    fr.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.') mpx(PAL[r[i]], x - 3 + i, y - 8 + j + bob); });
  }
}

/* ================= loop ================= */
const visible = {scene: true, map: true};
let paused = false;
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => { visible[e.target.id] = e.isIntersecting; }));
  io.observe(scene); io.observe(map);
}
say(LEGS[0]);
if (reduce) {
  drawHero(0);
  LEGS.forEach(L => L.pix.forEach(([x, y]) => st.trail.set(Math.round(x) + ',' + Math.round(y), 1)));
  st.leg = LEGS.length - 1; st.s = LEGS[st.leg].len;
  drawMap(0); say(LEGS[st.leg]);
} else {
  let last = 0, frame = 0;
  drawHero(0); drawMap(0);
  const loop = ts => {
    requestAnimationFrame(loop);
    if (ts - last < 80) return;
    last = ts; frame++;
    if (visible.scene) drawHero(frame);
    if (visible.map && !paused) stepMap(frame);
  };
  requestAnimationFrame(loop);
}
const toggle = document.getElementById('toggle');
if (reduce) toggle.hidden = true;
toggle.addEventListener('click', () => { paused = !paused; toggle.textContent = paused ? T('play') : T('pause'); });
applyLang();

/* ================= calendar ================= */
const BC = {home: '#f6eedb'}, BN = {home: (TRIP.calendar || {}).flyingName || 'the trip home'}, SIDE = {};
STAGES.forEach(s => { BC[s.id] = s.color; BN[s.id] = s.short || (s.jp ? `${s.jp} ${s.name}` : s.name); if (s.dayText) SIDE[s.id] = s.dayText; });
const CAL = TRIP.calendar || {};
const NOTE = CAL.notes || {}, PLAN = CAL.plans || {};
const TOURS = new Set(QUESTS_ALL.filter(q => q.tour && q.date).map(q => q.date));
const NIGHTS = STAGES.filter(s => Array.isArray(s.nights) && s.nights.length === 2).map(s => ({id: s.id, a: ymd(s.nights[0]), b: ymd(s.nights[1])}));
function baseOf(d) {
  const hit = NIGHTS.find(n => d >= n.a && d < n.b);
  if (hit) return hit.id;
  return d >= END ? 'home' : null;
}
window.__trip = {BC, BN, baseOf, MO, WD, DAYS, tz: TRIP.tz || 'UTC', year: START.getFullYear()};
const now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
const cal = document.getElementById('cal'), info = document.getElementById('dayinfo');
const lead = (DAYS[0].getDay() + 6) % 7;
for (let i = 0; i < lead; i++) { const p = document.createElement('span'); p.className = 'pad'; cal.appendChild(p); }
let selBtn = null;
function show(btn, d, i) {
  if (selBtn) selBtn.classList.remove('sel');
  selBtn = btn; btn.classList.add('sel');
  const b = baseOf(d), key = toYmd(d);
  info.innerHTML = '';
  const h = document.createElement('span'); h.className = 'd'; h.textContent = `${WD[d.getDay()]} ${d.getDate()} ${MO[d.getMonth()]} · DAY ${i+1}/${NDAYS}`;
  const s = document.createElement('span'); s.className = 'j'; s.textContent = b === 'home' ? (CAL.flyingNight || 'Night in transit.') : b ? 'Night in ' + BN[b] + '.' : '';
  const t = document.createElement('span'); t.textContent = ' ' + (NOTE[key] || PLAN[key] || SIDE[b] || '');
  info.append(h, document.createElement('br'), s, t);
  window.__phDay = 'dia-' + key;   // storage key of the day's photos (fotos/dia-YYYY-MM-DD); kept in Spanish so saved photos stay found
  if (window.__phDayChanged) window.__phDayChanged();
}
let defaultIdx = 0;
DAYS.forEach((d, i) => {
  const b = baseOf(d), key = toYmd(d);
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'day';
  btn.style.setProperty('--c', BC[b] || '#bdb7e0');
  btn.textContent = d.getDate();
  if (i === 0 || d.getDate() === 1) { const m = document.createElement('span'); m.className = 'm'; m.textContent = MO[d.getMonth()]; btn.appendChild(m); }
  if (NOTE[key]) btn.classList.add('move');
  if (TOURS.has(key)) btn.classList.add('tour');
  if (d.getTime() === today.getTime()) { btn.classList.add('today'); defaultIdx = i; }
  btn.setAttribute('aria-label', `${d.getDate()} ${MO[d.getMonth()]}: ${b ? BN[b] : ''}`);
  btn.addEventListener('click', () => show(btn, d, i));
  cal.appendChild(btn);
});
show(cal.querySelectorAll('.day')[defaultIdx], DAYS[defaultIdx], defaultIdx);
const leg = document.getElementById('callegend');
[...STAGES.filter(s => NIGHTS.some(n => n.id === s.id)), ...STAGES.filter(s => !NIGHTS.some(n => n.id === s.id))].forEach(s => {
  const li = document.createElement('li');
  li.innerHTML = '<span class="sw"></span>'; li.firstChild.style.setProperty('--c', s.color);
  li.append(s.legend || tx((s.map || {}).label) || s.name);
  leg.appendChild(li);
});
{ const li = document.createElement('li'); li.innerHTML = '<span class="sw" style="--c:var(--deep);box-shadow:0 0 0 2px var(--paper)"></span>'; li.append('Corner = travel day'); leg.appendChild(li); }
if (TOURS.size) { const li = document.createElement('li'); li.innerHTML = '<span class="sw star">✦</span>'; li.append('Tour day'); leg.appendChild(li); }

/* ================= countdown ================= */
{
  const C = TRIP.countdown || {};
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const fill = (s, vars) => esc(s || '').replace(/\*([^*]+)\*/g, '<b>$1</b>').replace(/\{(n|total)\}/g, (_, k) => `<b>${vars[k]}</b>`).replace(/\{base\}/g, () => esc(vars.base || ''));
  const diff = Math.round((START - today) / 864e5);
  let msg;
  if (diff > 1) msg = fill(C.before || '{n} days to go', {n: diff});
  else if (diff === 1) msg = fill(C.tomorrow || 'The trip starts *tomorrow*!', {});
  else if (diff === 0) msg = fill(C.today || 'The trip starts *today*!', {});
  else if (today <= END) { const n = -diff + 1, b = baseOf(today); msg = fill(C.during || 'Day {n} of {total}', {n, total: NDAYS, base: b === 'home' ? (C.flying || 'the plane') : (BN[b] || '')}); }
  else msg = fill(C.after || '*GAME CLEAR* · Trip complete.', {});
  document.getElementById('count').innerHTML = msg + '<span class="cur"></span>';
}

/* ================= quests ================= */
const KEY = KEYP;
let saved = {};
try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { saved = {}; }
const boxes = [...document.querySelectorAll('.q-check input')];
document.getElementById('qtotal').textContent = boxes.length;
const tally = () => { document.getElementById('qdone').textContent = boxes.filter(b => b.checked).length; };
boxes.forEach(b => {
  b.checked = !!saved[b.id];
  b.closest('.quest').classList.toggle('done', b.checked);
  b.addEventListener('change', () => {
    saved[b.id] = b.checked;
    b.closest('.quest').classList.toggle('done', b.checked);
    try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {}
    tally();
  });
});
tally();

/* ================= stage detail toggles ================= */
const OPENKEY = KEYP + '-open';
let openState = {};
try { openState = JSON.parse(localStorage.getItem(OPENKEY) || '{}') || {}; } catch (e) { openState = {}; }
const nowBase = (today >= DAYS[0] && today <= DAYS[DAYS.length - 1]) ? baseOf(today) : null;
const toggles = [];
document.querySelectorAll('.stage').forEach(stage => {
  const list = stage.querySelector('.quests'); if (!list) return;
  list.id = list.id || 'q-' + stage.id + '-list';
  const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'st-more';
  btn.setAttribute('aria-controls', list.id);
  const lab = document.createElement('span'), meta = document.createElement('span'); meta.className = 'meta';
  btn.append(lab, meta);
  list.before(btn);
  const set = (open, remember) => {
    list.hidden = !open; btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (remember) { openState[stage.id] = open; try { localStorage.setItem(OPENKEY, JSON.stringify(openState)); } catch (e) {} }
    refresh();
  };
  const refresh = () => {
    const boxes = [...list.querySelectorAll('.q-check input')], done = boxes.filter(b => b.checked).length;
    const ph = window.__phCount ? boxes.reduce((n, b) => n + window.__phCount(b.id), 0) : 0;
    const open = btn.getAttribute('aria-expanded') === 'true';
    lab.textContent = open ? '▲ HIDE DETAILS' : `▼ SEE ${boxes.length} ${boxes.length === 1 ? 'PLACE' : 'PLACES'}`;
    meta.textContent = `✓ ${done}/${boxes.length}` + (ph ? ` · ▣ ${ph} PHOTOS` : '');
  };
  btn.addEventListener('click', () => set(list.hidden, true));
  list.addEventListener('change', refresh);
  toggles.push({stage, list, set, refresh});
  set(stage.id in openState ? !!openState[stage.id] : stage.id === nowBase, false);
});
window.__stageRefresh = () => toggles.forEach(t => t.refresh());
/* open the stage that holds a quest (used by the map bubbles) */
window.__openStageOf = li => { const t = toggles.find(x => x.list.contains(li)); if (t && t.list.hidden) t.set(true, true); };
})();

