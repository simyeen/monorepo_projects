#!/usr/bin/env bun

import { readdir, readFile } from "node:fs/promises";
import { basename, dirname, join, resolve } from "node:path";

type ParsedFrontmatter = Record<string, unknown>;

function parseFrontmatter(content: string, path: string): ParsedFrontmatter {
  const match = content.match(/^---\n([\s\S]*?)\n---/);
  if (!match) {
    throw new Error(`${path}: missing YAML frontmatter.`);
  }
  const parsed = Bun.YAML.parse(match[1]);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error(`${path}: frontmatter must be a YAML object.`);
  }
  return parsed as ParsedFrontmatter;
}

function validateQuotedDescription(path: string, content: string) {
  const match = content.match(/^---\n([\s\S]*?)\n---/);
  const frontmatterText = match?.[1] ?? "";
  const descriptionLine = frontmatterText
    .split("\n")
    .find((line) => line.trimStart().startsWith("description:"));

  if (!descriptionLine) {
    throw new Error(`${path}: missing description line.`);
  }

  if (!/^\s*description:\s*(['"]).*\1\s*$/.test(descriptionLine)) {
    throw new Error(`${path}: description must be a quoted YAML string.`);
  }
}

function validateSkillFrontmatter(path: string, content: string, frontmatter: ParsedFrontmatter) {
  const allowed = new Set(["name", "description", "metadata"]);
  for (const key of Object.keys(frontmatter)) {
    if (!allowed.has(key)) {
      throw new Error(`${path}: unexpected SKILL.md frontmatter key '${key}'.`);
    }
  }

  if (typeof frontmatter.name !== "string" || !/^[a-z0-9-]{1,64}$/.test(frontmatter.name)) {
    throw new Error(`${path}: name must be lowercase kebab-case, max 64 chars.`);
  }
  if (
    frontmatter.name.startsWith("-") ||
    frontmatter.name.endsWith("-") ||
    frontmatter.name.includes("--")
  ) {
    throw new Error(`${path}: name cannot start/end with '-' or contain '--'.`);
  }
  if (typeof frontmatter.description !== "string" || !frontmatter.description.trim()) {
    throw new Error(`${path}: description must be a non-empty string.`);
  }
  if (frontmatter.description.length > 1024) {
    throw new Error(`${path}: description must be 1024 chars or fewer.`);
  }
  validateQuotedDescription(path, content);
}

function validateOpenAiYaml(path: string, parsed: ParsedFrontmatter) {
  const skillName = basename(dirname(dirname(path)));
  const interfaceConfig = parsed.interface;
  if (!interfaceConfig || typeof interfaceConfig !== "object" || Array.isArray(interfaceConfig)) {
    throw new Error(`${path}: missing interface object.`);
  }
  const defaultPrompt = (interfaceConfig as Record<string, unknown>).default_prompt;
  if (typeof defaultPrompt !== "string" || !defaultPrompt.includes(`$${skillName}`)) {
    throw new Error(`${path}: interface.default_prompt must include '$${skillName}'.`);
  }
}

async function validateYamlFile(path: string) {
  const content = await readFile(path, "utf8");
  if (basename(path) === "SKILL.md") {
    validateSkillFrontmatter(path, content, parseFrontmatter(content, path));
    return;
  }
  if (path.endsWith("agents/openai.yaml")) {
    validateOpenAiYaml(path, Bun.YAML.parse(content) as ParsedFrontmatter);
    return;
  }
  if (path.endsWith(".mdc") || path.endsWith(".instructions.md")) {
    parseFrontmatter(content, path);
    return;
  }
  if (path.endsWith(".yaml") || path.endsWith(".yml")) {
    Bun.YAML.parse(content);
  }
}

async function listFiles(dir: string): Promise<string[]> {
  try {
    const entries = await readdir(dir, { withFileTypes: true });
    const nested = await Promise.all(
      entries.map((entry) => {
        const path = join(dir, entry.name);
        return entry.isDirectory() ? listFiles(path) : Promise.resolve([path]);
      }),
    );
    return nested.flat();
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return [];
    }
    throw error;
  }
}

async function main() {
  const repoRoot = resolve(import.meta.dir, "../../../..");
  const candidates = (
    await Promise.all(
      [".agents/skills", ".claude/skills", ".cursor/rules", ".github/instructions"].map((dir) =>
        listFiles(join(repoRoot, dir)),
      ),
    )
  )
    .flat()
    .filter(
      (path) =>
        basename(path) === "SKILL.md" ||
        path.endsWith(".yaml") ||
        path.endsWith(".yml") ||
        path.endsWith(".mdc") ||
        path.endsWith(".instructions.md"),
    );

  for (const path of candidates) {
    await validateYamlFile(path);
  }

  process.stdout.write(`Validated ${candidates.length} AI skill/instruction files.\n`);
}

main().catch((error: unknown) => {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
});
