import { useState, useCallback } from "react";
import { usePluginData } from "@paperclipai/plugin-sdk/ui";

interface FileEntry {
  name: string;
  path: string;
  isDirectory: boolean;
  size?: number;
}

type GitStatusMap = Record<string, string>;

interface FileTreeNodeProps {
  entry: FileEntry;
  companyId: string | null;
  projectId: string;
  workspaceId: string;
  selectedPath: string | null;
  onSelect: (path: string) => void;
  gitStatus: GitStatusMap;
  showHidden: boolean;
  searchFilter: string;
  depth?: number;
}

const GIT_STATUS_COLORS: Record<string, string> = {
  modified: "#f59e0b",
  added: "#22c55e",
  deleted: "#ef4444",
  untracked: "#9ca3af",
  renamed: "#8b5cf6",
  copied: "#8b5cf6",
};

function getFileIcon(name: string, isDirectory: boolean, isOpen: boolean): string {
  if (isDirectory) return isOpen ? "📂" : "📁";
  const ext = name.includes(".") ? name.split(".").pop()?.toLowerCase() : "";
  switch (ext) {
    case "ts":
    case "tsx":
      return "🔷";
    case "js":
    case "jsx":
      return "🟡";
    case "py":
      return "🐍";
    case "rs":
      return "🦀";
    case "go":
      return "🔵";
    case "md":
    case "mdx":
      return "📝";
    case "json":
    case "yaml":
    case "yml":
    case "toml":
      return "⚙️";
    case "css":
    case "scss":
    case "less":
      return "🎨";
    case "html":
    case "htm":
      return "🌐";
    case "sql":
      return "🗃️";
    case "sh":
    case "bash":
    case "zsh":
      return "💻";
    case "png":
    case "jpg":
    case "jpeg":
    case "gif":
    case "svg":
    case "webp":
      return "🖼️";
    default:
      return "📄";
  }
}

export function FileTreeNode({
  entry,
  companyId,
  projectId,
  workspaceId,
  selectedPath,
  onSelect,
  gitStatus,
  showHidden,
  searchFilter,
  depth = 0,
}: FileTreeNodeProps) {
  const [expanded, setExpanded] = useState(false);

  const { data: children } = usePluginData(
    "list-directory",
    entry.isDirectory && expanded
      ? { companyId, projectId, workspaceId, directoryPath: entry.path, showHidden }
      : undefined,
  );

  const childEntries: FileEntry[] = (children as { entries?: FileEntry[] })?.entries ?? [];

  // Filter children if search is active
  const filteredChildren = searchFilter
    ? childEntries.filter(
        (c) => c.name.toLowerCase().includes(searchFilter) || c.isDirectory,
      )
    : childEntries;

  const handleClick = useCallback(() => {
    if (entry.isDirectory) {
      setExpanded((prev) => !prev);
    } else {
      onSelect(entry.path);
    }
  }, [entry, onSelect]);

  const isSelected = selectedPath === entry.path;
  const statusColor = gitStatus[entry.path];

  return (
    <div>
      <div
        onClick={handleClick}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 4,
          padding: "3px 6px",
          paddingLeft: 6 + depth * 16,
          fontSize: 12,
          cursor: "pointer",
          borderRadius: 4,
          background: isSelected ? "var(--accent)" : "transparent",
          color: isSelected ? "var(--foreground)" : "var(--foreground)",
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
          userSelect: "none",
        }}
        onMouseEnter={(e) => {
          if (!isSelected) (e.currentTarget as HTMLDivElement).style.background = "color-mix(in oklab, var(--accent) 50%, transparent)";
        }}
        onMouseLeave={(e) => {
          if (!isSelected) (e.currentTarget as HTMLDivElement).style.background = "transparent";
        }}
        title={entry.path}
      >
        {entry.isDirectory && (
          <span style={{ fontSize: 10, width: 12, textAlign: "center", flexShrink: 0 }}>
            {expanded ? "▼" : "▶"}
          </span>
        )}
        {!entry.isDirectory && <span style={{ width: 12, flexShrink: 0 }} />}
        <span style={{ flexShrink: 0 }}>{getFileIcon(entry.name, entry.isDirectory, expanded)}</span>
        <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{entry.name}</span>
        {statusColor && (
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              backgroundColor: statusColor,
              flexShrink: 0,
              marginLeft: "auto",
            }}
            title={Object.entries(GIT_STATUS_COLORS).find(([, v]) => v === statusColor)?.[0]}
          />
        )}
      </div>
      {entry.isDirectory && expanded && filteredChildren.length > 0 && (
        <div>
          {filteredChildren.map((child) => (
            <FileTreeNode
              key={child.path}
              entry={child}
              companyId={companyId}
              projectId={projectId}
              workspaceId={workspaceId}
              selectedPath={selectedPath}
              onSelect={onSelect}
              gitStatus={gitStatus}
              showHidden={showHidden}
              searchFilter={searchFilter}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}
