# DESIGN.md — Histór.IA, rebranding "Galeria aberta" (17/12/2026)

## Correção de rota
A direção anterior, "Arquivo da estação" (família Gabinete de estudo do
portfólio pessoal do Hohnny), foi rejeitada por ele: bonita, mas a Histór.IA
não deve representá-lo. Esta plataforma é um **museu** (protótipo para o
museu de Jaú) e deve parecer instituição cultural contemporânea.
**Saiu tudo da identidade pessoal:** rosa-cruz, compasso/rosa dos ventos,
fases da lua, § e algarismos romanos, carimbos, pergaminho pautado,
*Per crucem ad rosam*, MMXXVI e o favicon do portfólio.
A versão anterior ficou guardada em `versao-arquivo-da-estacao/`
(HTML + `css/gabinete.css` + DESIGN.md da época) para comparação.

Pedido dele, nas palavras dele: "um site moderno para um museu, algo que
comunique antiguidade, mas moderno".

## Referências museais (pesquisa 17/12/2026)
- **Rijksmuseum** — "imagem primeiro": imagens enormes, nome em escala
  dramática sobre imagem do acervo, navegação compacta (visita, coleção,
  histórias) e histórias curtas como camada de leitura.
  https://www.q42.nl/en/work/rijks-website1
- **British Museum / MoMA** — navegação institucional clara separando
  públicos (visita, exposições, coleção, aprendizado), respiro generoso,
  informação prática fácil de achar.
  https://websiteunpacked.com/museum-website-design
- **MASP** — missão de diálogo entre passado e presente; acervo acessível
  online como coleção consultável, não como enfeite.
  https://masp.org.br/en/collections
- Princípios gerais de museu contemporâneo: espaço negativo para desacelerar
  o visitante, capítulos temáticos em vez de listas gigantes, legenda com
  atribuição junto da peça.
  https://www.socialdesignhouse.com/post/museum-website-design-inspiration

## Direção: "Galeria aberta"
Antiguidade no conteúdo, modernidade na linguagem. O antigo aparece no
acervo, nas fotos, nas datas e nas legendas honestas; a linguagem é a de
uma galeria contemporânea: parede clara, tipografia grande e confiante,
muito respiro, grade editorial, peça como protagonista.

### Princípios
1. **A peça manda.** Cada abertura tem nome em escala + imagem grande com
   legenda de museu (o que é, data, crédito/origem). Foto sem sépia forçada.
2. **Parede de galeria, não papel antigo.** Fundo off-white quente, seções
   alternando parede clara / parede de pedra / sala escura (Potunduva,
   Frei Galvão, vitrine 3D). Sem textura de pergaminho nem pauta.
3. **Vermelho do Jahú como estrutura.** Um único acento institucional
   (#c8102e): marca, seção ativa, kickers numerados (01, 02…), datas,
   botões principais e o quadradinho da legenda — como viga vermelha,
   não como lacre.
4. **Tipografia contemporânea com um eco antigo.** Archivo em pesos altos
   para títulos e números; Newsreader itálica só no lema de cada página —
   o único gesto "de época", pontual.
5. **Salas da experiência.** Museus = acervo com vitrine 3D escura de
   cantos arredondados; Jogos = sala de experiência (painel escuro, visual
   novel em moldura limpa); Vozes = visita guiada (retrato + conversa em
   cartão branco, selo "Recriação com IA" visível).
6. **Acessibilidade de visitante comum.** Contraste AA, foco visível em
   vermelho, alvos grandes, `prefers-reduced-motion` respeitado, leitura
   fácil no celular, navegação com os 4 destinos sempre visíveis.

### Tokens
- `--galeria #faf8f3` · `--parede #f0ece1` · `--tinta #161513`
- `--sala-escura #1b1a17` · `--cinza #55524b` · `--linha #d9d3c5`
- `--vermelho-jahu #c8102e`
- Archivo (títulos, leitura, números) · Newsreader itálica (lema)
- Cantos: retos nas fichas, 24px nas salas de experiência (3D, jogos, chat)

### Marca e ícones do lugar
Marca nova institucional: quadrado preto com H branco e ponto vermelho
(`assets/simbolos/marca.svg`, também favicon). Ícones do lugar redesenhados
em traço contemporâneo limpo (hidroavião, estação, peixe jaú, vozes),
sem gravura antiga: `assets/simbolos/ico-moderno-*.svg`.

## Implementação
Camada `css/museu-moderno.css` carregada por último nas 4 páginas
(Início, Jogos, Museus, Vozes de Jahu), sobrescrevendo as camadas
anteriores. HTML só perdeu os elementos da identidade pessoal e ganhou
a figura de abertura com legenda em cada página; kickers viraram
"01 — …". Textos, estrutura, JS, jogos, modelos 3D e o chat Vozes em
modo local intactos. Legendas honestas mantidas (João: foto histórica/
Wikimedia Commons; Frei Galvão: retrato gerado com IA).

## Estado
Aprovado pelo Hohnny e publicado em 17/12/2026 no repo
ProfHohnny/histor.ia (GitHub Pages). Prints de aprovação em
`~/workspace/your_files/historia-ia-museu-*.png`. As duas imagens
novas vão embutidas em SVG (`assets/fotos/*.svg`) porque o caminho
de publicação aceita só arquivos de texto.

## Ajuste de imagens (pedido do Hohnny)
- Foto do hidroavião retirada das aberturas (home e Museus); no lugar, parede tipográfica de marcos/peças. O modelo 3D do Jahú continua na vitrine.
- Frei Galvão: pintura de artista desconhecido, c. 1850, domínio público via Wikimedia Commons (File:Freigalvao.jpg), em `assets/fotos/frei-galvao-pintura-1850.svg`.
- João Ribeiro de Barros: escultura em bronze do monumento de 1953 (projeto do escultor Arlindo Casellani de Carli), Praça Siqueira Campos, Jaú; foto de José Reynaldo da Fonseca, CC BY 2.5, via Wikimedia Commons (File:Jaú 070209 REFON 23.JPG), recorte em `assets/fotos/joao-ribeiro-estatua-1953.svg`.
