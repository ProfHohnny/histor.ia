/* O Milagre de Potunduva · roteiro
   Este arquivo contém todo o texto do jogo. Você pode editar as falas, as fichas e as escolhas sem mexer no motor.

   Passos de uma cena:
     ['n', 'texto']                      narrador
     ['tome', 'neutro', 'texto']         fala (personagem, expressão, texto)
     ['esc', 'e1']                       escolha (definida em escolhas)
     ['#', 'nome'] / ['>', 'nome']       rótulo e salto, dentro da mesma cena
     ['palco', {tome:'esq', anselmo:'dir'}]   muda quem está em cena (esq, cen, dir)
     ['ficha', 'F01']                    libera uma ficha no Caderno
     ['inc', 'oGrupo'] / ['var', k, v]   variáveis internas
     ['som', 's01'] ['mus', 'm01'] ['amb', 'a01'] ['cg', 'cg01'] ['efeito', 'flash'|'vento'|'tremor']
     ['?', 'leitura', 'fe', [passos]]    executa os passos se a variável tiver esse valor
     ['pausa', {t, x}] ['painel', 'versoes'] ['balanca'] ['fim']
*/
(function () {
  'use strict';
  var VN = window.VN = window.VN || {};

  var PERSONAGENS = {
    tome: { nome: 'Tomé', cor: '#7fa6a0', selo: 'jogo', desc: 'Remeiro de 15 anos, em sua primeira viagem de volta de Cuiabá. Curioso e observador, é quem conduz o jogador pela história.' },
    tomevelho: { nome: 'Tomé', cor: '#7fa6a0', selo: 'jogo', desc: 'O mesmo Tomé, anos depois, contando o que viu.' },
    anselmo: { nome: 'Anselmo', cor: '#b9975b', selo: 'jogo', desc: 'Piloto experiente, de cerca de 60 anos. Fala pouco, tem humor seco e é cético com milagres, mas respeita a fé dos companheiros.' },
    cipriano: { nome: 'Cipriano', cor: '#8e9e6b', selo: 'jogo', desc: 'Remeiro de cerca de 35 anos, devoto. Conhece a fama do frade da Luz e reza pelos companheiros.' },
    manoel: { nome: 'Manoel Portes', cor: '#b4573c', selo: 'trad', desc: 'Mestre da monção, segundo os relatos. Enérgico e zeloso da ordem, também registrado como Manoel Portes Machado. Os dados vêm da tradição.' },
    apolinario: { nome: 'Apolinário', cor: '#7a7fa5', selo: 'trad', desc: 'Remeiro castigado por indisciplina e autor do ataque, segundo os relatos. Quase nada se sabe dele além disso.' },
    frei: { nome: 'Frei Galvão', cor: '#c9a24a', selo: 'hist', desc: 'Antônio de Sant’Anna Galvão (1739–1822), frade franciscano, fundador do Recolhimento da Luz, em São Paulo. Canonizado em 2007.' },
    fieis: { nome: 'Fiéis', cor: '#b9a98a', selo: null }
  };

  var FICHAS = {
    F01: { t: 'As monções', tipo: 'ctx', x: 'Monções eram expedições fluviais que levavam gente e mercadorias de Porto Feliz, no Tietê, até as minas de Cuiabá. Tornaram-se viagens regulares a partir de 1719 e duraram mais de um século.', fonte: 'Estudos sobre as monções (UnB; Unicamp).' },
    F02: { t: 'A volta de Cuiabá', tipo: 'ctx', x: 'A ida levava as canoas pelo Tietê e por outros rios até Cuiabá. A volta era a parte mais dura, porque era preciso vencer a correnteza remando e usando varas. O episódio de Potunduva, segundo os relatos, acontece nessa viagem de volta.', fonte: 'Gazeta de São Paulo; Revista de História e Patrimônio (PUC-SP).' },
    F03: { t: 'A aquarela de Hercule Florence, 1826', tipo: 'doc', x: 'Em 1826, Hercule Florence registrou a partida de uma expedição mercantil de Porto Feliz para Cuiabá. A aquarela é uma referência visual das monções e inspirou um baixo-relevo em bronze no Monumento às Monções.', fonte: 'Livro aberto da USP.' },
    F04: { t: 'Manoel Portes nos relatos', tipo: 'trad', x: 'Os relatos o descrevem como mestre de monção, dono de roças em Araritaguaba (hoje Porto Feliz), enérgico e responsável por manter a ordem entre os remeiros. O nome aparece como Manoel Portes ou Manoel Portes Machado. Esses dados vêm da tradição oral e devocional.', fonte: 'Gazeta de São Paulo; Revista de História e Patrimônio (PUC-SP).' },
    F05: { t: 'Quem remava nas monções', tipo: 'ctx', x: 'As tripulações reuniam trabalhadores livres, indígenas e pessoas escravizadas, sob o comando de um mestre ou de um piloto. No episódio de Potunduva, sabemos muito pouco sobre cada um deles.', fonte: 'Contextualização histórica do jogo.' },
    F06: { t: 'Potunduba ou Potunduva', tipo: 'doc', x: 'Os relatos antigos escrevem Potunduba. Hoje se escreve Potunduva. O lugar é distrito de Jaú desde a Lei Estadual nº 2.297, de 13 de novembro de 1928.', fonte: 'Assembleia Legislativa do Estado de São Paulo; IBGE.' },
    F07: { t: 'Frei Galvão: quem foi', tipo: 'doc', x: 'Antônio de Sant’Anna Galvão nasceu em Guaratinguetá em 1739, foi frade franciscano e fundou em São Paulo o Recolhimento da Luz, em 1774. Morreu em 1822. Foi canonizado em 11 de maio de 2007, o primeiro santo nascido no Brasil.', fonte: 'Santa Sé; Vatican News.' },
    F08: { t: '“Indisciplina”: o que os relatos dizem', tipo: 'trad', x: 'Os relatos dizem que Manoel Portes castigou Apolinário por indisciplina. Não dizem qual foi a falta, nem se o castigo era merecido. A cena em que Apolinário larga o remo é uma invenção do jogo, para dramatizar essa lacuna.', fonte: 'Gazeta de São Paulo; Revista de História e Patrimônio (PUC-SP).' },
    F09: { t: 'Castigos físicos no tempo das monções', tipo: 'ctx', x: 'Castigos físicos eram comuns naquela época, sobretudo contra pessoas escravizadas, e fazem parte do contexto das monções. O jogo os mostra como parte da história, sem justificá-los.', fonte: 'Contextualização histórica do jogo.' },
    F10: { t: 'Apolinário: o que sabemos e o que não sabemos', tipo: 'trad', x: 'Quase nada: o nome, o ofício de remeiro e o ataque a Manoel Portes. Uma fonte devocional o chama de “mestiço”. As outras não dizem nada sobre sua origem, sua condição ou seu destino depois da fuga. O Caderno deixa essa lacuna aberta.', fonte: 'Gazeta de São Paulo; ACI Prensa.' },
    F11: { t: 'Morrer sem confissão', tipo: 'ctx', x: 'Para os católicos da época, morrer sem confissão e sem os últimos sacramentos era motivo de grande angústia. Por isso o pedido de Manoel Portes é tão central na tradição.', fonte: 'Contextualização histórica do jogo.' },
    F12: { t: 'As versões do último pedido', tipo: 'trad', x: 'Em algumas versões, Manoel grita por Frei Galvão. Em outras, pede um confessor. A arma aparece como facão ou como punhal, e o ataque vem pelas costas. Todas concordam no essencial: ferido de morte, ele chamou pelo frade.', fonte: 'Gazeta de São Paulo; Revista de História e Patrimônio (PUC-SP); ACI Prensa.' },
    F13: { t: 'O Recolhimento da Luz', tipo: 'doc', x: 'Frei Galvão fundou, em 1774, em São Paulo, o Recolhimento de Nossa Senhora da Luz, hoje Mosteiro da Luz. É onde está sepultado.', fonte: 'Santa Sé; Vatican News.' },
    F14: { t: 'A primeira referência conhecida', tipo: 'doc', x: 'A referência mais antiga que encontramos é um jornal de Jaú, o Correio de Jahú, que citou o episódio em 1900, quase um século depois da data atribuída. Isso não prova nem desmente a tradição: mostra desde quando ela está registrada nas fontes que consultamos.', fonte: 'Revista de História e Patrimônio (PUC-SP).' },
    F15: { t: 'As versões do episódio', tipo: 'trad', x: 'Em uma versão, o frade aparece, absolve o moribundo e desaparece. Em outra, forma-se um vento forte e a comunicação se dá em espírito. Em outra, um monçoeiro vê um franciscano se aproximar. Em São Paulo, o frade teria interrompido a pregação para pedir uma Ave-Maria por um moribundo. A data, por volta de 1810, vem de um relato devocional.', fonte: 'Revista de História e Patrimônio (PUC-SP); Gazeta de São Paulo; ACI Prensa.' },
    F16: { t: 'Três jeitos de ler', tipo: 'jogo', x: 'A fé vê na cena a bilocação, um dom que a tradição atribui a Frei Galvão. A história pergunta o que as fontes permitem afirmar. A memória reconhece que a comunidade guardou essa narrativa e fez dela patrimônio. Os três modos são legítimos e se completam.', fonte: 'Criado para o jogo.' },
    F17: { t: 'A cruz e a capela', tipo: 'doc', x: 'Em Potunduva, uma cruz antiga com uma placa narra o episódio, e uma capela o memoriza e é lugar de devoção a Frei Galvão.', fonte: 'Revista de História e Patrimônio (PUC-SP).' },
    F18: { t: 'A canonização de 2007', tipo: 'doc', x: 'O papa Bento XVI canonizou Frei Galvão em 11 de maio de 2007, em São Paulo. A canonização reconhece a santidade do frade. O episódio de Potunduva pertence à tradição devocional.', fonte: 'Santa Sé; Vatican News.' },
    F19: { t: 'Potunduva hoje', tipo: 'doc', x: 'Potunduva é distrito de Jaú desde 1928, com cerca de 8,5 mil habitantes no Censo de 2022. Guarda a memória do frade na capela, na cruz e numa escola que leva o nome dele desde 1953.', fonte: 'IBGE; Assembleia Legislativa do Estado de São Paulo.' }
  };

  var ESCOLHAS = {
    e1: { p: 'O que perguntar ao velho piloto?', op: [{ t: 'Como é o caminho até Cuiabá?', vai: 'rota' }, { t: 'Como é o mestre da monção?', vai: 'mestre' }, { t: 'Falam de um frade em São Paulo. Quem é?', vai: 'frade' }] },
    e2: { p: 'Ao redor da fogueira, com quem Tomé senta?', op: [{ t: 'Com Anselmo, o piloto', vai: 'ans' }, { t: 'Com Cipriano, o devoto', vai: 'cip' }, { t: 'Com Apolinário, que quase não fala', vai: 'apo' }] },
    e3: { p: 'O que Tomé faz?', op: [{ t: 'Leva água e senta ao lado de Apolinário', vai: 'a' }, { t: 'Diz a Manoel que ele foi longe demais', vai: 'b' }, { t: 'Fica calado', vai: 'c' }] },
    e4a: { p: 'Tomé vê alguém se aproximar de Manoel. O que faz?', op: [{ t: 'Gritar um aviso', vai: 'a' }, { t: 'Ficar paralisado', vai: 'b' }] },
    e4b: { p: 'Manoel agoniza. O que Tomé faz?', op: [{ t: 'Segurar a mão dele e rezar junto', vai: 'a' }, { t: 'Correr à margem para procurar socorro', vai: 'b' }, { t: 'Ficar atento a cada palavra, para lembrar depois', vai: 'c' }] },
    e5: { p: 'Como você lê esta cena?', op: [{ t: 'Pela fé: a bilocação, dom que a tradição atribui a Frei Galvão', vai: 'fe' }, { t: 'Pela história: um relato da memória oral, que as fontes não permitem confirmar', vai: 'hist' }, { t: 'Pela memória: não preciso decidir, a comunidade guardou esta história', vai: 'mem' }] }
  };

  var CENAS = [
    /* ---------- Capítulo 1 ---------- */
    { id: 'C1.1', cap: 1, cartela: { num: 'I', titulo: 'O Rio dos Caminhos', linha: 'Rio Tietê, por volta de 1810' }, bg: 'bg01', mus: 'm01', amb: 'a01', trans: 'fade', em: {}, passos: [
      ['n', 'Contam em Potunduva que, há muito tempo, o rio era a estrada.'],
      ['n', 'Não havia asfalto, nem ponte, nem pressa. Havia o Tietê e quem sabia ler as suas águas.'],
      ['n', 'Esta história passa de geração em geração. Ao longo dela, vamos dizer de onde vem cada informação: se está documentada, se é contexto da época ou se é tradição.'],
      ['n', 'Quando for tradição, diremos “contam que”. Quando for invenção do jogo, também.']
    ] },
    { id: 'C1.2', cap: 1, bg: 'bg02', em: {}, passos: [
      ['n', 'Desde 1719, canoas partiam de Porto Feliz, rio abaixo, rumo ao ouro de Cuiabá. Eram as monções.'],
      ['ficha', 'F01'],
      ['n', 'A viagem de ida levava meses. A volta, contra a correnteza, era ainda mais dura.'],
      ['ficha', 'F02'],
      ['n', 'Nesta tarde, uma fila de canoas sobe o Tietê, de volta de Cuiabá. Em uma delas, um rapaz de quinze anos rema numa viagem tão longa pela primeira vez.'],
      ['n', 'O nome dele é Tomé. Ele não aparece nos relatos: foi criado para este jogo, para que você veja a história de dentro da canoa.'],
      ['ficha', 'F03']
    ] },
    { id: 'C1.3', cap: 1, bg: 'bg02', em: { tome: 'esq', anselmo: 'dir' }, passos: [
      ['tome', 'neutro', 'Minhas mãos não aguentam mais.'],
      ['anselmo', 'sorriso-de-lado', 'Aguentam, sim. Calo é diploma de remeiro, menino.'],
      ['tome', 'curioso', 'O senhor já fez esta viagem muitas vezes?'],
      ['anselmo', 'neutro', 'Perdi a conta. Mas nunca perdi o respeito pelo rio.'],
      ['anselmo', 'neutro', 'Rio não tem pressa. Quem tem pressa é o mestre.'],
      ['esc', 'e1'],
      ['#', 'rota'],
      ['anselmo', 'neutro', 'A gente desce o Tietê até o Paraná e segue por outros rios, de cachoeira em cachoeira, até o Cuiabá. Em cada salto, é preciso descarregar a canoa e levá-la nas costas.'],
      ['anselmo', 'preocupado', 'E tem febre, tem chuva, tem fome. Nem todo mundo volta.'],
      ['inc', 'oGrupo'], ['>', 'fim'],
      ['#', 'mestre'],
      ['anselmo', 'neutro', 'Manoel Portes? Mestre de verdade. Conhece o rio e conhece os homens. Mas não perdoa erro.'],
      ['anselmo', 'preocupado', 'Dizem que é por isso que nunca perdeu uma canoa. E que é por isso que muita gente o teme.'],
      ['ficha', 'F04'], ['inc', 'oManoel'], ['>', 'fim'],
      ['#', 'frade'],
      ['anselmo', 'cetico', 'Frei Galvão? Um franciscano de São Paulo. Dizem que faz milagres.'],
      ['anselmo', 'neutro', 'Eu não sei de milagres. Sei que ajuda os pobres, e isso já é muita coisa.'],
      ['ficha', 'F07'], ['inc', 'oGrupo'], ['>', 'fim'],
      ['#', 'fim'],
      ['anselmo', 'neutro', 'Os outros assuntos ficam para depois. A noite é comprida.']
    ] },
    { id: 'C1.4', cap: 1, bg: 'bg02', em: { tome: 'esq', manoel: 'dir' }, passos: [
      ['n', 'Na canoa da frente, de pé, vai o mestre da monção.'],
      ['manoel', 'autoritario', 'Mais força nos remos! Antes do escuro, quero ver a barranca de Potunduba.'],
      ['tome', 'assustado', 'Ele nunca descansa?'],
      ['manoel', 'autoritario', 'Descanso é para quem já chegou, rapaz.'],
      ['ficha', 'F04'],
      ['n', 'Contam que Manoel Portes era enérgico e zelava pela ordem da tripulação. É o que os relatos dizem dele.']
    ] },
    { id: 'C1.5', cap: 1, bg: 'bg02', mus: 'm02', em: { apolinario: 'esq', cipriano: 'cen', manoel: 'dir' }, trans: 'corte', passos: [
      ['som', 's01'],
      ['n', 'Ao entardecer, algo sai errado.'],
      ['n', 'Apolinário larga o remo por um instante. A canoa vira de lado. Tomé não entende por quê.'],
      ['manoel', 'irritado', 'Apolinário! Ao remo! Quer nos pôr na pedra?'],
      ['apolinario', 'furtivo', 'Eu… já volto, mestre.'],
      ['manoel', 'irritado', 'Aqui não se volta. Aqui se obedece.'],
      ['cipriano', 'preocupado', 'Ele está com febre, mestre. Eu vi.'],
      ['manoel', 'autoritario', 'Febre se cura em casa. No rio, é ordem.'],
      ['n', 'Os relatos dizem apenas que houve “indisciplina”. Qual foi a falta, ninguém conta. Cipriano diz que foi febre. Anselmo dirá que foi desobediência. O jogo não decide.']
    ] },
    { id: 'C1.6', cap: 1, bg: 'bg03', mus: 'm01', em: { tome: 'esq', anselmo: 'dir' }, passos: [
      ['anselmo', 'neutro', 'Hoje dormimos em Potunduba. Se o rio deixar.'],
      ['tome', 'neutro', 'E o mestre?'],
      ['anselmo', 'preocupado', 'O mestre só pensa na carga. Mas esse silêncio de agora, eu não gosto.'],
      ['n', 'O sol some atrás da mata. As canoas procuram a margem.']
    ] },

    /* ---------- Capítulo 2 ---------- */
    { id: 'C2.1', cap: 2, cartela: { num: 'II', titulo: 'Potunduva', linha: 'Margem do Tietê, ao anoitecer' }, bg: 'bg03', amb: 'a01', trans: 'fade', em: { tome: 'cen' }, passos: [
      ['n', 'Os relatos antigos escrevem Potunduba. Hoje se escreve Potunduva.'],
      ['ficha', 'F06'],
      ['n', 'A monção abica à margem quando o céu já escureceu. Quem vem de longe conhece esse alívio: pisar em terra firme.'],
      ['som', 's02'],
      ['tome', 'neutro', 'Terra firme. Nunca pensei que fosse sentir tanta falta.']
    ] },
    { id: 'C2.2', cap: 2, bg: 'bg04', mus: 'm03', amb: 'a02', em: { tome: 'esq', anselmo: 'cen', cipriano: 'dir' }, passos: [
      ['n', 'Descarregam as canoas. Amarram os cabos. Alguém acende a fogueira.'],
      ['som', 's03'],
      ['cipriano', 'neutro', 'Hoje a sopa sai boa. O dia foi pesado.'],
      ['anselmo', 'neutro', 'Seca a carga primeiro. Se molhar o sal, o mestre nos come vivos.'],
      ['tome', 'curioso', 'O que eu faço?'],
      ['anselmo', 'sorriso-de-lado', 'Tira essa cara de assombrado e pega lenha.'],
      ['ficha', 'F05'],
      ['n', 'Numa monção, cada um tinha o seu ofício: quem remava, quem guiava, quem cozinhava, quem comandava.']
    ] },
    { id: 'C2.3', cap: 2, bg: 'bg04', em: { tome: 'esq', anselmo: 'dir' }, passos: [
      ['n', 'Depois da sopa, a conversa corre solta junto ao fogo.'],
      ['esc', 'e2'],
      ['#', 'ans'],
      ['palco', { tome: 'esq', anselmo: 'dir' }],
      ['anselmo', 'neutro', 'Daqui a Porto Feliz são dias contra a correnteza. É quando o cansaço começa a brigar com a cabeça dos homens.'],
      ['tome', 'preocupado', 'E o mestre?'],
      ['anselmo', 'preocupado', 'O mestre cobra de todos o que cobra de si. O problema é quando o cansaço é maior que a regra.'],
      ['inc', 'oGrupo'], ['>', 'fim'],
      ['#', 'cip'],
      ['palco', { tome: 'esq', cipriano: 'dir' }],
      ['cipriano', 'em-oracao', 'Eu rezo todo dia ao frade de São Paulo. Frei Galvão. Minha mãe jurava que ele sabia de tudo, mesmo de longe.'],
      ['tome', 'curioso', 'Sabia de tudo? Como?'],
      ['cipriano', 'neutro', 'Dizem que aparecia onde o chamavam. Eu não sei. Mas me dá paz pensar nisso.'],
      ['ficha', 'F07'], ['inc', 'oGrupo'], ['>', 'fim'],
      ['#', 'apo'],
      ['palco', { tome: 'esq', apolinario: 'dir' }],
      ['apolinario', 'cabisbaixo', '…'],
      ['tome', 'neutro', 'Está melhor da febre?'],
      ['apolinario', 'furtivo', 'Febre passa. O que o mestre diz, não.'],
      ['apolinario', 'revoltado', 'Em casa, ele é um homem como outro qualquer. Aqui, ele é o rio.'],
      ['inc', 'oApolinario'], ['>', 'fim'],
      ['#', 'fim'],
      ['n', 'O fogo estala. Cada um guarda o que ouviu.']
    ] },
    { id: 'C2.4', cap: 2, bg: 'bg04', em: { tome: 'esq', manoel: 'cen' }, passos: [
      ['manoel', 'autoritario', 'Dois ficam de vigia. Os outros dormem. Amanhã, antes do sol, estamos na água.'],
      ['manoel', 'autoritario', 'E ouçam bem: quem sair da linha sabe o que o espera.'],
      ['ficha', 'F07'],
      ['n', 'Tomé olha o rio escuro. Alguns dormem, outros rezam, outros fingem dormir.'],
      ['n', 'Era uma noite como as outras. Contam que não foi.']
    ] },

    /* ---------- Capítulo 3 ---------- */
    { id: 'C3.1', cap: 3, cartela: { num: 'III', titulo: 'O Conflito', linha: 'Acampamento em Potunduva, à noite' }, bg: 'bg04', mus: 'm02', trans: 'fade', em: { tome: 'esq', manoel: 'dir' }, passos: [
      ['manoel', 'autoritario', 'Ninguém dorme ainda. Quero todos à fogueira.'],
      ['n', 'Os remeiros se aproximam, cansados.'],
      ['manoel', 'autoritario', 'Canoa sem ordem vira lenha no primeiro salto do rio. Eu já enterrei gente por causa de desordem.'],
      ['manoel', 'irritado', 'Hoje, um de vocês largou o remo. Quem foi?']
    ] },
    { id: 'C3.2', cap: 3, bg: 'bg04', trans: 'corte', em: { tome: 'esq', manoel: 'cen', apolinario: 'dir' }, passos: [
      ['apolinario', 'cabisbaixo', 'Fui eu, mestre.'],
      ['manoel', 'irritado', 'E por quê?'],
      ['apolinario', 'furtivo', 'Minha cabeça girava. Eu… precisei parar.'],
      ['manoel', 'irritado', 'Cabeça girando. O rio não pergunta pela cabeça de ninguém. Se cada um parar quando quiser, ninguém passa de Potunduba.'],
      ['tome', 'assustado', '(Ele vai castigá-lo?)'],
      ['manoel', 'autoritario', 'Na frente de todos, para que todos aprendam.']
    ] },
    { id: 'C3.3', cap: 3, bg: 'preto', amb: 'a01', trans: 'corte', em: {}, passos: [
      ['som', 's03'],
      ['n', 'Os relatos dizem apenas que o mestre o castigou com o chicote.'],
      ['n', 'A cena não mostra o castigo. Ouvimos o rio, o fogo e o silêncio dos homens.'],
      ['n', 'Castigos como esse eram comuns naquele tempo e fazem parte do contexto. Isso não os torna justos.'],
      ['ficha', 'F08'], ['ficha', 'F09']
    ] },
    { id: 'C3.4', cap: 3, bg: 'bg05', mus: 'm04', em: { apolinario: 'dir', tome: 'esq' }, passos: [
      ['n', 'Depois, Apolinário está sozinho à beira da água, de costas, imóvel.'],
      ['esc', 'e3'],
      ['#', 'a'],
      ['tome', 'neutro', 'Trouxe água.'],
      ['apolinario', 'cabisbaixo', 'Obrigado, menino.'],
      ['apolinario', 'revoltado', 'Eu só queria que ele me olhasse como gente.'],
      ['inc', 'oApolinario'], ['>', 'fim'],
      ['#', 'b'],
      ['palco', { tome: 'esq', manoel: 'dir' }],
      ['tome', 'determinado', 'Mestre, o senhor foi longe demais.'],
      ['manoel', 'irritado', 'Aqui quem responde pelo rio sou eu. Volte para a fogueira.'],
      ['inc', 'oManoel'], ['>', 'fim'],
      ['#', 'c'],
      ['palco', { tome: 'esq', anselmo: 'dir' }],
      ['anselmo', 'neutro', 'Calar também é escolha, menino.'],
      ['anselmo', 'preocupado', 'Mas custa.'],
      ['inc', 'oGrupo'], ['>', 'fim'],
      ['#', 'fim'],
      ['ficha', 'F10']
    ] },
    { id: 'C3.5', cap: 3, bg: 'bg14', mus: null, amb: null, em: {}, passos: [
      ['pausa', { t: 'Pausa para pensar', x: 'Os relatos dizem por que Apolinário fez o que fez? Algum relato diz que alguém tentou impedir? O que você teria feito no lugar de Tomé?' }]
    ] },

    /* ---------- Capítulo 4 ---------- */
    { id: 'C4.1', cap: 4, cartela: { num: 'IV', titulo: 'O Último Pedido', linha: 'Potunduva, noite alta' }, bg: 'bg04', mus: 'm05', amb: 'a02', trans: 'fade', em: { tome: 'esq', manoel: 'cen', anselmo: 'dir' }, passos: [
      ['n', 'A fogueira baixa. A maior parte dos homens dorme.'],
      ['manoel', 'autoritario', 'A carga está conferida. Amanhã pegamos o rio cedo.'],
      ['anselmo', 'neutro', 'Tudo certo, mestre. O senhor devia descansar também.'],
      ['manoel', 'autoritario', 'Descansar… Quando eu chegar a Araritaguaba, descanso.'],
      ['n', 'Manoel conversa distraído, de costas para o escuro. Tomé, a poucos passos, vê uma sombra se mover.']
    ] },
    { id: 'C4.2', cap: 4, bg: 'bg04', em: { tome: 'cen' }, passos: [
      ['esc', 'e4a'],
      ['#', 'a'],
      ['tome', 'assustado', 'Mestre, atrás do senhor!'],
      ['n', 'O aviso chega tarde.'], ['>', 'fim'],
      ['#', 'b'],
      ['n', 'Tomé quer gritar. A voz não sai.'], ['>', 'fim'],
      ['#', 'fim'],
      ['mus', null], ['efeito', 'flash'], ['som', 's04'],
      ['n', 'Os relatos dizem que foi pelas costas.'],
      ['n', 'O jogo não mostra o golpe. Ouvimos um grito, passos, o fogo e, depois, um silêncio que ninguém esquece.']
    ] },
    { id: 'C4.3', cap: 4, bg: 'bg07', amb: 'a02', trans: 'corte', em: {}, passos: [
      ['som', 's05'],
      ['n', 'Alguém corre para a mata. Ninguém o segue.'],
      ['n', 'Os relatos não dizem o que foi feito de Apolinário.'],
      ['ficha', 'F10']
    ] },
    { id: 'C4.4', cap: 4, bg: 'bg06', mus: 'm06', amb: null, em: { anselmo: 'esq', manoel: 'cen', cipriano: 'dir' }, passos: [
      ['n', 'Levam Manoel para a barraca. A lamparina treme na mão de Cipriano.'],
      ['anselmo', 'preocupado', 'Aperta aqui. Mais forte.'],
      ['manoel', 'ferido', 'Anselmo… não adianta.'],
      ['anselmo', 'preocupado', 'Não fale, mestre.'],
      ['manoel', 'ferido', 'Padre… tem padre por perto?'],
      ['anselmo', 'preocupado', 'Não tem padre em dia de rio, mestre.']
    ] },
    { id: 'C4.5', cap: 4, bg: 'bg06', em: { cipriano: 'esq', manoel: 'cen', tome: 'dir' }, passos: [
      ['manoel', 'suplicante', 'Morro sem confissão… meu Deus, morro sem confissão.'],
      ['ficha', 'F11'],
      ['manoel', 'suplicante', 'Frei Galvão… vinde me assistir.'],
      ['cipriano', 'preocupado', 'Ele está longe, mestre. Em São Paulo.'],
      ['manoel', 'suplicante', 'Dizem que não há longe para ele.'],
      ['ficha', 'F12'],
      ['esc', 'e4b'],
      ['#', 'a'],
      ['tome', 'triste', 'Estou aqui, mestre.'],
      ['cipriano', 'em-oracao', 'Ave Maria, cheia de graça…'],
      ['inc', 'oManoel'], ['>', 'fim'],
      ['#', 'b'],
      ['tome', 'assustado', 'Eu vou chamar alguém!'],
      ['anselmo', 'preocupado', 'Não tem ninguém, menino. Fica.'],
      ['inc', 'oGrupo'], ['>', 'fim'],
      ['#', 'c'],
      ['tome', 'determinado', '(Preciso lembrar de tudo.)'],
      ['inc', 'oGrupo'], ['>', 'fim'],
      ['#', 'fim'],
      ['ficha', 'F13']
    ] },
    { id: 'C4.6', cap: 4, bg: 'bg09', mus: 'm07', amb: 'a03', em: {}, passos: [
      ['efeito', 'vento'],
      ['n', 'Lá fora, o vento começa a subir.'],
      ['n', 'Naquele instante, contam, a noite mudou.']
    ] },

    /* ---------- Capítulo 5 ---------- */
    { id: 'C5.1', cap: 5, cartela: { num: 'V', titulo: 'A Presença', linha: 'São Paulo e Potunduva, no mesmo instante' }, bg: 'bg08', mus: 'm07', amb: 'a04', trans: 'fade', em: { frei: 'cen' }, passos: [
      ['n', 'No mesmo instante, em São Paulo, uma igreja está cheia.'],
      ['n', 'Contam que Frei Galvão pregava a uma multidão.'],
      ['frei', 'pregando', '…e a misericórdia do Senhor alcança o último de nós, onde quer que esteja.'],
      ['n', 'Contam que ele parou no meio da frase. Fechou os olhos.'],
      ['frei', 'compassivo', 'Irmãos, rezemos uma Ave-Maria por um cristão que agoniza, longe daqui.'],
      ['fieis', null, 'Ave Maria, cheia de graça, o Senhor é convosco…'],
      ['n', 'Terminada a oração, contam, ele retomou a pregação.']
    ] },
    { id: 'C5.2', cap: 5, bg: 'bg06', mus: 'm07', amb: 'a03', trans: 'corte', em: {}, passos: [
      ['n', 'Na barraca, o vento arranca a lona. A lamparina quase se apaga.'],
      ['cg', 'cg01'],
      ['n', 'Na entrada, contam, está uma figura de hábito marrom.'],
      ['manoel', 'em-paz', 'Frei Galvão…'],
      ['n', 'A figura se inclina. Diz algumas palavras que só Manoel escuta. Ao fundo, baixinho, a fórmula antiga da absolvição.'],
      ['frei', 'luminoso', 'Ego te absolvo a peccatis tuis, in nomine Patris, et Filii, et Spiritus Sancti.'],
      ['n', 'E então, num instante, a figura desaparece.'],
      ['cg', null]
    ] },
    { id: 'C5.3', cap: 5, bg: 'bg06', mus: null, em: { cipriano: 'esq', anselmo: 'cen', tome: 'dir' }, passos: [
      ['cipriano', 'em-oracao', 'Obrigado, meu Deus. Obrigado, Frei Galvão.'],
      ['anselmo', 'neutro', '…'],
      ['tome', 'assustado', 'Vocês viram?'],
      ['anselmo', 'cetico', 'Eu vi o que eu vi. O resto, eu rezo para entender.'],
      ['n', 'Manoel Portes morre em paz.']
    ] },
    { id: 'C5.4', cap: 5, bg: 'bg14', amb: null, em: {}, passos: [
      ['n', 'Assim contam. Mas há outras versões.'],
      ['painel', 'versoes'],
      ['ficha', 'F15'], ['ficha', 'F14']
    ] },
    { id: 'C5.5', cap: 5, bg: 'bg14', em: {}, passos: [
      ['esc', 'e5'],
      ['#', 'fe'],
      ['var', 'leitura', 'fe'],
      ['n', 'Pela fé: a bilocação, dom que a tradição atribui a Frei Galvão. Quem lê assim vê na cena o cuidado de um santo com quem pede socorro.'],
      ['>', 'fim'],
      ['#', 'hist'],
      ['var', 'leitura', 'hist'],
      ['n', 'Pela história: um relato transmitido pela memória oral. As fontes que consultamos não permitem confirmá-lo com documentos da época, e é justamente isso que a história pergunta.'],
      ['>', 'fim'],
      ['#', 'mem'],
      ['var', 'leitura', 'mem'],
      ['n', 'Pela memória: não é preciso decidir. A comunidade guardou esta narrativa por mais de dois séculos e fez dela patrimônio.'],
      ['>', 'fim'],
      ['#', 'fim'],
      ['n', 'Os três modos são legítimos e se completam.'],
      ['ficha', 'F16']
    ] },
    { id: 'C5.6', cap: 5, bg: 'bg10', mus: 'm08', amb: 'a05', em: { tome: 'esq', cipriano: 'cen', anselmo: 'dir' }, passos: [
      ['n', 'Na manhã seguinte, enterram Manoel Portes à margem do rio.'],
      ['cipriano', 'em-oracao', 'Que Deus o tenha.'],
      ['n', 'Contam que um dos monçoeiros pôs na sepultura um retrato de Frei Galvão e plantou uma cruz de madeira.'],
      ['anselmo', 'neutro', 'Menino, o rio nos espera.'],
      ['tome', 'triste', 'Eu queria entender.'],
      ['anselmo', 'neutro', 'Entender é trabalho para a vida toda. Hoje, a gente rema.']
    ] },
    { id: 'C5.7', cap: 5, bg: 'bg14', mus: null, amb: null, em: {}, passos: [
      ['pausa', { t: 'Pausa para pensar', x: 'Uma tradição precisa de prova para ser importante?' }]
    ] },

    /* ---------- Capítulo 6 ---------- */
    { id: 'C6.1', cap: 6, cartela: { num: 'VI', titulo: 'O Legado', linha: 'Potunduva, hoje' }, bg: 'bg11', mus: 'm01', amb: 'a05', trans: 'fade', em: {}, passos: [
      ['n', 'Hoje, em Potunduva, a manhã começa no rio.'],
      ['n', 'Há uma cruz antiga com uma placa que narra o episódio e uma capela que o lembra. Muita gente vai até lá para rezar.'],
      ['ficha', 'F17'],
      ['n', 'Esta é a memória de um lugar, passada de boca em boca.']
    ] },
    { id: 'C6.2', cap: 6, bg: 'bg12', amb: 'a01', em: {}, passos: [
      ['n', '1900. Um jornal de Jaú, o Correio de Jahú, cita o episódio.'],
      ['n', '1928. Potunduva torna-se distrito de Jaú.'],
      ['n', '1953. O grupo escolar do distrito recebe o nome de Frei Galvão.'],
      ['n', '2007. Frei Galvão é canonizado, o primeiro santo nascido no Brasil.'],
      ['ficha', 'F18'], ['ficha', 'F19']
    ] },
    { id: 'C6.3', cap: 6, bg: 'bg12', mus: 'm09', em: { tomevelho: 'cen' }, passos: [
      ['n', 'Dizem que Tomé voltou muitas vezes àquela margem. Isso, claro, é invenção do jogo.'],
      ['calc', 'olhar'],
      ['?', 'leitura', 'fe', [['tomevelho', 'sereno', 'Eu não sei explicar o que vi. Sei que ele morreu em paz.']]],
      ['?', 'leitura', 'hist', [['tomevelho', 'sereno', 'Eu só sei o que contei. O resto, quem estuda que descubra.']]],
      ['?', 'leitura', 'mem', [['tomevelho', 'emocionado', 'Conto porque alguém precisa contar. História que ninguém conta morre duas vezes.']]],
      ['?', 'olharDom', 'manoel', [['tomevelho', 'sereno', 'Pensei muito no mestre. Homem duro e, no fim, com medo, como todos nós.']]],
      ['?', 'olharDom', 'apolinario', [['tomevelho', 'sereno', 'Pensei muito em Apolinário. Ninguém sabe dele. Eu sempre me perguntei o que foi dele.']]],
      ['?', 'olharDom', 'grupo', [['tomevelho', 'sereno', 'Aprendi com os que remavam comigo. A história é feita de gente que ninguém registra.']]]
    ] },
    { id: 'C6.4', cap: 6, bg: 'bg14', mus: null, amb: null, em: {}, passos: [['balanca']] },
    { id: 'C6.5', cap: 6, bg: 'bg11', mus: 'm09', amb: 'a05', em: {}, passos: [['fim']] }
  ];

  var BALANCA = [
    { t: 'Frei Galvão nasceu em Guaratinguetá em 1739.', r: 'doc', e: 'Documentada: a data e o lugar constam nas fontes sobre a vida do frade.' },
    { t: 'As monções ligavam Porto Feliz às minas de Cuiabá.', r: 'ctx', e: 'Contexto histórico: é o pano de fundo da época, bem estudado pela historiografia.' },
    { t: 'Frei Galvão apareceu em Potunduva enquanto estava em São Paulo.', r: 'trad', e: 'Tradição: é o que a tradição religiosa conta, sem documento da época que a comprove.' },
    { t: 'O distrito de Potunduva foi criado em 1928.', r: 'doc', e: 'Documentada: a Lei Estadual nº 2.297, de 13 de novembro de 1928.' },
    { t: 'Tomé segurou a mão de Manoel Portes.', r: 'jogo', e: 'Criada para o jogo: Tomé é um personagem fictício.' },
    { t: 'Tudo aconteceu por volta de 1810.', r: 'trad', e: 'Tradição: a data vem de um relato devocional, sem documento da época nas fontes que consultamos.' }
  ];
  var TIPOS = { doc: 'Documentada', ctx: 'Contexto histórico', trad: 'Tradição', jogo: 'Criado para o jogo' };

  var LINHA = [
    { a: '1719', t: 'As monções passam a ser viagens regulares', tipo: 'ctx', req: 'F01' },
    { a: '1739', t: 'Nasce Frei Galvão, em Guaratinguetá', tipo: 'doc', req: 'F07' },
    { a: '1774', t: 'Fundação do Recolhimento da Luz', tipo: 'doc', req: 'F13' },
    { a: 'c. 1810', t: 'Data atribuída ao episódio de Potunduva, por relato devocional', tipo: 'trad', req: 'F15' },
    { a: '1822', t: 'Morre Frei Galvão', tipo: 'doc', req: 'F07' },
    { a: '1826', t: 'Aquarela de Hercule Florence', tipo: 'doc', req: 'F03' },
    { a: '1900', t: 'O Correio de Jahú cita o episódio', tipo: 'doc', req: 'F14' },
    { a: '1928', t: 'Potunduva torna-se distrito de Jaú', tipo: 'doc', req: 'F06' },
    { a: '1953', t: 'Grupo escolar Frei Galvão, em Potunduva', tipo: 'doc', req: 'F19' },
    { a: '2007', t: 'Canonização de Frei Galvão', tipo: 'doc', req: 'F18' }
  ];

  var VERSOES = [
    { t: 'O frade aparece', x: 'Frei Galvão surge à entrada da barraca, absolve o moribundo e desaparece.' },
    { t: 'O vento e o espírito', x: 'Forma-se um vento forte e a comunicação entre o frade e o moribundo se dá em espírito.' },
    { t: 'O franciscano visto de longe', x: 'Um dos monçoeiros vê um franciscano se aproximar.' },
    { t: 'Em São Paulo', x: 'O frade interrompe a pregação e pede uma Ave-Maria por um moribundo.' },
    { t: 'A data e a arma', x: 'Por volta de 1810, segundo um relato devocional. A arma é um facão ou um punhal, e o golpe vem pelas costas.' }
  ];

  VN.roteiro = { personagens: PERSONAGENS, fichas: FICHAS, escolhas: ESCOLHAS, cenas: CENAS, balanca: BALANCA, tipos: TIPOS, linha: LINHA, versoes: VERSOES };
})();
