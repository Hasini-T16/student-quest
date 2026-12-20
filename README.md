# st. QUEST

Gamified, community-driven learning platform for college students preparing for engineering placements.

> **Status:** Foundation setup only. Authentication, database tables, and feature modules are scaffolded cleanly and ready to be connected once Supabase credentials are provided.

## Tech Stack

- **React + Vite**
- **TypeScript**
- **Tailwind CSS** (configured for the installed v4 `@tailwindcss/vite` plugin)
- **Supabase** (`@supabase/supabase-js` for future authentication and database)
- **React Router** (`react-router-dom`)
- **Lucide React** (`lucide-react`)
- **Recharts** (`recharts`)

## Folder Structure

```text
src/
├── assets/       # Logos, icons, and static media
├── components/   # Reusable UI primitives and shared components
│   └── ui/       # Button, Card, Badge, StatusBanner, StatCard, EmptyState
├── hooks/        # Reusable React hooks
├── layouts/      # Application shell layouts (RootLayout)
├── lib/          # Environment validation, Supabase client, utility helpers
├── pages/        # Route-level pages (Overview, Quests, Community, Leaderboard, Profile)
├── services/     # Supabase status & auth service wrappers
├── types/        # Shared TypeScript interfaces
├── App.tsx       # RouterProvider root
├── index.css     # Tailwind CSS entry & base styles
├── main.tsx      # React DOM mount
└── router.tsx    # React Router route definitions
```

## Getting Started

1. **Install dependencies** (already installed if cloning freshly run):
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env.local` and fill in your public Supabase credentials:
   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-public-anon-key
   ```
   > **Security:** Never place a Supabase `service_role` key or any secret key inside `.env.local` with a `VITE_` prefix or anywhere in frontend code.

3. **Start the development server**:
   ```bash
   npm run dev
   ```

4. **Type-check & build for production**:
   ```bash
   npm run typecheck
   npm run build
   ```
