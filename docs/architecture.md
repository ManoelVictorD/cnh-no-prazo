# Arquitetura — CNH no Prazo

PWA estático 100% local. Sem backend, sem login, sem rede com dado do usuário.

```
index.html          casca + formulário + fontes (pt-BR)
src/main.js         fiação: formulário, salvos, export/import, SW
src/ui.js           DOM do resultado/salvos (createElement + textContent)
src/styles.css      tokens + identidade placa/asfalto/faixa
src/lib/regras.js   núcleo puro: veredito, exames, custo, roteiro
src/lib/dados.js    regras com fonte/data/validade, custos, UFs
src/lib/validators.js  saneamento de entrada/URL
src/lib/store.js    casos salvos só no localStorage
src/lib/relatorio.js   resumo em texto puro
public/sw.js        service worker: só shell público + assets com hash
scripts/            gate visual, console, axe, visual, performance, fuzz
tests/              Vitest (unidade, estados, frescor, trava estática)
```

Decisões: "hoje" é parâmetro injetável no núcleo puro (testável em qualquer data), mas em produção é sempre a data real do aparelho — `?hoje=` foi removido na auditoria 17/12 e os gates fixam a data no navegador de teste; nenhum `innerHTML`; dado salvo nunca entra no Cache Storage; frescor de regras com workflow agendado diário que falha quando a validade vence, mesmo sem push.
