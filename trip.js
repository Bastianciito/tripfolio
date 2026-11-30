/* =====================================================================
   QUEST · CONFIGURACIÓN DEL VIAJE
   ---------------------------------------------------------------------
   Todo lo que cambia de un viaje a otro vive en este archivo. El motor
   (js/engine.js y js/photos.js) lee window.TRIP y arma la página sola:
   portada, contador, mapa, calendario, etapas, lugares, álbum y jugadores.

   Para un viaje nuevo: cambia los datos de este archivo y vuelve a publicar.
   Este ejemplo es un viaje a Japón de octubre-noviembre de 2026. En
   examples/ hay otro más corto (Patagonia) con dos jugadores.

   Convenciones
   · Fechas: 'AAAA-MM-DD'.
   · Textos con idiomas: {es: '…', en: '…', ja: '…'} con los códigos de `langs`.
     El español se usa en toda la página; los demás idiomas solo en la sección
     del mapa (selector de idioma). Si falta un idioma se usa el español.
   · `jp` en etapas y lugares = nombre en la escritura local (`nativeLang`).
   · Coordenadas: [longitud, latitud].
   · Sprites: nombres de la biblioteca de index.html (plane, ramen, tower,
     torii, otorii, pagoda, castle, castle-osaka, castle-himeji, castle-kuma,
     onsen, onsen-k, peach, boat, bike, volcano, lake, pad, reclining,
     wheel, arcade, towers, hachiko, steak, deer, buddha, daruma, fuji,
     port). Se pueden añadir propios en `sprites` (al final).
   · Los ids (etapas, lugares) se usan para guardar fotos y casillas:
     no los cambies una vez que el viaje tenga fotos.
   ===================================================================== */
