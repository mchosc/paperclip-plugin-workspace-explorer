interface FileSearchProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function FileSearch({ value, onChange, placeholder }: FileSearchProps) {
  return (
    <div style={{ position: "relative", marginBottom: 4 }}>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder ?? "Search files..."}
        style={{
          width: "100%",
          padding: "5px 28px 5px 8px",
          fontSize: 12,
          borderRadius: 6,
          border: "1px solid var(--border)",
          background: "var(--card)",
          color: "var(--foreground)",
          outline: "none",
          boxSizing: "border-box",
        }}
      />
      {value && (
        <button
          onClick={() => onChange("")}
          style={{
            position: "absolute",
            right: 4,
            top: "50%",
            transform: "translateY(-50%)",
            background: "none",
            border: "none",
            cursor: "pointer",
            fontSize: 14,
            color: "var(--muted-foreground)",
            padding: "2px 4px",
            lineHeight: 1,
          }}
          aria-label="Clear search"
        >
          ×
        </button>
      )}
    </div>
  );
}
