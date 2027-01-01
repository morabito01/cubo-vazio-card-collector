/* CARTAS: todas no tamanho oficial 63,5 x 88,9 mm (2,5 x 3,5 polegadas), na vertical.
   Para adicionar uma carta: coloque a imagem na pasta "cartas" e copie um bloco abaixo.
   id        = único, nunca mude depois (a coleção salva usa ele)
   moldura   = 'app': a imagem é só a arte e o app desenha moldura, nome e raridade
               'propria': a imagem já é a carta pronta (use 1000 x 1400 pixels)
   foco      = opcional, com moldura 'app': parte da arte que não pode ser cortada, ex. '50% 20%'
   titulo, descricao = opcionais
   verso     = opcional: verso exclusivo, visto no álbum (na abertura todas usam o mesmo, para não estragar a surpresa)
   tom       = opcional: cores do brilho em volta desta carta (cor, clara, escura); sem ele valem as da raridade
   efeito    = opcional: efeito exclusivo desta carta (js/efeitos.js); sem ele vale o da raridade */
window.TAMANHO_CARTA = { largura: 63.5, altura: 88.9 };  // milímetros
window.VERSO_PADRAO = 'img/verso.webp';

window.COLECOES = [
  { id: 'crepusculo', nome: 'O Crepúsculo dos Deuses' },
  { id: 'verao', nome: 'Férias de Verão', cor: '#35d6e0', clara: '#c9fbff', escura: '#0b4a5c', evento: true },
  { id: 'exclusivo', nome: 'Exclusivo da Roleta' },
  { id: 'secretas', nome: 'Cartas Exclusivas' }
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
  { id: 'lohan-comum', nome: 'Lohan', raridade: 'comum', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/lohan-comum.webp' },
  { id: 'dubig-comum', nome: 'Dubig', raridade: 'comum', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/dubig-comum.webp' },
  { id: 'skye-comum', nome: 'Skye', raridade: 'comum', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/skye-comum.webp' },
  { id: 'kael-comum', nome: 'Kael', raridade: 'comum', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/kael-comum.webp' },
  { id: 'finn-lendaria', nome: 'Finn', raridade: 'epica', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/finn-lendaria.webp' },  // era lendária: o id antigo fica para ninguém perder as cópias
  { id: 'finn-incomum', nome: 'Finn', titulo: 'O Caçador de Dragões', raridade: 'incomum', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/finn-incomum.webp' },
  { id: 'finn-domador', nome: 'Finn', titulo: 'O Semideus Domador de Dragão', raridade: 'lendaria', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/finn-domador.webp' },
  { id: 'silver-comum', nome: 'Silver', raridade: 'comum', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/silver-comum.webp' },
  { id: 'silver-incomum', nome: 'Silver Guerreiro', raridade: 'incomum', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/silver-incomum.webp' },
  { id: 'silver-epica', nome: 'Silver Guerreiro Lendário', raridade: 'epica', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/silver-epica.webp' },
  { id: 'kai-incomum', nome: 'Kai, o Arqueiro', raridade: 'incomum', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/kai-incomum.webp' },
  { id: 'kai-epica', nome: 'Kai, Guerreiro Amaldiçoado', raridade: 'epica', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/kai-epica.webp' },
  { id: 'russo-incomum', nome: 'Russo, Aprendiz de Ferreiro', raridade: 'incomum', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/russo-incomum.webp' },
  { id: 'russo-epica', nome: 'Russo, Mago Divino do End', raridade: 'epica', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/russo-epica.webp' },
  { id: 'draven-epica', nome: 'Draven, o Demônio Foda', raridade: 'epica', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/draven-epica.webp' },
  { id: 'skye-epica', nome: 'Skye', titulo: 'Divindade do Fogo', raridade: 'epica', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/skye-epica.webp' },
  { id: 'pan-incomum', nome: 'Pan', titulo: 'Maga da Natureza', raridade: 'incomum', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/pan-incomum.webp' },
  { id: 'barak-mitica', nome: 'Barak', titulo: 'O Orc Sábio', raridade: 'mitica', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/barak-mitica.webp', efeito: 'barak-sabio' },
  { id: 'shinigami-mitica', nome: 'Shinigami', raridade: 'mitica', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/shinigami-mitica.webp', efeito: 'shinigami-abismo' },
  { id: 'alaric-mitica', nome: 'Alaric', titulo: 'Demônio', raridade: 'mitica', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/alaric-mitica.webp', efeito: 'alaric-sangue' },
  { id: 'helios-mitica', nome: 'Helios', titulo: 'O Deus da Magia de Iron', raridade: 'mitica', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/helios-mitica.webp', efeito: 'helios-dragao' },
  { id: 'elias-mitica', nome: 'Elias', raridade: 'mitica', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/elias-mitica.webp', efeito: 'elias-grimorio' },
  { id: 'loki-mitica', nome: 'Loki', titulo: 'O Deus da Trapaça', raridade: 'mitica', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/loki-mitica.webp', efeito: 'loki-trapaca' },
  { id: 'atreus-incomum', nome: 'Atreus', raridade: 'incomum', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/atreus-incomum.webp' },
  { id: 'bel-incomum', nome: 'Bel', titulo: 'Grande Guerreira', raridade: 'incomum', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/bel-incomum.webp' },
  { id: 'lili-incomum', nome: 'Lili', raridade: 'incomum', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/lili-incomum.webp' },
  { id: 'marcus-incomum', nome: 'Marcus', raridade: 'incomum', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/marcus-incomum.webp' },
  { id: 'olivier-comum', nome: 'Olivier', raridade: 'comum', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/olivier-comum.webp' },
  { id: 'olivia-comum', nome: 'Olívia', raridade: 'comum', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/olivia-comum.webp' },
  { id: 'tenebre-comum', nome: 'Tenebre', raridade: 'comum', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/tenebre-comum.webp' },
  { id: 'breda-comum', nome: 'Breda', raridade: 'comum', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/breda-comum.webp' },
  { id: 'materazzi-comum', nome: 'Materazzi', raridade: 'comum', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/materazzi-comum.webp' },
  { id: 'iggy-comum', nome: 'Iggy', titulo: 'Sobrevivente', raridade: 'comum', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/iggy-comum.webp', descricao: 'Enquanto eu respirar, eu continuo lutando.' },
  { id: 'paulo-comum', nome: 'Paulo', titulo: 'Vector', raridade: 'comum', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/paulo-comum.webp', descricao: 'O passado não me define... Ele me fortalece.' },
  { id: 'amaru-epica', nome: 'Amaru', titulo: 'Grande Mago do Gelo', raridade: 'epica', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/amaru-epica.webp' },
  { id: 'natty-epica', nome: 'Natty', raridade: 'epica', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/natty-epica.webp' },
  { id: 'oli-epica', nome: 'Oli', raridade: 'epica', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/oli-epica.webp' },
  { id: 'alaric-oni-lendaria', nome: 'Alaric', raridade: 'lendaria', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/alaric-oni-lendaria.webp' },
  { id: 'elias-incomum', nome: 'Elias', raridade: 'incomum', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/elias-incomum.webp' },
  { id: 'silas-lendaria', nome: 'Silas', raridade: 'lendaria', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/silas-lendaria.webp' },
  { id: 'nero-epica',  nome: 'Nero', titulo: 'O Elfo que Dança com as Lâminas', raridade: 'lendaria', colecao: 'crepusculo', moldura: 'propria', imagem: 'cartas/nero-lendaria.webp', verso: 'cartas/nero-lendaria-verso.webp' },  // era épica: o id antigo fica para ninguém perder as cópias
  { id: 'nero-mitica', nome: 'Nero', titulo: 'O Deus das Lâminas', raridade: 'mitica', colecao: 'crepusculo', moldura: 'propria', imagem: 'cartas/nero-mitica.webp', efeito: 'nero-laminas', tom: { cor: '#2f8dff', clara: '#dcecff', escura: '#08245e' } },
  { id: 'alaric-lendaria', nome: 'Alaric', raridade: 'epica', colecao: 'crepusculo', moldura: 'app', imagem: 'cartas/alaric-lendaria.webp' },  // era lendária: o id antigo fica para ninguém perder as cópias
  /* FÉRIAS DE VERÃO: edição especial, todas lendárias, com a animação da praia */
  { id: 'oli-verao', nome: 'Oli', titulo: 'Férias de Verão', raridade: 'lendaria', colecao: 'verao', moldura: 'propria', imagem: 'cartas/oli-verao.webp', efeito: 'verao-praia' },
  { id: 'marcus-verao', nome: 'Marcus', titulo: 'Férias de Verão', raridade: 'lendaria', colecao: 'verao', moldura: 'propria', imagem: 'cartas/marcus-verao.webp', efeito: 'verao-praia' },
  { id: 'tenebre-verao', nome: 'Tenebre', titulo: 'Férias de Verão', raridade: 'lendaria', colecao: 'verao', moldura: 'propria', imagem: 'cartas/tenebre-verao.webp', efeito: 'verao-praia' },
  { id: 'breda-verao', nome: 'Breda', titulo: 'Férias de Verão', raridade: 'lendaria', colecao: 'verao', moldura: 'propria', imagem: 'cartas/breda-verao.webp', efeito: 'verao-praia' },
  { id: 'materazzi-verao', nome: 'Materazzi', titulo: 'Férias de Verão', raridade: 'lendaria', colecao: 'verao', moldura: 'propria', imagem: 'cartas/materazzi-verao.webp', efeito: 'verao-praia' },
  { id: 'kael-verao', nome: 'Kael', titulo: 'Férias de Verão', raridade: 'lendaria', colecao: 'verao', moldura: 'propria', imagem: 'cartas/kael-verao.webp', efeito: 'verao-praia' },
  { id: 'dubig-verao', nome: 'Dubig', titulo: 'Férias de Verão', raridade: 'lendaria', colecao: 'verao', moldura: 'propria', imagem: 'cartas/dubig-verao.webp', efeito: 'verao-praia' },
  { id: 'skye-verao', nome: 'Skye', titulo: 'Férias de Verão', raridade: 'lendaria', colecao: 'verao', moldura: 'propria', imagem: 'cartas/skye-verao.webp', efeito: 'verao-praia' },
  { id: 'lohan-verao', nome: 'Lohan', titulo: 'Férias de Verão', raridade: 'lendaria', colecao: 'verao', moldura: 'propria', imagem: 'cartas/lohan-verao.webp', efeito: 'verao-praia' },
  { id: 'loki-verao', nome: 'Loki', titulo: 'Férias de Verão', raridade: 'lendaria', colecao: 'verao', moldura: 'propria', imagem: 'cartas/loki-verao.webp', efeito: 'verao-praia' },
  { id: 'russo-verao', nome: 'Russo', titulo: 'Férias de Verão', raridade: 'lendaria', colecao: 'verao', moldura: 'propria', imagem: 'cartas/russo-verao.webp', efeito: 'verao-praia' },
  { id: 'kai-verao', nome: 'Kai', titulo: 'Férias de Verão', raridade: 'lendaria', colecao: 'verao', moldura: 'propria', imagem: 'cartas/kai-verao.webp', efeito: 'verao-praia' },
  { id: 'silver-guerreiro-verao', nome: 'Silver Guerreiro', titulo: 'Férias de Verão', raridade: 'lendaria', colecao: 'verao', moldura: 'propria', imagem: 'cartas/silver-guerreiro-verao.webp', efeito: 'verao-praia' },
  { id: 'finn-verao', nome: 'Finn', titulo: 'Férias de Verão', raridade: 'lendaria', colecao: 'verao', moldura: 'propria', imagem: 'cartas/finn-verao.webp', efeito: 'verao-praia' },
  { id: 'shinigami-verao', nome: 'Shinigami', titulo: 'Férias de Verão', raridade: 'lendaria', colecao: 'verao', moldura: 'propria', imagem: 'cartas/shinigami-verao.webp', efeito: 'verao-praia' },
  { id: 'helios-verao', nome: 'Helios', titulo: 'Férias de Verão', raridade: 'lendaria', colecao: 'verao', moldura: 'propria', imagem: 'cartas/helios-verao.webp', efeito: 'verao-praia' },
  { id: 'alaric-verao', nome: 'Alaric', titulo: 'Férias de Verão', raridade: 'lendaria', colecao: 'verao', moldura: 'propria', imagem: 'cartas/alaric-verao.webp', efeito: 'verao-praia' },
  { id: 'amaru-verao', nome: 'Amaru', titulo: 'Férias de Verão', raridade: 'lendaria', colecao: 'verao', moldura: 'propria', imagem: 'cartas/amaru-verao.webp', efeito: 'verao-praia' },
  { id: 'bel-verao', nome: 'Bel', titulo: 'Férias de Verão', raridade: 'lendaria', colecao: 'verao', moldura: 'propria', imagem: 'cartas/bel-verao.webp', efeito: 'verao-praia' },
  { id: 'pan-verao', nome: 'Pan', titulo: 'Férias de Verão', raridade: 'lendaria', colecao: 'verao', moldura: 'propria', imagem: 'cartas/pan-verao.webp', efeito: 'verao-praia' },
  { id: 'iggy-verao', nome: 'Iggy', titulo: 'Férias de Verão', raridade: 'lendaria', colecao: 'verao', moldura: 'propria', imagem: 'cartas/iggy-verao.webp', efeito: 'verao-praia' },
  { id: 'kaito-verao', nome: 'Kaito', titulo: 'Férias de Verão', raridade: 'lendaria', colecao: 'verao', moldura: 'propria', imagem: 'cartas/kaito-verao.webp', efeito: 'verao-praia' },
  { id: 'lili-verao', nome: 'Lili', titulo: 'Férias de Verão', raridade: 'lendaria', colecao: 'verao', moldura: 'propria', imagem: 'cartas/lili-verao.webp', efeito: 'verao-praia' },
  { id: 'natty-verao', nome: 'Natty', titulo: 'Férias de Verão', raridade: 'lendaria', colecao: 'verao', moldura: 'propria', imagem: 'cartas/natty-verao.webp', efeito: 'verao-praia' },
  { id: 'nero-verao', nome: 'Nero', titulo: 'Férias de Verão', raridade: 'lendaria', colecao: 'verao', moldura: 'propria', imagem: 'cartas/nero-verao.webp', efeito: 'verao-praia' },
  { id: 'atreus-verao', nome: 'Atreus', titulo: 'Férias de Verão', raridade: 'lendaria', colecao: 'verao', moldura: 'propria', imagem: 'cartas/atreus-verao.webp', efeito: 'verao-praia' },
  { id: 'samurai-verao', nome: 'Samurai', titulo: 'Férias de Verão', raridade: 'lendaria', colecao: 'verao', moldura: 'propria', imagem: 'cartas/samurai-verao.webp', efeito: 'verao-praia' },
  { id: 'paulo-vector-verao', nome: 'Paulo Vector', titulo: 'Férias de Verão', raridade: 'lendaria', colecao: 'verao', moldura: 'propria', imagem: 'cartas/paulo-vector-verao.webp', efeito: 'verao-praia' },
  { id: 'white-verao', nome: 'White', titulo: 'Férias de Verão', raridade: 'lendaria', colecao: 'verao', moldura: 'propria', imagem: 'cartas/white-verao.webp', efeito: 'verao-praia' },
  { id: 'elias-anjo-verao', nome: 'Elias', titulo: 'Férias de Verão', raridade: 'lendaria', colecao: 'verao', moldura: 'propria', imagem: 'cartas/elias-anjo-verao.webp', efeito: 'verao-praia' },
  { id: 'silas-verao', nome: 'Silas', titulo: 'Férias de Verão', raridade: 'lendaria', colecao: 'verao', moldura: 'propria', imagem: 'cartas/silas-verao.webp', efeito: 'verao-praia' },
  { id: 'elias-verao', nome: 'Elias', titulo: 'Férias de Verão', raridade: 'lendaria', colecao: 'verao', moldura: 'propria', imagem: 'cartas/elias-verao.webp', efeito: 'verao-praia' }
];
/* Card exclusivo da roleta: não sai em pacote nem em fusão e não conta no total do álbum; só aparece para quem ganhou */
/* secreta: true = carta exclusiva feita pelo ADM: nasce na coleção dele, que manda para quem quiser. unidades = quantas existem (sem isso, só 1) */
window.CARTAS_FORA = [
  { id: 'materazzi', nome: 'Materazzi', titulo: 'Relâmpago', raridade: 'exclusiva', colecao: 'secretas', secreta: true, imagem: 'cartas/materazzi.webp', foco: '50% 0%', efeito: 'materazzi-relampago', tom: { cor: '#2f8dff', clara: '#e4f3ff', escura: '#06204f' } },
  { id: 'vaelthar', nome: 'Vaelthar', raridade: 'exclusiva', colecao: 'secretas', secreta: true, imagem: 'cartas/vaelthar.webp', foco: '60% 0%', efeito: 'vaelthar-tempestade', tom: { cor: '#8f5bff', clara: '#efe9ff', escura: '#1c0b48' } },
  { id: 'card-exclusivo', nome: 'Card Exclusivo', raridade: 'exclusiva', colecao: 'exclusivo', moldura: 'propria', imagem: 'cartas/card-exclusivo.webp', efeito: 'mitica' }
];
