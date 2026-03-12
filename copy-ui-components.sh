#!/bin/bash

# Copy all UI components from src to app
echo "Copying UI components..."

# Create the directory
mkdir -p app/components/ui

# Copy all files
cp src/app/components/ui/*.tsx app/components/ui/ 2>/dev/null || true
cp src/app/components/ui/*.ts app/components/ui/ 2>/dev/null || true

echo "✅ UI components copied!"
echo ""
echo "Files copied:"
ls app/components/ui/ | wc -l
