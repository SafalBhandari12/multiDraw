import { useState, useEffect } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Edit,
  Trash2,
  Check,
} from "lucide-react";
import ExcalidrawCanvas from "./ExcalidrawCanvas.tsx";

export default function App() {
  const [projects, setProjects] = useState<{ id: string; name: string }[]>([]);
  const [currentProject, setCurrentProject] = useState<string | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showFirstTimeSetup, setShowFirstTimeSetup] = useState(false);
  const [firstProjectName, setFirstProjectName] = useState("My First Project");

  // Initialize projects from localStorage on mount
  useEffect(() => {
    const savedProjects = localStorage.getItem("projects");
    const hasInitialized = localStorage.getItem("initialized");

    if (savedProjects && hasInitialized) {
      try {
        const parsed = JSON.parse(savedProjects);
        setProjects(parsed);
        if (parsed.length > 0) {
          setCurrentProject(parsed[0].id);
        }
      } catch (e) {
        console.error("Failed to load projects", e);
        setShowFirstTimeSetup(true);
      }
    } else {
      // First time user
      setShowFirstTimeSetup(true);
    }
  }, []);

  // Save projects to localStorage whenever they change
  useEffect(() => {
    if (projects.length > 0) {
      localStorage.setItem("projects", JSON.stringify(projects));
    }
  }, [projects]);

  const createFirstProject = () => {
    if (!firstProjectName.trim()) {
      return;
    }
    const newId = "project-1";
    const newProjects = [{ id: newId, name: firstProjectName }];
    setProjects(newProjects);
    setCurrentProject(newId);
    localStorage.setItem("initialized", "true");
    setShowFirstTimeSetup(false);
  };

  const addProject = () => {
    const newId = `project-${Date.now()}`;
    const projectNum = projects.length + 1;
    const newProject = { id: newId, name: `Project ${projectNum}` };
    setProjects([...projects, newProject]);
    setCurrentProject(newId);
  };

  const confirmDelete = (id: string) => {
    if (projects.length === 1) {
      setShowErrorModal(true);
      return;
    }
    setDeleteConfirmId(id);
  };

  const deleteProject = (id: string) => {
    const updatedProjects = projects.filter((p) => p.id !== id);
    setProjects(updatedProjects);
    if (currentProject === id && updatedProjects.length > 0) {
      setCurrentProject(updatedProjects[0].id);
    }
    // Delete from localStorage
    localStorage.removeItem(`drawing-${id}`);
    setDeleteConfirmId(null);
  };

  const startRenaming = (id: string, currentName: string) => {
    setRenamingId(id);
    setNewName(currentName);
  };

  const saveRename = (id: string) => {
    if (newName.trim()) {
      setProjects(
        projects.map((p) => (p.id === id ? { ...p, name: newName } : p)),
      );
    }
    setRenamingId(null);
    setNewName("");
  };

  // Dynamic colors based on theme
  const colors = {
    bg: isDarkMode ? "#171717" : "#f7f6f3",
    sidebarBg: isDarkMode ? "#212121" : "#fcfbf8",
    buttonBg: isDarkMode ? "#8b6a43" : "#6e5436",
    buttonBgHover: isDarkMode ? "#a17a4d" : "#584329",
    textColor: isDarkMode ? "#ece7de" : "#2f2720",
    border: isDarkMode ? "#3a342e" : "#ddd6cb",
    selectedBg: isDarkMode ? "#342b22" : "#efe6d8",
    controlBg: isDarkMode ? "#1d1d1d" : "#f2eee8",
    controlHover: isDarkMode ? "#2a2a2a" : "#e9e2d8",
    inputBg: isDarkMode ? "#3a3a3a" : "#ffffff",
    inputText: isDarkMode ? "#ece7de" : "#2f2720",
    modalBg: isDarkMode ? "#2d2d2d" : "#ffffff",
    modalText: isDarkMode ? "#ece7de" : "#2f2720",
    modalTextSecondary: isDarkMode ? "#b9b0a5" : "#7a6c5d",
    cancelBg: isDarkMode ? "#3a3a3a" : "#e5e7eb",
    cancelBorder: isDarkMode ? "#4a4a4a" : "#d1d5db",
    cancelText: isDarkMode ? "#ece7de" : "#2f2720",
  };

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
        backgroundColor: colors.bg,
        color: colors.textColor,
      }}
    >
      {/* Collapse Button - Always Visible */}
      <button
        onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
        className="w-10 flex items-center justify-center font-bold cursor-pointer transition-colors duration-200"
        style={{
          padding: 0,
          border: "none",
          background: colors.controlBg,
          color: colors.textColor,
          borderRight: `1px solid ${colors.border}`,
        }}
        onMouseEnter={(e) =>
          (e.currentTarget.style.backgroundColor = colors.controlHover)
        }
        onMouseLeave={(e) =>
          (e.currentTarget.style.backgroundColor = colors.controlBg)
        }
      >
        {sidebarCollapsed ? (
          <ChevronRight size={20} />
        ) : (
          <ChevronLeft size={20} />
        )}
      </button>

      {/* Sidebar */}
      <div
        className="flex flex-col transition-all duration-300"
        style={{
          width: sidebarCollapsed ? 0 : 272,
          borderRight: `1px solid ${colors.border}`,
          overflow: "hidden",
          backgroundColor: colors.sidebarBg,
        }}
      >
        {/* Add Project Button */}
        <button
          onClick={addProject}
          className="text-white font-medium rounded-md flex items-center justify-center gap-2 transition-colors duration-150"
          style={{
            margin: "16px 14px 14px",
            padding: "10px 14px",
            backgroundColor: colors.buttonBg,
            color: "white",
            boxShadow: isDarkMode
              ? "inset 0 1px 0 rgba(255,255,255,0.05)"
              : "inset 0 1px 0 rgba(255,255,255,0.28)",
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.backgroundColor = colors.buttonBgHover)
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.backgroundColor = colors.buttonBg)
          }
        >
          <Plus size={16} />
          New Project
        </button>

        {/* Projects List */}
        <div
          className="flex-1 overflow-y-auto"
          style={
            {
              paddingLeft: 10,
              paddingRight: 10,
              paddingBottom: 12,
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            } as React.CSSProperties & {
              scrollbarWidth?: string;
              msOverflowStyle?: string;
            }
          }
        >
          <style>{`
            div::-webkit-scrollbar {
              display: none;
            }
          `}</style>

          {projects.length === 0 ? (
            <div
              className="p-4 text-center text-sm"
              style={{ color: colors.textColor }}
            >
              No projects yet. Create one to get started!
            </div>
          ) : (
            projects.map((p) => (
              <div
                key={p.id}
                className="rounded-md flex items-center justify-between transition-all duration-150"
                style={{
                  marginBottom: 8,
                  padding: "10px 12px",
                  backgroundColor:
                    currentProject === p.id ? colors.selectedBg : "transparent",
                  border: `1px solid ${colors.border}`,
                }}
              >
                {renamingId === p.id ? (
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        saveRename(p.id);
                      }
                      if (e.key === "Escape") {
                        setRenamingId(null);
                      }
                    }}
                    autoFocus
                    className="flex-1 px-2 py-1 rounded text-sm mr-2"
                    style={{
                      backgroundColor: colors.inputBg,
                      color: colors.inputText,
                      border: `1px solid ${colors.border}`,
                    }}
                  />
                ) : (
                  <div
                    onClick={() => setCurrentProject(p.id)}
                    className="flex-1 cursor-pointer text-[13px] font-medium truncate"
                    style={{ color: colors.textColor }}
                  >
                    {p.name}
                  </div>
                )}

                {renamingId === p.id ? (
                  <button
                    onClick={() => saveRename(p.id)}
                    className="p-1 rounded transition-opacity duration-150 ml-2 hover:opacity-70"
                    style={{ color: colors.textColor }}
                  >
                    <Check size={14} />
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button
                      onClick={() => startRenaming(p.id, p.name)}
                      className="p-1 rounded transition-opacity duration-150 hover:opacity-70"
                      style={{ color: colors.textColor }}
                      title="Rename"
                    >
                      <Edit size={14} />
                    </button>
                    <button
                      onClick={() => confirmDelete(p.id)}
                      className="p-1 rounded transition-opacity duration-150 hover:opacity-70"
                      style={{ color: isDarkMode ? "#d8a9a1" : "#9e3d30" }}
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Canvas */}
      <div style={{ flex: 1, margin: 0, padding: 0 }}>
        {currentProject ? (
          <ExcalidrawCanvas
            projectId={currentProject}
            onThemeChange={setIsDarkMode}
          />
        ) : (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              height: "100%",
              color: colors.textColor,
              fontSize: 18,
              textAlign: "center",
              paddingBottom: 100,
            }}
          >
            <div>
              <p style={{ fontSize: 24, marginBottom: 12 }}>
                No project selected
              </p>
              <p style={{ color: colors.modalTextSecondary }}>
                Create a new project to get started drawing
              </p>
            </div>
          </div>
        )}
      </div>

      {/* First-Time Setup Dialog */}
      {showFirstTimeSetup && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              backgroundColor: colors.modalBg,
              color: colors.modalText,
              padding: 32,
              borderRadius: 8,
              boxShadow: "0 10px 25px rgba(0, 0, 0, 0.3)",
              maxWidth: 500,
              textAlign: "center",
            }}
          >
            <h2 style={{ marginBottom: 12, fontSize: 24, fontWeight: "bold" }}>
              Welcome to MultiExcaliDraw! 🎨
            </h2>
            <p style={{ marginBottom: 24, color: colors.modalTextSecondary }}>
              Create your first project to get started drawing.
            </p>

            <input
              type="text"
              value={firstProjectName}
              onChange={(e) => setFirstProjectName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  createFirstProject();
                }
              }}
              placeholder="My First Project"
              autoFocus
              style={{
                width: "100%",
                padding: "12px",
                marginBottom: 24,
                border: `1px solid ${colors.border}`,
                borderRadius: 4,
                backgroundColor: colors.inputBg,
                color: colors.inputText,
                fontSize: 14,
                boxSizing: "border-box",
              }}
            />

            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button
                onClick={() => setShowFirstTimeSetup(false)}
                style={{
                  padding: "10px 20px",
                  background: colors.cancelBg,
                  color: colors.cancelText,
                  border: `1px solid ${colors.cancelBorder}`,
                  borderRadius: 4,
                  cursor: "pointer",
                  fontSize: 14,
                  fontWeight: 500,
                }}
              >
                Skip
              </button>
              <button
                onClick={createFirstProject}
                style={{
                  padding: "10px 20px",
                  background: colors.buttonBg,
                  color: "white",
                  border: "none",
                  borderRadius: 4,
                  cursor: "pointer",
                  fontSize: 14,
                  fontWeight: 500,
                }}
              >
                Create Project
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              backgroundColor: colors.modalBg,
              color: colors.modalText,
              padding: 24,
              borderRadius: 8,
              boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
              maxWidth: 400,
              textAlign: "center",
            }}
          >
            <h2 style={{ marginBottom: 12, fontSize: 18 }}>Delete Project?</h2>
            <p style={{ marginBottom: 24, color: colors.modalTextSecondary }}>
              Are you sure you want to delete "
              {projects.find((p) => p.id === deleteConfirmId)?.name}"? This
              action cannot be undone.
            </p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button
                onClick={() => setDeleteConfirmId(null)}
                style={{
                  padding: "8px 16px",
                  background: colors.cancelBg,
                  color: colors.cancelText,
                  border: `1px solid ${colors.cancelBorder}`,
                  borderRadius: 4,
                  cursor: "pointer",
                  fontSize: 14,
                }}
              >
                Cancel
              </button>
              <button
                onClick={() => deleteProject(deleteConfirmId)}
                style={{
                  padding: "8px 16px",
                  background: "#EF4444",
                  color: "white",
                  border: "none",
                  borderRadius: 4,
                  cursor: "pointer",
                  fontSize: 14,
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Error Modal - Cannot Delete Last Project */}
      {showErrorModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              backgroundColor: colors.modalBg,
              color: colors.modalText,
              padding: 24,
              borderRadius: 8,
              boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
              maxWidth: 400,
              textAlign: "center",
            }}
          >
            <h2 style={{ marginBottom: 12, fontSize: 18, color: "#DC2626" }}>
              Cannot Delete
            </h2>
            <p style={{ marginBottom: 24, color: colors.modalTextSecondary }}>
              You must have at least one project. Cannot delete the last
              project.
            </p>
            <button
              onClick={() => setShowErrorModal(false)}
              style={{
                padding: "8px 16px",
                background: colors.buttonBg,
                color: "white",
                border: "none",
                borderRadius: 4,
                cursor: "pointer",
                fontSize: 14,
              }}
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
