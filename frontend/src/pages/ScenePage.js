import { useCallback, useEffect, useRef, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import AddObjectModal from "../components/AddObjectModal";
import ThreeScene from "../components/ThreeScene";
import Toast from "../components/Toast";
import { useAuth } from "../hooks/useAuth";
import { loadScene, saveScene } from "../utils/api";

// Random spawn position within the room floor
function randomSpawnPosition() {
  return {
    x: (Math.random() - 0.5) * 10,
    y: 0,
    z: (Math.random() - 0.5) * 10,
  };
}

export default function ScenePage() {
  const { user, logout } = useAuth();
  const [objects, setObjects] = useState([]);
  const objectsRef = useRef(objects);
  const [showAddModal, setShowAddModal] = useState(false);
  const [toast, setToast] = useState(null); // { message, type }
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const toastTimeout = useRef(null);

  // ── Show a toast notification ──────────────────────────────────────────────
  const showToast = useCallback((message, type = "info") => {
    if (toastTimeout.current) clearTimeout(toastTimeout.current);
    setToast({ message, type });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  // ── Load scene from backend when a user is present (avoid unauthenticated calls)
  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    setLoading(true);
    loadScene()
      .then(({ objects: savedObjects }) => {
        if (savedObjects && savedObjects.length > 0) {
          setObjects(savedObjects);
          showToast(
            `Loaded ${savedObjects.length} object(s) from last session`,
            "info",
          );
        }
      })
      .catch((err) => {
        console.error("Failed to load scene:", err);
        showToast("Could not load saved scene", "error");
      })
      .finally(() => setLoading(false));
  }, [user, showToast]);

  // ── Add a new object to the scene ─────────────────────────────────────────
  const handleAddObject = useCallback(
    (type) => {
      const newObj = {
        id: uuidv4(),
        type,
        position: randomSpawnPosition(),
        rotation: { x: 0, y: 0, z: 0 },
        scale: { x: 1, y: 1, z: 1 },
      };
      setObjects((prev) => [...prev, newObj]);
      showToast(`Added ${type}`, "success");
    },
    [showToast],
  );

  // ── Update position after drag ─────────────────────────────────────────────
  const handleUpdatePosition = useCallback((id, position) => {
    setObjects((prev) =>
      prev.map((obj) => (obj.id === id ? { ...obj, position } : obj)),
    );
  }, []);

  // keep a ref up-to-date so saves can read the latest objects synchronously
  useEffect(() => {
    objectsRef.current = objects;
  }, [objects]);

  // ── Save scene to backend ──────────────────────────────────────────────────
  const handleSave = useCallback(async () => {
    if (saving) return;
    setSaving(true);
    try {
      const result = await saveScene(objectsRef.current);
      showToast(`Scene saved — ${result.objectCount} object(s)`, "success");
    } catch (err) {
      showToast(`Save failed: ${err.message}`, "error");
    } finally {
      setSaving(false);
    }
  }, [saving, objects, showToast]);

  // ── Keyboard shortcut: S = save, A = add ──────────────────────────────────
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === "INPUT") return;
      if (e.key === "s" || e.key === "S") handleSave();
      if (e.key === "a" || e.key === "A") setShowAddModal(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleSave]);

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner" />
        <p className="loading-text">Loading your scene…</p>
      </div>
    );
  }

  return (
    <div className="scene-page">
      {/* ── 3D Canvas ── */}
      <ThreeScene objects={objects} onUpdatePosition={handleUpdatePosition} />

      {/* ── HUD overlay ── */}
      <div className="hud">
        {/* Top bar */}
        <div className="hud-top">
          <div className="hud-logo">
            <div className="hud-logo-icon">⬡</div>
            <span className="hud-logo-text">VR Space</span>
          </div>

          <div className="hud-actions">
            {/* User info */}
            <div className="hud-user">
              <div className="hud-user-dot" />
              {user?.username}
            </div>

            {/* Add objects */}
            <button
              className="hud-btn hud-btn-add"
              onClick={() => setShowAddModal(true)}
              title="Add Object (A)"
            >
              ＋ Add Object
            </button>

            {/* Save */}
            <button
              className={`hud-btn hud-btn-save ${saving ? "saving" : ""}`}
              onClick={handleSave}
              disabled={saving}
              title="Save Scene (S)"
            >
              {saving ? "⟳ Saving…" : "↓ Save"}
            </button>

            {/* Logout */}
            <button
              className="btn btn-logout hud-btn"
              onClick={logout}
              title="Log out"
            >
              ⎋ Logout
            </button>
          </div>
        </div>

        {/* Bottom hints */}
        <div className="hud-bottom">
          <div className="hud-hint">
            <kbd>Left drag</kbd> Orbit camera
          </div>
          <div className="hud-hint">
            <kbd>Scroll</kbd> Zoom
          </div>
          <div className="hud-hint">
            <kbd>Click + drag</kbd> Move objects
          </div>
          <div className="hud-hint">
            <kbd>A</kbd> Add &nbsp;·&nbsp; <kbd>S</kbd> Save
          </div>
        </div>

        {/* Object count */}
        <div className="object-count">
          <span>{objects.length}</span> object{objects.length !== 1 ? "s" : ""}{" "}
          in scene
        </div>

        {/* Toast */}
        {toast && (
          <Toast
            key={toast.message + toast.type}
            message={toast.message}
            type={toast.type}
            onDone={dismissToast}
          />
        )}
      </div>

      {/* ── Add Object Modal ── */}
      {showAddModal && (
        <AddObjectModal
          onClose={() => setShowAddModal(false)}
          onAdd={handleAddObject}
        />
      )}
    </div>
  );
}
