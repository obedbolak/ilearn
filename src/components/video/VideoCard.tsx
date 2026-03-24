"use client";

import Link from "next/link";
import { Eye, Heart, MessageCircle, Clock } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { formatNumber, formatDuration, formatRelativeTime } from "@/lib/utils";

interface VideoCardProps {
  video: {
    id: string;
    title: string;
    thumbnailUrl?: string | null;
    cloudinaryUrl: string;
    duration?: number | null;
    views: number;
    createdAt: string;
    user: { id: string; name: string | null; username: string; image: string | null };
    _count: { likes: number; comments: number };
  };
}

export function VideoCard({ video }: VideoCardProps) {
  return (
    <Link href={`/video/${video.id}`} style={{ display: "block", textDecoration: "none" }}>
      <article style={{
        background: "var(--bg-card)", border: "1px solid var(--border)",
        borderRadius: "var(--radius-lg)", overflow: "hidden",
        transition: "box-shadow 0.2s, transform 0.2s",
      }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLElement).style.boxShadow = "var(--shadow-lg)";
          (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)";
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLElement).style.boxShadow = "none";
          (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
        }}
      >
        {/* Thumbnail */}
        <div style={{ position: "relative", aspectRatio: "16/9", background: "var(--bg-secondary)", overflow: "hidden" }}>
          {video.thumbnailUrl ? (
            <img
              src={video.thumbnailUrl}
              alt={video.title}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : (
            <video
              src={video.cloudinaryUrl}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
              preload="metadata"
              muted
            />
          )}

          {/* Duration badge */}
          {video.duration && (
            <span style={{
              position: "absolute", bottom: 8, right: 8,
              background: "rgba(0,0,0,0.75)", color: "white",
              fontSize: 12, fontWeight: 500, fontFamily: "var(--font-mono)",
              padding: "2px 6px", borderRadius: 4,
            }}>
              {formatDuration(video.duration)}
            </span>
          )}
        </div>

        {/* Info */}
        <div style={{ padding: "12px 14px" }}>
          <h3 style={{
            fontSize: 14, fontWeight: 600, color: "var(--text-primary)",
            marginBottom: 8, lineHeight: 1.4,
          }} className="line-clamp-2">
            {video.title}
          </h3>

          {/* Author */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
            <Avatar src={video.user.image} name={video.user.name} size={24} />
            <span style={{ fontSize: 13, color: "var(--text-secondary)", fontWeight: 500 }}>
              {video.user.name ?? video.user.username}
            </span>
          </div>

          {/* Stats */}
          <div style={{ display: "flex", alignItems: "center", gap: 12, color: "var(--text-muted)", fontSize: 12 }}>
            <span style={{ display: "flex", alignItems: "center", gap: 3 }}>
              <Eye size={12} /> {formatNumber(video.views)}
            </span>
            <span style={{ display: "flex", alignItems: "center", gap: 3 }}>
              <Heart size={12} /> {formatNumber(video._count.likes)}
            </span>
            <span style={{ display: "flex", alignItems: "center", gap: 3 }}>
              <MessageCircle size={12} /> {formatNumber(video._count.comments)}
            </span>
            <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 3 }}>
              <Clock size={12} /> {formatRelativeTime(video.createdAt)}
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}
