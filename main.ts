// Entry program for a make.fun boost-posts bounty (Node 22, standard library only).
// Reads POSTS.json from the repository root and writes the post list to the output directory.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '.';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function validate(posts: unknown): string[] {
  if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
    throw new Error('POSTS.json must list 1 to 4 posts');
  }
  const pattern = /^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/(\d+)$/;
  const seen = new Set<string>();
  let handle: string | null = null;
  for (const post of posts) {
    if (typeof post !== 'string') throw new Error('each post must be a URL string');
    const match = pattern.exec(post);
    if (!match) throw new Error(`not an X post URL: ${post}`);
    if (handle === null) handle = match[1].toLowerCase();
    if (match[1].toLowerCase() !== handle) throw new Error('all posts must be from one account');
    if (seen.has(match[2])) throw new Error(`duplicate post: ${post}`);
    seen.add(match[2]);
  }
  return posts as string[];
}

const raw = readFileSync(join(BOT_DIR, 'POSTS.json'), 'utf8');
const data = JSON.parse(raw);
const posts = validate(data.posts);

mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(join(OUTPUT_DIR, 'POSTS.json'), JSON.stringify({ posts }) + '\n');
writeFileSync(join(OUTPUT_DIR, 'entry.txt'), posts.join('\n') + '\n');
console.log(`wrote ${posts.length} posts`);
