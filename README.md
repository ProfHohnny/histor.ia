# Histór.IA — A história de Jaú

Projeto de história pública e educação patrimonial dedicado à cidade de **Jaú (SP)**. O site combina conteúdo histórico, experiências interativas e recursos multimídia para aproximar o visitante da história local.

## Experiências

- **História da cidade** (index.html): origem do nome, fundação, desenvolvimento urbano, personalidades e linha do tempo.
- **Jogos** (jogos.html): experiência de pilotagem do hidroavião Jahú na travessia do Atlântico Sul e uma visual novel sobre a tradição do Milagre de Potunduva.
- **Museus** (museus.html): acervo virtual com modelo 3D em destaque, retrato e ficha curta do hidroavião Jahú e de Frei Galvão.
- **Vozes de Jahu** (vozes.html): recriações conversacionais com IA de João Ribeiro de Barros e Frei Galvão, com interação por texto e voz.

As recriações com inteligência artificial são experiências interpretativas, não registros de falas reais. O conteúdo deve distinguir documentação histórica, contexto e tradição.

## Tecnologias

- HTML5, CSS3 e JavaScript.
- Bootstrap 5 e Google Fonts.
- Canvas 2D para experiências de jogo em pixel art.
- Retratos em `assets/fotos/` (foto histórica de João Ribeiro de Barros via Wikimedia Commons; retrato de Frei Galvão gerado com IA a partir de referências históricas, embutido em SVG).
- APIs de voz do navegador.

O site é predominantemente estático e não exige etapa de build.

## Executar localmente

Na raiz do projeto, inicie um servidor HTTP:

~~~bash
python -m http.server 8080
~~~

Abra http://localhost:8080. Use um servidor local em vez de abrir os arquivos diretamente, pois recursos do navegador podem exigir HTTP/HTTPS.

## Vozes de Jahu — modo local

A página funciona grátis no GitHub Pages em modo local: as respostas vêm do corpus de biografias e rodam no navegador do visitante, sem servidor nem conta.

## Estrutura principal

~~~text
.
├── index.html
├── jogos.html
├── museus.html
├── vozes.html
├── assets/
│   ├── fotos/         # retratos das personalidades
│   ├── modelos/       # modelos 3D das peças do museu
│   ├── pixel/         # arte e recursos dos jogos
│   └── vn/            # cenários e personagens da visual novel
├── css/
└── js/
    ├── vozes/
    └── vn/
~~~

## Diretrizes editoriais

- Diferencie fatos documentados, contexto histórico, tradição religiosa e interpretação.
- Não apresente respostas geradas por IA como citações ou depoimentos autênticos.
- Confira datas, nomes e referências antes de atualizar o conteúdo público.

---

<p align="center"><img src="https://media1.tenor.com/m/nuzSF2TFK2MAAAAd/cowboy-bebop-spike-death.gif" width="620" alt="Spike Spiegel com a arma apontada, em GIF de Cowboy Bebop"></p>
<p align="center"><sub>See you, space cowboy. · <em>Cowboy Bebop</em></sub></p>
