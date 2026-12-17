// fuzz.mjs — fuzzing das funções puras (baseline A46), seed fixo.
// Invariantes: entrada qualquer nunca lança exceção; resultado ok
// sempre tem podeDirigirAte >= vencimento e custoMin <= custoMax;
// suspenso nunca pode dirigir (status suspenso); prorrogação só
// dentro da janela oficial.

import { avaliar } from '../src/lib/regras.js';
import { normalizarEntrada } from '../src/lib/validators.js';
import { importarCasos as importar } from '../src/lib/store.js';

let seed = 20261217;
function aleatorio() {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
}
const escolher = (lista) => lista[Math.floor(aleatorio() * lista.length)];

const categorias = ['ACC', 'A', 'B', 'AB', 'C', 'D', 'E', 'Z', '', null, 42];
const ufs = ['MG', 'SP', 'TO', 'XX', '', null];
const ITERACOES = 4000;

for (let i = 0; i < ITERACOES; i++) {
  const ano = 1995 + Math.floor(aleatorio() * 45);
  const mes = String(1 + Math.floor(aleatorio() * 12)).padStart(2, '0');
  const dia = String(1 + Math.floor(aleatorio() * 31)).padStart(2, '0');
  const entrada = {
    vencimento: escolher([`${ano}-${mes}-${dia}`, 'lixo', '', null, '2026-10-20']),
    categoria: escolher(categorias),
    idade: escolher([18, 40, 54, 70, 110, 12, 200, NaN, 'x']),
    uf: escolher(ufs),
    remunerada: aleatorio() > 0.5,
    bomCondutor: aleatorio() > 0.5,
    suspenso: aleatorio() > 0.8,
  };
  const r = avaliar(entrada, '2026-12-17');
  if (r.ok) {
    if (r.podeDirigirAte < r.vencimento) throw new Error(`invariante: limite antes do vencimento (${JSON.stringify(entrada)})`);
    if (r.custoMin > r.custoMax) throw new Error('invariante: custoMin > custoMax');
    if (entrada.suspenso && r.status !== 'suspenso') throw new Error('invariante: suspenso sem status suspenso');
    if (r.naProrrogacao && (entrada.vencimento < '2026-06-05' || entrada.vencimento > '2026-12-08')) {
      throw new Error('invariante: prorrogação fora da janela');
    }
    if (!r.exames.some((e) => e.id === 'medico')) throw new Error('invariante: exame médico ausente');
  }
  normalizarEntrada(entrada);
  importar(JSON.stringify({ app: 'cnh-no-prazo', casos: [{ entrada }] }));
}

console.log(`Fuzz OK: ${ITERACOES} iterações, invariantes mantidas.`);
