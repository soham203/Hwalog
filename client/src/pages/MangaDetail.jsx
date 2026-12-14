// ============================================================
// Manga Detail Page
// ============================================================
// Full detail view for a manga/manhwa. Shows cover, description,
// tags, authors, user's tracking data, and a "Read on MangaDex" link.
// Data comes from our MangaDex proxy + user's list item if they have one.
// ============================================================

import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useUi } from "../context/uiContext";
import { coverThumb } from "../lib/library";
import api from "../api/axios";

const STATUS_COLORS = {
  Reading: "#ff8052",
  Completed: "#5cc9a0",
  "On Hold": "#e8c069",
  Dropped: "#f07a8c",
  "Plan to Read": "#6fb3d4",
};

export default function MangaDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { setAddQuery } = useUi();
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
        minHeight: "calc(100vh - 64px)", background: "#141518",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <div style={{ textAlign: "center" }}>
          <div style={{
            width: 48, height: 48, border: "3px solid #33363c",
            borderTop: "3px solid #ff8052", borderRadius: "50%",
            animation: "spin 1s linear infinite", margin: "0 auto 16px",
          }} />
          <p style={{ color: "var(--color-text-muted)", fontSize: 14 }}>Loading manga details...</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    );
  }

  if (error || !manga) {
    return (
      <div style={{
        minHeight: "calc(100vh - 64px)", background: "#141518",
        display: "flex", alignItems: "center", justifyContent: "center",
        flexDirection: "column", gap: 16,
      }}>
        <div style={{ fontSize: 48 }}>😵</div>
        <p style={{ color: "#f07a8c", fontSize: 16 }}>{error || "Manga not found"}</p>
        <button
          onClick={() => navigate(-1)}
          style={{
            background: "#33363c", border: "1px solid #333", borderRadius: 99,
            color: "#aaa", fontSize: 13, padding: "8px 20px", cursor: "pointer",
          }}
        >← Go Back</button>
      </div>
    );
  }

  const statusColor = listItem ? STATUS_COLORS[listItem.status] : null;

  return (
    <div style={{
      minHeight: "calc(100vh - 64px)", background: "#141518",
      color: "#fff", fontFamily: "var(--font-body)",
    }}>
      {/* Hero Banner */}
      <div style={{
        position: "relative", overflow: "hidden", height: 300,
      }}>
        {/* Blurred cover background */}
        <div style={{
          position: "absolute", inset: 0,
          backgroundImage: `url(${coverThumb(manga.coverUrl, 256)})`,
          backgroundSize: "cover", backgroundPosition: "center",
          filter: "blur(30px) brightness(0.3)", transform: "scale(1.2)",
        }} />
        <div style={{
          position: "absolute", inset: 0,
          background: "linear-gradient(to bottom, transparent 0%, #141518 100%)",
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
              src={coverThumb(manga.coverUrl)}
              alt={manga.title}
              className="w-[200px] h-[290px] rounded-2xl object-cover border-[3px] border-[#33363c] shadow-[0_12px_40px_rgba(0,0,0,0.6)]"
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
                background: "var(--color-accent)", color: "var(--color-on-accent)", fontSize: 13, fontWeight: 700,
                textDecoration: "none", letterSpacing: 0.5,
                transition: "all 0.2s",
              }}
            >
              Read on MangaDex
            </a>
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0 flex flex-col items-center md:items-start text-center md:text-left mt-4 md:mt-0">
            {/* Type + Content Rating badges */}
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <span style={{
                fontSize: 10, fontWeight: 700, letterSpacing: 1,
                color: "#ff8052", textTransform: "uppercase",
                background: "#272a2f", padding: "3px 10px", borderRadius: 99,
              }}>{manga.type}</span>
              <span style={{
                fontSize: 10, fontWeight: 600, letterSpacing: 0.5,
                color: manga.isNSFW ? "#f07a8c" : "#95989f", textTransform: "uppercase",
                background: manga.isNSFW ? "#f07a8c18" : "#88888818",
                padding: "3px 10px", borderRadius: 99,
              }}>{manga.contentRating}</span>
              {manga.isNSFW && (
                <span style={{
                  fontSize: 9, fontWeight: 800, letterSpacing: 1,
                  background: "#f07a8c", color: "#141518",
                  padding: "3px 8px", borderRadius: 99,
                }}>18+</span>
              )}
              {manga.year && (
                <span style={{ fontSize: 11, color: "var(--color-text-muted)" }}>{manga.year}</span>
              )}
              {manga.status && (
                <span style={{
                  fontSize: 10, fontWeight: 600, color: "#5cc9a0",
                  textTransform: "capitalize",
                }}>{manga.status}</span>
              )}
            </div>

            {/* Title */}
            <h1 className="font-heading font-bold text-3xl md:text-4xl leading-tight mb-2 text-white">{manga.title}</h1>

            {/* Authors */}
            {(manga.authors?.length > 0 || manga.artists?.length > 0) && (
              <p style={{ fontSize: 13, color: "var(--color-text-muted)", marginBottom: 16 }}>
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
                background: "#1d1f23", border: `1px solid ${statusColor}44`,
                borderRadius: 14, padding: "16px 20px", marginBottom: 20,
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
                  <span style={{
                    fontSize: 11, fontWeight: 700, letterSpacing: 1,
                    color: "#141518", textTransform: "uppercase",
                    background: statusColor, padding: "3px 12px", borderRadius: 99,
                  }}>{listItem.status}</span>
                  {listItem.userRating && (
                    <span style={{ color: "#ff8052", fontWeight: 700, fontSize: 14 }}>
                      ★ {listItem.userRating}/10
                    </span>
                  )}
                </div>
                <div style={{ display: "flex", gap: 24, fontSize: 13, color: "var(--color-text-muted)" }}>
                  <span>
                    Chapters: <span style={{ color: "#ccc", fontWeight: 700 }}>
                      {listItem.chaptersRead}{listItem.totalChapters ? ` / ${listItem.totalChapters}` : ""}
                    </span>
                  </span>
                </div>
                {listItem.notes && (
                  <p style={{ fontSize: 12, color: "var(--color-text-muted)", marginTop: 8, fontStyle: "italic" }}>
                    "{listItem.notes}"
                  </p>
                )}
                {/* Progress bar */}
                {listItem.totalChapters && (
                  <div style={{ width: "100%", background: "#272a2f", borderRadius: 99, height: 4, marginTop: 10 }}>
                    <div style={{
                      width: `${Math.min(100, (listItem.chaptersRead / listItem.totalChapters) * 100)}%`,
                      height: "100%", borderRadius: 99,
                      background: listItem.chaptersRead >= listItem.totalChapters
                        ? "#5cc9a0" : `linear-gradient(90deg, ${statusColor}, ${statusColor}88)`,
                      transition: "width 0.4s ease",
                    }} />
                  </div>
                )}
              </div>
            )}

            {!listItem && (
              <div style={{
                background: "#1d1f23", border: "1px solid #33363c",
                borderRadius: 14, padding: "16px 20px", marginBottom: 20,
                textAlign: "center",
              }}>
                <p style={{ color: "var(--color-text-muted)", fontSize: 13, marginBottom: 8 }}>Not in your library yet</p>
                <Link
                  to="/"
                  onClick={() => setAddQuery(manga.title)}
                  style={{
                    color: "#ff8052", fontSize: 13, fontWeight: 600,
                    textDecoration: "none",
                  }}
                >Add to library</Link>
              </div>
            )}

            {/* Description */}
            {manga.description && (
              <div style={{ marginBottom: 20 }}>
                <h3 className="font-heading font-bold text-lg text-text-muted mb-2 text-center md:text-left">Description</h3>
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
                  fontFamily: "var(--font-heading)", fontWeight: 700,
                  fontSize: 18, letterSpacing: 1, color: "var(--color-text-muted)", marginBottom: 8,
                }}>Genres</h3>
                <div className="flex flex-wrap gap-1.5 justify-center md:justify-start">
                  {manga.genres.map((genre) => (
                    <span key={genre} style={{
                      fontSize: 11, fontWeight: 600, color: "#ff8052",
                      background: "#272a2f", padding: "4px 12px", borderRadius: 99,
                      border: "1px solid #33363c",
                    }}>{genre}</span>
                  ))}
                </div>
              </div>
            )}

            {/* All Tags */}
            {manga.tags?.length > 0 && (
              <div>
                <h3 style={{
                  fontFamily: "var(--font-heading)", fontWeight: 700,
                  fontSize: 18, letterSpacing: 1, color: "var(--color-text-muted)", marginBottom: 8,
                }}>Tags</h3>
                <div className="flex flex-wrap gap-1.5 justify-center md:justify-start">
                  {manga.tags.map((tag) => (
                    <span key={tag} style={{
                      fontSize: 10, color: "var(--color-text-muted)", background: "#33363c",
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
