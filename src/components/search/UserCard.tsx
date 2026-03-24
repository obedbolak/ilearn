"use client";

import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";
import { formatNumber } from "@/lib/utils";

interface UserCardProps {
  user: {
    id: string;
    name: string | null;
    username: string;
    image: string | null;
    bio: string | null;
    _count: { videos: number; followers: number };
  };
}

export function UserCard({ user }: UserCardProps) {
  return (
    <Link
      href={`/profile/${user.username}`}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: 14,
        background: "var(--bg-card)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-lg)",
        textDecoration: "none",
        transition: "all 0.15s",
      }}
      onMouseEnter={(e) =>
        (e.currentTarget.style.background = "var(--bg-secondary)")
      }
      onMouseLeave={(e) =>
        (e.currentTarget.style.background = "var(--bg-card)")
      }
    >
      <Avatar src={user.image} name={user.name} size={48} />
      <div style={{ flex: 1 }}>
        <p
          style={{
            fontWeight: 600,
            fontSize: 14,
            marginBottom: 2,
            color: "var(--text-primary)",
          }}
        >
          {user.name ?? user.username}
        </p>
        <p style={{ fontSize: 13, color: "var(--text-muted)" }}>
          @{user.username}
        </p>
        {user.bio && (
          <p
            style={{
              fontSize: 13,
              color: "var(--text-secondary)",
              marginTop: 4,
            }}
            className="line-clamp-1"
          >
            {user.bio}
          </p>
        )}
      </div>
      <div
        style={{ textAlign: "right", fontSize: 12, color: "var(--text-muted)" }}
      >
        <p>{formatNumber(user._count.videos)} videos</p>
        <p>{formatNumber(user._count.followers)} followers</p>
      </div>
    </Link>
  );
}
