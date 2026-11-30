---
name: nuevo-viaje
description: Entrevista guiada para crear un viaje nuevo en Tripfolio (destino, fechas, viajeros, bases, lugares), escribir trip.js y publicarlo como artifact. Úsala cuando trip.js no existe o es el ejemplo (demo true), o cuando el usuario pide crear, empezar o planificar un viaje nuevo.
---

# Nuevo viaje

Objetivo: que alguien que acaba de clonar el repo termine con su viaje publicado y un enlace, contestando preguntas cortas. Habla en el idioma del usuario, en tono de juego pero claro. Nada de jerga del código (no digas "trip.js", "stages" ni "quests" al usuario: di "tu viaje", "bases", "lugares").

## Reglas de la entrevista

- **Extrae primero.** Si el usuario ya dio datos ("Perú del 3 al 20 de marzo, somos dos"), no los vuelvas a preguntar: confirma y pregunta solo lo que falta.
- **Pocas rondas.** Máximo 4 rondas antes del resumen. Agrupa preguntas en un solo mensaje numerado.
- **Todo tiene salida.** "No sé" o "elige tú" siempre vale: propones algo razonable (verificado en la web) y lo marcas en el resumen.
- Usa `AskUserQuestion` solo para elecciones cerradas (ronda 4). Lo abierto (destino, nombres, lugares) se pregunta en texto.

## Rondas

**0 · Bienvenida** (si el usuario aún no pidió nada concreto)
Explica en 2-3 líneas qué es: un diario de viaje con mapa pixel, calendario, misiones y álbum de fotos compartido, que queda en un enlace privado de Claude. Ofrece dos caminos: *crear tu viaje* o *ver el ejemplo de Japón* (para verlo: `python3 -m http.server 8000` y abrir http://localhost:8000).

**1 · Lo básico** (y el idioma en que el grupo quiere ver el mapa)
1. ¿A dónde vas? (país o región)
2. ¿Qué día llegas y qué día vuelves? (si el vuelo de ida pasa la noche en el aire, el viaje empieza el día que aterrizas)
3. ¿Quiénes viajan? Nombres, de 1 a 6.
4. ¿Ya sabes en qué ciudades duermes y cuántas noches en cada una? Si no, ¿te ayudo a armar la ruta?

**2 · La ruta (bases)**
- Lista ordenada de bases con noches. Comprueba la cuenta: las noches de todas las bases suman los días entre `start` y `end` (la noche de `end` es el vuelo de vuelta). Si sobran o faltan noches, pregunta dónde van.
- Pregunta la hora de llegada y salida si importa (aterrizaje, vuelo de vuelta) y cómo se mueven entre bases (tren, bus, vuelo, auto).
- Si pidió ayuda: propone una ruta con noches por base según sus días y gustos, buscando en la web, y pide confirmación.

**3 · Los lugares**
- Por cada base: ¿qué quieres ver sí o sí? ¿Tienes tours o entradas con día fijo? (pide fecha y, si hay, el enlace del tour).
- Ofrece sugerir 3-5 lugares por base. Es mejor empezar con pocos: luego se añaden durante el viaje.

**4 · Detalles del juego** (con `AskUserQuestion`, todas con opción recomendada)
- Nombre del juego: "<Destino> Quest <año>" (recomendado) o uno propio.
- Idiomas del mapa: español + inglés (recomendado) · + el idioma local del destino · solo español. Cualquier código vale; es, en, pt, fr, it, de, ja, ko y zh traen los textos del mapa, y para otro escribe `ui` en el viaje. Si el destino tiene otra escritura (japonés, coreano, chino…), pon `nativeLang` y los nombres locales en `jp`.
- Portada: propón la que calce con el destino: `mountain` (cumbres nevadas y lago), `beach` (atardecer, palmera, velero), `city` (skyline nocturno con tren), `japan-autumn` (solo Japón) o `night` (genérica).
- Avatares: por defecto, o el usuario describe a cada jugador (pelo, color de ropa).

**5 · Resumen y confirmación**
Muestra una tabla compacta: fechas, bases con noches y fechas, lugares por base (✦ en los de fecha fija o tour), jugadores. Marca con *(sugerido)* lo que propusiste tú. Pregunta "¿Lo armo?" y no escribas nada hasta el sí.

## Construir

1. Si `trip.js` tiene `demo: true` y no existe `examples/japon.trip.js`, cópialo ahí antes de tocarlo (así el ejemplo no se pierde).
2. Lee el `trip.js` de ejemplo completo: es la referencia del formato y sus comentarios explican cada campo. Reescríbelo para el viaje nuevo **sin `demo`**, con `id` nuevo (`<destino>-<año>`, minúsculas y guiones) y conservando los comentarios de cada sección.
3. Sigue `CLAUDE.md` (fechas, `tz`, noches, ids, sprites, mapa). Verifica en la web descripciones, horarios, precios y trayectos antes de escribirlos.
4. Mapa: `height = round(width × (north − south) / ((east − west) × cosLat))`. Dibuja la costa con 20-120 puntos por masa de tierra; si el destino no tiene costa en el recuadro, un solo polígono que cubra todo el recuadro hace de tierra.
5. Sprites: usa los genéricos de la biblioteca (plane, tower, castle, boat, bike, volcano, lake, port, wheel, steak, onsen…). Si un lugar clave necesita otro dibujo, créalo en `sprites` de `trip.js` (16×16 con la paleta del motor).
6. `node scripts/check-trip.js` hasta 0 errores; revisa los avisos.
7. Vista previa a 390 px si hay navegador disponible (CLAUDE.md, paso 8). Si no lo hay, dilo.
8. Publica como **artifact nuevo** (sin `url`), con los `files` y `capabilities` de `CLAUDE.md`.
9. Guarda el enlace en `.tripfolio.local.json`:
   `{"url": "<enlace>", "tripId": "<id del viaje>", "publishedAt": "AAAA-MM-DD"}`

## Al terminar

Entrega en pocas líneas:
- El enlace, y que es privado hasta que lo compartan: para subir fotos, los demás necesitan acceso de **editor**; para nombres y comentarios, de **colaborador**.
- Qué pueden pedirte desde ahora: *"añade el mercado de San Pedro a Cusco"*, *"el tour pasó al jueves"*, *"hoy fuimos a Machu Picchu"*, *"cambia mi avatar a pelo rojo"*.
- Si quieren guardar su viaje en git, que te lo pidan (no hagas commit sin que lo pidan).
