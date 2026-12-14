export const FORBIDDEN_SPOILER_PHRASES: readonly string[] = [
  "sacrifício oculto",
  "crianças com afinidade",
  "crianças utilizadas na manutenção",
  "extrai a energia vital",
  "mal ancestral maior",
  "morre pelas mãos",
  "destrói conscientemente o vilarejo",
  "destruição consciente do vilarejo",
  "mag-verdade-oculta-das-barreiras",
  "PRIVATE:START",
  "PRIVATE:END",
  "irmã é a líder",
  "irmã morre",
  "transformação em eteriana",
  "irmã começa a se transformar",
  "irmã se transforma",
  "purificação compulsória",
  "morte da irmã",
  "mata a irmã",
  "destrói o próprio vilarejo",
  "destruição do próprio vilarejo",
  "github.com/ricsclf/rpg-cronicas-da-arena",
  "ricsclf/rpg-cronicas-da-arena",
  "historia.md@7625c89",
  "guerra das cinco coroas",
];

export const QUARANTINED_IDS: readonly string[] = [
  "civ-casa-vespera-vampiros",
  "civ-confederacao-das-alcateias",
  "loc-vau-da-lua",
  "org-vigilia-do-vau",
  "char-maera",
  "char-iven",
  "mag-verdade-oculta-das-barreiras",
];

const QUARANTINED_ID_SET = new Set<string>(QUARANTINED_IDS);

const QUARANTINED_TERM_PATTERNS: readonly RegExp[] = [
  /\blobisomens?\b/i,
  /\bvampiros?\b/i,
  /\bcasa\s+v[eé]spera\b/i,
  /\bconfedera[cç][aã]o\s+das\s+alcateias\b/i,
  /\bvau\s+da\s+lua\b/i,
  /\bvig[ií]lia\s+do\s+vau\b/i,
  /\bmaera\b/i,
  /\biven\b/i,
];

export function isQuarantinedId(id: string): boolean {
  return QUARANTINED_ID_SET.has(id);
}

export function containsQuarantinedTerm(text: string): boolean {
  return QUARANTINED_TERM_PATTERNS.some((rx) => rx.test(text));
}

export function isAllowedPublicEntry(entry: {
  id: string;
  visibility: string;
  status: string;
  editorial_tier?: string;
}): boolean {
  if (entry.visibility !== "public") return false;
  if (entry.status === "descontinuado") return false;
  if (entry.editorial_tier === "em-revisao") return false;
  if (entry.editorial_tier === "descontinuado") return false;
  if (isQuarantinedId(entry.id)) return false;
  return true;
}

/**
 * Remove blocos PRIVATE, notas parentéticas meta-editoriais sobre itens
 * descontinuados e seções/linhas residuais que citem elementos em quarentena.
 */
export function sanitizeBodyForArchive(markdown: string): string {
  let cleaned = markdown.replace(
    /<!--\s*PRIVATE:START\s*-->[\s\S]*?<!--\s*PRIVATE:END\s*-->\n?/g,
    ""
  );

  // Remove parenthetical meta-notes referencing discontinued entries or internal DEC codes
  cleaned = cleaned.replace(
    /\s*\*\(nota\s+hist[oó]rica:[^)]*\)\*/gi,
    ""
  );
  cleaned = cleaned.replace(/\s*\(`DEC-\d+`\)/gi, "");

  // Clean internal repository/commit references from public prose
  cleaned = cleaned.replace(
    /Em `ricsclf\/rpg-cronicas-da-arena\/historia\.md@[0-9a-f]+`, fica explicitamente estabelecido que /gi,
    "Na linha narrativa compartilhada, "
  );
  cleaned = cleaned.replace(
    /\s*desenhado por Ricardo em `historia\.md@[0-9a-f]+`/gi,
    " na estrutura da campanha do RPG"
  );

  // Replace inline reference to quarantined location in shared magic entry
  cleaned = cleaned.replace(
    /disputado em fronteiras como o \*\*Vau da Lua\*\*/gi,
    "disputado em fronteiras estratégicas"
  );

  // Remove legacy universe name references
  cleaned = cleaned.replace(/Guerra das Cinco Coroas/gi, "Asterian");
  cleaned = cleaned.replace(/Arquivo das Cinco Coroas/gi, "Codex de Asterian");
  cleaned = cleaned.replace(/\s*\(uma das Cinco Coroas\)/gi, "");

  // Remove section headings specifically about DEC-001 adaptation drafts
  cleaned = cleaned.replace(
    /^##\s+Adaptação em andamento[^\n]*[\s\S]*?(?=\n##\s|$)/gim,
    ""
  );

  const lines = cleaned.split(/\r?\n/);
  const kept: string[] = [];

  for (const line of lines) {
    if (containsQuarantinedTerm(line)) {
      continue;
    }
    kept.push(line);
  }

  return kept.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

export function sanitizeInlineSummary(text: string): string {
  let out = text
    .replace(/;\s*em adaptação após DEC-\d+/gi, "")
    .replace(/Guerra das Cinco Coroas/gi, "Asterian")
    .replace(/Arquivo das Cinco Coroas/gi, "Codex de Asterian")
    .replace(/\s*\(uma das Cinco Coroas\)/gi, "");
  if (!containsQuarantinedTerm(out)) return out;
  const sentences = out.split(/(?<=[.!?])\s+/);
  const clean = sentences.filter((s) => !containsQuarantinedTerm(s));
  return clean.length ? clean.join(" ") : out;
}

export function assertTextClean(serialized: string, context: string): void {
  const lower = serialized.toLowerCase();

  for (const phrase of FORBIDDEN_SPOILER_PHRASES) {
    if (lower.includes(phrase.toLowerCase())) {
      throw new Error(
        `[anti-spoiler:${context}] Expressão confidencial proibida detectada: "${phrase}".`
      );
    }
  }

  for (const qId of QUARANTINED_IDS) {
    if (lower.includes(qId.toLowerCase())) {
      throw new Error(
        `[quarentena:${context}] ID em quarentena/descontinuado detectado: "${qId}".`
      );
    }
  }
}
