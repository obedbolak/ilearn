import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ProfileView } from "@/components/auth/ProfileView";
import { Metadata } from "next";

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  const { username } = await params;
  const user = await prisma.user.findUnique({ where: { username }, select: { name: true, username: true } });
  if (!user) return { title: "User not found" };
  return { title: `${user.name ?? user.username} (@${user.username})` };
}

export default async function ProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const session = await getServerSession(authOptions);

  const user = await prisma.user.findUnique({
    where: { username },
    select: {
      id: true, name: true, username: true, image: true, bio: true,
      createdAt: true, role: true,
      _count: { select: { followers: true, following: true, videos: true } },
      followers: session ? { where: { followerId: session.user.id } } : false,
    },
  });

  if (!user) notFound();

  const videos = await prisma.video.findMany({
    where: { userId: user.id, status: "READY" },
    include: {
      user: { select: { id: true, name: true, username: true, image: true } },
      _count: { select: { likes: true, comments: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 24,
  });

  const isFollowing = session ? (user.followers as any[]).length > 0 : false;
  const isOwner = session?.user.id === user.id;

  return (
    <ProfileView
      user={user as any}
      videos={videos as any}
      isFollowing={isFollowing}
      isOwner={isOwner}
      currentUserId={session?.user.id}
    />
  );
}
