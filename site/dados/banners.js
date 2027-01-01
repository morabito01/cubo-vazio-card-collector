/* BANNERS DO PERFIL
   Cada pacote traz de 1 a 3 (campo banners em dados/pacotes.js). Primeiro sai a raridade, pelas chances abaixo; depois o banner, sem repetir enquanto faltar algum daquela raridade.
   A cena de cada um está em js/banners.js, o som em audio/fx/banner-<id>.mp3 e a imagem parada em img/banners/<id>.webp */
window.BANNER_CHANCES = { comum: 55, incomum: 30, epica: 12, lendaria: 3 };
window.BANNER_INICIAL = 'nevoa';   // todo mundo já começa com este
window.BANNERS = [
  ['nevoa', 'Névoa do Vale', 'comum'], ['brasas', 'Brasas da Forja', 'comum'], ['chuva', 'Chuva na Serra', 'comum'], ['neve', 'Primeira Neve', 'comum'], ['estrelas', 'Noite Estrelada', 'comum'], ['folhas', 'Folhas de Outono', 'comum'],
  ['navio', 'Mar do Norte', 'comum'], ['runas', 'Pedra Rúnica', 'comum'], ['dunas', 'Dunas Douradas', 'comum'], ['vagalumes', 'Vaga-lumes', 'comum'], ['fumaca', 'Fumaça Cinzenta', 'comum'], ['aco', 'Aço Negro', 'comum'],
  ['aurora', 'Aurora Boreal', 'incomum'], ['tempestade', 'Tempestade', 'incomum'], ['cristais', 'Caverna de Cristais', 'incomum'], ['cerejeira', 'Cerejeira ao Luar', 'incomum'], ['lava', 'Rio de Lava', 'incomum'], ['mata', 'Mata Encantada', 'incomum'],
  ['gelo', 'Coração de Gelo', 'incomum'], ['pantano', 'Pântano Tóxico', 'incomum'], ['cidade', 'Cidade Noturna', 'incomum'], ['fundo', 'Fundo do Mar', 'incomum'],
  ['eclipse', 'Eclipse Rubro', 'epica'], ['portal', 'Portal Arcano', 'epica'], ['galaxia', 'Galáxia Espiral', 'epica'], ['fenix', 'Asas da Fênix', 'epica'], ['espadas', 'Campo das Mil Espadas', 'epica'], ['torii', 'Lua de Sangue', 'epica'], ['dragao', 'Olho do Dragão', 'epica'], ['correntes', 'Correntes do Submundo', 'epica'],
  ['nero', 'Nero, Lâminas Azuis', 'lendaria'], ['alaric', 'Alaric, Riso do Demônio', 'lendaria'], ['loki', 'Loki, Chama da Trapaça', 'lendaria'], ['elias', 'Elias, Luz Dourada', 'lendaria'], ['helios', 'Helios, Magia de Iron', 'lendaria'], ['shinigami', 'Shinigami, Última Lua', 'lendaria'],
  /* edição Férias de Verão */
  ['verao-areia', 'Espuma na Areia', 'comum', 'verao'], ['verao-coqueiros', 'Sombra dos Coqueiros', 'comum', 'verao'], ['verao-boia', 'Dia de Piscina', 'comum', 'verao'],
  ['verao-por', 'Pôr do Sol Tropical', 'incomum', 'verao'], ['verao-recife', 'Recife de Corais', 'incomum', 'verao'], ['verao-luau', 'Luau na Fogueira', 'incomum', 'verao'],
  ['verao-onda', 'Dentro da Onda', 'epica', 'verao'], ['verao-fogos', 'Fogos na Praia', 'epica', 'verao'],
  ['verao-nero', 'Nero, Maré em Chamas', 'lendaria', 'verao'], ['verao-finn', 'Finn, Dragão do Mar', 'lendaria', 'verao'],
  /* exclusivos: não saem em pacote; é de quem tem a carta (último campo) e vai junto com ela */
  ['vaelthar', 'Vaelthar, Lamento na Chuva', 'exclusiva', undefined, 'vaelthar'], ['materazzi', 'Materazzi, Corte Relâmpago', 'exclusiva', undefined, 'materazzi']
].map(([id, nome, raridade, edicao, carta]) => ({ id, nome, raridade, edicao, carta }));
