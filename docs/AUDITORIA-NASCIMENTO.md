# Auditoria de nascimento — AUD-01 a AUD-09 (baseline A98–A106)

Gate de nascimento do lote 17/12/2026. Vereditos sobre a árvore do
commit de nascimento; o SHA exato é registrado no fechamento do lote
(push novo invalida o veredito afetado — A78). Auditor que reprova
corrige e re-verifica na mesma passada; os defeitos encontrados e
corrigidos nesta auditoria estão marcados com **corrigido**.

## AUD-01 Design/personalidade — PASSA (evidência conferida em docs/AUDITORIA-ESPECIALIZADA.md)

Folha de contato comparativa do lote (identidades atribuídas e logs
dos vizinhos já entregues): `pacote-envenenado` = verde-veneno sobre
preto-esverdeado, etiqueta de quarentena e carimbo rotacionado;
`pix-automatico-pronto` = verde-menta bancário + roxo-uva, cartões de
calendário; `frio-que-prova` = gelo azul-claro + branco. O vizinho
mais parecido é o `pix-automatico-pronto` (família do verde), mas a
diferenciação é estrutural, não troca de cor: aqui é placa de
sinalização viária (verde-placa `#0b5d3b` com contorno branco) sobre
asfalto grafite quente, faixa amarela tracejada como fio condutor,
marcadores "km" e linha do tempo vertical da janela — nenhum cartão
de calendário, nenhum roxo, nenhum carimbo. Anti-padrão IA: sem
grade de cards genérica, sem gradiente roxo/azul, sem hero com
mockup; a metáfora (placa/pista/km) vem do domínio e organiza a
página. Paleta Armadaine ausente por trava em teste.

## AUD-02 Layout visual — PASSA (evidência conferida em docs/AUDITORIA-ESPECIALIZADA.md)

Screenshots desktop 1440×900, tablet 768×1024 e mobile 390×844
(`tests/visual/resultado-*.png`) **olhados** um a um: zero
sobreposição, zero corte de texto/botão, zero overflow horizontal
(reprovado por script), placa do veredito legível nos três, linha do
tempo alinhada. **Corrigido nesta auditoria:** o nó circular da
linha do tempo encostava no rótulo do marco — respiro aumentado e
baselines regeneradas e re-olhadas.

## AUD-03 UX/navegação/responsivo — PASSA (evidência conferida em docs/AUDITORIA-ESPECIALIZADA.md)

Tarefa principal executada nos 3 viewports: preencher → veredito em
placa → linha do tempo → exames → custo → roteiro → salvar/abrir
salvo (console-check percorre o fluxo). Exemplo preenchido em um
toque para quem não sabe a data de cor. Erro de preenchimento volta
com lista legível e foco no formulário, sem beco sem saída. Mobile
não é desktop encolhido: par categoria/idade empilha, custos viram
coluna, faixa lateral encolhe.

## AUD-04 Acessibilidade/performance visual — PASSA (evidência conferida em docs/AUDITORIA-ESPECIALIZADA.md)

Axe-core no Chromium real, 3 viewports × tela inicial e resultado,
zero violação critical/serious e nenhuma regra desligada (contraste
incluído). Rótulos em todos os campos, `aria-live` no resultado,
foco visível, toque ≥ 44px, `prefers-reduced-motion` respeitado.
Performance medida: JS+CSS gzip 9,7 KB (teto 15 KB), CLS ~0,
carregamento local < 1 s (teto 3 s) — `scripts/performance-budget.mjs`.

## AUD-05 Front-end — PASSA (evidência conferida em docs/AUDITORIA-ESPECIALIZADA.md)

Estado único e derivado: o resultado nasce de `avaliar()` puro;
salvos relidos do storage a cada renderização. Zero `innerHTML`
(trava no lint + teste), zero mensagem de console no fluxo completo
(A39), arquivos de UI abaixo de 500 linhas. Erro de storage/clipboard
vira mensagem legível, nunca exceção silenciosa.

## AUD-06 Back-end — N/A por superfície inexistente

Não há servidor, API, banco, login ou pagamento: PWA estático 100%
local. Validação que existiria no servidor vive no núcleo puro
(`validarEntrada`/`normalizarEntrada`) com testes adversariais e
fuzz. N/A por superfície, não por improbabilidade.

## AUD-07 Full-stack — N/A por superfície inexistente

Sem integração cliente-servidor. O contrato interno (esquema JSON de
exportação) é validado na importação com round-trip testado; o
fluxo crítico E2E roda no Chromium contra o build servido
(console-check + gate visual).

## AUD-08 Arsenal/referências — PASSA (evidência conferida em docs/AUDITORIA-ESPECIALIZADA.md)

| Referência | Decisão | Evidência |
| --- | --- | --- |
| Sinalização viária brasileira (placa verde de orientação) | Adotada como identidade e linguagem do veredito | `docs/DESIGN.md`, placa do topo/veredito |
| Deliberação Contran 279/2026 + Lei 15.428/2026 + CTB | Regras-fonte do núcleo, com data e validade | `src/lib/dados.js`, seção Fontes |
| Template de elevação/nascimento 16/12 (piso 694) | Aplicado integralmente conforme superfície | `docs/MATRIZ-TESTES.md` |
| Projeto-modelo do lote 16/12 (processo-sem-pix) | Estrutura de CI/segurança replicada, domínio e identidade substituídos; grep de resíduo limpo | CI, THREAT-MODEL |
| Calculadoras genéricas de prazo (grade de cards) | Rejeitada: padrão repetido, sem personalidade | AUD-01 |

## AUD-09 Cético independente — PASSA (evidência e refutação conferidas em docs/AUDITORIA-ESPECIALIZADA.md)

Tentativas de desprovar cada PASSA sobre a evidência bruta:
(1) bordas da prorrogação e da tolerância reexecutadas — conferem;
(2) suspenso/Bom Condutor/70+ conferidos — médico sempre exigido,
prorrogação não libera suspenso; (3) payload XSS em salvo vira
texto — confirmado em teste; (4) CSP bloqueia até a injeção do axe
(foi preciso `bypassCSP` só na página de teste) — CSP real, não
decorativa; (5) coverage/mutação/gate são ferramentas que reprovam,
não menções — comandos na matriz. **Atualização 17/12/2026 (auditoria recorrente):** canário A49
plantado no README e no THREAT-MODEL (URL nunca acessada);
re-verificação completa em `docs/AUDITORIA-ESPECIALIZADA.md`, sem
ressalva restante. Custos são faixas
estimadas rotuladas como estimativa, nunca tabela oficial.
