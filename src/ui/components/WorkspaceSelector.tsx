import { useMemo } from "react";

type Workspace = {
  id: string;
  projectId: string;
  name: string;
  path: string;
  isPrimary: boolean;
};

type WorkspaceGroup = {
  projectId: string;
  projectName: string;
  workspaces: Workspace[];
};

const PathLikePattern = /[\\/]/;
const WindowsDrivePathPattern = /^[A-Za-z]:[\\/]/;
const UuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isLikelyPath(pathValue: string): boolean {
  const trimmed = pathValue.trim();
  return PathLikePattern.test(trimmed) || WindowsDrivePathPattern.test(trimmed);
}

function workspaceLabel(workspace: Workspace): string {
  const pathLabel = workspace.path.trim();
  const nameLabel = workspace.name.trim();
  const hasPathLabel = isLikelyPath(pathLabel) && !UuidPattern.test(pathLabel);
  const hasNameLabel = nameLabel.length > 0 && !UuidPattern.test(nameLabel);
  const baseLabel = hasPathLabel ? pathLabel : hasNameLabel ? nameLabel : "";
  if (!baseLabel) {
    return workspace.isPrimary ? "(no path) (primary)" : "(no path)";
  }
  return workspace.isPrimary ? `${baseLabel} (primary)` : baseLabel;
}

interface WorkspaceSelectorProps {
  workspaces?: Workspace[];
  groups?: WorkspaceGroup[];
  selectedId: string | null;
  onSelect: (workspaceId: string, projectId: string) => void;
}

export function WorkspaceSelector({
  workspaces,
  groups,
  selectedId,
  onSelect,
}: WorkspaceSelectorProps) {
  const options = useMemo(() => {
    if (groups) {
      return groups.flatMap((g) =>
        g.workspaces.map((w) => ({
          key: `${g.projectId}:${w.id}`,
          label: `${g.projectName} / ${workspaceLabel(w)}`,
          workspaceId: w.id,
          projectId: g.projectId,
        })),
      );
    }
    return (workspaces ?? []).map((w) => ({
      key: w.id,
      label: workspaceLabel(w),
      workspaceId: w.id,
      projectId: w.projectId,
    }));
  }, [workspaces, groups]);

  if (options.length === 0) {
    return (
      <div style={{ padding: 8, fontSize: 12, color: "var(--muted-foreground)" }}>
        No workspaces found
      </div>
    );
  }

  return (
    <select
      value={selectedId ?? ""}
      onChange={(e) => {
        const opt = options.find(
          (o) => o.workspaceId === e.target.value,
        );
        if (opt) onSelect(opt.workspaceId, opt.projectId);
      }}
      style={{
        width: "100%",
        padding: "6px 8px",
        fontSize: 12,
        borderRadius: 6,
        border: "1px solid var(--border)",
        background: "var(--card)",
        color: "var(--foreground)",
        outline: "none",
      }}
    >
      {options.map((opt) => (
        <option key={opt.key} value={opt.workspaceId}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}
