// Twoje przepisy. Nowy przepis = nowy obiekt w tablicy `recipes`, potem: npm run build
// Pola opcjonalne: image (nazwa pliku z site-src/img bez .jpg), photo ({ credit, url }), source ({ url, name }), origin, servings, tips.

export const categories = [
  { id: 'sniadania', name: 'Śniadania' },
  { id: 'zupy', name: 'Zupy' },
  { id: 'dania-glowne', name: 'Dania główne' },
  { id: 'salatki', name: 'Sałatki' },
  { id: 'przekaski', name: 'Przekąski' },
  { id: 'slodkie', name: 'Słodkie' },
];

export const recipes = [
  {
    slug: 'cynamonki',
    title: 'Cynamonki',
    category: 'slodkie',
    time: 'ok. 2,5 godz.',
    image: 'cynamonki',
    photo: { credit: 'EvelynGiggles, CC BY 2.0', url: 'https://commons.wikimedia.org/wiki/File:Iced_cinnamon_rolls.jpg' },
    intro: 'Drożdżowe bułeczki z cynamonowym nadzieniem i polewą z serka śmietankowego.',
    ingredients: [
      { group: 'Ciasto', items: ['100 g masła', '380 ml mleka', '100 g białego cukru', '30 g świeżych drożdży', '2 jajka', '750 g mąki tortowej (np. extra Basia)', '100 g śmietanki 30% (do polania przed pieczeniem)'] },
      { group: 'Nadzienie', items: ['100 g masła', '120 g cukru trzcinowego', '12 g cynamonu (1 opakowanie)'] },
      { group: 'Polewa', items: ['120 g naturalnego serka śmietankowego', '60 g śmietanki 30%', '150 g cukru pudru'] },
    ],
    steps: [
      'Włóż do rondelka masło, mleko i cukier. Podgrzewaj, mieszając, aż wszystko się rozpuści.',
      'Ostudź masę i wlej do miski.',
      'Dodaj drożdże, przykryj ściereczką i odstaw na 20 minut.',
      'Dodaj jajka i wymieszaj na gładką masę.',
      'Dodaj mąkę i wyrób ciasto (będzie klejące).',
      'Przykryj ściereczką i odstaw na 1 godzinę.',
      'W tym czasie wymieszaj masło, cukier trzcinowy i cynamon na gładkie nadzienie.',
      'Posyp blat mąką i rozwałkuj ciasto na prostokąt. Posmaruj nadzieniem i zwiń.',
      'Pokrój w rolki i ułóż na blaszce (36,5 × 23,5 × 6 cm) wyłożonej papierem do pieczenia.',
      'Przykryj ściereczką i odstaw na 20 minut.',
      'Polej śmietanką między rolkami.',
      'Piecz w 180°C przez 20 minut. W tym czasie wymieszaj serek ze śmietanką i cukrem pudrem.',
      'Po wyjęciu z pieca polej ciepłe cynamonki polewą i poczekaj, aż wystygną.',
    ],
  },
  {
    slug: 'wafelki-babci-danki',
    title: 'Wafelki z czekoladą',
    category: 'slodkie',
    origin: 'Przepis Babci Danki',
    time: 'ok. 30 min + studzenie',
    image: 'wafelki',
    photo: { credit: 'Technobulka, CC BY', url: 'https://commons.wikimedia.org/w/index.php?curid=73618001' },
    intro: 'Wafle przekładane domową masą kakaowo-kawową.',
    ingredients: [
      { group: null, items: ['wafle', '½ szklanki mleka', '1 szklanka cukru', '1 cukier waniliowy', '½ kostki margaryny Kasia (lub masła)', '1 łyżka kakao', '1 łyżka kawy rozpuszczalnej', '2 szklanki mleka w proszku', 'łyżka dżemu, powideł lub marmolady (opcjonalnie)'] },
    ],
    steps: [
      'Gotuj mleko z cukrem i cukrem waniliowym przez 10 minut.',
      'Pod koniec gotowania dodaj margarynę (masło), kakao i kawę.',
      'Zagotuj, a następnie ostudź.',
      'Dodaj mleko w proszku i wymieszaj na gładką masę. Jeśli chcesz, dodaj łyżkę powideł lub dżemu.',
      'Przełóż wafle masą i przyciśnij czymś ciężkim.',
    ],
  },
  {
    slug: 'chlebek-bananowy',
    title: 'Chlebek bananowy',
    category: 'slodkie',
    servings: 'keksówka ok. 25 × 9 cm',
    time: '15 min + 1 godz. pieczenia',
    image: 'chlebek-bananowy',
    photo: { credit: 'AniaGotuje.pl', url: 'https://aniagotuje.pl/przepis/chlebek-bananowy' },
    intro: 'Wilgotne ciasto z bardzo dojrzałych bananów, bez miksera.',
    ingredients: [
      { group: 'Ciasto', items: ['3 duże, dojrzałe banany (ok. 350 g po rozgnieceniu, czyli 1,5 szklanki)', '1,5 szklanki mąki pszennej (240 g)', 'ok. 70 g masła (1/3 kostki) lub tyle samo oleju', '½ szklanki drobnego cukru (ok. 130 g)', '1 bardzo duże jajko lub 2 małe', '1 łyżeczka sody oczyszczonej', 'szczypta soli'] },
      { group: 'Do formy i na wierzch', items: ['tłuszcz i bułka tarta do formy', '1 banan przekrojony wzdłuż (opcjonalnie)'] },
    ],
    steps: [
      'Nagrzej piekarnik do 170°C (góra-dół).',
      'Rozgnieć banany widelcem w misce. Drobne grudki mogą zostać.',
      'Rozpuść masło i dodaj lekko ciepłe do bananów. Wymieszaj.',
      'W osobnej misce roztrzep widelcem jajko z cukrem i połącz z masą bananową.',
      'Przesiej mąkę z solą i sodą, dodaj do mokrych składników.',
      'Wymieszaj łyżką lub szpatułką na ciasto gęstsze niż budyń.',
      'Przełóż do keksówki wysmarowanej tłuszczem i obsypanej bułką tartą. Na wierzchu możesz ułożyć przekrojonego banana.',
      'Piecz na środkowej półce 55–60 minut. Około 50. minuty sprawdź patyczkiem: suchy oznacza, że ciasto jest gotowe.',
      'Uchyl drzwiczki piekarnika, po ok. 10 minutach otwórz szerzej, po chwili wyjmij ciasto i przestudź na kratce.',
    ],
    tips: [
      'Im dojrzalsze banany, tym lepiej.',
      'Możesz dodać cynamon, łyżeczkę kakao albo posiekane orzechy włoskie lub pekan.',
      'Przechowuj owinięte w papier i włożone do torebki, do 3 dni.',
    ],
    source: { url: 'https://aniagotuje.pl/przepis/chlebek-bananowy', name: 'AniaGotuje.pl' },
  },
];
