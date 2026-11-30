/* =====================================================================
   QUEST · TRIP CONFIGURATION
   ---------------------------------------------------------------------
   Everything that changes from one trip to another lives in this file.
   The engine (js/engine.js and js/photos.js) reads window.TRIP and builds
   the page on its own: title screen, countdown, map, calendar, stages,
   places, album and players.

   For a new trip: change the data in this file and publish again.
   This example is a trip to Japan in October–November 2026. In
   examples/ there's a shorter one (Patagonia) with two players.

   Conventions
   · Dates: 'YYYY-MM-DD'.
   · Multilingual texts: {en: '…', es: '…', ja: '…'} using the codes in `langs`.
     English is used across the whole page; the other languages only in the
     map section (language switch). If a language is missing, English is used.
   · `jp` on stages and places = name in the local script (`nativeLang`).
   · Coordinates: [longitude, latitude].
   · Short dates in `when` badges ('21 OCT', 'NOV ?') use English month
     abbreviations: the map translates them to the selected language.
   · Sprites: names from the library in js/engine.js (plane, ramen, tower,
     torii, otorii, pagoda, castle, castle-osaka, castle-himeji, castle-kuma,
     onsen, onsen-k, peach, boat, bike, volcano, lake, pad, reclining,
     wheel, arcade, towers, hachiko, steak, deer, buddha, daruma, fuji,
     port). You can add your own in `sprites` (at the end).
   · Ids (stages, places) are used to store photos and checkboxes:
     don't change them once the trip has photos.
   ===================================================================== */
