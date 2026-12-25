/* ROLETA DA SORTE
   cristais ou pacote + quantos = o prêmio
   chance = em %, a soma precisa dar 100
   A ordem aqui é a ordem das fatias na roda. */
window.ROLETA_HORAS = 24;
window.ROLETA = [
  { cristais: 150, chance: 27.5 },
  { pacote: 'crepusculo', quantos: 1, chance: 18 },
  { cristais: 500, chance: 13 },
  { pacote: 'deuses', quantos: 1, chance: 4 },
  { cristais: 300, chance: 22 },
  { pacote: 'crepusculo', quantos: 2, chance: 8 },
  { cristais: 1000, chance: 6 },
  { pacote: 'mitico', quantos: 1, chance: .5, maximo: true },
  { cristais: 5000, chance: 1, maximo: true }
];
