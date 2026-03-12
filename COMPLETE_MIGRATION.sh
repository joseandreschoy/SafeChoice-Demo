#!/bin/bash

# Next.js Migration Completion Script
# This script copies remaining files from src/app to app directory

echo "🚀 Starting Next.js migration completion..."

# Create necessary directories
echo "📁 Creating directories..."
mkdir -p app/components/ui
mkdir -p app/components/figma
mkdir -p app/lib
mkdir -p app/styles

# Copy all UI components (they don't need modifications)
echo "📦 Copying UI components..."
cp src/app/components/ui/*.tsx app/components/ui/ 2>/dev/null || true
cp src/app/components/ui/*.ts app/components/ui/ 2>/dev/null || true

# Copy figma components
echo "📦 Copying Figma components..."
cp -r src/app/components/figma/* app/components/figma/ 2>/dev/null || true

# Copy styles
echo "🎨 Copying styles..."
cp -r src/styles/* app/styles/ 2>/dev/null || true

# Copy and update components that need modifications
echo "🔄 Copying and updating components..."

# AdminDashboard
echo "  - AdminDashboard.tsx"
sed 's/from "react-router"/from "next\/navigation"/g; s/import { Link, useNavigate }/import { useRouter }/g; s/import { Link }/import Link from "next\/link"/g; s/useNavigate()/useRouter()/g; s/navigate(/router.push(/g; s/<Link to=/<Link href=/g; s/to="/href="/g; 1s/^/'\''use client'\'';\n\n/' src/app/components/AdminDashboard.tsx > app/components/AdminDashboard.tsx

# DermatologistLanding  
echo "  - DermatologistLanding.tsx"
sed 's/from "react-router"/from "next\/navigation"/g; s/import { useParams, Link }/import { useParams } from "next\/navigation";\nimport Link from "next\/link"/g; s/<Link to=/<Link href=/g; s/to="/href="/g; 1s/^/'\''use client'\'';\n\n/' src/app/components/DermatologistLanding.tsx > app/components/DermatologistLanding.tsx

# DermatologistRegister
echo "  - DermatologistRegister.tsx"
sed 's/from "react-router"/from "next\/navigation"/g; s/import { useNavigate, Link }/import { useRouter } from "next\/navigation";\nimport Link from "next\/link"/g; s/useNavigate()/useRouter()/g; s/navigate(/router.push(/g; s/<Link to=/<Link href=/g; s/to="/href="/g; 1s/^/'\''use client'\'';\n\n/' src/app/components/DermatologistRegister.tsx > app/components/DermatologistRegister.tsx

# ThemeToggle (just add 'use client')
echo "  - ThemeToggle.tsx"
sed '1s/^/'\''use client'\'';\n\n/' src/app/components/ThemeToggle.tsx > app/components/ThemeToggle.tsx

# QRCodeDialog (just add 'use client')
echo "  - QRCodeDialog.tsx"  
sed '1s/^/'\''use client'\'';\n\n/' src/app/components/QRCodeDialog.tsx > app/components/QRCodeDialog.tsx

echo "✅ Migration complete!"
echo ""
echo "Next steps:"
echo "1. Run: npm install (or pnpm install)"
echo "2. Run: npm run dev (or pnpm dev)"
echo "3. Open http://localhost:3000"
echo ""
echo "To deploy to Vercel:"
echo "1. Push to GitHub"
echo "2. Import your repo on vercel.com"
echo "3. Deploy!"
