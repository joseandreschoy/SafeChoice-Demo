#!/bin/bash

echo "🚀 Final Next.js Migration Setup"
echo "================================"
echo ""

# Step 1: Copy ALL UI components
echo "📦 Step 1: Copying UI components..."
mkdir -p app/components/ui
cp -r src/app/components/ui/* app/components/ui/
echo "✅ Copied $(ls app/components/ui/ | wc -l) UI component files"
echo ""

# Step 2: Copy figma components if they exist
echo "📦 Step 2: Copying figma components..."
mkdir -p app/components/figma
cp -r src/app/components/figma/* app/components/figma/ 2>/dev/null || echo "  (No figma components found)"
echo "✅ Figma components copied"
echo ""

# Step 3: Update DermatologistLanding.tsx
echo "📝 Step 3: Creating DermatologistLanding.tsx..."
cat > app/components/DermatologistLanding.tsx << 'EOF'
'use client';

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
EOF

# Append the rest of the file (excluding first 2 lines)
tail -n +3 src/app/components/DermatologistLanding.tsx | sed "s/<Link to=/<Link href=/g" >> app/components/DermatologistLanding.tsx
echo "✅ DermatologistLanding.tsx created"
echo ""

# Step 4: Update DermatologistRegister.tsx
echo "📝 Step 4: Creating DermatologistRegister.tsx..."
cat > app/components/DermatologistRegister.tsx << 'EOF'
'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
EOF

# Append rest, replacing navigate with router
tail -n +3 src/app/components/DermatologistRegister.tsx | \
  sed "s/useNavigate/useRouter/g" | \
  sed "s/const navigate = /const router = /g" | \
  sed "s/navigate(/router.push(/g" | \
  sed "s/<Link to=/<Link href=/g" >> app/components/DermatologistRegister.tsx
echo "✅ DermatologistRegister.tsx created"
echo ""

# Step 5: Update AdminDashboard.tsx
echo "📝 Step 5: Creating AdminDashboard.tsx..."
cat > app/components/AdminDashboard.tsx << 'EOF'
'use client';

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
EOF

# Append rest, replacing navigate with router
tail -n +3 src/app/components/AdminDashboard.tsx | \
  sed "s/useNavigate/useRouter/g" | \
  sed "s/const navigate = /const router = /g" | \
  sed "s/navigate(/router.push(/g" | \
  sed "s/<Link to=/<Link href=/g" >> app/components/AdminDashboard.tsx
echo "✅ AdminDashboard.tsx created"
echo ""

echo "🎉 Migration Complete!"
echo ""
echo "Next steps:"
echo "1. Run: npm install"
echo "2. Run: npm run dev"
echo "3. Open: http://localhost:3000"
echo ""
echo "To deploy:"
echo "1. Push to GitHub"
echo "2. Import on vercel.com"
echo "3. Deploy!"
