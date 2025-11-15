#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const postsDir = path.resolve(__dirname, '..', 'content', 'posts');
if (!fs.existsSync(postsDir)) fs.mkdirSync(postsDir, { recursive: true });

// Args parsing
const args = process.argv.slice(2);
const argMap = {};
for (const a of args) {
  const [k,v] = a.split('=');
  if(k && v) argMap[k.replace(/^--/, '')] = v;
}

const title = argMap.title || '未命名文章';
const slug = (argMap.slug || title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,''));
const description = argMap.description || '文章簡述（請填寫 120~155 字 SEO 摘要）';
const tags = (argMap.tags || '').split(',').filter(Boolean);
const adultRating = argMap.adultRating || 'general'; // general | soft | intense
const now = new Date().toISOString().split('T')[0];

const filePath = path.join(postsDir, `${slug}.md`);
if (fs.existsSync(filePath)) {
  console.error('檔案已存在:', filePath);
  process.exit(1);
}

const template = `---\ntitle: "${title}"\ndescription: "${description}"\npubDate: "${now}"\nupdatedDate: "${now}"\ntags: [${tags.map(t=>`"${t.trim()}"`).join(', ')}]\nadultRating: "${adultRating}"\ncanonical: "https://shu-elearn.github.io/University/posts/${slug}.html"\n---\n\n# ${title}\n\n> 文章導言：請撰寫 1~2 段，符合合規與倫理，不含未成年/強迫/暴力/仇恨元素。\n\n## 區段標題\n\n主要內容……\n\n## 結尾\n\n可加入合規聲明與友站連結（nofollow）。\n`;

fs.writeFileSync(filePath, template, 'utf8');
console.log('已建立文章 Markdown：', filePath);
