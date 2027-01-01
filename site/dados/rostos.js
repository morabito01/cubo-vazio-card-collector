/* Onde está o rosto do personagem em cada carta: a foto de perfil abre centralizada nele.
   [centro x, centro y, largura do círculo], tudo em % (x e largura pela largura da carta, y pela altura).
   Carta sem linha aqui usa um enquadramento padrão, no alto. */
window.ROSTOS = {
  'kai-comum': [56, 14, 32], 'pan-comum': [57, 15, 34], 'white-comum': [60, 14, 30], 'adrian-comum': [57, 14, 30], 'estela-comum': [78, 19, 42],
  'ayana-comum': [78, 18, 42], 'jhonny-comum': [80, 18, 40], 'dj-comum': [77, 19, 40], 'kaito-comum': [78, 18, 40], 'luna-comum': [80, 17, 38],
  'samurai-comum': [59, 15, 32], 'lohan-comum': [64, 23, 44], 'dubig-comum': [63, 24, 40], 'skye-comum': [65, 31, 43], 'kael-comum': [63, 19, 38],
  'finn-lendaria': [74, 18, 40], 'finn-incomum': [85, 12, 27], 'finn-domador': [85, 12, 27], 'silver-comum': [82, 15, 34], 'silver-incomum': [81, 15, 34],
  'silver-epica': [84, 14, 31], 'kai-incomum': [77, 70, 39], 'kai-epica': [76, 70, 39], 'russo-incomum': [76, 17, 38], 'russo-epica': [77, 17, 38],
  'draven-epica': [81, 16, 36], 'skye-epica': [77, 17, 36], 'pan-incomum': [83, 17, 33], 'shinigami-mitica': [64, 23, 36], 'alaric-mitica': [62, 26, 42],
  'helios-mitica': [61, 22, 38], 'elias-mitica': [79, 18, 40], 'loki-mitica': [62, 24, 44], 'atreus-incomum': [81, 16.5, 36], 'bel-incomum': [82, 16, 35],
  'lili-incomum': [80, 17, 38], 'marcus-incomum': [77, 17, 38], 'olivier-comum': [55, 17, 37], 'olivia-comum': [60, 18, 36], 'tenebre-comum': [75, 19, 43],
  'breda-comum': [75, 19, 42], 'materazzi-comum': [81, 18, 38], 'iggy-comum': [58, 23, 44], 'paulo-comum': [60, 20, 42], 'amaru-epica': [61, 17, 38],
  'natty-epica': [81, 17, 37], 'oli-epica': [56, 17, 37], 'alaric-oni-lendaria': [34, 18, 38], 'elias-incomum': [78, 17, 38], 'silas-lendaria': [80, 17, 38],
  'nero-epica': [59, 26, 55], 'nero-mitica': [56, 24.5, 46], 'alaric-lendaria': [81, 19, 38], 'oli-verao': [52, 18, 34], 'marcus-verao': [50, 17, 31],
  'tenebre-verao': [47, 18, 36], 'breda-verao': [51, 17, 32], 'materazzi-verao': [45, 19, 36], 'kael-verao': [43, 19, 34], 'dubig-verao': [57, 18, 34],
  'skye-verao': [53, 17, 32], 'lohan-verao': [48, 18, 34], 'loki-verao': [50, 20, 36], 'russo-verao': [53, 17, 31], 'kai-verao': [58, 17, 32],
  'silver-guerreiro-verao': [46, 18, 34], 'finn-verao': [38, 18, 34], 'shinigami-verao': [55, 18, 34], 'helios-verao': [62, 17, 32], 'alaric-verao': [45, 19, 36],
  'amaru-verao': [60, 17.5, 32], 'bel-verao': [52, 16.5, 30], 'pan-verao': [52, 19, 36], 'iggy-verao': [51, 17, 32], 'kaito-verao': [41, 17, 32],
  'lili-verao': [45, 17, 32], 'natty-verao': [48, 17, 31], 'nero-verao': [52, 17, 32], 'atreus-verao': [52, 17, 32], 'samurai-verao': [43, 17, 32],
  'paulo-vector-verao': [45, 17, 32], 'white-verao': [56, 16.8, 30], 'elias-anjo-verao': [56, 17, 32], 'silas-verao': [45, 17, 31], 'elias-verao': [52, 16.5, 29],
  'card-exclusivo': [50, 51, 92], 'barak-mitica': [50, 22, 62], 'vaelthar': [58, 27, 74], 'materazzi': [50, 36, 56]
};
