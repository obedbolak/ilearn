"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  Heart, MessageCircle, Eye, Share2, Trash2,
  Send, UserPlus, UserCheck, ChevronLeft,
} from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { formatNumber, formatRelativeTime } from "@/lib/utils";

interface Comment {
  id: string;
  content: string;
  createdAt: string;
  user: { id: string; name: string | null; username: string; image: string | null };
}

interface VideoPlayerProps {
  video: {
    id: string; title: string; description: string | null;
    cloudinaryUrl: string; thumbnailUrl: string | null;
    views: number; createdAt: string;
    user: {
      id: string; name: string | null; username: string; image: string | null; bio: string | null;
      _count: { followers: number; videos: number };
    };
    _count: { likes: number; comments: number };
  };
  isLiked: boolean;
  isFollowing: boolean;
  isOwner: boolean;
  currentUserId?: string;
}

export function VideoPlayer({ video, isLiked: initLiked, isFollowing: initFollowing, isOwner, currentUserId }: VideoPlayerProps) {
  const router = useRouter();
  const [liked, setLiked] = useState(initLiked);
  const [likeCount, setLikeCount] = useState(video._count.likes);
  const [following, setFollowing] = useState(initFollowing);
  const [followerCount, setFollowerCount] = useState(video.user._count.followers);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentsLoaded, setCommentsLoaded] = useState(false);
  const [commentInput, setCommentInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const commentRef = useRef<HTMLTextAreaElement>(null);

  const loadComments = async () => {
    if (commentsLoaded) return;
    try {
      const res = await fetch(`/api/videos/${video.id}/comments`);
      const data = await res.json();
      setComments(data);
      setCommentsLoaded(true);
    } catch {
      toast.error("Failed to load comments");
    }
  };

  const handleLike = async () => {
    if (!currentUserId) { router.push("/login"); return; }
    const prev = { liked, likeCount };
    setLiked(l => !l);
    setLikeCount(c => liked ? c - 1 : c + 1);
    try {
      const res = await fetch(`/api/videos/${video.id}/like`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error();
      setLiked(data.liked);
      setLikeCount(data.count);
    } catch {
      setLiked(prev.liked);
      setLikeCount(prev.likeCount);
      toast.error("Failed to update like");
    }
  };

  const handleFollow = async () => {
    if (!currentUserId) { router.push("/login"); return; }
    const prev = { following, followerCount };
    setFollowing(f => !f);
    setFollowerCount(c => following ? c - 1 : c + 1);
    try {
      const res = await fetch(`/api/users/${video.user.id}/follow`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error();
      setFollowing(data.following);
      setFollowerCount(data.count);
    } catch {
      setFollowing(prev.following);
      setFollowerCount(prev.followerCount);
      toast.error("Failed to update follow");
    }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUserId) { router.push("/login"); return; }
    if (!commentInput.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/videos/${video.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: commentInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setComments(c => [data, ...c]);
      setCommentInput("");
      if (!commentsLoaded) setCommentsLoaded(true);
      toast.success("Comment posted");
    } catch (err: any) {
      toast.error(err.message ?? "Failed to post comment");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Delete this video? This cannot be undone.")) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/videos/${video.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      toast.success("Video deleted");
      router.push("/feed");
    } catch {
      toast.error("Failed to delete video");
      setDeleting(false);
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success("Link copied!");
  };

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 24px" }}>
      {/* Back */}
      <Link href="/feed" style={{
        display: "inline-flex", alignItems: "center", gap: 4, fontSize: 13,
        color: "var(--text-muted)", marginBottom: 20, textDecoration: "none",
      }}>
        <ChevronLeft size={14} /> Back to feed
      </Link>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 28, alignItems: "start" }}>
        {/* Left: video + info */}
        <div>
          {/* Video player */}
          <div style={{
            borderRadius: "var(--radius-lg)", overflow: "hidden",
            background: "#000", aspectRatio: "16/9", marginBottom: 20,
          }}>
            <video
              src={video.cloudinaryUrl}
              poster={video.thumbnailUrl ?? undefined}
              controls
              style={{ width: "100%", height: "100%", display: "block" }}
            />
          </div>

          {/* Title & actions */}
          <div style={{ marginBottom: 16 }}>
            <h1 style={{ fontSize: 20, fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.3, marginBottom: 10 }}>
              {video.title}
            </h1>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16, color: "var(--text-muted)", fontSize: 13 }}>
                <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <Eye size={13} /> {formatNumber(video.views)} views
                </span>
                <span>{formatRelativeTime(video.createdAt)}</span>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <button onClick={handleLike} style={{
                  display: "flex", alignItems: "center", gap: 6, padding: "7px 14px",
                  borderRadius: "var(--radius-sm)", fontSize: 13, fontWeight: 500, cursor: "pointer",
                  background: liked ? "var(--red-light)" : "var(--bg-secondary)",
                  color: liked ? "var(--red)" : "var(--text-secondary)",
                  border: `1px solid ${liked ? "#fecaca" : "var(--border)"}`,
                  transition: "all 0.15s",
                }}>
                  <Heart size={14} fill={liked ? "currentColor" : "none"} />
                  {formatNumber(likeCount)}
                </button>

                <button onClick={handleShare} style={{
                  display: "flex", alignItems: "center", gap: 6, padding: "7px 14px",
                  borderRadius: "var(--radius-sm)", fontSize: 13, fontWeight: 500,
                  background: "var(--bg-secondary)", color: "var(--text-secondary)",
                  border: "1px solid var(--border)", cursor: "pointer",
                }}>
                  <Share2 size={14} /> Share
                </button>

                {isOwner && (
                  <Button variant="danger" size="sm" loading={deleting} onClick={handleDelete}>
                    <Trash2 size={14} /> Delete
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Description */}
          {video.description && (
            <div style={{
              padding: "14px 16px", background: "var(--bg-secondary)",
              borderRadius: "var(--radius)", fontSize: 14, color: "var(--text-secondary)",
              lineHeight: 1.6, marginBottom: 20,
            }}>
              {video.description}
            </div>
          )}

          {/* Comments */}
          <div style={{
            background: "var(--bg-card)", border: "1px solid var(--border)",
            borderRadius: "var(--radius-lg)", padding: 20,
          }}>
            <button
              onClick={loadComments}
              style={{
                display: "flex", alignItems: "center", gap: 8, marginBottom: commentsLoaded ? 16 : 0,
                background: "none", border: "none", cursor: "pointer",
                fontSize: 15, fontWeight: 600, color: "var(--text-primary)",
              }}
            >
              <MessageCircle size={16} />
              {video._count.comments} Comments
            </button>

            {commentsLoaded && (
              <>
                {/* Comment input */}
                {currentUserId && (
                  <form onSubmit={handleComment} style={{ display: "flex", gap: 10, marginBottom: 20 }}>
                    <textarea
                      ref={commentRef}
                      value={commentInput}
                      onChange={e => setCommentInput(e.target.value)}
                      placeholder="Add a comment…"
                      rows={2}
                      maxLength={500}
                      style={{
                        flex: 1, padding: "9px 12px", fontSize: 14,
                        border: "1px solid var(--border)", borderRadius: "var(--radius-sm)",
                        background: "var(--bg)", resize: "none", fontFamily: "var(--font-sans)",
                        outline: "none",
                      }}
                      onFocus={e => (e.target.style.borderColor = "var(--accent)")}
                      onBlur={e => (e.target.style.borderColor = "var(--border)")}
                    />
                    <Button type="submit" loading={submitting} disabled={!commentInput.trim()} size="sm">
                      <Send size={14} />
                    </Button>
                  </form>
                )}

                {/* Comment list */}
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  {comments.length === 0
                    ? <p style={{ fontSize: 13, color: "var(--text-muted)", textAlign: "center", padding: "16px 0" }}>No comments yet. Be the first!</p>
                    : comments.map(c => (
                      <div key={c.id} style={{ display: "flex", gap: 10 }}>
                        <Avatar src={c.user.image} name={c.user.name} size={30} />
                        <div style={{ flex: 1 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
                            <Link href={`/profile/${c.user.username}`} style={{ fontSize: 13, fontWeight: 600 }}>
                              {c.user.name ?? c.user.username}
                            </Link>
                            <span style={{ fontSize: 11, color: "var(--text-muted)" }}>{formatRelativeTime(c.createdAt)}</span>
                          </div>
                          <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.5 }}>{c.content}</p>
                        </div>
                      </div>
                    ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right: author card */}
        <div style={{
          background: "var(--bg-card)", border: "1px solid var(--border)",
          borderRadius: "var(--radius-lg)", padding: 24, position: "sticky", top: 80,
        }}>
          <Link href={`/profile/${video.user.username}`} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16, textDecoration: "none" }}>
            <Avatar src={video.user.image} name={video.user.name} size={48} />
            <div>
              <p style={{ fontWeight: 600, fontSize: 15 }}>{video.user.name}</p>
              <p style={{ fontSize: 13, color: "var(--text-muted)" }}>@{video.user.username}</p>
            </div>
          </Link>

          {video.user.bio && (
            <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.5, marginBottom: 16 }}>
              {video.user.bio}
            </p>
          )}

          <div style={{ display: "flex", gap: 20, marginBottom: 16 }}>
            <div style={{ textAlign: "center" }}>
              <p style={{ fontWeight: 700, fontSize: 16 }}>{formatNumber(followerCount)}</p>
              <p style={{ fontSize: 12, color: "var(--text-muted)" }}>Followers</p>
            </div>
            <div style={{ textAlign: "center" }}>
              <p style={{ fontWeight: 700, fontSize: 16 }}>{formatNumber(video.user._count.videos)}</p>
              <p style={{ fontSize: 12, color: "var(--text-muted)" }}>Videos</p>
            </div>
          </div>

          {currentUserId && currentUserId !== video.user.id && (
            <button onClick={handleFollow} style={{
              width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
              padding: "9px 16px", fontSize: 14, fontWeight: 500, cursor: "pointer",
              borderRadius: "var(--radius-sm)", transition: "all 0.15s",
              background: following ? "var(--bg-secondary)" : "var(--accent)",
              color: following ? "var(--text-primary)" : "white",
              border: `1px solid ${following ? "var(--border)" : "var(--accent)"}`,
            }}>
              {following ? <><UserCheck size={14} /> Following</> : <><UserPlus size={14} /> Follow</>}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
