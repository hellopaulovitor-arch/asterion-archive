export type ArchiveSectionId =
  | "mundo"
  | "historia"
  | "povos"
  | "personagens"
  | "conhecimento"
  | "acervo";

export interface ArchiveSectionConfig {
  id: ArchiveSectionId;
  order: string;
  title: string;
  navLabel: string;
  subtitle: string;
  description: string;
  categories: string[];
}

export const SITE_CONFIG = {
  brandName: "Arquivo das Cinco Coroas",
  shortBrand: "ARQUIVO",
  motto: "O conhecimento sobrevive",
  greetingAst: "Astra te varen",
  greetingPt: "Que os astros te guiem",
  eraLabel: "ANO 137 · APÓS A QUEDA",
  heroHeadline: "O Império caiu. O conhecimento permaneceu.",
  heroSubheadline:
    "Explore os vestígios de uma civilização antiga, os povos que herdaram o mundo após a Queda e as múltiplas leituras de uma crise que ainda molda o presente.",
  editorialNotice:
    "Protótipo editorial (MVP funcional). A marca definitiva do universo e as decisões D1–D15 permanecem em aberto para aprovação conjunta dos criadores.",
  ecosystem: [
    {
      id: "card-game",
      name: "Crônicas da Arena · Card Game",
      role: "Dominar o tempo e a estratégia",
      description:
        "Duelos táticos em um relógio compartilhado de 24 horas, onde elixir, posicionamento e o pulso do dia e da noite definem a partida.",
      provisionalHost: "arena.<marca>.com (em desenvolvimento)",
      status: "Em desenvolvimento ativo",
    },
    {
      id: "rpg",
      name: "Crônicas da Arena · RPG",
      role: "Vivenciar histórias e dilemas",
      description:
        "Campanha por turnos ambientada no Reino Humano e nas fronteiras do mundo pós-imperial, com progressão narrativa protegida contra spoilers.",
      provisionalHost: "rpg.<marca>.com (em desenvolvimento)",
      status: "Em desenvolvimento ativo",
    },
  ],
  sections: [
    {
      id: "mundo",
      order: "01",
      title: "O Mundo",
      navLabel: "Mundo",
      subtitle: "Geografia · Cidades · Ruínas · Observatórios",
      description:
        "Reinos, cidadelas, rotas de contenção e vestígios monumentais da antiga era imperial.",
      categories: ["geografia"],
    },
    {
      id: "historia",
      order: "02",
      title: "História",
      navLabel: "História",
      subtitle: "Eras · Cronologia · Calamidade · Queda",
      description:
        "Da ascensão imperial à morte do último soberano no Ano 0 e o cenário político do Ano 137.",
      categories: ["cronologia", "eras"],
    },
    {
      id: "povos",
      order: "03",
      title: "Povos e Civilizações",
      navLabel: "Povos",
      subtitle: "Espécies · Reinos · Organizações · Culturas",
      description:
        "Potências herdeiras, povos emergentes, dissidências e instituições que disputam o legado imperial.",
      categories: ["civilizacoes", "organizacoes", "idiomas"],
    },
    {
      id: "personagens",
      order: "04",
      title: "Personagens",
      navLabel: "Personagens",
      subtitle: "Heróis · Comandantes · Regentes · Linhagens",
      description:
        "Figuras centrais da política, da estratégia e da história — em visualização pública livre de spoilers.",
      categories: ["personagens"],
    },
    {
      id: "conhecimento",
      order: "05",
      title: "Cosmologia e Conhecimento",
      navLabel: "Conhecimento",
      subtitle: "Metafísica · Astros · Energia Ancestral · Cultos",
      description:
        "Ressonância Cósmica, Cosmognosia, tradições religiosas e as leis que ligam os astros à matéria.",
      categories: ["magia", "filosofias", "religioes", "disciplinas"],
    },
    {
      id: "acervo",
      order: "06",
      title: "Acervo",
      navLabel: "Acervo",
      subtitle: "Bestiário · Artefatos · Tratados · Documentos",
      description:
        "Criaturas nascidas da crise ontológica, relíquias preservadas e fragmentos documentais de dentro do universo.",
      categories: ["criaturas", "artefatos", "obras"],
    },
  ] satisfies ArchiveSectionConfig[],
} as const;
