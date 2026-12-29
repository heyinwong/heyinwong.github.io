#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const postsRoot = path.resolve('src/content/posts');

function collectMarkdown(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...collectMarkdown(full));
    else if (entry.name.endsWith('.md')) results.push(full);
  }
  return results;
}

const files = collectMarkdown(postsRoot);
let errors = 0;
const seenByLang = { en: new Set(), zh: new Set() };

for (const full of files) {
  const rel = path.relative(postsRoot, full);
  const raw = fs.readFileSync(full, 'utf-8');
  const fm = raw.match(/^---\n([\s\S]*?)\n---/);
  if (!fm) {
    console.error(`[ERROR] ${rel}: missing frontmatter`);
    errors++;
    continue;
  }
  const block = fm[1];
  const titleMatch = block.match(/^title:\s*["']?(.+?)["']?\s*$/m);
  const descMatch = block.match(/^description:\s*["']?(.*?)["']?\s*$/m);
  const pubMatch = block.match(/^published:\s*(\d{4}-\d{2}-\d{2})/m);
  const langMatch = block.match(/^lang:\s*["']?(en|zh)["']?/m);
  const draftMatch = block.match(/^draft:\s*(true|false)/m);
  const lang = langMatch?.[1] || (rel.startsWith('zh' + path.sep) ? 'zh' : 'en');
  const isDraft = draftMatch?.[1] === 'true';

  if (!titleMatch) {
    console.error(`[ERROR] ${rel}: missing title`);
    errors++;
  } else {
    const t = titleMatch[1].trim();
    if (seenByLang[lang].has(t)) {
      console.error(`[ERROR] ${rel}: duplicate ${lang} title "${t}"`);
      errors++;
    }
    seenByLang[lang].add(t);
  }

  if (!pubMatch) {
    console.error(`[ERROR] ${rel}: missing or invalid published date (YYYY-MM-DD)`);
    errors++;
  }

  if (!isDraft && (!descMatch || !descMatch[1].trim())) {
    console.warn(`[WARN]  ${rel}: published post has empty description`);
  }
}

if (errors > 0) {
  console.error(`Content check failed with ${errors} error(s).`);
  process.exit(1);
}

console.log(`Content check passed (${files.length} posts scanned across EN & ZH).`);
