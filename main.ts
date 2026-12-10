import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const botFolder = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outFolder = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const fileName = "POSTS.json";

try {
  // recursive mkdir succeeds even when the target folder is already present.
  mkdirSync(outFolder, { recursive: true });
  const contents = readFileSync(join(botFolder, fileName));
  let parsed;
  try {
    parsed = JSON.parse(contents.toString("utf8"));
  } catch {
    throw new Error("POSTS.json is not valid JSON");
  }
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("POSTS.json must be a JSON object");
  }
  const postsValue = parsed.posts;
  if (!Array.isArray(postsValue)) {
    throw new Error("POSTS.json must have a posts array");
  }
  if (postsValue.length < 1 || postsValue.length > 4) {
    throw new Error(`posts must have 1 to 4 entries, found ${postsValue.length}`);
  }
  if (!postsValue.every((entry) => typeof entry === "string")) {
    throw new Error("every posts entry must be a string");
  }
  writeFileSync(join(outFolder, fileName), contents);
  process.exitCode = 0;
} catch (issue) {
  const detail = issue instanceof Error ? issue.message : String(issue);
  console.error(`Could not copy ${fileName}: ${detail}`);
  // exitCode lets queued stderr drain before the process ends.
  process.exitCode = 1;
}
