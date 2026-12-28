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

## Passada ESP-08 a ESP-14 de 2026-12-25 (baseline A175)

HEAD base conferido ao vivo antes da aplicação:
`2f99baa1583307490cef6c5e873920edff4b592d`. Produto: veredito local sobre validade da CNH, exames, custo e roteiro do Detran. N/A só por superfície
inexistente nomeada na própria linha; nenhum repositório pulado.

| Disciplina | Veredito | Decisão e evidência |
|---|---|---|
| ESP-08 | N/A | sem aplicativo desktop e sem shell.openExternal; é PWA web instalável |
| ESP-09 | N/A | sem firmware, dispositivo ou produto IoT |
| ESP-10 | PASSA | seção de comando de incidente acrescentada em docs/INCIDENT-RESPONSE.md |
| ESP-11 | PASSA | serve local ganhou hostPermitido, originPermitida e confinamento de caminho nesta passada, provados por teste com Host externo recusado; produção é estática no Pages, sem host virtual, link absoluto gerado ou redefinição de senha |
| ESP-12 | PASSA | linha de base por ajuste registrada nesta seção e conferida contra index.html, src/lib e scripts/serve.mjs |
| ESP-13 | PASSA | PRIVACY.md ganhou direitos do art. 18, canal, gratuidade e registro; consulta e casos salvos ficam no aparelho |
| ESP-14 | PASSA | tests/tabela-decisao-esp14.test.js executa 8/8 colunas viáveis de avaliar |

Referências: ESP-08 Electron, abertura externa validada só para
protocolo e destino nomeados. ESP-09 ETSI EN 303 645, item 5.2,
política pública de divulgação de vulnerabilidade de IoT. ESP-10
Google SRE Workbook, comando de incidente com papéis nomeados.
ESP-11 OWASP WSTG-INPV-17, injeção no cabeçalho Host. ESP-12 NIST
SSDF PW.9, configuração segura por padrão. ESP-13 LGPD art. 18,
direitos do titular sem custo. ESP-14 ISTQB, item 4.2.3, tabela de
decisão com cobertura medida pelas colunas viáveis.

### Linha de base de configuração segura por padrão (ESP-12)

Conferida contra o código neste HEAD. Ajuste que sair desta linha
exige atualizar esta tabela na mesma passada.

| Ajuste | Valor padrão neste produto | Por que é o padrão seguro |
|---|---|---|
| Rede e embutimento | CSP em index.html com script-src 'self', connect-src 'self', base-uri 'self' e form-action 'self' | script e rede só do próprio site, sem destino externo |
| Consulta salva | no máximo 20 casos no armazenamento local, com validação na leitura | histórico adulterado ou gigante não quebra a abertura |
| Entrada da consulta | validarEntrada exige data plausível de 1990 a 2045, categoria conhecida, idade de 18 a 110 e UF conhecida | fora disso o veredito não é emitido |
| Servidor local de conferência | scripts/serve.mjs passou nesta passada a aceitar só Host e Origin de loopback na porta do servidor e a confinar o caminho servido | site externo não lê a build local por DNS rebinding nem alcança arquivo fora da pasta servida |

### Tabela de decisão (ESP-14)

avaliar em src/lib/regras.js: condições direito suspenso, vencimento dentro da prorrogação, hoje depois do limite para dirigir, atividade remunerada, categoria C, D ou E e vencida há mais de 5 anos. Colunas viáveis exercidas: 8 de 8 (vigente, vencendo, prorrogada, tolerância, vencida gravíssima, suspenso mesmo dentro da prorrogação, exames completos com remunerada e categoria C, e curso de atualização por vencida há mais de 5 anos). Cobertura medida: 8/8 colunas executadas em tests/tabela-decisao-esp14.test.js, que também prova a trava de Host do serve local.
- Correção da varredura semanal de 28/12/2026 (frente B): clichê de padrão de IA retirado do rodapé da página, trocado por texto do domínio do prazo da habilitação; detector de sinais de padrão de IA rerodado onde aplicável, design e conteúdo aprovado preservados.

## ESP-15 a ESP-21 (2026-12-28)

Matriz conferida no código e aplicada nesta passada. ESP-15 N/A:
nenhuma imagem de conteúdo na página; os raster são ícones do manifesto e capturas de instalação, sem candidato de srcset. ESP-16 PASSA: página única de consulta, título descritivo já presente no index.html, sem vista separada para nomear. ESP-17 PASSA:
registro do service worker ganhou justificativa no lugar e o arquivo ilegível do check-links passou a declarar por que é pulado; os demais blocos já traziam motivo escrito. ESP-18 PASSA: .env.example novo com APP_URL, CHROMIUM_EXECUTABLE e CI, e o .gitignore passou a proteger .env sem engolir o exemplo. ESP-19 PASSA: No ci.yml, o job de revisão de dependência só roda em pull request e reprova severidade alta, com a ação fixada por SHA completo. ESP-20 PASSA: O docs/SLO.md ganhou o critério de chamar uma pessoa, exigindo urgência, ação possível e impacto visível juntos. ESP-21 N/A:
regra determinística de prazo de habilitação, sem treino nem serviço de modelo.

Placar da passada: imagem responsiva N/A, título PASSA, exceção PASSA, ambiente PASSA, revisão no PR PASSA, alerta PASSA, modelo N/A.
