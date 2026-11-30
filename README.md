# Tripfolio

A pixel-art JRPG travel journal, built to be published as a **Claude artifact** and shared with the people you travel with.

- Animated **title screen** with a countdown and trip stats.
- Pixel **map** with an animated route, tappable place names with bubbles, and a language switch (any you choose: EN · ES · IT · 日本語…).
- **Calendar** showing where you sleep each night, travel days and tour days.
- Collapsible **stages** with their places: description, done checkbox and photos.
- **Photos** per place or per day, shown as a stack of printed photos, with a viewer and comments.
- **Album** carousel, sorted by day and by place. Each photo stays on the day of its event, the same for anyone viewing from any country.
- **Players**: each person picks their avatar on their phone, and their photos and comments carry it.

The bundled example is a trip to Japan in October–November 2026.

## How it's built

```
index.html             page skeleton (no trip content)
trip.js                ← THE TRIP: everything that changes from one trip to another
css/quest.css          styles (colours as variables on :root)
js/engine.js           builds the page from trip.js: title screen, map, calendar, stages
js/photos.js           photos, players, album, comments and viewer (uses Claude's database)
js/nav.js              quick-access bar
examples/              other example trips (Patagonia, 2 players)
scripts/check-trip.js  trip.js validator
scripts/trip-status.js trip status when Claude Code opens (session start hook)
.claude/skills/        interview to create a trip (/new-trip)
```

The engine never names a place: everything comes from `trip.js`. For a new trip, only that file changes.

## Start a new trip with Claude Code

You need:
- **Claude Code signed in to your claude.ai account** (`/login`): artifacts are published to your account. They can't be published with an API key.
- **Node.js** for the validator. Python 3 only if you want to preview it on your computer.

Steps:
1. Clone the repository, open the folder and run `claude`. Accept trusting the folder so the start-up notice runs.
2. Type *"hi"* or `/new-trip`. Since `trip.js` is still the example (`demo: true`), Claude asks you a few questions: destination, dates, who's travelling, bases and nights, must-see places and booked tours. If you already have it all, say it in one go: *"Peru from March 3 to 20: Lima 3 nights, Cusco 5, Sacred Valley 2, Arequipa 3. There are two of us."*
3. It shows you a summary and, once you confirm, rewrites `trip.js`, validates it, publishes it as a new artifact and gives you the link. The link is saved in `.tripfolio.local.json` (outside git) for future sessions.
4. During the trip: *"add this place"*, *"the tour moved to Thursday"*, *"today we went to…"*. Claude updates the same artifact.

The Japan example is copied to `examples/japan.trip.js` before it's replaced.

`CLAUDE.md` explains to Claude how to work in this repo.

## Edit by hand

Everything is commented in `trip.js`. The essentials:

| What | Where |
|---|---|
| Dates and time zone | `start`, `end`, `tz` |
| Title and title screen | `title`, `hero` (`theme`: `mountain`, `beach`, `city`, `japan-autumn` or `night`) |
| Map languages | `langs`, `nativeLang`, `ui` |
| Players | `party` (1 to 6, with a 10×10 avatar drawn in letters) |
| Base cities and nights | `stages[].nights` → colours the calendar |
| Places | `stages[].quests` (with a fixed `date`, or picked on the page with **+ DAY**) |
| Map | `map`: bounding box, coastline polygons, `waypoints`, `legs` (route), `spots` (labels) |
| Calendar | `calendar.notes` (travel days) and `calendar.plans` (what happens that day) |

Before publishing:

```bash
node scripts/check-trip.js            # validates trip.js
node scripts/check-trip.js examples/patagonia.trip.js
```

## Preview it on your computer

Open `index.html` in the browser, or serve the folder:

```bash
python3 -m http.server 8000           # then open http://localhost:8000
```

Outside Claude everything shows except what needs the database: photos, album, players and comments hide themselves. The done checkboxes are saved in the browser.

## Publish it as an artifact

From Claude (Claude Code or the app), ask: *"Publish this folder as an artifact"*. `index.html` is published with these files next to it: `trip.js`, `css/quest.css`, `js/nav.js`, `js/engine.js` and `js/photos.js`. The page also needs the **db** (shared data) and **assets** (photos) capabilities.

Each artifact owns its data. If you publish a new trip as a new artifact, it starts empty. Data is stored in:

- `fotos/<place id or dia-YYYY-MM-DD>`: list of photos (file id, date, author, comment).
- `perfiles/party`: player names.
- `eventos/fechas`: the day picked for each place without a fixed date.

These storage keys keep their original (Spanish) names so trips published before the translation keep their photos.

> Don't change stage or place `id`s once there are photos: they're the key the photos are stored under.

## Customise

- **Sprites**: library of 16×16 drawings in `js/engine.js`. You can add your own, or colour variants, from `trip.js` (`sprites`, `spriteVariants`).
- **Colours**: variables at the top of `css/quest.css`.
- **Title-screen scene** (`hero.theme`): `mountain` (snowy peaks, lake, pines), `beach` (sunset, palm tree, sailboat), `city` (night skyline with a train), `japan-autumn` (Fuji, pagoda, momiji, shinkansen) or `night` (generic). For a new theme, add a function in `js/engine.js` and register it in `THEMES`.
- **Languages**: the interface is in English. The map switches between the languages in `langs` (any code; en, es, pt, fr, it, de, ja, ko and zh ship with their texts, and for any other you write them in `ui`). Every map text in `trip.js` accepts `{en, es, …}`. With `nativeLang`, names in the destination's own script show in colour in the bubbles.
