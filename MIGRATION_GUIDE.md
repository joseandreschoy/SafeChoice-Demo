# Next.js Migration Guide

This application has been migrated from Vite + React Router to Next.js 15 (App Router).

## Migration Status

### ✅ Completed
- [x] Next.js configuration (next.config.ts, tsconfig.json)
- [x] Package.json updated with Next.js dependencies
- [x] Root layout created (/app/layout.tsx)
- [x] Page routes created:
  - [x] Home page (PatientFinder) - /app/page.tsx
  - [x] Admin page - /app/admin/page.tsx
  - [x] Login page - /app/login/page.tsx
  - [x] Register page - /app/register/page.tsx
  - [x] Dermatologist landing - /app/dr/[dermatologistId]/page.tsx
- [x] Updated libs for SSR safety (storage.ts, auth.ts)
- [x] Updated components:
  - [x] PatientFinder.tsx (react-router Link → next/link)
  - [x] Login.tsx (useNavigate → useRouter from next/navigation)

### 🔄 To Complete Manually

The following files need to be copied from `/src/app/` to `/app/`:

#### 1. Copy All UI Components (No Changes Needed)
These files don't use react-router, so they can be copied as-is:
```bash
# Copy all UI components
cp -r src/app/components/ui app/components/

# Copy UI utility files that are already created:
# - app/components/ui/utils.ts (already created)
```

#### 2. Copy and Update Remaining Components

**Files that need react-router → Next.js updates:**

- **AdminDashboard.tsx**: 
  - Change `import { Link, useNavigate } from "react-router"` → `import Link from "next/link"` and `import { useRouter } from "next/navigation"`
  - Change `useNavigate()` → `useRouter()`
  - Change `navigate('/path')` → `router.push('/path')`
  - Change `<Link to="/path">` → `<Link href="/path">`
  - Add `'use client'` at the top

- **DermatologistLanding.tsx**:
  - Change `import { useParams, Link } from "react-router"` → `import { useParams } from "next/navigation"` and `import Link from "next/link"`
  - Change `<Link to="/path">` → `<Link href="/path">`
  - Add `'use client'` at the top

- **DermatologistRegister.tsx**:
  - Change `import { useNavigate, Link } from "react-router"` → `import { useRouter } from "next/navigation"` and `import Link from "next/link"`
  - Change `useNavigate()` → `useRouter()`
  - Change `navigate('/path')` → `router.push('/path')`
  - Change `<Link to="/path">` → `<Link href="/path">`
  - Add `'use client'` at the top

**Files that can be copied as-is:**
- ThemeToggle.tsx (add `'use client'` at the top)
- QRCodeDialog.tsx (add `'use client'` at the top)
- components/figma/ImageWithFallback.tsx (add `'use client'` if it uses hooks)

#### 3. Copy Styles
```bash
# Copy all style files
cp -r src/styles app/
```

Make sure the styles are imported in `/app/layout.tsx` (already done):
```tsx
import "@/styles/index.css";
```

#### 4. Update Import Paths

All imports that used relative paths like `"../lib/storage"` or `"./components/ui/card"` should work with the `@/` alias pointing to `app/`:

```tsx
// Old (Vite)
import { storage } from "../lib/storage"
import { Button } from "./ui/button"

// New (Next.js with @ alias)
import { storage } from "@/app/lib/storage"
import { Button } from "@/app/components/ui/button"

// Or use relative paths if preferred
import { storage } from "../lib/storage"  // Still works
```

#### 5. Clean Up Old Files

After migration is complete, you can delete:
- `/src/` directory
- `/vite.config.ts`
- Old package.json dependencies (Vite, @vitejs/plugin-react, etc.)

## Installation

After completing the manual steps above:

```bash
# Install dependencies
npm install
# or
pnpm install

# Run development server
npm run dev
# or
pnpm dev

# Build for production
npm run build
# or
pnpm build

# Start production server
npm start
# or
pnpm start
```

## Deployment to Vercel

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Import your repository
4. Vercel will automatically detect Next.js and configure the build
5. Click "Deploy"

Your app will be live on Vercel with automatic deployments on every push to main!

## Key Differences from Vite

### Routing
- **Before**: React Router with `createBrowserRouter`
- **After**: File-based routing in `/app` directory

### Navigation
- **Before**: `<Link to="/path">` and `useNavigate()`
- **After**: `<Link href="/path">` from `next/link` and `useRouter()` from `next/navigation`

### Client Components
- All components that use hooks, state, or browser APIs need `'use client'` directive at the top
- Server components are the default in Next.js App Router

### Environment Variables
- Use `.env.local` for local development
- Prefix with `NEXT_PUBLIC_` for client-side variables
- Example: `NEXT_PUBLIC_API_URL=https://api.example.com`

## Troubleshooting

### "localStorage is not defined"
- Already fixed in `/app/lib/storage.ts` and `/app/lib/auth.ts` with `typeof window !== 'undefined'` checks

### "useRouter is not defined"
- Make sure you're importing from `next/navigation`, not `next/router`
- `import { useRouter } from 'next/navigation'`

### "Link is not defined"
- Import Link from next/link: `import Link from 'next/link'`
- Use `href` prop instead of `to`: `<Link href="/path">`

### Hydration Errors
- Usually caused by server/client mismatch
- Make sure components that use browser APIs have `'use client'` directive
- Use `suppressHydrationWarning` on elements that differ between server/client (already added to `<html>` tag)

## Future Enhancements

Once deployed to Vercel, you can easily add:
- **Vercel Postgres**: Replace localStorage with a real database
- **Vercel Blob**: Store PDF files and images
- **Auth**: Implement proper authentication with NextAuth.js
- **API Routes**: Create serverless API endpoints in `/app/api/`
- **Middleware**: Add authentication middleware
- **Edge Functions**: Deploy functions closer to users globally

## Need Help?

- [Next.js Documentation](https://nextjs.org/docs)
- [Vercel Documentation](https://vercel.com/docs)
- [Next.js App Router Guide](https://nextjs.org/docs/app)
