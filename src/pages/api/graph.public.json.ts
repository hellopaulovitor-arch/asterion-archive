import type { APIRoute } from "astro";
import { ALL_ENTRIES } from "../../lib/canon-loader";

export const GET: APIRoute = () => {
  const nodes = ALL_ENTRIES.map((e) => ({
    id: e.id,
    title: e.title,
    category: e.category,
    nature: e.nature,
    status: e.status,
    taxonomy: e.taxonomy || {},
  }));

  const edges: Array<{ source: string; target: string; kind: string }> = [];
  const edgeKeys = new Set<string>();

  for (const e of ALL_ENTRIES) {
    for (const target of e.related_ids) {
      const k = `${e.id}->${target}:related`;
      if (!edgeKeys.has(k)) {
        edgeKeys.add(k);
        edges.push({ source: e.id, target, kind: "related" });
      }
    }
    for (const rel of e.relations) {
      const k = `${e.id}->${rel.target_id}:${rel.type}`;
      if (!edgeKeys.has(k)) {
        edgeKeys.add(k);
        edges.push({ source: e.id, target: rel.target_id, kind: rel.type });
      }
    }
    for (const p of e.perspectives) {
      if (p.source_id) {
        const k = `${e.id}->${p.source_id}:perspective`;
        if (!edgeKeys.has(k)) {
          edgeKeys.add(k);
          edges.push({ source: e.id, target: p.source_id, kind: "perspective" });
        }
      }
    }
  }

  return new Response(
    JSON.stringify(
      {
        schema_version: "0.1.0",
        visibility: "public",
        node_count: nodes.length,
        edge_count: edges.length,
        nodes,
        edges,
      },
      null,
      2
    ) + "\n",
    { headers: { "Content-Type": "application/json; charset=utf-8" } }
  );
};
