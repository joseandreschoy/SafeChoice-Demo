# Next.js Migration - Quick Start Guide

## ✅ What's Been Completed

Your dermatology application has been partially migrated from Vite/React Router to Next.js 15. Here's what's done:

### Configuration Files
- ✅ `next.config.ts` - Next.js configuration
- ✅ `tsconfig.json` - TypeScript configuration
- ✅ `package.json` - Updated with Next.js dependencies
- ✅ `postcss.config.mjs` - Tailwind PostCSS setup

### App Structure
- ✅ `/app/layout.tsx` - Root layout with ThemeProvider
- ✅ `/app/page.tsx` - Home page (PatientFinder)
- ✅ `/app/admin/page.tsx` - Admin dashboard page with auth protection
- ✅ `/app/login/page.tsx` - Login page
- ✅ `/app/register/page.tsx` - Registration page
- ✅ `/app/dr/[dermatologistId]/page.tsx` - Dynamic dermatologist landing pages

### Libraries (SSR-Safe)
- ✅ `/app/lib/storage.ts` - Updated with `typeof window` checks
- ✅ `/app/lib/auth.ts` - Updated with `typeof window` checks

### Updated Components
- ✅ `/app/components/PatientFinder.tsx` - Updated for Next.js
- ✅ `/app/components/Login.tsx` - Updated for Next.js
- ✅ `/app/components/AdminDashboard.tsx` - PARTIALLY updated (file was truncated)
- ✅ `/app/components/ui/utils.ts` - Utility functions

## 🔄 What You Need to Do

### Step 1: Complete AdminDashboard.tsx

The `/app/components/AdminDashboard.tsx` file was truncated. You need to complete it by copying the rest of the treatments/products tab content from `/src/app/components/AdminDashboard.tsx` (lines 285 onwards).

### Step 2: Copy and Update Remaining Components

Run these commands to complete the migration:

```bash
# Make the script executable
chmod +x COMPLETE_MIGRATION.sh

# Run the migration script
./COMPLETE_MIGRATION.sh
```

OR manually copy and update these files:

#### A. Copy DermatologistLanding.tsx
```bash
cp src/app/components/DermatologistLanding.tsx app/components/DermatologistLanding.tsx
```

Then update the imports at the top of `/app/components/DermatologistLanding.tsx`:
```tsx
'use client';

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
// ... rest of imports stay the same
```

Change all `<Link to="/path">` to `<Link href="/path">`.

#### B. Copy DermatologistRegister.tsx
```bash
cp src/app/components/DermatologistRegister.tsx app/components/DermatologistRegister.tsx
```

Then update imports:
```tsx
'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
// ... rest of imports

export function DermatologistRegister() {
  const router = useRouter();  // Changed from useNavigate
  // ... in the code, change navigate() to router.push()
  // ... change <Link to="/path"> to <Link href="/path">
}
```

#### C. Copy ThemeToggle.tsx
```bash
cp src/app/components/ThemeToggle.tsx app/components/ThemeToggle.tsx
```

Add `'use client';` at the top.

#### D. Copy QRCodeDialog.tsx  
```bash
cp src/app/components/QRCodeDialog.tsx app/components/QRCodeDialog.tsx
```

Add `'use client';` at the top.

### Step 3: Copy UI Components

Copy all UI components (they don't need changes):
```bash
cp -r src/app/components/ui/* app/components/ui/
```

### Step 4: Copy Figma Components

```bash
mkdir -p app/components/figma
cp -r src/app/components/figma/* app/components/figma/
```

Add `'use client';` to the top of `/app/components/figma/ImageWithFallback.tsx` if it uses React hooks.

### Step 5: Copy Styles

```bash
cp -r src/styles app/
```

Make sure these styles are imported in `/app/layout.tsx` (already done):
```tsx
import "@/styles/index.css";
```

### Step 6: Install Dependencies

```bash
# Using npm
npm install

# OR using pnpm
pnpm install
```

### Step 7: Test the Application

```bash
# Run development server
npm run dev
# or
pnpm dev
```

Visit `http://localhost:3000` and test:
- ✅ Home page (treatment finder)
- ✅ Login page
- ✅ Registration page
- ✅ Admin dashboard (after login)
- ✅ Dermatologist landing pages (/dr/dr-smith, /dr/dr-jones)

### Step 8: Deploy to Vercel

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click "New Project"
4. Import your GitHub repository
5. Vercel will auto-detect Next.js settings
6. Click "Deploy"

Your app will be live in ~2 minutes!

## Quick Reference: Key Changes

### Navigation
| React Router | Next.js |
|--------------|---------|
| `import { Link } from "react-router"` | `import Link from "next/link"` |
| `import { useNavigate } from "react-router"` | `import { useRouter } from "next/navigation"` |
| `<Link to="/path">` | `<Link href="/path">` |
| `const navigate = useNavigate()` | `const router = useRouter()` |
| `navigate('/path')` | `router.push('/path')` |
| `useParams()` from react-router | `useParams()` from next/navigation |

### Client Components
Add `'use client';` to the top of any component that uses:
- `useState`, `useEffect`, or other React hooks
- Browser APIs like `localStorage`, `window`, etc.
- Event handlers

### File Structure
| Vite | Next.js |
|------|---------|
| `/src/app/App.tsx` | `/app/page.tsx` (home) |
| `/src/app/routes.tsx` | File-based routing in `/app` |
| Route `/admin` | `/app/admin/page.tsx` |
| Route `/login` | `/app/login/page.tsx` |
| Route `/dr/:id` | `/app/dr/[id]/page.tsx` |

## Demo Credentials

- **Dr. Sarah Smith**: sarah.smith@dermclinic.com / demo123
- **Dr. Michael Jones**: michael.jones@dermclinic.com / demo123

## Troubleshooting

### "Cannot find module '@/app/...'"
Make sure ts config.json has the paths alias (already configured):
```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./"]
    }
  }
}
```

### "localStorage is not defined"
Already fixed in `/app/lib/storage.ts` and `/app/lib/auth.ts` with browser checks.

### "useRouter is not defined"
Import from `next/navigation`: `import { useRouter } from 'next/navigation'`

## Next Steps After Deployment

1. **Set up real database**: Replace localStorage with Vercel Postgres or Supabase
2. **File storage**: Use Vercel Blob for PDFs and images
3. **Authentication**: Implement NextAuth.js for secure auth
4. **API Routes**: Create `/app/api/` endpoints for backend logic
5. **Environment variables**: Add `.env.local` for sensitive data

Good luck with your deployment! 🚀
