import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

const KEY = "dd-theme";

function apply(light: boolean) {
  const h = document.documentElement;
  h.classList.toggle("light", light);
  const m = document.querySelector('meta[name="theme-color"]');
  if (m) m.setAttribute("content", light ? "#f3f7f8" : "#05090f");
}

export default function ThemeToggle() {
  const [light, setLight] = useState(() => document.documentElement.classList.contains("light"));
  useEffect(() => { apply(light); }, [light]);
  const toggle = () => {
    const v = !light;
    setLight(v);
    try { localStorage.setItem(KEY, v ? "light" : "dark"); } catch { /* ignore */ }
  };
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={light ? "切換為深色背景" : "切換為淡色背景"}
      title={light ? "切換為深色背景" : "切換為淡色背景"}
      className="mono ml-1 flex items-center gap-1.5 px-2 sm:px-2.5 py-2 text-xs tracking-widest shrink-0 border border-border text-muted-foreground hover:text-cyan-200 hover:border-cyan-400/50 transition-colors cut-sm whitespace-nowrap"
    >
      {light ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
      <span className="hidden sm:inline">{light ? "深色" : "淡色"}</span>
    </button>
  );
}
