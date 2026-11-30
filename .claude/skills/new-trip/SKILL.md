---
name: new-trip
description: Guided interview to create a new trip in Tripfolio (destination, dates, travellers, bases, places), write trip.js and publish it as an artifact. Use it when trip.js doesn't exist or is the example (demo true), or when the user asks to create, start or plan a new trip.
---

# New trip

Goal: someone who just cloned the repo ends up with their trip published and a link, by answering short questions. Speak in the user's language, in a playful but clear tone. No code jargon (don't say "trip.js", "stages" or "quests" to the user: say "your trip", "bases", "places").

## Interview rules

- **Extract first.** If the user already gave details ("Peru from March 3 to 20, there are two of us"), don't ask again: confirm and ask only what's missing.
- **Few rounds.** At most 4 rounds before the summary. Group questions into a single numbered message.
- **Everything has a way out.** "I don't know" or "you choose" is always fine: propose something reasonable (verified on the web) and flag it in the summary.
- Use `AskUserQuestion` only for closed choices (round 4). Open questions (destination, names, places) are asked in text.

## Rounds

**0 · Welcome** (if the user hasn't asked for anything specific yet)
Explain in 2-3 lines what it is: a travel journal with a pixel map, calendar, quests and a shared photo album, living at a private Claude link. Offer two paths: *create your trip* or *see the Japan example* (to view it: `python3 -m http.server 8000` and open http://localhost:8000).

**1 · The basics** (and the language the group wants the map in)
1. Where are you going? (country or region)
2. What day do you arrive and what day do you leave? (if the outbound flight spends the night in the air, the trip starts the day you land)
3. Who's travelling? Names, 1 to 6.
4. Do you already know which cities you sleep in and how many nights in each? If not, shall I help you plan the route?

**2 · The route (bases)**
- Ordered list of bases with nights. Check the count: the nights of all bases add up to the days between `start` and `end` (the night of `end` is the flight home). If there are nights left over or missing, ask where they go.
- Ask the arrival and departure times if they matter (landing, flight home) and how they get between bases (train, bus, flight, car).
- If they asked for help: propose a route with nights per base based on their days and tastes, searching the web, and ask for confirmation.

**3 · The places**
- For each base: what do you want to see no matter what? Do you have tours or tickets on a fixed day? (ask for the date and, if there is one, the tour link).
- Offer to suggest 3-5 places per base. It's better to start with few: more can be added during the trip.

**4 · Game details** (with `AskUserQuestion`, each with a recommended option)
- Game name: "<Destination> Quest <year>" (recommended) or their own.
- Map languages: English + the group's language (recommended) · + the destination's local language · English only. Any code works; en, es, pt, fr, it, de, ja, ko and zh ship with the map texts, and for any other write `ui` in the trip. If the destination uses another script (Japanese, Korean, Chinese…), set `nativeLang` and put the local names in `jp`.
- Title screen: propose the one that fits the destination: `mountain` (snowy peaks and lake), `beach` (sunset, palm tree, sailboat), `city` (night skyline with a train), `japan-autumn` (Japan only) or `night` (generic).
- Avatars: default, or the user describes each player (hair, clothing colour).

**5 · Summary and confirmation**
Show a compact table: dates, bases with nights and dates, places per base (✦ on fixed-date or tour ones), players. Mark with *(suggested)* what you proposed. Ask "Shall I build it?" and don't write anything until they say yes.

## Build

1. If `trip.js` has `demo: true` and `examples/japan.trip.js` doesn't exist, copy it there before touching it (so the example isn't lost).
2. Read the whole example `trip.js`: it's the format reference and its comments explain every field. Rewrite it for the new trip **without `demo`**, with a new `id` (`<destination>-<year>`, lowercase with dashes) and keeping each section's comments.
3. Follow `CLAUDE.md` (dates, `tz`, nights, ids, sprites, map). Verify descriptions, opening hours, prices and routes on the web before writing them.
4. Map: `height = round(width × (north − south) / ((east − west) × cosLat))`. Draw the coastline with 20-120 points per landmass; if the destination has no coast within the frame, a single polygon covering the whole frame works as land.
5. Sprites: use the generic ones from the library (plane, tower, castle, boat, bike, volcano, lake, port, wheel, steak, onsen…). If a key place needs another drawing, create it in `sprites` in `trip.js` (16×16 with the engine's palette).
6. `node scripts/check-trip.js` until there are 0 errors; review the warnings.
7. Preview at 390 px if a browser is available (CLAUDE.md, step 8). If not, say so.
8. Publish as a **new artifact** (no `url`), with the `files` and `capabilities` from `CLAUDE.md`.
9. Save the link in `.tripfolio.local.json`:
   `{"url": "<link>", "tripId": "<trip id>", "publishedAt": "YYYY-MM-DD"}`

## When done

Hand over in a few lines:
- The link, and that it's private until they share it: to upload photos, the others need **editor** access; for names and comments, **collaborator** access.
- What they can ask you from now on: *"add the San Pedro market to Cusco"*, *"the tour moved to Thursday"*, *"today we went to Machu Picchu"*, *"change my avatar to red hair"*.
- If they want to save their trip in git, they should ask you (don't commit unless asked).
