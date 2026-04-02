import { promises as fs } from "node:fs";
import * as path from "node:path";
import { resolveWorkspace, sanitizeWorkspacePath } from "./workspace-resolver.js";
import { shouldIgnore, DEFAULT_IGNORE_PATTERNS } from "./ignore-patterns.js";
import { isBinaryBuffer, isImageFile, getImageMime } from "./binary-detect.js";
import { DEFAULT_MAX_FILE_SIZE, DEFAULT_MAX_DIR_ENTRIES } from "../constants.js";

export interface FileEntry {
  name: string;
  path: string;
  isDirectory: boolean;
  size?: number;
  modifiedAt?: string;
}

export interface ListDirectoryResult {
  entries: FileEntry[];
  ignoredCount: number;
  truncated: boolean;
}

export interface ReadFileResult {
  content: string | null;
  error?: string;
  isBinary?: boolean;
  isImage?: boolean;
  mimeType?: string;
  sizeBytes: number;
}

export async function listDirectory(
  workspacePath: string,
  directoryPath: string,
  options: {
    showHidden?: boolean;
    ignorePatterns?: string[];
    maxEntries?: number;
  } = {},
): Promise<ListDirectoryResult> {
  const dirPath = resolveWorkspace(workspacePath, directoryPath);
  if (!dirPath) return { entries: [], ignoredCount: 0, truncated: false };

  let stat;
  try {
    stat = await fs.stat(dirPath);
  } catch {
    return { entries: [], ignoredCount: 0, truncated: false };
  }
  if (!stat.isDirectory()) return { entries: [], ignoredCount: 0, truncated: false };

  const names = await fs.readdir(dirPath);
  const patterns = options.ignorePatterns ?? DEFAULT_IGNORE_PATTERNS;
  const showHidden = options.showHidden ?? false;
  const maxEntries = options.maxEntries ?? DEFAULT_MAX_DIR_ENTRIES;

  let ignoredCount = 0;
  const entries: FileEntry[] = [];

  for (const name of names) {
    if (!showHidden && shouldIgnore(name, patterns)) {
      ignoredCount++;
      continue;
    }

    const fullPath = path.join(dirPath, name);
    try {
      const entryStat = await fs.lstat(fullPath);
      entries.push({
        name,
        path: path.relative(workspacePath, fullPath),
        isDirectory: entryStat.isDirectory(),
        size: entryStat.isDirectory() ? undefined : entryStat.size,
        modifiedAt: entryStat.mtime.toISOString(),
      });
    } catch {
      // Skip entries we can't stat (broken symlinks, permission errors)
    }

    if (entries.length >= maxEntries) break;
  }

  // Sort: directories first, then alphabetical
  entries.sort((a, b) => {
    if (a.isDirectory !== b.isDirectory) return a.isDirectory ? -1 : 1;
    return a.name.localeCompare(b.name);
  });

  return { entries, ignoredCount, truncated: entries.length >= maxEntries };
}

export async function readFile(
  workspacePath: string,
  filePath: string,
  maxSizeBytes: number = DEFAULT_MAX_FILE_SIZE,
): Promise<ReadFileResult> {
  const fullPath = resolveWorkspace(workspacePath, filePath);
  if (!fullPath) return { content: null, error: "Path outside workspace", sizeBytes: 0 };

  let stat;
  try {
    stat = await fs.stat(fullPath);
  } catch {
    return { content: null, error: "File not found", sizeBytes: 0 };
  }

  if (!stat.isFile()) return { content: null, error: "Not a file", sizeBytes: stat.size };

  // Image files — return base64
  if (isImageFile(filePath)) {
    if (stat.size > maxSizeBytes) {
      return {
        content: null,
        error: `Image too large (${(stat.size / 1024).toFixed(0)} KB)`,
        isImage: true,
        mimeType: getImageMime(filePath),
        sizeBytes: stat.size,
      };
    }
    const buffer = await fs.readFile(fullPath);
    return {
      content: buffer.toString("base64"),
      isImage: true,
      mimeType: getImageMime(filePath),
      sizeBytes: stat.size,
    };
  }

  // Size check
  if (stat.size > maxSizeBytes) {
    return {
      content: null,
      error: `File too large (${(stat.size / 1024).toFixed(0)} KB, limit ${(maxSizeBytes / 1024).toFixed(0)} KB)`,
      sizeBytes: stat.size,
    };
  }

  // Binary check
  const buffer = await fs.readFile(fullPath);
  if (isBinaryBuffer(buffer)) {
    return {
      content: null,
      error: "Binary file",
      isBinary: true,
      sizeBytes: stat.size,
    };
  }

  return { content: buffer.toString("utf-8"), sizeBytes: stat.size };
}

export async function writeFile(
  workspacePath: string,
  filePath: string,
  content: string,
): Promise<{ ok: boolean; bytes: number }> {
  const fullPath = resolveWorkspace(workspacePath, filePath);
  if (!fullPath) throw new Error("Path outside workspace");

  const stat = await fs.stat(fullPath);
  if (!stat.isFile()) throw new Error("Not a file");

  await fs.writeFile(fullPath, content, "utf-8");
  return { ok: true, bytes: Buffer.byteLength(content, "utf-8") };
}

export async function deleteFile(
  workspacePath: string,
  filePath: string,
): Promise<{ ok: boolean }> {
  const fullPath = resolveWorkspace(workspacePath, filePath);
  if (!fullPath) throw new Error("Path outside workspace");

  const stat = await fs.stat(fullPath);
  if (!stat.isFile()) throw new Error("Not a file");

  await fs.unlink(fullPath);
  return { ok: true };
}
