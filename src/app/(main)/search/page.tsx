import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { VideoCard } from "@/components/video/VideoCard";
import { UserCard } from "@/components/search/UserCard";
import Link from "next/link";
import { Users, Video as VideoIcon, Search as SearchIcon } from "lucide-react";

async function SearchResults({
  query,
  type,
  page,
}: {
  query: string;
  type: string;
  page: number;
}) {
  const limit = 12;
  const skip = (page - 1) * limit;

  if (!query || query.length < 2) {
    return (
      <div style={{ textAlign: "center", padding: "80px 24px" }}>
        <SearchIcon
          size={48}
          color="var(--text-muted)"
          style={{ margin: "0 auto 16px" }}
        />
        <p
          style={{
            fontSize: 15,
            color: "var(--text-secondary)",
            marginBottom: 4,
          }}
        >
          Enter a search query
        </p>
        <p style={{ fontSize: 13, color: "var(--text-muted)" }}>
          Search for videos, users, and more
        </p>
      </div>
    );
  }

  const searchCondition = {
    contains: query,
    mode: "insensitive" as const,
  };

  // Fetch videos
  const [videos, videosTotal] =
    type === "all" || type === "videos"
      ? await Promise.all([
          prisma.video.findMany({
            where: {
              status: "READY",
              OR: [
                { title: searchCondition },
                { description: searchCondition },
                {
                  user: {
                    OR: [
                      { name: searchCondition },
                      { username: searchCondition },
                    ],
                  },
                },
              ],
            },
            include: {
              user: {
                select: { id: true, name: true, username: true, image: true },
              },
              _count: { select: { likes: true, comments: true } },
            },
            orderBy: { createdAt: "desc" },
            skip: type === "videos" ? skip : 0,
            take: type === "videos" ? limit : 6,
          }),
          prisma.video.count({
            where: {
              status: "READY",
              OR: [
                { title: searchCondition },
                { description: searchCondition },
                {
                  user: {
                    OR: [
                      { name: searchCondition },
                      { username: searchCondition },
                    ],
                  },
                },
              ],
            },
          }),
        ])
      : [[], 0];

  // Fetch users
  const [users, usersTotal] =
    type === "all" || type === "users"
      ? await Promise.all([
          prisma.user.findMany({
            where: {
              OR: [
                { name: searchCondition },
                { username: searchCondition },
                { bio: searchCondition },
              ],
            },
            select: {
              id: true,
              name: true,
              username: true,
              image: true,
              bio: true,
              _count: { select: { videos: true, followers: true } },
            },
            orderBy: { createdAt: "desc" },
            skip: type === "users" ? skip : 0,
            take: type === "users" ? limit : 4,
          }),
          prisma.user.count({
            where: {
              OR: [
                { name: searchCondition },
                { username: searchCondition },
                { bio: searchCondition },
              ],
            },
          }),
        ])
      : [[], 0];

  const hasResults = videos.length > 0 || users.length > 0;

  if (!hasResults) {
    return (
      <div style={{ textAlign: "center", padding: "80px 24px" }}>
        <SearchIcon
          size={48}
          color="var(--text-muted)"
          style={{ margin: "0 auto 16px" }}
        />
        <p
          style={{
            fontSize: 15,
            color: "var(--text-secondary)",
            marginBottom: 4,
          }}
        >
          No results found for "{query}"
        </p>
        <p style={{ fontSize: 13, color: "var(--text-muted)" }}>
          Try different keywords or check your spelling
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 40 }}>
      {/* Users Section */}
      {users.length > 0 && (
        <section>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 20,
            }}
          >
            <h2
              style={{
                fontSize: 18,
                fontWeight: 600,
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <Users size={20} /> Users {type === "all" && `(${usersTotal})`}
            </h2>
            {type === "all" && usersTotal > users.length && (
              <Link
                href={`/search?q=${encodeURIComponent(query)}&type=users`}
                style={{
                  fontSize: 14,
                  color: "var(--accent)",
                  fontWeight: 500,
                  textDecoration: "none",
                }}
              >
                See all →
              </Link>
            )}
          </div>

          <div style={{ display: "grid", gap: 12 }}>
            {users.map((user) => (
              <UserCard key={user.id} user={user} />
            ))}
          </div>

          {type === "users" && Math.ceil(usersTotal / limit) > 1 && (
            <Pagination
              current={page}
              total={Math.ceil(usersTotal / limit)}
              query={query}
              type="users"
            />
          )}
        </section>
      )}

      {/* Videos Section */}
      {videos.length > 0 && (
        <section>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 20,
            }}
          >
            <h2
              style={{
                fontSize: 18,
                fontWeight: 600,
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <VideoIcon size={20} /> Videos{" "}
              {type === "all" && `(${videosTotal})`}
            </h2>
            {type === "all" && videosTotal > videos.length && (
              <Link
                href={`/search?q=${encodeURIComponent(query)}&type=videos`}
                style={{
                  fontSize: 14,
                  color: "var(--accent)",
                  fontWeight: 500,
                  textDecoration: "none",
                }}
              >
                See all →
              </Link>
            )}
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
              gap: 20,
            }}
          >
            {videos.map((v) => (
              <VideoCard key={v.id} video={v as any} />
            ))}
          </div>

          {type === "videos" && Math.ceil(videosTotal / limit) > 1 && (
            <Pagination
              current={page}
              total={Math.ceil(videosTotal / limit)}
              query={query}
              type="videos"
            />
          )}
        </section>
      )}
    </div>
  );
}

