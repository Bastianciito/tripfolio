#!/usr/bin/env node
/* Trip status for Claude Code. Run by the SessionStart hook (.claude/settings.json);
   its output goes into Claude's context when the session opens.
   Usage:  node scripts/trip-status.js
   Never fails (exits with 0): if something can't be read, it says so. */
const fs = require('fs'), path = require('path'), vm = require('vm'), {spawnSync} = require('child_process');
const root = path.join(__dirname, '..');
const tripFile = path.join(root, 'trip.js'), localFile = path.join(root, '.tripfolio.local.json');
const out = ['[Tripfolio] Status at session start'];
const say = s => out.push('· ' + s);

let TRIP = null;
if (!fs.existsSync(tripFile)) say('trip.js: DOES NOT EXIST. There is no trip.');
else {
  try { const sb = {window: {}}; vm.runInNewContext(fs.readFileSync(tripFile, 'utf8'), sb); TRIP = sb.window.TRIP || null; }
  catch (e) { say('trip.js: cannot run (' + e.message + ').'); }
}

let mode = 'new';
if (TRIP) {
  const stages = TRIP.stages || [];
  const places = stages.reduce((n, s) => n + (s.quests || []).length, 0);
  say(`trip.js: ${TRIP.demo ? 'EXAMPLE (demo: true)' : 'own trip'} · "${TRIP.title || TRIP.id}" · ${TRIP.start} → ${TRIP.end} · ${stages.length} stages, ${places} places`);
  if (!TRIP.demo) {
    mode = 'journal';
    try {
      const today = new Intl.DateTimeFormat('en-CA', {timeZone: TRIP.tz}).format(new Date());
      const d = s => Date.parse(s + 'T00:00:00Z'), DAY = 864e5;
      const when = today < TRIP.start ? `${(d(TRIP.start) - d(today)) / DAY} days until it starts`
        : today > TRIP.end ? 'the trip is over'
        : `today is day ${(d(today) - d(TRIP.start)) / DAY + 1} of ${(d(TRIP.end) - d(TRIP.start)) / DAY + 1}`;
      say(`Today at the destination (${TRIP.tz}): ${today} · ${when}`);
    } catch (e) { say('invalid tz: check trip.js.'); }
  }
  const check = spawnSync(process.execPath, [path.join(root, 'scripts', 'check-trip.js'), tripFile], {encoding: 'utf8'});
  say('Validation: ' + (check.status === 0 ? 'OK' : 'HAS ERRORS, run node scripts/check-trip.js'));
}

let local = null;
try { local = JSON.parse(fs.readFileSync(localFile, 'utf8')); } catch (e) {}
if (!local || !local.url) say('Published: no record in .tripfolio.local.json (if the trip was already published, find it with Artifact list).');
else if (TRIP && local.tripId && local.tripId !== TRIP.id) say(`Published: the record belongs to another trip (${local.tripId}); this one has no artifact yet.`);
else say(`Published: ${local.url}${local.publishedAt ? ' (' + local.publishedAt + ')' : ''}`);

out.push(mode === 'new'
  ? '→ No trip of their own yet. In your first reply, greet them and offer to create the trip with the new-trip skill (or show the example), even if the user only says "hi".'
  : '→ Journal mode: the user may ask to add places, change dates or tell what they did today. Follow CLAUDE.md.');
console.log(out.join('\n'));
