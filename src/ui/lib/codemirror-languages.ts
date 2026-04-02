import type { Extension } from "@codemirror/state";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { json } from "@codemirror/lang-json";
import { html } from "@codemirror/lang-html";
import { css } from "@codemirror/lang-css";
import { markdown } from "@codemirror/lang-markdown";
import { yaml } from "@codemirror/lang-yaml";
import { rust } from "@codemirror/lang-rust";
import { cpp } from "@codemirror/lang-cpp";
import { java } from "@codemirror/lang-java";
import { xml } from "@codemirror/lang-xml";
import { sql } from "@codemirror/lang-sql";
import { go } from "@codemirror/lang-go";
import { php } from "@codemirror/lang-php";

const EXTENSION_MAP: Record<string, string> = {
  ".js": "javascript", ".jsx": "jsx", ".mjs": "javascript", ".cjs": "javascript",
  ".ts": "typescript", ".tsx": "tsx", ".mts": "typescript", ".cts": "typescript",
  ".py": "python", ".pyw": "python",
  ".json": "json", ".jsonc": "json", ".json5": "json",
  ".html": "html", ".htm": "html",
  ".css": "css", ".scss": "css", ".less": "css",
  ".md": "markdown", ".mdx": "markdown",
  ".yaml": "yaml", ".yml": "yaml", ".toml": "yaml",
  ".rs": "rust",
  ".c": "cpp", ".cc": "cpp", ".cpp": "cpp", ".cxx": "cpp",
  ".h": "cpp", ".hpp": "cpp", ".hxx": "cpp",
  ".java": "java",
  ".xml": "xml", ".svg": "xml", ".xsl": "xml", ".xsd": "xml",
  ".sql": "sql",
  ".sh": "shell", ".bash": "shell", ".zsh": "shell",
  ".go": "go",
  ".php": "php",
};

const FILENAME_MAP: Record<string, string> = {
  Dockerfile: "shell",
  Makefile: "shell",
  Jenkinsfile: "shell",
};

function getLanguageKey(filePath: string): string | null {
  const basename = filePath.split("/").pop() ?? "";
  if (FILENAME_MAP[basename]) return FILENAME_MAP[basename];
  const dotIdx = basename.lastIndexOf(".");
  if (dotIdx < 0) return null;
  const ext = basename.slice(dotIdx).toLowerCase();
  return EXTENSION_MAP[ext] ?? null;
}

const LANGUAGE_EXTENSIONS: Record<string, () => Extension> = {
  javascript: () => javascript(),
  jsx: () => javascript({ jsx: true }),
  typescript: () => javascript({ typescript: true }),
  tsx: () => javascript({ jsx: true, typescript: true }),
  python: () => python(),
  json: () => json(),
  html: () => html(),
  css: () => css(),
  markdown: () => markdown(),
  yaml: () => yaml(),
  rust: () => rust(),
  cpp: () => cpp(),
  java: () => java(),
  xml: () => xml(),
  sql: () => sql(),
  shell: () => [], // No dedicated shell extension; fallback to plain text
  go: () => go(),
  php: () => php(),
};

/**
 * Get a CodeMirror language extension for a file path.
 * Returns an empty array if no language is recognised.
 */
export function getLanguageExtension(filePath: string): Extension {
  const key = getLanguageKey(filePath);
  if (!key) return [];
  const factory = LANGUAGE_EXTENSIONS[key];
  return factory ? factory() : [];
}
