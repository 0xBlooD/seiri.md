import { useState, useCallback, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";

export function useIgnore(vaultRoot: string) {
  const [ignoreContent, setIgnoreContent] = useState<string>("");

  const loadIgnore = useCallback(async () => {
    if (!vaultRoot) return;
    try {
      const content = await invoke<string>("read_ignore", { vaultPath: vaultRoot });
      setIgnoreContent(content);
    } catch (error) {
      console.error("Failed to load ignore.md:", error);
    }
  }, [vaultRoot]);

  const saveIgnore = useCallback(async (content: string, onSaved?: () => void) => {
    if (!vaultRoot) return;
    try {
      await invoke("write_ignore", { vaultPath: vaultRoot, content });
      setIgnoreContent(content);
      if (onSaved) onSaved();
    } catch (error) {
      console.error("Failed to save ignore.md:", error);
    }
  }, [vaultRoot]);

  useEffect(() => {
    loadIgnore();
  }, [loadIgnore]);

  return { ignoreContent, saveIgnore };
}
