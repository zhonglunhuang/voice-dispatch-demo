# 語令 · VoiceDispatch — Typeless × RAG 概念 demo

純前端靜態頁。給老闆按按看「語音 → 自動調度個人知識庫 → 推送給對方」的概念。

## 重要：兩種執行模式（已自動切換）

| 環境 | 解析方式 | 右上角標示 |
|---|---|---|
| Claude.ai artifact 內 | 真・即時呼叫 `claude-sonnet-4-6` | 🟢 AI 即時解析 |
| **GitHub Pages（靜態）** | 內建離線示範引擎（純 JS 比對） | 🟠 離線示範模式 |

> 為什麼靜態頁要 fallback？因為直接在公開頁面呼叫 Anthropic API 需要金鑰，
> 把金鑰放進公開靜態頁是資安風險，且會被 CORS / 401 擋下。
> 所以靜態頁改用內建引擎，一樣會去贅字、模糊比對代號、認收件人、選檔，**保證不開天窗**。

---

## 發佈到 GitHub Pages

### 方法 A — 不用終端機（最快，網頁拖放）
1. 到 GitHub → **New repository**（例：`voice-dispatch-demo`），設 Public。
2. 進 repo → **Add file → Upload files**，把 `index.html`（和 `.nojekyll`）拖進去 → Commit。
3. **Settings → Pages**：Source 選 `Deploy from a branch`，Branch 選 `main` / `/ (root)` → Save。
4. 等 1～2 分鐘，頁面網址會長這樣：
   `https://<你的帳號>.github.io/voice-dispatch-demo/`

### 方法 B — 用終端機（git CLI）
```bash
# 先在 GitHub 網站建好一個空 repo，拿到它的網址，然後：
cd 這個資料夾
git init
git add index.html .nojekyll README.md
git commit -m "voice dispatch demo"
git branch -M main
git remote add origin https://github.com/<你的帳號>/voice-dispatch-demo.git
git push -u origin main
# 再到 Settings → Pages 啟用 main / root（同方法 A 第 3 步）
```

> 我（Claude）無法替你登入 GitHub 或代填帳密 / token，所以最後這一步 push 需要你自己在
> 你已登入的環境執行；上面指令貼上去即可。

---

## 檔案
- `index.html` — demo 本體（含離線引擎）
- `.nojekyll` — 告訴 GitHub Pages 不要用 Jekyll 處理，直接吐靜態檔
- `test_engine.js` — 離線引擎的 node 測試（已驗證 12 項全過，部署不需要它）

## 下一步（正式版要接的東西）
- 把 `DB` 換成真實檔案來源：Google Drive / Notion / 公司檔案庫的檢索 API
- 推送前的人工確認、權限檢查（避免口誤直接寄出）
- 觸發邊界：講完整句才檢索 vs 偵測到代號即時跳候選
