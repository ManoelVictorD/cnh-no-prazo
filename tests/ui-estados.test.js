// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import { montarResultado, montarVazio, montarErro, montarSalvos, montarCarregando } from '../src/ui.js';
import { avaliar } from '../src/lib/regras.js';

const entrada = { vencimento: '2026-10-20', categoria: 'D', idade: 54, uf: 'MG', remunerada: true, bomCondutor: true, suspenso: false };

describe('estados da interface (A95)', () => {
  it('sucesso: placa do veredito, linha do tempo, exames, custo e roteiro', () => {
    const node = montarResultado(document, entrada, avaliar(entrada, '2026-12-17'));
    expect(node.dataset.estado).toBe('sucesso');
    expect(node.textContent).toContain('Pode dirigir até 08/01/2027');
    expect(node.querySelectorAll('.marco')).toHaveLength(4);
    expect(node.textContent).toContain('Avaliação psicológica');
    expect(node.textContent).toContain('Roteiro no Detran-MG');
  });

  it('carregando: skeleton com aria-busy e role status, sem salto', () => {
    const node = montarCarregando(document, 'Carregando consultas importadas…');
    expect(node.dataset.estado).toBe('carregando');
    expect(node.getAttribute('aria-busy')).toBe('true');
    expect(node.getAttribute('role')).toBe('status');
    expect(node.querySelector('.skeleton-placa')).not.toBeNull();
    expect(node.textContent).toContain('Carregando');
  });

  it('vazio e erro têm estado próprio e próxima ação', () => {
    expect(montarVazio(document).dataset.estado).toBe('vazio');
    const erro = montarErro(document, ['Informe a data.']);
    expect(erro.dataset.estado).toBe('erro');
    expect(erro.getAttribute('role')).toBe('alert');
  });

  it('salvos: vazio, lista longa e texto extremo sem quebrar', () => {
    expect(montarSalvos(document, []).dataset.estado).toBe('vazio');
    const casos = Array.from({ length: 20 }, (_, i) => ({
      id: `c${i}`,
      rotulo: 'X'.repeat(80),
      entrada,
    }));
    const lista = montarSalvos(document, casos, { onAbrir: vi.fn(), onApagar: vi.fn() });
    expect(lista.querySelectorAll('.salvo')).toHaveLength(20);
  });

  it('payload de XSS em rótulo salvo vira texto, nunca elemento', () => {
    const payload = '<img src=x onerror=alert(1)>';
    const lista = montarSalvos(document, [{ id: 'x', rotulo: payload, entrada }]);
    expect(lista.querySelector('img')).toBeNull();
    expect(lista.textContent).toContain(payload);
  });

  it('botões do resultado chamam os callbacks', () => {
    const onSalvar = vi.fn();
    const node = montarResultado(document, entrada, avaliar(entrada, '2026-12-17'), { onSalvar });
    const botoes = [...node.querySelectorAll('button')];
    botoes.find((b) => b.textContent.includes('Salvar')).click();
    expect(onSalvar).toHaveBeenCalledOnce();
  });
});
