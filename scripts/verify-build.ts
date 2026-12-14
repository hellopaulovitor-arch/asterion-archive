import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ALL_ENTRIES } from "../src/lib/canon-loader.js";
import { SITE_CONFIG } from "../src/config/site.js";
import { assertTextClean } from "../src/lib/spoiler-guard.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const distDir = path.join(rootDir, "dist");

function assert(cond: boolean, msg: string): void {
  if (!cond) throw new Error(`VERIFY FAILED: ${msg}`);
}

// 1. Teste negativo unitário: provar que assertTextClean bloqueia spoilers e IDs em quarentena
for (const sample of [
  "Texto com sacrifício oculto no reino.",
  "A ordem extrai a energia vital delas.",
  "Referência proibida a civ-confederacao-das-alcateias.",
  "Proposta privada: transformação em eteriana e morte da irmã.",
]) {
  let threw = false;
  try {
    assertTextClean(sample, "unit-negative-test");
  } catch {
    threw = true;
  }
  assert(threw, `assertTextClean deveria ter falhado para amostra: ${sample}`);
}

assert(fs.existsSync(distDir), "Diretório dist/ não existe. Rode npm run build primeiro.");

// 2. Verificar arquivos obrigatórios do build estático + Pagefind + APIs
const requiredFiles = [
  "index.html",
  "cronologia/index.html",
  "buscar/index.html",
  "glossario/index.html",
  "indice/index.html",
  "jogos/index.html",
  "sobre/index.html",
  "pagefind/pagefind.js",
  "api/entities.public.json",
  "api/graph.public.json",
  "api/codex-manifest.public.json",
  "_headers",
  "_redirects",
];

for (const sec of SITE_CONFIG.sections) {
  requiredFiles.push(`${sec.id}/index.html`);
}
for (const entry of ALL_ENTRIES) {
  requiredFiles.push(`verbete/${entry.id}/index.html`);
  requiredFiles.push(`id/${entry.id}/index.html`);
}

for (const rel of requiredFiles) {
  const full = path.join(distDir, rel);
  assert(fs.existsSync(full), `Arquivo obrigatório ausente em dist/: ${rel}`);
}

// 3. Varrer todos os arquivos em dist/ (HTML, JSON, JS/Pagefind) contra spoilers e quarentena
function walkFiles(dir: string): string[] {
  const out: string[] = [];
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, item.name);
    if (item.isDirectory()) {
      out.push(...walkFiles(full));
    } else if (item.isFile()) {
      out.push(full);
    }
  }
  return out;
}

const distFiles = walkFiles(distDir);
const scannableExts = new Set([".html", ".json", ".js", ".xml", ".txt"]);
let scannedCount = 0;
let checkedLinks = 0;

const basePath = (process.env.SITE_BASE || "/").replace(/\/$/, "");

function stripBase(hrefPath: string): string {
  const clean = hrefPath.split("#")[0].split("?")[0];
  if (basePath && (clean === basePath || clean.startsWith(`${basePath}/`))) {
    return clean.slice(basePath.length) || "/";
  }
  return clean;
}

function internalTargetExists(hrefPath: string): boolean {
  const clean = stripBase(hrefPath);
  if (!clean || clean === "/") {
    return fs.existsSync(path.join(distDir, "index.html"));
  }
  const rel = clean.replace(/^\/+/, "");
  const direct = path.join(distDir, rel);
  const asIndex = path.join(distDir, rel, "index.html");
  return (
    (fs.existsSync(direct) && fs.statSync(direct).isFile()) ||
    fs.existsSync(asIndex)
  );
}

for (const filePath of distFiles) {
  const ext = path.extname(filePath).toLowerCase();
  const rel = path.relative(distDir, filePath);
  if (!scannableExts.has(ext)) continue;

  const content = fs.readFileSync(filePath, "utf-8");
  assertTextClean(content, rel);
  scannedCount += 1;

  if (ext === ".html") {
    const rx = /href="(\/[^"]*)"/g;
    let match: RegExpExecArray | null;
    while ((match = rx.exec(content)) !== null) {
      const target = match[1];
      const normalized = stripBase(target);
      if (normalized.startsWith("/_astro/") || normalized === "/favicon.svg") continue;
      assert(
        internalTargetExists(target),
        `Link interno quebrado em ${rel}: href="${target}"`
      );
      checkedLinks += 1;
    }
  }
}

console.log(
  `✅ Verificação concluída: ${ALL_ENTRIES.length} verbetes, ${scannedCount} arquivos varridos contra spoilers/quarentena, ${checkedLinks} links internos validados e teste negativo aprovado.`
);
