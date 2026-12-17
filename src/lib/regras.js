// regras.js — núcleo puro do CNH no Prazo (sem DOM, sem rede, sem relógio
// implícito: "hoje" entra como parâmetro, o que torna cada regra
// testável em qualquer data).
//
// A pergunta central: "minha CNH venceu (ou vence) — posso dirigir até
// quando, quais exames preciso e qual é o roteiro?"
//
// Regras aplicadas (fonte e data em dados.js):
// - Prorrogação Contran 279/2026: vencimento impresso entre 05/06/2026
//   e 08/12/2026 ganhou vencimento único em 09/12/2026 e tolerância
//   para dirigir até 08/01/2027. Não vale para direito suspenso/cassado.
// - Fora da prorrogação: dirigir até 30 dias após o vencimento impresso
//   não é a infração do art. 162, V; no 31º dia vira gravíssima
//   (R$ 293,47, 7 pontos, retenção do veículo).
// - Exame médico obrigatório para todos, inclusive Bom Condutor
//   (Lei 15.428/2026). Psicológica se remunerada. Toxicológico C/D/E.
// - Validade da nova CNH por idade: <50 → até 10 anos; 50–69 → até 5;
//   70+ → até 3 (o médico pode reduzir).
// - Vencida há mais de 5 anos: curso de atualização ou prova teórica.

import { REGRAS, CUSTOS, UFS, CATEGORIAS } from './dados.js';

const DIA_MS = 86400000;

export function parseDataISO(texto) {
  if (typeof texto !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto.trim());
  if (!m) return null;
  const [, a, mes, d] = m;
  const data = new Date(Date.UTC(Number(a), Number(mes) - 1, Number(d)));
  if (data.getUTCFullYear() !== Number(a) || data.getUTCMonth() !== Number(mes) - 1 || data.getUTCDate() !== Number(d)) {
    return null;
  }
  return data;
}

export function formatarData(data) {
  return data.toLocaleDateString('pt-BR', { timeZone: 'UTC' });
}

export function somarDias(data, dias) {
  return new Date(data.getTime() + dias * DIA_MS);
}

export function diferencaDias(de, ate) {
  return Math.round((ate.getTime() - de.getTime()) / DIA_MS);
}

export function validadeAnos(idade) {
  if (idade < 50) return 10;
  if (idade < 70) return 5;
  return 3;
}

export function validarEntrada(entrada) {
  const erros = [];
  const vencimento = parseDataISO(entrada?.vencimento);
  if (!vencimento) erros.push('Informe a data de validade impressa na CNH (dia/mês/ano).');
  else if (vencimento.getUTCFullYear() < 1990 || vencimento.getUTCFullYear() > 2045) {
    erros.push('A data de validade parece fora do intervalo plausível — confira o documento.');
  }
  if (!CATEGORIAS.includes(entrada?.categoria)) erros.push('Escolha a categoria da CNH.');
  const idade = Number(entrada?.idade);
  if (!Number.isInteger(idade) || idade < 18 || idade > 110) {
    erros.push('Informe sua idade em anos completos (18 a 110).');
  }
  if (!UFS.some(([uf]) => uf === entrada?.uf)) erros.push('Escolha o estado (UF) onde sua CNH foi emitida.');
  return erros;
}

