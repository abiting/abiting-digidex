import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// 新版本部署後，舊頁面載入已不存在的分頁檔案時，自動重新整理一次（避免卡在 LOADING）
window.addEventListener("vite:preloadError", (e) => {
  e.preventDefault();
  const key = "dd-preload-reload";
  if (sessionStorage.getItem(key)) return;
  sessionStorage.setItem(key, "1");
  location.reload();
});

createRoot(document.getElementById("root")!).render(<App />);
