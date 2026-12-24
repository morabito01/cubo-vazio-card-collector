/* CARTAS: todas no tamanho oficial 63,5 x 88,9 mm (2,5 x 3,5 polegadas), na vertical.
   Para adicionar uma carta: coloque a imagem na pasta "cartas" e copie um bloco abaixo.
   id        = único, nunca mude depois (a coleção salva usa ele)
   moldura   = 'app': a imagem é só a arte e o app desenha moldura, nome e raridade
               'propria': a imagem já é a carta pronta (use 1000 x 1400 pixels)
   foco      = opcional, com moldura 'app': parte da arte que não pode ser cortada, ex. '50% 20%'
   titulo, descricao = opcionais
   verso     = opcional: verso exclusivo, visto no álbum (na abertura todas usam o mesmo, para não estragar a surpresa)
   efeito    = opcional: efeito exclusivo desta carta (js/efeitos.js); sem ele vale o da raridade */
window.TAMANHO_CARTA = { largura: 63.5, altura: 88.9 };  // milímetros
window.VERSO_PADRAO = 'img/verso.webp';

window.COLECOES = [
  { id: 'crepusculo', nome: 'O Crepúsculo dos Deuses' }
];

window.CARTAS = [
  { id: 'kai-comum',    nome: 'Kai',    raridade: 'comum', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/kai-comum.webp' },
  { id: 'pan-comum',    nome: 'Pan',    titulo: 'Princesa de Solaris', raridade: 'comum', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/pan-comum.webp', descricao: 'Filha do Rei de Solaris.' },
  { id: 'white-comum',  nome: 'White',  titulo: 'Príncipe de Solaris', raridade: 'comum', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/white-comum.webp' },
  { id: 'adrian-comum', nome: 'Adrian', raridade: 'comum', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/adrian-comum.webp', descricao: 'Um jovem humilde, que sobrevive em um mundo cruel, carregando um passado misterioso e um futuro incerto.' },
  { id: 'estela-comum', nome: 'Estela', raridade: 'comum', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/estela-comum.webp' },
  { id: 'ayana-comum',  nome: 'Ayana',  raridade: 'comum', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/ayana-comum.webp' },
  { id: 'jhonny-comum', nome: 'Jhonny', raridade: 'comum', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/jhonny-comum.webp' },
  { id: 'dj-comum',     nome: 'DJ',     raridade: 'comum', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/dj-comum.webp' },
  { id: 'kaito-comum', nome: 'Kaito', raridade: 'comum', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/kaito-comum.webp' },
  { id: 'luna-comum', nome: 'Luna', raridade: 'comum', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/luna-comum.webp' },
  { id: 'samurai-comum', nome: 'Samurai', raridade: 'comum', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/samurai-comum.webp' },
  { id: 'finn-lendaria', nome: 'Finn', raridade: 'lendaria', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/finn-lendaria.webp' },
  { id: 'skye-epica', nome: 'Skye', titulo: 'Divindade do Fogo', raridade: 'epica', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/skye-epica.webp' },
  { id: 'pan-incomum', nome: 'Pan', titulo: 'Maga da Natureza', raridade: 'incomum', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/pan-incomum.webp' },
  { id: 'shinigami-mitica', nome: 'Shinigami', raridade: 'mitica', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/shinigami-mitica.webp', efeito: 'shinigami-abismo' },
  { id: 'alaric-mitica', nome: 'Alaric', titulo: 'Demônio', raridade: 'mitica', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/alaric-mitica.webp', efeito: 'alaric-sangue' },
  { id: 'helios-mitica', nome: 'Helios', titulo: 'O Deus da Magia de Iron', raridade: 'mitica', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/helios-mitica.webp', efeito: 'helios-dragao' },
  { id: 'nero-epica',  nome: 'Nero', titulo: 'O Elfo que Dança com as Lâminas', raridade: 'lendaria', colecao: 'crepusculo', moldura: 'propria', imagem: 'cartas/nero-lendaria.webp', verso: 'cartas/nero-lendaria-verso.webp' },  // era épica: o id antigo fica para ninguém perder as cópias
  { id: 'nero-mitica', nome: 'Nero', titulo: 'O Deus das Lâminas', raridade: 'mitica', colecao: 'crepusculo', moldura: 'propria', imagem: 'cartas/nero-mitica.webp', efeito: 'nero-laminas' },
  { id: 'alaric-lendaria', nome: 'Alaric', raridade: 'lendaria', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/alaric-lendaria.webp' }
];
