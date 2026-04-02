interface BreadcrumbsProps {
  filePath: string;
  onNavigate: (path: string) => void;
}

export function Breadcrumbs({ filePath, onNavigate }: BreadcrumbsProps) {
  if (!filePath) return null;

  const parts = filePath.split("/");

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 2,
        fontSize: 12,
        color: "var(--muted-foreground)",
        padding: "4px 0",
        overflow: "hidden",
        whiteSpace: "nowrap",
      }}
    >
      <button
        onClick={() => onNavigate("")}
        style={{
          background: "none",
          border: "none",
          cursor: "pointer",
          color: "var(--muted-foreground)",
          padding: "2px 4px",
          borderRadius: 3,
          fontSize: 12,
        }}
      >
        ~
      </button>
      {parts.map((part, i) => {
        const isLast = i === parts.length - 1;
        const pathUpTo = parts.slice(0, i + 1).join("/");
        return (
          <span key={pathUpTo} style={{ display: "flex", alignItems: "center", gap: 2 }}>
            <span style={{ color: "var(--muted-foreground)", opacity: 0.5 }}>/</span>
            {isLast ? (
              <span style={{ color: "var(--foreground)", fontWeight: 500 }}>{part}</span>
            ) : (
              <button
                onClick={() => onNavigate(pathUpTo)}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "var(--muted-foreground)",
                  padding: "2px 4px",
                  borderRadius: 3,
                  fontSize: 12,
                }}
              >
                {part}
              </button>
            )}
          </span>
        );
      })}
    </div>
  );
}
