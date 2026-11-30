# Tripfolio

Un diario de viaje con estética de JRPG pixel, pensado para publicarse como **artifact de Claude** y compartirse con quienes viajan contigo.

- **Portada** animada con cuenta regresiva y cifras del viaje.
- **Mapa** pixelado con la ruta animada, nombres tocables con burbujas y selector de idioma (los que elijas: ES · EN · IT · 日本語…).
- **Calendario** con dónde se duerme cada noche, días de traslado y días de tour.
- **Etapas** desplegables con sus lugares: descripción, casilla de completado y fotos.
- **Fotos** por lugar o por día, que se ven como una pila de fotos impresas, con un visor y comentarios.
- **Álbum** en carrusel, ordenado por día y por lugar. Cada foto queda en el día de su evento, igual para quien la mire desde cualquier país.
- **Jugadores**: cada persona elige su avatar en su móvil, y sus fotos y comentarios lo llevan.

El ejemplo incluido es un viaje a Japón de octubre-noviembre de 2026.

## Cómo está hecho

```
index.html            esqueleto de la página (sin contenido del viaje)
trip.js               ← EL VIAJE: todo lo que cambia de un viaje a otro
css/quest.css         estilos (colores en variables de :root)
js/engine.js          arma la página desde trip.js: portada, mapa, calendario, etapas
js/photos.js          fotos, jugadores, álbum, comentarios y visor (usa la base de datos de Claude)
js/nav.js             barra de accesos rápidos
examples/             otros viajes de ejemplo (Patagonia, 2 jugadores)
scripts/check-trip.js validador de trip.js
scripts/trip-status.js estado del viaje al abrir Claude Code (hook de inicio)
.claude/skills/        entrevista para crear un viaje (/nuevo-viaje)
```

El motor no nombra ningún lugar: todo sale de `trip.js`. Para un viaje nuevo solo se cambia ese archivo.

## Empezar un viaje nuevo con Claude Code

Necesitas:
- **Claude Code con sesión iniciada en tu cuenta de claude.ai** (`/login`): los artifacts se publican en tu cuenta. Con una clave de API no se pueden publicar.
- **Node.js** para el validador. Python 3 solo si quieres verlo en tu computador.

Pasos:
1. Clona el repositorio, entra a la carpeta y ejecuta `claude`. Acepta confiar en la carpeta: así corre el aviso de inicio.
2. Escribe *"hola"* o `/nuevo-viaje`. Como `trip.js` todavía es el ejemplo (`demo: true`), Claude te hace unas preguntas: destino, fechas, quiénes viajan, bases y noches, lugares imprescindibles y tours reservados. Si ya tienes todo, dilo de una: *"Perú del 3 al 20 de marzo: Lima 3 noches, Cusco 5, Valle Sagrado 2, Arequipa 3. Somos dos."*
3. Te muestra un resumen y, cuando confirmas, reescribe `trip.js`, lo valida, lo publica como artifact nuevo y te da el enlace. El enlace queda guardado en `.tripfolio.local.json` (fuera de git) para las próximas sesiones.
4. Durante el viaje: *"añade este lugar"*, *"el tour pasó al jueves"*, *"hoy fuimos a…"*. Claude actualiza el mismo artifact.

El ejemplo de Japón se copia a `examples/japon.trip.js` antes de reemplazarlo.

El archivo `CLAUDE.md` le explica a Claude cómo trabajar en este repo.

## Editar a mano

Todo está comentado en `trip.js`. Lo esencial:

| Qué | Dónde |
|---|---|
| Fechas y zona horaria | `start`, `end`, `tz` |
| Título y portada | `title`, `hero` (`theme`: `mountain`, `beach`, `city`, `japan-autumn` o `night`) |
| Idiomas del mapa | `langs`, `nativeLang`, `ui` |
| Jugadores | `party` (1 a 6, con avatar de 10×10 en letras) |
| Ciudades base y noches | `stages[].nights` → colorea el calendario |
| Lugares | `stages[].quests` (con `date` fija o elegida en la página con **+ DÍA**) |
| Mapa | `map`: recuadro, polígonos de costa, `waypoints`, `legs` (ruta), `spots` (etiquetas) |
| Calendario | `calendar.notes` (traslados) y `calendar.plans` (qué se hace ese día) |

Antes de publicar:

```bash
node scripts/check-trip.js            # valida trip.js
node scripts/check-trip.js examples/patagonia.trip.js
```

## Verlo en tu computador

Abre `index.html` en el navegador, o sirve la carpeta:

```bash
python3 -m http.server 8000           # y abre http://localhost:8000
```

Fuera de Claude se ve todo menos lo que necesita la base de datos: fotos, álbum, jugadores y comentarios se ocultan solos. Las casillas de completado se guardan en el navegador.

## Publicarlo como artifact

Desde Claude (Claude Code o la app), pide: *"Publica esta carpeta como artifact"*. Se publica `index.html` con estos archivos al lado: `trip.js`, `css/quest.css`, `js/nav.js`, `js/engine.js` y `js/photos.js`. Además, la página necesita las capacidades **db** (datos compartidos) y **assets** (fotos).

Los datos de cada artifact son suyos. Si publicas un viaje nuevo como un artifact nuevo, empieza vacío. Se guardan en:

- `fotos/<id del lugar o dia-AAAA-MM-DD>`: lista de fotos (id del archivo, fecha, autor, comentario).
- `perfiles/party`: nombres de los jugadores.
- `eventos/fechas`: el día elegido para cada lugar sin fecha fija.

> No cambies los `id` de etapas o lugares cuando ya haya fotos: son la llave con la que se guardan.

## Personalizar

- **Sprites**: biblioteca de dibujos de 16×16 en `js/engine.js`. Puedes añadir los tuyos o variantes de color desde `trip.js` (`sprites`, `spriteVariants`).
- **Colores**: variables al inicio de `css/quest.css`.
- **Escena de portada** (`hero.theme`): `mountain` (cumbres nevadas, lago, pinos), `beach` (atardecer, palmera, velero), `city` (skyline nocturno con tren), `japan-autumn` (Fuji, pagoda, momiji, shinkansen) o `night` (genérica). Para un tema nuevo, añade una función en `js/engine.js` y regístrala en `THEMES`.
- **Idiomas**: la interfaz está en español. El mapa cambia entre los idiomas de `langs` (cualquier código; es, en, pt, fr, it, de, ja, ko y zh traen sus textos, y para otro se escriben en `ui`). Cada texto del mapa en `trip.js` acepta `{es, en, …}`. Con `nativeLang` los nombres en la escritura local del destino salen en color en las burbujas.
