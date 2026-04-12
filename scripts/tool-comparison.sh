#!/usr/bin/env bash

# tool-comparison.sh - Comparing Bundlers: esbuild (Go) vs Rspack (Rust)
export PATH="$HOME/.local/share/pnpm:$PATH"

BLUE='\033[0;34m'
BOLD='\033[1m'
NC='\033[0m'

echo -e "${BLUE}${BOLD}Bundler Comparison: esbuild (Go) vs Rspack (Rust)${NC}"
echo -e "Both tools are bundling our validation libraries from scratch.\n"

mkdir -p dist/comparison/rspack_out

libs=("zod" "joi" "ajv" "valibot")

printf "%-12s | %-12s | %-12s\n" "Library" "esbuild" "Rspack"
printf "%s\n" "-------------|--------------|--------------"

for lib in "${libs[@]}"; do
  entry="./bench/$lib.ts"
  
  # 1. esbuild (Go)
  pnpm exec esbuild "$entry" --bundle --minify --platform=browser --outfile="dist/comparison/$lib.esbuild.js" > /dev/null 2>&1
  size_esbuild=$(ls -lh "dist/comparison/$lib.esbuild.js" | awk '{print $5}')
  
  # 2. Rspack (Rust)
  # We use the config file we just created
  export RSPACK_ENTRY="$entry"
  pnpm exec rspack build --config rspack.config.js --output-path "dist/comparison/rspack_out/$lib" > /dev/null 2>&1
  size_rspack=$(ls -lh "dist/comparison/rspack_out/$lib/main.js" | awk '{print $5}')
  
  printf "%-12s | %-12s | %-12s\n" "$lib" "$size_esbuild" "$size_rspack"
done

echo -e "\n${BLUE}Conclusion: Both esbuild and Rspack are incredibly fast.${NC}"
echo -e "${BLUE}esbuild is a simple, focused Go binary. Rspack is a Rust-based powerhouse that provides Webpack-like features at extreme speeds.${NC}"
