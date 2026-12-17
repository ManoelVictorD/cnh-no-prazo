# Changelog

## Fechamento da quíntupla — 2026-12-17

- Status `prorrogada` só depois do vencimento impresso; marco do curso de atualização por data civil de 5 anos.
- Importação recusa arquivo acima do teto antes de ler; typecheck real (tsc checkJs, inclui a fiação `src/main.js`) no CI.
- `docs/ESPECIALISTAS.md` ESP-01–21 (A110/F93).

## 1.0.2 — 2026-12-17

- Correções da auditoria quíntupla (passadas 3/4): parâmetro `?hoje=` removido — a data do veredito jurídico é sempre a real do aparelho (gates visuais fixam a data no navegador de teste); relatório copiável do suspenso não diz mais "pode dirigir até"; service worker com shell exato, network-first e cache v2 (sem shell velho); frescor das regras com workflow agendado diário (`frescor-dados.yml` + `npm run check:frescor`), mesmo sem push.

## 1.0.1 — 2026-12-17

- Canário A49 plantado (README + THREAT-MODEL, URL nunca acessada); estado carregando com skeleton aria-busy; auditoria especializada AUD-01–09 re-verificada em `docs/AUDITORIA-ESPECIALIZADA.md`.

## 1.0.0 — 2026-12-17

Nascimento completo (lote GitHub 17/12/2026, aprovado em 15/12/2026):

- Veredito "pode dirigir até quando" com a prorrogação da Deliberação Contran 279/2026 (tolerância até 08/01/2027) e a regra geral dos 30 dias do CTB art. 162, V.
- Exames por perfil: médico obrigatório mesmo Bom Condutor (Lei 15.428/2026), psicológica para remunerada, toxicológico C/D/E, curso de atualização para vencida há mais de 5 anos — fonte e data em cada regra.
- Roteiro do Detran por UF, faixa de custo estimada e alerta de taxa falsa.
- Identidade própria: placa verde de sinalização, asfalto grafite quente, faixa amarela e linha do tempo vertical da janela.
- PWA offline, tudo local; consultas salvas no aparelho com export/import.
- Piso de nascimento: coverage com threshold, mutação agendada com break, axe, regressão visual 3 viewports, performance budget, frescor de dados, zero innerHTML, gate visual completo e auditoria AUD-01–09.
- Ressalva honesta: canário A49 ainda não plantado (ver README/THREAT-MODEL); `canary-trava` reprova até plantar.
