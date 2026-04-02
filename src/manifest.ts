import type { PaperclipPluginManifestV1 } from "@paperclipai/plugin-sdk";
import {
  PLUGIN_ID,
  EXPLORER_LINK_SLOT,
  EXPLORER_PROJECT_TAB_SLOT,
  EXPLORER_AGENT_TAB_SLOT,
} from "./constants.js";

const manifest: PaperclipPluginManifestV1 = {
  id: PLUGIN_ID,
  apiVersion: 1,
  version: "0.1.0",
  displayName: "Workspace Explorer",
  description:
    "Browse files, view diffs, and inspect agent workspaces with multi-language syntax highlighting and git integration.",
  author: "Animus Systems",
  categories: ["workspace", "ui"],
  capabilities: [
    "projects.read",
    "project.workspaces.read",
    "agents.read",
    "plugin.state.read",
    "plugin.state.write",
    "ui.sidebar.register",
    "ui.detailTab.register",
  ],
  instanceConfigSchema: {
    type: "object",
    properties: {
      showFilesInSidebar: {
        type: "boolean",
        title: "Show Explorer in Sidebar",
        default: true,
        description: "Adds an Explorer link under each project in the sidebar.",
      },
      maxFileSizeBytes: {
        type: "number",
        title: "Max File Size (bytes)",
        default: 1_048_576,
        description:
          "Files larger than this are shown as 'too large' instead of loaded.",
      },
      defaultIgnorePatterns: {
        type: "boolean",
        title: "Hide .git/node_modules by default",
        default: true,
        description:
          "When enabled, common build/VCS directories are hidden in the tree by default.",
      },
    },
  },
  entrypoints: {
    worker: "./dist/worker.js",
    ui: "./dist/ui",
  },
  ui: {
    slots: [
      {
        type: "projectSidebarItem",
        id: EXPLORER_LINK_SLOT,
        displayName: "Explorer",
        exportName: "ExplorerLink",
        entityTypes: ["project"],
        order: 10,
      },
      {
        type: "detailTab",
        id: EXPLORER_PROJECT_TAB_SLOT,
        displayName: "Explorer",
        exportName: "ExplorerProjectTab",
        entityTypes: ["project"],
        order: 10,
      },
      {
        type: "detailTab",
        id: EXPLORER_AGENT_TAB_SLOT,
        displayName: "Workspaces",
        exportName: "ExplorerAgentTab",
        entityTypes: ["agent"],
        order: 15,
      },
    ],
  },
};

export default manifest;