// entrada: { vencimento, categoria, idade, remunerada, bomCondutor,
//            suspenso, uf } — hojeISO: 'AAAA-MM-DD' (injetável p/ teste).
export function avaliar(entrada, hojeISO) {
  const erros = validarEntrada(entrada);
  const hoje = parseDataISO(hojeISO);
  if (!hoje) erros.push('Data de referência inválida.');
  if (erros.length) return { ok: false, erros };

  const vencimento = parseDataISO(entrada.vencimento);
  const idade = Number(entrada.idade);
  const remunerada = entrada.remunerada === true;
  const bomCondutor = entrada.bomCondutor === true;
  const suspenso = entrada.suspenso === true;

  const inicioProrrogacao = parseDataISO(REGRAS.prorrogacao.inicio);
  const fimProrrogacao = parseDataISO(REGRAS.prorrogacao.fim);
  const naProrrogacao = !suspenso && vencimento >= inicioProrrogacao && vencimento <= fimProrrogacao;

  const vencimentoEfetivo = naProrrogacao ? parseDataISO(REGRAS.prorrogacao.novoVencimento) : vencimento;
  const podeDirigirAte = naProrrogacao
    ? parseDataISO(REGRAS.prorrogacao.toleranciaAte)
    : somarDias(vencimento, REGRAS.toleranciaDias);

  const diasParaVencer = diferencaDias(hoje, vencimento);
  const diasParaLimite = diferencaDias(hoje, podeDirigirAte);
  // Marco de 5 anos por data civil (29/02 vira 28/02 no ano sem bissexto),
  // nunca aproximacao por 365.25 (auditoria quintupla 17/12).
  const marcoCurso = new Date(Date.UTC(
    vencimento.getUTCFullYear() + REGRAS.cursoAtualizacao.anosVencida,
    vencimento.getUTCMonth(), vencimento.getUTCDate()));
  if (marcoCurso.getUTCMonth() !== vencimento.getUTCMonth()) marcoCurso.setUTCDate(0);

  let status;
  if (suspenso) status = 'suspenso';
  else if (hoje > podeDirigirAte) status = 'vencida-gravissima';
  else if (hoje > vencimentoEfetivo) status = 'tolerancia';
  else if (naProrrogacao && hoje > vencimento) status = 'prorrogada';
  else if (diasParaVencer <= 30) status = 'vencendo';
  else status = 'vigente';

  const exames = [
    {
      id: 'medico',
      titulo: 'Exame de aptidão física e mental',
      detalhe: bomCondutor
        ? 'Obrigatório mesmo para Bom Condutor: a Lei nº 15.428/2026 acabou com a dispensa na renovação simplificada. Sem exame aprovado, não há CNH nova.'
        : 'Obrigatório para todo mundo na renovação, com médico perito examinador autorizado.',
      fonte: REGRAS.exameMedico.fonte,
      dataFonte: REGRAS.exameMedico.dataFonte,
    },
  ];
  if (remunerada) {
    exames.push({
      id: 'psicologica',
      titulo: 'Avaliação psicológica',
      detalhe: 'Exigida porque você exerce atividade remunerada ao veículo (a observação precisa constar na CNH).',
      fonte: REGRAS.psicologica.fonte,
      dataFonte: REGRAS.psicologica.dataFonte,
    });
  }
  if (REGRAS.toxicologico.categorias.includes(entrada.categoria)) {
    exames.push({
      id: 'toxicologico',
      titulo: 'Exame toxicológico',
      detalhe: `Exigido para a categoria ${entrada.categoria}, com resultado negativo e janela de detecção válida na renovação.`,
      fonte: REGRAS.toxicologico.fonte,
      dataFonte: REGRAS.toxicologico.dataFonte,
    });
  }
  const precisaCurso = hoje > marcoCurso;
  if (precisaCurso) {
    exames.push({
      id: 'curso',
      titulo: 'Curso de atualização ou prova teórica',
      detalhe: 'Sua CNH está vencida há mais de 5 anos: além dos exames, o Detran exige curso de atualização (15 horas-aula) ou prova teórica de atualização.',
      fonte: REGRAS.cursoAtualizacao.fonte,
      dataFonte: REGRAS.cursoAtualizacao.dataFonte,
    });
  }

  const idsCusto = new Set(['taxa-detran', 'medico', ...exames.map((e) => e.id)]);
  const custos = CUSTOS.filter((c) => idsCusto.has(c.id));
  const custoMin = custos.reduce((s, c) => s + c.min, 0);
  const custoMax = custos.reduce((s, c) => s + c.max, 0);

  const nomeUf = UFS.find(([uf]) => uf === entrada.uf)[1];
  const roteiro = montarRoteiro({ entrada, nomeUf, status, bomCondutor, exames, precisaCurso });

  return {
    ok: true,
    status,
    naProrrogacao,
    vencimento,
    vencimentoEfetivo,
    podeDirigirAte,
    diasParaVencer,
    diasParaLimite,
    validadeNovaAnos: validadeAnos(idade),
    exames,
    custos,
    custoMin,
    custoMax,
    roteiro,
    alertas: montarAlertas({ status, bomCondutor, idade }),
  };
}

