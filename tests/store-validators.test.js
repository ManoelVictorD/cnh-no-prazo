import { describe, it, expect } from 'vitest';
import { lerCasos, salvarCaso, apagarCaso, exportarCasos, importarCasos, CHAVE } from '../src/lib/store.js';
import { normalizarEntrada, textoSeguro, lerParametros } from '../src/lib/validators.js';
import { montarRelatorio, moeda } from '../src/lib/relatorio.js';
import { avaliar } from '../src/lib/regras.js';

function storageFalso(inicial = {}) {
  const mapa = new Map(Object.entries(inicial));
  return {
    getItem: (k) => mapa.get(k) ?? null,
    setItem: (k, v) => mapa.set(k, v),
    mapa,
  };
}

const entrada = { vencimento: '2026-10-20', categoria: 'D', idade: 54, uf: 'MG', remunerada: true, bomCondutor: true, suspenso: false };

describe('store local', () => {
  it('salva, lê e apaga', () => {
    const s = storageFalso();
    expect(salvarCaso(s, { id: 'a', rotulo: 'Eu', salvoEm: '2026-12-17', entrada }).ok).toBe(true);
    expect(lerCasos(s)).toHaveLength(1);
    expect(apagarCaso(s, 'a').casos).toHaveLength(0);
  });

  it('dado corrompido vira lista vazia, nunca exceção', () => {
    expect(lerCasos(storageFalso({ [CHAVE]: '{quebrado' }))).toEqual([]);
    expect(lerCasos(storageFalso({ [CHAVE]: '{"x":1}' }))).toEqual([]);
    expect(lerCasos(storageFalso({ [CHAVE]: '[{"entrada":{"vencimento":"x"}}]' }))).toEqual([]);
  });

  it('exporta e importa de volta; rejeita arquivo estranho', () => {
    const s = storageFalso();
    salvarCaso(s, { id: 'a', rotulo: 'Eu', salvoEm: '', entrada });
    const texto = exportarCasos(lerCasos(s));
    const r = importarCasos(texto);
    expect(r.ok).toBe(true);
    expect(r.casos[0].entrada.categoria).toBe('D');
    expect(importarCasos('{"app":"outro","casos":[]}').ok).toBe(false);
    expect(importarCasos('não é json').ok).toBe(false);
    expect(importarCasos('x'.repeat(200001)).ok).toBe(false);
  });

  it('storage que lança vira erro legível', () => {
    const s = { getItem: () => null, setItem: () => { throw new Error('cheio'); } };
    expect(salvarCaso(s, { id: 'a', rotulo: '', salvoEm: '', entrada }).ok).toBe(false);
  });
});

describe('validators', () => {
  it('normaliza descartando chaves extras e forçando tipos', () => {
    const r = normalizarEntrada({ ...entrada, remunerada: 'sim', extra: '<script>' });
    expect(r.remunerada).toBe(false);
    expect(r.extra).toBeUndefined();
    expect(normalizarEntrada(null)).toBeNull();
    expect(normalizarEntrada([1, 2])).toBeNull();
  });

  it('textoSeguro remove controles e corta no limite', () => {
    expect(textoSeguro('a\u0000b\u001fc')).toBe('abc');
    expect(textoSeguro('x'.repeat(500))).toHaveLength(120);
    expect(textoSeguro(42)).toBe('');
  });

  it('regressão 17/12: ?hoje= não muda o veredito — parâmetro removido, só exemplo=1', () => {
    expect(lerParametros('?exemplo=1&hoje=2026-01-01')).toEqual({ exemplo: true });
    expect(lerParametros('?hoje=2026-01-01')).toEqual({ exemplo: false });
    expect(lerParametros('?hoje=<script>')).toEqual({ exemplo: false });
    expect(lerParametros(null)).toEqual({ exemplo: false });
  });
});

describe('relatório', () => {
  it('resume veredito, exames, custo, roteiro e aviso educativo', () => {
    const resultado = avaliar(entrada, '2026-12-17');
    const texto = montarRelatorio(entrada, resultado);
    expect(texto).toContain('Pode dirigir até: 08/01/2027');
    expect(texto).toContain('Exame toxicológico');
    expect(texto).toContain('Taxa falsa');
    expect(texto).toContain('Ferramenta educativa');
    expect(montarRelatorio(entrada, { ok: false })).toBe('');
  });

  it('moeda formata em pt-BR', () => {
    expect(moeda(293.47)).toContain('293,47');
  });
});

