import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const ler = (p) => readFileSync(join(process.cwd(), p), 'utf8');

describe('trava estática do nascimento', () => {
  it('nenhum innerHTML/outerHTML/document.write no código do app', () => {
    const arquivos = ['src/main.js', 'src/ui.js', ...readdirSync('src/lib').map((f) => `src/lib/${f}`)];
    for (const arquivo of arquivos) {
      const codigo = ler(arquivo);
      expect(codigo, arquivo).not.toMatch(/\.innerHTML|\.outerHTML|document\.write|insertAdjacentHTML/);
    }
  });

  it('CSP sem frame-ancestors e sem unsafe-inline (A39)', () => {
    const html = ler('index.html');
    const csp = /Content-Security-Policy" content="([^"]+)"/.exec(html)[1];
    expect(csp).not.toContain('frame-ancestors');
    expect(csp).not.toContain('unsafe-inline');
    expect(csp).toContain("default-src 'self'");
  });

  it('identidade própria: tokens presentes, paleta Armadaine ausente', () => {
    const css = ler('src/styles.css');
    expect(css).toContain('--placa-verde');
    expect(css).toContain('--faixa-amarela');
    expect(css.toLowerCase()).not.toContain('#0a1628');
    expect(css.toLowerCase()).not.toContain('#00d4b8');
    expect(css.toLowerCase()).not.toContain('#ffb020');
  });

  it('arquivos de UI dentro do limite de linhas (A88: ≤800, ideal ≤500)', () => {
    for (const arquivo of ['src/main.js', 'src/ui.js', 'src/styles.css', 'index.html']) {
      expect(ler(arquivo).split('\n').length, arquivo).toBeLessThanOrEqual(800);
    }
  });

  it('sem resíduo do projeto-modelo', () => {
    const proibidos = ['processo-sem-pix', 'Processo Sem Pix', 'falso advogado', 'OAB'];
    for (const arquivo of ['index.html', 'README.md', 'src/main.js', 'src/ui.js']) {
      const texto = ler(arquivo);
      for (const termo of proibidos) expect(texto, `${arquivo}: ${termo}`).not.toContain(termo);
    }
  });
});
