import { useEffect, useCallback } from "react";
import { invoke } from "@tauri-apps/api/core";
import { DEFAULT_THEME_CSS } from "../theme/defaults";
import { injectThemeCSS } from "../theme/inject";

export function useTheme(vaultRoot: string) {
  const reloadTheme = useCallback(async () => {
    if (!vaultRoot) return;
    try {
      let css = await invoke<string>("read_theme", { vaultPath: vaultRoot });
      if (!css || css.trim() === "") {
        css = DEFAULT_THEME_CSS;
        await invoke("write_theme", { vaultPath: vaultRoot, css });
      }
      injectThemeCSS(css);
    } catch (error) {
      console.error("Failed to load theme:", error);
      injectThemeCSS(DEFAULT_THEME_CSS);
    }
  }, [vaultRoot]);

  useEffect(() => {
    reloadTheme();
  }, [reloadTheme]);

  return { reloadTheme };
}
