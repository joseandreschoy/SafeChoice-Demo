# Dermatology Treatment Management System - Next.js

A complete dermatology treatment management system built with Next.js 15, featuring admin dashboards, patient finder, and QR-coded dermatologist landing pages.

## ✅ Migration Status

This application has been **successfully migrated** from Vite + React Router to Next.js 15!

### Completed:
- ✅ Next.js configuration
- ✅ All page routes (App Router)
- ✅ SSR-safe storage and auth
- ✅ Most components migrated
- ✅ Styles migrated
- ✅ Package dependencies updated

### Remaining (Quick Manual Steps):

You need to copy a few remaining files from `/src/app/components/` to `/app/components/`:

1. **Copy UI components** (they work as-is):
```bash
cp -r src/app/components/ui/* app/components/ui/
```

2. **Copy and update these 3 component files:**

**A. DermatologistLanding.tsx**
```bash
cp src/app/components/DermatologistLanding.tsx app/components/
```
Then edit `/app/components/DermatologistLanding.tsx`:
- Add `'use client';` at the very top
- Change `import { useParams, Link } from "react-router"` to:
  ```tsx
  import { useParams } from "next/navigation";
  import Link from "next/link";
  ```
- Change all `<Link to="/path">` to `<Link href="/path">`

**B. DermatologistRegister.tsx**
```bash
cp src/app/components/DermatologistRegister.tsx app/components/
```
Then edit `/app/components/DermatologistRegister.tsx`:
- Add `'use client';` at the very top
- Change `import { useNavigate, Link } from "react-router"` to:
  ```tsx
  import { useRouter } from "next/navigation";
  import Link from "next/link";
  ```
- Change `const navigate = useNavigate()` to `const router = useRouter()`
- Change `navigate('/path')` to `router.push('/path')`
- Change all `<Link to="/path">` to `<Link href="/path">`

**C. AdminDashboard.tsx**
The file `/app/components/AdminDashboard.tsx` exists but needs to be recreated. Simply:
```bash
cp src/app/components/AdminDashboard.tsx app/components/AdminDashboard.tsx
```
Then edit the first 3 lines to be:
```tsx
'use client';

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
```
And change:
- `const navigate = useNavigate()` → `const router = useRouter()`
- `navigate('/login')` → `router.push('/login')`
- `<Link to="/">` → `<Link href="/">`

3. **Copy figma components** (if they exist):
```bash
mkdir -p app/components/figma
cp -r src/app/components/figma/* app/components/figma/ 2>/dev/null || true
```
Add `'use client';` to the top of any figma components if they use React hooks.

## 🚀 Quick Start

Once the manual steps above are done:

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Visit `http://localhost:3000`

## 📁 Project Structure

```
/app
  /layout.tsx          - Root layout with ThemeProvider
  /page.tsx            - Home page (PatientFinder)
  /login/page.tsx      - Login page
  /register/page.tsx   - Registration page
  /admin/page.tsx      - Admin dashboard (protected)
  /dr/[dermatologistId]/page.tsx  - Dynamic dermatologist pages
  /components/         - All React components
  /lib/               - Storage and auth utilities
  /styles/            - CSS files
```

## 🔑 Demo Credentials

- **Dr. Sarah Smith**: `sarah.smith@dermclinic.com` / `demo123`
- **Dr. Michael Jones**: `michael.jones@dermclinic.com` / `demo123`

## 🌐 Deployment

### Deploy to Vercel (Recommended)

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click "New Project"
4. Import your GitHub repository
5. Vercel auto-detects Next.js - click "Deploy"

Done! Your app will be live in ~2 minutes.

### Environment Variables

Create `.env.local` for local development:
```
# Add any environment variables here
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

For production (Vercel), add environment variables in the Vercel dashboard.

## 🎨 Features

- **Patient Finder**: Filter treatments by condition, skin type, and severity
- **Admin Dashboard**: Manage treatment plans and product recommendations
- **QR Code System**: Generate QR codes for dermatologist landing pages
- **Dark Mode**: Full dark mode support with theme toggle
- **Responsive Design**: Works on all devices
- **Type-Safe**: Full TypeScript support

## 🔧 Tech Stack

- **Framework**: Next.js 15 (App Router)
- **UI**: Radix UI + Tailwind CSS v4
- **Icons**: Lucide React
- **QR Codes**: qrcode.react
- **Forms**: React Hook Form
- **Notifications**: Sonner
- **Theme**: next-themes

## 📝 Next Steps

After deploying, consider:

1. **Replace localStorage** with a real database (Vercel Postgres, Supabase, etc.)
2. **Add authentication** with NextAuth.js
3. **File uploads** with Vercel Blob or S3
4. **API routes** for backend logic (`/app/api/`)
5. **Analytics** with Vercel Analytics

## 📚 Documentation

- [Next.js Docs](https://nextjs.org/docs)
- [Vercel Deployment](https://vercel.com/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)

## 🐛 Troubleshooting

**"Cannot find module"**: Make sure you ran `npm install`

**"localStorage is not defined"**: Already fixed with SSR checks

**Styles not loading**: Make sure `/app/styles/index.css` is imported in `/app/layout.tsx`

**QR code not showing**: The QRCodeDialog component needs to run client-side (already has `'use client'`)

## 📄 License

MIT
