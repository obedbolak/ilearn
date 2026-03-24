"use client";

import { useState, useEffect, useRef } from "react";
import { Search, Loader2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface SearchResult {
  videos: any[];
  users: any[];
  total: number;
}

export function SearchBar() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<SearchResult>({
    videos: [],
    users: [],
    total: 0,
  });
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout>(1 as any);

  // Debounced search
  useEffect(() => {
    if (query.length < 2) {
      setResults({ videos: [], users: [], total: 0 });
      setIsOpen(false);
      return;
    }

    setIsLoading(true);
    clearTimeout(timeoutRef.current);

    timeoutRef.current = setTimeout(async () => {
      try {
        console.log("🔍 Searching for:", query);

        const res = await fetch(
          `/api/search?q=${encodeURIComponent(query)}&limit=6`,
        );
        const data = await res.json();

        console.log("✅ Got results:", data);

        setResults(data);
        setIsOpen(true);
      } catch (error) {
        console.error("❌ Search failed:", error);
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => clearTimeout(timeoutRef.current);
  }, [query]);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
      if (e.key === "Escape") {
        setIsOpen(false);
        inputRef.current?.blur();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleClear = () => {
    setQuery("");
    setResults({ videos: [], users: [], total: 0 });
    setIsOpen(false);
  };

  return (
    <div
      ref={containerRef}
      style={{ position: "relative", flex: 1, maxWidth: 600 }}
    >
      {/* Search Input */}
      <div style={{ position: "relative" }}>
        <Search
          size={16}
          style={{
            position: "absolute",
            left: 12,
            top: "50%",
            transform: "translateY(-50%)",
            color: "var(--text-muted)",
            pointerEvents: "none",
          }}
        />

        <input
          ref={inputRef}
          type="text"
          placeholder="Search videos, users... (⌘K)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => {
            if (query.length >= 2) setIsOpen(true);
          }}
          style={{
            width: "100%",
            height: 38,
            paddingLeft: 36,
            paddingRight: query ? 36 : 12,
            background: "var(--bg-secondary)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-sm)",
            fontSize: 14,
            color: "var(--text-primary)",
            transition: "all 0.15s",
          }}
        />

        {query && (
          <button
            onClick={handleClear}
            type="button"
            style={{
              position: "absolute",
              right: 8,
              top: "50%",
              transform: "translateY(-50%)",
              width: 24,
              height: 24,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "transparent",
              border: "none",
              borderRadius: 4,
              cursor: "pointer",
              color: "var(--text-muted)",
            }}
          >
            <X size={14} />
          </button>
        )}

        {isLoading && (
          <Loader2
            size={16}
            style={{
              position: "absolute",
              right: query ? 40 : 12,
              top: "50%",
              transform: "translateY(-50%)",
              color: "var(--accent)",
            }}
            className="animate-spin"
          />
        )}
      </div>

      {/* Dropdown Results */}
      {isOpen && query.length >= 2 && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 8px)",
            left: 0,
            right: 0,
            maxHeight: "70vh",
            overflowY: "auto",
            background: "white",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-lg)",
            boxShadow: "0 10px 40px rgba(0,0,0,0.15)",
            zIndex: 1000,
          }}
        >
          {results.total === 0 && !isLoading ? (
            // No results
            <div style={{ padding: 40, textAlign: "center" }}>
              <Search
                size={32}
                color="var(--text-muted)"
                style={{ margin: "0 auto 12px" }}
              />
              <p style={{ fontSize: 14, color: "var(--text-secondary)" }}>
                No results for "{query}"
              </p>
            </div>
          ) : (
            <>
              {/* Users Section */}
              {results.users && results.users.length > 0 && (
                <div style={{ borderBottom: "1px solid var(--border)" }}>
                  <div
                    style={{
                      padding: "12px 16px",
                      background: "var(--bg-secondary)",
                      fontSize: 12,
                      fontWeight: 600,
                      color: "var(--text-muted)",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                    }}
                  >
                    Users
                  </div>
                  {results.users.map((user) => (
                    <Link
                      key={user.id}
                      href={`/profile/${user.username}`}
                      onClick={() => setIsOpen(false)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                        padding: "10px 16px",
                        textDecoration: "none",
                        transition: "background 0.1s",
                      }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.background =
                          "var(--bg-secondary)")
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.background = "transparent")
                      }
                    >
                      <div
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: "50%",
                          overflow: "hidden",
                          background: "var(--bg-secondary)",
                        }}
                      >
                        {user.image && (
                          <img
                            src={user.image}
                            alt={user.name || user.username}
                            style={{
                              width: "100%",
                              height: "100%",
                              objectFit: "cover",
                            }}
                          />
                        )}
                      </div>
                      <div style={{ flex: 1 }}>
                        <p
                          style={{
                            fontWeight: 500,
                            fontSize: 14,
                            marginBottom: 2,
                            color: "var(--text-primary)",
                          }}
                        >
                          {user.name ?? user.username}
                        </p>
                        <p style={{ fontSize: 12, color: "var(--text-muted)" }}>
                          @{user.username}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}

              {/* Videos Section */}
              {results.videos && results.videos.length > 0 && (
                <div>
                  <div
                    style={{
                      padding: "12px 16px",
                      background: "var(--bg-secondary)",
                      fontSize: 12,
                      fontWeight: 600,
                      color: "var(--text-muted)",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                    }}
                  >
                    Videos
                  </div>
                  <div
                    style={{
                      padding: "8px 12px",
                      display: "flex",
                      flexDirection: "column",
                      gap: 8,
                    }}
                  >
                    {results.videos.map((video) => (
                      <Link
                        key={video.id}
                        href={`/video/${video.id}`}
                        onClick={() => setIsOpen(false)}
                        style={{
                          display: "flex",
                          gap: 12,
                          padding: 8,
                          borderRadius: "var(--radius)",
                          textDecoration: "none",
                          transition: "background 0.1s",
                        }}
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.background =
                            "var(--bg-secondary)")
                        }
                        onMouseLeave={(e) =>
                          (e.currentTarget.style.background = "transparent")
                        }
                      >
                        {/* Thumbnail */}
                        <div
                          style={{
                            width: 120,
                            aspectRatio: "16/9",
                            borderRadius: "var(--radius-sm)",
                            overflow: "hidden",
                            background: "var(--bg-secondary)",
                            flexShrink: 0,
                          }}
                        >
                          {video.thumbnailUrl && (
                            <img
                              src={video.thumbnailUrl}
                              alt={video.title}
                              style={{
                                width: "100%",
                                height: "100%",
                                objectFit: "cover",
                              }}
                            />
                          )}
                        </div>

                        {/* Info */}
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p
                            style={{
                              fontSize: 14,
                              fontWeight: 500,
                              color: "var(--text-primary)",
                              marginBottom: 4,
                              lineHeight: 1.4,
                              display: "-webkit-box",
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: "vertical",
                              overflow: "hidden",
                            }}
                          >
                            {video.title}
                          </p>
                          <p
                            style={{
                              fontSize: 12,
                              color: "var(--text-muted)",
                              marginBottom: 4,
                            }}
                          >
                            {video.user?.name ?? video.user?.username}
                          </p>
                          <p
                            style={{ fontSize: 12, color: "var(--text-muted)" }}
                          >
                            {video.views.toLocaleString()} views ·{" "}
                            {video._count?.likes ?? 0} likes
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* View All Button */}
              {results.total > 0 && (
                <div
                  style={{
                    borderTop: "1px solid var(--border)",
                    padding: 12,
                  }}
                >
                  <button
                    onClick={() => {
                      router.push(`/search?q=${encodeURIComponent(query)}`);
                      setIsOpen(false);
                    }}
                    style={{
                      width: "100%",
                      padding: "8px 14px",
                      background: "var(--bg-secondary)",
                      border: "1px solid var(--border)",
                      borderRadius: "var(--radius-sm)",
                      fontSize: 14,
                      fontWeight: 500,
                      color: "var(--accent)",
                      cursor: "pointer",
                      transition: "all 0.15s",
                    }}
                  >
                    View all results for "{query}"
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      <style jsx global>{`
        @keyframes spin {
          to {
            transform: translateY(-50%) rotate(360deg);
          }
        }
        .animate-spin {
          animation: spin 1s linear infinite;
        }
      `}</style>
    </div>
  );
}
