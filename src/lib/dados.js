// dados.js — regras, fontes e faixas de custo do CNH no Prazo.
//
// Cada regra carrega fonte e data (conferidas em 17/12/2026). O campo
// `validoAte` é a marca de frescor: o teste de frescor (tests/frescor)
// FALHA quando a data passa, obrigando reconferir as fontes antes de
// qualquer nova publicação — dado vencido nunca é exibido como atual.

export const FRESCOR = {
  atualizadoEm: '2026-12-17',
  // A tolerância da prorrogação termina em 08/01/2027; depois disso a
  // regra histórica muda de papel e as fontes precisam ser reconferidas.
  validoAte: '2027-01-08',
};

export const REGRAS = {
  prorrogacao: {
    inicio: '2026-06-05',
    fim: '2026-12-08',
    novoVencimento: '2026-12-09',
    toleranciaAte: '2027-01-08',
    fonte: 'Deliberação Contran nº 279/2026, confirmada pela Resolução Contran nº 1.033/2026',
    dataFonte: '2026-12-09',
  },
  toleranciaDias: 30,
  infracao: {
    multa: 293.47,
    pontos: 7,
    fonte: 'CTB, art. 162, V — dirigir com a CNH vencida há mais de 30 dias',
    dataFonte: '2026-12-15',
  },
  exameMedico: {
    fonte: 'Lei nº 15.428/2026 — exame de aptidão física e mental obrigatório mesmo na renovação simplificada do Bom Condutor (RNPC)',
    dataFonte: '2026-12-09',
  },
  psicologica: {
    fonte: 'CTB, art. 147, § 3º — avaliação psicológica para atividade remunerada ao veículo',
    dataFonte: '2026-12-15',
  },
  toxicologico: {
    categorias: ['C', 'D', 'E'],
    fonte: 'CTB, art. 148-A — exame toxicológico para categorias C, D e E',
    dataFonte: '2026-12-09',
  },
  validadePorIdade: {
    fonte: 'CTB, art. 147, § 2º (Lei nº 14.071/2020) — periodicidade do exame por idade; o médico pode reduzir',
    dataFonte: '2026-12-15',
  },
  cursoAtualizacao: {
    anosVencida: 5,
    fonte: 'Resolução Contran nº 789/2020 e prática dos Detrans — CNH vencida há mais de 5 anos exige curso de atualização ou prova teórica',
    dataFonte: '2026-12-15',
  },
};

// Faixas ESTIMADAS de custo (não são tabela oficial): variam por UF e
// clínica. Servem para orçar e para desconfiar de cobrança muito fora
// da faixa. O valor que vale é o da guia oficial do Detran da UF.
export const CUSTOS = [
  { id: 'taxa-detran', rotulo: 'Taxa do Detran (emissão/renovação)', min: 80, max: 220, sempre: true },
  { id: 'medico', rotulo: 'Exame de aptidão física e mental', min: 100, max: 250, sempre: true },
  { id: 'psicologica', rotulo: 'Avaliação psicológica (atividade remunerada)', min: 100, max: 250, sempre: false },
  { id: 'toxicologico', rotulo: 'Exame toxicológico (categorias C, D e E)', min: 100, max: 250, sempre: false },
  { id: 'curso', rotulo: 'Curso de atualização (vencida há mais de 5 anos)', min: 250, max: 300, sempre: false },
];

export const UFS = [
  ['AC', 'Acre'], ['AL', 'Alagoas'], ['AP', 'Amapá'], ['AM', 'Amazonas'],
  ['BA', 'Bahia'], ['CE', 'Ceará'], ['DF', 'Distrito Federal'], ['ES', 'Espírito Santo'],
  ['GO', 'Goiás'], ['MA', 'Maranhão'], ['MT', 'Mato Grosso'], ['MS', 'Mato Grosso do Sul'],
  ['MG', 'Minas Gerais'], ['PA', 'Pará'], ['PB', 'Paraíba'], ['PR', 'Paraná'],
  ['PE', 'Pernambuco'], ['PI', 'Piauí'], ['RJ', 'Rio de Janeiro'], ['RN', 'Rio Grande do Norte'],
  ['RS', 'Rio Grande do Sul'], ['RO', 'Rondônia'], ['RR', 'Roraima'], ['SC', 'Santa Catarina'],
  ['SP', 'São Paulo'], ['SE', 'Sergipe'], ['TO', 'Tocantins'],
];

export const CATEGORIAS = ['ACC', 'A', 'B', 'AB', 'C', 'D', 'E'];
