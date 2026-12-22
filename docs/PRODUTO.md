# Produto — CNH no Prazo

A prorrogação da CNH acabou em 09/12/2026 e a tolerância vai até 08/01/2027: validade impressa, categoria, idade e atividade remunerada viram veredito de até quando pode dirigir, exames exigidos, roteiro do Detran por UF, faixa de custo e alerta de taxa falsa. PWA offline, tudo local, ferramenta educativa.

## Persona
Quem sente a dor que este projeto resolve, no contexto de uso real
descrito no README. Sem persona inventada além do uso documentado.

## Métrica de sucesso
A tarefa principal conclui sem erro e sem vazamento: suíte verde,
console limpo, demonstração abrindo e fluxo principal executável de
ponta a ponta por um usuário novo seguindo o "Como usar".

## Critérios de aceite
- Fluxo principal funciona como documentado, com estados de erro claros.
- Nenhum dado sai do dispositivo/serviço sem necessidade declarada
  (ver PRIVACY.md quando aplicável).
- Acessível por teclado, com foco visível e movimento reduzido.
- Regressão coberta por teste automatizado no CI.

## Árvore de oportunidade e solução (OST, baseline A131)

North Star registrada nesta passada a partir da métrica de sucesso
existente, como definição registrada e sem telemetria afirmada:
consultas concluídas com veredito de prazo entendido e próximo passo
claro, sem nenhum dado sair do aparelho.

Resultado buscado: quem teve a CNH vencida na janela da prorrogação
descobre até quando pode dirigir, quais exames o perfil exige e qual
é o roteiro do Detran da sua UF, antes de cair em taxa falsa ou em
infração gravíssima por dirigir vencido.

Oportunidades, da dor documentada:

- A prorrogação acabou e a tolerância tem data final; quem confunde as
  duas datas dirige vencido achando que está coberto.
- Exame exigido muda por categoria, idade e atividade remunerada, e a
  regra nova alcança até quem era Bom Condutor.
- Custo sem faixa de referência deixa a pessoa sem régua para
  desconfiar de cobrança fora do padrão.
- Golpe de taxa falsa usa link de pagamento por mensagem justamente
  no momento de pressa para regularizar.

Soluções comparadas:

| Solução | Veredito | Motivo |
|---|---|---|
| Quatro dados informados viram veredito em placa, linha do tempo, exames com fonte, faixa de custo e roteiro por UF, tudo local e offline (adotada) | Adotada | Responde a pergunta inteira no aparelho, sem cadastro e sem dado pessoal viajando |
| Artigo explicando as regras novas | Descartada como produto principal | A pessoa teria que aplicar a regra ao próprio caso de cabeça, que é onde erra a data |
| Calculadora só de data limite, sem exames nem roteiro | Descartada | Acerta o prazo e abandona a pessoa na parte que custa dinheiro e tempo |
| Lembrete automático quando o prazo se aproxima | Adiada | Exige guardar data e permissão de notificação; entra só se a consulta única provar que a pessoa volta para conferir |

Teste de suposição da próxima evolução: antes de construir lembrete,
testar se a pessoa entende a diferença entre fim da prorrogação e fim
da tolerância depois do veredito. Hipótese declarada antes de medir:
pelo menos 8 de 10 participantes dizem corretamente o último dia em
que podem dirigir e o que acontece depois dele. Abaixo disso, a
evolução prioritária vira deixar a linha do tempo impossível de ler
errado.

## Classificação de Kano (baseline A158)

Origem declarada: hipótese fundamentada no uso documentado no README,
sem amostra de motoristas e sem nenhum coeficiente de satisfação ou de
insatisfação inventado. Coeficiente só entra quando o par de perguntas
funcional e disfuncional for aplicado a amostra real.

| Funcionalidade | Classe | Justificativa |
|---|---|---|
| Veredito de até quando pode dirigir, com dias restantes e consequência depois do limite | Obrigatória | É a pergunta que traz a pessoa; errar aqui custa multa, pontos e retenção |
| Regra com fonte e data de conferência, e validade declarada que reprova dado vencido | Obrigatória | Regra de trânsito vencida exibida como atual é dano direto |
| Tudo local e offline, sem cadastro nem telemetria | Obrigatória | Validade de CNH e perfil do motorista não precisam sair do aparelho |
| Exames exigidos por perfil, cada um com fonte | Desempenho | Quanto mais exata a lista, menos viagem perdida ao Detran |
| Roteiro do Detran por UF, passo a passo | Desempenho | Transforma veredito em caminho executável no estado da pessoa |
| Alerta de taxa falsa junto do roteiro | Atrativa | Protege no momento exato em que o golpe aparece |
| Faixa de custo estimada item a item | Atrativa | Dá régua para orçar e desconfiar, sem prometer preço oficial |
| Consultas salvas no aparelho com exportar e importar em JSON | Indiferente para a maioria | Útil para família com várias CNHs, raro para consulta única |
| Pedir número da CNH ou CPF para consultar | Reversa | O cálculo não precisa de documento; pedir cria risco e desconfiança sem ganho |
| Link de pagamento de guia dentro do app | Reversa | Imita o golpe da taxa falsa e mistura ferramenta educativa com cobrança |

Regra de lançamento: funcionalidade obrigatória incompleta reprova o
lançamento. Indiferente ou reversa não entra sem justificativa
registrada neste documento.