function Pagination({
  current,
  total,
  query,
  type,
}: {
  current: number;
  total: number;
  query: string;
  type: string;
}) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        gap: 8,
        marginTop: 40,
      }}
    >
      {Array.from({ length: Math.min(total, 10) }, (_, i) => i + 1).map((p) => (
        <a
          key={p}
          href={`/search?q=${encodeURIComponent(query)}&type=${type}&page=${p}`}
          style={{
            width: 36,
            height: 36,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "var(--radius-sm)",
            fontSize: 14,
            fontWeight: 500,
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

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; type?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const query = sp.q ?? "";
  const type = sp.type ?? "all";
  const page = Math.max(1, parseInt(sp.page ?? "1"));

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "40px 24px" }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1
          style={{
            fontSize: 26,
            fontWeight: 700,
            letterSpacing: "-0.03em",
            marginBottom: 8,
          }}
        >
          Search Results
        </h1>
        {query && (
          <p style={{ fontSize: 14, color: "var(--text-secondary)" }}>
            Results for <strong>"{query}"</strong>
          </p>
        )}

        {/* Filter Tabs */}
        {query && (
          <div style={{ display: "flex", gap: 8, marginTop: 20 }}>
            {["all", "videos", "users"].map((t) => (
              <a
                key={t}
                href={`/search?q=${encodeURIComponent(query)}&type=${t}`}
                style={{
                  padding: "6px 14px",
                  borderRadius: "var(--radius-sm)",
                  fontSize: 14,
                  fontWeight: 500,
                  textTransform: "capitalize",
                  background: type === t ? "var(--accent)" : "var(--bg-card)",
                  color: type === t ? "white" : "var(--text-secondary)",
                  border: `1px solid ${type === t ? "var(--accent)" : "var(--border)"}`,
                  textDecoration: "none",
                  transition: "all 0.15s",
                }}
              >
                {t}
              </a>
            ))}
          </div>
        )}
      </div>

      <Suspense
        fallback={
          <div
            style={{
              textAlign: "center",
              padding: 40,
              color: "var(--text-muted)",
            }}
          >
            Searching...
          </div>
        }
      >
        <SearchResults query={query} type={type} page={page} />
      </Suspense>
    </div>
  );
}
