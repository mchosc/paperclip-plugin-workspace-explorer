import type { PluginDetailTabProps, PluginProjectSidebarItemProps } from "@paperclipai/plugin-sdk/ui";
import { usePluginData } from "@paperclipai/plugin-sdk/ui";
import { WorkspaceExplorer } from "./components/WorkspaceExplorer";
import { ExplorerLink } from "./components/ExplorerLink";

// Re-export sidebar link
export { ExplorerLink };

// ── Project detail tab ──────────────────────────────────────────────────

type Workspace = {
  id: string;
  projectId: string;
  name: string;
  path: string;
  isPrimary: boolean;
};

export function ExplorerProjectTab({ context }: PluginDetailTabProps) {
  const { data: workspaces, isLoading } = usePluginData<Workspace[]>("workspaces", {
    companyId: context.companyId,
    projectId: context.entityId,
  });

  if (isLoading) {
    return (
      <div style={{ padding: 24, color: "var(--muted-foreground)", fontSize: 13 }}>
        Loading workspaces...
      </div>
    );
  }

  if (!workspaces?.length) {
    return (
      <div style={{ padding: 24, color: "var(--muted-foreground)", fontSize: 13, textAlign: "center" }}>
        No workspaces configured for this project.
      </div>
    );
  }

  return (
    <div style={{ padding: "8px 0" }}>
      <WorkspaceExplorer
        companyId={context.companyId}
        projectId={context.entityId}
        workspaces={workspaces}
      />
    </div>
  );
}

// ── Agent detail tab ────────────────────────────────────────────────────

type WorkspaceGroup = {
  projectId: string;
  projectName: string;
  workspaces: Workspace[];
};

export function ExplorerAgentTab({ context }: PluginDetailTabProps) {
  const { data: groups, isLoading } = usePluginData<WorkspaceGroup[]>("agent-workspaces", {
    companyId: context.companyId,
    entityId: context.entityId,
  });

  if (isLoading) {
    return (
      <div style={{ padding: 24, color: "var(--muted-foreground)", fontSize: 13 }}>
        Loading workspaces...
      </div>
    );
  }

  const totalWorkspaces = groups?.reduce((sum, g) => sum + g.workspaces.length, 0) ?? 0;

  if (!totalWorkspaces) {
    return (
      <div style={{ padding: 24, color: "var(--muted-foreground)", fontSize: 13, textAlign: "center" }}>
        This agent has no associated project workspaces.
        <br />
        <span style={{ fontSize: 11 }}>
          Workspaces are shown for projects where this agent is the lead.
        </span>
      </div>
    );
  }

  return (
    <div style={{ padding: "8px 0" }}>
      <WorkspaceExplorer
        companyId={context.companyId}
        groups={groups!}
      />
    </div>
  );
}