window.TRIP = {

  /* ---------- identity ---------- */
  demo: true,                      // true = this is the example trip: Claude offers to create yours. Delete it on a real trip.
  id: 'japan-quest-2026',          // prefix for what each phone remembers (checkboxes, language, player)
  title: 'Japan Quest 2026',       // browser tab title
  start: '2026-10-21',             // first day of the trip
  end: '2026-11-24',               // last day of the trip (the night of this day is spent flying)
  tz: 'Asia/Tokyo',                // destination time zone: decides each photo's day for everyone

  /* ---------- map languages ----------
     langs: codes offered by the map's language switch, the first is the initial one (any: 'it', 'pt-BR'…).
     en, es, pt, fr, it, de, ja, ko and zh ship with their own texts; for another language, write them in
     `ui: {xx: {map: 'MAP', hint: '…'}}` (missing keys show in English; see UI in js/engine.js).
     nativeLang: language of the local script; its names show in colour next to the translated name.
     langNames: optional text for each button (defaults to the code in capitals). */
  langs: ['en', 'es', 'ja'],
  nativeLang: 'ja',

  /* ---------- title screen ---------- */
  hero: {
    theme: 'japan-autumn',         // animated scene: 'japan-autumn' (Fuji, pagoda, momiji, shinkansen), 'mountain'
                                   // (snowy peaks and lake), 'beach' (sunset, palm tree, sailboat), 'city' (night
                                   // skyline with a train) or 'night' (generic)
    kicker: '21.10 → 24.11.2026',
    big: '日本クエスト',            // big title (can be in any script)
    sub: 'JAPAN QUEST',
  },
  /* decorative subtitles next to each section (in the destination's language) */
  flavor: {map: 'ワールドマップ', calendar: 'カレンダー', stages: 'ステージ', album: 'アルバム', party: 'パーティー'},

  /* ---------- stats under the countdown ----------
     value: a fixed number, or 'days' | 'nights' | 'bases' (non-bonus stages) | 'tours' | 'quests' (done/total) */
  stats: [
    ['Days', 'days'], ['Nights', 'nights'], ['Bases', 'bases'],
    ['Ryokan', 1], ['Tours', 'tours'], ['Quests', 'quests'],
  ],

  /* ---------- title-screen countdown ----------
     {n} = number of days, {total} = days in the trip, {base} = where you sleep tonight. *text* = highlighted. */
  countdown: {
    before:   'あと{n}日 · {n} days until we land at Narita',
    tomorrow: '*Tomorrow* we land at Narita!',
    today:    '*Today* we land at Narita at 19:00!',
    during:   'Day {n} of {total} · Tonight we sleep in {base}',
    flying:   'the plane',
    after:    '*GAME CLEAR* · Trip complete. おつかれさま!',
  },

  /* ---------- players ----------
     One player by default. You can add up to 6 (each with id, name, colour and avatar):
     each person picks theirs on their phone, and their photos and comments carry their avatar.
     With a single player nobody has to choose. The name is changed on the page (✎ NAME).
     avatar: a 10×10 drawing in letters; each letter is a colour from `pal`.
     s = skin, k = eyes, m = mouth (already defined). '.' = transparent. */
  party: [
    {id: 'p1', name: 'Traveller', color: '#ffd23f',
     avatar: ['...hhhh...', '..hhhhhh..', '.hhhhhhhh.', '.hhsssshh.', '..skssks..', '..ssssss..', '..ssmmss..', '...ssss...', '....ss....', '.cccccccc.'],
     pal: {h: '#6b4226', c: '#2d2ba3'}},
    // {id: 'p2', name: 'Player 2', color: '#ff5a3c',
    //  avatar: ['...hhhh...', '.ffhhhhh..', 'fyfhhhhhh.', '.fhsssshh.', '.hskssksh.', '.hssssssh.', '.hssmmssh.', '.h.ssss.h.', '....ss....', '.cccccccc.'],
    //  pal: {h: '#ff5a3c', f: '#ffc2dc', y: '#ff6fa8', c: '#2d2ba3'}},
  ],

  /* ---------- stages ----------
     kind: 'base' (default) or 'bonus' (a one-off night, doesn't count as a base).
     nights: [first night, departure day) — sets the colour of each calendar day.
     when + detail: the date line (when is highlighted). short: name in the calendar.
     dayText: calendar text for free days at that base.
     map: point and label of the base on the map. pos: preferred side of the label (t, b, l, r, tl, tr, bl, br).
     quests: places. date fixes the day (otherwise it's picked on the page with + DAY). tour: true = TOUR tag.
     names: name of the place in the map bubbles, per language. */
  stages: [
    {
      id: 'narita', color: '#8fa3c8', sprite: 'plane', jp: '成田', name: 'Chiba / Narita', short: '成田 Narita',
      tag: {en: 'STAGE 1 · ARRIVAL', es: 'STAGE 1 · LLEGADA', ja: 'ステージ1・到着'},
      when: {en: 'Oct 21', es: '21 OCT', ja: '10月21日'},
      detail: {en: 'landing 19:00 · 1 night', es: 'aterrizaje 19:00 · 1 noche', ja: '19時着・1泊'},
      nights: ['2026-10-21', '2026-10-22'],
      text: 'First night near the airport to recover from the flight. The next day, heading south.',
      tip: 'Narita is ~1 h from Tokyo. Sleeping nearby avoids crossing the city at night with suitcases.',
      map: {at: [140.39, 35.77], pos: 'b', label: {en: 'Narita', es: 'Narita', ja: '成田'}},
      quests: [],
    },
    {
      id: 'fukuoka', color: '#ff8c42', sprite: 'ramen', jp: '博多', name: 'Fukuoka / Hakata', short: '博多 Hakata',
      tag: {en: 'STAGE 2 · KYUSHU BASE', es: 'STAGE 2 · BASE KYUSHU', ja: 'ステージ2・九州の拠点'},
      when: {en: 'Oct 22 → 30', es: '22 → 30 OCT', ja: '10月22日→30日'},
      detail: {en: '8 nights', es: '8 noches', ja: '8泊'},
      nights: ['2026-10-22', '2026-10-30'],
      dayText: 'Day out from Hakata: Kumamoto or a stroll around the city.',
      text: 'The longest base in the south. 22 OCT: flight and Fukuoka Tower · 23: the reclining Buddha of Nanzoin · 24: tour of Takachiho and its waterfalls · 26: tour of the torii and Akiyoshido cave in Yamaguchi · 28: bike ride around Shikanoshima island. The Shinkansen to Kumamoto also leaves from Hakata. At night: yatai (street stalls) in Nakasu and tonkotsu ramen.',
      chips: ['熊本 Kumamoto', '篠栗 Sasaguri', '阿蘇 Aso', '高千穂 Takachiho', '山口 Yamaguchi', '志賀島 Shikanoshima'],
      map: {at: [130.42, 33.59], pos: 't', label: {en: 'Fukuoka', es: 'Fukuoka', ja: '博多'}},
      quests: [
        {id: 'q-fukuoka-tower', sprite: 'tower', jp: '福岡タワー', name: 'Fukuoka Tower', date: '2026-10-22',
         desc: 'The 234 m tower next to Momochi beach, with an observation deck over Hakata Bay. First visit on arrival day.',
         names: {en: 'Fukuoka Tower', es: 'Fukuoka Tower', ja: '福岡タワー'}},
        {id: 'q-nanzoin', sprite: 'reclining', jp: '南蔵院', name: 'Nanzoin Temple, Sasaguri', date: '2026-10-23',
         desc: 'The bronze reclining Buddha: 41 m long, one of the largest bronze statues in the world. About 25 min by JR train from Hakata to Kido-Nanzoin-mae station.',
         names: {en: 'Nanzoin Temple (reclining Buddha)', es: 'Templo Nanzoin (Buda acostado)', ja: '南蔵院（涅槃像）'}},
        {id: 'q-takachiho', sprite: 'boat', jp: '高千穂峡 + 大観峰', name: 'Takachiho and Daikanbo', date: '2026-10-24', tour: true,
         desc: 'Boat ride through Takachiho Gorge, next to Manai Falls (the tour\'s waterfalls), and the Daikanbo lookout over the Aso volcano caldera. Check the meeting point on the voucher.',
         link: {href: 'https://www.klook.com/en-US/activity/155370-kumamoto-kyushu-takachiho-gorge-boat-ride-daikanbo-observatory/', text: 'See tour on Klook ↗'},
         names: {en: 'Takachiho Gorge & Daikanbo', es: 'Garganta de Takachiho y Daikanbo', ja: '高千穂峡・大観峰'}},
        {id: 'q-akiyoshido', sprite: 'torii', jp: '秋芳洞 + 元乃隅神社', name: 'Akiyoshido and Motonosumi', date: '2026-10-26', tour: true,
         desc: 'One of Japan\'s three great limestone caves, and the 123 red torii running down to the cliffs facing the sea, in Yamaguchi.',
         link: {href: 'https://www.klook.com/en-US/activity/170430-a-one-day-tour-of-akiyoshido-cave-motonosumi-inari-shrine/', text: 'See tour on Klook ↗'},
         names: {en: 'Akiyoshido Cave & Motonosumi Shrine', es: 'Cueva Akiyoshido y Motonosumi', ja: '秋芳洞・元乃隅神社'}},
        {id: 'q-shikanoshima', sprite: 'bike', jp: '志賀島', name: 'Cycling Shikanoshima', date: '2026-10-28',
         desc: 'A loop of about 12 km around the island, almost all flat: around 1 h pedalling by the sea. Bikes at Shikanoshima Cycle, opposite Shikaumi Shrine. Ferry from Bayside Place Hakata. Extra: the Shiomi park lookout (170 m), with a steep final climb.',
         names: {en: 'Cycling around Shikanoshima', es: 'Shikanoshima en bici', ja: '志賀島サイクリング'}},
        {id: 'q-kumamoto', sprite: 'castle-kuma', jp: '熊本城', name: 'Kumamoto Castle',
         desc: 'Kyushu\'s black castle, with its keep restored after the 2016 earthquake. About 35 min by Shinkansen from Hakata.',
         names: {en: 'Kumamoto Castle', es: 'Castillo de Kumamoto', ja: '熊本城'}},
      ],
    },
    {
      id: 'okayama', color: '#ff9ecb', sprite: 'peach', jp: '岡山', name: 'Okayama', short: '岡山 Okayama',
      tag: {en: 'STAGE 3 · CHUGOKU BASE', es: 'STAGE 3 · BASE CHUGOKU', ja: 'ステージ3・中国地方の拠点'},
      when: {en: 'Oct 30 → Nov 3', es: '30 OCT → 3 NOV', ja: '10月30日→11月3日'},
      detail: {en: '4 nights', es: '4 noches', ja: '4泊'},
      nights: ['2026-10-30', '2026-11-03'],
      dayText: 'Day out from Okayama: Hiroshima, Miyajima, Kurashiki or Shikoku.',
      text: 'The land of Momotaro, the boy born from a peach. Base for Hiroshima (~40 min by Shinkansen), Kurashiki, Onomichi and Shikoku.',
      chips: ['倉敷 Kurashiki', '尾道 Onomichi', '四国 Shikoku'],
      map: {at: [133.93, 34.66], pos: 'bl', label: {en: 'Okayama', es: 'Okayama', ja: '岡山'}},
      quests: [
        {id: 'q-hiroshima', sprite: 'otorii', jp: '広島', name: 'A day in Hiroshima',
         desc: 'Peace Park and Museum, the Atomic Bomb Dome and Hiroshima-style okonomiyaki. If the day allows: the floating torii of Miyajima, ~30 min by JR train plus 10 min by ferry. About 40 min by Shinkansen from Okayama.',
         names: {en: 'A day in Hiroshima', es: 'Día en Hiroshima', ja: '広島'}},
        {id: 'q-himeji', sprite: 'castle-himeji', jp: '姫路城', name: 'Himeji Castle',
         desc: 'The white "heron" castle, a World Heritage Site. It\'s on the Shinkansen line between Okayama and Osaka: a good stop on Nov 3, leaving the bags in station lockers.',
         names: {en: 'Himeji Castle', es: 'Castillo de Himeji', ja: '姫路城'}},
        {id: 'q-kurashiki', sprite: 'boat', jp: '倉敷', name: 'Kurashiki historic quarter',
         desc: 'The Bikan quarter: a willow-lined canal, white-walled storehouses (kura) and the Ohara Museum of Art. About 15 min by JR train from Okayama.',
         names: {en: 'Kurashiki historic quarter', es: 'Barrio histórico de Kurashiki', ja: '倉敷美観地区'}},
        {id: 'q-onomichi', sprite: 'pagoda', jp: '尾道', name: 'Onomichi',
         desc: 'A town of slopes and temples facing the Seto Inland Sea: the temple walk, cat alley and the ropeway to Senkoji temple. This is where the Shimanami Kaido starts, the cycling route to Shikoku.',
         names: {en: 'Onomichi', es: 'Onomichi', ja: '尾道'}},
      ],
    },
    {
      id: 'osaka', color: '#ffd23f', sprite: 'castle-osaka', jp: '大阪', name: 'Osaka', short: '大阪 Osaka',
      tag: {en: 'STAGE 4 · KANSAI BASE', es: 'STAGE 4 · BASE KANSAI', ja: 'ステージ4・関西の拠点'},
      when: {en: 'Nov 3 → 11', es: '3 → 11 NOV', ja: '11月3日→11日'},
      detail: {en: '7 nights + 1 in Kinosaki', es: '7 noches + 1 en Kinosaki', ja: '7泊＋城崎1泊'},
      nights: ['2026-11-03', '2026-11-11'],
      dayText: 'Day out from Osaka: Kyoto, Nara, Kobe or Nintendo. One of these nights will be in Kinosaki.',
      text: 'Japan\'s kitchen. Kyoto, Nara and Kobe are less than an hour away by train, and Uji (matcha tea and Nintendo) is on the JR Nara line, between Kyoto and Nara.',
      map: {at: [135.50, 34.69], pos: 'b', label: {en: 'Osaka', es: 'Osaka', ja: '大阪'}},
      quests: [
        {id: 'q-kyoto', sprite: 'pagoda', jp: '京都', name: 'Kyoto',
         desc: 'The thousands of torii at Fushimi Inari, Kiyomizu-dera temple and the geisha district of Gion. 15 min by Shinkansen or ~30 min by JR train from Osaka.',
         names: {en: 'Kyoto', es: 'Kyoto', ja: '京都'}},
        {id: 'q-nara', sprite: 'deer', jp: '奈良', name: 'Nara',
         desc: 'Free-roaming deer in Nara Park (you feed them shika senbei crackers) and the Great Buddha of Todai-ji temple. ~40 min by Kintetsu from Namba.',
         names: {en: 'Nara', es: 'Nara', ja: '奈良'}},
        {id: 'q-kobe', sprite: 'steak', jp: '神戸ビーフ', name: 'Wagyu in Kobe',
         desc: 'A quick visit just to eat Kobe beef, for example at a teppanyaki near Sannomiya station. Lunch menus are usually cheaper than dinner. ~25 min by JR train from Osaka, and it\'s on the way from Himeji on Nov 3.',
         names: {en: 'Kobe beef', es: 'Wagyu en Kobe', ja: '神戸ビーフ'}},
        {id: 'q-nintendo', sprite: 'pad', jp: '任天堂', name: 'Nintendo Museum, Uji',
         desc: 'Tickets by lottery only at museum.nintendo.com, 3 months ahead (¥3,300 adults). If you didn\'t win, leftover tickets are released up to the day before. Without a ticket: the Nintendo OSAKA (Daimaru Umeda), Nintendo KYOTO (Takashimaya) and Nintendo TOKYO (Shibuya PARCO) stores.',
         link: {href: 'https://museum.nintendo.com/', text: 'museum.nintendo.com ↗'},
         names: {en: 'Nintendo Museum, Uji', es: 'Nintendo Museum, Uji', ja: 'ニンテンドーミュージアム（宇治）'}},
      ],
    },
    {
      id: 'kinosaki', kind: 'bonus', color: '#a98bff', sprite: 'onsen-k', jp: '城崎温泉', name: 'Kinosaki Onsen', short: '城崎温泉 Kinosaki',
      tag: {en: 'BONUS STAGE · RYOKAN', es: 'BONUS STAGE · RYOKAN', ja: 'ボーナス・旅館'},
      when: {en: 'Nov ?', es: 'NOV ?', ja: '11月?'},
      detail: {en: '1 night away from Osaka, date TBD', es: '1 noche fuera de Osaka, fecha por definir', ja: '1泊（日程未定）'},
      legend: 'Kinosaki: 1 night between Nov 3 and 10',
      text: 'An onsen town along a willow-lined canal. You stroll in yukata and geta between 7 public baths. About 2 h 45 from Osaka on the Kounotori express.',
      tip: 'Matsuba crab season opens on Nov 6: a good reason to pick a night from that date on.',
      map: {at: [134.82, 35.62], pos: 't', label: {en: 'Kinosaki', es: 'Kinosaki', ja: '城崎'}},
      quests: [
        {id: 'q-kinosaki', sprite: 'onsen-k', jp: '外湯めぐり', name: 'The 7 public baths',
         desc: 'Make the round of the sotoyu in yukata. The town\'s ryokan usually give you the pass for free.',
         names: {en: 'The 7 public baths', es: 'Los 7 baños públicos', ja: '外湯めぐり'}},
      ],
    },
    {
      id: 'tokyo', color: '#ff5a3c', sprite: 'tower', jp: '東京', name: 'Tokyo', short: '東京 Tokyo',
      tag: {en: 'STAGE 5 · FINAL BASE', es: 'STAGE 5 · BASE FINAL', ja: 'ステージ5・最後の拠点'},
      when: {en: 'Nov 11 → 24', es: '11 → 24 NOV', ja: '11月11日→24日'},
      detail: {en: '13 nights · Haneda departure 19:00', es: '13 noches · salida Haneda 19:00', ja: '13泊・19時羽田発'},
      nights: ['2026-11-11', '2026-11-24'],
      dayText: 'Day out from Tokyo: Shibuya, Shinjuku, Akihabara, Yokohama, Kamakura, Fuji, Nikko or Lake Suwa.',
      text: 'The grand finale. In the city: Akihabara, Shinjuku and Shibuya. Day trips to Yokohama, Kamakura, Fuji, Nikko, Takasaki and the Chubu region leave from Tokyo.',
      chips: ['富士山 Fuji', '日光 Nikko', '高崎 Takasaki', '中部 Chubu'],
      map: {at: [139.77, 35.68], pos: 'tl', label: {en: 'Tokyo', es: 'Tokyo', ja: '東京'}},
      quests: [
        {id: 'q-kamakura', sprite: 'buddha', jp: '鎌倉', name: 'Kamakura',
         desc: 'The open-air bronze Great Buddha of Kotoku-in temple, zen temples among the hills and Yuigahama beach. ~1 h from Tokyo on the JR Yokosuka line.',
         names: {en: 'Kamakura', es: 'Kamakura', ja: '鎌倉'}},
        {id: 'q-yokohama', sprite: 'wheel', jp: '横浜', name: 'Yokohama',
         desc: 'Minato Mirai bay with the Cosmo Clock 21 Ferris wheel, the red brick warehouses, Japan\'s largest Chinatown and the Cup Noodles museum. About 30 min by train from Tokyo.',
         names: {en: 'Yokohama', es: 'Yokohama', ja: '横浜'}},
        {id: 'q-akihabara', sprite: 'arcade', jp: '秋葉原', name: 'Akihabara',
         desc: 'The district of electronics, anime and video games: multi-storey arcades and retro game shops like Super Potato. Pairs well with the Nintendo day.',
         names: {en: 'Akihabara', es: 'Akihabara', ja: '秋葉原'}},
        {id: 'q-shinjuku', sprite: 'towers', jp: '新宿', name: 'Shinjuku',
         desc: 'Free observation deck on the 45th floor of the Metropolitan Government Building, the bar alleys of Omoide Yokocho and Golden Gai, and Shinjuku Gyoen garden with its autumn maples.',
         names: {en: 'Shinjuku', es: 'Shinjuku', ja: '新宿'}},
        {id: 'q-shibuya', sprite: 'hachiko', jp: '渋谷', name: 'Shibuya',
         desc: 'The world\'s most famous pedestrian crossing, the statue of Hachiko the dog and the Shibuya Sky observation deck (best booked ahead). Right there, in Shibuya PARCO, is the Nintendo TOKYO store.',
         names: {en: 'Shibuya', es: 'Shibuya', ja: '渋谷'}},
        {id: 'q-suwa', sprite: 'lake', jp: '諏訪湖', name: 'Lake Suwa, Nagano',
         desc: 'A lake among mountains with the Suwa Taisha shrines. It\'s compared to Itomori\'s lake in Kimi no Na wa. About 2 h 10 from Shinjuku on the Azusa express to Kami-Suwa.',
         names: {en: 'Lake Suwa, Nagano', es: 'Lago Suwa, Nagano', ja: '諏訪湖（長野）'}},
        {id: 'q-fuji', sprite: 'fuji', jp: '富士山', name: 'A day at Mt. Fuji',
         desc: 'Lake Kawaguchi, in the Fuji Five Lakes, and Chureito pagoda with Fuji in the background. In November, the momiji corridor by the lake. About 2 h by bus from Shinjuku.',
         names: {en: 'A day at Mt. Fuji', es: 'Día en el Fuji', ja: '富士山の一日'}},
        {id: 'q-nikko', sprite: 'torii', jp: '日光', name: 'Nikko',
         desc: 'Toshogu shrine, the mausoleum of Tokugawa Ieyasu, among giant cedars; the red Shinkyo bridge and Kegon Falls. A World Heritage Site. About 2 h from Asakusa on the Tobu express.',
         names: {en: 'Nikko', es: 'Nikko', ja: '日光'}},
        {id: 'q-takasaki', sprite: 'daruma', jp: '高崎', name: 'Takasaki',
         desc: 'The city of daruma, the red good-luck dolls: Shorinzan Daruma-ji temple and the great white Kannon that overlooks the city. About 50 min by Shinkansen from Tokyo.',
         names: {en: 'Takasaki', es: 'Takasaki', ja: '高崎'}},
      ],
    },
  ],

  /* ---------- calendar ----------
     notes: travel days (they get a corner mark in the calendar).
     plans: what happens on a specific day. Tour days are marked with ✦ automatically (places with tour + date). */
  calendar: {
    flyingNight: 'Night on the plane.',    // text for the last night
    flyingName: 'the flight home',         // name of the last day in the album
    notes: {
      '2026-10-21': 'Arrival at Narita at 19:00.',
      '2026-10-22': 'Transfer to Fukuoka / Hakata. On arrival: Fukuoka Tower.',
      '2026-10-30': 'Transfer to Okayama.',
      '2026-11-03': 'Transfer to Osaka, with a suggested stop in Himeji.',
      '2026-11-11': 'Transfer to Tokyo.',
      '2026-11-24': 'Flight from Haneda at 19:00. GAME CLEAR.',
    },
    plans: {
      '2026-10-23': 'Nanzoin Temple and its reclining Buddha, in Sasaguri.',
      '2026-10-24': 'Tour: Takachiho Gorge, Manai Falls and the Daikanbo lookout.',
      '2026-10-26': 'Tour: Akiyoshido cave and the Motonosumi torii (Yamaguchi).',
      '2026-10-28': 'Bike ride around Shikanoshima island.',
    },
  },

  /* ---------- map ----------
     Bounding box in degrees (west/east/north) and size in pixels (the map is drawn at low resolution).
     cosLat ≈ cosine of the mean latitude; corrects the horizontal stretch.
     land: coastline polygons [[lon, lat], …] (here Kyushu, Shikoku, Honshu, Awaji and Shodoshima).
     legs: sections of the animated route. path uses the names in `waypoints`. fly: true = curved flight through `via`.
     spots: tappable place labels (not bases); quests = places its bubble shows.
     stars: stars for unlabelled places. mountains: snowy mountain icon. peaks: small decorative mountains. */
  map: {
    west: 129.4, east: 141.2, north: 37.7, cosLat: 0.829, width: 160, height: 111,
    aria: {
      en: 'Pixel map of southern Japan with the route Narita, Fukuoka, Okayama, Himeji, Osaka, Kinosaki and Tokyo',
      es: 'Mapa pixelado del sur de Japón con la ruta Narita, Fukuoka, Okayama, Himeji, Osaka, Kinosaki y Tokyo',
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
       say: {en: 'We land at Narita at 19:00. The adventure begins!', es: 'Aterrizamos en Narita a las 19:00. ¡Comienza la aventura!', ja: '19時、成田に到着。冒険のはじまり！'}},
      {path: ['narita', 'fukuoka'], fly: true, via: [136.2, 31.7], to: 'fukuoka', when: '22 OCT', jp: '博多',
       say: {en: 'Heading south: Kyushu base in Fukuoka / Hakata. Fukuoka Tower, Nanzoin, two tours and a bike ride on Shikanoshima.',
             es: 'Rumbo al sur: base Kyushu en Fukuoka / Hakata. Fukuoka Tower, Nanzoin, dos tours y Shikanoshima en bici.',
             ja: '南へ！九州の拠点は福岡・博多。福岡タワー、南蔵院、ツアー2つ、志賀島サイクリング。'}},
      {path: ['fukuoka', 'kokura', 'shimo', 'tokuyama', 'hiroshima', 'fukuyama', 'okayama'], to: 'okayama', when: '30 OCT', jp: '岡山',
       say: {en: 'Okayama base: Hiroshima, Shikoku and Kurashiki.', es: 'Base Okayama: Hiroshima, Shikoku y Kurashiki.', ja: '岡山を拠点に広島・四国・倉敷へ。'}},
      {path: ['okayama', 'himeji'], when: '3 NOV', jp: '姫路城',
       say: {en: 'Suggested stop: Himeji Castle, on the way to Osaka.', es: 'Parada sugerida: castillo de Himeji, camino a Osaka.', ja: '大阪へ向かう途中、姫路城に寄り道。'}},
      {path: ['himeji', 'kobe', 'osaka'], to: 'osaka', when: '3 NOV', jp: '大阪',
       say: {en: 'Kansai base: Kyoto, Nara, Kobe and Nintendo.', es: 'Base Kansai: Kyoto, Nara, Kobe y Nintendo.', ja: '関西の拠点：京都・奈良・神戸・任天堂。'}},
      {path: ['osaka', 'fukuchiyama', 'kinosaki'], to: 'kinosaki', when: 'NOV ?', jp: '城崎温泉',
       say: {en: 'One ryokan night in Kinosaki Onsen (date TBD).', es: 'Una noche de ryokan en Kinosaki Onsen (fecha por definir).', ja: '城崎温泉の旅館で一泊（日程未定）。'}},
      {path: ['kinosaki', 'fukuchiyama', 'osaka'], to: 'osaka', when: 'NOV', jp: '大阪',
       say: {en: 'Back in Osaka.', es: 'De vuelta en Osaka.', ja: '大阪に戻る。'}},
      {path: ['osaka', 'kyoto', 'maibara', 'nagoya', 'hamamatsu', 'shizuoka', 'odawara', 'yokohama', 'tokyo'], to: 'tokyo', when: '11 NOV', jp: '東京',
       say: {en: 'Final base in Tokyo: Shibuya, Akihabara, Yokohama, Kamakura, Fuji and more.', es: 'Base final en Tokyo: Shibuya, Akihabara, Yokohama, Kamakura, Fuji y más.', ja: '最後の拠点は東京：渋谷・秋葉原・横浜・鎌倉・富士山など。'}},
      {path: ['tokyo', 'haneda'], end: true, when: '24 NOV', jp: '羽田',
       say: {en: 'Take-off from Haneda at 19:00. GAME CLEAR', es: 'Despegue desde Haneda a las 19:00. GAME CLEAR', ja: '19時、羽田から出発。GAME CLEAR'}},
    ],
    spots: [
      {key: 'kuma', at: [130.71, 32.80], pos: 'b', stage: 'fukuoka', quests: ['q-kumamoto', 'q-takachiho'],
       label: {en: 'Kumamoto · Takachiho', es: 'Kumamoto · Takachiho', ja: '熊本・高千穂'}},
      {key: 'akiyoshi', at: [131.30, 34.23], pos: 't', stage: 'fukuoka', quests: ['q-akiyoshido'],
       label: {en: 'Akiyoshido', es: 'Akiyoshido', ja: '秋芳洞'}},
      {key: 'hiroshima', at: [132.46, 34.39], pos: 'b', stage: 'okayama', quests: ['q-hiroshima'],
       label: {en: 'Hiroshima', es: 'Hiroshima', ja: '広島'}},
      {key: 'himeji', at: [134.69, 34.83], pos: 'tl', stage: 'okayama', quests: ['q-himeji'],
       label: {en: 'Himeji', es: 'Himeji', ja: '姫路城'}},
      {key: 'nintendo', at: [135.80, 34.89], pos: 'tr', stage: 'osaka', quests: ['q-nintendo'],
       label: {en: 'Nintendo', es: 'Nintendo', ja: '任天堂'}},
      {key: 'suwa', at: [138.08, 36.05], pos: 'l', stage: 'tokyo', quests: ['q-suwa'],
       label: {en: 'Lake Suwa', es: 'Lago Suwa', ja: '諏訪湖'}},
      {key: 'fuji', at: [138.73, 35.36], pos: 'b', stage: 'tokyo', quests: ['q-fuji'], mountain: true,
       label: {en: 'Mt. Fuji', es: 'Monte Fuji', ja: '富士山'}},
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

  /* ---------- end of the page ---------- */
  finale: {
    sprite: 'plane', jp: '羽田空港', line: 'Haneda · 24 NOV · 19:00',
    note: 'おつかれさまでした. Tick off the quests as you complete them: they\'re saved on this phone.',
  },

  /* ---------- custom sprites (optional) ----------
     16 rows of 16 characters; each letter is a colour from the palette in js/engine.js
     (k black, w white, r red, R dark red, y yellow, o orange, b/B brown, g/G green,
     c/C light blue/blue, p/P pink, s/S grey, v/V violet, n cream, K deep black).
     Example:  sprites: {cactus: ['................', …16 rows…]},
     Colour variants of an existing sprite:
               spriteVariants: {'pagoda-blue': ['pagoda', {r: '#2f6fd6'}]}, */
  sprites: {},
  spriteVariants: {},
};
