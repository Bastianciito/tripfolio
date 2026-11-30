#!/usr/bin/env node
/* Estado del viaje para Claude Code. Lo ejecuta el hook SessionStart (.claude/settings.json)
   y su salida entra al contexto de Claude al abrir la sesión.
   Uso:  node scripts/trip-status.js
   Nunca falla (sale con 0): si algo no se puede leer, lo dice. */
const fs = require('fs'), path = require('path'), vm = require('vm'), {spawnSync} = require('child_process');
const root = path.join(__dirname, '..');
const tripFile = path.join(root, 'trip.js'), localFile = path.join(root, '.tripfolio.local.json');
const out = ['[Tripfolio] Estado al abrir la sesión'];
const say = s => out.push('· ' + s);

let TRIP = null;
if (!fs.existsSync(tripFile)) say('trip.js: NO EXISTE. No hay viaje.');
else {
  try { const sb = {window: {}}; vm.runInNewContext(fs.readFileSync(tripFile, 'utf8'), sb); TRIP = sb.window.TRIP || null; }
  catch (e) { say('trip.js: no se puede ejecutar (' + e.message + ').'); }
}

let mode = 'nuevo';
if (TRIP) {
  const stages = TRIP.stages || [];
  const places = stages.reduce((n, s) => n + (s.quests || []).length, 0);
  say(`trip.js: ${TRIP.demo ? 'EJEMPLO (demo: true)' : 'viaje propio'} · "${TRIP.title || TRIP.id}" · ${TRIP.start} → ${TRIP.end} · ${stages.length} etapas, ${places} lugares`);
  if (!TRIP.demo) {
    mode = 'diario';
    try {
      const today = new Intl.DateTimeFormat('en-CA', {timeZone: TRIP.tz}).format(new Date());
      const d = s => Date.parse(s + 'T00:00:00Z'), DAY = 864e5;
      const when = today < TRIP.start ? `faltan ${(d(TRIP.start) - d(today)) / DAY} días para empezar`
        : today > TRIP.end ? 'el viaje ya terminó'
        : `hoy es el día ${(d(today) - d(TRIP.start)) / DAY + 1} de ${(d(TRIP.end) - d(TRIP.start)) / DAY + 1}`;
      say(`Hoy en el destino (${TRIP.tz}): ${today} · ${when}`);
    } catch (e) { say('tz no válida: revisa trip.js.'); }
  }
  const check = spawnSync(process.execPath, [path.join(root, 'scripts', 'check-trip.js'), tripFile], {encoding: 'utf8'});
  say('Validación: ' + (check.status === 0 ? 'OK' : 'CON ERRORES, corre node scripts/check-trip.js'));
}

let local = null;
try { local = JSON.parse(fs.readFileSync(localFile, 'utf8')); } catch (e) {}
if (!local || !local.url) say('Publicado: sin registro en .tripfolio.local.json (si el viaje ya se publicó, búscalo con Artifact list).');
else if (TRIP && local.tripId && local.tripId !== TRIP.id) say(`Publicado: el registro es de otro viaje (${local.tripId}); este aún no tiene artifact.`);
else say(`Publicado: ${local.url}${local.publishedAt ? ' (' + local.publishedAt + ')' : ''}`);

out.push(mode === 'nuevo'
  ? '→ Aún no hay viaje propio. En tu primera respuesta, saluda y ofrece crear el viaje con la skill nuevo-viaje (o mostrar el ejemplo), aunque el usuario solo diga "hola".'
  : '→ Modo diario: el usuario puede pedir añadir lugares, cambiar fechas o contar qué hizo hoy. Sigue CLAUDE.md.');
console.log(out.join('\n'));
