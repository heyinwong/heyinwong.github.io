#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
if (!args.length || args.includes('--help') || args.includes('-h')) {
  console.log(
    'Usage: pnpm new-photo "Title" [--tag Birds|Sydney|Film|Moments] [--location "Sydney"] [--image filename.jpg] [--camera "35mm"]'
  );
  process.exit(0);
}

let title = '';
let tag = 'Moments';
let location = 'Sydney';
let imageName = '';
let camera = '';

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--tag' && args[i + 1]) tag = args[++i];
  else if (args[i] === '--location' && args[i + 1]) location = args[++i];
  else if (args[i] === '--image' && args[i + 1]) imageName = args[++i];
  else if (args[i] === '--camera' && args[i + 1]) camera = args[++i];
  else if (!title) title = args[i];
}

const slug = title
  .toLowerCase()
  .replace(/[^a-z0-9\s-]/g, '')
  .trim()
  .replace(/\s+/g, '-')
  .slice(0, 80) || `photo-${Date.now()}`;

const today = new Date().toISOString().slice(0, 10);
const outDir = path.resolve('src/content/photos');
const outFile = path.join(outDir, `${slug}.md`);

if (fs.existsSync(outFile)) {
  console.error(`File already exists: ${outFile}`);
  process.exit(1);
}

const imageLine = imageName ? `image: "../../assets/photos/${imageName}"\n` : '';
const cameraLine = camera ? `camera: "${camera.replace(/"/g, '\\"')}"\n` : '';

const content = `---
title: "${title.replace(/"/g, '\\"')}"
caption: ""
date: ${today}
location: "${location.replace(/"/g, '\\"')}"
tag: "${tag}"
${imageLine}${cameraLine}aspect: "landscape"
---
`;

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(outFile, content, 'utf-8');
console.log(`Created ${path.relative(process.cwd(), outFile)}`);
if (imageName) {
  console.log(`Remember to place the photo at src/assets/photos/${imageName}`);
}
