import { useState, useMemo, useCallback } from "react";

export interface FileEntry {
  name: string;
  path: string;
  isDirectory: boolean;
  size?: number;
  modifiedAt?: string;
}

interface UseFileSearchResult {
  search: string;
  setSearch: (value: string) => void;
  filter: (entries: FileEntry[]) => FileEntry[];
}

export function useFileSearch(): UseFileSearchResult {
  const [search, setSearch] = useState("");

  const filter = useCallback(
    (entries: FileEntry[]): FileEntry[] => {
      if (!search.trim()) return entries;
      const q = search.toLowerCase().trim();
      return entries.filter(
        (e) => e.name.toLowerCase().includes(q) || e.isDirectory,
      );
    },
    [search],
  );

  return { search, setSearch, filter };
}
