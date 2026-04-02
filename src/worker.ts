import { definePlugin, startWorkerRpcHost } from "@paperclipai/plugin-sdk";
import { sanitizeWorkspacePath } from "./worker/workspace-resolver.js";
import { listDirectory, readFile, writeFile, deleteFile } from "./worker/fs-operations.js";
import { getGitStatus, getGitDiff } from "./worker/git-operations.js";
import { DEFAULT_MAX_FILE_SIZE } from "./constants.js";

const PLUGIN_NAME = "workspace-explorer";
const PAPERCLIP_HOME = process.env.PAPERCLIP_HOME || "/paperclip";

const plugin = definePlugin({
  async setup(ctx) {
    ctx.logger.info(`${PLUGIN_NAME} plugin setup`);

    // ── Config ──────────────────────────────────────────────────────────

    ctx.data.register("plugin-config", async () => {
      const config = await ctx.config.get();
      return {
        showFilesInSidebar: config?.showFilesInSidebar !== false,
        maxFileSizeBytes:
          typeof config?.maxFileSizeBytes === "number"
            ? config.maxFileSizeBytes
            : DEFAULT_MAX_FILE_SIZE,
        defaultIgnorePatterns: config?.defaultIgnorePatterns !== false,
      };
    });

    // ── Project workspaces ──────────────────────────────────────────────

    ctx.data.register("workspaces", async (params: Record<string, unknown>) => {
      const projectId = params.projectId as string;
      const companyId = typeof params.companyId === "string" ? params.companyId : "";
      if (!projectId || !companyId) return [];
      const workspaces = await ctx.projects.listWorkspaces(projectId, companyId);
      return workspaces.map((w) => ({
        id: w.id,
        projectId: w.projectId,
        name: w.name,
        path: sanitizeWorkspacePath(w.path),
        isPrimary: w.isPrimary,
      }));
    });

    // ── Agent workspaces (resolve via project leadAgentId) ──────────────

    ctx.data.register("agent-workspaces", async (params: Record<string, unknown>) => {
      const agentId = typeof params.entityId === "string" ? params.entityId : "";
      const companyId = typeof params.companyId === "string" ? params.companyId : "";
      if (!agentId || !companyId) return [];

      const projects = await ctx.projects.list({ companyId });
      const groups: Array<{
        projectId: string;
        projectName: string;
        workspaces: Array<{
          id: string;
          projectId: string;
          name: string;
          path: string;
          isPrimary: boolean;
        }>;
      }> = [];

      // Always include the agent's home directory
      const agentHomePath = `${PAPERCLIP_HOME}/instances/default/workspaces/${agentId}`;
      groups.push({
        projectId: "__agent_home__",
        projectName: "Agent Home",
        workspaces: [{
          id: `__home__${agentId}`,
          projectId: "__agent_home__",
          name: "Home Directory",
          path: agentHomePath,
          isPrimary: true,
        }],
      });

      // Also include workspaces from projects where this agent is lead
      for (const project of projects) {
        if (project.leadAgentId !== agentId) continue;
        const workspaces = await ctx.projects.listWorkspaces(project.id, companyId);
        groups.push({
          projectId: project.id,
          projectName: project.name,
          workspaces: workspaces.map((w) => ({
            id: w.id,
            projectId: w.projectId,
            name: w.name,
            path: sanitizeWorkspacePath(w.path),
            isPrimary: w.isPrimary,
          })),
        });
      }

      return groups;
    });

    // ── Helper: resolve workspace path ──────────────────────────────────
    async function resolveWorkspacePath(
      projectId: string,
      workspaceId: string,
      companyId: string,
    ): Promise<string | null> {
      // Agent home directory — path is encoded in the workspace ID
      if (workspaceId.startsWith("__home__")) {
        const agentId = workspaceId.replace("__home__", "");
        return `${PAPERCLIP_HOME}/instances/default/workspaces/${agentId}`;
      }
      // Project workspace — resolve via API
      if (!projectId || !companyId || !workspaceId) return null;
      const workspaces = await ctx.projects.listWorkspaces(projectId, companyId);
      const workspace = workspaces.find((w) => w.id === workspaceId);
      if (!workspace) return null;
      return sanitizeWorkspacePath(workspace.path) || null;
    }

    // ── List directory ──────────────────────────────────────────────────

    ctx.data.register("list-directory", async (params: Record<string, unknown>) => {
      const projectId = params.projectId as string;
      const companyId = typeof params.companyId === "string" ? params.companyId : "";
      const workspaceId = params.workspaceId as string;
      const directoryPath = typeof params.directoryPath === "string" ? params.directoryPath : "";
      const showHidden = params.showHidden === true;

      const workspacePath = await resolveWorkspacePath(projectId, workspaceId, companyId);
      if (!workspacePath) return { entries: [], ignoredCount: 0, truncated: false };

      return listDirectory(workspacePath, directoryPath, { showHidden });
    });

    // ── Read file ───────────────────────────────────────────────────────

    ctx.data.register("read-file", async (params: Record<string, unknown>) => {
      const projectId = params.projectId as string;
      const companyId = typeof params.companyId === "string" ? params.companyId : "";
      const workspaceId = params.workspaceId as string;
      const filePath = typeof params.filePath === "string" ? params.filePath : "";

      if (!filePath) return { content: null, error: "Missing file context", sizeBytes: 0 };

      const workspacePath = await resolveWorkspacePath(projectId, workspaceId, companyId);
      if (!workspacePath) return { content: null, error: "Workspace not found", sizeBytes: 0 };

      const config = await ctx.config.get();
      const maxSize =
        typeof config?.maxFileSizeBytes === "number"
          ? config.maxFileSizeBytes
          : DEFAULT_MAX_FILE_SIZE;

      return readFile(workspacePath, filePath, maxSize);
    });

    // ── Git status ──────────────────────────────────────────────────────

    ctx.data.register("git-status", async (params: Record<string, unknown>) => {
      const projectId = params.projectId as string;
      const companyId = typeof params.companyId === "string" ? params.companyId : "";
      const workspaceId = params.workspaceId as string;

      const workspacePath = await resolveWorkspacePath(projectId, workspaceId, companyId);
      if (!workspacePath) return { isGitRepo: false, branch: "", files: [] };

      return getGitStatus(workspacePath);
    });

    // ── Git diff ────────────────────────────────────────────────────────

    ctx.data.register("git-diff", async (params: Record<string, unknown>) => {
      const projectId = params.projectId as string;
      const companyId = typeof params.companyId === "string" ? params.companyId : "";
      const workspaceId = params.workspaceId as string;
      const filePath = typeof params.filePath === "string" ? params.filePath : "";
      const staged = params.staged === true;

      if (!filePath) return { diff: "", error: "Missing context" };

      const workspacePath = await resolveWorkspacePath(projectId, workspaceId, companyId);
      if (!workspacePath) return { diff: "", error: "Workspace not found" };

      return getGitDiff(workspacePath, filePath, staged);
    });

    // ── Actions ─────────────────────────────────────────────────────────

    ctx.actions.register("write-file", async (params: Record<string, unknown>) => {
      const projectId = params.projectId as string;
      const companyId = typeof params.companyId === "string" ? params.companyId : "";
      const workspaceId = params.workspaceId as string;
      const filePath = typeof params.filePath === "string" ? params.filePath.trim() : "";
      const content = typeof params.content === "string" ? params.content : null;

      if (!filePath) throw new Error("filePath required");
      if (content === null) throw new Error("Missing file content");

      const workspacePath = await resolveWorkspacePath(projectId, workspaceId, companyId);
      if (!workspacePath) throw new Error("Workspace not found");

      return writeFile(workspacePath, filePath, content);
    });

    ctx.actions.register("delete-file", async (params: Record<string, unknown>) => {
      const projectId = params.projectId as string;
      const companyId = typeof params.companyId === "string" ? params.companyId : "";
      const workspaceId = params.workspaceId as string;
      const filePath = typeof params.filePath === "string" ? params.filePath.trim() : "";

      if (!filePath) throw new Error("filePath required");

      const workspacePath = await resolveWorkspacePath(projectId, workspaceId, companyId);
      if (!workspacePath) throw new Error("Workspace not found");

      return deleteFile(workspacePath, filePath);
    });
  },

  async onHealth() {
    return { status: "ok", message: `${PLUGIN_NAME} ready` };
  },
});

export default plugin;
startWorkerRpcHost({ plugin });
