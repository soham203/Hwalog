// ============================================================
// My List Page — User's original design, wired to real data
// ============================================================

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import useMangaList from "../hooks/useMangaList";
import { useToast } from "../context/ToastContext";
import SearchModal from "../components/SearchModal";
import EditModal from "../components/EditModal";

const TABS = ["Reading", "Completed", "On Hold", "Dropped", "Plan to Read"];

const STATUS_COLORS = {
  Reading: "#FF6B35",
  Completed: "#06D6A0",
  "On Hold": "#FFD166",
  Dropped: "#EF476F",
  "Plan to Read": "#118AB2",
};

const StarRating = ({ rating }) => {
  if (!rating) return <span style={{ color: "#555", fontSize: "12px" }}>Not rated</span>;
  const display = typeof rating === "number" ? rating.toFixed(1) : rating;
  return (
    <span style={{ color: "#FF6B35", fontWeight: 700, fontSize: "13px", letterSpacing: "0.5px" }}>
      ★ {display}
    </span>
  );
};

const ProgressBar = ({ current, total }) => {
  const pct = !total ? 50 : Math.min(100, (current / total) * 100);
  return (
    <div className="w-full bg-[#1e1e2e] rounded-full h-1.5 mt-2 overflow-hidden">
      <div 
        className="h-full rounded-full transition-all duration-300 ease-out"
        style={{
          width: `${pct}%`,
          background: total && current >= total
            ? "linear-gradient(90deg, #06D6A0, #06D6A0)"
            : "linear-gradient(90deg, #FF6B35, #ff9a6c)",
        }} 
      />
    </div>
  );
};

const MangaCard = ({ item, accentColor, onIncrement, onEdit, onNavigate }) => {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onClick={() => onNavigate(item.mangaId)}
      className="group relative flex flex-row gap-4 p-3 sm:p-4 rounded-2xl overflow-hidden cursor-pointer transition-all duration-250 ease-out"
      style={{
        background: hovered ? "#16162a" : "#0f0f1e",
        border: `1px solid ${hovered ? accentColor : "#1e1e35"}`,
        transform: hovered ? "translateY(-2px)" : "none",
        boxShadow: hovered ? `0 8px 32px ${accentColor}22` : "none",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* NSFW Badge */}
      {item.isNSFW && (
        <div style={{
          position: "absolute", top: 12, left: 12,
          background: "#EF476F", color: "#fff",
          fontSize: 9, fontWeight: 800, letterSpacing: 1,
          padding: "2px 7px", borderRadius: 99, textTransform: "uppercase",
          zIndex: 2,
        }}>18+</div>
      )}

      {/* Cover */}
      <div style={{ flexShrink: 0, position: "relative" }}>
        <img
          src={item.coverUrl || `https://placehold.co/180x260/1a1a2e/FF6B35?text=${encodeURIComponent(item.title?.substring(0, 12) || "Cover")}&font=montserrat`}
          alt={item.title}
          style={{
            width: 72, height: 104, borderRadius: 10,
            objectFit: "cover", display: "block",
            border: `2px solid ${accentColor}44`
          }}
          onError={(e) => {
            e.target.src = `https://placehold.co/180x260/1a1a2e/FF6B35?text=${encodeURIComponent(item.title?.substring(0, 12) || "Cover")}&font=montserrat`;
          }}
        />
      </div>

      {/* Info */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <span style={{
              fontSize: 10, fontWeight: 700, letterSpacing: 1,
              color: accentColor, textTransform: "uppercase",
              background: `${accentColor}18`, padding: "2px 8px", borderRadius: 99
            }}>{item.type || "Manga"}</span>
            <span style={{ fontSize: 10, color: "#555", letterSpacing: 0.5 }}>
              {item.genres && item.genres.length > 0 ? item.genres[0] : "—"}
            </span>
          </div>
          <div 
            className="font-['Bebas_Neue',_'Impact',_sans-serif] text-[17px] md:text-[19px] text-white tracking-wide leading-tight mb-1.5 line-clamp-2"
          >
            {item.title}
          </div>
        </div>

        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 12, color: "#888" }}>
              Ch. <span style={{ color: "#ccc", fontWeight: 700 }}>{item.chaptersRead || 0}</span>
              {item.totalChapters ? ` / ${item.totalChapters}` : " / ?"}
            </span>
            <StarRating rating={item.userRating} />
          </div>
          <ProgressBar current={item.chaptersRead || 0} total={item.totalChapters} />
        </div>
      </div>

      {/* Quick actions */}
      <div 
        className="flex flex-col gap-2 justify-center opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity duration-200"
      >
        <button
          onClick={(e) => { e.stopPropagation(); onIncrement(item._id); }}
          style={{
            background: accentColor, border: "none", borderRadius: 8,
            color: "#fff", fontSize: 11, fontWeight: 700,
            padding: "6px 12px", cursor: "pointer", whiteSpace: "nowrap"
          }}
        >+ Ch</button>
        <button
          onClick={(e) => { e.stopPropagation(); onEdit(item); }}
          style={{
            background: "#1e1e35", border: "none", borderRadius: 8,
            color: "#aaa", fontSize: 11, padding: "6px 12px",
            cursor: "pointer"
          }}
        >Edit</button>
      </div>
    </div>
  );
};

