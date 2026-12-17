// navegador.mjs — abertura compartilhada do Chromium headless para os
// scripts de gate (console, axe, visual, performance).
// No CI usa o Chrome pré-instalado no runner (CHROMIUM_EXECUTABLE);
// localmente, o chromium do cache do Playwright, se existir.

import { chromium } from 'playwright-core';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';

function executavelLocal() {
  if (process.env.CHROMIUM_EXECUTABLE) return process.env.CHROMIUM_EXECUTABLE;
  try {
    const base = join(homedir(), '.cache', 'ms-playwright');
    for (const dir of readdirSync(base)) {
      if (dir.startsWith('chromium_headless_shell-')) {
        return join(base, dir, 'chrome-headless-shell-linux64', 'chrome-headless-shell');
      }
      if (dir.startsWith('chromium-')) {
        return join(base, dir, 'chrome-linux', 'chrome');
      }
    }
  } catch {
    // Sem cache local: o playwright-core tenta o canal padrão.
  }
  return undefined;
}

export async function abrirNavegador() {
  return chromium.launch({
    executablePath: executavelLocal(),
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });
}

export const URL_BASE = process.env.APP_URL ?? 'http://127.0.0.1:4173/';
export const URL_EXEMPLO = `${URL_BASE}?exemplo=1&hoje=2026-12-17`;
