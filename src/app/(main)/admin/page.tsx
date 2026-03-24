import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { Metadata } from "next";

export const metadata: Metadata = { title: "Admin Dashboard" };

export default async function AdminPage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") redirect("/feed");

  const [totalUsers, totalVideos, totalLikes, totalComments, recentUsers, recentVideos] =
    await Promise.all([
      prisma.user.count(),
      prisma.video.count(),
      prisma.like.count(),
      prisma.comment.count(),
      prisma.user.findMany({
        take: 6,
        orderBy: { createdAt: "desc" },
        select: { id: true, name: true, username: true, image: true, role: true, createdAt: true, _count: { select: { videos: true } } },
      }),
      prisma.video.findMany({
        take: 6,
        orderBy: { createdAt: "desc" },
        include: { user: { select: { name: true, username: true } }, _count: { select: { likes: true, comments: true } } },
      }),
    ]);

  return (
    <AdminDashboard
      stats={{ totalUsers, totalVideos, totalLikes, totalComments }}
      recentUsers={recentUsers as any}
      recentVideos={recentVideos as any}
    />
  );
}
