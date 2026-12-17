import { describe, it, expect } from 'vitest';
import { avaliar, parseDataISO, formatarData, somarDias, diferencaDias, validadeAnos, validarEntrada } from '../src/lib/regras.js';

const base = { vencimento: '2026-10-20', categoria: 'B', idade: 40, uf: 'MG', remunerada: false, bomCondutor: false, suspenso: false };

describe('prorrogação Contran 279/2026', () => {
  it('vencimento dentro da janela ganha tolerância até 08/01/2027', () => {
    const r = avaliar(base, '2026-12-17');
    expect(r.ok).toBe(true);
    expect(r.naProrrogacao).toBe(true);
    expect(formatarData(r.vencimentoEfetivo)).toBe('09/12/2026');
    expect(formatarData(r.podeDirigirAte)).toBe('08/01/2027');
    expect(r.status).toBe('tolerancia');
    expect(r.diasParaLimite).toBe(22);
  });

  it('bordas da janela: 05/06/2026 e 08/12/2026 entram; 04/06 e 09/12 não', () => {
    expect(avaliar({ ...base, vencimento: '2026-06-05' }, '2026-12-17').naProrrogacao).toBe(true);
    expect(avaliar({ ...base, vencimento: '2026-12-08' }, '2026-12-17').naProrrogacao).toBe(true);
    expect(avaliar({ ...base, vencimento: '2026-06-04' }, '2026-12-17').naProrrogacao).toBe(false);
    expect(avaliar({ ...base, vencimento: '2026-12-09' }, '2026-12-17').naProrrogacao).toBe(false);
  });

  it('durante a prorrogação o status é prorrogada', () => {
    expect(avaliar(base, '2026-11-01').status).toBe('prorrogada');
  });

  it('antes do vencimento nao e prorrogada: vigente/vencendo pela data real', () => {
    expect(avaliar(base, '2026-09-01').status).toBe('vigente');
    expect(avaliar(base, '2026-10-01').status).toBe('vencendo');
    expect(avaliar(base, '2026-10-21').status).toBe('prorrogada');
  });

  it('curso de atualizacao pelo marco civil de 5 anos, nao por 365.25', () => {
    const venc = { ...base, vencimento: '2021-12-17' };
    expect(avaliar(venc, '2026-12-17').exames.map((e) => e.id)).not.toContain('curso');
    expect(avaliar(venc, '2026-12-18').exames.map((e) => e.id)).toContain('curso');
    const bissexto = { ...base, vencimento: '2020-02-29' };
    expect(avaliar(bissexto, '2025-02-28').exames.map((e) => e.id)).not.toContain('curso');
    expect(avaliar(bissexto, '2025-03-01').exames.map((e) => e.id)).toContain('curso');
  });

  it('em 09/01/2027 a tolerância acabou: vencida-gravissima', () => {
    const r = avaliar(base, '2027-01-09');
    expect(r.status).toBe('vencida-gravissima');
    expect(r.alertas[0]).toContain('R$ 293,47');
  });

  it('suspenso não entra na prorrogação e não pode dirigir', () => {
    const r = avaliar({ ...base, suspenso: true }, '2026-12-17');
    expect(r.naProrrogacao).toBe(false);
    expect(r.status).toBe('suspenso');
    expect(r.roteiro[0]).toContain('suspensão');
  });
});

describe('regra geral dos 30 dias', () => {
  it('fora da prorrogação, pode dirigir até vencimento + 30 dias', () => {
    const r = avaliar({ ...base, vencimento: '2027-03-10' }, '2027-03-20');
    expect(formatarData(r.podeDirigirAte)).toBe('09/04/2027');
    expect(r.status).toBe('tolerancia');
  });

  it('no 31º dia vira gravíssima', () => {
    expect(avaliar({ ...base, vencimento: '2027-03-10' }, '2027-04-10').status).toBe('vencida-gravissima');
  });

  it('vigente e vencendo em breve', () => {
    expect(avaliar({ ...base, vencimento: '2028-01-01' }, '2026-12-17').status).toBe('vigente');
    expect(avaliar({ ...base, vencimento: '2027-01-10' }, '2026-12-17').status).toBe('vencendo');
  });
});

describe('exames por perfil', () => {
  it('médico sempre, mesmo Bom Condutor', () => {
    const r = avaliar({ ...base, bomCondutor: true }, '2026-12-17');
    expect(r.exames.map((e) => e.id)).toEqual(['medico']);
    expect(r.exames[0].detalhe).toContain('15.428');
  });

  it('remunerada soma psicológica; C/D/E soma toxicológico', () => {
    const r = avaliar({ ...base, categoria: 'D', remunerada: true }, '2026-12-17');
    expect(r.exames.map((e) => e.id)).toEqual(['medico', 'psicologica', 'toxicologico']);
    const r2 = avaliar({ ...base, categoria: 'AB', remunerada: true }, '2026-12-17');
    expect(r2.exames.map((e) => e.id)).toEqual(['medico', 'psicologica']);
  });

  it('vencida há mais de 5 anos soma curso de atualização e custo', () => {
    const r = avaliar({ ...base, vencimento: '2020-01-10' }, '2026-12-17');
    expect(r.exames.map((e) => e.id)).toContain('curso');
    expect(r.custos.map((c) => c.id)).toContain('curso');
  });

  it('custo total é a soma das faixas dos itens exigidos', () => {
    const r = avaliar({ ...base, categoria: 'E', remunerada: true }, '2026-12-17');
    expect(r.custoMin).toBe(80 + 100 + 100 + 100);
    expect(r.custoMax).toBe(220 + 250 + 250 + 250);
  });
});

