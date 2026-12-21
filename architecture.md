# 架構與設計

## 架構
- 靜態網站（Vite + React 19 + Tailwind 4 + wouter），無伺服器、無資料庫。
- 資料：`client/src/data/digimon.json`（建置時由拆包資料清洗產生），由 `client/src/lib/data.ts` 載入並推導：
  `FROM`（反向索引）、`ancestors`、`descendants`、`terminalForms`、`buildTree`、`pathsTo`。
- 圖片：`client/public/digimon/{slug}.webp`（256px，透明背景；早期為 220px 遊戲小圖縮圖，現逐步換成 256px 原圖，可用 scripts/import-icons.py 匯入）。
- 本機狀態：`lib/store.ts` 以 `useSyncExternalStore` + localStorage 實作收藏、比較清單。
- 路由：`/`、`/dex/:slug`、`/compare`、`/favorites`、`/about`；各頁面 lazy load。

## 進化資料清洗
- 解析 Digimondex 的「Digivolves into / from」列，條件拆成結構化 `Req`（rank/stat/talent/bonds/dna/mode/item）。
- DNA 合體進化、模式變化中的英文名會對應到中文名。
- 幼年期沒有屬性，以「無屬性」顯示。

## Design
- **Design Movement**：Cyberpunk 終端機／HUD（head-up display），延伸 Digimondex 的「Midnight Dawn Terminal」概念，但更強調資料掃描與儀表感。
- **Core Principles**：資料優先（數字、條件永遠清楚可讀）；掃描感（格線、掃描線、邊角框）；不對稱資訊布局（左篩選、右資料）；霓虹只用於強調。
- **Color Philosophy**：近黑藍底（#05090f）代表終端機，青色 #35e6ff 是「已解析」的資料，洋紅 #ff3fd8 用於「注意／條件」，屬性色（疫苗青、資料綠、病毒洋紅、自由琥珀、可變紫）。
- **Layout Paradigm**：頁首為 HUD 導覽列，左側固定篩選面板、右側卡片格；詳情頁「左來源 → 本體 → 右進化」三欄，符合閱讀順序。
- **Signature Elements**：邊角括號面板（panel::before/after）；斜切邊（cut）；標題故障（glitch）文字。
- **Interaction Philosophy**：hover 即預覽原文條件；點卡片即導航；比較／收藏在卡片上直接操作。
- **Animation**：掃描線緩慢向下移動、標題偶發 glitch，其餘皆無動畫以保持資訊清晰；尊重 prefers-reduced-motion。
- **Typography System**：Chakra Petch（顯示標題）＋ Share Tech Mono（代碼、編號、條件）＋ Noto Sans TC（中文內文）。
- **Brand Essence**：給繁體中文玩家的時空異客進化規劃圖鑑；冷靜、精確、終端感。
  - 2026-12-19：共 32 隻（24 隻 DLC 全數＋9 隻非 DLC 的官方立繪圖）暫時改為「IMAGE PENDING」替代圖，待 Digimondex 更新後換回：aegiochusmon-holy、agumon-yuki-no-kizuna、banchogolemon、gallantmon-x-antibody、omnimon-alter-b、omnimon-alter-s、omnimon-mm-merciful-mode、omnimon-x-antibody、gabumon-yujo-no-kizuna、ulforceveedramon-x-antibody、unimon、weregarurumon-black
- **Brand Voice**：「> FIELD GUIDE LOADED」式的狀態訊息。
- **Signature Brand Color**：時空青 #35e6ff。
- **Wordmark & Logo**：雙層菱形框內「D」，青＋洋紅描邊（assets/images/icon.png）。

## 待辦：元素抗性（暫緩）

使用者有時間時會截 Grindosaur「Elemental Resistances」給我（每隻 11 種元素：Fire/Water/Plant/Ice/Electricity/Earth/Steel/Wind/Light/Dark/Null，狀態：雙圈＝無效、圈＝抗性、橫線＝普通、紅三角＝弱點、紅叉＝致命弱點）。
DAPI 沒有此資料；GitHub 公開資料集也沒有。收到截圖後在 digimon.json 加 resist 欄位，並在 DexDetail 顯示；缺資料的標「資料待補」。
