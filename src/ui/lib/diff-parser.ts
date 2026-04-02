export type DiffLineType = "context" | "addition" | "deletion" | "header" | "info";

export interface DiffLine {
  type: DiffLineType;
  content: string;
  oldLineNo: number | null;
  newLineNo: number | null;
}

/**
 * Parse a unified diff string (output of `git diff`) into structured lines.
 */
export function parseDiff(diff: string): DiffLine[] {
  if (!diff.trim()) return [];

  const lines = diff.split("\n");
  const result: DiffLine[] = [];
  let oldLine = 0;
  let newLine = 0;

  for (const line of lines) {
    if (line.startsWith("diff ") || line.startsWith("index ") || line.startsWith("---") || line.startsWith("+++")) {
      result.push({ type: "info", content: line, oldLineNo: null, newLineNo: null });
    } else if (line.startsWith("@@")) {
      // Parse hunk header: @@ -a,b +c,d @@
      const match = line.match(/@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/);
      if (match) {
        oldLine = parseInt(match[1], 10);
        newLine = parseInt(match[2], 10);
      }
      result.push({ type: "header", content: line, oldLineNo: null, newLineNo: null });
    } else if (line.startsWith("+")) {
      result.push({ type: "addition", content: line.slice(1), oldLineNo: null, newLineNo: newLine });
      newLine++;
    } else if (line.startsWith("-")) {
      result.push({ type: "deletion", content: line.slice(1), oldLineNo: oldLine, newLineNo: null });
      oldLine++;
    } else {
      // Context line (may start with space or be empty)
      const content = line.startsWith(" ") ? line.slice(1) : line;
      if (oldLine > 0 || newLine > 0) {
        result.push({ type: "context", content, oldLineNo: oldLine, newLineNo: newLine });
        oldLine++;
        newLine++;
      }
    }
  }

  return result;
}
