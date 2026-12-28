# SLO e recuperação — CNH no Prazo

- **Objetivo:** demonstração/serviço disponível e íntegro; orçamento
  de erro mensal de 1% das verificações de uptime (quando há uptime).
- **Detecção:** workflow de uptime/console do CI; falha abre alerta e
  só fecha com recuperação verificada, nunca por silêncio.
- **Recuperação:** rollback pela release anterior (docs/ROLLBACK.md);
  dado local do usuário não é tocado pela recuperação.
- **Revisão:** SLO e orçamento revistos a cada rotação de especialistas.

## Quando chamar uma pessoa (ESP-20, 2026-12-28)

Chama uma pessoa quando as três condições aparecem juntas: urgência
de verdade, porque o veredito do prazo da habilitação pode mandar
alguém dirigir ou parar de dirigir hoje; ação possível, porque quem
atende pode conferir a regra da prorrogação na fonte e corrigir o
cálculo ou tirar a página do ar; e impacto visível, porque a
consulta passou a responder diferente do esperado ou a página caiu.
Fora desse trio, o uptime abre issue e espera a rotina: queda breve
sem veredito errado não acorda ninguém, e veredito suspeito sem
página no ar também não, porque ninguém está sendo orientado errado
naquele momento.
