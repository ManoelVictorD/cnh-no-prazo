// validators.js — validação e saneamento de tudo que entra de fora
// (formulário, URL, arquivo importado, armazenamento local).
// Princípio (baseline A9/A10): dado ruim vira erro legível, nunca
// exceção nem tela quebrada.

import { validarEntrada } from './regras.js';
import { CATEGORIAS, UFS } from './dados.js';

const MAX_TEXTO = 120;

export function textoSeguro(valor, max = MAX_TEXTO) {
  if (typeof valor !== 'string') return '';
  return valor.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, max);
}

// Normaliza um objeto qualquer para o formato de entrada conhecido,
// descartando chaves extras e forçando tipos. Retorna null se a forma
// for irrecuperável.
export function normalizarEntrada(bruto) {
  if (!bruto || typeof bruto !== 'object' || Array.isArray(bruto)) return null;
  const entrada = {
    vencimento: textoSeguro(bruto.vencimento, 10),
    categoria: CATEGORIAS.includes(bruto.categoria) ? bruto.categoria : '',
    idade: Number.isInteger(Number(bruto.idade)) ? Number(bruto.idade) : NaN,
    remunerada: bruto.remunerada === true,
    bomCondutor: bruto.bomCondutor === true,
    suspenso: bruto.suspenso === true,
    uf: UFS.some(([uf]) => uf === bruto.uf) ? bruto.uf : '',
  };
  return validarEntrada(entrada).length === 0 ? entrada : null;
}

// Parâmetros de URL aceitos: SÓ exemplo=1. A data de referência do
// veredito jurídico é sempre a data real do aparelho — parâmetro
// ?hoje= foi REMOVIDO (auditoria 17/12): link montado por terceiro
// não pode forjar "pode dirigir" mudando a data em silêncio. Os gates
// visuais fixam a data no navegador de teste (scripts/navegador.mjs),
// nunca por URL em produção.
export function lerParametros(busca) {
  const params = new URLSearchParams(typeof busca === 'string' ? busca : '');
  return { exemplo: params.get('exemplo') === '1' };
}
