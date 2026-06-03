#!/usr/bin/env bun
// Keeps the Biome `noRestrictedImports` boundary in sync with the actual apps/ set,
// and guards the natural-barrier invariant that apps must not expose `exports`/`main`.
//
// Why this exists: libs ↔ apps boundary is enforced by Biome via an overrides[] block
// scoped to packages source files. The patterns[0].group array must enumerate every
// app's bare package name (e.g. "ax-ui"); without that, a lib doing
//   import x from "new-app"
// slips through Biome (the relative-path glob still blocks ../../apps/...).
// Forgetting the manual edit silently weakens the boundary — this script removes that.
//
// Modes:
//   default (write): rewrite biome.json so the group matches the live apps/ set.
//   --check        : exit non-zero if biome.json is out of sync, or if any app
//                    declares `exports`/`main` (breaks the apps-aren't-importable barrier).
//
// Wired into lefthook.yml pre-push so violations block the push.

import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const APPS_DIR = "apps";
const BIOME_PATH = "biome.json";
const PACKAGES_GLOB = "packages/**/*.{ts,tsx}";
const APPS_PATH_GLOB = "**/apps/**";

const mode: "check" | "write" = process.argv.includes("--check") ? "check" : "write";

// Snapshot the current `apps/*` directory set; only real directories count as apps.
const appNames = readdirSync(APPS_DIR, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();

// Natural-barrier guard: an app that exposes `exports` or `main` becomes importable as a
// library, which silently bypasses the Biome rule. Detect and fail-loud.
const violators: { app: string; field: string }[] = [];
for (const app of appNames) {
  const pkgPath = join(APPS_DIR, app, "package.json");
  const pkg = JSON.parse(readFileSync(pkgPath, "utf8")) as Record<string, unknown>;
  if (pkg.exports != null) violators.push({ app, field: "exports" });
  if (pkg.main != null) violators.push({ app, field: "main" });
}

if (violators.length > 0) {
  console.error("✖ Apps with `exports`/`main` break the libs↮apps boundary:");
  for (const v of violators) console.error(`  - apps/${v.app}/package.json has "${v.field}"`);
  console.error("  Remove the field; apps are entry points, never importable libraries.");
  process.exit(1);
}

const expected = [...appNames, APPS_PATH_GLOB];

type BiomeConfig = {
  overrides?: {
    includes?: string[];
    linter?: {
      rules?: {
        style?: {
          noRestrictedImports?: {
            options?: {
              patterns?: { group?: string[] }[];
            };
          };
        };
      };
    };
  }[];
};

const biomeRaw = readFileSync(BIOME_PATH, "utf8");
const biome = JSON.parse(biomeRaw) as BiomeConfig;

const overrideIdx = biome.overrides?.findIndex((o) => o.includes?.includes(PACKAGES_GLOB)) ?? -1;
if (overrideIdx < 0 || !biome.overrides) {
  console.error(`✖ No override scoped to "${PACKAGES_GLOB}" found in ${BIOME_PATH}.`);
  process.exit(1);
}

const patterns =
  biome.overrides[overrideIdx]?.linter?.rules?.style?.noRestrictedImports?.options?.patterns;
const pattern = patterns?.[0];
if (!pattern || !Array.isArray(pattern.group)) {
  console.error(`✖ Boundary override is missing patterns[0].group in ${BIOME_PATH}.`);
  process.exit(1);
}

const inSync = JSON.stringify(pattern.group) === JSON.stringify(expected);

if (mode === "check") {
  if (!inSync) {
    console.error("✖ biome.json app-import group is out of sync with apps/*.");
    console.error(`  expected: ${JSON.stringify(expected)}`);
    console.error(`  current:  ${JSON.stringify(pattern.group)}`);
    console.error("  Run: bun run scripts/sync-biome-app-imports.ts");
    process.exit(1);
  }
  console.log("✓ biome.json app-import group in sync.");
  process.exit(0);
}

if (inSync) {
  console.log("✓ biome.json already in sync; nothing to write.");
  process.exit(0);
}

pattern.group = expected;
// Preserve trailing newline; Biome's formatter will normalize indentation on next run.
writeFileSync(BIOME_PATH, `${JSON.stringify(biome, null, 2)}\n`);
console.log(`✓ Wrote group: ${JSON.stringify(expected)}`);
console.log("  Run `bunx biome format --write biome.json` to re-apply formatting.");
