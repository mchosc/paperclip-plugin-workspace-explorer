import type { PluginProjectSidebarItemProps } from "@paperclipai/plugin-sdk/ui";
import { usePluginData } from "@paperclipai/plugin-sdk/ui";

const EXPLORER_TAB_SLOT = "explorer-project-tab";
const PLUGIN_ID = "paperclip-workspace-explorer";

export function ExplorerLink({ context }: PluginProjectSidebarItemProps) {
  const { data: config } = usePluginData<{ showFilesInSidebar?: boolean }>(
    "plugin-config",
    { companyId: context.companyId },
  );

  if (config && !config.showFilesInSidebar) return null;

  const tabParam = `plugin:${PLUGIN_ID}:${EXPLORER_TAB_SLOT}`;
  const href = `?tab=${encodeURIComponent(tabParam)}`;

  return (
    <a
      href={href}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 6,
        padding: "4px 8px",
        fontSize: 12,
        color: "var(--muted-foreground)",
        textDecoration: "none",
        borderRadius: 4,
      }}
    >
      <span>📁</span>
      <span>Explorer</span>
    </a>
  );
}
