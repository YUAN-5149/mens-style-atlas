# 男士穿搭圖鑑 · STYLE ATLAS

以使用者提供的帽T、毛衣、丹寧襯衫與工裝四張原圖，整理 20 套穿搭。

網站：https://YUAN-5149.github.io/mens-style-atlas/

## 功能
- 單品系列、風格、場合、色系篩選及關鍵字搜尋
- 穿搭詳情、單品清單、配色與完整原圖
- 收藏（localStorage，僅限當前瀏覽器，不跨裝置同步）
- 依目前篩選隨機選搭
- 響應式手機介面、鍵盤操作與減少動態效果設定

## 部署
純靜態 HTML/CSS/JavaScript，無建置流程與第三方執行依賴。
GitHub Pages 設定為 Deploy from a branch → main → / (root)。

## 更新內容
編輯 data.js 的 RAW。原圖放在 assets，對應 BOARDS；照片使用 CSS 顯示原圖中的各套造型，完整原圖保持不變。
場合、季節及搭配說明是依圖像整理的日常參考，不是品牌商品資訊。

## 本機預覽
在專案目錄執行 python -m http.server 4173，開啟 http://localhost:4173 。

圖片來自使用者提供之參考素材；本專案不另外授予圖片轉售或商用授權。
