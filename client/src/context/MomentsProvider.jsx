// Saved moments, shared by every page, plus the one dialog that edits them.
// It lives above the pages so "Save moment" in a toast works from anywhere.
//
//   openEditor({ item, chapter })  save a new moment for a library title
//   openEditor({ items })          same, but let the user pick the title
//   openEditor({ moment })         edit an existing one

import { useCallback, useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "./AuthContext";
import { useToast } from "./ToastContext";
import { MomentsContext } from "./momentsContext";
import MomentEditor from "../components/MomentEditor";

const NONE = [];

export const MomentsProvider = ({ children }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const userId = user?.id;
  // Tagged with the user so one account never sees another's after switching
  const [state, setState] = useState({ userId: null, moments: NONE, error: "" });
  const [attempt, setAttempt] = useState(0);
  const [editor, setEditor] = useState(null);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    api
      .get("/moments")
      .then(({ data }) => {
        if (!cancelled) setState({ userId, moments: data, error: "" });
      })
      .catch((err) => {
        if (!cancelled) {
          setState({
            userId,
            moments: NONE,
            error: err.response?.data?.message || "Couldn't load your moments.",
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [userId, attempt]);

  const ready = Boolean(userId) && state.userId === userId;
  const change = (update) => setState((s) => ({ ...s, moments: update(s.moments) }));

  const openEditor = useCallback((options) => setEditor(options), []);

  const save = async (fields) => {
    if (editor.moment) {
      const { data } = await api.put(`/moments/${editor.moment._id}`, fields);
      change((list) => list.map((m) => (m._id === data._id ? data : m)));
      showToast("Moment updated", "success");
    } else {
      const { data } = await api.post("/moments", fields);
      change((list) => [data, ...list]);
      showToast(`Saved ${data.title}, ch. ${data.chapter}`, "success");
    }
  };

  const remove = async () => {
    await api.delete(`/moments/${editor.moment._id}`);
    change((list) => list.filter((m) => m._id !== editor.moment._id));
    showToast("Moment deleted", "info");
  };

  return (
    <MomentsContext.Provider
      value={{
        moments: ready ? state.moments : NONE,
        loading: !ready,
        error: ready ? state.error : "",
        reload: () => setAttempt((n) => n + 1),
        openEditor,
      }}
    >
      {children}
      {editor && userId && (
        <MomentEditor {...editor} onSave={save} onDelete={remove} onClose={() => setEditor(null)} />
      )}
    </MomentsContext.Provider>
  );
};
