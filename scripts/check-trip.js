#!/usr/bin/env node
/* Checks a trip file before publishing.
   Usage:  node scripts/check-trip.js [trip.js]
   Exit code 1 when something would break the page; warnings are printed but don't fail. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const file = path.resolve(process.argv[2] || path.join(root, 'trip.js'));
const errors = [], warns = [];
const err = m => errors.push(m), warn = m => warns.push(m);

let TRIP;
try { const sandbox = {window: {}}; vm.runInNewContext(fs.readFileSync(file, 'utf8'), sandbox, {filename: file}); TRIP = sandbox.window.TRIP; }
catch (e) { console.error('✗ trip file does not run:', e.message); process.exit(1); }
if (!TRIP || typeof TRIP !== 'object') { console.error('✗ the file must set window.TRIP = {...}'); process.exit(1); }

/* sprite names known to the engine */
const engine = fs.readFileSync(path.join(root, 'js', 'engine.js'), 'utf8');
const block = (start) => { const i = engine.indexOf(start); return i < 0 ? '' : engine.slice(i, engine.indexOf('\n};', i)); };
const keysOf = txt => [...txt.matchAll(/^\s*'?([a-z0-9-]+)'?\s*:\s*\[/gm)].map(m => m[1]);
const SPRITES = new Set([...keysOf(block('const SPR = {')), ...keysOf(block('const VARIANT = {')),
  ...Object.keys(TRIP.sprites || {}), ...Object.keys(TRIP.spriteVariants || {})]);

const isDay = v => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(new Date(v + 'T00:00:00'));
const day = v => new Date(v + 'T00:00:00');
const isPt = p => Array.isArray(p) && p.length === 2 && p.every(n => typeof n === 'number' && isFinite(n));

/* identity + dates */
if (!TRIP.id || !/^[a-z0-9-]+$/.test(TRIP.id)) err('id: use lowercase letters, numbers and dashes (it prefixes what each phone remembers)');
if (!isDay(TRIP.start) || !isDay(TRIP.end)) err('start / end must be dates like 2026-10-21');
else if (day(TRIP.end) < day(TRIP.start)) err('end is before start');
const inTrip = v => isDay(v) && isDay(TRIP.start) && isDay(TRIP.end) && day(v) >= day(TRIP.start) && day(v) <= day(TRIP.end);
try { new Intl.DateTimeFormat('en', {timeZone: TRIP.tz}); } catch (e) { err(`tz "${TRIP.tz}" is not an IANA time zone (e.g. Asia/Tokyo, America/Santiago)`); }
if (!TRIP.tz) err('tz is missing: it decides which day each photo belongs to');

/* map languages + hero theme (read from the engine so the lists never drift) */
const uiBlock = block('const UI = {');
const UI_LANGS = new Set([...uiBlock.matchAll(/^\s{2}([a-z]{2,3}): \{/gm)].map(m => m[1]));
const langs = TRIP.langs == null ? ['en'] : TRIP.langs;
if (!Array.isArray(langs) || !langs.length) err('langs must be a list of language codes, e.g. [\'en\', \'es\']');
else langs.forEach(l => {
  if (typeof l !== 'string' || !/^[a-z]{2,3}(-[A-Za-z0-9]{2,8})?$/.test(l)) err(`langs: "${l}" is not a language code like 'it' or 'pt-BR'`);
  else if (!UI_LANGS.has(l.split('-')[0]) && !(TRIP.ui || {})[l]) warn(`langs: "${l}" has no built-in map texts; add ui.${l} in the trip or they show in English`);
});
if (TRIP.nativeLang && Array.isArray(langs) && !langs.includes(TRIP.nativeLang)) warn(`nativeLang "${TRIP.nativeLang}" is not in langs`);
const themes = (engine.match(/const THEMES = \{([^}]*)\}/) || [, ''])[1].match(/'?([a-z-]+)'?\s*:/g) || [];
const THEME_NAMES = themes.map(t => t.replace(/['\s:]/g, ''));
if (TRIP.hero && TRIP.hero.theme && !THEME_NAMES.includes(TRIP.hero.theme)) warn(`hero.theme "${TRIP.hero.theme}" does not exist (${THEME_NAMES.join(', ')}); 'night' is used`);

/* party */
const party = TRIP.party || [];
if (!party.length) warn('party is empty: a default player will be used');
if (party.length > 6) warn('only the first 6 players are used');
const pids = new Set();
party.forEach((p, i) => {
  if (!p.id) err(`party[${i}] has no id`); else if (pids.has(p.id)) err(`party: repeated id "${p.id}"`); else pids.add(p.id);
  if (p.avatar && (!Array.isArray(p.avatar) || new Set(p.avatar.map(r => r.length)).size !== 1)) err(`party "${p.id}": avatar rows must all be the same length`);
  if (p.avatar && p.pal) { const used = new Set(p.avatar.join('').replace(/[.skm]/g, '')); used.forEach(ch => { if (!p.pal[ch]) warn(`party "${p.id}": letter "${ch}" in the avatar has no colour in pal`); }); }
});

/* stages + quests */
const stages = Array.isArray(TRIP.stages) ? TRIP.stages : (err('stages must be a list'), []);
const sids = new Set(), qids = new Set();
stages.forEach((s, i) => {
  const where = `stage "${s.id || i}"`;
  if (!s.id || !/^[a-z0-9-]+$/.test(s.id)) err(`${where}: id must be lowercase letters, numbers and dashes`);
  else if (sids.has(s.id)) err(`repeated stage id "${s.id}"`); else sids.add(s.id);
  if (!s.name) err(`${where}: name is missing`);
  if (s.sprite && !SPRITES.has(s.sprite)) err(`${where}: unknown sprite "${s.sprite}"`);
  if (s.nights) {
    if (!Array.isArray(s.nights) || s.nights.length !== 2 || !s.nights.every(isDay)) err(`${where}: nights must be ['first night', 'day you leave']`);
    else { if (day(s.nights[1]) <= day(s.nights[0])) err(`${where}: nights end must be after its start`);
           if (!inTrip(s.nights[0]) || !inTrip(s.nights[1])) warn(`${where}: nights fall outside start → end`); }
  }
  if (s.map && !isPt(s.map.at)) err(`${where}: map.at must be [longitude, latitude]`);
  (s.quests || []).forEach((q, j) => {
    const qw = `${where} › quest "${q.id || j}"`;
    if (!q.id) err(`${qw}: id is missing`); else if (qids.has(q.id) || sids.has(q.id)) err(`repeated id "${q.id}"`); else qids.add(q.id);
    if (!q.name) err(`${qw}: name is missing`);
    if (q.sprite && !SPRITES.has(q.sprite)) err(`${qw}: unknown sprite "${q.sprite}"`);
    if (q.date && !isDay(q.date)) err(`${qw}: date must look like 2026-10-24`);
    else if (q.date && !inTrip(q.date)) warn(`${qw}: date is outside the trip`);
    if (q.link && !/^https:\/\//.test(q.link.href || '')) err(`${qw}: link.href must start with https://`);
  });
});
const ranges = stages.filter(s => Array.isArray(s.nights) && s.nights.every(isDay)).map(s => [s.id, day(s.nights[0]), day(s.nights[1])]);
ranges.forEach((a, i) => ranges.slice(i + 1).forEach(b => { if (a[1] < b[2] && b[1] < a[2]) warn(`nights of "${a[0]}" and "${b[0]}" overlap`); }));

/* calendar */
const cal = TRIP.calendar || {};
['notes', 'plans'].forEach(k => Object.keys(cal[k] || {}).forEach(d => { if (!isDay(d)) err(`calendar.${k}: "${d}" is not a date`); else if (!inTrip(d)) warn(`calendar.${k}: ${d} is outside the trip`); }));

/* map */
const M = TRIP.map || {};
if (!(M.west < M.east)) err('map: west must be smaller than east');
if (typeof M.north !== 'number') err('map: north is missing');
if (!Array.isArray(M.land) || !M.land.length) warn('map: no land polygons, the map will be all sea');
(M.land || []).forEach((poly, i) => { if (!Array.isArray(poly) || poly.length < 3 || !poly.every(isPt)) err(`map.land[${i}]: needs 3+ [lon, lat] points`); });
const wps = M.waypoints || {};
Object.entries(wps).forEach(([k, p]) => { if (!isPt(p)) err(`map.waypoints.${k} must be [lon, lat]`); });
if (!(M.legs || []).length) warn('map: no legs, the traveller will not move');
(M.legs || []).forEach((L, i) => {
  (L.path || []).forEach(k => { if (!wps[k]) err(`map.legs[${i}]: waypoint "${k}" does not exist`); });
  if (L.to && !sids.has(L.to)) warn(`map.legs[${i}]: "to" should be a stage id (it highlights that base)`);
  if (L.fly && (L.path || []).length !== 2) warn(`map.legs[${i}]: a flight needs exactly 2 waypoints`);
});
(M.spots || []).forEach(sp => {
  if (!sp.key) err('map.spots: a spot has no key');
  if (!isPt(sp.at)) err(`map.spots "${sp.key}": at must be [lon, lat]`);
  if (sp.stage && !sids.has(sp.stage)) err(`map.spots "${sp.key}": stage "${sp.stage}" does not exist`);
  (sp.quests || []).forEach(id => { if (!qids.has(id)) err(`map.spots "${sp.key}": quest "${id}" does not exist`); });
});
(M.stars || []).forEach((p, i) => { if (!isPt(p)) err(`map.stars[${i}] must be [lon, lat]`); });
const inBox = p => p[0] >= M.west && p[0] <= M.east && p[1] <= M.north;
[...stages.filter(s => s.map && isPt(s.map.at)).map(s => [s.id, s.map.at]), ...(M.spots || []).filter(s => isPt(s.at)).map(s => [s.key, s.at])]
  .forEach(([k, p]) => { if (!inBox(p)) warn(`"${k}" is outside the map box`); });
if (TRIP.finale && TRIP.finale.sprite && !SPRITES.has(TRIP.finale.sprite)) err(`finale: unknown sprite "${TRIP.finale.sprite}"`);

/* report */
const name = path.relative(process.cwd(), file) || file;
warns.forEach(w => console.log('⚠ ' + w));
errors.forEach(e => console.log('✗ ' + e));
console.log(errors.length ? `\n${name}: ${errors.length} error(s), ${warns.length} warning(s)` :
  `✓ ${name}: ${stages.length} stages, ${qids.size} places, ${(M.legs || []).length} route legs` + (warns.length ? ` (${warns.length} warning(s))` : ''));
process.exit(errors.length ? 1 : 0);
