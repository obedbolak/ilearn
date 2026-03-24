import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import bcrypt from "bcryptjs";
import * as dotenv from "dotenv";

dotenv.config();

// === NEW RECOMMENDED SETUP ===
const adapter = new PrismaNeon({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({
  adapter,
  // Optional: good for debugging seed
  log: ["query", "info", "warn", "error"],
});

const users = [
  {
    name: "Alex Carter",
    username: "alexcarter",
    email: "alex@ilearn.dev",
    password: "password123",
    bio: "Full-stack developer sharing web dev tutorials.",
    role: "ADMIN" as const,
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=alexcarter",
  },
  {
    name: "Maya Patel",
    username: "mayapatel",
    email: "maya@ilearn.dev",
    password: "password123",
    bio: "UI/UX designer & frontend enthusiast.",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=mayapatel",
  },
  {
    name: "Jordan Lee",
    username: "jordanlee",
    email: "jordan@ilearn.dev",
    password: "password123",
    bio: "DevOps engineer. Cloud, containers, and coffee.",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=jordanlee",
  },
  {
    name: "Sam Rivera",
    username: "samrivera",
    email: "sam@ilearn.dev",
    password: "password123",
    bio: "Machine learning researcher and Python lover.",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=samrivera",
  },
  {
    name: "Chris Wong",
    username: "chriswong",
    email: "chris@ilearn.dev",
    password: "password123",
    bio: "Mobile dev building iOS and Android apps.",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=chriswong",
  },
];

const videoData = [
  {
    title: "Next.js 15 Full Course — App Router, Server Actions & More",
    description:
      "A complete guide to Next.js 15 covering the App Router, Server Actions, caching strategies, and deployment to Vercel.",
    cloudinaryId: "samples/elephants",
    cloudinaryUrl:
      "https://res.cloudinary.com/demo/video/upload/v1/samples/elephants.mp4",
    thumbnailUrl:
      "https://res.cloudinary.com/demo/video/upload/so_0,f_jpg/samples/elephants.jpg",
    duration: 3842,
    views: 12400,
  },
  {
    title: "Tailwind CSS v4 — What's New and How to Migrate",
    description:
      "Everything you need to know about Tailwind CSS v4: the new engine, CSS-first config, and migration from v3.",
    cloudinaryId: "samples/sea-turtle",
    cloudinaryUrl:
      "https://res.cloudinary.com/demo/video/upload/v1/samples/sea-turtle.mp4",
    thumbnailUrl:
      "https://res.cloudinary.com/demo/video/upload/so_0,f_jpg/samples/sea-turtle.jpg",
    duration: 1820,
    views: 8750,
  },
  {
    title: "Prisma ORM Deep Dive — Relations, Migrations & Performance",
    description:
      "Master Prisma ORM with real-world examples: one-to-many, many-to-many, raw queries, and query optimization.",
    cloudinaryId: "samples/cld-sample-5",
    cloudinaryUrl:
      "https://res.cloudinary.com/demo/video/upload/v1/samples/cld-sample-5.mp4",
    thumbnailUrl:
      "https://res.cloudinary.com/demo/video/upload/so_0,f_jpg/samples/cld-sample-5.jpg",
    duration: 2640,
    views: 5300,
  },
  {
    title: "Docker & Kubernetes for Developers — Practical Guide",
    description:
      "Learn Docker and Kubernetes from scratch. Build, containerize, and deploy your apps to a Kubernetes cluster.",
    cloudinaryId: "samples/elephants",
    cloudinaryUrl:
      "https://res.cloudinary.com/demo/video/upload/v1/samples/elephants.mp4",
    thumbnailUrl:
      "https://res.cloudinary.com/demo/video/upload/so_0,f_jpg/samples/elephants.jpg",
    duration: 4210,
    views: 9100,
  },
  {
    title: "Python for Machine Learning — NumPy, Pandas & Scikit-learn",
    description:
      "A hands-on introduction to machine learning with Python. Covers data wrangling, model training, and evaluation.",
    cloudinaryId: "samples/sea-turtle",
    cloudinaryUrl:
      "https://res.cloudinary.com/demo/video/upload/v1/samples/sea-turtle.mp4",
    thumbnailUrl:
      "https://res.cloudinary.com/demo/video/upload/so_0,f_jpg/samples/sea-turtle.jpg",
    duration: 5120,
    views: 15600,
  },
  {
    title: "React Native in 2025 — Build iOS & Android Apps",
    description:
      "Build cross-platform mobile apps with React Native and Expo. Covers navigation, state management, and publishing.",
    cloudinaryId: "samples/cld-sample-5",
    cloudinaryUrl:
      "https://res.cloudinary.com/demo/video/upload/v1/samples/cld-sample-5.mp4",
    thumbnailUrl:
      "https://res.cloudinary.com/demo/video/upload/so_0,f_jpg/samples/cld-sample-5.jpg",
    duration: 3360,
    views: 7200,
  },
  {
    title: "TypeScript Advanced Patterns — Generics, Utility Types & More",
    description:
      "Level up your TypeScript skills with advanced patterns used in real production codebases.",
    cloudinaryId: "samples/elephants",
    cloudinaryUrl:
      "https://res.cloudinary.com/demo/video/upload/v1/samples/elephants.mp4",
    thumbnailUrl:
      "https://res.cloudinary.com/demo/video/upload/so_0,f_jpg/samples/elephants.jpg",
    duration: 2100,
    views: 6800,
  },
  {
    title: "AWS for Beginners — S3, Lambda, RDS & CloudFront",
    description:
      "Get started with AWS. Learn the core services every developer needs: S3, Lambda, RDS, and CloudFront.",
    cloudinaryId: "samples/sea-turtle",
    cloudinaryUrl:
      "https://res.cloudinary.com/demo/video/upload/v1/samples/sea-turtle.mp4",
    thumbnailUrl:
      "https://res.cloudinary.com/demo/video/upload/so_0,f_jpg/samples/sea-turtle.jpg",
    duration: 4560,
    views: 11200,
  },
];

const comments = [
  "This is exactly what I needed, thank you!",
  "Great explanation, very clear and concise.",
  "I've been looking for this tutorial for weeks!",
  "Could you do a follow-up on deployment?",
  "The part about performance optimization was gold.",
  "Subscribed! Keep up the amazing content.",
  "Finally someone explains this properly.",
  "Watched this 3 times already, so helpful.",
  "Any chance of a written version of this?",
  "This saved my project, seriously thank you.",
];

async function main() {
  console.log("🌱 Seeding database...");

  // Clean existing data
  await prisma.follow.deleteMany();
  await prisma.like.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.video.deleteMany();
  await prisma.user.deleteMany();

  // Create users
  const createdUsers = await Promise.all(
    users.map(({ password, role, ...rest }) =>
      prisma.user.create({
        data: {
          ...rest,
          password: bcrypt.hashSync(password, 10),
          role,
        },
      }),
    ),
  );
  console.log(`✅ Created ${createdUsers.length} users`);

  // Assign videos round-robin across users
  const createdVideos = await Promise.all(
    videoData.map((video, i) =>
      prisma.video.create({
        data: {
          ...video,
          status: "READY",
          userId: createdUsers[i % createdUsers.length].id,
        },
      }),
    ),
  );
  console.log(`✅ Created ${createdVideos.length} videos`);

  // Each user likes ~half the videos (skip their own)
  const likeOps = createdUsers.flatMap((user) =>
    createdVideos
      .filter((v) => v.userId !== user.id)
      .slice(0, 4)
      .map((video) =>
        prisma.like.create({ data: { userId: user.id, videoId: video.id } }),
      ),
  );
  await Promise.all(likeOps);
  console.log(`✅ Created ${likeOps.length} likes`);

  // Each user comments on a few videos
  const commentOps = createdUsers.flatMap((user, ui) =>
    createdVideos
      .filter((v) => v.userId !== user.id)
      .slice(0, 3)
      .map((video, vi) =>
        prisma.comment.create({
          data: {
            userId: user.id,
            videoId: video.id,
            content: comments[(ui * 3 + vi) % comments.length],
          },
        }),
      ),
  );
  await Promise.all(commentOps);
  console.log(`✅ Created ${commentOps.length} comments`);

  // Each user follows the next two users
  const followOps = createdUsers.flatMap((user, i) =>
    [1, 2].map((offset) => {
      const target = createdUsers[(i + offset) % createdUsers.length];
      return prisma.follow.create({
        data: { followerId: user.id, followingId: target.id },
      });
    }),
  );
  await Promise.all(followOps);
  console.log(`✅ Created ${followOps.length} follows`);

  console.log("\n🎉 Seed complete!");
  console.log("\nTest accounts (password: password123):");
  users.forEach((u) =>
    console.log(`  ${u.role === "ADMIN" ? "[ADMIN]" : "[USER] "} ${u.email}`),
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
