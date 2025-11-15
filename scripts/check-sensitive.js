#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const postsDir = path.resolve(__dirname, '..', 'content', 'posts');

// 簡易敏感詞設定（可擴充）
const banned = [
  '未成年', '強迫', '暴力性', '亂倫', '獸交', '血腥', '仇恨', '侵害隱私'
];
const warn = [
  '露骨', '極度', '羞辱'
];

let hasError = false;
let hasWarn = false;

function scanFile(fp){
  const content = fs.readFileSync(fp,'utf8');
  for(const b of banned){
    if(content.includes(b)){
      console.error(`禁止詞彙出現在 ${path.basename(fp)} -> ${b}`);
      hasError = true;
    }
  }
  for(const w of warn){
    if(content.includes(w)){
      console.warn(`警示詞彙出現在 ${path.basename(fp)} -> ${w}`);
      hasWarn = true;
    }
  }
}

if(fs.existsSync(postsDir)){
  const files = fs.readdirSync(postsDir).filter(f=>f.endsWith('.md'));
  for(const f of files) scanFile(path.join(postsDir,f));
}

if(hasError){
  console.error('敏感詞檢測失敗，請修正後再提交。');
  process.exit(2);
}
if(hasWarn){
  console.warn('存在警示詞彙，請審核是否需要調整。');
}
console.log('敏感詞檢測完成。');