describe('validade por idade', () => {
  it('faixas do art. 147, § 2º', () => {
    expect(validadeAnos(18)).toBe(10);
    expect(validadeAnos(49)).toBe(10);
    expect(validadeAnos(50)).toBe(5);
    expect(validadeAnos(69)).toBe(5);
    expect(validadeAnos(70)).toBe(3);
    expect(validadeAnos(95)).toBe(3);
  });
});

describe('validação e datas', () => {
  it('entrada inválida retorna erros legíveis, sem exceção', () => {
    const r = avaliar({ vencimento: '20/10/2026', categoria: 'Z', idade: 12, uf: 'XX' }, '2026-12-17');
    expect(r.ok).toBe(false);
    expect(r.erros.length).toBeGreaterThanOrEqual(4);
  });

  it('data inexistente (31/02) é rejeitada', () => {
    expect(parseDataISO('2026-02-31')).toBeNull();
    expect(parseDataISO('lixo')).toBeNull();
    expect(parseDataISO(null)).toBeNull();
    expect(parseDataISO('2026-02-28')).not.toBeNull();
  });

  it('somarDias e diferencaDias atravessam o ano', () => {
    const d = parseDataISO('2026-12-09');
    expect(formatarData(somarDias(d, 30))).toBe('08/01/2027');
    expect(diferencaDias(d, somarDias(d, 30))).toBe(30);
  });

  it('validarEntrada aceita ACC e rejeita idade fracionada', () => {
    expect(validarEntrada({ ...base, categoria: 'ACC' })).toEqual([]);
    expect(validarEntrada({ ...base, idade: 40.5 }).length).toBe(1);
  });

  it('roteiro cita a UF e o alerta de taxa falsa está sempre presente', () => {
    const r = avaliar({ ...base, uf: 'SP' }, '2026-12-17');
    expect(r.roteiro.join(' ')).toContain('São Paulo');
    expect(r.alertas.join(' ')).toContain('Taxa falsa');
  });

  it('Bom Condutor com 70+ recebe alerta de restrição da renovação automática', () => {
    const r = avaliar({ ...base, idade: 72, bomCondutor: true }, '2026-12-17');
    expect(r.alertas.join(' ')).toContain('restrições');
    expect(r.validadeNovaAnos).toBe(3);
  });
});

describe('roteiro e alertas — texto e ordem', () => {
  it('roteiro tem ordem: Detran, exames, guia oficial, biometria, validade', () => {
    const r = avaliar({ ...base, categoria: 'D', remunerada: true, bomCondutor: true }, '2026-12-17');
    const texto = r.roteiro.join('\n');
    expect(texto).toContain('site oficial do Detran de Minas Gerais (MG)');
    expect(texto).toContain('Bom Condutor (RNPC)');
    expect(texto).toContain('exame de aptidão física e mental');
    expect(texto).toContain('avaliação psicológica');
    expect(texto).toContain('exame toxicológico');
    expect(texto).toContain('guia oficial emitida pelo Detran');
    expect(texto).toContain('foto/biometria');
    expect(texto.indexOf('site oficial')).toBeLessThan(texto.indexOf('guia oficial'));
  });

  it('sem Bom Condutor não há passo RNPC; com curso há passo do curso', () => {
    const r = avaliar({ ...base, vencimento: '2020-01-10' }, '2026-12-17');
    expect(r.roteiro.join(' ')).not.toContain('RNPC');
    expect(r.roteiro.join(' ')).toContain('curso de atualização');
  });

  it('alertas: taxa falsa e despachante sempre; gravíssima só quando vencida', () => {
    const ok = avaliar(base, '2026-12-17');
    expect(ok.alertas).toHaveLength(2);
    expect(ok.alertas[1]).toContain('Despachante não é obrigatório');
    const vencida = avaliar({ ...base, vencimento: '2025-01-10' }, '2026-12-17');
    expect(vencida.alertas).toHaveLength(3);
    expect(vencida.alertas[0]).toContain('Não dirija');
  });

  it('diasParaVencer e anos vencida coerentes', () => {
    const r = avaliar(base, '2026-12-17');
    expect(r.diasParaVencer).toBe(-58);
    expect(r.validadeNovaAnos).toBe(10);
  });
});
