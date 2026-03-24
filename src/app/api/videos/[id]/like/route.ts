import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const existing = await prisma.like.findUnique({
      where: { userId_videoId: { userId: session.user.id, videoId: id } },
    });

    if (existing) {
      await prisma.like.delete({ where: { id: existing.id } });
      const count = await prisma.like.count({ where: { videoId: id } });
      return NextResponse.json({ liked: false, count });
    } else {
      await prisma.like.create({ data: { userId: session.user.id, videoId: id } });
      const count = await prisma.like.count({ where: { videoId: id } });
      return NextResponse.json({ liked: true, count });
    }
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
