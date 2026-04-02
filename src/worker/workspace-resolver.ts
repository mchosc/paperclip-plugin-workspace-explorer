import * as path from "node:path";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const PATH_LIKE_PATTERN = /[\\/]/;
const WINDOWS_DRIVE_PATH_PATTERN = /^[A-Za-z]:[\\/]/;

export function looksLikePath(value: string): boolean {
  const normalized = value.trim();
  return (
    (PATH_LIKE_PATTERN.test(normalized) ||
      WINDOWS_DRIVE_PATH_PATTERN.test(normalized)) &&
    !UUID_PATTERN.test(normalized)
  );
}

export function sanitizeWorkspacePath(pathValue: string): string {
  return looksLikePath(pathValue) ? pathValue.trim() : "";
}

/**
 * Resolve a path within a workspace, returning null if the resolved path
 * escapes the workspace root (path traversal protection).
 */
export function resolveWorkspace(
  workspacePath: string,
  requestedPath?: string,
): string | null {
  const root = path.resolve(workspacePath);
  const resolved = requestedPath ? path.resolve(root, requestedPath) : root;
  const relative = path.relative(root, resolved);
  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    return null;
  }
  return resolved;
}
