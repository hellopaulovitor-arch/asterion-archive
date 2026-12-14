import { marked } from "marked";
import canonRaw from "../data/canon.sanitized.json";
import gamesRaw from "../data/games-index.sanitized.json";
import {
  canonBundleSchema,
  gamesIndexSchema,
  type ArchiveEntry,
  type GamesIndexBundle,
} from "./schema";
import { getSectionForCategory } from "./taxonomy";

const parsedCanon = canonBundleSchema.parse(canonRaw);
const parsedGames = gamesIndexSchema.parse(gamesRaw);

export const ALL_ENTRIES: ArchiveEntry[] = parsedCanon.entries;
export const GAMES_INDEX: GamesIndexBundle = parsedGames;

const ENTRY_BY_ID = new Map<string, ArchiveEntry>(
  ALL_ENTRIES.map((e) => [e.id, e])
);

export interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface RenderedEntry {
  html: string;
  headings: TocHeading[];
}

export interface RelatedLink {
  entry: ArchiveEntry;
  direction: "outgoing" | "incoming" | "both";
  relationLabel?: string;
}

export interface TimelineNode {
  entry: ArchiveEntry;
  sortOrder: number;
  eraDisplay: string;
}

function slugifyHeading(raw: string): string {
  return raw
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getEntryById(id: string): ArchiveEntry | undefined {
  return ENTRY_BY_ID.get(id);
}

export function getEntriesBySection(sectionId: string): ArchiveEntry[] {
  return ALL_ENTRIES.filter((e) => getSectionForCategory(e.category).id === sectionId);
}

export function renderEntryBody(markdown: string): RenderedEntry {
  const headings: TocHeading[] = [];
  const usedSlugs = new Set<string>();

  const renderer = new marked.Renderer();
  renderer.heading = ({ tokens, depth }) => {
    const text = renderer.parser.parseInline(tokens);
    const plain = text.replace(/<[^>]+>/g, "").trim();
    let slug = slugifyHeading(plain) || "secao";
    let suffix = 2;
    while (usedSlugs.has(slug)) {
      slug = `${slugifyHeading(plain)}-${suffix}`;
      suffix += 1;
    }
    usedSlugs.add(slug);
    if (depth === 2 || depth === 3) {
      headings.push({ id: slug, text: plain, level: depth });
    }
    return `<h${depth} id="${slug}">${text}</h${depth}>\n`;
  };

  const html = marked.parse(markdown, {
    async: false,
    gfm: true,
    breaks: false,
    renderer,
  }) as string;

  return { html, headings };
}

export function getRelatedEntries(id: string): RelatedLink[] {
  const current = ENTRY_BY_ID.get(id);
  if (!current) return [];

  const map = new Map<string, RelatedLink>();

  for (const targetId of current.related_ids) {
    const target = ENTRY_BY_ID.get(targetId);
    if (!target || target.id === id) continue;
    map.set(target.id, { entry: target, direction: "outgoing" });
  }

  for (const rel of current.relations) {
    const target = ENTRY_BY_ID.get(rel.target_id);
    if (!target || target.id === id) continue;
    const prev = map.get(target.id);
    map.set(target.id, {
      entry: target,
      direction: prev ? prev.direction : "outgoing",
      relationLabel: rel.type,
    });
  }

  for (const other of ALL_ENTRIES) {
    if (other.id === id) continue;
    const linksToMe =
      other.related_ids.includes(id) ||
      other.perspectives.some((p) => p.source_id === id) ||
      other.relations.some((r) => r.target_id === id);

    if (linksToMe) {
      const existing = map.get(other.id);
      if (existing) {
        existing.direction = "both";
      } else {
        map.set(other.id, { entry: other, direction: "incoming" });
      }
    }
  }

  return Array.from(map.values()).sort((a, b) =>
    a.entry.title.localeCompare(b.entry.title, "pt-BR")
  );
}

const TIMELINE_ORDER_HINTS: Record<string, { order: number; eraDisplay: string }> = {
  "fil-primeiros-principios": { order: 10, eraDisplay: "Origens · Período Indeterminado" },
  "evt-imperio-asterion": { order: 20, eraDisplay: "Era Imperial (anterior ao Ano 0)" },
  "evt-grande-calamidade": { order: 30, eraDisplay: "Trans-era (iniciada antes do Ano 0 → Ano 137)" },
  "evt-queda-da-coroa": { order: 40, eraDisplay: "Ano 0 · Queda do Império" },
  "evt-regressao-tecnologica": { order: 50, eraDisplay: "Anos 0–137 · Era da Fragmentação" },
  "loc-ruinas-de-asterion": { order: 55, eraDisplay: "Era Imperial → Ano 137" },
  "doc-tratado-primeiros-principios": { order: 60, eraDisplay: "Século I pós-Queda (original Imperial)" },
  "civ-velaria-coroa-humana": { order: 70, eraDisplay: "Ano 137 pós-Queda" },
  "civ-verdemora-elfos": { order: 72, eraDisplay: "Ano 137 pós-Queda" },
  "civ-cidadelas-de-ferrolume": { order: 74, eraDisplay: "Ano 137 pós-Queda" },
  "civ-eterianos": { order: 76, eraDisplay: "Ano 137 pós-Queda" },
  "civ-orcs": { order: 78, eraDisplay: "Ano 137 pós-Queda" },
  "char-aldric": { order: 80, eraDisplay: "Ano 137 pós-Queda" },
};

export function getTimelineNodes(): TimelineNode[] {
  const nodes: TimelineNode[] = [];

  for (const entry of ALL_ENTRIES) {
    const hint = TIMELINE_ORDER_HINTS[entry.id];
    const isTimelineRelevant =
      entry.category === "cronologia" ||
      entry.category === "eras" ||
      Boolean(hint) ||
      typeof entry.year_start === "number";

    if (!isTimelineRelevant) continue;

    let order = hint?.order ?? 90;
    if (typeof entry.year_start === "number") {
      order = entry.year_start < 0 ? 25 : 40 + entry.year_start;
    }

    nodes.push({
      entry,
      sortOrder: order,
      eraDisplay: hint?.eraDisplay || entry.era || "Pós-Queda",
    });
  }

  return nodes.sort((a, b) => a.sortOrder - b.sortOrder);
}

export function getGameMappingsForCanon(canonId: string) {
  const hits: Array<{
    game: "card-game" | "rpg";
    game_entity_id: string;
    game_entity_name: string;
    entity_type: string;
    notes?: string;
  }> = [];

  for (const g of GAMES_INDEX.games) {
    for (const item of g.entries) {
      if (item.canon_id === canonId) {
        hits.push({
          game: g.game,
          game_entity_id: item.game_entity_id,
          game_entity_name: item.game_entity_name,
          entity_type: item.entity_type,
          notes: item.notes,
        });
      }
    }
  }
  return hits;
}
