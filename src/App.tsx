import { useTheme } from "./hooks/useTheme";
import { Sidebar } from "./components/Sidebar/Sidebar";
import { MainContent } from "./components/MainContent/MainContent";
import { StatusBar } from "./components/StatusBar/StatusBar";
import "./App.css";

function App() {
  const vaultRoot = ".";
  // Use a fallback vault root for now; this will be managed by VaultContext later.
  useTheme(vaultRoot);

  const handleOpenSettings = () => {
    // To be implemented in VaultSettings integration
    console.log("Open settings");
  };

  return (
    <>
      <Sidebar vaultRoot={vaultRoot} onOpenSettings={handleOpenSettings} />
      <MainContent />
      <StatusBar />
    </>
  );
}

export default App;
