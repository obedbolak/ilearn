"use client";

import { useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  Users, Film, Heart, MessageCircle, Trash2,
  ShieldCheck, ShieldOff, Eye, TrendingUp,
} from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { formatNumber, formatRelativeTime } from "@/lib/utils";

interface Stats { totalUsers: number; totalVideos: number; totalLikes: number; totalComments: number; }

interface AdminUser {
  id: string; name: string | null; username: string; image: string | null;
  role: string; createdAt: string; _count: { videos: number };
}

interface AdminVideo {
  id: string; title: string; views: number; createdAt: string; status: string;
  user: { name: string | null; username: string };
  _count: { likes: number; comments: number };
}

interface AdminDashboardProps {
  stats: Stats;
  recentUsers: AdminUser[];
  recentVideos: AdminVideo[];
}

type Tab = "overview" | "users" | "videos";

export function AdminDashboard({ stats, recentUsers, recentVideos }: AdminDashboardProps) {
  const [tab, setTab] = useState<Tab>("overview");
  const [users, setUsers] = useState(recentUsers);
  const [videos, setVideos] = useState(recentVideos);

  const deleteUser = async (userId: string) => {
    if (!confirm("Delete this user and all their content?")) return;
    try {
      const res = await fetch(`/api/admin/users?userId=${userId}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setUsers(u => u.filter(x => x.id !== userId));
      toast.success("User deleted");
    } catch { toast.error("Failed to delete user"); }
  };

  const toggleRole = async (userId: string, currentRole: string) => {
    const newRole = currentRole === "ADMIN" ? "USER" : "ADMIN";
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, role: newRole }),
      });
      if (!res.ok) throw new Error();
      setUsers(u => u.map(x => x.id === userId ? { ...x, role: newRole } : x));
      toast.success(`Role updated to ${newRole}`);
    } catch { toast.error("Failed to update role"); }
  };

  const deleteVideo = async (videoId: string) => {
    if (!confirm("Delete this video permanently?")) return;
    try {
      const res = await fetch(`/api/admin/videos?videoId=${videoId}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setVideos(v => v.filter(x => x.id !== videoId));
      toast.success("Video deleted");
    } catch { toast.error("Failed to delete video"); }
  };

  const statCards = [
    { label: "Total Users", value: stats.totalUsers, icon: <Users size={18} />, color: "#2563eb" },
    { label: "Total Videos", value: stats.totalVideos, icon: <Film size={18} />, color: "#16a34a" },
    { label: "Total Likes", value: stats.totalLikes, icon: <Heart size={18} />, color: "#dc2626" },
    { label: "Total Comments", value: stats.totalComments, icon: <MessageCircle size={18} />, color: "#d97706" },
  ];

  const tabs: { id: Tab; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "users", label: "Users" },
    { id: "videos", label: "Videos" },
  ];

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 24px" }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
          <ShieldCheck size={20} color="var(--text-secondary)" />
          <h1 style={{ fontSize: 24, fontWeight: 700, letterSpacing: "-0.03em" }}>Admin Dashboard</h1>
        </div>
        <p style={{ fontSize: 14, color: "var(--text-secondary)" }}>Manage users, videos, and platform content</p>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, marginBottom: 28, borderBottom: "1px solid var(--border)", paddingBottom: 0 }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            padding: "9px 16px", fontSize: 14, fontWeight: 500, cursor: "pointer",
            background: "none", border: "none",
            color: tab === t.id ? "var(--text-primary)" : "var(--text-muted)",
            borderBottom: `2px solid ${tab === t.id ? "var(--accent)" : "transparent"}`,
            marginBottom: -1, transition: "all 0.15s",
          }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Overview */}
      {tab === "overview" && (
        <div className="fade-in">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16, marginBottom: 32 }}>
            {statCards.map(s => (
              <div key={s.label} style={{
                background: "var(--bg-card)", border: "1px solid var(--border)",
                borderRadius: "var(--radius-lg)", padding: "20px 20px",
              }}>
                <div style={{
                  width: 38, height: 38, borderRadius: "var(--radius-sm)",
                  background: s.color + "18", color: s.color,
                  display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12,
                }}>
                  {s.icon}
                </div>
                <p style={{ fontSize: 26, fontWeight: 700, letterSpacing: "-0.03em", marginBottom: 2 }}>
                  {formatNumber(s.value)}
                </p>
                <p style={{ fontSize: 13, color: "var(--text-muted)" }}>{s.label}</p>
              </div>
            ))}
          </div>

          {/* Recent activity */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
            {/* Recent users */}
            <div style={{
              background: "var(--bg-card)", border: "1px solid var(--border)",
              borderRadius: "var(--radius-lg)", padding: 20,
            }}>
              <h2 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
                <Users size={15} /> Recent Users
              </h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {users.slice(0, 5).map(u => (
                  <div key={u.id} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <Avatar src={u.image} name={u.name} size={32} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontWeight: 500, fontSize: 13 }} className="line-clamp-1">{u.name ?? u.username}</p>
                      <p style={{ fontSize: 11, color: "var(--text-muted)" }}>@{u.username} · {formatRelativeTime(u.createdAt)}</p>
                    </div>
                    {u.role === "ADMIN" && (
                      <span style={{
                        fontSize: 10, fontWeight: 600, padding: "2px 7px",
                        background: "#eff6ff", color: "#2563eb",
                        borderRadius: 99, border: "1px solid #bfdbfe",
                      }}>ADMIN</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Recent videos */}
            <div style={{
              background: "var(--bg-card)", border: "1px solid var(--border)",
              borderRadius: "var(--radius-lg)", padding: 20,
            }}>
              <h2 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
                <Film size={15} /> Recent Videos
              </h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {videos.slice(0, 5).map(v => (
                  <div key={v.id} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{
                      width: 40, height: 28, borderRadius: 4,
                      background: "var(--bg-secondary)", display: "flex", alignItems: "center", justifyContent: "center",
                      flexShrink: 0,
                    }}>
                      <Film size={14} color="var(--text-muted)" />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontWeight: 500, fontSize: 13 }} className="line-clamp-1">{v.title}</p>
                      <p style={{ fontSize: 11, color: "var(--text-muted)" }}>
                        {v.user.username} · {formatNumber(v.views)} views · {formatRelativeTime(v.createdAt)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Users table */}
      {tab === "users" && (
        <div className="fade-in">
          <div style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", overflow: "hidden" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border)", background: "var(--bg-secondary)" }}>
                  {["User", "Username", "Role", "Videos", "Joined", "Actions"].map(h => (
                    <th key={h} style={{ padding: "11px 16px", textAlign: "left", fontSize: 12, fontWeight: 600, color: "var(--text-muted)", whiteSpace: "nowrap" }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map((u, i) => (
                  <tr key={u.id} style={{ borderBottom: i < users.length - 1 ? "1px solid var(--border)" : "none" }}>
                    <td style={{ padding: "12px 16px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                        <Avatar src={u.image} name={u.name} size={30} />
                        <span style={{ fontSize: 13, fontWeight: 500 }}>{u.name ?? "—"}</span>
                      </div>
                    </td>
                    <td style={{ padding: "12px 16px", fontSize: 13, color: "var(--text-muted)" }}>@{u.username}</td>
                    <td style={{ padding: "12px 16px" }}>
                      <span style={{
                        fontSize: 11, fontWeight: 600, padding: "3px 8px", borderRadius: 99,
                        background: u.role === "ADMIN" ? "#eff6ff" : "var(--bg-secondary)",
                        color: u.role === "ADMIN" ? "#2563eb" : "var(--text-muted)",
                        border: `1px solid ${u.role === "ADMIN" ? "#bfdbfe" : "var(--border)"}`,
                      }}>
                        {u.role}
                      </span>
                    </td>
                    <td style={{ padding: "12px 16px", fontSize: 13, color: "var(--text-secondary)" }}>{u._count.videos}</td>
                    <td style={{ padding: "12px 16px", fontSize: 13, color: "var(--text-muted)", whiteSpace: "nowrap" }}>
                      {formatRelativeTime(u.createdAt)}
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button onClick={() => toggleRole(u.id, u.role)} title={u.role === "ADMIN" ? "Remove admin" : "Make admin"}
                          style={{
                            padding: "5px 8px", borderRadius: "var(--radius-sm)", fontSize: 12, cursor: "pointer",
                            background: "var(--blue-light)", color: "var(--blue)", border: "1px solid #bfdbfe",
                            display: "flex", alignItems: "center", gap: 4, fontWeight: 500,
                          }}>
                          {u.role === "ADMIN" ? <><ShieldOff size={12} /> Demote</> : <><ShieldCheck size={12} /> Promote</>}
                        </button>
                        <button onClick={() => deleteUser(u.id)} style={{
                          padding: "5px 8px", borderRadius: "var(--radius-sm)", fontSize: 12, cursor: "pointer",
                          background: "var(--red-light)", color: "var(--red)", border: "1px solid #fecaca",
                          display: "flex", alignItems: "center", gap: 4, fontWeight: 500,
                        }}>
                          <Trash2 size={12} /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Videos table */}
      {tab === "videos" && (
        <div className="fade-in">
          <div style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", overflow: "hidden" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border)", background: "var(--bg-secondary)" }}>
                  {["Title", "Author", "Views", "Likes", "Comments", "Uploaded", "Actions"].map(h => (
                    <th key={h} style={{ padding: "11px 16px", textAlign: "left", fontSize: 12, fontWeight: 600, color: "var(--text-muted)", whiteSpace: "nowrap" }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {videos.map((v, i) => (
                  <tr key={v.id} style={{ borderBottom: i < videos.length - 1 ? "1px solid var(--border)" : "none" }}>
                    <td style={{ padding: "12px 16px", maxWidth: 220 }}>
                      <Link href={`/video/${v.id}`} style={{ fontSize: 13, fontWeight: 500, color: "var(--text-primary)", textDecoration: "none" }} className="line-clamp-1">
                        {v.title}
                      </Link>
                    </td>
                    <td style={{ padding: "12px 16px", fontSize: 13, color: "var(--text-muted)", whiteSpace: "nowrap" }}>
                      @{v.user.username}
                    </td>
                    <td style={{ padding: "12px 16px", fontSize: 13, color: "var(--text-secondary)" }}>
                      <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                        <Eye size={12} /> {formatNumber(v.views)}
                      </span>
                    </td>
                    <td style={{ padding: "12px 16px", fontSize: 13, color: "var(--text-secondary)" }}>
                      <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                        <Heart size={12} /> {formatNumber(v._count.likes)}
                      </span>
                    </td>
                    <td style={{ padding: "12px 16px", fontSize: 13, color: "var(--text-secondary)" }}>
                      {formatNumber(v._count.comments)}
                    </td>
                    <td style={{ padding: "12px 16px", fontSize: 13, color: "var(--text-muted)", whiteSpace: "nowrap" }}>
                      {formatRelativeTime(v.createdAt)}
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <button onClick={() => deleteVideo(v.id)} style={{
                        padding: "5px 8px", borderRadius: "var(--radius-sm)", fontSize: 12, cursor: "pointer",
                        background: "var(--red-light)", color: "var(--red)", border: "1px solid #fecaca",
                        display: "flex", alignItems: "center", gap: 4, fontWeight: 500,
                      }}>
                        <Trash2 size={12} /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
