import { MonCard } from "@/components/MonCard";
import { BY_SLUG } from "@/lib/data";
import { compareStore, favStore, useFav } from "@/lib/store";
import { Link } from "wouter";

export default function Favorites() {
  const slugs = useFav();
  const list = slugs.map(s => BY_SLUG[s]).filter(Boolean);
  return (
    <div className="container py-8 md:py-10">
      <p className="mono text-[11px] tracking-[0.25em] text-fuchsia-300 mb-2">&gt; MODULE // FAVORITES</p>
      <h1 className="display text-3xl md:text-5xl font-bold text-cyan-50">我的收藏</h1>
      <p className="text-sm text-muted-foreground mt-2">收藏清單只存在這台裝置的瀏覽器中，共 <span className="text-cyan-200 mono">{list.length}</span> 隻。</p>

      {list.length === 0 ? (
        <div className="panel p-10 text-center mt-6">
          <p className="mono text-cyan-200">NO DATA</p>
          <p className="text-sm text-muted-foreground mt-2">在任一數碼獸卡片上按「☆ 收藏」就會出現在這裡。</p>
          <Link href="/" className="inline-block mt-4 mono text-xs text-cyan-300 border border-cyan-400/40 px-3 py-2 cut-sm">前往圖鑑</Link>
        </div>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3 mt-6">
            {list.map(m => <MonCard key={m.slug} m={m} />)}
          </div>
          <div className="flex gap-2 mt-6 flex-wrap">
            <button type="button" onClick={() => { list.forEach(m => compareStore.add(m.slug)); }} className="mono text-xs px-3 py-2 border border-border text-muted-foreground hover:text-cyan-200 hover:border-cyan-400/50 cut-sm">加入比較（最多 4 隻）</button>
            <button type="button" onClick={() => favStore.clear()} className="mono text-xs px-3 py-2 border border-border text-muted-foreground hover:text-fuchsia-300 hover:border-fuchsia-400/50 cut-sm">清空收藏</button>
          </div>
        </>
      )}
    </div>
  );
}
