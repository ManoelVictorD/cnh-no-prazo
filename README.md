# CNH no Prazo

**A prorrogação da CNH acabou em 09/12/2026. A tolerância para dirigir vai só até 08/01/2027 — e o exame médico voltou a ser obrigatório até para Bom Condutor.**

O CNH no Prazo responde, em linguagem simples e com a fonte de cada regra: *minha CNH venceu (ou vence) — posso dirigir até quando, quais exames preciso fazer, quanto deve custar e qual é o roteiro no Detran da minha UF?*

**Usar agora:** https://manoelvictord.github.io/cnh-no-prazo/

## Captura de tela

![Captura de tela da interface do projeto](tests/visual/resultado-desktop.png)

## O que ele faz

Você informa quatro coisas — **validade impressa na CNH, categoria, idade e se exerce atividade remunerada** (mais a UF, para o roteiro) — e recebe:

- **Veredito em placa de sinalização**: pode dirigir até quando, quantos dias faltam e o que acontece depois do limite (infração gravíssima: R$ 293,47, 7 pontos e retenção do veículo).
- **Linha do tempo da janela**: validade impressa → vencimento pela prorrogação do Contran (quando vale) → último dia para dirigir → validade provável da nova CNH pela sua idade.
- **Exames exigidos para o seu perfil**: aptidão física e mental para todos (Lei nº 15.428/2026, mesmo Bom Condutor), avaliação psicológica para atividade remunerada, toxicológico para C/D/E e curso de atualização para vencida há mais de 5 anos — cada um com fonte e data de conferência.
- **Faixa de custo estimada** item a item, para orçar e desconfiar de cobrança fora do padrão.
- **Roteiro do Detran da sua UF**, passo a passo, e **alerta de taxa falsa**: o Detran não manda link de pagamento por WhatsApp nem cobra Pix para "agilizar".
- **Consultas salvas só no seu aparelho** (exportar/importar em JSON), resumo copiável e impressão/PDF.

Tudo **local e offline** (PWA instalável): nenhum dado sai do navegador, sem cadastro, sem analytics, sem telemetria.

## Regras e fontes (conferidas em 17/12/2026)

| Regra | Fonte |
|---|---|
| Prorrogação até 09/12/2026 para vencimentos entre 05/06/2026 e 08/12/2026; tolerância até 08/01/2027 | Deliberação Contran nº 279/2026, confirmada pela Resolução Contran nº 1.033/2026 |
| Exame médico obrigatório mesmo na renovação simplificada do Bom Condutor | Lei nº 15.428/2026 |
| Dirigir vencida há mais de 30 dias: gravíssima, R$ 293,47, 7 pontos, retenção | CTB, art. 162, V |
| Avaliação psicológica (remunerada) e toxicológico (C/D/E) | CTB, art. 147, § 3º e art. 148-A |
| Validade por idade: até 10 / 5 / 3 anos | CTB, art. 147, § 2º |
| Curso de atualização para vencida há mais de 5 anos | Resolução Contran nº 789/2020 e prática dos Detrans |

As regras têm **validade declarada** (`src/lib/dados.js`): quando ela passa, o teste de frescor falha de propósito até as fontes serem reconferidas — dado vencido nunca é exibido como atual.

> **Ferramenta educativa**, sem vínculo com Detran, Contran ou Senatran. Ela não renova documento nenhum. Antes de pagar qualquer guia, confirme valores e exigências no Detran da sua UF.

## Rodar localmente

```bash
npm ci
npm run dev        # desenvolvimento
npm test           # testes (Vitest)
npm run build      # build de produção em dist/
```

Gate completo de qualidade (o mesmo do CI): `npm run lint`, `npm run test:coverage`, `npm run fuzz` e, com o build servido em `127.0.0.1:4173`, `npm run gate-visual` (console silencioso + axe + regressão visual nos 3 viewports + orçamento de performance). Mutação agendada: `npm run test:mutation`. Detalhe camada a camada em [docs/MATRIZ-TESTES.md](docs/MATRIZ-TESTES.md); identidade e tokens em [docs/DESIGN.md](docs/DESIGN.md); modelo de ameaças em [THREAT-MODEL.md](THREAT-MODEL.md).

## Segurança

CSP restritiva via meta, zero `innerHTML` (DOM só com `createElement` + `textContent`), service worker que só cacheia o shell público, CI com Gitleaks, TruffleHog, CodeQL, Semgrep, Trivy, ZAP, Scorecard e actions fixadas por SHA. Vulnerabilidades: ver [SECURITY.md](SECURITY.md).

### Canário (baseline A49)

- **Canary token (A49) plantado em 17/12/2026:** https://6jbkge8y1z4mt4pr0d52lixvt.canarytokens.com/ —
  tripwire de detecção (web bug, memo conforme o repositório); se
  alguém acessar, o alerta chega ao e-mail do mantenedor. Nunca
  acessada por nós; a trava `canary-trava` confere a presença aqui e
  no THREAT-MODEL sem acessar a URL.

## Licença

MIT — ver [LICENSE](LICENSE).

## Como usar

```bash
npm ci --ignore-scripts
npm run dev
```

Testes: rode a suíte do repositório antes de qualquer mudança (comando no `package.json`/CI). Contribuição: veja `CONTRIBUTING.md`.
