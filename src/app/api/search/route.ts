import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("q")?.trim();
    const limit = parseInt(searchParams.get("limit") ?? "8");

    if (!query || query.length < 2) {
      return NextResponse.json({
        videos: [],
        users: [],
        total: 0,
      });
    }

    const searchCondition = {
      contains: query,
      mode: "insensitive" as const,
    };

    // Search videos and users in parallel
    const [videos, users] = await Promise.all([
      // Search videos
      prisma.video.findMany({
        where: {
          status: "READY",
          OR: [
            { title: searchCondition },
            { description: searchCondition },
            {
              user: {
                OR: [{ name: searchCondition }, { username: searchCondition }],
              },
            },
          ],
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              username: true,
              image: true,
            },
          },
          _count: {
            select: {
              likes: true,
              comments: true,
            },
          },
        },
        orderBy: { createdAt: "desc" }, // Fixed: single orderBy instead of array
        take: limit,
      }),

      // Search users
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
          _count: {
            select: {
              videos: true,
              followers: true,
            },
          },
        },
        orderBy: { createdAt: "desc" }, // Fixed: single orderBy
        take: 4,
      }),
    ]);

    return NextResponse.json({
      videos,
      users,
      total: videos.length + users.length,
    });
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json({ error: "Search failed" }, { status: 500 });
  }
}
