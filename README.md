<<<<<<< HEAD
# SafeChoice

Dermatology treatment management app built with Next.js (App Router) and a Supabase-backed backend.

## Requirements

- Node.js 18.18.0 or newer (Node 20 LTS recommended)
- npm 9+
- A Supabase project

## Run Locally

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Environment

Create `.env.local` from `.env.example` and set:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

## Database Setup

Apply the SQL migration in [supabase/migrations/20260312_safechoice_backend.sql](/C:/joseandreschoy/SafeChoice/supabase/migrations/20260312_safechoice_backend.sql) to your Supabase project. It creates:

- Auth-linked `profiles`, `dermatologist_profiles`, and `patient_profiles`
- `treatments`, `treatment_products`, `endorsed_products`, and `patient_prescriptions`
- RLS policies for dermatologist and patient ownership
- Public storage buckets for dermatologist assets and treatment PDFs

## Main Features

- Patient treatment finder with condition/skin/severity filters
- Dermatologist registration and login
- Admin dashboard for treatment and product management
- Public dermatologist landing pages at `/dr/[dermatologistId]`
- Dark/light theme support

## Notes

- Auth now runs through Supabase Auth with Next.js route handlers and middleware-backed session refresh.
- The app stores dermatologist photos, endorsed product images, and treatment PDFs in Supabase Storage.
- New patient and dermatologist registrations immediately create real backend records instead of browser-local state.
=======
>>>>>>> 8f688f2312dcb6b02dca6eee10e1a9a07b173ae6
