#!/usr/bin/env bun

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";

const MAX_NAME_LENGTH = 64;

type SkillSpec = {
  name: string;
  description: string;
  force: boolean;
};

function normalizeSkillName(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

function titleCase(name: string): string {
  return name
    .split("-")
    .filter(Boolean)
    .map((part) => part.slice(0, 1).toUpperCase() + part.slice(1))
    .join(" ");
}

function yamlQuote(value: string): string {
  return JSON.stringify(value);
}

function usage(): never {
  throw new Error('Usage: bun run skill:add <skill-name> "<trigger description>" [--force]');
}

function parseArgs(argv: string[]): SkillSpec {
  const force = argv.includes("--force");
  const positional = argv.filter((arg) => arg !== "--force");
  const rawName = positional[0];
  const description = positional.slice(1).join(" ").trim();

  if (!rawName || !description) {
    usage();
  }

  const name = normalizeSkillName(rawName);
  if (!name) {
    throw new Error("Skill name must include at least one letter or digit.");
  }
  if (name.length > MAX_NAME_LENGTH) {
    throw new Error(`Skill name is too long: ${name.length} > ${MAX_NAME_LENGTH}.`);
  }

  return { name, description, force };
}

async function pathExists(path: string): Promise<boolean> {
  try {
    await readFile(path);
    return true;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return false;
    }
    throw error;
  }
}

async function writeGeneratedFile(path: string, content: string, force: boolean) {
  if (!force && (await pathExists(path))) {
    throw new Error(`Refusing to overwrite existing file: ${path}`);
  }
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, content);
}

function skillMarkdown(spec: SkillSpec): string {
  const displayName = titleCase(spec.name);
  return `---
name: ${yamlQuote(spec.name)}
description: ${yamlQuote(spec.description)}
---

# ${displayName}

Use this skill when the user request matches the frontmatter description.

## Workflow

1. Read the relevant project instructions first, starting with \`AGENTS.md\`.
2. Inspect the nearest source files, docs, or config before editing.
3. Follow existing repository patterns and keep changes scoped.
4. Add scripts or references only when they remove repeated work or preserve non-obvious context.
5. Validate with the narrowest relevant command before finishing.

## Guardrails

- Keep this skill concise and task-specific.
- Put long examples in \`references/\`.
- Do not duplicate broad project rules already covered by \`AGENTS.md\`.
`;
}

function openAiYaml(spec: SkillSpec): string {
  const displayName = titleCase(spec.name);
  const shortDescription = `Use ${displayName} project workflow`.slice(0, 64);
  return Bun.YAML.stringify({
    interface: {
      display_name: displayName,
      short_description: shortDescription,
      default_prompt: `Use $${spec.name} to handle this project workflow.`,
    },
  });
}

function claudeCommand(spec: SkillSpec): string {
  return `# /${spec.name}

Use the project skill \`${spec.name}\`.

Read \`.claude/skills/${spec.name}/SKILL.md\` first, then follow the canonical workflow in \`.agents/skills/${spec.name}/SKILL.md\` when available.

User input after the command is the task payload.
`;
}

function cursorRule(spec: SkillSpec): string {
  const frontmatter = Bun.YAML.stringify({
    description: spec.description,
    globs: "",
    alwaysApply: false,
  }).trim();
  return `---
${frontmatter}
---

# ${titleCase(spec.name)}

Use project skill \`${spec.name}\` when the request matches this rule.

Canonical workflow: \`.agents/skills/${spec.name}/SKILL.md\`.
`;
}

function copilotInstruction(spec: SkillSpec): string {
  return `---
applyTo: "**"
---

# ${titleCase(spec.name)}

Use this instruction when the user request matches:

${spec.description}

Canonical workflow: \`.agents/skills/${spec.name}/SKILL.md\`.
`;
}

async function updateCopilotIndex(repoRoot: string, spec: SkillSpec) {
  const path = join(repoRoot, ".github/copilot-instructions.md");
  const markerStart = "<!-- project-ai-skills:start -->";
  const markerEnd = "<!-- project-ai-skills:end -->";
  const entry = `- \`${spec.name}\`: see \`.github/instructions/${spec.name}.instructions.md\` and \`.agents/skills/${spec.name}/SKILL.md\`.`;

  const existing = (await pathExists(path)) ? await readFile(path, "utf8") : "";
  const base = existing.trim()
    ? existing.trim()
    : "# Copilot Instructions\n\nRead `AGENTS.md` first for project rules.";

  const blockPattern = new RegExp(`${markerStart}[\\s\\S]*?${markerEnd}`);
  if (blockPattern.test(base)) {
    const currentBlock = base.match(blockPattern)?.[0] ?? "";
    if (currentBlock.includes(`\`${spec.name}\``)) {
      return;
    }
    const nextBlock = currentBlock.replace(markerEnd, `${entry}\n${markerEnd}`);
    await writeGeneratedFile(path, `${base.replace(blockPattern, nextBlock)}\n`, true);
    return;
  }

  const block = `${markerStart}
## Project AI Skills

${entry}
${markerEnd}`;
  await writeGeneratedFile(path, `${base}\n\n${block}\n`, true);
}

function parseFrontmatter(content: string, file: string): Record<string, unknown> {
  const match = content.match(/^---\n([\s\S]*?)\n---/);
  if (!match) {
    throw new Error(`Missing YAML frontmatter: ${file}`);
  }
  return Bun.YAML.parse(match[1]) as Record<string, unknown>;
}

async function validateSkillFile(path: string, expectedName: string) {
  const frontmatter = parseFrontmatter(await readFile(path, "utf8"), path);
  if (frontmatter.name !== expectedName) {
    throw new Error(`${path}: expected name '${expectedName}'.`);
  }
  if (typeof frontmatter.description !== "string" || !frontmatter.description.trim()) {
    throw new Error(`${path}: description must be a non-empty string.`);
  }
}

async function main() {
  const repoRoot = resolve(import.meta.dir, "../../../..");
  const spec = parseArgs(Bun.argv.slice(2));
  const skillMd = skillMarkdown(spec);

  const files = new Map<string, string>([
    [join(repoRoot, ".agents/skills", spec.name, "SKILL.md"), skillMd],
    [join(repoRoot, ".agents/skills", spec.name, "agents/openai.yaml"), openAiYaml(spec)],
    [join(repoRoot, ".claude/skills", spec.name, "SKILL.md"), skillMd],
    [join(repoRoot, ".claude/commands", `${spec.name}.md`), claudeCommand(spec)],
    [join(repoRoot, ".cursor/rules", `${spec.name}.mdc`), cursorRule(spec)],
    [
      join(repoRoot, ".github/instructions", `${spec.name}.instructions.md`),
      copilotInstruction(spec),
    ],
  ]);

  for (const [path, content] of files) {
    await writeGeneratedFile(path, content, spec.force);
  }
  await updateCopilotIndex(repoRoot, spec);
  await validateSkillFile(join(repoRoot, ".agents/skills", spec.name, "SKILL.md"), spec.name);
  await validateSkillFile(join(repoRoot, ".claude/skills", spec.name, "SKILL.md"), spec.name);

  process.stdout.write(
    `Created project skill '${spec.name}' for Codex, Claude, Cursor, and Copilot.\n`,
  );
}

main().catch((error: unknown) => {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
});
