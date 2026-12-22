// Twoje przepisy. Nowy przepis = nowy obiekt w tablicy `recipes`, potem: npm run build
// Pola opcjonalne: image (nazwa pliku z site-src/img bez .jpg), source ({ url, name }), origin, tips.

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
    // PRZYKŁAD do pokazania układu. Usuń, gdy dodasz pierwsze własne przepisy.
    slug: 'przyklad-tosty-z-ricotta',
    title: 'Tosty z ricottą, miodem i truskawkami',
    category: 'sniadania',
    servings: '1 porcja',
    time: '10 min',
    intro: 'Przykładowy przepis, żeby było widać układ strony i wydruku.',
    ingredients: [
      { group: 'Tosty', items: ['2 kromki chleba na zakwasie', '1 łyżeczka masła'] },
      { group: 'Na wierzch', items: ['100 g ricotty', '5 truskawek', '1 łyżeczka miodu', 'szczypta soli', 'kilka listków mięty (opcjonalnie)'] },
    ],
    steps: [
      'Posmaruj kromki masłem i zrumień je na patelni z obu stron.',
      'Wymieszaj ricottę ze szczyptą soli.',
      'Pokrój truskawki w plasterki.',
      'Posmaruj tosty ricottą, ułóż truskawki, polej miodem i posyp miętą.',
    ],
    tips: ['Poza sezonem zamiast truskawek użyj gruszki albo banana.'],
  },
];
