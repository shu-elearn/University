#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { marked } from 'marked';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const root = path.resolve(__dirname, '..');
const postsDir = path.join(root, 'content', 'posts');
const outDir = path.join(root, 'posts');
if(!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

const baseUrl = 'https://shu-elearn.github.io/University';

const posts = [];
if (fs.existsSync(postsDir)) {
  for (const file of fs.readdirSync(postsDir)) {
    if (!file.endsWith('.md')) continue;
    const full = path.join(postsDir, file);
    const raw = fs.readFileSync(full, 'utf8');
    const { content, data } = matter(raw);
    const slug = file.replace(/\.md$/, '');
    const htmlBody = marked.parse(content);

    const pageHtml = `<!DOCTYPE html><html lang="zh-TW"><head><meta charset="UTF-8"><title>${escapeHtml(data.title)} | 合規成人內容</title><meta name="description" content="${escapeHtml(data.description || '')}"><link rel="canonical" href="${data.canonical}"><meta name="robots" content="index,follow"><meta name="viewport" content="width=device-width,initial-scale=1"><script>if(localStorage.getItem('adultAccepted')!=='true'){location.href='../age-gate.html';}</script><style>body{font-family:system-ui,Arial,sans-serif;max-width:840px;margin:2rem auto;padding:0 1.1rem;line-height:1.6;background:#0f0f10;color:#eee;}a{color:#3b82f6;}h1{font-size:1.7rem;margin:0 0 1rem;}article img{max-width:100%;border-radius:8px;}code{background:#1e1e24;padding:.2rem .4rem;border-radius:4px;font-size:.85rem;}blockquote{border-left:4px solid #3b82f6;padding:.5rem 1rem;background:#1c1c20;}footer{margin-top:2.5rem;font-size:.75rem;opacity:.6;text-align:center;}nav{margin-bottom:1.2rem;}nav a{margin-right:.8rem;font-size:.85rem;}</style><script type="application/ld+json">${JSON.stringify({
      "@context":"https://schema.org",
      "@type":"Article",
      "headline": data.title,
      "datePublished": data.pubDate,
      "dateModified": data.updatedDate || data.pubDate,
      "inLanguage":"zh-TW",
      "url": baseUrl + "/posts/" + slug + ".html",
      "keywords": (data.tags || []).join(',')
    })}</script></head><body><nav><a href="../index.html">主頁</a><a href="../friends.html" rel="nofollow">友站</a><a href="../legal/terms.html">條款</a></nav><article><h1>${escapeHtml(data.title)}</h1><div class="meta">發布：${data.pubDate} · 分類：${(data.tags||[]).join(', ')}</div>${htmlBody}</article><footer>© 2025 合規成人內容 · 僅限年滿 18 歲 · adultRating:${data.adultRating}</footer></body></html>`;

    const outFile = path.join(outDir, slug + '.html');
    fs.writeFileSync(outFile, pageHtml, 'utf8');
    posts.push({ slug, ...data });
  }
}

// Update sitemap with posts
const sitemapPath = path.join(root, 'sitemap.xml');
const staticUrls = [
  { loc: `${baseUrl}/index.html`, changefreq: 'weekly', priority: '1.0' },
  { loc: `${baseUrl}/legal/terms.html`, changefreq: 'monthly', priority: '0.5' },
  { loc: `${baseUrl}/legal/privacy.html`, changefreq: 'monthly', priority: '0.5' },
  { loc: `${baseUrl}/friends.html`, changefreq: 'weekly', priority: '0.4' }
];

const today = new Date().toISOString().split('T')[0];
const urls = [
  ...staticUrls.map(u => ({ ...u, lastmod: today })),
  ...posts.map(p => ({ loc: `${baseUrl}/posts/${p.slug}.html`, lastmod: p.updatedDate || p.pubDate, changefreq: 'monthly', priority: '0.6' }))
];

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`).join('\n')}\n</urlset>\n`;
fs.writeFileSync(sitemapPath, sitemapXml, 'utf8');

// Inject posts list into index.html placeholder (if marker exists)
const indexPath = path.join(root, 'index.html');
if (fs.existsSync(indexPath)) {
  let indexHtml = fs.readFileSync(indexPath, 'utf8');
  const markerStart = '<!-- POSTS-LIST-START -->';
  const markerEnd = '<!-- POSTS-LIST-END -->';
  if (!indexHtml.includes(markerStart)) {
    // append placeholder before footer
    indexHtml = indexHtml.replace('</main>', `${markerStart}\n${markerEnd}\n</main>`);
  }
  const listHtml = `<section><h2>最近文章</h2><ul style=\"list-style:none;padding:0;\">${posts.slice(0,10).map(p=>`<li style=\"margin:.4rem 0;\"><a href=\"posts/${p.slug}.html\">${escapeHtml(p.title)}</a> <span style=\"opacity:.5;font-size:.7rem;\">${p.pubDate}</span></li>`).join('')}</ul></section>`;
  indexHtml = indexHtml.replace(new RegExp(`${markerStart}[\s\S]*?${markerEnd}`), `${markerStart}\n${listHtml}\n${markerEnd}`);
  fs.writeFileSync(indexPath, indexHtml, 'utf8');
}

console.log(`已生成 ${posts.length} 篇文章，並更新 sitemap.xml。`);

function escapeHtml(str=''){return str.replace(/[&<>"']/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[s]));}
