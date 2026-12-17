import React, { useRef, useEffect } from 'react';
import { Article, CategoryId, ViewMode, SortOrder } from '../types/feed';
import { ArticleCard } from './ArticleCard';
import {
  Search,
  X,
  RotateCw,
  Sparkles,
  Inbox,
  Globe,
  Tv,
  Crosshair,
  ShieldAlert,
  Bookmark,
  Hash
} from 'lucide-react';

interface FeedColProps {
  articles: Article[];
  isLoading: boolean;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  activeCategory: CategoryId;
  onSelectCategory: (cat: CategoryId) => void;
  selectedTag: string | null;
  onSelectTag: (tag: string | null) => void;
  sortBy: SortOrder;
  viewMode: ViewMode;
  bookmarks: Article[];
  readArticleIds: Set<string>;
  onToggleBookmark: (article: Article) => void;
  onOpenPreview: (article: Article) => void;
  onMarkRead: (id: string) => void;
  onRefresh: () => void;
  lastUpdatedText: string;
}

export const FeedCol: React.FC<FeedColProps> = ({
  articles,
  isLoading,
  searchQuery,
  onSearchChange,
  activeCategory,
  onSelectCategory,
  selectedTag,
  onSelectTag,
  viewMode,
  bookmarks,
  readArticleIds,
  onToggleBookmark,
  onOpenPreview,
  onMarkRead,
  onRefresh,
  lastUpdatedText
}) => {
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Keyboard shortcut '/' to focus search input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement !== searchInputRef.current) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const categoriesList: { id: CategoryId; label: string; icon: React.ReactNode }[] = [
    { id: 'all', label: 'Tout', icon: <Sparkles className="w-3.5 h-3.5" /> },
    { id: 'togo-afrique', label: 'Togo & Afrique', icon: <Globe className="w-3.5 h-3.5 text-emerald-400" /> },
    { id: 'anime-manga', label: 'Animés & Mangas', icon: <Tv className="w-3.5 h-3.5 text-purple-400" /> },
    { id: 'cod-mobile', label: 'CoD Mobile', icon: <Crosshair className="w-3.5 h-3.5 text-amber-400" /> },
    { id: 'blood-strike', label: 'Blood Strike', icon: <ShieldAlert className="w-3.5 h-3.5 text-rose-400" /> },
    { id: 'favorites', label: 'Favoris', icon: <Bookmark className="w-3.5 h-3.5 text-amber-400" /> }
  ];

  return (
    <main className="space-y-4">
      {/* Sticky Search & Filter Bar */}
      <div className="sticky top-2 z-30 linear-card rounded-2xl p-3 border border-zinc-800/80 shadow-2xl space-y-3">
        {/* Search Input */}
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 pointer-events-none" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Rechercher par titre, extrait ou source... (Appuyez sur /)"
            className="w-full bg-zinc-900/90 border border-zinc-800 rounded-xl pl-10 pr-10 py-2.5 text-xs sm:text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-3 p-1 text-zinc-400 hover:text-white rounded-md transition-colors"
              title="Effacer la recherche"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Quick Filter Pill Tabs (Mobile & Quick access) */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
          {categoriesList.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => onSelectCategory(cat.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-medium shrink-0 transition-all ${
                  isActive
                    ? 'bg-zinc-800 text-white border border-zinc-700 shadow-sm'
                    : 'bg-zinc-900/60 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50 border border-zinc-800/60'
                }`}
              >
                {cat.icon}
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Active Info Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400 pt-1 border-t border-zinc-800/60">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-zinc-300">
              {articles.length} article{articles.length > 1 ? 's' : ''}
            </span>

            {selectedTag && (
              <span className="inline-flex items-center gap-1 font-mono text-[11px] bg-blue-500/15 text-blue-400 border border-blue-500/30 px-2 py-0.5 rounded-md">
                <Hash className="w-3 h-3" />
                <span>{selectedTag}</span>
                <button
                  onClick={() => onSelectTag(null)}
                  className="hover:text-white ml-0.5"
                  title="Retirer le filtre"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            <span className="text-zinc-600 hidden sm:inline">•</span>
            <span className="text-[11px] text-zinc-500 hidden sm:inline">
              Dernière synchro : {lastUpdatedText}
            </span>
          </div>

          <button
            onClick={onRefresh}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 text-xs font-medium transition-colors disabled:opacity-50"
            title="Rafraîchir le flux"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-blue-400' : ''}`} />
            <span>Actualiser</span>
          </button>
        </div>
      </div>

      {/* Loading Skeletons */}
      {isLoading && articles.length === 0 && (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="linear-card rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-24 h-5 skeleton-shimmer rounded-full" />
                  <div className="w-20 h-5 skeleton-shimmer rounded-md" />
                </div>
                <div className="w-16 h-4 skeleton-shimmer rounded" />
              </div>
              <div className="w-4/5 h-6 skeleton-shimmer rounded" />
              <div className="w-full h-16 skeleton-shimmer rounded-lg" />
              <div className="w-full h-44 skeleton-shimmer rounded-xl" />
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && articles.length === 0 && (
        <div className="linear-card rounded-2xl p-8 sm:p-12 text-center space-y-4 border border-zinc-800/80">
          <div className="w-14 h-14 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mx-auto text-zinc-500">
            <Inbox className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-zinc-200 text-base sm:text-lg">
              Aucun article ne correspond à votre filtre
            </h3>
            <p className="text-xs sm:text-sm text-zinc-400 max-w-md mx-auto leading-relaxed">
              {activeCategory === 'favorites'
                ? "Vous n'avez pas encore sauvegardé d'articles en favoris. Cliquez sur l'étoile ou l'icône de marque-page d'un article pour l'ajouter ici !"
                : searchQuery
                ? `Aucune actualité ne contient "${searchQuery}". Essayez d'autres mots-clés ou réinitialisez la recherche.`
                : "Les flux pour cette thématique sont en cours de mise à jour ou temporairement indisponibles."}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            {(searchQuery || selectedTag || activeCategory !== 'all') && (
              <button
                onClick={() => {
                  onSearchChange('');
                  onSelectTag(null);
                  onSelectCategory('all');
                }}
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold rounded-xl text-zinc-200 transition-colors"
              >
                Afficher toutes les actualités
              </button>
            )}

            <button
              onClick={onRefresh}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-xs font-semibold rounded-xl text-white transition-colors flex items-center gap-1.5"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>Actualiser le flux</span>
            </button>
          </div>
        </div>
      )}

      {/* Feed List Grid or Vertical */}
      <div
        className={
          viewMode === 'cards'
            ? 'grid grid-cols-1 sm:grid-cols-2 gap-4'
            : 'space-y-3'
        }
      >
        {articles.map((article) => {
          const isBookmarked = bookmarks.some((b) => b.id === article.id || b.url === article.url);
          const isRead = readArticleIds.has(article.id);

          return (
            <ArticleCard
              key={article.id}
              article={article}
              isBookmarked={isBookmarked}
              isRead={isRead}
              onToggleBookmark={onToggleBookmark}
              onOpenPreview={onOpenPreview}
              onMarkRead={onMarkRead}
              onSelectTag={onSelectTag}
              viewMode={viewMode}
            />
          );
        })}
      </div>
    </main>
  );
};
