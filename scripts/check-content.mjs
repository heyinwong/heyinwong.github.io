#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const postsDir = path.resolve('src/content/posts');
const files = fs.readdirSync(postsDir).filter((f) => f.endsWith('.md'));

let errors = 0;
const titles = new Set();

for (const file of files) {
  const full = path.join(postsDir, file);
  const raw = fs.readFileSync(full, 'utf-8');
  const fm = raw.match(/^---\n([\s\S]*?)\n---/);
  if (!fm) {
    console.error(`[ERROR] ${file}: missing frontmatter`);
    errors++;
    continue;
  }
  const block = fm[1];
  const titleMatch = block.match(/^title:\s*["']?(.+?)["']?\s*$/m);
  const descMatch = block.match(/^description:\s*["']?(.*?)["']?\s*$/m);
  const pubMatch = block.match(/^published:\s*(\d{4}-\d{2}-\d{2})/m);
  const draftMatch = block.match(/^draft:\s*(true|false)/m);
  const isDraft = draftMatch?.[1] === 'true';

  if (!titleMatch) {
    console.error(`[ERROR] ${file}: missing title`);
    errors++;
  } else {
    const t = titleMatch[1].trim();
    if (titles.has(t)) {
      console.error(`[ERROR] ${file}: duplicate title "${t}"`);
      errors++;
    }
    titles.add(t);
  }

  if (!pubMatch) {
    console.error(`[ERROR] ${file}: missing or invalid published date (YYYY-MM-DD)`);
    errors++;
  }

  if (!isDraft && (!descMatch || !descMatch[1].trim())) {
    console.warn(`[WARN]  ${file}: published post has empty description`);
  }
}

if (errors > 0) {
  console.error(`Content check failed with ${errors} error(s).`);
  process.exit(1);
}

console.log(`Content check passed (${files.length} posts scanned).`);
