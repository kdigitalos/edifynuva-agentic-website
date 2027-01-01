// Turns a finished page into plain Markdown: same words, no menus, forms or scripts.
const ents = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ', middot: '·' };
const dec = (s) => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&([a-z]+);/g, (m, n) => ents[n] ?? m);
const strip = (s) => dec(s.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').replace(/ ([,.;:?)])/g, '$1').trim();

export function toMarkdown(html, { title, url, description }) {
  const origin = new URL(url).origin;
  let h = html.slice(html.indexOf('<main id="main">'), html.indexOf('</main>'));
  h = h.replace(/<(script|style|svg|form|dialog|button|select|noscript|video|iframe)\b[\s\S]*?<\/\1>/g, ' ').replace(/<nav\b[\s\S]*?<\/nav>/g, ' ').replace(/<div class="kb-f"[\s\S]*?<\/div>/g, ' ').replace(/<a\b[^>]*href="#apply"[^>]*>[\s\S]*?<\/a>/g, ' ').replace(/<img\b[^>]*\balt="([^"]+)"[^>]*>(?=\s*<\/(?:li|span|a)>)/g, ' $1 ').replace(/<(img|input|source|br|hr)\b[^>]*>/g, ' ');
  h = h.replace(/<table[\s\S]*?<\/table>/g, (t) => {
    const rows = [...t.matchAll(/<tr[\s\S]*?<\/tr>/g)].map((r) => [...r[0].matchAll(/<t[hd]\b[^>]*>([\s\S]*?)<\/t[hd]>/g)].map((c) => link(c[1]).replace(/\|/g, '/') || ' '));
    if (!rows.length) return ' ';
    return `\n\n| ${rows[0].join(' | ')} |\n|${rows[0].map(() => '---').join('|')}|\n${rows.slice(1).map((r) => `| ${r.join(' | ')} |`).join('\n')}\n\n`;
  });
  function link(s) {
    return strip(s.replace(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g, (_, u, x) => (/^(#|tel:|mailto:)/.test(u) ? strip(x) : ` [${strip(x)}](${u.startsWith('/') ? origin + u : u}) `)));
  }
  // cards and rows: one link holding a title and its text
  h = h.replace(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g, (m, u, x) => {
    const row = /^<a[^>]*class="row/.test(m) ? '\n- ' : ' ';
    if (/^(#|tel:|mailto:)/.test(u)) return ` ${strip(x)} `;
    const b = x.match(/<b\b[^>]*>([\s\S]*?)<\/b>/), t = strip(b ? b[1] : x), rest = b ? strip(x.replace(b[0], ' ')) : '';
    return t ? `${row}[${t}](${u.startsWith('/') ? origin + u : u})${rest ? `: ${rest}` : ''}${row === ' ' ? ' ' : '\n'}` : ' ';
  });
  h = h.replace(/<h([1-4])\b[^>]*>([\s\S]*?)<\/h\1>/g, (_, n, x) => `\n\n${'#'.repeat(+n)} ${strip(x)}\n\n`)
    .replace(/<li\b[^>]*>/g, '\n- ').replace(/<\/li>/g, '\n\u0001\n').replace(/<dt\b[^>]*>([\s\S]*?)<\/dt>/g, (_, x) => `\n- **${strip(x)}:** `)
    .replace(/<\/b>\s*<span/g, ': <span').replace(/<\/(p|li|ul|ol|dl|div|section|figure|blockquote|summary|details|article|aside|dd)>/g, '\n').replace(/<(p|section|ul|ol|blockquote|article)\b[^>]*>/g, '\n');
  const out = [];
  for (let l of dec(h.replace(/<[^>]+>/g, ' ')).split('\n')) {
    l = l.replace(/[ \t]+/g, ' ').replace(/ ([,.;?)])/g, '$1').replace(/ : /g, ': ').replace(/\( \[/g, '([').trim();
    if (l === '\u0001') { while (out.length && (out[out.length - 1] === '' || out[out.length - 1] === '-')) out.pop(); continue; }
    if (l === '-' || l === ':') { if (l === '-') out.push('-'); continue; }
    if (!l) { if (out.length && out[out.length - 1] !== '') out.push(''); continue; }
    // a bullet whose text starts on the next line
    let k = out.length - 1; while (k >= 0 && out[k] === '') k--;
    if (k >= 0 && out[k] === '-') { out.length = k; out.push(/^#+ /.test(l) ? `- **${l.replace(/^#+ /, '')}**` : `- ${l}`); continue; }
    out.push(l);
  }
  const body = out.filter((x) => x !== '-').join('\n').replace(/\n{3,}/g, '\n\n').replace(/\n\n(?=- )/g, '\n').trim();
  return `---\ntitle: ${title}\nurl: ${url}\ndescription: ${description}\n---\n\n${body}\n`;
}
