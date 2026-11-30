# Tripfolio · guía para Claude

Diario de viaje pixel (JRPG) que se publica como artifact de Claude. El usuario suele pedir "crea mi viaje a X", "añade este lugar", "hoy fuimos a Y" o "cambia las fechas". Responde en el idioma del usuario.

## Al empezar una sesión

El hook de inicio (`scripts/trip-status.js`) deja en tu contexto el estado del viaje. Si no lo ves, ejecútalo tú.

- **Sin viaje propio** (`trip.js` no existe o tiene `demo: true`): en tu primera respuesta, aunque solo digan "hola", da la bienvenida y ofrece crear su viaje con la skill `nuevo-viaje` (o ver el ejemplo). No esperes a que sepan qué pedir.
- **Con viaje propio**: modo diario. Atiende cambios ("añade este lugar", "hoy fuimos a Y") y vuelve a publicar en el mismo `url`.

## Regla principal

**Todo lo que es del viaje va en `trip.js`.** El motor (`js/engine.js`, `js/photos.js`, `js/nav.js`, `css/quest.css`, `index.html`) no nombra lugares, fechas ni personas. Si un cambio necesita tocar el motor, que sirva a cualquier viaje y se configure desde `trip.js`.

## Crear o cambiar un viaje

1. Lee `trip.js` completo: cada sección está comentada con su formato.
2. Fechas `AAAA-MM-DD`; `tz` es una zona IANA del destino (decide el día de cada foto para todos los que miran).
3. `stages[].nights = [primera noche, día de salida)`: las noches no se solapan y van dentro de `start → end`. La noche de `end` es el vuelo de vuelta.
4. Lugares (`quests`): `id` único en todo el viaje, `sprite` de la biblioteca (lista al inicio de `trip.js`), `date` solo si es fija, y `tour: true` para tours reservados. Escribe `names: {es, en, ja}` para las burbujas del mapa.
5. Antes de escribir descripciones, horarios, precios o trayectos, verifícalos en la web: son datos que la gente usa en el viaje.
6. Mapa:
   - `west/east/north` encuadran la región. `cosLat` ≈ coseno de la latitud media. `width` × `height` es la resolución en píxeles (~160 de ancho; el alto según la proporción de la región).
   - `land`: polígonos de costa `[[lon, lat], …]`. Basta un trazado simplificado de 20 a 120 puntos por masa de tierra, pero que la forma se reconozca.
   - `waypoints` + `legs` dibujan la ruta. Un tramo `fly: true` tiene exactamente 2 puntos y una curva por `via`.
   - `spots`: etiquetas tocables de lugares (las bases ya tienen la suya en `stages[].map`). `stars`: puntos sin etiqueta.
7. Valida siempre: `node scripts/check-trip.js` (código de salida 1 = error). Revisa también los avisos.
8. Revisa cómo se ve: `python3 -m http.server 8000` y una captura a 390 px de ancho (móvil). Comprueba que las etiquetas del mapa no se salgan del recuadro.

## No romper datos guardados

Las fotos y fechas viven en la base de datos del artifact, con los ids como llave: `fotos/<quest id>`, `fotos/dia-AAAA-MM-DD`, `perfiles/party` y `eventos/fechas`. **No renombres ni borres el `id` de una etapa o de un lugar que ya tenga fotos.** Si hay que sacar un lugar, revisa antes con la herramienta de datos del artifact si tiene fotos y avisa al usuario.

## Publicar

Con la herramienta Artifact, publica `index.html` con estos archivos:

```
files: {"trip.js": "trip.js", "css/quest.css": "css/quest.css", "js/nav.js": "js/nav.js",
        "js/engine.js": "js/engine.js", "js/photos.js": "js/photos.js"}
capabilities: {"db": {}, "assets": {}}
```

- Viaje nuevo = artifact nuevo (sin `url`): empieza con la base de datos vacía.
- Para actualizar un viaje ya publicado, pasa su `url` y, antes, lee la versión publicada.
- El `url` de cada clon se guarda en `.tripfolio.local.json` (`{"url", "tripId", "publishedAt"}`, fuera de git). Después de publicar, actualízalo. Si falta, busca el artifact con `Artifact list` o pregúntale al usuario antes de crear uno nuevo.
- La página es privada hasta que el dueño la comparte. Para subir fotos hace falta acceso de editor; para nombres y comentarios, de colaborador.

## Estilo

- Estética pixel: bordes duros, sombras planas, sin degradados suaves ni esquinas redondeadas grandes. Los sprites son de 16×16 con la paleta de `js/engine.js`.
- Debe verse bien en móvil (390 px, sin desplazamiento lateral, botones de 44 px).
- Los textos que vienen de `trip.js` o de la base de datos se insertan con `textContent`, nunca como HTML.
- Sin librerías externas. Solo las fuentes de Google ya enlazadas.
