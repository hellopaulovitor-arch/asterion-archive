import type { APIRoute } from "astro";
import { withBase } from "../../lib/paths";
import { ALL_ENTRIES } from "../../lib/canon-loader";

export const GET: APIRoute = () => {
  const entries = ALL_ENTRIES.map((e) => {
    const hasRpgRef = e.game_refs.some((r) => r.game === "rpg");
    const codexTier =
      e.category === "cronologia" || e.category === "civilizacoes" || e.category === "religioes"
        ? "base"
        : "discoverable";

    return {
      canon_id: e.id,
      title: e.title,
      category: e.category,
      nature: e.nature,
      codex_tier: hasRpgRef && e.category !== "personagens" ? "discoverable" : codexTier,
      short_teaser: e.summary,
      archive_url: withBase(`/id/${e.id}`),
      rpg_refs: e.game_refs.filter((r) => r.game === "rpg"),
    };
  });

  return new Response(
    JSON.stringify(
      {
        schema_version: "0.1.0",
        visibility: "public",
        note: "Manifesto público para integração progressiva do Códice do Aventureiro do RPG. Desbloqueio é controlado localmente pelo save do RPG.",
        count: entries.length,
        entries,
      },
      null,
      2
    ) + "\n",
    { headers: { "Content-Type": "application/json; charset=utf-8" } }
  );
};
