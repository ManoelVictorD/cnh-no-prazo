# Política de segurança — CNH no Prazo

## Escopo

Este repositório e o site publicado em https://manoelvictord.github.io/cnh-no-prazo/ — PWA estático 100% local, sem servidor, sem login e sem coleta de dados. Vulnerabilidade aqui inclui também **orientação errada que tranquilize uma vítima** (veredito ou roteiro incorreto): trate como falha de segurança e reporte do mesmo jeito.

## Como reportar

Use o **Private Vulnerability Reporting** deste repositório (aba Security → Report a vulnerability) ou escreva para victorduarterabelo@gmail.com. Não abra issue pública com detalhe explorável antes da correção. Inclua: o que encontrou, como reproduzir e o impacto que enxerga.

## Compromissos

- Primeira resposta em até 7 dias corridos.
- Correção priorizada sobre qualquer funcionalidade nova; achado corrigido vira teste de regressão.
- Crédito a quem reportou, se a pessoa quiser.
- Nenhuma retaliação nem exigência de sigilo além do tempo de correção.

## Versões suportadas

| Versão | Suporte de segurança |
|---|---|
| 1.0.x (atual: 1.0.0 no package.json, tag mais recente v1.0.1, publicada no GitHub Pages) | Sim, correções de segurança |
| anteriores a 1.0 | Não |

## Release imutável

- Tag publicada nunca é movida, reescrita ou reutilizada. Correção sai
  sempre em versão nova, com incremento de patch no SemVer.
- Artefato de release nunca é substituído: o workflow de release falha
  se a release da tag já existir, sem sobrescrever arquivo publicado.
- Cada release publica SBOM SPDX, arquivo `SHA256SUMS` com o checksum
  SHA-256 dos artefatos e atestação de proveniência do build. Confira o
  checksum antes de usar qualquer artefato baixado.
