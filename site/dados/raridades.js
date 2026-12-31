/* RARIDADES
   peso  = chance relativa no pacotinho (só contam as raridades que têm cartas cadastradas)
   efeito = nome do efeito em js/efeitos.js
   moldura = moldura das cartas desta raridade (1000 x 1400, com a janela da arte transparente)
   Para criar uma raridade nova: copie um bloco, mude o id e registre um efeito com o mesmo nome. */
window.RARIDADES = [
  { id: 'comum',    nome: 'Comum',    cor: '#c3c7cf', clara: '#ffffff', escura: '#4a4e57', peso: 65, efeito: 'comum', moldura: 'img/molduras/comum.webp' },
  { id: 'incomum',  nome: 'Incomum',  cor: '#37e03a', clara: '#c9ffb8', escura: '#0c5a18', peso: 25, efeito: 'incomum', moldura: 'img/molduras/incomum.webp' },
  { id: 'rara',     nome: 'Rara',     cor: '#3b8dff', clara: '#cfe6ff', escura: '#0c2f7a', peso: 14, efeito: 'rara', moldura: 'img/molduras/rara.webp' },
  { id: 'epica',    nome: 'Épica',    cor: '#a441ff', clara: '#ecd0ff', escura: '#3d0c78', peso: 8, efeito: 'epica', moldura: 'img/molduras/epica.webp' },
  { id: 'lendaria', nome: 'Lendária', cor: '#ffb81f', clara: '#fff3c4', escura: '#7a4300', peso: 1.7, efeito: 'lendaria', moldura: 'img/molduras/lendaria.webp' },
  { id: 'mitica',   nome: 'Mítica',   cor: '#ff3b52', clara: '#ffe3ea', escura: '#6b0016', peso: 0.3, efeito: 'mitica', moldura: 'img/molduras/mitica.webp' },
  { id: 'exclusiva', nome: 'Exclusiva', cor: '#c9ccd6', clara: '#ffffff', escura: '#15161c', peso: 0, efeito: 'exclusiva', moldura: 'img/molduras/exclusiva.webp' }  // só o card exclusivo da roleta
];
