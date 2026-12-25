# 島嶼相談所（Island Sanctuary）

> 在這座島上，你並不孤單。提供匿名樹洞、心情動態板與解憂急救包的溫柔情緒棲息地。

## 核心功能

- **心情動態板（Mood Board）**：瀏覽與搜尋匿名心情貼文，支援標籤篩選（`#分組焦慮`、`#訊息已讀`、`#社交疲勞`、`#其他`）、排序切換（最新／熱門）、共鳴愛心與匿名回覆抽屜。
- **匿名樹洞（Anonymous Tree Hole）**：撰寫當下心事並選擇主題標籤，支援草稿保存與續寫、寫給未來的信封、燃燒宣洩動畫，以及發布至心情動態板（可設定是否開放回覆）。
- **解憂急救包（First Aid Kit）**：內建認知轉念提示卡、木魚靜心點擊（含 Web Audio 音效與次數紀錄）與簡易著陸練習（Grounding Steps）。

## 技術棧

- **框架與語言**：React 19、TypeScript 7
- **建置工具**：Vite 8
- **樣式**：Tailwind CSS v4（`@tailwindcss/vite`）
- **圖示**：Lucide React
- **資料儲存**：瀏覽器 `localStorage`（純前端，無需後端資料庫）

## 專案結構

```text
mood/
├── .github/
│   └── workflows/
│       └── deploy.yml          # GitHub Pages 自動部署工作流程
├── design/                     # 設計參考檔
├── src/
│   ├── assets/images/          # 匿名動物頭像素材
│   ├── components/             # UI 元件（AppShell、Avatar、三個主視圖）
│   ├── data/islandData.ts      # 預設貼文、頭像資源引用、提示卡與常數
│   ├── types/island.ts         # TypeScript 型別定義
│   ├── utils/storage.ts        # localStorage 讀寫與資料正規化工具
│   ├── App.tsx                 # 主應用狀態管理與視圖切換
│   ├── index.css               # Tailwind v4 主題變數與動畫
│   └── main.tsx                # 應用進入點
├── .env.example                # 環境變數範例檔（切勿提交真實金鑰）
├── .gitignore                  # Git 忽略規則
├── index.html                  # HTML 入口
├── package.json                # 套件設定與腳本指令
├── tsconfig.json               # TypeScript 設定
└── vite.config.ts              # Vite 設定（支援 VITE_BASE_PATH 子路徑部署）
```

## 本機開發與啟動

### 環境需求

- Node.js `>=20.19.0`（或 `>=22.12.0`）
- npm

### 安裝與啟動步驟

```bash
# 1. 安裝依賴套件
npm install

# 2. 啟動開發伺服器（預設 http://localhost:3000）
npm run dev
```

若要使用鎖定版本重現 CI 環境，可改用：

```bash
npm ci
```

### 常用 npm 指令

| 指令 | 說明 |
| --- | --- |
| `npm run dev` | 啟動 Vite 開發伺服器（連接埠 `3000`，支援區域網路預覽） |
| `npm run build` | 建置正式版靜態檔案至 `dist/` |
| `npm run preview` | 本機預覽 `dist/` 建置結果（連接埠 `4173`） |
| `npm run typecheck` | 執行 TypeScript 型別檢查（`tsc --noEmit`） |
| `npm run lint` | 執行 TypeScript 型別檢查（與 `typecheck` 相容） |
| `npm run clean` | 跨平台清除 `dist/` 建置目錄 |

## 部署至 GitHub Pages（GitHub Actions）

本專案已設定 [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)，推送至 `main` 分支時會自動建置並部署至 GitHub Pages。

### 首次啟用步驟

1. 將專案變更 commit 並 push 到 GitHub 的 `main` 分支。
2. 前往 GitHub 儲存庫的 **Settings → Pages**。
3. 在 **Build and deployment → Source** 下拉選單選擇 **GitHub Actions**。
4. 等待 **Actions** 頁籤中的 `Deploy to GitHub Pages` 工作流程執行完成。
5. 部署完成後，即可透過 `https://tingting6664.github.io/mood/` 瀏覽網站。

### 工作流程說明

- **觸發條件**：推送到 `main` 分支（`push`），或於 GitHub Actions 頁面手動觸發（`workflow_dispatch`）。
- **建置流程（`build` job）**：
  1. 檢出程式碼（`actions/checkout@v4`）
  2. 安裝 Node.js 22 並啟用 npm 快取（`actions/setup-node@v4`）
  3. 執行 `npm ci` 安裝鎖定依賴
  4. 執行 `npm run typecheck` 確認無型別錯誤
  5. 透過 `actions/configure-pages@v5` 取得部署的 `base_path`
  6. 以 `VITE_BASE_PATH="${{ steps.pages.outputs.base_path }}/"` 執行 `npm run build`，自動相容專案子路徑（`/mood/`）與自訂網域（`/`）
  7. 上傳 `./dist` 為 Pages Artifact（`actions/upload-pages-artifact@v3`）
