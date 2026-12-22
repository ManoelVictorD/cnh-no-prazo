# Especialistas por disciplina — cnh-no-prazo (A110/F93)

Camada adicional aos 9 auditores AUD-01–09 e à auditoria mecânica/quíntupla:
nenhum substitui o outro, ambos crescem, nada diminui (Manoel, 17/12/2026 09:22).
Achado de especialista que vira critério geral entra também no auditor/detector
correspondente na mesma passada.

**Amarração:** vereditos conferidos sobre o HEAD base `b3c83664ae6d215974e13fba877d04140a31b9a5` mais as correções
do commit de fechamento da quíntupla de 17/12/2026 que introduz este arquivo.
**Evidência local desta passada:** 58 testes verdes, cobertura 97,32/91,61/91,11/99,60, lint, typecheck checkJs (inclui main.js) e build limpos; screenshots 3 viewports sem overflow/console
Referência (arsenal/skill da disciplina + baseline A1–A110) → decisão → evidência
em cada linha; departamento sem superfície é N/A justificado, nunca pulado.

| ID | Departamento | Veredito | Referência → decisão → evidência |
|---|---|---|---|
| ESP-01 | Produto/requisitos | PASSA | baseline/arsenal da disciplina → veredito de prazo da CNH com prorrogação do Contran; critério: data real do aparelho, nunca parâmetro de URL |
| ESP-02 | Arquitetura de software | PASSA | baseline/arsenal da disciplina → núcleo puro `src/lib` (regras/validadores/relatório) + UI DOM textContent + PWA |
| ESP-03 | UX/UI/design system | PASSA | baseline/arsenal da disciplina → identidade própria, estados e relatório copiável coerente com a UI (suspenso nunca 'pode dirigir') |
| ESP-04 | Front-end | PASSA | baseline/arsenal da disciplina → JS com typecheck checkJs, sem innerHTML, console zero, cobertura incluindo a fiação |
| ESP-05 | Back-end/API | N/A | sem servidor/API/banco: superfície inexistente; o aplicável (validação local, contratos internos) está em ESP-02/11/14 |
| ESP-06 | Dados/BI | PASSA | baseline/arsenal da disciplina → regra com fonte nomeada/data/validade e workflow agendado de frescor diário |
| ESP-07 | Mobile | PASSA | baseline/arsenal da disciplina → PWA instalável responsiva 390px, SW shell network-first versionado |
| ESP-08 | Desktop | N/A | sem app desktop empacotado: superfície inexistente |
| ESP-09 | IoT/embarcado | N/A | sem firmware/hardware: superfície inexistente |
| ESP-10 | Cloud/DevOps/SRE | PASSA | baseline/arsenal da disciplina → Pages + CI com ZAP/CodeQL/Semgrep/Trivy/SBOM; custo zero |
| ESP-11 | Segurança ofensiva | PASSA | baseline/arsenal da disciplina → ?hoje= removido, rótulo importado hostil e importação gigante atacados em teste |
| ESP-12 | Segurança defensiva/AppSec | PASSA | baseline/arsenal da disciplina → CSP restritiva, frame-buster, actions pinadas, canário A49 |
| ESP-13 | Privacidade/LGPD/governança IA | PASSA | baseline/arsenal da disciplina → dados só no aparelho; importação/exportação locais com teto e revalidação |
| ESP-14 | QA/testes todas camadas | PASSA | baseline/arsenal da disciplina → fuzz, mutação, cobertura ratchet, regressões nomeadas da quíntupla |
| ESP-15 | Performance | PASSA | baseline/arsenal da disciplina → budget e gate visual 3 viewports |
| ESP-16 | Acessibilidade | PASSA | baseline/arsenal da disciplina → axe 0 violações, foco e rótulos conferidos |
| ESP-17 | Código limpo/higiene | PASSA | baseline/arsenal da disciplina → lint + typecheck checkJs reais; TODO português não é pendência (detector corrigido) |
| ESP-18 | Documentação/DX | PASSA | baseline/arsenal da disciplina → arquitetura, design, matriz, teste adversário, auditoria especializada |
| ESP-19 | Release/supply chain | PASSA | baseline/arsenal da disciplina → lock com integrity, SBOM, actions pinadas + actions.lock |
| ESP-20 | Observabilidade/incidente | PASSA | baseline/arsenal da disciplina → relatório copiável como evidência do veredito; sem telemetria externa |
| ESP-21 | Dados/ML/IA | N/A | sem modelo/ML/IA própria: superfície inexistente; governança de IA não se aplica a este produto |

Canário A49: presente em README.md e THREAT-MODEL.md, conferido por leitura
de arquivo; URL nunca acessada.

## 2026-12-22 frente G (ESP-19 release/supply chain + ESP-17 higiene)

- SECURITY.md: tabela de versões suportadas coerente com a versão real
  (1.0.0 no package.json, tag mais recente v1.0.1), canal de reporte e prazo de resposta conferidos, política
  de release imutável registrada (tag nunca reescrita, correção em
  versão nova, SBOM + SHA256SUMS + atestação de proveniência).
- release.yml: removido o fallback com sobrescrita de artefato
  publicado; release existente faz o workflow falhar.
- ESP-17: gate Knip 6.57.0 no CI (npm run knip apos npm ci), knip.json com entry de scripts, testes, public e service worker; baseline 2026-12-22 sem arquivo, export ou dependencia morta; excecao nomeada: tests/carga.k6.js fora do Knip porque importa modulo do runtime k6, nao do npm.