window.TRIP = {

  /* ---------- identidad ---------- */
  demo: true,                      // true = es el viaje de ejemplo: Claude ofrece crear el tuyo. Bórralo en un viaje real.
  id: 'japon-quest-2026',          // prefijo de lo que cada móvil recuerda (casillas, idioma, jugador)
  title: 'Japón Quest 2026',       // título de la pestaña del navegador
  start: '2026-10-21',             // primer día del viaje
  end: '2026-11-24',               // último día del viaje (la noche de este día se pasa volando)
  tz: 'Asia/Tokyo',                // zona horaria del destino: define el día de cada foto para todos

  /* ---------- idiomas del mapa ----------
     langs: códigos que ofrece el selector del mapa, el primero es el inicial (cualquiera: 'it', 'pt-BR'…).
     Traen textos propios es, en, pt, fr, it, de, ja, ko y zh; para otro idioma, escríbelos en
     `ui: {xx: {map: 'MAPA', hint: '…'}}` (las claves que falten salen en inglés; ver UI en js/engine.js).
     nativeLang: idioma de la escritura local; sus nombres salen en color junto al nombre traducido.
     langNames: texto opcional de cada botón (por defecto el código en mayúsculas). */
  langs: ['es', 'en', 'ja'],
  nativeLang: 'ja',

  /* ---------- portada ---------- */
  hero: {
    theme: 'japan-autumn',         // escena animada: 'japan-autumn' (Fuji, pagoda, momiji, shinkansen), 'mountain'
                                   // (cumbres nevadas y lago), 'beach' (atardecer, palmera, velero), 'city' (skyline
                                   // nocturno con tren) o 'night' (genérica)
    kicker: '21.10 → 24.11.2026',
    big: '日本クエスト',            // título grande (puede ser en cualquier escritura)
    sub: 'JAPÓN QUEST',
  },
  /* subtítulos decorativos junto a cada sección (en el idioma del destino) */
  flavor: {map: 'ワールドマップ', calendar: 'カレンダー', stages: 'ステージ', album: 'アルバム', party: 'パーティー'},

  /* ---------- cifras bajo el contador ----------
     valor: número fijo, o 'days' | 'nights' | 'bases' (etapas que no son bonus) | 'tours' | 'quests' (hechas/total) */
  stats: [
    ['Días', 'days'], ['Noches', 'nights'], ['Bases', 'bases'],
    ['Ryokan', 1], ['Tours', 'tours'], ['Misiones', 'quests'],
  ],

  /* ---------- contador de la portada ----------
     {n} = número de días, {total} = días del viaje, {base} = dónde se duerme hoy. *texto* = destacado. */
  countdown: {
    before:   'あと{n}日 · Faltan {n} días para aterrizar en Narita',
    tomorrow: '*¡Mañana* aterrizamos en Narita!',
    today:    '*¡Hoy* aterrizamos en Narita a las 19:00!',
    during:   'Día {n} de {total} · Hoy dormimos en {base}',
    flying:   'el avión',
    after:    '*GAME CLEAR* · Viaje completado. おつかれさま!',
  },

  /* ---------- jugadores ----------
     Un jugador por defecto. Se pueden añadir hasta 6 (cada uno con id, nombre, color y avatar):
     cada persona elige el suyo en su móvil, y sus fotos y comentarios llevan su avatar.
     Con un solo jugador nadie tiene que elegir. El nombre se cambia en la página (✎ NOMBRE).
     avatar: dibujo de 10×10 con letras; cada letra es un color de `pal`.
     s = piel, k = ojos, m = boca (ya vienen definidos). '.' = transparente. */
  party: [
    {id: 'p1', name: 'Viajero', color: '#ffd23f',
     avatar: ['...hhhh...', '..hhhhhh..', '.hhhhhhhh.', '.hhsssshh.', '..skssks..', '..ssssss..', '..ssmmss..', '...ssss...', '....ss....', '.cccccccc.'],
     pal: {h: '#6b4226', c: '#2d2ba3'}},
    // {id: 'p2', name: 'Jugador 2', color: '#ff5a3c',
    //  avatar: ['...hhhh...', '.ffhhhhh..', 'fyfhhhhhh.', '.fhsssshh.', '.hskssksh.', '.hssssssh.', '.hssmmssh.', '.h.ssss.h.', '....ss....', '.cccccccc.'],
    //  pal: {h: '#ff5a3c', f: '#ffc2dc', y: '#ff6fa8', c: '#2d2ba3'}},
  ],

  /* ---------- etapas ----------
     kind: 'base' (por defecto) o 'bonus' (noche suelta, no cuenta como base).
     nights: [primera noche, día de salida) — define el color de cada día del calendario.
     when + detail: la línea de fechas (when va destacado). short: nombre en el calendario.
     dayText: texto del calendario para los días libres en esa base.
     map: punto y etiqueta de la base en el mapa. pos: lado preferido de la etiqueta (t, b, l, r, tl, tr, bl, br).
     quests: lugares. date fija el día (si no, se elige en la página con + DÍA). tour: true = etiqueta TOUR.
     names: nombre del lugar en las burbujas del mapa, por idioma. */
  stages: [
    {
      id: 'narita', color: '#8fa3c8', sprite: 'plane', jp: '成田', name: 'Chiba / Narita', short: '成田 Narita',
      tag: {es: 'STAGE 1 · LLEGADA', en: 'STAGE 1 · ARRIVAL', ja: 'ステージ1・到着'},
      when: {es: '21 OCT', en: 'Oct 21', ja: '10月21日'},
      detail: {es: 'aterrizaje 19:00 · 1 noche', en: 'landing 19:00 · 1 night', ja: '19時着・1泊'},
      nights: ['2026-10-21', '2026-10-22'],
      text: 'Primera noche cerca del aeropuerto para recuperarse del vuelo. Al día siguiente, rumbo al sur.',
      tip: 'Narita queda a ~1 h de Tokyo. Dormir cerca evita cruzar la ciudad de noche con maletas.',
      map: {at: [140.39, 35.77], pos: 'b', label: {es: 'Narita', en: 'Narita', ja: '成田'}},
      quests: [],
    },
    {
      id: 'fukuoka', color: '#ff8c42', sprite: 'ramen', jp: '博多', name: 'Fukuoka / Hakata', short: '博多 Hakata',
      tag: {es: 'STAGE 2 · BASE KYUSHU', en: 'STAGE 2 · KYUSHU BASE', ja: 'ステージ2・九州の拠点'},
      when: {es: '22 → 30 OCT', en: 'Oct 22 → 30', ja: '10月22日→30日'},
      detail: {es: '8 noches', en: '8 nights', ja: '8泊'},
      nights: ['2026-10-22', '2026-10-30'],
      dayText: 'Día desde Hakata: Kumamoto o paseo por la ciudad.',
      text: 'La base más larga del sur. 22 OCT: vuelo y Fukuoka Tower · 23: Buda acostado de Nanzoin · 24: tour de Takachiho y sus cascadas · 26: tour de los torii y la cueva Akiyoshido en Yamaguchi · 28: vuelta en bici a la isla de Shikanoshima. Desde Hakata también sale el Shinkansen a Kumamoto. De noche: yatai (puestos callejeros) en Nakasu y ramen tonkotsu.',
      chips: ['熊本 Kumamoto', '篠栗 Sasaguri', '阿蘇 Aso', '高千穂 Takachiho', '山口 Yamaguchi', '志賀島 Shikanoshima'],
      map: {at: [130.42, 33.59], pos: 't', label: {es: 'Fukuoka', en: 'Fukuoka', ja: '博多'}},
      quests: [
        {id: 'q-fukuoka-tower', sprite: 'tower', jp: '福岡タワー', name: 'Fukuoka Tower', date: '2026-10-22',
         desc: 'La torre de 234 m junto a la playa de Momochi, con mirador sobre la bahía de Hakata. Primera visita del día de llegada.',
         names: {es: 'Fukuoka Tower', en: 'Fukuoka Tower', ja: '福岡タワー'}},
        {id: 'q-nanzoin', sprite: 'reclining', jp: '南蔵院', name: 'Templo Nanzoin, Sasaguri', date: '2026-10-23',
         desc: 'El Buda acostado de bronce: 41 m de largo, una de las estatuas de bronce más grandes del mundo. Unos 25 min en tren JR desde Hakata hasta la estación Kido-Nanzoin-mae.',
         names: {es: 'Templo Nanzoin (Buda acostado)', en: 'Nanzoin Temple (reclining Buddha)', ja: '南蔵院（涅槃像）'}},
        {id: 'q-takachiho', sprite: 'boat', jp: '高千穂峡 + 大観峰', name: 'Takachiho y Daikanbo', date: '2026-10-24', tour: true,
         desc: 'Paseo en bote por la garganta de Takachiho, junto a la cascada Manai (las cascadas del tour), y el mirador Daikanbo sobre la caldera del volcán Aso. Revisa el punto de encuentro en el voucher.',
         link: {href: 'https://www.klook.com/en-US/activity/155370-kumamoto-kyushu-takachiho-gorge-boat-ride-daikanbo-observatory/', text: 'Ver tour en Klook ↗'},
         names: {es: 'Garganta de Takachiho y Daikanbo', en: 'Takachiho Gorge & Daikanbo', ja: '高千穂峡・大観峰'}},
        {id: 'q-akiyoshido', sprite: 'torii', jp: '秋芳洞 + 元乃隅神社', name: 'Akiyoshido y Motonosumi', date: '2026-10-26', tour: true,
         desc: 'Una de las tres grandes cuevas de piedra caliza de Japón y los 123 torii rojos que bajan hasta los acantilados frente al mar, en Yamaguchi.',
         link: {href: 'https://www.klook.com/es/activity/170430-a-one-day-tour-of-akiyoshido-cave-motonosumi-inari-shrine/', text: 'Ver tour en Klook ↗'},
         names: {es: 'Cueva Akiyoshido y Motonosumi', en: 'Akiyoshido Cave & Motonosumi Shrine', ja: '秋芳洞・元乃隅神社'}},
        {id: 'q-shikanoshima', sprite: 'bike', jp: '志賀島', name: 'Shikanoshima en bici', date: '2026-10-28',
         desc: 'Vuelta de unos 12 km a la isla, casi toda plana: alrededor de 1 h pedaleando junto al mar. Bicis en Shikanoshima Cycle, frente al santuario Shikaumi. Ferry desde Bayside Place Hakata. Extra: el mirador del parque Shiomi (170 m), con la última subida empinada.',
         names: {es: 'Shikanoshima en bici', en: 'Cycling around Shikanoshima', ja: '志賀島サイクリング'}},
        {id: 'q-kumamoto', sprite: 'castle-kuma', jp: '熊本城', name: 'Castillo de Kumamoto',
         desc: 'El castillo negro de Kyushu, con su torre restaurada tras el terremoto de 2016. Unos 35 min en Shinkansen desde Hakata.',
         names: {es: 'Castillo de Kumamoto', en: 'Kumamoto Castle', ja: '熊本城'}},
      ],
    },
    {
      id: 'okayama', color: '#ff9ecb', sprite: 'peach', jp: '岡山', name: 'Okayama', short: '岡山 Okayama',
      tag: {es: 'STAGE 3 · BASE CHUGOKU', en: 'STAGE 3 · CHUGOKU BASE', ja: 'ステージ3・中国地方の拠点'},
      when: {es: '30 OCT → 3 NOV', en: 'Oct 30 → Nov 3', ja: '10月30日→11月3日'},
      detail: {es: '4 noches', en: '4 nights', ja: '4泊'},
      nights: ['2026-10-30', '2026-11-03'],
      dayText: 'Día desde Okayama: Hiroshima, Miyajima, Kurashiki o Shikoku.',
      text: 'La tierra de Momotaro, el niño que nació de un durazno. Base para Hiroshima (~40 min en Shinkansen), Kurashiki, Onomichi y Shikoku.',
      chips: ['倉敷 Kurashiki', '尾道 Onomichi', '四国 Shikoku'],
      map: {at: [133.93, 34.66], pos: 'bl', label: {es: 'Okayama', en: 'Okayama', ja: '岡山'}},
      quests: [
        {id: 'q-hiroshima', sprite: 'otorii', jp: '広島', name: 'Día en Hiroshima',
         desc: 'Parque y Museo de la Paz, la Cúpula de la Bomba Atómica y okonomiyaki al estilo Hiroshima. Si alcanza el día: el torii flotante de Miyajima, a ~30 min en tren JR más 10 min en ferry. Unos 40 min en Shinkansen desde Okayama.',
         names: {es: 'Día en Hiroshima', en: 'A day in Hiroshima', ja: '広島'}},
        {id: 'q-himeji', sprite: 'castle-himeji', jp: '姫路城', name: 'Castillo de Himeji',
         desc: 'El castillo blanco "garza", Patrimonio de la Humanidad. Está en la línea del Shinkansen entre Okayama y Osaka: buena parada el 3 nov dejando las maletas en lockers de la estación.',
         names: {es: 'Castillo de Himeji', en: 'Himeji Castle', ja: '姫路城'}},
        {id: 'q-kurashiki', sprite: 'boat', jp: '倉敷', name: 'Barrio histórico de Kurashiki',
         desc: 'El barrio Bikan: canal bordeado de sauces, bodegas de muros blancos (kura) y el Museo de Arte Ohara. A unos 15 min en tren JR desde Okayama.',
         names: {es: 'Barrio histórico de Kurashiki', en: 'Kurashiki historic quarter', ja: '倉敷美観地区'}},
        {id: 'q-onomichi', sprite: 'pagoda', jp: '尾道', name: 'Onomichi',
         desc: 'Ciudad de cuestas y templos frente al mar interior de Seto: el camino de los templos, el callejón de los gatos y el teleférico al templo Senkoji. Aquí empieza la Shimanami Kaido, la ruta en bici hacia Shikoku.',
         names: {es: 'Onomichi', en: 'Onomichi', ja: '尾道'}},
      ],
    },
    {
      id: 'osaka', color: '#ffd23f', sprite: 'castle-osaka', jp: '大阪', name: 'Osaka', short: '大阪 Osaka',
      tag: {es: 'STAGE 4 · BASE KANSAI', en: 'STAGE 4 · KANSAI BASE', ja: 'ステージ4・関西の拠点'},
      when: {es: '3 → 11 NOV', en: 'Nov 3 → 11', ja: '11月3日→11日'},
      detail: {es: '7 noches + 1 en Kinosaki', en: '7 nights + 1 in Kinosaki', ja: '7泊＋城崎1泊'},
      nights: ['2026-11-03', '2026-11-11'],
      dayText: 'Día desde Osaka: Kyoto, Nara, Kobe o Nintendo. Una de estas noches será en Kinosaki.',
      text: 'La cocina de Japón. Kyoto, Nara y Kobe quedan a menos de una hora en tren, y Uji (té matcha y Nintendo) está en la línea JR Nara, entre Kyoto y Nara.',
      map: {at: [135.50, 34.69], pos: 'b', label: {es: 'Osaka', en: 'Osaka', ja: '大阪'}},
      quests: [
        {id: 'q-kyoto', sprite: 'pagoda', jp: '京都', name: 'Kyoto',
         desc: 'Los miles de torii de Fushimi Inari, el templo Kiyomizu-dera y el barrio de geishas de Gion. A 15 min en Shinkansen o ~30 min en tren JR desde Osaka.',
         names: {es: 'Kyoto', en: 'Kyoto', ja: '京都'}},
        {id: 'q-nara', sprite: 'deer', jp: '奈良', name: 'Nara',
         desc: 'Ciervos sueltos en el parque de Nara (se les dan galletas shika senbei) y el Gran Buda del templo Todai-ji. ~40 min en Kintetsu desde Namba.',
         names: {es: 'Nara', en: 'Nara', ja: '奈良'}},
        {id: 'q-kobe', sprite: 'steak', jp: '神戸ビーフ', name: 'Wagyu en Kobe',
         desc: 'Visita rápida solo para comer carne de Kobe, por ejemplo en un teppanyaki cerca de la estación Sannomiya. Los menús de almuerzo suelen ser más baratos que la cena. ~25 min en tren JR desde Osaka, y queda de camino desde Himeji el 3 nov.',
         names: {es: 'Wagyu en Kobe', en: 'Kobe beef', ja: '神戸ビーフ'}},
        {id: 'q-nintendo', sprite: 'pad', jp: '任天堂', name: 'Nintendo Museum, Uji',
         desc: 'Entradas solo por sorteo en museum.nintendo.com, 3 meses antes (¥3.300 adultos). Si no salieron, se liberan sobrantes hasta el día anterior. Sin entrada: tiendas Nintendo OSAKA (Daimaru Umeda), Nintendo KYOTO (Takashimaya) y Nintendo TOKYO (Shibuya PARCO).',
         link: {href: 'https://museum.nintendo.com/', text: 'museum.nintendo.com ↗'},
         names: {es: 'Nintendo Museum, Uji', en: 'Nintendo Museum, Uji', ja: 'ニンテンドーミュージアム（宇治）'}},
      ],
    },
    {
      id: 'kinosaki', kind: 'bonus', color: '#a98bff', sprite: 'onsen-k', jp: '城崎温泉', name: 'Kinosaki Onsen', short: '城崎温泉 Kinosaki',
      tag: {es: 'BONUS STAGE · RYOKAN', en: 'BONUS STAGE · RYOKAN', ja: 'ボーナス・旅館'},
      when: {es: 'NOV ?', en: 'Nov ?', ja: '11月?'},
      detail: {es: '1 noche fuera de Osaka, fecha por definir', en: '1 night away from Osaka, date TBD', ja: '1泊（日程未定）'},
      legend: 'Kinosaki: 1 noche entre 3 y 10 nov',
      text: 'Pueblo de onsen junto a un canal con sauces. Se pasea en yukata y geta entre 7 baños públicos. Unas 2 h 45 desde Osaka en el expreso Kounotori.',
      tip: 'Desde el 6 nov abre la temporada del cangrejo Matsuba: buena razón para elegir una noche desde esa fecha.',
      map: {at: [134.82, 35.62], pos: 't', label: {es: 'Kinosaki', en: 'Kinosaki', ja: '城崎'}},
      quests: [
        {id: 'q-kinosaki', sprite: 'onsen-k', jp: '外湯めぐり', name: 'Los 7 baños públicos',
         desc: 'Recorrer los sotoyu en yukata. Los ryokan del pueblo suelen dar el pase gratis.',
         names: {es: 'Los 7 baños públicos', en: 'The 7 public baths', ja: '外湯めぐり'}},
      ],
    },
    {
      id: 'tokyo', color: '#ff5a3c', sprite: 'tower', jp: '東京', name: 'Tokyo', short: '東京 Tokyo',
      tag: {es: 'STAGE 5 · BASE FINAL', en: 'STAGE 5 · FINAL BASE', ja: 'ステージ5・最後の拠点'},
      when: {es: '11 → 24 NOV', en: 'Nov 11 → 24', ja: '11月11日→24日'},
      detail: {es: '13 noches · salida Haneda 19:00', en: '13 nights · Haneda departure 19:00', ja: '13泊・19時羽田発'},
      nights: ['2026-11-11', '2026-11-24'],
      dayText: 'Día desde Tokyo: Shibuya, Shinjuku, Akihabara, Yokohama, Kamakura, Fuji, Nikko o el lago Suwa.',
      text: 'El gran final. En la ciudad: Akihabara, Shinjuku y Shibuya. Desde Tokyo salen las excursiones a Yokohama, Kamakura, el Fuji, Nikko, Takasaki y la región de Chubu.',
      chips: ['富士山 Fuji', '日光 Nikko', '高崎 Takasaki', '中部 Chubu'],
      map: {at: [139.77, 35.68], pos: 'tl', label: {es: 'Tokyo', en: 'Tokyo', ja: '東京'}},
      quests: [
        {id: 'q-kamakura', sprite: 'buddha', jp: '鎌倉', name: 'Kamakura',
         desc: 'El Gran Buda de bronce al aire libre del templo Kotoku-in, templos zen entre cerros y la playa de Yuigahama. ~1 h desde Tokyo en la línea JR Yokosuka.',
         names: {es: 'Kamakura', en: 'Kamakura', ja: '鎌倉'}},
        {id: 'q-yokohama', sprite: 'wheel', jp: '横浜', name: 'Yokohama',
         desc: 'La bahía de Minato Mirai con la noria Cosmo Clock 21, los almacenes de ladrillo rojo, el barrio chino más grande de Japón y el museo del Cup Noodles. Unos 30 min en tren desde Tokyo.',
         names: {es: 'Yokohama', en: 'Yokohama', ja: '横浜'}},
        {id: 'q-akihabara', sprite: 'arcade', jp: '秋葉原', name: 'Akihabara',
         desc: 'El barrio de la electrónica, el anime y los videojuegos: arcades de varios pisos y tiendas de juegos retro como Super Potato. Va bien con el día Nintendo.',
         names: {es: 'Akihabara', en: 'Akihabara', ja: '秋葉原'}},
        {id: 'q-shinjuku', sprite: 'towers', jp: '新宿', name: 'Shinjuku',
         desc: 'Mirador gratis en el piso 45 del Gobierno Metropolitano, los callejones de bares de Omoide Yokocho y Golden Gai, y el jardín Shinjuku Gyoen con los arces de otoño.',
         names: {es: 'Shinjuku', en: 'Shinjuku', ja: '新宿'}},
        {id: 'q-shibuya', sprite: 'hachiko', jp: '渋谷', name: 'Shibuya',
         desc: 'El cruce peatonal más famoso del mundo, la estatua del perro Hachiko y el mirador Shibuya Sky (conviene reservar). Ahí mismo, en Shibuya PARCO, está la tienda Nintendo TOKYO.',
         names: {es: 'Shibuya', en: 'Shibuya', ja: '渋谷'}},
        {id: 'q-suwa', sprite: 'lake', jp: '諏訪湖', name: 'Lago Suwa, Nagano',
         desc: 'Lago entre montañas con los santuarios Suwa Taisha. Se compara con el lago de Itomori de Kimi no Na wa. Unas 2 h 10 desde Shinjuku en el expreso Azusa hasta Kami-Suwa.',
         names: {es: 'Lago Suwa, Nagano', en: 'Lake Suwa, Nagano', ja: '諏訪湖（長野）'}},
        {id: 'q-fuji', sprite: 'fuji', jp: '富士山', name: 'Día en el Fuji',
         desc: 'El lago Kawaguchi, en los Cinco Lagos del Fuji, y la pagoda Chureito con el Fuji de fondo. En noviembre, el corredor de momiji junto al lago. Unas 2 h en bus desde Shinjuku.',
         names: {es: 'Día en el Fuji', en: 'A day at Mt. Fuji', ja: '富士山の一日'}},
        {id: 'q-nikko', sprite: 'torii', jp: '日光', name: 'Nikko',
         desc: 'El santuario Toshogu, mausoleo de Tokugawa Ieyasu, entre cedros gigantes; el puente rojo Shinkyo y la cascada Kegon. Patrimonio de la Humanidad. Unas 2 h desde Asakusa en el expreso Tobu.',
         names: {es: 'Nikko', en: 'Nikko', ja: '日光'}},
        {id: 'q-takasaki', sprite: 'daruma', jp: '高崎', name: 'Takasaki',
         desc: 'La ciudad de los daruma, los muñecos rojos de la buena suerte: el templo Shorinzan Daruma-ji y la gran Kannon blanca que domina la ciudad. Unos 50 min en Shinkansen desde Tokyo.',
         names: {es: 'Takasaki', en: 'Takasaki', ja: '高崎'}},
      ],
    },
  ],

  /* ---------- calendario ----------
     notes: días de traslado (llevan una esquina en el calendario).
     plans: qué se hace un día concreto. Los días de tour se marcan solos con ✦ (lugares con tour + date). */
  calendar: {
    flyingNight: 'Noche en el avión.',     // texto de la última noche
    flyingName: 'el avión de vuelta',      // nombre del último día en el álbum
    notes: {
      '2026-10-21': 'Llegada a Narita a las 19:00.',
      '2026-10-22': 'Traslado a Fukuoka / Hakata. Al llegar: Fukuoka Tower.',
      '2026-10-30': 'Traslado a Okayama.',
      '2026-11-03': 'Traslado a Osaka, con parada sugerida en Himeji.',
      '2026-11-11': 'Traslado a Tokyo.',
      '2026-11-24': 'Vuelo desde Haneda a las 19:00. GAME CLEAR.',
    },
    plans: {
      '2026-10-23': 'Templo Nanzoin y su Buda acostado, en Sasaguri.',
      '2026-10-24': 'Tour: garganta de Takachiho, cascada Manai y mirador Daikanbo.',
      '2026-10-26': 'Tour: cueva Akiyoshido y los torii de Motonosumi (Yamaguchi).',
      '2026-10-28': 'Vuelta en bici a la isla de Shikanoshima.',
    },
  },

  /* ---------- mapa ----------
     Recuadro en grados (west/east/north) y tamaño en píxeles (el mapa se dibuja a baja resolución).
     cosLat ≈ coseno de la latitud media; corrige el estiramiento horizontal.
     land: polígonos de costa [[lon, lat], …] (aquí Kyushu, Shikoku, Honshu, Awaji y Shodoshima).
     legs: tramos de la ruta animada. path usa los nombres de `waypoints`. fly: true = vuelo en curva por `via`.
     spots: etiquetas tocables de lugares (no de bases); quests = lugares que muestra su burbuja.
     stars: estrellas de lugares sin etiqueta. mountains: icono de montaña nevada. peaks: montañitas decorativas. */
  map: {
    west: 129.4, east: 141.2, north: 37.7, cosLat: 0.829, width: 160, height: 111,
    aria: {
      es: 'Mapa pixelado del sur de Japón con la ruta Narita, Fukuoka, Okayama, Himeji, Osaka, Kinosaki y Tokyo',
      en: 'Pixel map of southern Japan with the route Narita, Fukuoka, Okayama, Himeji, Osaka, Kinosaki and Tokyo',
      ja: '成田・福岡・岡山・姫路・大阪・城崎・東京を結ぶ旅のルートを示した西日本のドット絵マップ',
    },
    land: [
      [[130.98,33.95],[130.85,33.92],[130.75,33.95],[130.55,33.88],[130.45,33.8],[130.35,33.62],[130.2,33.58],[130.15,33.6],[129.95,33.48],[129.85,33.55],[129.7,33.4],[129.55,33.35],[129.7,33.15],[129.62,32.95],[129.85,32.75],[129.75,32.58],[130.1,32.62],[130.2,32.6],[130.37,32.77],[130.2,32.9],[130.05,32.85],[130.3,33.15],[130.4,33.15],[130.42,33.0],[130.6,32.75],[130.6,32.5],[130.35,32.3],[130.38,32.2],[130.18,32.0],[130.15,31.85],[130.25,31.7],[130.2,31.45],[130.3,31.27],[130.62,31.22],[130.55,31.6],[130.65,31.58],[130.75,31.4],[130.67,31.0],[130.85,31.15],[131.35,31.37],[131.38,31.6],[131.45,31.92],[131.6,32.35],[131.63,32.43],[131.7,32.6],[131.9,32.83],[131.95,32.95],[132.05,33.05],[132.08,33.25],[131.62,33.25],[131.5,33.3],[131.55,33.38],[131.75,33.55],[131.7,33.7],[131.5,33.65],[131.3,33.55],[131.17,33.6],[131.05,33.75]],
      [[133.0,34.07],[133.2,33.92],[133.3,33.97],[133.55,34.0],[133.65,34.13],[133.8,34.3],[134.05,34.35],[134.3,34.3],[134.6,34.22],[134.6,34.05],[134.7,33.9],[134.5,33.65],[134.17,33.25],[133.9,33.5],[133.55,33.5],[133.3,33.35],[133.0,33.0],[132.98,32.72],[132.7,32.8],[132.65,32.9],[132.48,33.15],[132.53,33.25],[132.4,33.4],[132.02,33.34],[132.4,33.5],[132.55,33.68],[132.7,33.85],[132.85,34.05]],
      [[130.92,33.98],[131.1,34.0],[131.25,33.93],[131.6,34.0],[131.8,34.03],[132.1,33.9],[132.15,33.95],[132.25,34.15],[132.45,34.33],[132.57,34.22],[132.85,34.25],[133.08,34.38],[133.2,34.4],[133.4,34.45],[133.5,34.5],[133.75,34.48],[133.95,34.58],[134.2,34.65],[134.4,34.73],[134.7,34.77],[135.0,34.64],[135.2,34.67],[135.4,34.7],[135.42,34.62],[135.45,34.55],[135.15,34.25],[135.15,33.95],[135.2,33.85],[135.35,33.7],[135.77,33.45],[135.95,33.6],[136.0,33.72],[136.2,33.95],[136.2,34.05],[136.45,34.2],[136.85,34.3],[136.85,34.5],[136.55,34.72],[136.65,34.95],[136.85,35.05],[137.0,34.75],[137.3,34.75],[137.02,34.58],[137.4,34.62],[137.75,34.65],[138.22,34.6],[138.3,34.8],[138.45,34.98],[138.65,35.12],[138.85,35.08],[138.75,34.95],[138.85,34.6],[139.0,34.68],[139.12,34.97],[139.08,35.1],[139.17,35.25],[139.45,35.3],[139.62,35.13],[139.7,35.3],[139.65,35.45],[139.8,35.62],[140.08,35.58],[139.9,35.38],[139.82,35.3],[139.83,35.0],[139.88,34.9],[140.1,35.1],[140.4,35.2],[140.6,35.55],[140.87,35.73],[140.7,35.9],[140.6,36.25],[140.65,36.6],[140.8,36.85],[140.95,37.0],[141.05,37.5],[141.05,38.3],[140.0,39.0],[139.5,38.3],[139.05,37.95],[138.55,37.4],[138.25,37.17],[137.85,37.05],[137.4,36.92],[137.2,36.77],[136.95,36.85],[137.0,37.05],[137.35,37.38],[137.35,37.52],[137.1,37.5],[136.9,37.4],[136.72,37.2],[136.75,36.95],[136.6,36.62],[136.3,36.3],[136.1,36.2],[135.95,35.98],[136.05,35.68],[135.85,35.75],[135.75,35.5],[135.35,35.5],[135.25,35.55],[135.2,35.78],[135.0,35.68],[134.82,35.67],[134.6,35.65],[134.2,35.53],[133.7,35.52],[133.35,35.47],[133.2,35.58],[133.0,35.58],[132.65,35.43],[132.7,35.35],[132.4,35.1],[132.07,34.9],[131.85,34.7],[131.4,34.42],[131.15,34.38],[130.98,34.42],[130.88,34.3]],
      [[134.9,34.6],[135.02,34.58],[134.85,34.25],[134.68,34.2],[134.75,34.4]],
      [[134.18,34.52],[134.36,34.52],[134.36,34.45],[134.18,34.45]],
    ],
    peaks: [[137.65, 36.35], [137.85, 35.8], [137.25, 35.95], [132.85, 34.95], [131.1, 32.9], [139.45, 36.85]],
    mountains: [[138.73, 35.36]],
    waypoints: {
      narita: [140.39, 35.77], tokyo: [139.77, 35.68], haneda: [139.78, 35.55], fukuoka: [130.42, 33.59], kokura: [130.88, 33.89],
      shimo: [130.95, 34.0], tokuyama: [131.81, 34.06], hiroshima: [132.47, 34.40], fukuyama: [133.36, 34.49], okayama: [133.93, 34.66],
      himeji: [134.69, 34.83], kobe: [135.19, 34.70], osaka: [135.50, 34.69], fukuchiyama: [135.13, 35.30], kinosaki: [134.82, 35.62],
      kyoto: [135.76, 34.99], maibara: [136.29, 35.31], nagoya: [136.88, 35.17], hamamatsu: [137.73, 34.71], shizuoka: [138.39, 34.97],
      odawara: [139.15, 35.26], yokohama: [139.62, 35.51],
    },
    legs: [
      {path: ['narita'], to: 'narita', when: '21 OCT', jp: '成田',
       say: {es: 'Aterrizamos en Narita a las 19:00. ¡Comienza la aventura!', en: 'We land at Narita at 19:00. The adventure begins!', ja: '19時、成田に到着。冒険のはじまり！'}},
      {path: ['narita', 'fukuoka'], fly: true, via: [136.2, 31.7], to: 'fukuoka', when: '22 OCT', jp: '博多',
       say: {es: 'Rumbo al sur: base Kyushu en Fukuoka / Hakata. Fukuoka Tower, Nanzoin, dos tours y Shikanoshima en bici.',
             en: 'Heading south: Kyushu base in Fukuoka / Hakata. Fukuoka Tower, Nanzoin, two tours and a bike ride on Shikanoshima.',
             ja: '南へ！九州の拠点は福岡・博多。福岡タワー、南蔵院、ツアー2つ、志賀島サイクリング。'}},
      {path: ['fukuoka', 'kokura', 'shimo', 'tokuyama', 'hiroshima', 'fukuyama', 'okayama'], to: 'okayama', when: '30 OCT', jp: '岡山',
       say: {es: 'Base Okayama: Hiroshima, Shikoku y Kurashiki.', en: 'Okayama base: Hiroshima, Shikoku and Kurashiki.', ja: '岡山を拠点に広島・四国・倉敷へ。'}},
      {path: ['okayama', 'himeji'], when: '3 NOV', jp: '姫路城',
       say: {es: 'Parada sugerida: castillo de Himeji, camino a Osaka.', en: 'Suggested stop: Himeji Castle, on the way to Osaka.', ja: '大阪へ向かう途中、姫路城に寄り道。'}},
      {path: ['himeji', 'kobe', 'osaka'], to: 'osaka', when: '3 NOV', jp: '大阪',
       say: {es: 'Base Kansai: Kyoto, Nara, Kobe y Nintendo.', en: 'Kansai base: Kyoto, Nara, Kobe and Nintendo.', ja: '関西の拠点：京都・奈良・神戸・任天堂。'}},
      {path: ['osaka', 'fukuchiyama', 'kinosaki'], to: 'kinosaki', when: 'NOV ?', jp: '城崎温泉',
       say: {es: 'Una noche de ryokan en Kinosaki Onsen (fecha por definir).', en: 'One ryokan night in Kinosaki Onsen (date TBD).', ja: '城崎温泉の旅館で一泊（日程未定）。'}},
      {path: ['kinosaki', 'fukuchiyama', 'osaka'], to: 'osaka', when: 'NOV', jp: '大阪',
       say: {es: 'De vuelta en Osaka.', en: 'Back in Osaka.', ja: '大阪に戻る。'}},
      {path: ['osaka', 'kyoto', 'maibara', 'nagoya', 'hamamatsu', 'shizuoka', 'odawara', 'yokohama', 'tokyo'], to: 'tokyo', when: '11 NOV', jp: '東京',
       say: {es: 'Base final en Tokyo: Shibuya, Akihabara, Yokohama, Kamakura, Fuji y más.', en: 'Final base in Tokyo: Shibuya, Akihabara, Yokohama, Kamakura, Fuji and more.', ja: '最後の拠点は東京：渋谷・秋葉原・横浜・鎌倉・富士山など。'}},
      {path: ['tokyo', 'haneda'], end: true, when: '24 NOV', jp: '羽田',
       say: {es: 'Despegue desde Haneda a las 19:00. GAME CLEAR', en: 'Take-off from Haneda at 19:00. GAME CLEAR', ja: '19時、羽田から出発。GAME CLEAR'}},
    ],
    spots: [
      {key: 'kuma', at: [130.71, 32.80], pos: 'b', stage: 'fukuoka', quests: ['q-kumamoto', 'q-takachiho'],
       label: {es: 'Kumamoto · Takachiho', en: 'Kumamoto · Takachiho', ja: '熊本・高千穂'}},
      {key: 'akiyoshi', at: [131.30, 34.23], pos: 't', stage: 'fukuoka', quests: ['q-akiyoshido'],
       label: {es: 'Akiyoshido', en: 'Akiyoshido', ja: '秋芳洞'}},
      {key: 'hiroshima', at: [132.46, 34.39], pos: 'b', stage: 'okayama', quests: ['q-hiroshima'],
       label: {es: 'Hiroshima', en: 'Hiroshima', ja: '広島'}},
      {key: 'himeji', at: [134.69, 34.83], pos: 'tl', stage: 'okayama', quests: ['q-himeji'],
       label: {es: 'Himeji', en: 'Himeji', ja: '姫路城'}},
      {key: 'nintendo', at: [135.80, 34.89], pos: 'tr', stage: 'osaka', quests: ['q-nintendo'],
       label: {es: 'Nintendo', en: 'Nintendo', ja: '任天堂'}},
      {key: 'suwa', at: [138.08, 36.05], pos: 'l', stage: 'tokyo', quests: ['q-suwa'],
       label: {es: 'Lago Suwa', en: 'Lake Suwa', ja: '諏訪湖'}},
      {key: 'fuji', at: [138.73, 35.36], pos: 'b', stage: 'tokyo', quests: ['q-fuji'], mountain: true,
       label: {es: 'Monte Fuji', en: 'Mt. Fuji', ja: '富士山'}},
    ],
    stars: [
      [131.31, 32.71], [131.07, 33.01],                  // Takachiho, Daikanbo / Aso
      [130.29, 33.67], [131.00, 34.40],                  // Shikanoshima, Motonosumi
      [133.20, 34.41], [133.77, 34.60],                  // Onomichi, Kurashiki
      [135.77, 35.01], [135.83, 34.68], [135.19, 34.69], // Kyoto, Nara, Kobe
      [139.55, 35.32], [139.64, 35.45],                  // Kamakura, Yokohama
      [139.60, 36.75], [139.00, 36.32],                  // Nikko, Takasaki
    ],
  },

  /* ---------- final de la página ---------- */
  finale: {
    sprite: 'plane', jp: '羽田空港', line: 'Haneda · 24 NOV · 19:00',
    note: 'おつかれさまでした. Marca las misiones a medida que las completen: quedan guardadas en este teléfono.',
  },

  /* ---------- sprites propios (opcional) ----------
     16 filas de 16 caracteres; cada letra es un color de la paleta de index.html
     (k negro, w blanco, r rojo, R rojo oscuro, y amarillo, o naranja, b/B café, g/G verde,
     c/C celeste/azul, p/P rosa, s/S gris, v/V violeta, n crema, K negro profundo).
     Ejemplo:  sprites: {cactus: ['................', …16 filas…]},
     Variantes de color de un sprite existente:
               spriteVariants: {'pagoda-azul': ['pagoda', {r: '#2f6fd6'}]}, */
  sprites: {},
  spriteVariants: {},
};
