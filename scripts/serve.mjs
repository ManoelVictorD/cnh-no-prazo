// serve.mjs: servidor estático mínimo para o console-check local.
// Serve o dist/ em 127.0.0.1 com os MIME types certos. Sem dependência.
// Uso: node scripts/serve.mjs [pasta] [porta]  (padrão dist, 4173)
//
// Trava anti-DNS-rebinding (ESP-11, 2026-12-25): mesmo em loopback, site
// externo que resolve para 127.0.0.1 não pode ler a build local. Host
// precisa ser loopback (com a porta do servidor, se presente), Origin,
// quando presente, precisa ser loopback, e o caminho servido fica
// confinado à pasta escolhida, com separador.

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
};

const HOSTS_LOOPBACK = new Set(['127.0.0.1', 'localhost', '[::1]', '::1']);

export function hostPermitido(host, portaServidor) {
  if (!host) return false;
  const m = /^(\[[^\]]+\]|[^:]+)(?::(\d+))?$/.exec(host.trim().toLowerCase());
  if (!m || !HOSTS_LOOPBACK.has(m[1])) return false;
  return m[2] === undefined || Number(m[2]) === portaServidor;
}

export function originPermitida(origin, portaServidor) {
  if (origin === undefined) return true;
  try {
    const url = new URL(origin);
    return (
      (url.protocol === 'http:' || url.protocol === 'https:') &&
      hostPermitido(url.host, portaServidor)
    );
  } catch {
    return false;
  }
}

export function caminhoConfinado(raiz, pathname) {
  const base = resolve(raiz);
  const path = normalize(join(base, decodeURIComponent(pathname)));
  if (path !== base && !path.startsWith(base + sep)) return null;
  return path;
}

export function criarServidor(raiz = 'dist', portaServidor = 4173) {
  return createServer(async (req, res) => {
    try {
      if (!hostPermitido(req.headers.host, portaServidor) ||
          !originPermitida(req.headers.origin, portaServidor)) {
        res.writeHead(403, { 'content-type': 'text/plain' });
        res.end('forbidden');
        return;
      }
      const url = new URL(req.url ?? '/', 'http://127.0.0.1');
      let pathname = url.pathname;
      if (pathname === '/' || pathname === '') pathname = '/index.html';
      const file = caminhoConfinado(raiz, pathname);
      if (file === null) {
        res.writeHead(400, { 'content-type': 'text/plain' });
        res.end('bad request');
        return;
      }
      let body;
      try {
        // Sem stat() antes do read: o par stat e read é uma corrida
        // (TOCTOU, CodeQL js/file-system-race). Ler direto e tratar o
        // ENOENT como 404 é atômico o bastante para um servidor de teste.
        body = await readFile(file);
      } catch (error) {
        if (error && error.code === 'ENOENT') {
          res.writeHead(404, { 'content-type': 'text/plain' });
          res.end('not found');
          return;
        }
        throw error;
      }
      res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream' });
      res.end(body);
    } catch {
      res.writeHead(500, { 'content-type': 'text/plain' });
      res.end('error');
    }
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = process.argv[2] ?? 'dist';
  const port = Number(process.argv[3] ?? 4173);
  criarServidor(root, port).listen(port, '127.0.0.1', () => {
    // eslint-disable-next-line no-console
    console.log(`Servindo ${root} em http://127.0.0.1:${port}/`);
  });
}
