// Gives every image its natural width and height, so nothing on the page moves while photos load.
import fs from 'node:fs';
import path from 'node:path';
const seen = new Map();
function dims(f) {
  const b = fs.readFileSync(f);
  if (f.endsWith('.svg')) { const s = b.toString('utf8', 0, 3000), v = s.match(/viewBox="[\d.-]+ [\d.-]+ ([\d.]+) ([\d.]+)"/), w = s.match(/<svg[^>]*\swidth="([\d.]+)/), h = s.match(/<svg[^>]*\sheight="([\d.]+)/); return v ? [v[1], v[2]] : w && h ? [w[1], h[1]] : null; }
  if (b.toString('latin1', 1, 4) === 'PNG') return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b.toString('latin1', 8, 12) === 'WEBP') {
    const k = b.toString('latin1', 12, 16);
    if (k === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
    if (k === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
    if (k === 'VP8L') { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; }
  }
  if (b[0] === 0xff) for (let i = 2; i < b.length;) { if (b[i] !== 0xff) break; const m = b[i + 1]; if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + b.readUInt16BE(i + 2); }
  return null;
}
export function sizeImages(html, out) {
  return html.replace(/<img (?![^>]*\swidth=)[^>]*?src="(\/[^"]+)"[^>]*>/g, (tag, src) => {
    if (!seen.has(src)) { const f = path.join(out, decodeURI(src)); seen.set(src, fs.existsSync(f) ? dims(f) : null); }
    const d = seen.get(src); return d ? tag.replace('<img ', `<img data-d width="${Math.round(d[0])}" height="${Math.round(d[1])}" `) : tag;
  });
}
