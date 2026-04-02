import * as path from "node:path";

const EXTENSION_MAP: Record<string, string> = {
  ".js": "javascript",
  ".jsx": "javascript",
  ".mjs": "javascript",
  ".cjs": "javascript",
  ".ts": "typescript",
  ".tsx": "typescript",
  ".mts": "typescript",
  ".cts": "typescript",
  ".py": "python",
  ".pyw": "python",
  ".json": "json",
  ".jsonc": "json",
  ".json5": "json",
  ".html": "html",
  ".htm": "html",
  ".css": "css",
  ".scss": "css",
  ".less": "css",
  ".md": "markdown",
  ".mdx": "markdown",
  ".yaml": "yaml",
  ".yml": "yaml",
  ".rs": "rust",
  ".c": "cpp",
  ".cc": "cpp",
  ".cpp": "cpp",
  ".cxx": "cpp",
  ".h": "cpp",
  ".hpp": "cpp",
  ".hxx": "cpp",
  ".java": "java",
  ".xml": "xml",
  ".svg": "xml",
  ".xsl": "xml",
  ".xsd": "xml",
  ".sql": "sql",
  ".sh": "shell",
  ".bash": "shell",
  ".zsh": "shell",
  ".fish": "shell",
  ".go": "go",
  ".php": "php",
  ".toml": "yaml",
  ".ini": "yaml",
  ".cfg": "yaml",
  ".env": "shell",
  ".dockerfile": "shell",
};

const FILENAME_MAP: Record<string, string> = {
  Dockerfile: "shell",
  Makefile: "shell",
  Jenkinsfile: "shell",
  ".gitignore": "shell",
  ".dockerignore": "shell",
};

/**
 * Detect language key from a file path. Returns null if unrecognised.
 */
export function detectLanguage(filePath: string): string | null {
  const basename = path.basename(filePath);
  if (FILENAME_MAP[basename]) return FILENAME_MAP[basename];
  const ext = path.extname(filePath).toLowerCase();
  return EXTENSION_MAP[ext] ?? null;
}
