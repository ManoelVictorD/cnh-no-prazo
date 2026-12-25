// ESP-14 (ISTQB 4.2.3, 2026-12-25): tabela de decisão de avaliar.
// Condições: direito suspenso, vencimento dentro da prorrogação, hoje
// depois do limite para dirigir, atividade remunerada, categoria C, D
// ou E e vencida há mais de 5 anos. Cobertura: 8/8 colunas viáveis.
// Também prova ESP-11: trava de Host do serve local.
import { mkdtempSync, writeFileSync } from 'node:fs';
import { request } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { avaliar } from '../src/lib/regras.js';
import {
  caminhoConfinado,
  criarServidor,
  hostPermitido,
  originPermitida,
} from '../scripts/serve.mjs';

const base = {
  vencimento: '2027-06-01',
  categoria: 'B',
  idade: 40,
  remunerada: false,
  bomCondutor: false,
  suspenso: false,
  uf: 'MG',
};

describe('tabela de decisão de avaliar (ESP-14)', () => {
  it('coluna 1: vigente longe do vencimento, só exame médico', () => {
    const r = avaliar(base, '2026-12-25');
    expect(r.ok).toBe(true);
    expect(r.status).toBe('vigente');
    expect(r.exames.map((e) => e.id)).toEqual(['medico']);
  });

  it('coluna 2: vencendo em até 30 dias fora da prorrogação', () => {
    const r = avaliar({ ...base, vencimento: '2027-01-10' }, '2026-12-25');
    expect(r.status).toBe('vencendo');
    expect(r.naProrrogacao).toBe(false);
  });

  it('coluna 3: dentro da prorrogação e já passou do impresso', () => {
    const r = avaliar({ ...base, vencimento: '2026-11-01' }, '2026-12-05');
    expect(r.naProrrogacao).toBe(true);
    expect(r.status).toBe('prorrogada');
  });

  it('coluna 4: tolerância de 30 dias fora da prorrogação', () => {
    const r = avaliar({ ...base, vencimento: '2026-12-20' }, '2027-01-05');
    expect(r.naProrrogacao).toBe(false);
    expect(r.status).toBe('tolerancia');
  });

  it('coluna 5: vencida há mais de 30 dias é gravíssima', () => {
    const r = avaliar({ ...base, vencimento: '2026-05-01' }, '2026-12-25');
    expect(r.status).toBe('vencida-gravissima');
  });

  it('coluna 6: suspenso vence a prorrogação', () => {
    const r = avaliar(
      { ...base, vencimento: '2026-11-01', suspenso: true },
      '2026-12-25',
    );
    expect(r.naProrrogacao).toBe(false);
    expect(r.status).toBe('suspenso');
  });

  it('coluna 7: remunerada e categoria C somam psicológica e toxicológico', () => {
    const r = avaliar(
      { ...base, categoria: 'C', remunerada: true },
      '2026-12-25',
    );
    expect(r.exames.map((e) => e.id)).toEqual(['medico', 'psicologica', 'toxicologico']);
  });

  it('coluna 8: vencida há mais de 5 anos exige curso de atualização', () => {
    const r = avaliar({ ...base, vencimento: '2020-01-01' }, '2026-12-25');
    expect(r.exames.map((e) => e.id)).toContain('curso');
  });
});

describe('trava de Host do serve local (ESP-11)', () => {
  it('só loopback na porta do servidor passa', () => {
    expect(hostPermitido('127.0.0.1:4173', 4173)).toBe(true);
    expect(hostPermitido('evil.example:4173', 4173)).toBe(false);
    expect(hostPermitido('127.0.0.1:9999', 4173)).toBe(false);
    expect(originPermitida(undefined, 4173)).toBe(true);
    expect(originPermitida('https://evil.example', 4173)).toBe(false);
    expect(caminhoConfinado('/tmp/cnh-no-prazo', '/../cnh-no-prazo-x/segredo.txt')).toBeNull();
  });

  it('servidor responde 403 para Host externo e 200 para loopback', async () => {
    const raiz = mkdtempSync(join(tmpdir(), 'cnh-serve-'));
    writeFileSync(join(raiz, 'index.html'), 'ok');
    const servidor = criarServidor(raiz, 0);
    await new Promise((r) => servidor.listen(0, '127.0.0.1', r));
    const porta = servidor.address().port;
    try {
      const pedir = (headers) => new Promise((resolve, reject) => {
        const req = request(
          { host: '127.0.0.1', port: porta, path: '/', headers },
          (res) => {
            res.resume();
            res.on('end', () => resolve(res.statusCode));
          },
        );
        req.on('error', reject);
        req.end();
      });
      expect(await pedir({ host: 'evil.example' })).toBe(403);
      expect(await pedir({
        host: `127.0.0.1:${porta}`,
        origin: 'https://evil.example',
      })).toBe(403);
    } finally {
      servidor.close();
    }
    const servidor2 = criarServidor(raiz, porta);
    await new Promise((r) => servidor2.listen(porta, '127.0.0.1', r));
    try {
      const resp = await fetch(`http://127.0.0.1:${porta}/`);
      expect(resp.status).toBe(200);
      expect(await resp.text()).toBe('ok');
    } finally {
      servidor2.close();
    }
  });
});
