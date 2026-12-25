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

Referência: Google SRE Workbook, capítulo de gestão de incidentes.
Vale para o incidente típico deste produto: veredito errado sobre poder dirigir, regra ou fonte desatualizada no ar, taxa falsa usando o nome do projeto ou site adulterado.

| Papel | Quem assume | Responsabilidade neste produto |
|---|---|---|
| Comandante do incidente | Manoel Victor Duarte, mantenedor | Abre o incidente, classifica a gravidade, decide conter, corrigir ou tirar do ar e declara o encerramento |
| Operações | Manoel Victor Duarte, em turno separado do comando | Executa a contenção e a correção, roda os testes e confere o resultado ao vivo |
| Comunicação | Manoel Victor Duarte, em turno separado da operação | Avisa quem usa pelo canal do SECURITY.md e pelo registro público do repositório, dizendo o que houve, o que já foi feito e o que a pessoa deve fazer |

Como é uma pessoa só, os três papéis nunca são exercidos ao mesmo
tempo: primeiro o comando decide e registra, depois a operação
executa, depois a comunicação avisa. Se outra pessoa entrar no
projeto, cada papel passa a ter nome próprio nesta tabela antes de
qualquer incidente.

Documento vivo do estado: enquanto o incidente estiver aberto, o
comandante mantém uma única nota datada no repositório, com hora de
abertura, fato confirmado na fonte, gravidade, decisão tomada,
próxima ação e hora da próxima atualização. Alerta de ferramenta não
abre incidente sozinho: o fato é confirmado na fonte antes de
qualquer comunicação. O encerramento exige correção publicada,
conferência ao vivo e registro de causa e prevenção nova, se houver.
