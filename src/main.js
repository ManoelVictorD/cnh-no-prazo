// main.js — fiação da interface do CNH no Prazo.
// Tudo local: nenhuma requisição de rede com dado do usuário, nenhum
// analytics, nenhuma telemetria. O service worker só cacheia o shell.

import { avaliar } from './lib/regras.js';
import { UFS } from './lib/dados.js';
import { lerParametros } from './lib/validators.js';
import { lerCasos, salvarCaso, apagarCaso, exportarCasos, importarCasos } from './lib/store.js';
import { montarRelatorio } from './lib/relatorio.js';
import { montarResultado, montarVazio, montarErro, montarSalvos, montarCarregando } from './ui.js';

const $ = (id) => /** @type {HTMLInputElement} */ (document.getElementById(id));
const params = lerParametros(window.location.search);

function hojeISO() {
  // Data real do aparelho, sempre: nenhum parâmetro de URL muda o
  // veredito jurídico (auditoria 17/12).
  const agora = new Date();
  const local = new Date(agora.getTime() - agora.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function toast(mensagem) {
  const caixa = $('toast');
  caixa.textContent = mensagem;
  caixa.classList.add('visivel');
  window.setTimeout(() => caixa.classList.remove('visivel'), 3200);
}

let ultimaConsulta = null;

function lerFormulario() {
  return {
    vencimento: $('vencimento').value,
    categoria: $('categoria').value,
    idade: Number($('idade').value),
    uf: $('uf').value,
    remunerada: $('remunerada').checked,
    bomCondutor: $('bom-condutor').checked,
    suspenso: $('suspenso').checked,
  };
}

function preencherFormulario(entrada) {
  $('vencimento').value = entrada.vencimento;
  $('categoria').value = entrada.categoria;
  $('idade').value = String(entrada.idade);
  $('uf').value = entrada.uf;
  $('remunerada').checked = entrada.remunerada;
  $('bom-condutor').checked = entrada.bomCondutor;
  $('suspenso').checked = entrada.suspenso;
}

function consultar(entrada) {
  const destino = $('resultado');
  const resultado = avaliar(entrada, hojeISO());
  destino.replaceChildren();
  if (!resultado.ok) {
    destino.append(montarErro(document, resultado.erros));
    ultimaConsulta = null;
    return;
  }
  ultimaConsulta = { entrada, resultado };
  destino.append(montarResultado(document, entrada, resultado, {
    onSalvar: () => {
      const rotulo = `CNH ${entrada.categoria} · ${entrada.uf} · validade ${entrada.vencimento.split('-').reverse().join('/')}`;
      const r = salvarCaso(window.localStorage, {
        id: `caso-${Date.now()}`,
        rotulo,
        salvoEm: new Date().toISOString(),
        entrada,
      });
      if (r.ok) {
        renderizarSalvos();
        toast('Consulta salva neste aparelho.');
      } else {
        mostrarErroSalvos(r.erro);
      }
    },
    onCopiar: async () => {
      try {
        await navigator.clipboard.writeText(montarRelatorio(entrada, resultado));
        toast('Resumo copiado.');
      } catch {
        toast('Não consegui copiar automaticamente — use Imprimir / PDF.');
      }
    },
    onImprimir: () => window.print(),
  }));
}

function mostrarErroSalvos(mensagem) {
  const caixa = $('erro-salvos');
  caixa.textContent = mensagem;
  caixa.hidden = !mensagem;
}

function renderizarSalvos() {
  const destino = $('lista-salvos');
  destino.replaceChildren(montarSalvos(document, lerCasos(window.localStorage), {
    onAbrir: (caso) => {
      preencherFormulario(caso.entrada);
      consultar(caso.entrada);
      document.getElementById('consultar').scrollIntoView({ behavior: 'smooth' });
    },
    onApagar: (caso) => {
      const r = apagarCaso(window.localStorage, caso.id);
      if (r.ok) {
        renderizarSalvos();
        toast('Consulta apagada deste aparelho.');
      } else {
        mostrarErroSalvos(r.erro);
      }
    },
  }));
}

function iniciar() {
  const selectUf = $('uf');
  const vazio = document.createElement('option');
  vazio.value = '';
  vazio.textContent = 'Escolha…';
  selectUf.append(vazio);
  for (const [uf, nome] of UFS) {
    const opcao = document.createElement('option');
    opcao.value = uf;
    opcao.textContent = `${nome} (${uf})`;
    selectUf.append(opcao);
  }

  $('resultado').replaceChildren(montarVazio(document));
  $('resultado').setAttribute('aria-busy', 'false');
  renderizarSalvos();

  $('form-consulta').addEventListener('submit', (evento) => {
    evento.preventDefault();
    consultar(lerFormulario());
  });

  $('botao-exemplo').addEventListener('click', () => {
    const exemplo = {
      vencimento: '2026-10-20', categoria: 'D', idade: 54, uf: 'MG',
      remunerada: true, bomCondutor: true, suspenso: false,
    };
    preencherFormulario(exemplo);
    consultar(exemplo);
  });

  $('exportar').addEventListener('click', () => {
    const blob = new Blob([exportarCasos(lerCasos(window.localStorage))], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'cnh-no-prazo-salvos.json';
    link.click();
    URL.revokeObjectURL(url);
  });

  $('importar').addEventListener('change', async (evento) => {
    const arquivo = /** @type {HTMLInputElement} */ (evento.target).files?.[0];
    if (!arquivo) return;
    const lista = $('lista-salvos');
    if (arquivo.size > 200000) {
      mostrarErroSalvos('Arquivo grande demais para importar (limite de 200 mil caracteres).');
      /** @type {HTMLInputElement} */ (evento.target).value = '';
      return;
    }
    lista.setAttribute('aria-busy', 'true');
    lista.replaceChildren(montarCarregando(document, 'Carregando consultas importadas…'));
    const texto = await arquivo.text();
    const r = importarCasos(texto);
    lista.setAttribute('aria-busy', 'false');
    if (!r.ok) {
      mostrarErroSalvos(r.erro);
      renderizarSalvos();
      return;
    }
    mostrarErroSalvos('');
    for (const caso of r.casos) salvarCaso(window.localStorage, caso);
    renderizarSalvos();
    toast('Consultas importadas para este aparelho.');
    /** @type {HTMLInputElement} */ (evento.target).value = '';
  });

  if (params.exemplo) $('botao-exemplo').click();

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Offline é melhoria, não requisito: sem SW o app segue íntegro.
    });
  }
}

iniciar();
