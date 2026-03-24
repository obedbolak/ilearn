import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);

    const video = await prisma.video.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, username: true, image: true, bio: true, _count: { select: { followers: true, following: true, videos: true } } } },
        _count: { select: { likes: true, comments: true } },
        likes: session ? { where: { userId: session.user.id } } : false,
      },
    });

    if (!video) return NextResponse.json({ error: "Not found" }, { status: 404 });

    // Increment views
    await prisma.video.update({ where: { id }, data: { views: { increment: 1 } } });

    return NextResponse.json({
      ...video,
      isLiked: session ? video.likes.length > 0 : false,
    });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const video = await prisma.video.findUnique({ where: { id } });
    if (!video) return NextResponse.json({ error: "Not found" }, { status: 404 });

    if (video.userId !== session.user.id && session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.video.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
