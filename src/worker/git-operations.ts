import { spawn } from "node:child_process";
import { GIT_TIMEOUT_MS, GIT_MAX_OUTPUT_BYTES } from "../constants.js";

interface SpawnResult {
  stdout: string;
  stderr: string;
  code: number | null;
}

function runGit(
  args: string[],
  cwd: string,
  maxBytes = GIT_MAX_OUTPUT_BYTES,
): Promise<SpawnResult> {
  return new Promise((resolve) => {
    const child = spawn("git", args, {
      cwd,
      stdio: ["ignore", "pipe", "pipe"],
      timeout: GIT_TIMEOUT_MS,
    });

    let stdout = "";
    let stderr = "";
    let killed = false;

    child.stdout.on("data", (chunk: Buffer) => {
      stdout += chunk.toString();
      if (stdout.length > maxBytes && !killed) {
        killed = true;
        child.kill();
      }
    });

    child.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString();
    });

    child.on("close", (code) => {
      resolve({ stdout, stderr, code });
    });

    child.on("error", (err) => {
      resolve({ stdout: "", stderr: err.message, code: 1 });
    });
  });
}

export interface GitStatusEntry {
  path: string;
  status: "modified" | "added" | "deleted" | "untracked" | "renamed" | "copied";
}

export interface GitStatusResult {
  isGitRepo: boolean;
  branch: string;
  files: GitStatusEntry[];
}

function parseStatus(code: string): GitStatusEntry["status"] {
  switch (code) {
    case "M":
      return "modified";
    case "A":
      return "added";
    case "D":
      return "deleted";
    case "R":
      return "renamed";
    case "C":
      return "copied";
    case "?":
      return "untracked";
    default:
      return "modified";
  }
}

export async function getGitStatus(cwd: string): Promise<GitStatusResult> {
  const [statusResult, branchResult] = await Promise.all([
    runGit(["status", "--porcelain", "-u"], cwd),
    runGit(["branch", "--show-current"], cwd),
  ]);

  if (statusResult.code !== 0 && statusResult.stderr.includes("not a git repository")) {
    return { isGitRepo: false, branch: "", files: [] };
  }

  const branch = branchResult.stdout.trim();
  const files: GitStatusEntry[] = [];

  for (const line of statusResult.stdout.split("\n")) {
    if (!line || line.length < 4) continue;
    const index = line[0];
    const working = line[1];
    const filePath = line.slice(3).split(" -> ").pop()!.trim();

    // Use the most significant status
    const code = working !== " " && working !== "?" ? working : index;
    files.push({ path: filePath, status: parseStatus(code) });
  }

  return { isGitRepo: true, branch, files };
}

export interface GitDiffResult {
  diff: string;
  error?: string;
}

export async function getGitDiff(
  cwd: string,
  filePath: string,
  staged = false,
): Promise<GitDiffResult> {
  const args = staged
    ? ["diff", "--cached", "--", filePath]
    : ["diff", "--", filePath];
  const result = await runGit(args, cwd);

  if (result.code !== 0) {
    return { diff: "", error: result.stderr.trim() || "git diff failed" };
  }

  return { diff: result.stdout };
}
