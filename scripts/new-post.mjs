#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
if (!args.length || args.includes('--help') || args.includes('-h')) {
  console.log(
    'Usage: pnpm new-post "Post Title" [--category Tech|Essays|Notes] [--lang en|zh] [--slug custom-slug] [--draft]'
  );
  process.exit(0);
}

let title = '';
let category = 'Tech';
let lang = 'en';
let customSlug = '';
let draft = false;

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--category' && args[i + 1]) category = args[++i];
  else if (args[i] === '--lang' && args[i + 1]) lang = args[++i];
  else if (args[i] === '--slug' && args[i + 1]) customSlug = args[++i];
  else if (args[i] === '--draft') draft = true;
  else if (!title) title = args[i];
}

if (!['Tech', 'Essays', 'Notes'].includes(category)) {
  console.error(`Invalid category "${category}". Use Tech, Essays, or Notes.`);
  process.exit(1);
}
if (!['en', 'zh'].includes(lang)) {
  console.error(`Invalid lang "${lang}". Use en or zh.`);
  process.exit(1);
}

const slug =
  customSlug ||
  title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 80) ||
  `post-${Date.now()}`;

const today = new Date().toISOString().slice(0, 10);
const outDir = lang === 'zh' ? path.resolve('src/content/posts/zh') : path.resolve('src/content/posts');
const outFile = path.join(outDir, `${slug}.md`);

if (fs.existsSync(outFile)) {
  console.error(`File already exists: ${outFile}`);
  process.exit(1);
}

const content = `---
title: "${title.replace(/"/g, '\\"')}"
description: ""
published: ${today}
category: "${category}"
lang: "${lang}"
tags: []
draft: ${draft}
---

${lang === 'zh' ? '正文写在这里。' : 'Write here.'}
`;

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(outFile, content, 'utf-8');
console.log(`Created ${path.relative(process.cwd(), outFile)}`);
