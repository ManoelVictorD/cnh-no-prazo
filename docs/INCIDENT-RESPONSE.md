# Resposta a incidentes — CNH no Prazo

## Cenários

1. **Veredito/orientação errada no ar** (o incidente número 1): reproduzir com teste, corrigir a regra em `src/lib/verificacao.js`/`regras.js`, publicar e registrar no CHANGELOG o que mudou e por quê. Se a orientação errada possa ter prejudicado alguém, o README ganha aviso visível até a correção estar no ar.
2. **Site fora do ar ou conteúdo adulterado:** o uptime horário abre issue; conferir o último deploy do Pages e o HEAD da `main`; se houver divergência, republicar a partir do commit íntegro e investigar a origem (token, Action, dependência) antes de declarar resolvido.
3. **Dependência ou Action comprometida:** Dependabot/Trivy/Socket alertam; fixar versão limpa, rodar o CI completo e republicar. Nunca “aguardar o próximo ciclo” com versão comprometida conhecida no ar.
4. **Segredo vazado:** revogar/rotacionar primeiro, depois limpar o histórico; Gitleaks/TruffleHog e push protection são a detecção, não a correção.
5. **Canário A49 disparou:** alguém acessou a URL plantada — tratar como sinal de varredura do repositório, revisar acessos e commits recentes e registrar o fato; nunca acessar a URL do canário para “testar”.

## Contato

victorduarterabelo@gmail.com — ver também `SECURITY.md` e `public/.well-known/security.txt`.

## Comando de incidente (ESP-10, 2026-12-25)

Aqui o veredito decide se a pessoa pode dirigir: prorrogação
encerrada, tolerância com data certa, exame médico obrigatório e
roteiro do Detran por UF. Incidente é responder que pode dirigir
quando não pode, esconder exame exigido ou deixar regra vencida
no ar depois de mudança oficial.

Alertas chegam pelo workflow de frescor de dados, pelo uptime do
Pages e por relato no e-mail do `SECURITY.md` ou no
`public/.well-known/security.txt`. O limiar é um caso reproduzível:
data de vencimento e UF concretas em que `avaliar` devolva status
diferente do que a regra oficial citada manda, ou taxa falsa
usando o nome do projeto para cobrar de quem consulta. Um caso
basta, porque a consequência pode ser multa e apreensão do
veículo.

Responsabilidades nomeadas de Manoel Victor Duarte, exercidas em
turnos separados para comando, operação e comunicação não se
misturarem:

1. Comandante do incidente: decide suspender o veredito com aviso
   para conferir no Detran ou corrigir no ar, conforme o risco de
   quem dirigir com base na resposta errada.
2. Operações: escreve o caso como coluna da tabela de decisão,
   corrige a regra em `src/lib`, roda a suíte e republica a PWA.
3. Comunicação: publica nota clara dizendo qual situação estava
   errada, desde quando, e o que fazer quem já consultou,
   apontando a fonte oficial da regra.

Consulta e casos salvos ficam no aparelho, sem conta nem base
central. A reversão republica a última versão com regra conferida
no Pages, e o service worker `sw.js` entrega a correção na visita
seguinte; se a regra nova ainda não estiver confirmada na fonte,
o veredito fica suspenso em vez de chutar.

A nota viva fica no repositório, datada, com o caso confirmado sem
dado pessoal, decisão, próxima ação e hora da próxima atualização.
Fecha com o caso reprovado antes passando no teste novo e página
ao vivo conferida.
