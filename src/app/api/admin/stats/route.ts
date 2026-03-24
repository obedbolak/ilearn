import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const [totalUsers, totalVideos, totalLikes, totalComments, recentUsers, recentVideos] =
      await Promise.all([
        prisma.user.count(),
        prisma.video.count(),
        prisma.like.count(),
        prisma.comment.count(),
        prisma.user.findMany({
          take: 5,
          orderBy: { createdAt: "desc" },
          select: { id: true, name: true, username: true, image: true, createdAt: true },
        }),
        prisma.video.findMany({
          take: 5,
          orderBy: { createdAt: "desc" },
          include: { user: { select: { name: true, username: true } } },
        }),
      ]);

    return NextResponse.json({
      totalUsers,
      totalVideos,
      totalLikes,
      totalComments,
      recentUsers,
      recentVideos,
    });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
