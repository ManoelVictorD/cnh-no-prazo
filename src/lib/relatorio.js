// relatorio.js — resumo em texto puro da consulta, para copiar,
// imprimir ou guardar. Texto puro de propósito: cola em qualquer
// lugar sem carregar formatação nem script.

import { formatarData, ROTULOS_STATUS } from './regras.js';
import { FRESCOR } from './dados.js';

export function moeda(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function montarRelatorio(entrada, resultado) {
  if (!resultado?.ok) return '';
  const linhas = [
    'CNH NO PRAZO — resumo da consulta',
    `Situação: ${ROTULOS_STATUS[resultado.status]}`,
    `Validade impressa: ${formatarData(resultado.vencimento)} (categoria ${entrada.categoria}, ${entrada.uf})`,
  ];
  if (resultado.naProrrogacao) {
    linhas.push(`Prorrogação Contran 279/2026: vencimento efetivo ${formatarData(resultado.vencimentoEfetivo)}.`);
  }
  // Suspenso NUNCA recebe "pode dirigir até" no texto que sai do app
  // (auditoria 17/12): nem prorrogação nem tolerância liberam dirigir
  // com o direito suspenso ou cassado.
  const linhaLimite = resultado.status === 'suspenso'
    ? 'Você NÃO pode dirigir agora: com o direito suspenso ou cassado, nem a prorrogação nem a tolerância liberam dirigir. Resolva a suspensão/cassação primeiro.'
    : resultado.diasParaLimite >= 0
      ? `Pode dirigir até: ${formatarData(resultado.podeDirigirAte)} (faltam ${resultado.diasParaLimite} dia(s)).`
      : `O limite para dirigir passou em ${formatarData(resultado.podeDirigirAte)} (limite passou há ${-resultado.diasParaLimite} dia(s)) — dirigir agora é infração gravíssima.`;
  linhas.push(
    linhaLimite,
    `Validade provável da nova CNH: até ${resultado.validadeNovaAnos} anos pela sua idade (o médico pode reduzir).`,
    '',
    'Exames e exigências:',
    ...resultado.exames.map((e) => `- ${e.titulo}: ${e.detalhe} [${e.fonte}; conferido em ${e.dataFonte}]`),
    '',
    `Custo estimado total: entre ${moeda(resultado.custoMin)} e ${moeda(resultado.custoMax)} (faixas estimadas; vale a guia oficial do Detran-${entrada.uf}).`,
    ...resultado.custos.map((c) => `- ${c.rotulo}: ${moeda(c.min)} a ${moeda(c.max)}`),
    '',
    'Roteiro:',
    ...resultado.roteiro.map((passo, i) => `${i + 1}. ${passo}`),
    '',
    'Alertas:',
    ...resultado.alertas.map((a) => `- ${a}`),
    '',
    `Ferramenta educativa, sem vínculo com Detran, Contran ou Senatran. Regras conferidas em ${FRESCOR.atualizadoEm}; confirme sempre no Detran da sua UF antes de pagar qualquer guia.`,
  );
  return linhas.join('\n');
}
