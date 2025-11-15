# University 成人主站 (shu-elearn / University)

本專案為成人內容主頁骨架，採取合規與最小可索引策略，僅索引合法、無未成年/暴力/強迫成分的敘事或評論類文章。

## 目標
- 提供合規成人內容展示框架
- 使用 Age Gate 避免未成年瀏覽
- 僅索引允許頁面，隔離低價值/敏感素材
- 友站連結頁（nofollow / sponsored）

## 結構
```
University/
  index.html            # 主頁（需 age gate 驗證）
  age-gate.html         # 年齡驗證入口 (noindex)
  robots.txt            # 爬蟲規則
  sitemap.xml           # 基礎 sitemap（後續自動生成）
  legal/
    terms.html          # 使用條款與成人告知
    privacy.html        # 隱私政策
  content/              # 未來 Markdown 轉換後的文章目錄
  scripts/              # 生成腳本（new:post 等）
  friends.html          # 友站連結頁（rel=nofollow）
```

## Age Gate 流程
1. 使用者進入 `index.html` → 若 `adultAccepted` localStorage 不存在 → 導向 `age-gate.html`。
2. 使用者在 Age Gate 按「我已年滿 18 歲」 → 設定 `adultAccepted=true` → 重導回主頁。
3. 搜尋引擎可直接訪問主頁內容（避免整站被警告遮蔽），Age Gate 頁面標記 `noindex`。

## 合規守則（摘要）
- 禁止：未成年人、強迫、暴力性行為、仇恨羞辱、血腥結合性行為。
- 僅允許：自願成人間合法內容的文字描述或評論。
- 若有媒體素材，須確保來源合法且不侵害隱私。

## 待辦
請參考根目錄任務清單（由協作助手維護）。

## 後續
- 加入自動 sitemap 生成腳本
- Markdown 內容模板 + new:post 腳本
- GA4 / GSC 設定與分流事件追蹤

---
本 README 為初版，後續將持續更新。