#!/usr/bin/env bun
import { existsSync, readdirSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import ts from "typescript";

const DEPRECATED_DIAGNOSTIC_CODE = 6385;
const ROOT = process.cwd();

function findProjectConfigs() {
  const configs = ["tsconfig.json"];
  for (const dir of ["apps", "packages"]) {
    if (!existsSync(dir)) continue;
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const configPath = join(dir, entry.name, "tsconfig.json");
      if (existsSync(configPath)) configs.push(configPath);
    }
  }
  return configs;
}

type ParsedProject = { kind: "parsed"; parsed: ts.ParsedCommandLine };
type FailedProject = { kind: "failed"; diagnostics: ts.Diagnostic[] };

function parseProject(configPath: string): ParsedProject | FailedProject {
  const config = ts.readConfigFile(configPath, ts.sys.readFile);
  if (config.error) return { kind: "failed", diagnostics: [config.error] };

  const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, dirname(configPath));

  if (parsed.errors.length > 0) return { kind: "failed", diagnostics: parsed.errors };
  return { kind: "parsed", parsed };
}

function createLanguageService(fileNames: string[], options: ts.CompilerOptions) {
  const versions = new Map(fileNames.map((fileName) => [fileName, "0"]));
  const host: ts.LanguageServiceHost = {
    getCompilationSettings: () => options,
    getCurrentDirectory: () => ROOT,
    getDefaultLibFileName: (compilerOptions) => ts.getDefaultLibFilePath(compilerOptions),
    getScriptFileNames: () => fileNames,
    getScriptSnapshot: (fileName) => {
      if (!ts.sys.fileExists(fileName)) return undefined;
      const contents = ts.sys.readFile(fileName);
      return contents == null ? undefined : ts.ScriptSnapshot.fromString(contents);
    },
    getScriptVersion: (fileName) => versions.get(fileName) ?? "0",
    readDirectory: ts.sys.readDirectory,
    readFile: ts.sys.readFile,
    fileExists: ts.sys.fileExists,
  };

  return ts.createLanguageService(host, ts.createDocumentRegistry());
}

function formatDiagnostic(diagnostic: ts.Diagnostic) {
  const message = ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n");
  if (!diagnostic.file || diagnostic.start == null) return message;

  const { line, character } = diagnostic.file.getLineAndCharacterOfPosition(diagnostic.start);
  const path = relative(ROOT, diagnostic.file.fileName);
  return `${path}:${line + 1}:${character + 1} - ${message}`;
}

const diagnostics: string[] = [];
const seen = new Set<string>();

for (const configPath of findProjectConfigs()) {
  const project = parseProject(configPath);
  if (project.kind === "failed") {
    diagnostics.push(...project.diagnostics.map(formatDiagnostic));
    continue;
  }

  const fileNames = project.parsed.fileNames.filter(
    (fileName) => !fileName.includes("/node_modules/") && !fileName.endsWith(".d.ts"),
  );
  const service = createLanguageService(fileNames, project.parsed.options);

  for (const fileName of fileNames) {
    for (const diagnostic of service.getSuggestionDiagnostics(fileName)) {
      if (diagnostic.code !== DEPRECATED_DIAGNOSTIC_CODE) continue;
      const formatted = formatDiagnostic(diagnostic);
      const key = `${configPath}:${formatted}`;
      if (seen.has(key)) continue;
      seen.add(key);
      diagnostics.push(formatted);
    }
  }
}

if (diagnostics.length > 0) {
  console.error("Deprecated TypeScript APIs found:");
  for (const diagnostic of diagnostics) console.error(`  ${diagnostic}`);
  process.exit(1);
}

console.log("✓ no deprecated TypeScript APIs found.");
