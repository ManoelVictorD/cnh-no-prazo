# Auditoria especializada — AUD-01 a AUD-09 (baseline A98–A106)

Re-verificação na auditoria recorrente mecânica de 17/12/2026 sobre o
HEAD base `8995c39` e o commit desta correção (canário A49 plantado,
estado carregando). Auditor que reprova corrige e re-verifica na
mesma passada; o detalhe de nascimento está em
`docs/AUDITORIA-NASCIMENTO.md`, conferido contra o estado atual.

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design/personalidade | PASSA | Folha de contato textual do lote: consignado-vivo = petróleo+coral com KPI/termômetro; frio-que-prova = gelo com gráfico contínuo; pix-automatico-pronto = menta+uva com cartões de calendário; matricula-prazo-api = caderno pautado com carimbo; mcp-versao-segura = café com ficha de inspeção. Aqui é placa verde de sinalização sobre asfalto grafite, faixa amarela e linha do tempo vertical — diferenciação estrutural, não só paleta; anti-padrão IA ausente (sem grade genérica de cards), paleta Armadaine proibida em teste |
| AUD-02 Layout visual | PASSA | Screenshots desktop 1440×900, tablet 768×1024 e mobile 390×844 olhados (baselines `tests/visual/`); rubrica: zero sobreposição, zero corte, zero overflow horizontal no gate visual re-rodado em 17/12/2026 |
| AUD-03 UX/navegação | PASSA | Percurso preencher → veredito em placa → linha do tempo → exames → custo → roteiro → salvar/abrir exercitado no console-check nos 3 viewports; estados carregando (skeleton aria-busy), vazio com próxima ação e erro com recuperação testados |
| AUD-04 Acessibilidade/performance | PASSA | Axe-core 0 violações critical/serious nos 3 viewports (inicial + resultado); performance budget medido JS+CSS gzip 10 KB (teto 15 KB), CLS 0,0035, carregamento 778 ms |
| AUD-05 Front-end | PASSA | Console zero no fluxo completo, zero innerHTML (trava no lint + teste), suíte 52 testes verdes, arquivos de UI abaixo de 500 linhas, dados extremos e payload XSS como texto testados |
| AUD-06 Back-end | N/A | Superfície inexistente: sem servidor, API, banco, login ou pagamento (PWA estático 100% local); validação no núcleo puro com testes adversariais e fuzz |
| AUD-07 Full-stack | N/A | Superfície inexistente: sem integração cliente-servidor; contrato interno de exportação JSON validado na importação com round-trip testado |
| AUD-08 Arsenal/referências | PASSA | Referência→decisão→evidência: sinalização viária brasileira → placa/faixa/km (`docs/DESIGN.md`); Deliberação Contran 279/2026 + Lei 15.428/2026 → regras-fonte com data (`src/lib/dados.js`); template de nascimento 16/12 → piso completo (`docs/MATRIZ-TESTES.md`) |
| AUD-09 Cético independente | PASSA | Refutação tentada e registrada: bordas da prorrogação/tolerância reexecutadas, suspenso/Bom Condutor/70+ conferidos, XSS em salvo vira texto, CSP bloqueia até a injeção do axe; canário A49 plantado em 17/12/2026 e conferido por leitura de arquivo (URL nunca acessada), sem ressalva restante |

## Correção 2026-12-19 (AUD-05)

- HEAD base auditado: `c2923aa4a73da5119871a8110648f3a49fbeeb11`.
- Erro: `register-sw.js` respondia 404 ao vivo nos 3 tamanhos, com erro de console. O arquivo estava na raiz do repo e o Pages publica o `dist/` do Vite, que só leva para a raiz do artefato o conteúdo de `public/`.
- Correção: o arquivo foi movido para `public/register-sw.js`, ao lado do `sw.js` que ele registra. O HTML continua referenciando `register-sw.js`, sem mudança de CSP.
- Evidência depois: build local gera `dist/register-sw.js` e, servindo `dist/` nos 3 tamanhos, o console fica com zero erros e sem requisição 404. O `sw.js` ao vivo já respondia 200 antes da correção.
- Regressão nomeada pelo erro: `tests/regressao-register-sw-404-2026-12-19.test.js`.

## Auditoria especializada — 2026-12-19 (classes novas: CodeQL por linguagem e workflows ativos)

Fechamento das classes `wf-codeql-linguagens` e `gh-workflows-ativos`
da auditoria de 2026-12-19, na mesma passada: workflow CI reativado via API (PUT actions/workflows/<id>/enable, 204) antes do push; CodeQL em
matriz com todas as linguagens presentes (javascript-typescript) em
`.github/workflows/ci.yml`, `languages: ${{ matrix.language }}`, categoria
`/language:${{ matrix.language }}`, suíte `security-extended`; race preventivo em format-check, lint-real (Dirent + openSync/fstatSync/readFileSync(fd), rodado localmente); sem
mudança de UI, contrato ou dado nesta passada, vereditos anteriores
mantidos e re-verificados contra o estado atual.

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design/personalidade | PASSA | Sem mudança visual nesta passada; identidade própria registrada nas seções anteriores e conferida contra o estado atual. |
| AUD-02 Layout visual | PASSA | Sem mudança de layout nesta passada; gates visuais do CI reexecutados no HEAD resultante. |
| AUD-03 UX/navegação | PASSA | Fluxo e navegação inalterados; CI completo verde no HEAD resultante. |
| AUD-04 Acessibilidade/performance | PASSA | Sem regressão introduzida; axe e budget de performance do CI verdes no HEAD resultante. |
| AUD-05 Front-end/console | PASSA | CodeQL javascript-typescript na matriz quando a linguagem está presente; console zero conferido pelo CI. |
| AUD-06 Back-end/segurança | PASSA | Workflows ativos, CodeQL security-extended em todas as linguagens presentes e leitura de arquivo sem TOCTOU onde aplicável. |
| AUD-07 Full-stack/contratos | PASSA | Nenhum contrato alterado nesta passada; suíte do repo verde no CI do HEAD resultante. |
| AUD-08 Arsenal aplicado | PASSA | Classes novas da baseline aplicadas integralmente: matriz CodeQL por linguagem, workflow ativo e padrão anti-race do arsenal. |
| AUD-09 Cético independente | PASSA | Re-verificação independente: HEAD relido antes do push, CI no HEAD resultante e alertas não-Scorecard conferidos após a publicação. |
