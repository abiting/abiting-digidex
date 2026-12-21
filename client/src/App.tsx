import Layout from "@/components/Layout";
import { PersonalityDialogProvider } from "@/components/PersonalityDialog";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { lazy, Suspense } from "react";
import { Route, Router as WRouter, Switch, type BaseLocationHook } from "wouter";
import { useBrowserLocation } from "wouter/use-browser-location";

const DexList = lazy(() => import("./pages/DexList"));
const DexDetail = lazy(() => import("./pages/DexDetail"));
const Compare = lazy(() => import("./pages/Compare"));
const Favorites = lazy(() => import("./pages/Favorites"));
const About = lazy(() => import("./pages/About"));

const ROUTER_BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

// GitHub Pages 的預先產生頁面是目錄式（/dex/<slug>/），站內導航一律帶尾斜線，
// 讓網址列與 canonical 一致，重新整理也不會多跳一次 301。
export function trail(to: string): string {
  if (typeof to !== "string" || !to.startsWith("/")) return to;
  const m = to.match(/^([^?#]*)(.*)$/);
  if (!m) return to;
  const [, path, rest] = m;
  if (path === "" || path === "/" || path.endsWith("/") || /\.[a-z0-9]+$/i.test(path)) return to;
  return path + "/" + rest;
}

const useTrailingSlash: BaseLocationHook = () => {
  const [loc, nav] = useBrowserLocation();
  return [
    loc,
    (to: string, ...args: unknown[]) =>
      (nav as (...a: unknown[]) => unknown)(typeof to === "string" ? trail(to) : to, ...args),
  ] as ReturnType<BaseLocationHook>;
};

function Routes() {
  return (
    <Suspense fallback={<div className="container py-20 mono text-cyan-300 text-sm">&gt; LOADING ...</div>}>
      <Switch>
        <Route path="/" component={DexList} />
        <Route path="/dex/:slug" component={DexDetail} />
        <Route path="/compare" component={Compare} />
        <Route path="/favorites" component={Favorites} />
        <Route path="/about" component={About} />
        <Route path="/404" component={NotFound} />
        <Route component={NotFound} />
      </Switch>
    </Suspense>
  );
}

export default function App() {
  return (
    <TooltipProvider>
      <Toaster />
      <WRouter base={ROUTER_BASE} hook={useTrailingSlash} hrefs={(h) => trail(h)}>
        <PersonalityDialogProvider>
          <Layout>
            <Routes />
          </Layout>
        </PersonalityDialogProvider>
      </WRouter>
    </TooltipProvider>
  );
}
