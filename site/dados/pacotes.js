/* PACOTES DA LOJA
   preco           = em cristais azuis
   cartasPorPacote = quantas cartas vêm dentro (contando o brinde)
   brinde          = opcional: quantas dessas cartas são de graça. Cada carta paga custa 100 cristais
   garantia        = opcional: pelo menos uma carta de uma destas raridades
   banners         = quantos banners de perfil o pacote também traz (dados/banners.js)
   reais           = opcional: preço em dinheiro mostrado na tabela da recarga
   colecoes        = de quais coleções as cartas saem
   variante        = 0 embalagem vermelha, 1 embalagem azul, 2 embalagem holográfica, 3 embalagem roxa, 4 embalagem de praia (arte própria)
   edicao          = opcional: uma das cartas e um dos banners são garantidos desta edição
   exclusivo       = true: não é vendido; só se ganha (roleta ou ADM). Deixe estes sempre no fim da lista
   arte / relevo   = texturas da embalagem (1024 x 1600) */
window.PACOTES = [
  { id: 'crepusculo', nome: 'Pacote do Crepúsculo', preco: 300, cartasPorPacote: 3, banners: 1, variante: 0, arte: 'img/pacote-arte.webp', relevo: 'img/pacote-relevo.webp', colecoes: ['crepusculo', 'verao'] },
  { id: 'runas', nome: 'Pacote das Runas', preco: 500, cartasPorPacote: 6, brinde: 1, banners: 2, variante: 3, arte: 'img/pacote-arte.webp', relevo: 'img/pacote-relevo.webp', colecoes: ['crepusculo', 'verao'] },
  { id: 'deuses', nome: 'Pacote dos Deuses', preco: 1000, cartasPorPacote: 13, brinde: 3, banners: 3, garantia: ['epica', 'lendaria', 'mitica'], variante: 1, arte: 'img/pacote-arte.webp', relevo: 'img/pacote-relevo.webp', colecoes: ['crepusculo', 'verao'] },
  { id: 'verao', nome: 'Pacote Férias de Verão', preco: 3000, cartasPorPacote: 10, banners: 4, edicao: 'verao', variante: 4, arte: 'img/pacote-verao.webp', relevo: 'img/pacote-verao-relevo.webp', colecoes: ['crepusculo', 'verao'] },
  { id: 'mitico', nome: 'Pacote Mítico', preco: 0, exclusivo: true, reais: 150, cartasPorPacote: 3, banners: 1, garantia: ['mitica'], variante: 2, arte: 'img/pacote-arte.webp', relevo: 'img/pacote-relevo.webp', colecoes: ['crepusculo', 'verao'] }
];
/* cristais com que cada jogador novo começa, e os do ADM */
window.CRISTAIS_INICIAIS = 3000;
window.CRISTAIS_ADM = 1500000;
/* quantas repetidas entram em cada fusão */
window.FUSAO = 50;

/* Evento do menu inicial: o pacote e três cartas desta coleção em destaque. Para tirar o evento do menu, deixe EVENTO = null. */
window.EVENTO = { colecao: 'verao', pacote: 'verao' };

/* Convite do Discord: tocar em qualquer valor da recarga, no jogo e no site, abre este endereço. Vazio = os valores ficam só à mostra. Nada é vendido. */
window.DISCORD = 'https://discord.gg/bqEEzgxUep';
