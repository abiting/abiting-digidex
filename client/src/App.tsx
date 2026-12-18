import Layout from "@/components/Layout";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { lazy, Suspense } from "react";
import { Route, Router as WRouter, Switch } from "wouter";

const DexList = lazy(() => import("./pages/DexList"));
const DexDetail = lazy(() => import("./pages/DexDetail"));
const Compare = lazy(() => import("./pages/Compare"));
const Favorites = lazy(() => import("./pages/Favorites"));
const About = lazy(() => import("./pages/About"));

const ROUTER_BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

function Router() {
  return (
    <WRouter base={ROUTER_BASE}>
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
    </WRouter>
  );
}

export default function App() {
  return (
    <TooltipProvider>
      <Toaster />
      <Layout>
        <Router />
      </Layout>
    </TooltipProvider>
  );
}
