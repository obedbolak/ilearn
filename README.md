# Ilearn — Video Sharing Platform

A full-featured video sharing and learning platform built with Next.js 16, Prisma, NextAuth, and Cloudinary.

---

## Features

- **Authentication** — Email/password signup & login via NextAuth (JWT sessions)
- **Video Upload** — Drag-and-drop upload directly to Cloudinary with progress tracking
- **Feed** — Paginated video discovery grid with thumbnails, views, likes, comments
- **Video Player** — Full video page with native HTML5 player, like/share, comments
- **Profiles** — User profiles with follower/following system and video grid
- **Admin Dashboard** — Stats overview, user management (promote/demote/delete), video moderation
- **Design System** — DM Sans typography, CSS variables, minimal professional aesthetic

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Database | PostgreSQL + Prisma ORM |
| Auth | NextAuth v4 (Credentials) |
| Media Storage | Cloudinary |
| Styling | Tailwind CSS v4 + CSS variables |
| Validation | Zod |
| Animations | Framer Motion ready |

---

## Getting Started

### 1. Clone and install

```bash
git clone <your-repo>
cd ilearn
npm install
```

### 2. Set up environment variables

```bash
cp .env.example .env
```

Fill in `.env`:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/ilearn"
NEXTAUTH_SECRET="generate-with: openssl rand -base64 32"
NEXTAUTH_URL="http://localhost:3000"

CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME="your-cloud-name"
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET="your-upload-preset"
```

### 3. Set up Cloudinary

1. Create a free account at [cloudinary.com](https://cloudinary.com)
2. Go to **Settings → Upload → Upload presets**
3. Create an **unsigned** preset named `ilearn_videos` (or your preferred name)
4. Set resource type to `video`

### 4. Set up the database

```bash
npx prisma migrate dev --name init
# or for existing DB:
npx prisma db push
```

### 5. Create your first admin user

After registering via the UI, run:

```bash
npx prisma studio
```

Find your user and change `role` to `ADMIN`.

### 6. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Project Structure

```
src/
├── app/
│   ├── (auth)/          # Login, Register pages
│   │   ├── login/
│   │   └── register/
│   ├── (main)/          # Authenticated app
│   │   ├── feed/        # Video discovery feed
│   │   ├── upload/      # Video upload form
│   │   ├── video/[id]/  # Video player page
│   │   ├── profile/     # User profile page
│   │   └── admin/       # Admin dashboard
│   └── api/             # API routes
│       ├── auth/        # NextAuth + register
│       ├── videos/      # CRUD, likes, comments
│       ├── users/       # Profile, follow
│       ├── upload/      # Cloudinary signatures
│       └── admin/       # Admin user/video management
├── components/
│   ├── ui/              # Button, Input, Avatar
│   ├── layout/          # Navbar, Providers
│   ├── video/           # VideoCard, VideoPlayer, VideoUploader
│   ├── auth/            # ProfileView
│   └── admin/           # AdminDashboard
├── lib/
│   ├── auth.ts          # NextAuth config
│   ├── prisma.ts        # DB client
│   ├── cloudinary.ts    # Cloudinary config
│   ├── utils.ts         # Helpers
│   └── validations.ts   # Zod schemas
└── types/
    └── next-auth.d.ts   # Session type extensions
```

---

## Deployment

### Vercel (recommended)

1. Push to GitHub
2. Import project in [vercel.com](https://vercel.com)
3. Add all environment variables
4. Deploy — `prisma generate` runs automatically via `postinstall`

### Database

Use [Supabase](https://supabase.com), [Neon](https://neon.tech), or [Railway](https://railway.app) for hosted PostgreSQL.

---

## Making someone an Admin

```bash
# Via Prisma Studio
npx prisma studio

# Or via SQL
psql $DATABASE_URL -c "UPDATE \"User\" SET role='ADMIN' WHERE email='you@example.com';"
```

---

## License

MIT
