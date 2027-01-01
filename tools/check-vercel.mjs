// The root vercel.json is what Vercel reads, so its redirects must match content/data/redirects.json. Run with --write to copy them over.
import fs from 'node:fs';
const want = JSON.stringify({ $schema: 'https://openapi.vercel.sh/vercel.json', framework: null, installCommand: '', buildCommand: 'npm run check', outputDirectory: 'dist', cleanUrls: true, trailingSlash: false, redirects: JSON.parse(fs.readFileSync('content/data/redirects.json', 'utf8')) }, null, 2) + '\n';
if (process.argv.includes('--write')) fs.writeFileSync('vercel.json', want);
else if (fs.readFileSync('vercel.json', 'utf8') !== want) { console.error('vercel.json is out of date. Run: node tools/check-vercel.mjs --write'); process.exit(1); }
fs.rmSync('dist/vercel.json', { force: true });
