import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { VideoPlayer } from "@/components/video/VideoPlayer";
import { Metadata } from "next";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const video = await prisma.video.findUnique({ where: { id }, select: { title: true, description: true } });
  if (!video) return { title: "Video not found" };
  return { title: video.title, description: video.description ?? undefined };
}

export default async function VideoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getServerSession(authOptions);

  const video = await prisma.video.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          id: true, name: true, username: true, image: true, bio: true,
          _count: { select: { followers: true, videos: true } },
        },
      },
      _count: { select: { likes: true, comments: true } },
      likes: session ? { where: { userId: session.user.id } } : false,
    },
  });

  if (!video) notFound();

  // Increment views
  await prisma.video.update({ where: { id }, data: { views: { increment: 1 } } });

  // Check if current user follows the video author
  let isFollowing = false;
  if (session && session.user.id !== video.userId) {
    const follow = await prisma.follow.findUnique({
      where: { followerId_followingId: { followerId: session.user.id, followingId: video.userId } },
    });
    isFollowing = !!follow;
  }

  const isLiked = session ? (video.likes as any[]).length > 0 : false;
  const isOwner = session?.user.id === video.userId;

  return (
    <VideoPlayer
      video={video as any}
      isLiked={isLiked}
      isFollowing={isFollowing}
      isOwner={isOwner}
      currentUserId={session?.user.id}
    />
  );
}
