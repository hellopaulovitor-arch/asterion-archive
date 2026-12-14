import { SITE_CONFIG, type ArchiveSectionConfig, type ArchiveSectionId } from "../config/site";

export const CATEGORY_LABELS: Record<string, string> = {
  geografia: "Geografia & Locais",
  cronologia: "História & Cronologia",
  eras: "Eras",
  civilizacoes: "Povos & Civilizações",
  organizacoes: "Organizações & Ordens",
  idiomas: "Idiomas",
  personagens: "Personagens",
  magia: "Magia & Energia",
  filosofias: "Filosofia & Cosmognosia",
  religioes: "Religiões & Cultos",
  disciplinas: "Disciplinas",
  criaturas: "Criaturas & Bestiário",
  artefatos: "Artefatos",
  obras: "Tratados & Documentos",
};

export const NATURE_LABELS: Record<string, { label: string; className: string; hint: string }> = {
  fact: {
    label: "Fato Editorial",
    className: "badge-fact",
    hint: "Registro objetivo observado dentro do mundo.",
  },
  perspective: {
    label: "Perspectiva Cultural",
    className: "badge-perspective",
    hint: "Interpretação defendida por uma civilização, culto ou autor.",
  },
  hypothesis: {
    label: "Hipótese em Estudo",
    className: "badge-hypothesis",
    hint: "Conceito cosmológico ou expansão ainda em análise editorial.",
  },
};

export const STATUS_LABELS: Record<string, string> = {
  canonico: "Canônico",
  provisorio: "Provisório",
  descontinuado: "Descontinuado",
};

export const TIER_LABELS: Record<string, string> = {
  "nucleo-ativo": "Núcleo Ativo",
  "horizonte-expansao": "Horizonte de Expansão",
  "em-revisao": "Em Revisão",
};

export const TAXONOMY_FIELD_LABELS: Record<string, string> = {
  species: "Espécie",
  polities: "Entidade Política",
  cultures: "Cultura",
  religions: "Religião",
  ideologies: "Filosofia / Ideologia",
  affinities: "Afinidade",
  organizations: "Organização",
};

export function getCategoryLabel(category: string): string {
  return CATEGORY_LABELS[category] || category;
}

export function getSectionForCategory(category: string): ArchiveSectionConfig {
  const found = SITE_CONFIG.sections.find((s) => s.categories.includes(category));
  return found || SITE_CONFIG.sections[5];
}

export function getSectionById(id: string): ArchiveSectionConfig | undefined {
  return SITE_CONFIG.sections.find((s) => s.id === id);
}

export function getSectionSvgPath(sectionId: ArchiveSectionId): string {
  switch (sectionId) {
    case "mundo":
      return '<circle cx="24" cy="24" r="16" stroke="currentColor" stroke-width="1.6"/><ellipse cx="24" cy="24" rx="7" ry="16" stroke="currentColor" stroke-width="1.2"/><path d="M8 24h32M11 16h26M11 32h26" stroke="currentColor" stroke-width="1.2"/>';
    case "historia":
      return '<circle cx="24" cy="24" r="16" stroke="currentColor" stroke-width="1.6"/><path d="M24 12v12l8 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="24" cy="24" r="2.2" fill="currentColor"/>';
    case "povos":
      return '<polygon points="24,7 40,36 8,36" stroke="currentColor" stroke-width="1.6" fill="none"/><circle cx="24" cy="26" r="5" stroke="currentColor" stroke-width="1.4"/><path d="M24 7v14" stroke="currentColor" stroke-width="1.2"/>';
    case "personagens":
      return '<circle cx="24" cy="17" r="6.5" stroke="currentColor" stroke-width="1.6"/><path d="M11 39c1.8-6.8 7-10.5 13-10.5S35.2 32.2 37 39" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M24 6v3M14 9l2 2M34 9l-2 2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>';
    case "conhecimento":
      return '<circle cx="24" cy="24" r="15" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 3"/><circle cx="24" cy="24" r="8" stroke="currentColor" stroke-width="1.6"/><path d="M24 5v8M24 35v8M5 24h8M35 24h8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>';
    case "acervo":
      return '<rect x="11" y="9" width="26" height="30" rx="2" stroke="currentColor" stroke-width="1.6"/><path d="M17 17h14M17 23h14M17 29h9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>';
  }
}
