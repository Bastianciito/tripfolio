# Tripfolio · guide for Claude

A pixel (JRPG) travel journal published as a Claude artifact. The user usually asks "create my trip to X", "add this place", "today we went to Y" or "change the dates". Reply in the user's language.

## At the start of a session

The start-up hook (`scripts/trip-status.js`) puts the trip status in your context. If you don't see it, run it yourself.

- **No trip of their own** (`trip.js` doesn't exist or has `demo: true`): in your first reply, even if they only say "hi", welcome them and offer to create their trip with the `new-trip` skill (or to show the example). Don't wait for them to know what to ask.
- **Their own trip**: journal mode. Handle changes ("add this place", "today we went to Y") and republish to the same `url`.

## Main rule

**Everything that belongs to the trip goes in `trip.js`.** The engine (`js/engine.js`, `js/photos.js`, `js/nav.js`, `css/quest.css`, `index.html`) never names places, dates or people. If a change needs to touch the engine, it must work for any trip and be configured from `trip.js`.

## Create or change a trip

1. Read all of `trip.js`: each section is commented with its format.
2. Dates are `YYYY-MM-DD`; `tz` is an IANA zone of the destination (it decides each photo's day for everyone viewing).
3. `stages[].nights = [first night, departure day)`: nights don't overlap and fall within `start → end`. The night of `end` is the flight home.
4. Places (`quests`): `id` unique across the whole trip, `sprite` from the library (listed at the top of `trip.js`), `date` only if it's fixed, and `tour: true` for booked tours. Write `names: {en, es, ja}` for the map bubbles.
5. Before writing descriptions, opening hours, prices or routes, verify them on the web: people rely on this data during the trip.
6. Map:
   - `west/east/north` frame the region. `cosLat` ≈ cosine of the mean latitude. `width` × `height` is the resolution in pixels (~160 wide; the height follows the region's proportions).
   - `land`: coastline polygons `[[lon, lat], …]`. A simplified outline of 20 to 120 points per landmass is enough, as long as the shape is recognisable.
   - `waypoints` + `legs` draw the route. A `fly: true` leg has exactly 2 points and curves through `via`.
   - `spots`: tappable place labels (bases already have their own in `stages[].map`). `stars`: unlabelled points.
7. Always validate: `node scripts/check-trip.js` (exit code 1 = error). Review the warnings too.
8. Check how it looks: `python3 -m http.server 8000` and a screenshot at 390 px wide (mobile). Make sure the map labels don't spill out of the frame.

## Don't break saved data

Photos and dates live in the artifact's database, keyed by ids: `fotos/<quest id>`, `fotos/dia-YYYY-MM-DD`, `perfiles/party` and `eventos/fechas`. These key names stay in Spanish on purpose so already-published trips keep their data; don't rename them. **Don't rename or delete the `id` of a stage or place that already has photos.** If a place has to go, first check with the artifact data tool whether it has photos and tell the user.

## Publish

With the Artifact tool, publish `index.html` with these files:

```
files: {"trip.js": "trip.js", "css/quest.css": "css/quest.css", "js/nav.js": "js/nav.js",
        "js/engine.js": "js/engine.js", "js/photos.js": "js/photos.js"}
capabilities: {"db": {}, "assets": {}}
```

- New trip = new artifact (no `url`): it starts with an empty database.
- To update an already-published trip, pass its `url` and read the published version first.
- Each clone's `url` is saved in `.tripfolio.local.json` (`{"url", "tripId", "publishedAt"}`, outside git). Update it after publishing. If it's missing, look for the artifact with `Artifact list` or ask the user before creating a new one.
- The page is private until the owner shares it. Uploading photos needs editor access; names and comments need collaborator access.

## Style

- Pixel look: hard edges, flat shadows, no soft gradients or large rounded corners. Sprites are 16×16 using the palette in `js/engine.js`.
- It must look good on mobile (390 px, no horizontal scroll, 44 px buttons).
- Text that comes from `trip.js` or the database is inserted with `textContent`, never as HTML.
- No external libraries. Only the Google Fonts already linked.
- Code, comments and docs in this repo are in English.
