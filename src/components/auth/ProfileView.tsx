"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { UserPlus, UserCheck, Calendar, Film } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { VideoCard } from "@/components/video/VideoCard";
import { formatNumber } from "@/lib/utils";

interface ProfileViewProps {
  user: {
    id: string; name: string | null; username: string; image: string | null;
    bio: string | null; createdAt: string; role: string;
    _count: { followers: number; following: number; videos: number };
  };
  videos: any[];
  isFollowing: boolean;
  isOwner: boolean;
  currentUserId?: string;
}

export function ProfileView({ user, videos, isFollowing: initFollowing, isOwner, currentUserId }: ProfileViewProps) {
  const router = useRouter();
  const [following, setFollowing] = useState(initFollowing);
  const [followerCount, setFollowerCount] = useState(user._count.followers);

  const handleFollow = async () => {
    if (!currentUserId) { router.push("/login"); return; }
    const prev = { following, followerCount };
    setFollowing(f => !f);
    setFollowerCount(c => following ? c - 1 : c + 1);
    try {
      const res = await fetch(`/api/users/${user.id}/follow`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setFollowing(data.following);
      setFollowerCount(data.count);
    } catch (err: any) {
      setFollowing(prev.following);
      setFollowerCount(prev.followerCount);
      toast.error(err.message ?? "Something went wrong");
    }
  };

  const joinedDate = new Date(user.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" });

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 24px" }}>
      {/* Profile header */}
      <div style={{
        background: "var(--bg-card)", border: "1px solid var(--border)",
        borderRadius: "var(--radius-lg)", padding: "28px 32px", marginBottom: 28,
        display: "flex", alignItems: "flex-start", gap: 24,
      }}>
        <Avatar src={user.image} name={user.name} size={80} />

        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginBottom: 8 }}>
            <div>
              <h1 style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em" }}>
                {user.name ?? user.username}
              </h1>
              <p style={{ fontSize: 14, color: "var(--text-muted)" }}>@{user.username}</p>
            </div>

            {!isOwner && currentUserId && (
              <button onClick={handleFollow} style={{
                display: "flex", alignItems: "center", gap: 6,
                padding: "8px 18px", fontSize: 14, fontWeight: 500, cursor: "pointer",
                borderRadius: "var(--radius-sm)", transition: "all 0.15s",
                background: following ? "var(--bg-secondary)" : "var(--accent)",
                color: following ? "var(--text-primary)" : "white",
                border: `1px solid ${following ? "var(--border)" : "var(--accent)"}`,
              }}>
                {following ? <><UserCheck size={14} /> Following</> : <><UserPlus size={14} /> Follow</>}
              </button>
            )}

            {isOwner && (
              <Button variant="secondary" size="sm" onClick={() => router.push("/settings")}>
                Edit profile
              </Button>
            )}
          </div>

          {user.bio && (
            <p style={{ fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: 14, maxWidth: 480 }}>
              {user.bio}
            </p>
          )}

          {/* Stats */}
          <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
            {[
              { label: "Videos", value: user._count.videos },
              { label: "Followers", value: followerCount },
              { label: "Following", value: user._count.following },
            ].map(s => (
              <div key={s.label}>
                <span style={{ fontWeight: 700, fontSize: 16 }}>{formatNumber(s.value)}</span>
                <span style={{ fontSize: 13, color: "var(--text-muted)", marginLeft: 5 }}>{s.label}</span>
              </div>
            ))}
            <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 13, color: "var(--text-muted)" }}>
              <Calendar size={13} /> Joined {joinedDate}
            </div>
          </div>
        </div>
      </div>

      {/* Videos grid */}
      <div style={{ marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
        <Film size={16} color="var(--text-secondary)" />
        <h2 style={{ fontSize: 16, fontWeight: 600 }}>Videos</h2>
        <span style={{
          fontSize: 12, fontWeight: 500, color: "var(--text-muted)",
          background: "var(--bg-secondary)", padding: "2px 8px",
          borderRadius: 99, border: "1px solid var(--border)",
        }}>
          {user._count.videos}
        </span>
      </div>

      {videos.length === 0 ? (
        <div style={{
          textAlign: "center", padding: "60px 24px",
          background: "var(--bg-card)", border: "1px solid var(--border)",
          borderRadius: "var(--radius-lg)",
        }}>
          <Film size={32} color="var(--text-muted)" style={{ margin: "0 auto 12px" }} />
          <p style={{ fontSize: 15, color: "var(--text-secondary)", marginBottom: 4 }}>No videos yet</p>
          {isOwner && (
            <p style={{ fontSize: 13, color: "var(--text-muted)" }}>
              <a href="/upload" style={{ color: "var(--accent)", fontWeight: 500 }}>Upload your first video</a> to get started
            </p>
          )}
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 18 }}>
          {videos.map(v => <VideoCard key={v.id} video={v} />)}
        </div>
      )}
    </div>
  );
}
