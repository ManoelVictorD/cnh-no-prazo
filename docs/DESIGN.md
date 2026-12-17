# Design — CNH no Prazo

## Identidade atribuída (lote 17/12/2026)

**Placa de trânsito sobre asfalto.** O motorista reconhece a linguagem antes de ler: placa verde de sinalização viária brasileira no topo e no veredito, asfalto grafite quente como fundo da página, faixa amarela tracejada de pista descendo pela lateral e virando a linha do tempo vertical da janela (validade impressa → prorrogação → último dia → nova validade). Marcadores "km 0 / km 1 / km 2" nas seções reforçam a metáfora de estrada sem virar enfeite: cada seção é um trecho do caminho até renovar.

Nenhuma cor da paleta Armadaine (`#0A1628`, `#00D4B8`, `#FFB020`) — trava em `tests/static.test.js`. Nenhum layout de outro projeto do lote: aqui não há grade de cards nem painel; é uma placa, um formulário em papel claro e uma linha do tempo vertical.

## Tokens (versionados em `src/styles.css`, `:root`)

| Token | Valor | Uso |
| --- | --- | --- |
| `--asfalto` / `--asfalto-claro` | `#26221e` / `#332d27` | fundo da página, marcadores km |
| `--papel` / `--papel-cartao` | `#f6f1e7` / `#fffdf7` | superfície de leitura e cartões |
| `--tinta` / `--tinta-suave` | `#241f1a` / `#5c5348` | texto principal e secundário |
| `--placa-verde` / `--placa-verde-escura` | `#0b5d3b` / `#084a2f` | placa do topo e veredito positivo |
| `--faixa-amarela` | `#f5b301` | faixa da pista, botão principal, destaques |
| `--perigo` | `#b3261e` | veredito "não dirija", erros |
| `--atencao-fundo` / `--ok-fundo` / `--perigo-fundo` | fundos de estado | alertas e estados |
| `--fonte-titulo` | Liberation Sans embutida (woff2, OFL), caixa alta | títulos de placa |
| `--fonte-corpo` | system-ui | leitura |
| `--esp-1..4`, `--raio`, `--largura` | escala de respiro | espaçamento consistente |

Cor nunca é o único sinal: cada estado da placa traz rótulo textual ("Na tolerância de 30 dias", "Vencida: não dirija") e o veredito é uma frase completa. Contraste conferido pelo axe nos 3 viewports (regra de contraste ligada).

## Componentes

- **Placa do topo**: verde com borda inferior amarela, título condensado em caixa alta, navegação em pílulas de contorno branco (toque ≥ 44px).
- **Formulário em papel**: campos grandes (≥ 48px), ajuda curta sob o campo, opções em caixas de seleção com alvo de 44px.
- **Placa do veredito**: verde (vigente), âmbar escuro (atenção/tolerância) ou vermelha (não dirija), com contorno branco e sombra de asfalto, como placa real.
- **Linha do tempo da janela**: fio tracejado amarelo/preto com nós circulares verdes; cada marco tem rótulo e valor.
- **Exames**: itens com barra lateral verde e fonte+data em texto suave.
- **Custos**: lista com divisória tracejada e total com régua grossa.
- **Alertas**: fundo âmbar claro com borda amarela — o alerta de taxa falsa mora aqui e no resumo.

## Estados e responsivo

Carregando (skeleton da placa com aria-busy no boot e na importação, sem salto de layout), vazio (antes da consulta), erro (preenchimento), sucesso (veredito), salvo/abrir/apagar, toast de confirmação, foco visível (`:focus-visible`), `prefers-reduced-motion` respeitado e impressão limpa (só resultado e fontes). Breakpoint único em 640px empilha o par categoria/idade e os custos; a faixa lateral encolhe no mobile sem cobrir conteúdo. Gate: screenshots 1440×900, 768×1024 e 390×844 olhados no nascimento e travados por regressão visual (`tests/visual/`).
