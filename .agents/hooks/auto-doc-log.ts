#!/usr/bin/env bun
/**
 * Opt-in agent note hook.
 *
 * This script writes to the nearest folder-local `AGENTS.md` only when the caller
 * provides an explicit durable note through `AGENTS_DOC_NOTE`.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, relative, resolve, sep } from "node:path";

type HookPayload = {
  tool_name?: string;
  tool_input?: { file_path?: string };
  tool_response?: { success?: boolean; error?: string };
};

const TRACKED_TOOLS = new Set(["Write", "Edit", "MultiEdit"]);
const REPO_ROOT = resolve(import.meta.dir, "..", "..");
const TRACKED_PREFIXES = ["apps", "packages", "src"];
const NOTE_ENV = "AGENTS_DOC_NOTE";

const IGNORED_PREFIXES = [
  "node_modules",
  ".next",
  "dist",
  "build",
  "coverage",
  ".bun",
  ".agents",
  ".claude",
  "docs",
];

const IGNORED_BASENAMES = new Set([
  "AGENTS.md",
  "bun.lock",
  "package-lock.json",
  "yarn.lock",
  "pnpm-lock.yaml",
]);

/** Pads date/time fields for stable `YYYY-MM-DD HH:mm` history stamps. */
function pad(n: number): string {
  return n.toString().padStart(2, "0");
}

/** Returns a local-time timestamp for human-readable per-folder history entries. */
function stamp(): string {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Reads the JSON hook payload from stdin; empty input means no-op. */
async function readStdin(): Promise<string> {
  const chunks: Uint8Array[] = [];
  for await (const chunk of Bun.stdin.stream()) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString("utf8");
}

/** Keeps generated logs scoped to source folders and away from build/tooling output. */
function isTracked(rel: string): boolean {
  if (rel.startsWith("..")) return false;
  const parts = rel.split(sep);
  const first = parts[0];
  if (!first) return false;
  if (!TRACKED_PREFIXES.includes(first)) return false;
  if (IGNORED_PREFIXES.includes(first)) return false;
  const base = parts[parts.length - 1] ?? "";
  if (IGNORED_BASENAMES.has(base)) return false;
  return true;
}

/** Creates the nearest folder-local `AGENTS.md` scaffold when the folder lacks one. */
function ensureAgentsMd(dir: string): string {
  const path = resolve(dir, "AGENTS.md");
  if (!existsSync(path)) {
    mkdirSync(dir, { recursive: true });
    const rel = relative(REPO_ROOT, dir) || ".";
    writeFileSync(
      path,
      `# AGENTS — ${rel}\n\n## Purpose\n\n_TODO: 1-3 lines about what this folder owns._\n\n## History\n\n`,
    );
  }
  return path;
}

/** Collapses whitespace so one note stays one durable history line. */
function normalizeNote(raw: string | undefined): string | undefined {
  const note = raw?.trim().replace(/\s+/g, " ");
  return note ? note : undefined;
}

/** Prepends a single latest-first history line under the existing `## History` section. */
function appendHistory(agentsPath: string, line: string): void {
  const existing = readFileSync(agentsPath, "utf8");
  const marker = "## History";
  const idx = existing.indexOf(marker);
  if (idx < 0) {
    writeFileSync(agentsPath, `${existing.trimEnd()}\n\n## History\n\n- ${line}\n`);
    return;
  }
  const before = existing.slice(0, idx + marker.length);
  const after = existing.slice(idx + marker.length);
  const afterTrimmed = after.replace(/^\n+/, "");
  writeFileSync(agentsPath, `${before}\n\n- ${line}\n${afterTrimmed}`);
}

/** Parses agent hook input and records an explicit durable note when requested. */
async function main(): Promise<void> {
  const note = normalizeNote(process.env[NOTE_ENV]);
  if (!note) return;

  const raw = await readStdin();
  if (!raw.trim()) return;

  let payload: HookPayload;
  try {
    payload = JSON.parse(raw) as HookPayload;
  } catch {
    return;
  }

  const tool = payload.tool_name ?? "";
  if (!TRACKED_TOOLS.has(tool)) return;
  if (payload.tool_response && payload.tool_response.success === false) return;

  const filePath = payload.tool_input?.file_path;
  if (!filePath) return;

  const absPath = resolve(filePath);
  const rel = relative(REPO_ROOT, absPath);
  if (!isTracked(rel)) return;

  const folder = dirname(absPath);
  const agentsPath = ensureAgentsMd(folder);
  appendHistory(agentsPath, `${stamp()} — ${note}`);
}

main().catch((err: unknown) => {
  console.error("auto-doc-log:", err);
});
