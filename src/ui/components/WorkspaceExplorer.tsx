import { useState, useRef, useMemo, useCallback } from "react";
import { usePluginData, usePluginAction } from "@paperclipai/plugin-sdk/ui";
import { useIsMobile } from "../hooks/useIsMobile";
import { useIsDarkMode } from "../hooks/useIsDarkMode";
import { useAvailableHeight } from "../hooks/useAvailableHeight";
import { WorkspaceSelector } from "./WorkspaceSelector";
import { FileTree } from "./FileTree";
import { CodeEditor } from "./CodeEditor";
import { DiffViewer } from "./DiffViewer";
import { Breadcrumbs } from "./Breadcrumbs";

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

interface WorkspaceExplorerProps {
  companyId: string | null;
  projectId?: string;
  workspaces?: Workspace[];
  groups?: WorkspaceGroup[];
}

export function WorkspaceExplorer({
  companyId,
  projectId: initialProjectId,
  workspaces,
  groups,
}: WorkspaceExplorerProps) {
  const isMobile = useIsMobile();
  const isDarkMode = useIsDarkMode();
  const containerRef = useRef<HTMLDivElement>(null);
  const availableHeight = useAvailableHeight(containerRef);

  // Resolve initial workspace
  const firstWorkspace = useMemo(() => {
    if (workspaces?.length) return workspaces.find((w) => w.isPrimary) ?? workspaces[0];
    if (groups?.length) {
      for (const g of groups) {
        const primary = g.workspaces.find((w) => w.isPrimary);
        if (primary) return primary;
      }
      return groups[0]?.workspaces[0] ?? null;
    }
    return null;
  }, [workspaces, groups]);

  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState<string | null>(
    firstWorkspace?.id ?? null,
  );
  const [activeProjectId, setActiveProjectId] = useState<string>(
    initialProjectId ?? firstWorkspace?.projectId ?? "",
  );
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [showHidden, setShowHidden] = useState(false);
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"code" | "diff">("code");
  const [showTree, setShowTree] = useState(!isMobile);

  const writeFile = usePluginAction("write-file");

  // Fetch root directory listing
  const { data: rootData } = usePluginData(
    "list-directory",
    selectedWorkspaceId
      ? { companyId, projectId: activeProjectId, workspaceId: selectedWorkspaceId, directoryPath: "", showHidden }
      : undefined,
  );

  // Fetch git status
  const { data: gitData } = usePluginData(
    "git-status",
    selectedWorkspaceId
      ? { companyId, projectId: activeProjectId, workspaceId: selectedWorkspaceId }
      : undefined,
  );

  // Fetch file content
  const { data: fileData } = usePluginData(
    "read-file",
    selectedFile && selectedWorkspaceId
      ? { companyId, projectId: activeProjectId, workspaceId: selectedWorkspaceId, filePath: selectedFile }
      : undefined,
  );

  // Fetch diff for current file
  const { data: diffData } = usePluginData(
    "git-diff",
    selectedFile && selectedWorkspaceId && viewMode === "diff"
      ? { companyId, projectId: activeProjectId, workspaceId: selectedWorkspaceId, filePath: selectedFile }
      : undefined,
  );

  const rootEntries = (rootData as { entries?: unknown[] })?.entries ?? [];
  const gitResult = gitData as { isGitRepo?: boolean; branch?: string; files?: Array<{ path: string; status: string }> } | null;
  const fileResult = fileData as { content?: string | null; error?: string; isImage?: boolean; isBinary?: boolean; mimeType?: string; sizeBytes?: number } | null;
  const diffResult = diffData as { diff?: string; error?: string } | null;

  // Check if current file has git changes
  const hasGitChanges = useMemo(() => {
    if (!gitResult?.files || !selectedFile) return false;
    return gitResult.files.some((f) => f.path === selectedFile);
  }, [gitResult, selectedFile]);

  const handleWorkspaceSelect = useCallback((wsId: string, projId: string) => {
    setSelectedWorkspaceId(wsId);
    setActiveProjectId(projId);
    setSelectedFile(null);
    setViewMode("code");
  }, []);

  const handleFileSelect = useCallback((path: string) => {
    setSelectedFile(path);
    setViewMode("code");
    if (isMobile) setShowTree(false);
  }, [isMobile]);

  const handleSave = useCallback(
    async (content: string) => {
      if (!selectedFile || !selectedWorkspaceId) return;
      try {
        await writeFile({
          companyId,
          projectId: activeProjectId,
          workspaceId: selectedWorkspaceId,
          filePath: selectedFile,
          content,
        });
      } catch (err) {
        console.error("Save failed:", err);
      }
    },
    [writeFile, companyId, activeProjectId, selectedWorkspaceId, selectedFile],
  );

  const editorHeight = availableHeight ? availableHeight - 120 : null;

  return (
    <div
      ref={containerRef}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 8,
        height: "100%",
      }}
    >
      {/* Header: workspace selector + git branch */}
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexShrink: 0 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <WorkspaceSelector
            workspaces={workspaces}
            groups={groups}
            selectedId={selectedWorkspaceId}
            onSelect={handleWorkspaceSelect}
          />
        </div>
        {gitResult?.isGitRepo && gitResult.branch && (
          <div
            style={{
              fontSize: 11,
              color: "var(--muted-foreground)",
              whiteSpace: "nowrap",
              padding: "4px 8px",
              background: "var(--card)",
              border: "1px solid var(--border)",
              borderRadius: 6,
            }}
          >
            🌿 {gitResult.branch}
          </div>
        )}
        {isMobile && (
          <button
            onClick={() => setShowTree((s) => !s)}
            style={{
              padding: "6px 10px",
              fontSize: 12,
              background: "var(--card)",
              border: "1px solid var(--border)",
              borderRadius: 6,
              cursor: "pointer",
              color: "var(--foreground)",
            }}
          >
            {showTree ? "Editor" : "Files"}
          </button>
        )}
      </div>

      {/* Main area: tree + editor */}
      <div style={{ display: "flex", flex: 1, gap: 8, minHeight: 0, overflow: "hidden" }}>
        {/* File tree panel */}
        {(!isMobile || showTree) && (
          <div
            style={{
              width: isMobile ? "100%" : 260,
              flexShrink: 0,
              border: "1px solid var(--border)",
              borderRadius: 6,
              background: "var(--card)",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
              height: editorHeight ?? undefined,
            }}
          >
            <FileTree
              entries={rootEntries as Array<{ name: string; path: string; isDirectory: boolean }>}
              companyId={companyId}
              projectId={activeProjectId}
              workspaceId={selectedWorkspaceId!}
              selectedPath={selectedFile}
              onSelect={handleFileSelect}
              gitFiles={gitResult?.files}
              showHidden={showHidden}
              onToggleHidden={() => setShowHidden((h) => !h)}
              search={search}
              onSearchChange={setSearch}
              ignoredCount={(rootData as { ignoredCount?: number })?.ignoredCount ?? 0}
            />
          </div>
        )}

        {/* Editor panel */}
        {(!isMobile || !showTree) && (
          <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", overflow: "hidden" }}>
            {selectedFile ? (
              <>
                {/* Breadcrumbs + view toggle */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    paddingBottom: 4,
                    flexShrink: 0,
                  }}
                >
                  <Breadcrumbs filePath={selectedFile} onNavigate={(p) => p === "" ? setSelectedFile(null) : undefined} />
                  {hasGitChanges && (
                    <div style={{ display: "flex", gap: 4 }}>
                      <button
                        onClick={() => setViewMode("code")}
                        style={{
                          fontSize: 11,
                          padding: "3px 8px",
                          borderRadius: 4,
                          border: "1px solid var(--border)",
                          background: viewMode === "code" ? "var(--accent)" : "transparent",
                          color: "var(--foreground)",
                          cursor: "pointer",
                        }}
                      >
                        Code
                      </button>
                      <button
                        onClick={() => setViewMode("diff")}
                        style={{
                          fontSize: 11,
                          padding: "3px 8px",
                          borderRadius: 4,
                          border: "1px solid var(--border)",
                          background: viewMode === "diff" ? "var(--accent)" : "transparent",
                          color: "var(--foreground)",
                          cursor: "pointer",
                        }}
                      >
                        Diff
                      </button>
                    </div>
                  )}
                </div>

                {/* Content area */}
                {fileResult?.error ? (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      height: editorHeight ?? 400,
                      border: "1px solid var(--border)",
                      borderRadius: 6,
                      background: "var(--card)",
                      color: "var(--muted-foreground)",
                      fontSize: 13,
                      flexDirection: "column",
                      gap: 8,
                    }}
                  >
                    <span style={{ fontSize: 24 }}>
                      {fileResult.isBinary ? "🔒" : fileResult.isImage ? "🖼️" : "⚠️"}
                    </span>
                    <span>{fileResult.error}</span>
                    {fileResult.sizeBytes ? (
                      <span style={{ fontSize: 11 }}>
                        {(fileResult.sizeBytes / 1024).toFixed(0)} KB
                      </span>
                    ) : null}
                  </div>
                ) : fileResult?.isImage && fileResult.content ? (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      height: editorHeight ?? 400,
                      border: "1px solid var(--border)",
                      borderRadius: 6,
                      background: "var(--card)",
                      overflow: "auto",
                    }}
                  >
                    <img
                      src={`data:${fileResult.mimeType};base64,${fileResult.content}`}
                      alt={selectedFile}
                      style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
                    />
                  </div>
                ) : viewMode === "diff" && diffResult ? (
                  <DiffViewer
                    diff={diffResult.diff ?? ""}
                    height={editorHeight}
                    isDarkMode={isDarkMode}
                  />
                ) : fileResult?.content != null ? (
                  <CodeEditor
                    content={fileResult.content}
                    filePath={selectedFile}
                    isDarkMode={isDarkMode}
                    height={editorHeight}
                    onSave={handleSave}
                  />
                ) : (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      height: editorHeight ?? 400,
                      border: "1px solid var(--border)",
                      borderRadius: 6,
                      background: "var(--card)",
                      color: "var(--muted-foreground)",
                      fontSize: 13,
                    }}
                  >
                    Loading...
                  </div>
                )}
              </>
            ) : (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  height: editorHeight ?? 400,
                  border: "1px solid var(--border)",
                  borderRadius: 6,
                  background: "var(--card)",
                  color: "var(--muted-foreground)",
                  fontSize: 13,
                }}
              >
                Select a file to view
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
