/* Ejemplo corto: un viaje inventado de 5 días por el sur de Chile, con dos jugadores.
   Para probarlo, copia este archivo sobre trip.js (o cambia el <script src> de index.html).
   La costa del mapa es un polígono aproximado: para un viaje real conviene uno más fino. */
window.TRIP = {
  id: 'demo-sur', title: 'Sur Quest', start: '2027-02-10', end: '2027-02-14', tz: 'America/Santiago', langs: ['es', 'en'],
  hero: {theme: 'mountain', kicker: '10.02 → 14.02.2027', big: 'SUR QUEST', sub: 'PATAGONIA'},
  flavor: {map: 'Ruta', calendar: 'Días', stages: 'Etapas', album: 'Fotos', party: 'Grupo'},
  stats: [['Días', 'days'], ['Noches', 'nights'], ['Bases', 'bases'], ['Lugares', 'quests']],
  countdown: {before: 'Faltan {n} días para salir', during: 'Día {n} de {total} · Hoy en {base}', after: '*FIN* · Viaje completado.'},
  party: [{id: 'a', name: 'Ana', color: '#ff5a3c'}, {id: 'b', name: 'Beto', color: '#4ccf6a'}],
  stages: [
    {id: 'pucon', color: '#ff8c42', sprite: 'volcano', name: 'Pucón', tag: 'STAGE 1', when: '10 → 12 FEB', detail: '2 noches', nights: ['2027-02-10', '2027-02-12'],
     text: 'Volcán y lagos.', map: {at: [-71.97, -39.28], label: {es: 'Pucón', en: 'Pucon'}},
     quests: [{id: 'q-volcan', sprite: 'volcano', name: 'Subir el volcán', date: '2027-02-11', tour: true, desc: 'Salida 6:00.'}]},
    {id: 'frutillar', color: '#5fd3e0', sprite: 'lake', name: 'Frutillar', tag: 'STAGE 2', when: '12 → 14 FEB', detail: '2 noches', nights: ['2027-02-12', '2027-02-14'],
     map: {at: [-73.05, -41.12], pos: 'r', label: 'Frutillar'},
     quests: [{id: 'q-teatro', sprite: 'lake', name: 'Teatro del Lago', desc: 'Junto al lago Llanquihue, con vista a los volcanes.'}]},
  ],
  calendar: {notes: {'2027-02-12': 'Traslado a Frutillar.'}},
  map: {west: -75, east: -70, north: -38, cosLat: 0.76, width: 120, height: 140,
    land: [[[-73.6,-38],[-70,-38],[-70,-43.5],[-72.9,-43.5],[-73.9,-42.5],[-73.5,-41],[-73.7,-39.5]]],
    waypoints: {pucon: [-71.97, -39.28], frutillar: [-73.05, -41.12]},
    legs: [{path: ['pucon'], to: 'pucon', when: '10 FEB', say: {es: 'Llegamos a Pucón.', en: 'We arrive in Pucón.'}},
           {path: ['pucon', 'frutillar'], to: 'frutillar', when: '12 FEB', say: {es: 'Rumbo al sur.'}}]},
  finale: {line: 'Fin · 14 FEB'},
};
