import type { APIRoute } from "astro";
import { withBase } from "../../lib/paths";
import { ALL_ENTRIES } from "../../lib/canon-loader";
import { getSectionForCategory } from "../../lib/taxonomy";

export const GET: APIRoute = () => {
  const payload = {
    schema_version: "0.1.0",
    visibility: "public",
    count: ALL_ENTRIES.length,
    entities: ALL_ENTRIES.map((e) => ({
      id: e.id,
      title: e.title,
      section: getSectionForCategory(e.category).id,
      category: e.category,
      status: e.status,
      nature: e.nature,
      editorial_tier: e.editorial_tier || null,
      content_mode: e.content_mode,
      pilot_draft: e.pilot_draft,
      era: e.era || null,
      summary: e.summary,
      taxonomy: e.taxonomy || {},
      tags: e.tags,
      url: withBase(`/verbete/${e.id}`),
      permalink: withBase(`/id/${e.id}`),
      updated_at: e.updated_at,
    })),
  };

  return new Response(JSON.stringify(payload, null, 2) + "\n", {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
};
