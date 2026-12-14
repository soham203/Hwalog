// ============================================================
// Manga Detail Page
// ============================================================
// Full detail view for a manga/manhwa. Shows cover, description,
// tags, authors, user's tracking data, and a "Read on MangaDex" link.
// Data comes from our MangaDex proxy + user's list item if they have one.
// ============================================================

import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import api from "../api/axios";

const STATUS_COLORS = {
  Reading: "#FF6B35",
  Completed: "#06D6A0",
  "On Hold": "#FFD166",
  Dropped: "#EF476F",
  "Plan to Read": "#118AB2",
};

export default function MangaDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [manga, setManga] = useState(null);
  const [listItem, setListItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError("");
      try {
        // Fetch manga details from MangaDex proxy
        const { data: mangaData } = await api.get(`/manga/${id}`);
        setManga(mangaData);

        // Check if this manga is on the user's list
        try {
          const { data: listData } = await api.get("/list");
          const found = listData.find((item) => item.mangaId === id);
          if (found) setListItem(found);
        } catch {
          // User might not be logged in, ignore
        }
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load manga details.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div style={{
        minHeight: "calc(100vh - 64px)", background: "#07070f",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <div style={{ textAlign: "center" }}>
          <div style={{
            width: 48, height: 48, border: "3px solid #1e1e35",
            borderTop: "3px solid #FF6B35", borderRadius: "50%",
            animation: "spin 1s linear infinite", margin: "0 auto 16px",
          }} />
          <p style={{ color: "#555", fontSize: 14 }}>Loading manga details...</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    );
  }

  if (error || !manga) {
    return (
      <div style={{
        minHeight: "calc(100vh - 64px)", background: "#07070f",
        display: "flex", alignItems: "center", justifyContent: "center",
        flexDirection: "column", gap: 16,
      }}>
        <div style={{ fontSize: 48 }}>😵</div>
        <p style={{ color: "#EF476F", fontSize: 16 }}>{error || "Manga not found"}</p>
        <button
          onClick={() => navigate(-1)}
          style={{
            background: "#1e1e35", border: "1px solid #333", borderRadius: 99,
            color: "#aaa", fontSize: 13, padding: "8px 20px", cursor: "pointer",
          }}
        >← Go Back</button>
      </div>
    );
  }

  const statusColor = listItem ? STATUS_COLORS[listItem.status] : null;

  return (
    <div style={{
      minHeight: "calc(100vh - 64px)", background: "#07070f",
      color: "#fff", fontFamily: "'Segoe UI', system-ui, sans-serif",
    }}>
      {/* Hero Banner */}
      <div style={{
        position: "relative", overflow: "hidden", height: 300,
      }}>
        {/* Blurred cover background */}
        <div style={{
          position: "absolute", inset: 0,
          backgroundImage: `url(${manga.coverUrl})`,
          backgroundSize: "cover", backgroundPosition: "center",
          filter: "blur(30px) brightness(0.3)", transform: "scale(1.2)",
        }} />
        <div style={{
          position: "absolute", inset: 0,
          background: "linear-gradient(to bottom, transparent 0%, #07070f 100%)",
        }} />

        {/* Back button */}
        <button
          onClick={() => navigate(-1)}
          style={{
            position: "absolute", top: 20, left: 20, zIndex: 10,
            background: "rgba(0,0,0,0.5)", border: "1px solid #333",
            borderRadius: 99, color: "#fff", fontSize: 13, fontWeight: 600,
            padding: "8px 16px", cursor: "pointer", backdropFilter: "blur(10px)",
          }}
        >← Back</button>
      </div>

      {/* Content */}
      <div className="max-w-[900px] mx-auto px-4 md:px-6 -mt-[100px] md:-mt-[140px] relative z-10">
        <div className="flex flex-col md:flex-row gap-6 md:gap-8">

          {/* Cover Image */}
          <div className="flex-shrink-0 flex flex-col items-center md:items-start mx-auto md:mx-0">
            <img
              src={manga.coverUrl}
              alt={manga.title}
              className="w-[200px] h-[290px] rounded-2xl object-cover border-[3px] border-[#1e1e35] shadow-[0_12px_40px_rgba(0,0,0,0.6)]"
              onError={(e) => {
                e.target.src = `https://placehold.co/200x290/0f0f1e/666?text=No+Cover`;
              }}
            />

            {/* Read on MangaDex button */}
            <a
              href={`https://mangadex.org/title/${manga.mangaId}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                marginTop: 12, padding: "10px 16px", borderRadius: 12,
                background: "#FF6B35", color: "#fff", fontSize: 13, fontWeight: 700,
                textDecoration: "none", letterSpacing: 0.5,
                transition: "all 0.2s",
              }}
            >
              📖 Read on MangaDex
            </a>
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0 flex flex-col items-center md:items-start text-center md:text-left mt-4 md:mt-0">
            {/* Type + Content Rating badges */}
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <span style={{
                fontSize: 10, fontWeight: 700, letterSpacing: 1,
                color: "#FF6B35", textTransform: "uppercase",
                background: "#FF6B3518", padding: "3px 10px", borderRadius: 99,
              }}>{manga.type}</span>
              <span style={{
                fontSize: 10, fontWeight: 600, letterSpacing: 0.5,
                color: manga.isNSFW ? "#EF476F" : "#888", textTransform: "uppercase",
                background: manga.isNSFW ? "#EF476F18" : "#88888818",
                padding: "3px 10px", borderRadius: 99,
              }}>{manga.contentRating}</span>
              {manga.isNSFW && (
                <span style={{
                  fontSize: 9, fontWeight: 800, letterSpacing: 1,
                  background: "#EF476F", color: "#fff",
                  padding: "3px 8px", borderRadius: 99,
                }}>18+</span>
              )}
              {manga.year && (
                <span style={{ fontSize: 11, color: "#666" }}>{manga.year}</span>
              )}
              {manga.status && (
                <span style={{
                  fontSize: 10, fontWeight: 600, color: "#06D6A0",
                  textTransform: "capitalize",
                }}>{manga.status}</span>
              )}
            </div>

            {/* Title */}
            <h1 className="font-['Bebas_Neue',_Impact,_sans-serif] text-4xl md:text-5xl tracking-widest leading-none mb-2 text-white">{manga.title}</h1>

            {/* Authors */}
            {(manga.authors?.length > 0 || manga.artists?.length > 0) && (
              <p style={{ fontSize: 13, color: "#888", marginBottom: 16 }}>
                {manga.authors?.length > 0 && (
                  <span>By <span style={{ color: "#ccc" }}>{manga.authors.join(", ")}</span></span>
                )}
                {manga.artists?.length > 0 && manga.artists.join("") !== manga.authors?.join("") && (
                  <span> • Art by <span style={{ color: "#ccc" }}>{manga.artists.join(", ")}</span></span>
                )}
              </p>
            )}

            {/* User's tracking data card */}
            {listItem && (
              <div style={{
                background: "#0f0f1e", border: `1px solid ${statusColor}44`,
                borderRadius: 14, padding: "16px 20px", marginBottom: 20,
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
                  <span style={{
                    fontSize: 11, fontWeight: 700, letterSpacing: 1,
                    color: "#fff", textTransform: "uppercase",
                    background: statusColor, padding: "3px 12px", borderRadius: 99,
                  }}>{listItem.status}</span>
                  {listItem.userRating && (
                    <span style={{ color: "#FF6B35", fontWeight: 700, fontSize: 14 }}>
                      ★ {listItem.userRating}/10
                    </span>
                  )}
                </div>
                <div style={{ display: "flex", gap: 24, fontSize: 13, color: "#888" }}>
                  <span>
                    Chapters: <span style={{ color: "#ccc", fontWeight: 700 }}>
                      {listItem.chaptersRead}{listItem.totalChapters ? ` / ${listItem.totalChapters}` : ""}
                    </span>
                  </span>
                </div>
                {listItem.notes && (
                  <p style={{ fontSize: 12, color: "#666", marginTop: 8, fontStyle: "italic" }}>
                    "{listItem.notes}"
                  </p>
                )}
                {/* Progress bar */}
                {listItem.totalChapters && (
                  <div style={{ width: "100%", background: "#1e1e2e", borderRadius: 99, height: 4, marginTop: 10 }}>
                    <div style={{
                      width: `${Math.min(100, (listItem.chaptersRead / listItem.totalChapters) * 100)}%`,
                      height: "100%", borderRadius: 99,
                      background: listItem.chaptersRead >= listItem.totalChapters
                        ? "#06D6A0" : `linear-gradient(90deg, ${statusColor}, ${statusColor}88)`,
                      transition: "width 0.4s ease",
                    }} />
                  </div>
                )}
              </div>
            )}

            {!listItem && (
              <div style={{
                background: "#0f0f1e", border: "1px solid #1e1e35",
                borderRadius: 14, padding: "16px 20px", marginBottom: 20,
                textAlign: "center",
              }}>
                <p style={{ color: "#555", fontSize: 13, marginBottom: 8 }}>Not on your list yet</p>
                <Link
                  to="/"
                  style={{
                    color: "#FF6B35", fontSize: 13, fontWeight: 600,
                    textDecoration: "none",
                  }}
                >+ Add to My List →</Link>
              </div>
            )}

            {/* Description */}
            {manga.description && (
              <div style={{ marginBottom: 20 }}>
                <h3 className="font-['Bebas_Neue',_Impact,_sans-serif] text-lg tracking-widest text-[#888] mb-2 text-center md:text-left">DESCRIPTION</h3>
                <p style={{
                  fontSize: 14, lineHeight: 1.7, color: "#aaa",
                  maxHeight: 200, overflow: "auto",
                }}>{manga.description}</p>
              </div>
            )}

            {/* Genres */}
            {manga.genres?.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <h3 style={{
                  fontFamily: "'Bebas Neue', Impact, sans-serif",
                  fontSize: 18, letterSpacing: 1, color: "#888", marginBottom: 8,
                }}>GENRES</h3>
                <div className="flex flex-wrap gap-1.5 justify-center md:justify-start">
                  {manga.genres.map((genre) => (
                    <span key={genre} style={{
                      fontSize: 11, fontWeight: 600, color: "#FF6B35",
                      background: "#FF6B3515", padding: "4px 12px", borderRadius: 99,
                      border: "1px solid #FF6B3530",
                    }}>{genre}</span>
                  ))}
                </div>
              </div>
            )}

            {/* All Tags */}
            {manga.tags?.length > 0 && (
              <div>
                <h3 style={{
                  fontFamily: "'Bebas Neue', Impact, sans-serif",
                  fontSize: 18, letterSpacing: 1, color: "#888", marginBottom: 8,
                }}>TAGS</h3>
                <div className="flex flex-wrap gap-1.5 justify-center md:justify-start">
                  {manga.tags.map((tag) => (
                    <span key={tag} style={{
                      fontSize: 10, color: "#666", background: "#1e1e35",
                      padding: "3px 10px", borderRadius: 99,
                    }}>{tag}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom spacer */}
      <div style={{ height: 60 }} />
    </div>
  );
}
