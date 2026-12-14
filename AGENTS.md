# AGENTS.md — Codex de Asterian (`cinco-coroas-archive`)

Enciclopédia oficial do universo compartilhado — **Codex de Asterian** (Astro 5 SSG + TypeScript + Zod + Marked + Pagefind).

## Comandos
- `npm run sync` — ingere `../cinco-coroas-universe/dist/public/` + pilotos locais, filtra quarentena/spoilers e gera `src/data/*.sanitized.json`
- `npm run dev` — servidor local de desenvolvimento Astro
- `npm run build` — `astro build && npx pagefind --site dist`
- `npm run verify` — valida ausência de spoilers/quarentenados e links quebrados em `dist/`
- `npm run check` — pipeline completo (`sync` → `build` → `verify`)

## Estrutura enxuta
- `src/config/site.ts` — marca, áreas e links de ecossistema (troca de marca em 1 arquivo)
- `src/lib/schema.ts` — schema Zod dos verbetes e mapeamentos
- `src/lib/spoiler-guard.ts` — lista de frases proibidas, IDs em quarentena e sanitização
- `src/lib/canon-loader.ts` — leitura, backlinks bidirecionais, cronologia e TOC
- `src/lib/taxonomy.ts` — mapeamento 6 áreas ↔ categorias, labels e SVGs
- `scripts/sync-canon.ts` & `scripts/verify-build.ts` — ingestão e auditoria do build

## Regras invioláveis
1. **Nunca** editar `../cinco-coroas-universe` ou os repositórios dos jogos a partir deste projeto.
2. **Nunca** publicar `visibility: "private"`, `status: "descontinuado"` ou `editorial_tier: "em-revisao"` (quarentena de Vampiros/Lobisomens).
3. **Nunca** editar manualmente `src/data/canon.sanitized.json` (sempre gerado por `npm run sync`).
4. **Zero spoilers do RPG** em HTML, JSON ou índice Pagefind.
