# Teste adversário — CNH no Prazo (baseline A21/A54)

Tentativas de quebrar o veredito e a interface antes da publicação, com o resultado esperado conferido em teste automatizado ou no gate:

1. **Borda da prorrogação**: vencimento 04/06/2026 (fora), 05/06 (dentro), 08/12 (dentro), 09/12 (fora) — `tests/regras.test.js`.
2. **Virada da tolerância**: 08/01/2027 pode, 09/01/2027 gravíssima — testado.
3. **Suspenso tentando usar a prorrogação**: status suspenso, roteiro manda resolver a suspensão antes — testado + invariante no fuzz.
4. **Bom Condutor achando que dispensa exame**: exame médico sempre presente, com a Lei 15.428/2026 citada — testado + invariante no fuzz.
5. **XSS em rótulo salvo/importado** (`<img onerror>`): vira texto, nenhum elemento criado — `tests/ui-estados.test.js`; trava de `innerHTML` no lint.
6. **Importação maliciosa**: JSON estranho, gigante ou com chaves extras — erro legível ou descarte, nunca exceção — `tests/store-validators.test.js`.
7. **Data impossível** (31/02) e idade fracionada/fora da faixa: erro legível — testado.
8. **Storage corrompido ou cheio**: lista vazia / erro legível, tela íntegra — testado.
9. **Texto extremo e lista longa de salvos**: 20 casos com rótulo de 80 caracteres sem quebrar layout — testado (jsdom) + overflow reprova no gate visual.
10. **Parâmetro de URL hostil/forjado** (`?hoje=2026-01-01`): removido na auditoria 17/12 — a data do veredito é sempre a real do aparelho; só `exemplo=1` é aceito — testado.
