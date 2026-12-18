# Once Upon Our Batch — BIST Bhopal

An editorial scrapbook, interactive 3D campus archive, and memory vault for **Bansal Institute of Science & Technology (BIST), Bhopal** (*Kokta, Anand Nagar, Raisen Road, Bhopal, Madhya Pradesh, India*).

## Tech Stack
- **Frontend:** Next.js 16 (App Router, `cacheComponents`), React 19, TypeScript, Tailwind CSS v4, Framer Motion, Three.js, React Three Fiber, React Three Drei.
- **Backend & Security:** Supabase Authentication, PostgreSQL with Row Level Security (RLS), Supabase Storage (`pending-uploads` private bucket + `approved-archive` public read bucket), Server Actions / Route Handlers with Zod validation.

## Routes
- `/` — Editorial homepage, BIST campus visual/placeholder, 8-semester overview, and batch sections
- `/chapters` & `/chapters/[id]` — Eight editable semester chapters & Semester Vibe Machine
- `/campus` — Three.js / React Three Fiber 3D BIST campus explorer with clickable hotspots & static fallback
- `/memories` & `/memories/[id]` — Moderated memory archive, *The Moments Nobody Captured* handwritten wall, *Then vs Now* comparison slider, and content reporting
- `/voices` — *Voices of Our Batch* audio-memory player
- `/time-capsule` — Database- & API-locked future letters until administrator unlock timestamp
- `/achievements` — Inclusive batch milestone archive (no rankings or leaderboards)
- `/rewind` — Documentary four-year rewind experience
- `/contribute` — Authenticated submission flow (stories, photos, videos, browser microphone/upload audio, Then vs Now pairs, achievements) with explicit face-publication consent gate
- `/login` — Student authentication (password, registration, magic link)
- `/admin` — Server- & RLS-protected moderation dashboard, report queue, chapter/hotspot editors, and batch settings

## Environment Setup
Copy `.env.example` to `.env.local` and provide your Supabase credentials:
```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
```
`SUPABASE_SERVICE_ROLE_KEY` is strictly server-only and never exposed to the browser.

## Database & Storage Setup
Run the SQL files in order inside your Supabase SQL Editor (or via Supabase CLI):
1. `supabase/migrations/0001_initial_schema.sql`
2. `supabase/migrations/0002_rls_and_storage.sql`
3. `supabase/migrations/0003_spec_enhancements.sql`
4. `supabase/migrations/0004_seniors_category.sql`
5. `supabase/migrations/0005_open_batch_pass_and_student_cards.sql`
6. `supabase/seed.sql`

To promote a moderator/admin user after they sign up on `/login`, run in SQL Editor:
```sql
update public.profiles set role = 'admin' where id = '<auth-user-uuid>';
```

## Deploy to Netlify
`netlify.toml` is pre-configured with `@netlify/plugin-nextjs`, Node 22, and `X-Robots-Tag: noindex, nofollow`.

1. Push this repository to GitHub/GitLab/Bitbucket (`.env.local` and `qa-screenshots/` are gitignored).
2. In **Netlify → Add new site → Import an existing project**:
   - **Build command:** `npm run build`
   - **Publish directory:** `.next` (auto-handled by `@netlify/plugin-nextjs`)
3. Add these **Environment variables** in **Site configuration → Environment variables**:
   - `NEXT_PUBLIC_SUPABASE_URL` = `https://xcfgsxjcqowjoymhfirt.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = *(from Supabase Project Settings → API)*
   - `SUPABASE_SERVICE_ROLE_KEY` = *(from Supabase Project Settings → API — keep secret, server-only)*
4. Trigger **Deploy site**.

## Supplying Real BIST Visual Assets
No fake campus photos or fabricated 3D buildings are included. Supply real assets via either:
- **Local files:**
  - `public/models/bist-campus.glb` (or `.gltf`) for the 3D campus model
  - `public/images/campus/bist-main.jpg` (or `.png` / `.webp`) for the static hero photograph
- **Or Admin Settings (`/admin` → Batch & Capsule):** Set `campus_glb_url` and `campus_fallback_image_url`.

## Privacy & Security Architecture Notes
- **Moderation & Private Storage:** Pending uploads live in the private `pending-uploads` bucket and `submissions` table. Only moderators/admins can sign and promote approved media into `approved-archive` and `memories`. Anonymous submissions strip `author_profile_id` and `display_author_name` upon publication.
- **Semester Vibe Machine Voting:** Uses a two-step separation (`poll_eligibility` records only whether a student claimed a ballot; `ballot_tokens` stores a SHA-256 token hash with no user ID; `anonymous_ballots` stores only `(cohort_id, semester_number, option_key, hour_bucket)`). Limitation: because both endpoints execute on the same Next.js server, this provides database-level unlinkability rather than cryptographic blind-signature anonymity against a compromised runtime host.
- **Time Capsule:** Protected both by PostgreSQL RLS (`public.is_time_capsule_unlocked(cohort_id)`) and server-side timestamp checks in `getTimeCapsuleState()`. Letter bodies are withheld before `admin_settings.time_capsule_unlock_at`.
