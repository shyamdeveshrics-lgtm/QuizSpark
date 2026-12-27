# QuizSpark

Interactive real-time multiplayer quiz platform built with Next.js (App Router), TypeScript, Tailwind CSS, Shadcn UI, Prisma, PostgreSQL, Auth.js, and Socket.IO.

## Architecture
- `src/` — Next.js App Router frontend & REST API routes (deployable to Vercel)
- `server/` — Standalone Socket.IO multiplayer server (deployable to Railway / Render / Fly.io)
- `prisma/` — PostgreSQL schema & migrations (compatible with Supabase / Neon)

## Getting Started (Phase 1)
```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

