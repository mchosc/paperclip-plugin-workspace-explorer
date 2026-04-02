/** Directories and files hidden by default in the file tree. */
export const DEFAULT_IGNORE_PATTERNS: string[] = [
  ".git",
  "node_modules",
  "__pycache__",
  ".DS_Store",
  ".venv",
  ".env",
  ".next",
  ".nuxt",
  ".svelte-kit",
  "dist",
  "build",
  ".cache",
  ".turbo",
  "coverage",
  ".nyc_output",
  "*.pyc",
  "*.pyo",
  ".tsbuildinfo",
  "Thumbs.db",
];

/**
 * Check whether a filename matches any of the ignore patterns.
 * Supports exact name matches and simple `*.ext` glob patterns.
 */
export function shouldIgnore(name: string, patterns: string[]): boolean {
  for (const pattern of patterns) {
    if (pattern.startsWith("*.")) {
      if (name.endsWith(pattern.slice(1))) return true;
    } else if (name === pattern) {
      return true;
    }
  }
  return false;
}
