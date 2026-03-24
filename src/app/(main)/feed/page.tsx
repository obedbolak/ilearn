import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { VideoCard } from "@/components/video/VideoCard";
import { Metadata } from "next";

export const metadata: Metadata = { title: "Feed" };

async function VideoGrid({ page }: { page: number }) {
  const limit = 12;
  const skip = (page - 1) * limit;

  const [videos, total] = await Promise.all([
    prisma.video.findMany({
      where: { status: "READY" },
      include: {
        user: { select: { id: true, name: true, username: true, image: true } },
        _count: { select: { likes: true, comments: true } },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.video.count({ where: { status: "READY" } }),
  ]);

  const pages = Math.ceil(total / limit);

  if (videos.length === 0) {
    return (
      <div style={{ textAlign: "center", padding: "80px 24px" }}>
        <p style={{ fontSize: 15, color: "var(--text-secondary)", marginBottom: 8 }}>No videos yet</p>
        <p style={{ fontSize: 13, color: "var(--text-muted)" }}>Be the first to upload something!</p>
      </div>
    );
  }

  return (
    <>
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
        gap: 20,
      }}>
        {videos.map(v => <VideoCard key={v.id} video={v as any} />)}
      </div>

      {pages > 1 && (
        <Pagination current={page} total={pages} />
      )}
    </>
  );
}

function Pagination({ current, total }: { current: number; total: number }) {
  return (
    <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 40 }}>
      {Array.from({ length: Math.min(total, 10) }, (_, i) => i + 1).map(p => (
        <a
          key={p}
          href={`/feed?page=${p}`}
          style={{
            width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center",
            borderRadius: "var(--radius-sm)", fontSize: 14, fontWeight: 500,
            background: p === current ? "var(--accent)" : "var(--bg-card)",
            color: p === current ? "white" : "var(--text-secondary)",
            border: `1px solid ${p === current ? "var(--accent)" : "var(--border)"}`,
            textDecoration: "none",
          }}
        >
          {p}
        </a>
      ))}
    </div>
  );
}

export default async function FeedPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page ?? "1"));

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "40px 24px" }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 26, fontWeight: 700, letterSpacing: "-0.03em", marginBottom: 4 }}>
          Discover
        </h1>
        <p style={{ fontSize: 14, color: "var(--text-secondary)" }}>
          Latest videos from the Ilearn community
        </p>
      </div>

      <Suspense fallback={
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 20 }}>
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} style={{
              background: "var(--bg-card)", border: "1px solid var(--border)",
              borderRadius: "var(--radius-lg)", overflow: "hidden",
            }}>
              <div style={{ aspectRatio: "16/9", background: "var(--bg-secondary)" }} />
              <div style={{ padding: "12px 14px" }}>
                <div style={{ height: 14, background: "var(--bg-secondary)", borderRadius: 4, marginBottom: 8 }} />
                <div style={{ height: 12, width: "60%", background: "var(--bg-secondary)", borderRadius: 4 }} />
              </div>
            </div>
          ))}
        </div>
      }>
        <VideoGrid page={page} />
      </Suspense>
    </div>
  );
}
