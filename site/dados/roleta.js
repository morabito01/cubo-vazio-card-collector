/* ROLETA DA SORTE
   cristais ou pacote + quantos = o prêmio
   chance = em %, a soma precisa dar 100
   A ordem aqui é a ordem das fatias na roda. */
window.ROLETA_HORAS = 24;
/* giro comprado: preço em cristais (o servidor usa o mesmo valor: GIRO_PRECO em servidor/src/index.js) */
window.GIRO_PRECO = 500;
/* CARD EXCLUSIVO: só "total" no jogo inteiro, somando todos os jogadores. Quem sorteia e conta é o servidor (chance e total também ficam lá).
   Quando acaba, a fatia fica como esgotada e a chance dela vai para a primeira fatia. */
window.EXCLUSIVO = { servidor: 'https://cubo-vazio-recarga.cubovazio.workers.dev', total: 2, carta: 'card-exclusivo' };
window.ROLETA = [
  { cristais: 150, chance: 26.5 },
  { pacote: 'crepusculo', quantos: 1, chance: 18 },
  { cristais: 500, chance: 13 },
  { pacote: 'deuses', quantos: 1, chance: 4 },
  { cristais: 300, chance: 22 },
  { pacote: 'crepusculo', quantos: 2, chance: 8 },
  { cristais: 1000, chance: 6 },
  { pacote: 'mitico', quantos: 1, chance: .5, maximo: true },
  { cristais: 5000, chance: 1, maximo: true },
  { exclusivo: true, chance: 1, maximo: true }
];
