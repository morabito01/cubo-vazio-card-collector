/* PACOTES DA LOJA
   preco           = em cristais azuis
   cartasPorPacote = quantas cartas vêm dentro
   garantia        = opcional: pelo menos uma carta de uma destas raridades
   colecoes        = de quais coleções as cartas saem
   variante        = 0 embalagem vermelha, 1 embalagem azul, 2 embalagem holográfica
   exclusivo       = true: não é vendido; só se ganha (roleta ou ADM). Deixe estes sempre no fim da lista
   arte / relevo   = texturas da embalagem (1024 x 1600) */
window.PACOTES = [
  { id: 'crepusculo', nome: 'Pacote do Crepúsculo', preco: 300, cartasPorPacote: 3, variante: 0, arte: 'img/pacote-arte.webp', relevo: 'img/pacote-relevo.webp', colecoes: ['crepusculo'] },
  { id: 'deuses', nome: 'Pacote dos Deuses', preco: 1500, cartasPorPacote: 10, garantia: ['epica', 'lendaria', 'mitica'], variante: 1, arte: 'img/pacote-arte.webp', relevo: 'img/pacote-relevo.webp', colecoes: ['crepusculo'] },
  { id: 'mitico', nome: 'Pacote Mítico', preco: 0, exclusivo: true, cartasPorPacote: 3, garantia: ['mitica'], variante: 2, arte: 'img/pacote-arte.webp', relevo: 'img/pacote-relevo.webp', colecoes: ['crepusculo'] }
];
/* cristais com que cada jogador novo começa, e os do ADM */
window.CRISTAIS_INICIAIS = 3000;
window.CRISTAIS_ADM = 1500000;
/* quantas repetidas entram em cada fusão */
window.FUSAO = 50;