export default function MyList() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const {
    items,
    loading,
    error,
    stats,
    statusCounts,
    addItem,
    updateItem,
    deleteItem,
    incrementChapter,
  } = useMangaList();

  const [activeTab, setActiveTab] = useState("Reading");
  const [showNSFW, setShowNSFW] = useState(
    () => localStorage.getItem("hideNSFW") !== "true"
  );
  const [searchOpen, setSearchOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);

  // ── Toast-wrapped actions ──────────────────────────────────
  const handleIncrement = async (id) => {
    try {
      const updated = await incrementChapter(id);
      showToast(`Chapter ${updated.chaptersRead}! 📖`, "success");
      if (updated.status === "Completed") {
        showToast("🎉 Series completed! Status updated.", "success");
      }
    } catch {
      showToast("Failed to update chapter", "error");
    }
  };

  const handleAdd = async (itemData) => {
    try {
      await addItem(itemData);
      showToast(`"${itemData.title}" added to your list! ✨`, "success");
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to add", "error");
      throw err;
    }
  };

  const handleUpdate = async (id, updates) => {
    try {
      await updateItem(id, updates);
      showToast("Entry updated! ✓", "success");
    } catch (err) {
      showToast(err.response?.data?.message || "Update failed", "error");
      throw err;
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteItem(id);
      showToast("Removed from list", "info");
    } catch (err) {
      showToast(err.response?.data?.message || "Delete failed", "error");
      throw err;
    }
  };

  const accentColor = STATUS_COLORS[activeTab];

  // Filter items by active tab and NSFW preference
  const filtered = items.filter((item) => {
    if (item.status !== activeTab) return false;
    if (!showNSFW && item.isNSFW) return false;
    return true;
  });

  const toggleNSFW = () => {
    setShowNSFW((prev) => {
      const newVal = !prev;
      localStorage.setItem("hideNSFW", String(!newVal));
      return newVal;
    });
  };

  if (loading) {
    return (
      <div style={{
        minHeight: "calc(100vh - 64px)",
        background: "#07070f",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <div style={{ textAlign: "center" }}>
          <div style={{
            width: 48, height: 48, border: "3px solid #1e1e35",
            borderTop: "3px solid #FF6B35", borderRadius: "50%",
            animation: "spin 1s linear infinite", margin: "0 auto 16px",
          }} />
          <p style={{ color: "#555", fontSize: 14 }}>Loading your list...</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#07070f] text-white font-['Segoe_UI',_system-ui,_sans-serif]">
      <main className="max-w-[960px] mx-auto px-4 md:px-6 py-6 md:py-8">

        {/* Page Header */}
        <div className="mb-6 md:mb-8 text-center md:text-left">
          <h1 className="font-['Bebas_Neue',_Impact,_sans-serif] text-4xl md:text-5xl tracking-widest leading-none bg-clip-text text-transparent bg-gradient-to-r from-[#FF6B35] via-[#ff9a6c] to-white inline-block">
            MY LIST
          </h1>
          <p className="text-[#666] text-sm mt-1">Track your reading journey</p>
        </div>

        {/* Stats Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
          {[
            { label: "Total Titles", value: stats.total, color: "#FF6B35" },
            { label: "Chapters Read", value: stats.chaptersRead.toLocaleString(), color: "#06D6A0" },
            { label: "Completed", value: stats.completed, color: "#a855f7" },
            { label: "Reading Now", value: stats.reading, color: "#FFD166" },
          ].map(stat => (
            <div 
              key={stat.label} 
              className="bg-[#0f0f1e] rounded-xl p-3 md:p-4 flex flex-col justify-center"
              style={{ border: `1px solid ${stat.color}33` }}
            >
              <div 
                className="font-['Bebas_Neue',_Impact,_sans-serif] text-2xl md:text-3xl leading-none"
                style={{ color: stat.color }}
              >
                {stat.value}
              </div>
              <div className="text-[10px] md:text-[11px] text-[#555] mt-1 tracking-wider uppercase font-bold">
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* Controls Row */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-5">
          {/* Tabs */}
          <div className="flex gap-2 flex-wrap w-full md:w-auto">
            {TABS.map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold cursor-pointer transition-all tracking-wide flex-1 justify-center sm:flex-none"
                style={{
                  background: activeTab === tab ? STATUS_COLORS[tab] : "#0f0f1e",
                  border: `1px solid ${activeTab === tab ? STATUS_COLORS[tab] : "#1e1e35"}`,
                  color: activeTab === tab ? "#fff" : "#666",
                }}
              >
                {tab}
                <span style={{
                  background: activeTab === tab ? "rgba(255,255,255,0.25)" : "#1e1e35",
                  borderRadius: 99, fontSize: 10, padding: "0px 6px", minWidth: 18, textAlign: "center"
                }}>{statusCounts[tab] || 0}</span>
              </button>
            ))}
          </div>

          {/* Right controls */}
          <div className="flex gap-2 items-center w-full md:w-auto justify-end">
            <button
              onClick={toggleNSFW}
              style={{
                background: showNSFW ? "#EF476F22" : "#1e1e35",
                border: `1px solid ${showNSFW ? "#EF476F" : "#333"}`,
                color: showNSFW ? "#EF476F" : "#555",
                borderRadius: 99, padding: "6px 14px",
                fontSize: 11, fontWeight: 700, cursor: "pointer",
                letterSpacing: 0.5
              }}
            >{showNSFW ? "🔞 18+ ON" : "18+ OFF"}</button>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div style={{
            background: "#EF476F15", border: "1px solid #EF476F44",
            borderRadius: 12, padding: "12px 16px", marginBottom: 16,
            color: "#EF476F", fontSize: 13
          }}>{error}</div>
        )}

        {/* List */}
        <div className={filtered.length === 0 ? "block" : "grid grid-cols-1 lg:grid-cols-2 gap-3"}>
          {filtered.length === 0 ? (
            <div style={{
              textAlign: "center", padding: "64px 0",
              color: "#333", fontSize: 14
            }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>📚</div>
              <div style={{
                fontFamily: "'Bebas Neue', Impact, sans-serif",
                fontSize: 24, color: "#444", letterSpacing: 2, marginBottom: 8
              }}>
                {items.length === 0 ? "YOUR LIST IS EMPTY" : `NO ${activeTab.toUpperCase()} TITLES`}
              </div>
              <p style={{ color: "#444", marginBottom: 20 }}>
                {items.length === 0 ? "Start by searching and adding manga to your collection" : `You don't have any titles marked as "${activeTab}"`}
              </p>
              {items.length === 0 && (
                <button
                  onClick={() => setSearchOpen(true)}
                  style={{
                    background: "#FF6B35", border: "none", borderRadius: 99,
                    color: "#fff", fontSize: 13, fontWeight: 700,
                    padding: "10px 24px", cursor: "pointer",
                    letterSpacing: 0.5
                  }}
                >+ Add Your First Title</button>
              )}
            </div>
          ) : (
            filtered.map(item => (
              <MangaCard
                key={item._id}
                item={item}
                accentColor={accentColor}
                onIncrement={handleIncrement}
                onEdit={setEditItem}
                onNavigate={(mangaId) => navigate(`/manga/${mangaId}`)}
              />
            ))
          )}
        </div>

        {/* Add Button */}
        <div style={{ position: "fixed", bottom: 32, right: 32, zIndex: 40 }}>
          <button
            onClick={() => setSearchOpen(true)}
            style={{
              width: 56, height: 56, borderRadius: "50%",
              background: "linear-gradient(135deg, #FF6B35, #ff3864)",
              border: "none", color: "#fff", fontSize: 28,
              cursor: "pointer", boxShadow: "0 4px 24px #FF6B3566",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontWeight: 300, lineHeight: 1
            }}
          >+</button>
        </div>

      </main>

      {/* ── Modals ────────────────────────────────────── */}
      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onAdd={handleAdd}
      />

      <EditModal
        isOpen={!!editItem}
        item={editItem}
        onClose={() => setEditItem(null)}
        onUpdate={handleUpdate}
        onDelete={handleDelete}
      />
    </div>
  );
}
