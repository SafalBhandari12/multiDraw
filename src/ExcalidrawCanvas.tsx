import { Excalidraw } from "@excalidraw/excalidraw";
import "@excalidraw/excalidraw/index.css";
import { useEffect, useState } from "react";

export default function ExcalidrawCanvas({
  projectId,
  onThemeChange,
}: {
  projectId: string;
  onThemeChange?: (isDarkMode: boolean) => void;
}) {
  const [initialData, setInitialData] = useState<any>(null);

  // Load drawing when project changes
  useEffect(() => {
    const saved = localStorage.getItem(`drawing-${projectId}`);

    if (saved) {
      const data = JSON.parse(saved);
      // Ensure collaborators is always an array
      if (!data.appState) data.appState = {};
      if (!Array.isArray(data.appState.collaborators)) {
        data.appState.collaborators = [];
      }
      setInitialData(data);
      // Notify theme on load
      if (onThemeChange && data.appState.theme) {
        onThemeChange(data.appState.theme === "dark");
      }
    } else {
      setInitialData({ elements: [], appState: { collaborators: [] } });
      // Default to light theme
      if (onThemeChange) onThemeChange(false);
    }
  }, [projectId, onThemeChange]);

  // Important: force remount when project changes
  if (!initialData) return null;

  return (
    <Excalidraw
      key={projectId} // ��� critical
      initialData={initialData}
      onChange={(elements, appState) => {
        const data = { elements, appState };

        localStorage.setItem(`drawing-${projectId}`, JSON.stringify(data));

        // Notify theme changes
        if (onThemeChange && appState.theme) {
          onThemeChange(appState.theme === "dark");
        }
      }}
    />
  );
}
