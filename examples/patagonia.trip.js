/* Short example: a made-up 5-day trip through southern Chile, with two players.
   To try it, copy this file over trip.js (or change the <script src> in index.html).
   The map coastline is a rough polygon: a real trip deserves a finer one. */
window.TRIP = {
  id: 'demo-south', title: 'South Quest', start: '2027-02-10', end: '2027-02-14', tz: 'America/Santiago', langs: ['en', 'es'],
  hero: {theme: 'mountain', kicker: '10.02 → 14.02.2027', big: 'SOUTH QUEST', sub: 'PATAGONIA'},
  flavor: {map: 'Route', calendar: 'Days', stages: 'Stages', album: 'Photos', party: 'Group'},
  stats: [['Days', 'days'], ['Nights', 'nights'], ['Bases', 'bases'], ['Places', 'quests']],
  countdown: {before: '{n} days until we leave', during: 'Day {n} of {total} · Today in {base}', after: '*THE END* · Trip complete.'},
  party: [{id: 'a', name: 'Ana', color: '#ff5a3c'}, {id: 'b', name: 'Beto', color: '#4ccf6a'}],
  stages: [
    {id: 'pucon', color: '#ff8c42', sprite: 'volcano', name: 'Pucón', tag: 'STAGE 1', when: '10 → 12 FEB', detail: '2 nights', nights: ['2027-02-10', '2027-02-12'],
     text: 'Volcano and lakes.', map: {at: [-71.97, -39.28], label: {en: 'Pucón', es: 'Pucón'}},
     quests: [{id: 'q-volcano', sprite: 'volcano', name: 'Climb the volcano', date: '2027-02-11', tour: true, desc: 'Departs at 6:00.'}]},
    {id: 'frutillar', color: '#5fd3e0', sprite: 'lake', name: 'Frutillar', tag: 'STAGE 2', when: '12 → 14 FEB', detail: '2 nights', nights: ['2027-02-12', '2027-02-14'],
     map: {at: [-73.05, -41.12], pos: 'r', label: 'Frutillar'},
     quests: [{id: 'q-theatre', sprite: 'lake', name: 'Teatro del Lago', desc: 'On the shore of Lake Llanquihue, with views of the volcanoes.'}]},
  ],
  calendar: {notes: {'2027-02-12': 'Transfer to Frutillar.'}},
  map: {west: -75, east: -70, north: -38, cosLat: 0.76, width: 120, height: 140,
    land: [[[-73.6,-38],[-70,-38],[-70,-43.5],[-72.9,-43.5],[-73.9,-42.5],[-73.5,-41],[-73.7,-39.5]]],
    waypoints: {pucon: [-71.97, -39.28], frutillar: [-73.05, -41.12]},
    legs: [{path: ['pucon'], to: 'pucon', when: '10 FEB', say: {en: 'We arrive in Pucón.', es: 'Llegamos a Pucón.'}},
           {path: ['pucon', 'frutillar'], to: 'frutillar', when: '12 FEB', say: {en: 'Heading south.'}}]},
  finale: {line: 'The end · 14 FEB'},
};
