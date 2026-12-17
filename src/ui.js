// ui.js — construção do DOM do resultado e dos salvos.
// Só createElement + textContent: nenhum innerHTML, nenhum dado do
// usuário vira marcação (baseline A9; payload <img onerror> é texto).

import { formatarData, ROTULOS_STATUS } from './lib/regras.js';
import { moeda } from './lib/relatorio.js';

function el(doc, tag, classe, texto) {
  const node = doc.createElement(tag);
  if (classe) node.className = classe;
  if (texto != null) node.textContent = texto;
  return node;
}

const CLASSE_STATUS = {
  vigente: 'veredito-ok',
  vencendo: 'veredito-atencao',
  prorrogada: 'veredito-atencao',
  tolerancia: 'veredito-atencao',
  'vencida-gravissima': 'veredito-perigo',
  suspenso: 'veredito-perigo',
};

export function montarResultado(doc, entrada, resultado, callbacks = {}) {
  const raiz = el(doc, 'div', 'resultado');
  raiz.dataset.estado = 'sucesso';

  const placa = el(doc, 'div', `placa-veredito ${CLASSE_STATUS[resultado.status]}`);
  placa.append(el(doc, 'p', 'placa-kicker', ROTULOS_STATUS[resultado.status]));
  const titulo = resultado.status === 'suspenso'
    ? 'Você não pode dirigir agora'
    : resultado.diasParaLimite >= 0
      ? `Pode dirigir até ${formatarData(resultado.podeDirigirAte)}`
      : `O limite passou em ${formatarData(resultado.podeDirigirAte)}`;
  placa.append(el(doc, 'h3', 'veredito-titulo', titulo));
  const detalhe = resultado.status === 'suspenso'
    ? 'Com o direito suspenso ou cassado, nem a prorrogação nem a tolerância liberam dirigir. Resolva a suspensão/cassação primeiro.'
    : resultado.diasParaLimite >= 0
      ? `Faltam ${resultado.diasParaLimite} dia(s) para o limite. Depois dele, dirigir vira infração gravíssima: R$ 293,47, 7 pontos e retenção do veículo.`
      : `Há ${-resultado.diasParaLimite} dia(s) dirigir já é infração gravíssima: R$ 293,47, 7 pontos e retenção do veículo. Renove antes de voltar ao volante.`;
  placa.append(el(doc, 'p', 'veredito-detalhe', detalhe));
  raiz.append(placa);

  // Linha do tempo vertical da janela (identidade do projeto).
  const linha = el(doc, 'ol', 'linha-tempo');
  const marcos = [
    ['Validade impressa', formatarData(resultado.vencimento)],
  ];
  if (resultado.naProrrogacao) {
    marcos.push(['Vencimento pela prorrogação (Contran 279/2026)', formatarData(resultado.vencimentoEfetivo)]);
  }
  marcos.push(['Último dia para dirigir sem a infração', formatarData(resultado.podeDirigirAte)]);
  marcos.push(['Validade provável da nova CNH', `até ${resultado.validadeNovaAnos} anos pela sua idade (o médico pode reduzir)`]);
  for (const [rotulo, valor] of marcos) {
    const item = el(doc, 'li', 'marco');
    item.append(el(doc, 'span', 'marco-rotulo', rotulo), el(doc, 'strong', 'marco-valor', valor));
    linha.append(item);
  }
  raiz.append(linha);

  raiz.append(el(doc, 'h3', 'subtitulo', 'Exames e exigências da sua renovação'));
  const listaExames = el(doc, 'ul', 'exames');
  for (const exame of resultado.exames) {
    const item = el(doc, 'li', 'exame');
    item.append(
      el(doc, 'strong', null, exame.titulo),
      el(doc, 'p', null, exame.detalhe),
      el(doc, 'p', 'fonte-regra', `${exame.fonte} · conferido em ${exame.dataFonte.split('-').reverse().join('/')}`),
    );
    listaExames.append(item);
  }
  raiz.append(listaExames);

  raiz.append(el(doc, 'h3', 'subtitulo', 'Quanto deve custar (faixa estimada)'));
  const tabela = el(doc, 'ul', 'custos');
  for (const custo of resultado.custos) {
    const item = el(doc, 'li', 'custo');
    item.append(el(doc, 'span', null, custo.rotulo), el(doc, 'strong', null, `${moeda(custo.min)} a ${moeda(custo.max)}`));
    tabela.append(item);
  }
  const total = el(doc, 'li', 'custo custo-total');
  total.append(el(doc, 'span', null, 'Total estimado'), el(doc, 'strong', null, `${moeda(resultado.custoMin)} a ${moeda(resultado.custoMax)}`));
  tabela.append(total);
  raiz.append(tabela);
  raiz.append(el(doc, 'p', 'ajuda', `Faixas estimadas para orçar e desconfiar de cobrança fora do padrão — o valor que vale é o da guia oficial do Detran-${entrada.uf}.`));

  raiz.append(el(doc, 'h3', 'subtitulo', `Roteiro no Detran-${entrada.uf}`));
  const roteiro = el(doc, 'ol', 'roteiro');
  for (const passo of resultado.roteiro) roteiro.append(el(doc, 'li', null, passo));
  raiz.append(roteiro);

  const alertas = el(doc, 'div', 'alertas');
  alertas.append(el(doc, 'h3', 'subtitulo', 'Antes de pagar qualquer coisa'));
  const listaAlertas = el(doc, 'ul', null);
  for (const alerta of resultado.alertas) listaAlertas.append(el(doc, 'li', null, alerta));
  alertas.append(listaAlertas);
  raiz.append(alertas);

  const acoes = el(doc, 'div', 'acoes-resultado');
  const btnSalvar = el(doc, 'button', 'botao-secundario', 'Salvar esta consulta');
  btnSalvar.type = 'button';
  btnSalvar.addEventListener('click', () => callbacks.onSalvar?.());
  const btnCopiar = el(doc, 'button', 'botao-secundario', 'Copiar resumo');
  btnCopiar.type = 'button';
  btnCopiar.addEventListener('click', () => callbacks.onCopiar?.());
  const btnImprimir = el(doc, 'button', 'botao-secundario', 'Imprimir / PDF');
  btnImprimir.type = 'button';
  btnImprimir.addEventListener('click', () => callbacks.onImprimir?.());
  acoes.append(btnSalvar, btnCopiar, btnImprimir);
  raiz.append(acoes);
  return raiz;
}

