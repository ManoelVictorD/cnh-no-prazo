# Matriz de testes por camada (baseline A65 + piso A81–A106)

Cada camada com ferramenta real e comando, ou N/A justificado por superfície inexistente (nunca por improbabilidade). Menção não conta: só entra o que roda e reprova. PWA estático 100% local, sem backend, login ou pagamento.

| Camada | Ferramenta real / comando / N/A |
| --- | --- |
| Unidade | Vitest — `npm test` (`tests/regras.test.js`, `tests/store-validators.test.js`: bordas da prorrogação, exames por perfil, custo, adversarial) |
| Coverage com threshold (A81) | `npm run test:coverage` — Vitest + provider v8, thresholds medidos no nascimento em `vitest.config.js` (ratchet; meta linhas/funções ≥ 95, branches ≥ 85) |
| Mutação (A83) | StrykerJS — `npm run test:mutation`, `stryker.conf.json` com `break` medido; workflow agendado semanal + manual (`.github/workflows/mutacao.yml`) |
| Componente/estados (A95) | `tests/ui-estados.test.js` (jsdom): sucesso, vazio, erro, lista longa, texto extremo, payload XSS como texto |
| Integração | `avaliar` + relatório + store juntos; export/import JSON round-trip testado |
| Contrato/API | N/A — não há API; contrato interno é o esquema JSON de exportação, validado em `importarCasos`/`normalizarEntrada` |
| Sistema | Build Vite + Pages conferido ao vivo (HTTP 200, bundle, CSP) |
| E2E/UI | `scripts/console-check.mjs` no Chromium headless: exemplo até o veredito, salvar, abrir salvo |
| Acessibilidade (A84) | axe-core no Chromium real — `npm run axe-check`, 3 viewports × inicial/resultado, falha em critical/serious, nenhuma regra desligada |
| Visual/regressão (A85/A94) | `npm run visual-check` — pixelmatch contra baselines versionadas `tests/visual/resultado-{desktop,tablet,mobile}.png` (1440×900, 768×1024, 390×844), tolerância 2% justificada por antialiasing, overflow horizontal reprova |
| Performance (A86) | `npm run perf-budget` — gzip JS/CSS e HTML, tempo de carregamento e CLS medidos no Chromium, tetos ratchet no script |
| Gate visual completo (A96) | `npm run gate-visual` = console + axe + visual + performance, juntos e reprovando; job próprio no CI |
| Frescor de dados (A86) | `tests/frescor.test.js` — falha quando a validade das regras (`dados.js`) passa; fonte/data/validade declarados |
| innerHTML seguro (A87) | `scripts/sem-innerhtml.mjs` no lint + teste estático: zero `innerHTML`/`outerHTML`/`insertAdjacentHTML` |
| UI sem monolito (A88) | Teste estático: `main.js`/`ui.js`/`styles.css`/`index.html` ≤ 800 linhas (ideal ≤ 500) |
| Carga/estresse/soak/spike | N/A — site estático no GitHub Pages, sem servidor próprio nem processo longo; entradas absurdas têm teto e viram erro legível (testes) |
| SAST | Semgrep (ERROR bloqueia) + CodeQL security-extended no CI, SARIF no code scanning |
| DAST | OWASP ZAP baseline semanal contra o site ao vivo, falha com alerta HIGH (`zap.yml` + `scripts/zap-check.mjs`) |
| IAST | N/A — sem servidor para instrumentar |
| SCA | `npm audit`, Trivy, Dependency Review, Socket, SBOM CycloneDX, trava A36 de versões comprometidas |
| Secret scan | Gitleaks histórico completo com trava A51, TruffleHog verified/unknown, secret scanning + push protection |
| Fuzz (A46) | `npm run fuzz` — 4000 iterações, seed fixo, invariantes do veredito e dos parsers |
| Property-based | Invariantes geradas no fuzz (limite ≥ vencimento; prorrogação só na janela; suspenso nunca dirige; médico sempre) |
| Snapshot | Baselines visuais versionadas + textos exatos de veredito/relatório nos testes |
| Compatibilidade | JavaScript puro, APIs web estáveis, Chromium headless no CI |
| Responsivo/dispositivo | 3 viewports no gate visual, toque ≥ 44px, safe-area via `viewport-fit=cover`, zoom sem perda (layout fluido) |
| Offline/PWA | Service worker só com shell público; manifest instalável |
| Migração/dados | Chave de storage versionada (`cnh-no-prazo:casos:v1`); importação valida esquema e descarta campo estranho |
| Backup/restore | Export/import JSON testado round-trip |
| Caos/resiliência | Sem rede segue offline; storage indisponível degrada com mensagem, sem crash (testado) |
| Observabilidade | Uptime horário com issue; canário A49 plantado com trava (THREAT-MODEL §2.11); sem PII em log |
| Aceitação/UAT | Critérios do MVP: veredito até quando, exames por perfil, janela, roteiro por UF, custo estimado, alerta de taxa falsa, fonte+data por regra |
| Regressão | CI completo a cada push/PR; achado corrigido vira teste (A69) |
| Smoke | Uptime 200 + bundle + CSP; console-check a cada push |
| i18n | pt-BR completo (datas, moeda, linguagem simples); sem outro idioma no escopo |
| Conformidade LGPD | Minimização: nenhum dado pessoal enviado; salvo só no aparelho, apagável/exportável pela pessoa |
| Pentest dedicado | evidência | pentest de superfície executável em tests/pentest-superficie.test.js no CI (CSP sem unsafe, sinks, sub-recursos, noopener, segredos), somado ao DAST semanal ZAP e ao teste adversário interno (`docs/TESTE-ADVERSARIO.md`); superfície estática sem login, reavaliar a cada mudança de superfície |
| Firmware/HIL | N/A — sem firmware nem hardware |

Fechamento 2026-12-23 (frente D): pentest de superficie executavel
ligado a suite; nenhuma camada aberta.
