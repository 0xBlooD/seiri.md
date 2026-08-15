import { useState, useCallback } from "react";
import { invoke } from "@tauri-apps/api/core";

export type DirEntry = {
  name: string;
  entry_type: string;
  path: string;
  children?: DirEntry[];
};

export function useExplorer(vaultRoot: string) {
  const [entries, setEntries] = useState<DirEntry[]>([]);
  const [expandedDirs, setExpandedDirs] = useState<Set<string>>(new Set());

  const fetchDirectory = useCallback(async (relativePath: string = "") => {
    if (!vaultRoot) return [];
    try {
      const result = await invoke<DirEntry[]>("list_directory", { vaultPath: vaultRoot, relativePath });
      return result;
    } catch (error) {
      console.error("Failed to fetch directory:", error);
      return [];
    }
  }, [vaultRoot]);

  const refresh = useCallback(async () => {
    const rootEntries = await fetchDirectory("");
    setEntries(rootEntries);
  }, [fetchDirectory]);

  const toggleDir = useCallback(async (path: string) => {
    setExpandedDirs(prev => {
      const next = new Set(prev);
      if (next.has(path)) {
        next.delete(path);
      } else {
        next.add(path);
      }
      return next;
    });
  }, []);

  return { entries, expandedDirs, toggleDir, refresh, fetchDirectory };
}