export function montarCarregando(doc, mensagem = 'Carregando…') {
  const caixa = el(doc, 'div', 'estado-carregando');
  caixa.dataset.estado = 'carregando';
  caixa.setAttribute('aria-busy', 'true');
  caixa.setAttribute('role', 'status');
  const barra = el(doc, 'div', 'skeleton skeleton-placa');
  barra.setAttribute('aria-hidden', 'true');
  caixa.append(barra, el(doc, 'p', null, mensagem));
  return caixa;
}

export function montarVazio(doc) {
  const caixa = el(doc, 'div', 'estado-vazio');
  caixa.dataset.estado = 'vazio';
  caixa.append(
    el(doc, 'p', null, 'Nenhuma consulta ainda. Preencha a validade impressa, a categoria, a idade e a UF — o veredito aparece aqui, com exames, custo e roteiro.'),
  );
  return caixa;
}

export function montarErro(doc, mensagens) {
  const caixa = el(doc, 'div', 'estado-erro');
  caixa.dataset.estado = 'erro';
  caixa.setAttribute('role', 'alert');
  caixa.append(el(doc, 'p', null, 'Confira o preenchimento:'));
  const lista = el(doc, 'ul', null);
  for (const m of mensagens) lista.append(el(doc, 'li', null, m));
  caixa.append(lista);
  return caixa;
}

export function montarSalvos(doc, casos, callbacks = {}) {
  if (!casos.length) {
    const vazio = el(doc, 'p', 'estado-vazio', 'Nada salvo ainda. Faça uma consulta e toque em “Salvar esta consulta”.');
    vazio.dataset.estado = 'vazio';
    return vazio;
  }
  const lista = el(doc, 'ul', 'salvos');
  for (const caso of casos) {
    const item = el(doc, 'li', 'salvo');
    const texto = el(doc, 'span', 'salvo-texto', `${caso.rotulo} — categoria ${caso.entrada.categoria}, validade ${caso.entrada.vencimento.split('-').reverse().join('/')}, ${caso.entrada.uf}`);
    const btnAbrir = el(doc, 'button', 'botao-secundario', 'Abrir');
    btnAbrir.type = 'button';
    btnAbrir.addEventListener('click', () => callbacks.onAbrir?.(caso));
    const btnApagar = el(doc, 'button', 'botao-secundario', 'Apagar');
    btnApagar.type = 'button';
    btnApagar.addEventListener('click', () => callbacks.onApagar?.(caso));
    item.append(texto, btnAbrir, btnApagar);
    lista.append(item);
  }
  return lista;
}