function montarRoteiro({ entrada, nomeUf, status, bomCondutor, exames, precisaCurso }) {
  const passos = [];
  if (status === 'suspenso') {
    passos.push('Com o direito de dirigir suspenso ou cassado, a prorrogação não vale e renovar não libera dirigir: resolva primeiro a suspensão/cassação no Detran e só depois renove.');
  }
  passos.push(`Abra o site oficial do Detran de ${nomeUf} (${entrada.uf}) — digite o endereço você mesmo ou chegue pelo portal gov.br, nunca por link de mensagem. Procure "Renovação de CNH" e inicie o processo na UF da sua habilitação.`);
  if (bomCondutor) {
    passos.push('Como Bom Condutor (RNPC), confira no aplicativo CNH do Brasil ou no Portal de Serviços da Senatran se a renovação simplificada aparece para você — ela dispensa etapas, mas NÃO dispensa o exame médico.');
  }
  for (const exame of exames) {
    if (exame.id === 'curso') continue;
    passos.push(`Agende e faça: ${exame.titulo.toLowerCase()} em clínica/laboratório credenciado indicado pelo Detran-${entrada.uf}. Guarde o comprovante.`);
  }
  if (precisaCurso) {
    passos.push('Faça o curso de atualização em centro de formação credenciado (ou a prova teórica, se o Detran oferecer a opção) e guarde o certificado.');
  }
  passos.push('Pague somente a guia oficial emitida pelo Detran (boleto/DAE com o órgão como beneficiário). Guia enviada por WhatsApp, Pix para pessoa física ou "taxa de urgência" é golpe.');
  passos.push('Compareça à coleta de foto/biometria se o Detran pedir (muitos reaproveitam a biometria) e acompanhe a emissão: a CNH digital aparece no aplicativo CNH do Brasil antes de a física chegar.');
  passos.push('Confira a nova validade no documento digital: ela segue a sua faixa etária e pode vir menor se o médico recomendar.');
  return passos;
}

function montarAlertas({ status, bomCondutor, idade }) {
  const alertas = [
    'Taxa falsa: o Detran não manda link de pagamento por WhatsApp, SMS ou rede social, e não cobra Pix para "liberar", "agilizar" ou "garantir" a renovação. Pagamento só pela guia oficial gerada no site do Detran da sua UF.',
    'Despachante não é obrigatório: você pode fazer todo o processo direto no Detran. Se contratar um, confira o registro e nunca entregue sua senha gov.br.',
  ];
  if (status === 'vencida-gravissima') {
    alertas.unshift(`Não dirija: vencida há mais de 30 dias, a infração é gravíssima — multa de R$ 293,47, 7 pontos e retenção do veículo até apresentar condutor habilitado (${REGRAS.infracao.fonte}).`);
  }
  if (bomCondutor && idade >= 70) {
    alertas.push('A renovação automática do Bom Condutor tem restrições (por exemplo, idade e validade reduzida por recomendação médica): confirme sua elegibilidade no aplicativo CNH do Brasil antes de contar com ela.');
  }
  return alertas;
}

export const ROTULOS_STATUS = {
  vigente: 'CNH vigente',
  vencendo: 'Vencendo em breve',
  prorrogada: 'Na prorrogação do Contran',
  tolerancia: 'Na tolerância de 30 dias',
  'vencida-gravissima': 'Vencida: não dirija',
  suspenso: 'Direito de dirigir suspenso/cassado',
};