- **部署流程（`deploy` job）**：透過 `actions/deploy-pages@v4` 發佈至 `github-pages` 環境。

## `.gitignore` 防護範圍

[`.gitignore`](.gitignore) 已涵蓋以下項目，避免誤傳不必要的檔案與機密資訊：

- **依賴套件**：`node_modules/`、`.pnp*`、`.yarn/*`（保留插件與設定）
- **建置產物**：`dist/`、`dist-ssr/`、`build/`、`out/`、`.vite/`、`*.tsbuildinfo`
- **記錄與測試報告**：`*.log`、`npm-debug.log*`、`yarn-*.log*`、`pnpm-debug.log*`、`coverage/`、`.nyc_output/`、`playwright-report/`、`test-results/`
- **環境變數與隱私金鑰**：`.env`、`.env.*`、`.env*.local`（保留 `.env.example`）、`*.pem`、`*.key`、`*.crt`、`*.cer`、`*.p12`、`*.pfx`、`secrets/`、`.secrets/`、`credentials.json`、`service-account*.json`
- **暫存與快取**：`*.tmp`、`*.temp`、`*.bak`、`*.swp`、`*.swo`、`*~`、`.cache/`、`.parcel-cache/`、`.turbo/`、`.eslintcache`
- **作業系統與編輯器**：`.DS_Store`、`._*`、`Thumbs.db`、`Desktop.ini`、`.idea/`、`.vscode/*`（保留 `extensions.json` 與 `settings.json`）、`*.local`
- **部署平台本機狀態**：`.vercel/`、`.netlify/`、`.firebase/`、`.wrangler/`

## 環境變數與資料隱私提醒

- `.env.example` 僅保留作範例參考；**目前專案為純前端應用，無需設定任何 API 金鑰即可完整運作**。
- 所有心情貼文、草稿、未來信與木魚計數皆儲存於使用者的瀏覽器 `localStorage`，不會上傳至遠端伺服器。
- 若未來新增後端 API 或金鑰，請填入本機 `.env`（已被 `.gitignore` 忽略），並改以 GitHub Secrets 管理 CI/CD 金鑰，切勿將真實金鑰提交至版控。

## 操作紀錄

### 2026-12-25 專案環境整理與部署建置

1. **整理並更新 [`package.json`](package.json)**
   - 將專案名稱更新為 `island-sanctuary`，版本設為 `1.0.0`，並補上專案描述與 `engines`（`node >=20.19.0`）。
   - 移除原本由範本帶入且程式碼未使用的依賴套件（`@google/genai`、`express`、`dotenv`、`@types/express`、`autoprefixer`、`esbuild`、`tsx`），保留前端實際使用套件，使安裝更精簡且零資安弱點。
   - 新增 `typecheck` 指令，並將 `clean` 改寫為使用 Node `fs.rmSync` 的跨平台指令（相容 Windows / macOS / Linux）。
   - 執行 `npm install` 產生 `package-lock.json`（新增 44 個套件、0 個漏洞）。

2. **修正子路徑部署與建置警告**
   - 於 [`vite.config.ts`](vite.config.ts) 加入 `base: process.env.VITE_BASE_PATH || '/'`，支援本機 `/` 開發與 GitHub Pages `/mood/` 子路徑部署。
   - 將 `vite.config.ts` 中的 `__dirname` 改為 `import.meta.dirname`，消除 Vite 8 的 `configLoader: 'native'` 相容性警告。
   - 將 [`src/data/islandData.ts`](src/data/islandData.ts) 中的 3 張頭像圖片由寫死的根路徑字串 `/src/assets/images/...` 改為 ES Module Import，確保建置後自動加上 content hash 與正確的 `base` 路徑，避免部署至 GitHub Pages 子路徑時破圖。

3. **建立 GitHub Actions 自動部署流程**
   - 新增 [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)，整合 `npm ci`、型別檢查、自動偵測 `base_path` 的 Vite 建置與 GitHub Pages 部署。

4. **強化 [`.gitignore`](.gitignore)**
   - 補充完整規則以排除依賴目錄、建置產物、暫存快取、記錄檔、測試報告、作業系統／編輯器雜檔、部署平台狀態與環境變數／金鑰隱私檔（僅保留 `.env.example`）。

5. **完成驗證與文件撰寫**
   - 通過 `npm run typecheck` 型別檢查。
   - 通過 `npm run clean`、`VITE_BASE_PATH=/mood/ npm run build`（確認 HTML 與 JS 內資源路徑皆正確帶入 `/mood/assets/...`）以及預設 `npm run build`（零警告）。
   - 確認 `npm run dev` 開發伺服器可正常啟動並回應 HTTP 200。
   - 撰寫本 `README.md` 記錄啟動、部署與所有調整細節。
