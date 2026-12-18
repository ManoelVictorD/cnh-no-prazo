# Arquitetura — CNH no Prazo

## C4 nível 1 — contexto
A prorrogação da CNH acabou em 09/12/2026 e a tolerância vai até 08/01/2027: validade impressa, categoria, idade e atividade remunerada viram veredito de até quando pode dirigir, exames exigidos, roteiro do Detran por UF, faixa de custo e alerta de taxa falsa. PWA offline, tudo local, ferramenta educativa. atende a persona de `docs/PRODUTO.md`. Fronteiras:
usuário/navegador ou cliente da API de um lado; este repositório do
outro; serviços externos só os declarados no README, nenhum implícito.

## C4 nível 2 — contêineres
- Interface/serviço deste repositório (código-fonte na raiz/`src/`).
- Testes automatizados no CI como contêiner de verificação.
- Release fechada (tag SemVer → SBOM + atestação) como entrega.

## Regras (fitness)
Núcleo de regra puro e testável; borda (UI/rede/disco) depende do
núcleo. Timeout e erro genérico em toda chamada externa; idempotência
onde há escrita repetível. Decisões novas viram ADR em `docs/adr/`.
