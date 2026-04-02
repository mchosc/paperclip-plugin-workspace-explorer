import { useMemo } from "react";
import { FileTreeNode } from "./FileTreeNode";
import { FileSearch } from "./FileSearch";

interface FileEntry {
  name: string;
  path: string;
  isDirectory: boolean;
  size?: number;
}

type GitStatusMap = Record<string, string>;

const GIT_STATUS_COLORS: Record<string, string> = {
  modified: "#f59e0b",
  added: "#22c55e",
  deleted: "#ef4444",
  untracked: "#9ca3af",
  renamed: "#8b5cf6",
  copied: "#8b5cf6",
};

interface FileTreeProps {
  entries: FileEntry[];
  companyId: string | null;
  projectId: string;
  workspaceId: string;
  selectedPath: string | null;
  onSelect: (path: string) => void;
  gitFiles?: Array<{ path: string; status: string }>;
  showHidden: boolean;
  onToggleHidden: () => void;
  search: string;
  onSearchChange: (value: string) => void;
  ignoredCount: number;
}

export function FileTree({
  entries,
  companyId,
  projectId,
  workspaceId,
  selectedPath,
  onSelect,
  gitFiles,
  showHidden,
  onToggleHidden,
  search,
  onSearchChange,
  ignoredCount,
}: FileTreeProps) {
  // Build git status lookup with colors
  const gitStatus = useMemo<GitStatusMap>(() => {
    const map: GitStatusMap = {};
    for (const f of gitFiles ?? []) {
      map[f.path] = GIT_STATUS_COLORS[f.status] ?? "#9ca3af";
    }
    return map;
  }, [gitFiles]);

  const searchFilter = search.toLowerCase().trim();
  const filteredEntries = searchFilter
    ? entries.filter((e) => e.name.toLowerCase().includes(searchFilter) || e.isDirectory)
    : entries;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", overflow: "hidden" }}>
      <div style={{ padding: "6px 6px 2px" }}>
        <FileSearch value={search} onChange={onSearchChange} />
      </div>

      <div style={{ flex: 1, overflowY: "auto", overflowX: "hidden", padding: "2px 0" }}>
        {filteredEntries.length === 0 ? (
          <div style={{ padding: "12px 8px", fontSize: 12, color: "var(--muted-foreground)", textAlign: "center" }}>
            {search ? "No files match" : "Empty directory"}
          </div>
        ) : (
          filteredEntries.map((entry) => (
            <FileTreeNode
              key={entry.path}
              entry={entry}
              companyId={companyId}
              projectId={projectId}
              workspaceId={workspaceId}
              selectedPath={selectedPath}
              onSelect={onSelect}
              gitStatus={gitStatus}
              showHidden={showHidden}
              searchFilter={searchFilter}
              depth={0}
            />
          ))
        )}
      </div>

      {/* Footer: hidden count + toggle */}
      <div
        style={{
          padding: "4px 8px",
          fontSize: 11,
          color: "var(--muted-foreground)",
          borderTop: "1px solid var(--border)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexShrink: 0,
        }}
      >
        <span>{ignoredCount > 0 ? `${ignoredCount} hidden` : ""}</span>
        <button
          onClick={onToggleHidden}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            color: showHidden ? "var(--foreground)" : "var(--muted-foreground)",
            fontSize: 11,
            padding: "2px 4px",
            borderRadius: 4,
          }}
        >
          {showHidden ? "Hide ignored" : "Show all"}
        </button>
      </div>
    </div>
  );
}
