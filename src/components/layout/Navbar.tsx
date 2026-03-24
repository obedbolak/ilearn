"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Upload, LogOut, User, ShieldCheck, BookOpen } from "lucide-react";
import { SearchBar } from "./SearchBar";

export function Navbar() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [{ href: "/feed", label: "Feed" }];

  return (
    <header
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        background: "rgba(249,249,248,0.9)",
        backdropFilter: "blur(12px)",
        borderBottom: "1px solid var(--border)",
      }}
    >
      <div
        style={{
          maxWidth: 1200,
          margin: "0 auto",
          padding: "0 24px",
          height: 60,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 20,
        }}
      >
        {/* Logo */}
        <Link
          href="/feed"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            flexShrink: 0,
          }}
        >
          <div
            style={{
              width: 32,
              height: 32,
              background: "var(--accent)",
              borderRadius: 8,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <BookOpen size={16} color="white" strokeWidth={2} />
          </div>
          <span
            style={{
              fontWeight: 600,
              fontSize: 17,
              letterSpacing: "-0.02em",
              color: "var(--text-primary)",
            }}
          >
            Ilearn
          </span>
        </Link>

        {/* Search Bar */}
        <SearchBar />

        {/* Desktop nav */}
        <nav
          style={{
            display: "flex",
            alignItems: "center",
            gap: 4,
            flexShrink: 0,
          }}
        >
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              style={{
                padding: "6px 12px",
                borderRadius: "var(--radius-sm)",
                fontSize: 14,
                fontWeight: 500,
                color:
                  pathname === l.href
                    ? "var(--text-primary)"
                    : "var(--text-secondary)",
                background:
                  pathname === l.href ? "var(--bg-secondary)" : "transparent",
                transition: "all 0.15s",
              }}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        {/* Right actions */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            flexShrink: 0,
          }}
        >
          {session ? (
            <>
              <Link
                href="/upload"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "7px 14px",
                  background: "var(--accent)",
                  color: "white",
                  borderRadius: "var(--radius-sm)",
                  fontSize: 14,
                  fontWeight: 500,
                  transition: "background 0.15s",
                }}
              >
                <Upload size={14} />
                Upload
              </Link>

              {/* Avatar dropdown */}
              <div style={{ position: "relative" }}>
                <button
                  onClick={() => setMenuOpen((v) => !v)}
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: "50%",
                    background: session.user.image
                      ? "transparent"
                      : "var(--bg-secondary)",
                    border: "2px solid var(--border)",
                    cursor: "pointer",
                    overflow: "hidden",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {session.user.image ? (
                    <img
                      src={session.user.image}
                      alt=""
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                  ) : (
                    <User size={16} color="var(--text-secondary)" />
                  )}
                </button>

                {menuOpen && (
                  <div
                    style={{
                      position: "absolute",
                      top: "calc(100% + 8px)",
                      right: 0,
                      background: "var(--bg-card)",
                      border: "1px solid var(--border)",
                      borderRadius: "var(--radius)",
                      boxShadow: "var(--shadow-lg)",
                      minWidth: 180,
                      overflow: "hidden",
                      animation: "fadeIn 0.15s ease",
                    }}
                    onClick={() => setMenuOpen(false)}
                  >
                    <div
                      style={{
                        padding: "12px 14px",
                        borderBottom: "1px solid var(--border)",
                      }}
                    >
                      <p style={{ fontWeight: 500, fontSize: 14 }}>
                        {session.user.name}
                      </p>
                      <p style={{ fontSize: 12, color: "var(--text-muted)" }}>
                        @{session.user.username}
                      </p>
                    </div>
                    <MenuItem
                      href={`/profile/${session.user.username}`}
                      icon={<User size={14} />}
                      label="Profile"
                    />
                    {session.user.role === "ADMIN" && (
                      <MenuItem
                        href="/admin"
                        icon={<ShieldCheck size={14} />}
                        label="Admin"
                      />
                    )}
                    <button
                      onClick={() => signOut({ callbackUrl: "/login" })}
                      style={{
                        width: "100%",
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        padding: "9px 14px",
                        fontSize: 14,
                        color: "var(--red)",
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        textAlign: "left",
                      }}
                    >
                      <LogOut size={14} /> Sign out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link
                href="/login"
                style={{
                  padding: "7px 14px",
                  fontSize: 14,
                  fontWeight: 500,
                  color: "var(--text-secondary)",
                }}
              >
                Sign in
              </Link>
              <Link
                href="/register"
                style={{
                  padding: "7px 14px",
                  background: "var(--accent)",
                  color: "white",
                  borderRadius: "var(--radius-sm)",
                  fontSize: 14,
                  fontWeight: 500,
                }}
              >
                Get started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

function MenuItem({
  href,
  icon,
  label,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <Link
      href={href}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: "9px 14px",
        fontSize: 14,
        color: "var(--text-primary)",
        transition: "background 0.1s",
      }}
      onMouseEnter={(e) =>
        (e.currentTarget.style.background = "var(--bg-secondary)")
      }
      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
    >
      {icon} {label}
    </Link>
  );
}
