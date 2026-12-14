import { z } from "zod";

export const StatusEnum = z.enum(["canonico", "provisorio", "descontinuado"]);
export const VisibilityEnum = z.enum(["public", "private"]);
export const NatureEnum = z.enum(["fact", "perspective", "hypothesis"]);
export const EditorialTierEnum = z.enum([
  "nucleo-ativo",
  "horizonte-expansao",
  "em-revisao",
  "descontinuado",
]);
export const ContentModeEnum = z.enum([
  "editorial",
  "historical_document",
  "cultural_perspective",
]);

export const CategoryEnum = z.enum([
  "cronologia",
  "civilizacoes",
  "personagens",
  "organizacoes",
  "geografia",
  "magia",
  "religioes",
  "criaturas",
  "filosofias",
  "artefatos",
  "idiomas",
  "obras",
  "eras",
  "disciplinas",
]);

export type CanonStatus = z.infer<typeof StatusEnum>;
export type CanonVisibility = z.infer<typeof VisibilityEnum>;
export type CanonNature = z.infer<typeof NatureEnum>;
export type EditorialTier = z.infer<typeof EditorialTierEnum>;
export type ContentMode = z.infer<typeof ContentModeEnum>;
export type CanonCategory = z.infer<typeof CategoryEnum>;

export const ID_REGEX =
  /^(evt|civ|char|org|loc|mag|rel|cre|fil|art|lang|doc|era|disc)-[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const perspectiveSchema = z.object({
  holder: z.string().min(1),
  source_id: z.string().regex(ID_REGEX).optional(),
  status: StatusEnum,
  visibility: VisibilityEnum,
  claim: z.string().min(1),
});

export const taxonomySchema = z.object({
  species: z.array(z.string().min(1)).optional(),
  polities: z.array(z.string().min(1)).optional(),
  cultures: z.array(z.string().min(1)).optional(),
  religions: z.array(z.string().min(1)).optional(),
  ideologies: z.array(z.string().min(1)).optional(),
  affinities: z.array(z.string().min(1)).optional(),
  organizations: z.array(z.string().min(1)).optional(),
});

export const gameRefSchema = z.object({
  game: z.enum(["card-game", "rpg"]),
  ref_id: z.string().min(1),
  role: z.string().min(1),
  note: z.string().min(1).optional(),
});

export const provenanceSchema = z.object({
  author_in_universe: z.string().min(1).optional(),
  circa_year: z.string().min(1).optional(),
  archive_ref: z.string().min(1).optional(),
});

export const relationSchema = z.object({
  target_id: z.string().regex(ID_REGEX),
  type: z.string().min(1),
  note: z.string().min(1).optional(),
});

export const entrySchema = z.object({
  id: z.string().regex(ID_REGEX),
  title: z.string().min(1),
  category: CategoryEnum,
  status: StatusEnum,
  visibility: VisibilityEnum,
  nature: NatureEnum,
  editorial_tier: EditorialTierEnum.optional(),
  content_mode: ContentModeEnum.default("editorial"),
  pilot_draft: z.boolean().default(false),
  spoiler_safe_note: z.string().optional(),
  provenance: provenanceSchema.optional(),
  infobox: z.record(z.string(), z.string()).optional(),
  relations: z.array(relationSchema).default([]),
  summary: z.string().min(10),
  era: z.string().min(1).optional(),
  year_start: z.number().int().optional(),
  year_end: z.number().int().optional(),
  birth_year: z.number().int().optional(),
  death_year: z.number().int().optional(),
  taxonomy: taxonomySchema.optional(),
  tags: z.array(z.string().min(1)).default([]),
  related_ids: z.array(z.string().regex(ID_REGEX)).default([]),
  perspectives: z.array(perspectiveSchema).default([]),
  game_refs: z.array(gameRefSchema).default([]),
  sources: z.array(z.string().min(1)).min(1),
  open_questions: z.array(z.string().min(1)).default([]),
  updated_at: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  body: z.string().min(1),
});

export type ArchiveEntry = z.infer<typeof entrySchema>;
export type PerspectiveItem = z.infer<typeof perspectiveSchema>;

export const canonBundleSchema = z.object({
  schema_version: z.string().min(1),
  visibility: z.literal("public"),
  count: z.number().int().nonnegative(),
  entries: z.array(entrySchema),
});

export const gameMappingItemSchema = z.object({
  game_entity_id: z.string().min(1),
  game_entity_name: z.string().min(1),
  entity_type: z.string().min(1),
  canon_id: z.string().regex(ID_REGEX),
  visibility: VisibilityEnum,
  status: StatusEnum,
  notes: z.string().min(1).optional(),
});

export const gameMappingFileSchema = z.object({
  game: z.enum(["card-game", "rpg"]),
  repository: z.string().min(1),
  source_ref: z.string().min(1),
  note: z.string().min(1),
  entries: z.array(gameMappingItemSchema),
});

export const gamesIndexSchema = z.object({
  schema_version: z.string().min(1),
  visibility: z.literal("public"),
  games: z.array(gameMappingFileSchema),
});

export type GamesIndexBundle = z.infer<typeof gamesIndexSchema>;
