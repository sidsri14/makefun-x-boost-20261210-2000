// makefun-x-boost-20261210-2000 — entry program for make.fun's
// boost-x-daily-20261210-2000 bounty (Node 22+, standard library only).
//
// The four X posts listed in POSTS.json are the scored entry. This program's
// only job is to copy that file from the bot directory to the output directory
// and exit 0 on success. Nothing it writes is scored: the house reads
// POSTS.json from the repository and the posts themselves from X.
//
// Locally, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand in for /bot and /output:
//   MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const source = join(botDir, 'POSTS.json');
const destination = join(outputDir, 'POSTS.json');

try {
  // Validate before writing anything to the output directory: POSTS.json must
  // parse as JSON with a "posts" array of 1 to 4 URL strings.
  const parsed: unknown = JSON.parse(readFileSync(source, 'utf8'));
  const posts = (parsed as { posts?: unknown })?.posts;
  if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4 ||
      !posts.every((post: unknown) => typeof post === 'string')) {
    throw new Error('POSTS.json must contain a "posts" array of 1 to 4 URL strings');
  }

  mkdirSync(outputDir, { recursive: true });
  copyFileSync(source, destination);
  console.log(`Copied ${source} to ${destination}`);
} catch (err) {
  const message = err instanceof Error ? err.message : String(err);
  console.error(`Could not copy POSTS.json from ${botDir} to ${outputDir}: ${message}`);
  process.exit(1);
}
