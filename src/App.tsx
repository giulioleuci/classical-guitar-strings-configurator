import { useEffect, useRef } from 'react';
import { BookOpen, Bookmark, Compass, Database, SlidersHorizontal, WifiOff } from 'lucide-react';
import '@fontsource-variable/archivo/wdth.css';
import { useOnlineStatus } from '@/hooks/use-online-status';
import { useRoute, href } from '@/lib/router';
import { HomeView } from '@/views/HomeView';
import { SetBuilderView } from '@/views/SetBuilderView';
import { DecisionAdvisorView } from '@/views/DecisionAdvisorView';
import { CatalogExplorerView } from '@/views/CatalogExplorerView';
import { DatabaseEditorView } from '@/views/DatabaseEditorView';
import { SavedSetsView } from '@/views/SavedSetsView';
import { Toaster } from '@/components/ui/toaster';
import { cn } from '@/lib/utils';

const PAGES = [
  { path: '/componi', label: 'Componi', icon: SlidersHorizontal, View: SetBuilderView },
  { path: '/guida', label: 'Guida', icon: Compass, View: DecisionAdvisorView },
  { path: '/catalogo', label: 'Catalogo', icon: BookOpen, View: CatalogExplorerView },
  { path: '/salvati', label: 'Salvati', icon: Bookmark, View: SavedSetsView },
  { path: '/dati', label: 'Dati', icon: Database, View: DatabaseEditorView },
];

function App() {
  const online = useOnlineStatus();
  const { path, params } = useRoute();
  const main = useRef<HTMLElement>(null);
  const page = PAGES.find((p) => p.path === path);
  const View = page?.View;

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {});
    }
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = page ? `${page.label} · StringLab` : 'StringLab — Corde per chitarra classica';
  }, [page]);

  return (
    <div className="flex min-h-screen flex-col pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">
      <button
        onClick={() => main.current?.focus()}
        className="btn-primary sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50"
      >
        Vai al contenuto
      </button>

      <header className="sticky top-0 z-40 border-b border-white/15 bg-field text-white">
        <div className="wrap flex h-14 items-center justify-between gap-4">
          <a href={href('/')} className="display text-lg">
            StringLab
          </a>
          <nav aria-label="Principale" className="hidden gap-1 md:flex">
            {PAGES.map((p) => (
              <a
                key={p.path}
                href={href(p.path)}
                aria-current={p === page ? 'page' : undefined}
                className={cn(
                  'rounded-md px-3 py-2 text-sm font-semibold transition-colors',
                  p === page ? 'bg-white text-field' : 'text-white/85 hover:bg-white/10 hover:text-white'
                )}
              >
                {p.label}
              </a>
            ))}
          </nav>
          {!online && (
            <span className="flex items-center gap-1.5 text-xs font-semibold text-brass">
              <WifiOff className="h-4 w-4" /> Offline
            </span>
          )}
        </div>
      </header>

      <main ref={main} tabIndex={-1} className="flex-1 outline-none">
        {View ? (
          <div className="wrap py-8 sm:py-10">
            <View params={params} />
          </div>
        ) : (
          <HomeView />
        )}
      </main>

      <nav
        aria-label="Principale"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t bg-card pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {PAGES.map(({ path: p, label, icon: Icon }) => (
          <a
            key={p}
            href={href(p)}
            aria-current={p === path ? 'page' : undefined}
            className={cn(
              'flex h-16 flex-col items-center justify-center gap-1 text-xs font-semibold',
              p === path ? 'bg-accent text-primary' : 'text-muted-foreground'
            )}
          >
            <Icon className="h-5 w-5" />
            {label}
          </a>
        ))}
      </nav>

      <Toaster />
    </div>
  );
}

export default App;
