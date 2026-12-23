# Runbook de operação: CNH no Prazo

Procedimento de operação derivado do README, dos workflows em
`.github/workflows/` e de `docs/ROLLBACK.md` e `docs/SLO.md` deste
repositório. Sem endpoint, contato ou etapa inventados: o que não
existe aqui não está neste roteiro.

## Escopo

Resposta em linguagem simples, com a fonte de cada regra, sobre até quando dirigir com a CNH vencida, exames e roteiro no Detran da UF. Site estático com dados de regra versionados.

## Subida local

- `npm ci` e `npm run dev` sobem o desenvolvimento; `npm run build`
  gera `dist/` e `npm run preview` serve em `127.0.0.1:4173`.
- Gate local: `npm run lint`, `npm run test:coverage`, `npm run fuzz`
  e, com o build servido, `npm run gate-visual`, conforme o README.

## Publicação

- Push na `main` dispara `.github/workflows/pages.yml`, que publica a
  pasta `dist` em https://manoelvictord.github.io/cnh-no-prazo/ .
- `frescor-dados.yml` vigia a atualidade dos dados; release sai por
  tag, pelo workflow `release.yml`.

## Saúde e verificação

- `uptime.yml` roda de hora em hora contra o site publicado.
- Saúde do conteúdo: regra exibida sempre com a fonte citada e o
  veredito em texto, nunca só na cor da placa; dado vencido reprova
  pelo workflow de frescor.

## Incidente

- Regra desatualizada pode fazer alguém dirigir irregular: trate como incidente grave, corrija o dado com a fonte nova e teste, e republique na mesma passada.
- Registre o que foi observado, o commit em produção e o horário
  antes de corrigir; correção entra pelo fluxo normal, com CI verde,
  nunca por edição direta no artefato publicado.
- Vulnerabilidade ou segredo exposto nunca vai para issue pública:
  siga o canal privado de `SECURITY.md` e o roteiro de
  `INCIDENT-RESPONSE.md` quando ele existir na raiz.

## Rollback

- Identifique a última release ou tag boa em GitHub Releases.
- Restaure o artefato dela (no Pages, redeploy do commit da tag; em
  serviço ou binário, a imagem ou o instalador da release), sem tocar
  dado do usuário, conforme `docs/ROLLBACK.md`.
- Verifique depois da restauração: página ou serviço abrindo, console
  limpo e suíte verde no commit restaurado.
- Registre causa e correção no `CHANGELOG.md` antes de nova release.

## Contatos e papéis

- Mantenedor: conta `ManoelVictorD` no GitHub, dona deste repositório.
- Dúvida de uso e bug: templates de issue do repositório, sem dado
  pessoal nem segredo, conforme `SUPPORT.md`.
- Segurança: somente o relato privado descrito em `SECURITY.md`.
- Não há plantão, telefone nem e-mail de suporte publicados neste
  repositório; não prometa prazo de resposta que não esteja em
  `SUPPORT.md` ou `docs/SLO.md`.
