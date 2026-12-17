import { describe, it, expect } from 'vitest';
import { FRESCOR, REGRAS } from '../src/lib/dados.js';
import { parseDataISO } from '../src/lib/regras.js';

// Frescor de dados (baseline A86): as regras têm fonte, data de
// conferência e validade. Quando a validade passa, este teste FALHA
// de propósito — é o alarme para reconferir as fontes oficiais antes
// de publicar qualquer coisa nova. Não "conserte" empurrando a data
// sem reconferir.
describe('frescor das regras', () => {
  it('toda regra tem fonte e data de conferência', () => {
    for (const regra of [REGRAS.prorrogacao, REGRAS.infracao, REGRAS.exameMedico, REGRAS.psicologica, REGRAS.toxicologico, REGRAS.validadePorIdade, REGRAS.cursoAtualizacao]) {
      expect(regra.fonte.length).toBeGreaterThan(10);
      expect(parseDataISO(regra.dataFonte)).not.toBeNull();
    }
  });

  it('as regras ainda estão dentro da validade declarada', () => {
    const hoje = new Date();
    const hojeISO = hoje.toISOString().slice(0, 10);
    expect(
      hojeISO <= FRESCOR.validoAte,
      `Regras vencidas em ${FRESCOR.validoAte}: reconferir fontes (Contran/CTB/Detran) e atualizar dados.js antes de publicar.`,
    ).toBe(true);
  });
});
