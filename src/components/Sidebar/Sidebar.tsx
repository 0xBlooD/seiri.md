import { useEffect, useRef } from "react";
import { IconToolbar } from "./IconToolbar";
import { SidebarFooter } from "./SidebarFooter";
import { ExplorerPanel } from "./ExplorerPanel";
import "./Sidebar.css";
import "./ExplorerPanel.css";

export function Sidebar({ vaultRoot, onOpenSettings }: { vaultRoot: string, onOpenSettings: () => void }) {
  const isResizing = useRef(false);

  useEffect(() => {
    const savedWidth = localStorage.getItem("seiri-sidebar-width");
    if (savedWidth) {
      document.documentElement.style.setProperty("--sidebar-width", `${savedWidth}px`);
    } else {
      document.documentElement.style.setProperty("--sidebar-width", "260px");
    }

    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing.current) return;

      let newWidth = e.clientX;
      if (newWidth < 180) newWidth = 180;
      if (newWidth > window.innerWidth * 0.5) newWidth = window.innerWidth * 0.5;

      document.documentElement.style.setProperty("--sidebar-width", `${newWidth}px`);
    };

    const handleMouseUp = () => {
      if (isResizing.current) {
        isResizing.current = false;
        const finalWidth = document.documentElement.style.getPropertyValue("--sidebar-width");
        localStorage.setItem("seiri-sidebar-width", parseInt(finalWidth, 10).toString());
        document.body.style.cursor = "default";
      }
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, []);

  const handleMouseDown = () => {
    isResizing.current = true;
    document.body.style.cursor = "col-resize";
  };

  return (
    <aside className="sidebar">
      <IconToolbar />
      <div style={{ flex: 1, overflowY: 'auto' }}>
        <ExplorerPanel vaultRoot={vaultRoot} />
      </div>
      <SidebarFooter vaultName="Current Vault" onOpenSettings={onOpenSettings} />
      <div
        className="sidebar-resize-handle"
        onMouseDown={handleMouseDown}
      />
    </aside>
  );
}
