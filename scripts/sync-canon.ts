import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  canonBundleSchema,
  entrySchema,
  gamesIndexSchema,
  type ArchiveEntry,
  type GamesIndexBundle,
} from "../src/lib/schema.js";
import {
  assertTextClean,
  containsQuarantinedTerm,
  isAllowedPublicEntry,
  isQuarantinedId,
  sanitizeBodyForArchive,
  sanitizeInlineSummary,
} from "../src/lib/spoiler-guard.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const sourceDir = path.resolve(
  process.env.CANON_SOURCE_DIR ||
    path.join(rootDir, "..", "cinco-coroas-universe", "dist", "public")
);

const canonPath = path.join(sourceDir, "canon.public.json");
const gamesPath = path.join(sourceDir, "games-index.public.json");
const pilotsPath = path.join(rootDir, "src", "data", "pilots", "pilot-entries.json");

if (!fs.existsSync(canonPath)) {
  console.error(`❌ Arquivo de cânone público não encontrado: ${canonPath}`);
  process.exit(1);
}

const rawCanonJson = JSON.parse(fs.readFileSync(canonPath, "utf-8"));
const rawGamesJson = fs.existsSync(gamesPath)
  ? JSON.parse(fs.readFileSync(gamesPath, "utf-8"))
  : { schema_version: "0.1.0", visibility: "public", games: [] };
const rawPilotsJson = fs.existsSync(pilotsPath)
  ? (JSON.parse(fs.readFileSync(pilotsPath, "utf-8")) as unknown[])
  : [];

const canonRawEntries = Array.isArray(rawCanonJson?.entries)
  ? rawCanonJson.entries
  : [];

// 1. Filtrar estritamente entradas públicas ativas (rejeita descontinuado, em-revisao e private)
const filteredCanonEntries = canonRawEntries.filter((e: Record<string, unknown>) =>
  isAllowedPublicEntry({
    id: String(e.id || ""),
    visibility: String(e.visibility || ""),
    status: String(e.status || ""),
    editorial_tier: e.editorial_tier ? String(e.editorial_tier) : undefined,
  })
);

const mergedById = new Map<string, Record<string, unknown>>();
for (const entry of filteredCanonEntries) {
  mergedById.set(String(entry.id), entry);
}

// 2. Mesclar verbetes piloto locais apenas se o ID ainda não existir no cânone oficial
let pilotsIncluded = 0;
for (const pilot of rawPilotsJson) {
  const rec = pilot as Record<string, unknown>;
  const id = String(rec.id || "");
  if (!id || mergedById.has(id)) continue;
  if (!isAllowedPublicEntry({
    id,
    visibility: String(rec.visibility || ""),
    status: String(rec.status || ""),
    editorial_tier: rec.editorial_tier ? String(rec.editorial_tier) : undefined,
  })) {
    continue;
  }
  mergedById.set(id, rec);
  pilotsIncluded += 1;
}

const allowedIds = new Set<string>(mergedById.keys());

// 3. Sanitizar corpo, relacionamentos, perspectivas e campos textuais + validar com Zod
const sanitizedEntries: ArchiveEntry[] = [];
for (const raw of mergedById.values()) {
  const cleanRelated = Array.isArray(raw.related_ids)
    ? raw.related_ids
        .map(String)
        .filter((id) => !isQuarantinedId(id) && allowedIds.has(id) && id !== raw.id)
    : [];

  const cleanPerspectives = Array.isArray(raw.perspectives)
    ? raw.perspectives
        .filter((p: Record<string, unknown>) => {
          if (p.visibility !== "public" || p.status === "descontinuado") return false;
          if (p.source_id && (isQuarantinedId(String(p.source_id)) || !allowedIds.has(String(p.source_id)))) {
            return false;
          }
          if (containsQuarantinedTerm(`${p.holder ?? ""} ${p.claim ?? ""}`)) {
            return false;
          }
          return true;
        })
    : [];

  const cleanOpenQuestions = Array.isArray(raw.open_questions)
    ? raw.open_questions.map(String).filter((q) => !containsQuarantinedTerm(q))
    : [];

  const cleanSources = Array.isArray(raw.sources)
    ? raw.sources
        .map(String)
        .filter(
          (s) =>
            !containsQuarantinedTerm(s) &&
            !/ricsclf\/rpg-cronicas-da-arena|sources\/rpg-historia|historia\.md@/i.test(s)
        )
    : [];

  const safeSources = cleanSources.length
    ? cleanSources
    : ["Arquivo das Cinco Coroas (edição pública sanitizada)"];

  const candidate = {
    ...raw,
    summary: sanitizeInlineSummary(String(raw.summary || "")),
    body: sanitizeBodyForArchive(String(raw.body || "")),
    related_ids: Array.from(new Set(cleanRelated)),
    perspectives: cleanPerspectives,
    open_questions: cleanOpenQuestions,
    sources: safeSources,
  };

  const parsed = entrySchema.parse(candidate);
  sanitizedEntries.push(parsed);
}

sanitizedEntries.sort((a, b) => a.id.localeCompare(b.id, "pt-BR"));

// 4. Sanitizar games-index
const parsedGamesRaw = gamesIndexSchema.parse(rawGamesJson);
const sanitizedGames: GamesIndexBundle = {
  ...parsedGamesRaw,
  games: parsedGamesRaw.games.map((g) => ({
    ...g,
    repository: g.game === "rpg" ? "rpg-camada-publica" : g.repository,
    source_ref: g.game === "rpg" ? "camada-publica" : g.source_ref,
    entries: g.entries
      .filter(
        (item) =>
          item.visibility === "public" &&
          item.status !== "descontinuado" &&
          !isQuarantinedId(item.canon_id) &&
          allowedIds.has(item.canon_id) &&
          !containsQuarantinedTerm(`${item.game_entity_name} ${item.notes ?? ""}`)
      )
      .map((item) => ({
        ...item,
        notes: item.notes
          ? item.notes
              .replace(/\s*\(historia\.md@[0-9a-f]+(?:\s*·\s*DEC-\d+)?\)/gi, "")
              .replace(/\s*\(DEC-[0-9A-Za-z /\-]+\)/gi, "")
              .replace(/em historia\.md\s*/gi, "na abertura da campanha ")
              .trim()
          : undefined,
      })),
  })),
};

const outputCanon = canonBundleSchema.parse({
  schema_version: String(rawCanonJson.schema_version || "0.1.0"),
  visibility: "public",
  count: sanitizedEntries.length,
  entries: sanitizedEntries,
});

// 5. Segunda barreira anti-spoiler antes de gravar
assertTextClean(JSON.stringify(outputCanon), "sync-canon:entries");
assertTextClean(JSON.stringify(sanitizedGames), "sync-canon:games");

const outDir = path.join(rootDir, "src", "data");
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(
  path.join(outDir, "canon.sanitized.json"),
  JSON.stringify(outputCanon, null, 2) + "\n",
  "utf-8"
);
fs.writeFileSync(
  path.join(outDir, "games-index.sanitized.json"),
  JSON.stringify(sanitizedGames, null, 2) + "\n",
  "utf-8"
);

console.log(
  `✅ Sync concluído: ${outputCanon.count} verbetes públicos (${filteredCanonEntries.length} do cânone + ${pilotsIncluded} pilotos locais; ${canonRawEntries.length - filteredCanonEntries.length} filtrados por quarentena/sigilo).`
);
