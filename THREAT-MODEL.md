# Modelo de ameaças — CNH no Prazo

PWA estático 100% local (Vite + JavaScript puro + armazenamento local): não há servidor, login, pagamento nem telemetria. Baseline aplicada: seção 1 + seção 3 (site estático/PWA) de `seguranca-baseline-projetos.md` (v2.30), com o piso de nascimento A81–A106. Este documento registra as ameaças reais desta superfície e as mitigações verificáveis no código e no CI.

## 1. Ativos

- **A decisão de dirigir:** um veredito otimista errado faz a pessoa dirigir vencida há mais de 30 dias (gravíssima, retenção); um veredito pessimista errado faz quem trabalha dirigindo perder o dia.
- **Os dados da consulta:** validade, categoria, idade, UF — ficam só no aparelho (localStorage), nunca são enviados.
- **A integridade do site publicado:** se o Pages servir código adulterado, a ferramenta anti-taxa-falsa vira vetor de taxa falsa.
- **A cadeia de suprimentos:** dependências npm e Actions do CI.

## 2. Ameaças e mitigações

### 2.1 Prazo errado (a ameaça central)
Errar a janela da prorrogação ou a tolerância. Mitigação: regras puras e determinísticas em `src/lib/regras.js` com "hoje" injetável, bordas testadas (04/06, 05/06, 08/12, 09/12/2026; 08/01 e 09/01/2027), fuzz de 4000 iterações com invariantes (limite nunca antes do vencimento; prorrogação só dentro da janela; suspenso nunca "pode dirigir") e fonte+data em cada regra exibida.

### 2.2 Regra vencida exibida como atual
A prorrogação é fato datado: depois de 08/01/2027 a tela mudaria de sentido. Mitigação: frescor de dados com validade declarada em `src/lib/dados.js` e teste (`tests/frescor.test.js`) que **falha** quando a validade passa, obrigando reconferir as fontes antes de publicar.

### 2.3 Taxa falsa / golpe do boleto
O golpe provável do tema é a guia falsa por WhatsApp. Mitigação por desenho: o roteiro manda digitar o endereço do Detran ou chegar pelo gov.br, pagar só guia oficial com o órgão como beneficiário, e o alerta de taxa falsa aparece em toda consulta e no resumo exportado. O app não gera link de pagamento nenhum.

### 2.4 XSS por entrada do usuário
Rótulo de consulta salva e arquivo importado são texto não confiável. Mitigação: zero `innerHTML` no app (trava `scripts/sem-innerhtml.mjs` no lint + teste estático), DOM só com `createElement` + `textContent`, CSP via meta (`script-src 'self'`, sem `unsafe-inline`), saneamento com teto e remoção de controles; teste prova que payload `<img onerror>` vira texto.

### 2.5 Importação maliciosa
JSON importado é entrada não confiável. Mitigação: esquema validado (`app`/`casos`), cada caso normalizado com descarte de chaves extras, tetos de tamanho (200 KB) e quantidade (20); lixo vira erro legível, nunca exceção nem execução.

### 2.6 Framing / clickjacking
GitHub Pages não permite header `X-Frame-Options`/`frame-ancestors` (a diretiva em meta CSP gera mensagem no console — baseline A39). Mitigação: frame-buster em JS (`public/frame-buster.js`) carregado antes do app.

### 2.7 Service worker envenenado ou cache de dado do usuário
O worker cacheia só o shell público versionado e assets com hash; consulta salva vive apenas no localStorage e nunca entra no Cache Storage; atualização com `skipWaiting` + `clients.claim` para o PWA não ficar preso em build velho (regra velha em cache é risco real neste tema).

### 2.8 Cadeia de suprimentos
Actions pinadas por SHA com `actions.lock` verificado no CI (inclui `canary-trava` e `mutacao` em `workflows:` e o checkout em `dependencies:`), Dependabot semanal com cooldown de 7 dias, `npm audit`, Trivy, Dependency Review, Socket, SBOM CycloneDX e trava de versões comprometidas conhecidas (A36). Permissões mínimas por job e `timeout-minutes` em todos os jobs.

### 2.9 Segredo vazado
Gitleaks no histórico completo com `[extend] useDefault = true` e trava que reprova o CI sem ele (A51), TruffleHog `--results=verified,unknown` (sem `--fail` repetido), secret scanning + push protection no repo, pre-commit com Gitleaks. Nenhum placeholder com cara de credencial é versionado — nem no primeiro commit.

### 2.10 Site no ar diferente do código
Deploy do Pages só via workflow a partir da `main` protegida (status checks obrigatórios, force-push e deleção bloqueados), uptime horário conferindo HTTP 200 + bundle + CSP e abrindo issue em falha, ZAP baseline semanal contra o site ao vivo.

### 2.11 Canário A49 — ressalva honesta
O canary token (web bug) **ainda não foi plantado**: a geração em canarytokens.org depende de aprovação de envio que não retornou na sessão de nascimento (17/12/2026). Nenhuma URL foi inventada nem acessada. O workflow `canary-trava` reprova de propósito até a URL real constar aqui e no README — ressalva registrada não aprova o item (A79); quando o cartão for aprovado, gerar o web bug, plantar a URL https nos dois arquivos sem acessá-la e empurrar o commit de correção.

## 3. Cobertura por catálogo (A57–A64)

- **A57 catálogo de ameaças:** superfície = PWA estático local sem backend, login ou pagamento. Linhas aplicáveis nas seções 2.1–2.11; linhas de servidor/API/banco = N/A por superfície inexistente. Cobertura absoluta não é declarada; gap nomeado vira correção na mesma passada.
- **A58 ASVS:** L1 aplicável a site estático sem autenticação nem dado sensível em trânsito; L2/L3 = N/A por superfície inexistente.
- **A59 LLM/agente/MCP:** N/A — sem IA, agente ou MCP; o veredito é regra determinística auditável, não modelo.
- **A60 KEV ∩ inventário:** SBOM CycloneDX no CI + Dependabot, Trivy e `npm audit` cobrem o inventário; cruzamento diário com o feed KEV é rotina da conta.
- **A61 SLSA/proveniência:** sem release binária pública (site estático via Pages a partir do commit); SBOM como artefato do CI. Proveniência de release = N/A enquanto não houver release.
- **A62 cloud/K8s/IoT/mobile/desktop:** N/A — só web estática; PWA instalável não cria superfície nativa.
- **A63 humano:** pessoa sob pressão de prazo e de golpe de taxa — linguagem simples, nenhum pedido de senha/documento pelo app, contato em SECURITY.md e `security.txt`. Engenharia social contra o mantenedor no plano de incidentes.
- **A64 detecção/resposta exercitada:** `docs/INCIDENT-RESPONSE.md`; uptime horário abre issue; canário A49 com trava (ressalva 2.11); correção de prazo/regra errada é o cenário exercitado número 1.

## 4. Verificação

Testes automatizados com coverage e threshold, mutação agendada com break, fuzz de 4000 iterações, gate visual completo (console zero + axe + regressão visual 3 viewports + performance) e CI completo a cada push. Matriz por camada em `docs/MATRIZ-TESTES.md`; auditoria de nascimento (AUD-01–09) em `docs/AUDITORIA-NASCIMENTO.md`.
