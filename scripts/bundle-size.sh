#!/usr/bin/env bash

# bundle-size.sh - Analyzes bundle size for validation libraries
# Usage: ./bundle-size.sh

# Ensure pnpm is in path for this session
export PATH="$HOME/.local/share/pnpm:$PATH"

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
BOLD='\033[1m'
NC='\033[0m'

echo -e "${BLUE}${BOLD}Starting Bundle Size Analysis...${NC}\n"

mkdir -p dist/bench

libs=("zod" "joi" "ajv" "valibot")

printf "%-15s | %-15s | %-15s\n" "Library" "Minified Size" "Gzipped Size"
printf "%s\n" "----------------|-----------------|-----------------"

for lib in "${libs[@]}"; do
  entry="bench/$lib.ts"
  output="dist/bench/$lib.js"
  
  if [ ! -f "$entry" ]; then
    echo "Warning: $entry not found, skipping."
    continue
  fi

  # Bundle and minify using esbuild
  pnpm exec esbuild "$entry" --bundle --minify --platform=browser --outfile="$output" > /dev/null 2>&1
  
  # Get raw minified size
  size_raw=$(ls -lh "$output" | awk '{print $5}')
  
  # Get gzipped size (more realistic for web/network transfer)
  gzip -c "$output" > "$output.gz"
  size_gzip=$(ls -lh "$output.gz" | awk '{print $5}')
  
  printf "%-15s | %-15s | %-15s\n" "$lib" "$size_raw" "$size_gzip"
done

echo -e "\n${GREEN}Analysis Complete!${NC}"
echo "Check 'dist/bench/' for the bundled files."