describe('relatório — texto exato (mutantes de string)', () => {
  it('linhas principais conferem palavra por palavra', () => {
    const resultado = avaliar(entrada, '2026-12-17');
    const texto = montarRelatorio(entrada, resultado);
    expect(texto).toContain('CNH NO PRAZO — resumo da consulta');
    expect(texto).toContain('Situação: Na tolerância de 30 dias');
    expect(texto).toContain('Validade impressa: 20/10/2026 (categoria D, MG)');
    expect(texto).toContain('Prorrogação Contran 279/2026: vencimento efetivo 09/12/2026.');
    expect(texto).toContain('Pode dirigir até: 08/01/2027 (faltam 22 dia(s)).');
    expect(texto).toContain('Validade provável da nova CNH: até 5 anos pela sua idade (o médico pode reduzir).');
    expect(texto).toContain('Exames e exigências:');
    expect(texto).toContain('Custo estimado total: entre');
    expect(texto).toContain('Roteiro:');
    expect(texto).toContain('Alertas:');
    expect(texto).toContain('confirme sempre no Detran da sua UF antes de pagar qualquer guia.');
  });

  it('limite já passado usa a frase certa', () => {
    const resultado = avaliar({ ...entrada, vencimento: '2025-01-10' }, '2026-12-17');
    expect(montarRelatorio(entrada, resultado)).toContain('limite passou há');
  });
});

describe('store — limites e substituição', () => {
  it('salvar mesmo id substitui; teto de 20 casos', () => {
    const s = storageFalso();
    salvarCaso(s, { id: 'a', rotulo: 'um', salvoEm: '', entrada });
    salvarCaso(s, { id: 'a', rotulo: 'dois', salvoEm: '', entrada });
    expect(lerCasos(s)).toHaveLength(1);
    expect(lerCasos(s)[0].rotulo).toBe('dois');
    for (let i = 0; i < 25; i++) salvarCaso(s, { id: `c${i}`, rotulo: '', salvoEm: '', entrada });
    expect(lerCasos(s)).toHaveLength(20);
  });

  it('importar descarta caso inválido e mantém válido', () => {
    const r = importarCasos(JSON.stringify({ app: 'cnh-no-prazo', casos: [{ id: 'x', entrada }, { id: 'y', entrada: { vencimento: 'x' } }, null] }));
    expect(r.ok).toBe(true);
    expect(r.casos).toHaveLength(1);
    expect(importarCasos(42).ok).toBe(false);
  });

  it('apagar em storage que lança retorna erro', () => {
    const s = { getItem: () => '[]', setItem: () => { throw new Error('x'); } };
    expect(apagarCaso(s, 'a').ok).toBe(false);
  });
});

describe('validators — âncoras e limites', () => {
  it('exemplo só aceita o valor exato 1', () => {
    expect(lerParametros('?exemplo=2').exemplo).toBe(false);
    expect(lerParametros('?exemplo=1').exemplo).toBe(true);
  });

  it('normalizarEntrada rejeita categoria/uf desconhecidas', () => {
    expect(normalizarEntrada({ ...entrada, categoria: 'Z' })).toBeNull();
    expect(normalizarEntrada({ ...entrada, uf: 'XX' })).toBeNull();
    expect(normalizarEntrada('texto')).toBeNull();
  });
});

describe('regressão — auditoria quíntupla 17/12/2026 (passadas 3/4)', () => {
  it('relatório do suspenso nunca diz "pode dirigir até"', () => {
    const resultado = avaliar({ ...entrada, suspenso: true }, '2026-12-17');
    expect(resultado.status).toBe('suspenso');
    const texto = montarRelatorio({ ...entrada, suspenso: true }, resultado);
    expect(texto).toContain('Você NÃO pode dirigir agora');
    expect(texto).not.toContain('Pode dirigir até');
  });
});
