# Histór.IA — A história de Jaú

Projeto de história pública e educação patrimonial dedicado à cidade de **Jaú (SP)**. O site combina conteúdo histórico, experiências interativas e recursos multimídia para aproximar o visitante da história local.

## Experiências

- **História da cidade** (index.html): origem do nome, fundação, desenvolvimento urbano, personalidades e linha do tempo.
- **Jogos** (jogos.html): experiência de pilotagem do hidroavião Jahú na travessia do Atlântico Sul e uma visual novel sobre a tradição do Milagre de Potunduva.
- **Museus** (museus.html): acervo virtual com modelos 3D, incluindo o hidroavião Jahú e uma representação de Frei Galvão.
- **Vozes de Jahu** (vozes.html): recriações conversacionais com IA de João Ribeiro de Barros e Frei Galvão, com interação por texto e voz.

As recriações com inteligência artificial são experiências interpretativas, não registros de falas reais. O conteúdo deve distinguir documentação histórica, contexto e tradição.

## Tecnologias

- HTML5, CSS3 e JavaScript.
- Bootstrap 5 e Google Fonts.
- Canvas 2D para experiências de jogo em pixel art.
- Model Viewer e arquivos GLB para visualização de modelos 3D.
- Three.js para elementos 3D e animação.
- APIs de voz do navegador e integração opcional com Cloudflare Workers AI.

O site é predominantemente estático e não exige etapa de build.

## Executar localmente

Na raiz do projeto, inicie um servidor HTTP:

~~~bash
python -m http.server 8080
~~~

Abra http://localhost:8080. Use um servidor local em vez de abrir os arquivos diretamente, pois módulos JavaScript, modelos 3D e recursos do navegador podem exigir HTTP/HTTPS.

## Vozes de Jahu — Worker opcional

A página pode funcionar com respostas locais baseadas no corpus disponível e pode ser conectada a um Cloudflare Worker para respostas online. O código do Worker está em worker/cloudflare-worker.js.

Configure o binding **Workers AI** com o nome AI e as variáveis descritas no cabeçalho do arquivo. Restrinja ORIGENS_PERMITIDAS aos domínios autorizados. Não coloque tokens ou segredos no JavaScript entregue ao navegador.

## Estrutura principal

~~~text
.
├── index.html
├── jogos.html
├── museus.html
├── vozes.html
├── assets/
│   ├── modelos/       # modelos 3D GLB
│   ├── pixel/         # arte e recursos dos jogos
│   └── vn/            # cenários e personagens da visual novel
├── css/
├── js/
│   ├── Vozes/
│   └── vn/
└── worker/
    └── cloudflare-worker.js
~~~

## Diretrizes editoriais

- Diferencie fatos documentados, contexto histórico, tradição religiosa e interpretação.
- Não apresente respostas geradas por IA como citações ou depoimentos autênticos.
- Confira datas, nomes e referências antes de atualizar o conteúdo público.

---

<p align="center">
  <img src="https://raw.githubusercontent.com/ProfHohnny/portifolio/main/assets/spike-idle.gif" width="360" alt="Spike Spiegel em pixel art animada, de Cowboy Bebop">
</p>
<p align="center"><sub>See you, space cowboy. — uma homenagem a <em>Cowboy Bebop</em>.</sub></p>
