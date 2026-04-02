import { useMemo } from "react";
import { parseDiff, type DiffLine } from "../lib/diff-parser";

interface DiffViewerProps {
  diff: string;
  height: number | null;
  isDarkMode: boolean;
}

const TYPE_STYLES: Record<string, { bg: string; color?: string }> = {
  addition: { bg: "rgba(34, 197, 94, 0.15)", color: "#22c55e" },
  deletion: { bg: "rgba(239, 68, 68, 0.15)", color: "#ef4444" },
  header: { bg: "rgba(59, 130, 246, 0.1)", color: "#60a5fa" },
  info: { bg: "transparent", color: "#9ca3af" },
  context: { bg: "transparent" },
};

function LineNumber({ value }: { value: number | null }) {
  return (
    <span
      style={{
        display: "inline-block",
        width: 40,
        textAlign: "right",
        color: "var(--muted-foreground)",
        opacity: 0.6,
        fontSize: 11,
        paddingRight: 8,
        userSelect: "none",
        flexShrink: 0,
      }}
    >
      {value ?? ""}
    </span>
  );
}

export function DiffViewer({ diff, height, isDarkMode }: DiffViewerProps) {
  const lines = useMemo(() => parseDiff(diff), [diff]);

  if (lines.length === 0) {
    return (
      <div
        style={{
          padding: 24,
          textAlign: "center",
          color: "var(--muted-foreground)",
          fontSize: 13,
        }}
      >
        No changes
      </div>
    );
  }

  return (
    <div
      style={{
        height: height ?? "100%",
        overflow: "auto",
        borderRadius: 6,
        border: "1px solid var(--border)",
        background: isDarkMode ? "oklch(0.23 0.02 255)" : "var(--card)",
        fontFamily:
          "ui-monospace, SFMono-Regular, SF Mono, Menlo, Monaco, Consolas, monospace",
        fontSize: 13,
        lineHeight: 1.6,
      }}
    >
      <pre style={{ margin: 0, padding: "8px 0" }}>
        {lines.map((line, i) => {
          const style = TYPE_STYLES[line.type] ?? TYPE_STYLES.context;
          return (
            <div
              key={i}
              style={{
                display: "flex",
                backgroundColor: style.bg,
                color: style.color ?? "inherit",
                padding: "0 12px",
                minHeight: 20,
              }}
            >
              {line.type !== "info" && line.type !== "header" && (
                <>
                  <LineNumber value={line.oldLineNo} />
                  <LineNumber value={line.newLineNo} />
                </>
              )}
              <span style={{ flex: 1, whiteSpace: "pre-wrap", wordBreak: "break-all" }}>
                {line.type === "addition" && "+"}
                {line.type === "deletion" && "-"}
                {line.type === "context" && " "}
                {line.content}
              </span>
            </div>
          );
        })}
      </pre>
    </div>
  );
}
