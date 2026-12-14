// ============================================================
// useMangaList Hook
// ============================================================
// Custom hook that manages all manga list operations.
// Any component that needs list data or actions uses this hook.
//
// Provides:
// - items: the full list of tracked manga
// - stats: computed statistics (total, chapters read, etc.)
// - CRUD functions: addItem, updateItem, deleteItem, incrementChapter
// - Loading and error states
// ============================================================

import { useState, useEffect, useCallback } from "react";
import api from "../api/axios";

const useMangaList = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ── Fetch all list items ──────────────────────────────────
  const fetchList = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await api.get("/list");
      setItems(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch list");
    } finally {
      setLoading(false);
    }
  }, []);

  // Load list on mount
  useEffect(() => {
    fetchList();
  }, [fetchList]);

  // ── Add new item ──────────────────────────────────────────
  const addItem = async (itemData) => {
    const { data } = await api.post("/list", itemData);
    setItems((prev) => [data, ...prev]);
    return data;
  };

  // ── Update existing item ──────────────────────────────────
  const updateItem = async (id, updates) => {
    const { data } = await api.put(`/list/${id}`, updates);
    setItems((prev) => prev.map((item) => (item._id === id ? data : item)));
    return data;
  };

  // ── Own cover: pass an image to set it, or null for the default ──
  const updateCover = async (id, image) => {
    const url = `/list/${id}/cover`;
    const { data } = image
      ? await api.put(url, image, { headers: { "Content-Type": image.type } })
      : await api.delete(url);
    setItems((prev) => prev.map((item) => (item._id === id ? data : item)));
    return data;
  };

  // ── Delete item ───────────────────────────────────────────
  const deleteItem = async (id) => {
    await api.delete(`/list/${id}`);
    setItems((prev) => prev.filter((item) => item._id !== id));
  };

  // ── Increment chapter (+1) ────────────────────────────────
  const incrementChapter = async (id) => {
    const { data } = await api.patch(`/list/${id}/chapter`);
    setItems((prev) => prev.map((item) => (item._id === id ? data : item)));
    return data;
  };

  // ── Computed Stats ────────────────────────────────────────
  const stats = {
    total: items.length,
    chaptersRead: items.reduce((sum, item) => sum + (item.chaptersRead || 0), 0),
    completed: items.filter((item) => item.status === "Completed").length,
    reading: items.filter((item) => item.status === "Reading").length,
  };

  // ── Count by status ───────────────────────────────────────
  const statusCounts = {
    Reading: items.filter((i) => i.status === "Reading").length,
    Completed: items.filter((i) => i.status === "Completed").length,
    "On Hold": items.filter((i) => i.status === "On Hold").length,
    Dropped: items.filter((i) => i.status === "Dropped").length,
    "Plan to Read": items.filter((i) => i.status === "Plan to Read").length,
  };

  return {
    items,
    loading,
    error,
    stats,
    statusCounts,
    fetchList,
    addItem,
    updateItem,
    updateCover,
    deleteItem,
    incrementChapter,
  };
};

export default useMangaList;
