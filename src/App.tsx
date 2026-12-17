import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Article,
  CategoryId,
  SourceStatus,
  ViewMode,
  SortOrder
} from './types/feed';
import { fetchAllNewsSources } from './services/api';
import {
  saveToCache,
  loadFromCache,
  clearArticlesCache,
  getSavedBookmarks,
  saveBookmark,
  getReadArticleIds,
  markArticleAsRead,
  getStoredSettings,
  saveStoredSettings
} from './services/cache';
import { NavigationCol } from './components/NavigationCol';
import { FeedCol } from './components/FeedCol';
import { AsideCol } from './components/AsideCol';
import { ArticleModal } from './components/ArticleModal';
import { CodeExportModal } from './components/CodeExportModal';
import {
  RotateCw,
  FileCode,
  Radio
} from 'lucide-react';

export function App() {
  // Load initial settings
  const initialSettings = getStoredSettings();

  // Primary State
  const [articles, setArticles] = useState<Article[]>([]);
  const [sourcesStatus, setSourcesStatus] = useState<SourceStatus[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isLoadedFromCache, setIsLoadedFromCache] = useState<boolean>(false);
  const [cacheAgeMinutes, setCacheAgeMinutes] = useState<number>(0);
  const [cacheTtlMinutes, setCacheTtlMinutes] = useState<number>(initialSettings.ttlMinutes);

  // Filters & View State
  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortOrder>('newest');
  const [onlyWithImages, setOnlyWithImages] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<ViewMode>(initialSettings.viewMode);

  // User Interactive State
  const [bookmarks, setBookmarks] = useState<Article[]>(getSavedBookmarks());
  const [readArticleIds, setReadArticleIds] = useState<Set<string>>(getReadArticleIds());
  const [previewArticle, setPreviewArticle] = useState<Article | null>(null);
  const [isCodeModalOpen, setIsCodeModalOpen] = useState<boolean>(false);
  const [isReadingAudio, setIsReadingAudio] = useState<boolean>(false);
  const [lastSyncTime, setLastSyncTime] = useState<number>(Date.now());

  /**
   * Master Data Loader with Cache-First strategy
   */
  const loadData = useCallback(
    async (forceRefresh: boolean = false) => {
      setIsLoading(true);

      // Step 1: Check localStorage cache if not forced
      if (!forceRefresh) {
        const cached = loadFromCache();
        if (cached && !cached.isExpired && cached.articles.length > 0) {
          setArticles(cached.articles);
          // Mark status as 'cached'
          setSourcesStatus(
            cached.sourcesStatus.map((s) => ({
              ...s,
              status: 'cached'
            }))
          );
          setIsLoadedFromCache(true);
          setCacheAgeMinutes(cached.ageMinutes);
          setLastSyncTime(cached.timestamp);
          setIsLoading(false);
          return;
        }
      }

      // Step 2: Fetch fresh data from network & APIs
      try {
        const result = await fetchAllNewsSources();
        setArticles(result.articles);
        setSourcesStatus(result.sourcesStatus);
        setIsLoadedFromCache(false);
        setCacheAgeMinutes(0);
        const now = Date.now();
        setLastSyncTime(now);

        // Save to cache
        saveToCache(result.articles, result.sourcesStatus, cacheTtlMinutes);
      } catch (err) {
        console.error('Master feed fetch failed:', err);
      } finally {
        setIsLoading(false);
      }
    },
    [cacheTtlMinutes]
  );

  // Initial fetch on mount
  useEffect(() => {
    loadData(false);
  }, [loadData]);

  // Handle TTL change
  const handleChangeTtl = (minutes: number) => {
    setCacheTtlMinutes(minutes);
    saveStoredSettings({ ttlMinutes: minutes });
  };

  // Handle ViewMode change
  const handleChangeViewMode = (mode: ViewMode) => {
    setViewMode(mode);
    saveStoredSettings({ viewMode: mode });
  };

  // Handle Bookmarks Toggle
  const handleToggleBookmark = (article: Article) => {
    const updated = saveBookmark(article);
    setBookmarks(updated);
  };

  // Handle Mark as Read
  const handleMarkRead = (id: string) => {
    const updated = markArticleAsRead(id);
    setReadArticleIds(new Set(updated));
  };

  // Clear Cache
  const handleClearCache = () => {
    clearArticlesCache();
    loadData(true);
  };

  // Audio Summary (Text-to-Speech)
  const handleToggleAudioSummary = () => {
    if (!('speechSynthesis' in window)) {
      alert("La synthèse vocale n'est pas supportée par votre navigateur.");
      return;
    }

    if (isReadingAudio) {
      window.speechSynthesis.cancel();
      setIsReadingAudio(false);
    } else {
      window.speechSynthesis.cancel();
      const topArticles = filteredAndSortedArticles.slice(0, 3);
      if (topArticles.length === 0) return;

      const titles = topArticles
        .map((a, i) => `Actualité numéro ${i + 1} de la source ${a.source} : ${a.title}. ${a.excerpt.slice(0, 100)}`)
        .join('. Suivant : ');

      const utterance = new SpeechSynthesisUtterance(`Voici le point d'actualité en direct sur Nova Feed. ${titles}`);
      utterance.lang = 'fr-FR';
      utterance.rate = 1.0;
      utterance.onend = () => setIsReadingAudio(false);
      utterance.onerror = () => setIsReadingAudio(false);
      window.speechSynthesis.speak(utterance);
      setIsReadingAudio(true);
    }
  };

  // Filter & Sort Pipeline
  const filteredAndSortedArticles = useMemo(() => {
    let list = articles;

    // 1. Filter by category
    if (activeCategory === 'favorites') {
      list = bookmarks;
    } else if (activeCategory !== 'all') {
      list = list.filter((a) => a.category === activeCategory);
    }

    // 2. Filter by search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.excerpt.toLowerCase().includes(q) ||
          a.source.toLowerCase().includes(q)
      );
    }

    // 3. Filter by selected hashtag
    if (selectedTag) {
      list = list.filter((a) => a.tags && a.tags.includes(selectedTag));
    }

    // 4. Filter only with images
    if (onlyWithImages) {
      list = list.filter((a) => Boolean(a.image));
    }

    // 5. Sorting
    const sorted = [...list];
    if (sortBy === 'newest') {
      sorted.sort(
        (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
      );
    } else if (sortBy === 'oldest') {
      sorted.sort(
        (a, b) => new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime()
      );
    } else if (sortBy === 'source') {
      sorted.sort((a, b) => a.source.localeCompare(b.source));
    }

    return sorted;
  }, [articles, bookmarks, activeCategory, searchQuery, selectedTag, onlyWithImages, sortBy]);

  // Compute category counts
  const categoryCounts = useMemo<Record<CategoryId, number>>(() => {
    const counts: Record<CategoryId, number> = {
      all: articles.length,
      'togo-afrique': 0,
      'anime-manga': 0,
      'cod-mobile': 0,
      'blood-strike': 0,
      favorites: bookmarks.length
    };

    articles.forEach((a) => {
      if (counts[a.category] !== undefined) {
        counts[a.category]++;
      }
    });

    return counts;
  }, [articles, bookmarks]);

  // Extract Top Trending Hashtags from loaded articles
  const trendingTags = useMemo(() => {
    const frequency: Record<string, number> = {};
    articles.forEach((a) => {
      a.tags?.forEach((tag) => {
        frequency[tag] = (frequency[tag] || 0) + 1;
      });
    });

    return Object.entries(frequency)
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, [articles]);

  // Relative formatted last updated
  const lastUpdatedText = useMemo(() => {
    const diffMin = Math.floor((Date.now() - lastSyncTime) / 60000);
    if (diffMin <= 0) return "À l'instant";
    return `Il y a ${diffMin} min`;
  }, [lastSyncTime]);

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col font-sans selection:bg-blue-500/25 selection:text-blue-100">
      {/* Mobile Top Navigation Header */}
      <header className="lg:hidden sticky top-0 z-40 bg-[#09090b]/90 backdrop-blur-md border-b border-zinc-800 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#10b981] animate-pulse" />
          <span className="font-extrabold tracking-wider text-sm text-white">NOVA FEED</span>
          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-zinc-900 border border-zinc-800 text-zinc-400">
            {isLoadedFromCache ? 'CACHE' : 'DIRECT'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsCodeModalOpen(true)}
            className="p-2 text-zinc-400 hover:text-white bg-zinc-900 rounded-lg border border-zinc-800"
            title="Code Source 3 Fichiers"
          >
            <FileCode className="w-4 h-4 text-emerald-400" />
          </button>

          <button
            onClick={() => loadData(true)}
            disabled={isLoading}
            className="p-2 text-zinc-400 hover:text-white bg-zinc-900 rounded-lg border border-zinc-800"
            title="Actualiser le flux"
          >
            <RotateCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-blue-400' : ''}`} />
          </button>
        </div>
      </header>

      {/* Main Centered 3-Column Layout */}
      <div className="max-w-[1520px] w-full mx-auto px-2 sm:px-4 lg:px-6 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 py-4">
        {/* LEFT COLUMN: Navigation & Categories (3 cols on lg) */}
        <div className="hidden lg:block lg:col-span-3 xl:col-span-3 sticky top-4 h-[calc(100vh-2rem)] overflow-y-auto pr-1">
          <NavigationCol
            activeCategory={activeCategory}
            onSelectCategory={(cat) => {
              setActiveCategory(cat);
              setSelectedTag(null);
            }}
            categoryCounts={categoryCounts}
            viewMode={viewMode}
            onChangeViewMode={handleChangeViewMode}
            onOpenCodeModal={() => setIsCodeModalOpen(true)}
            onClearCache={handleClearCache}
            isReadingAudio={isReadingAudio}
            onToggleAudioSummary={handleToggleAudioSummary}
            totalArticles={articles.length}
          />
        </div>

        {/* CENTER COLUMN: Chronological Live Feed (6 cols on lg) */}
        <div className="lg:col-span-6 xl:col-span-6">
          <FeedCol
            articles={filteredAndSortedArticles}
            isLoading={isLoading}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            activeCategory={activeCategory}
            onSelectCategory={(cat) => {
              setActiveCategory(cat);
              setSelectedTag(null);
            }}
            selectedTag={selectedTag}
            onSelectTag={setSelectedTag}
            sortBy={sortBy}
            viewMode={viewMode}
            bookmarks={bookmarks}
            readArticleIds={readArticleIds}
            onToggleBookmark={handleToggleBookmark}
            onOpenPreview={setPreviewArticle}
            onMarkRead={handleMarkRead}
            onRefresh={() => loadData(true)}
            lastUpdatedText={lastUpdatedText}
          />
        </div>

        {/* RIGHT COLUMN: Sources Monitor, Trending & Stats (3 cols on lg) */}
        <div className="hidden lg:block lg:col-span-3 xl:col-span-3 sticky top-4 h-[calc(100vh-2rem)] overflow-y-auto pl-1">
          <AsideCol
            sourcesStatus={sourcesStatus}
            isLoading={isLoading}
            onForceRefresh={() => loadData(true)}
            cacheTtlMinutes={cacheTtlMinutes}
            onChangeTtl={handleChangeTtl}
            trendingTags={trendingTags}
            selectedTag={selectedTag}
            onSelectTag={setSelectedTag}
            sortBy={sortBy}
            onChangeSortBy={setSortBy}
            onlyWithImages={onlyWithImages}
            onToggleOnlyWithImages={() => setOnlyWithImages((prev) => !prev)}
            totalArticlesCount={articles.length}
            bookmarksCount={bookmarks.length}
            isLoadedFromCache={isLoadedFromCache}
            cacheAgeMinutes={cacheAgeMinutes}
          />
        </div>
      </div>

      {/* Footer Info Ticker */}
      <footer className="border-t border-zinc-850 py-3 px-4 bg-zinc-950/80 text-xs text-zinc-500">
        <div className="max-w-[1520px] mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span>Flux temps réel alimenté par RSS2JSON, AniList GraphQL, Reddit & Web Scraping DOMParser</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsCodeModalOpen(true)}
              className="text-zinc-400 hover:text-white transition-colors flex items-center gap-1 font-mono text-[11px]"
            >
              <FileCode className="w-3 h-3 text-emerald-400" />
              <span>index.html / styles.css / app.js</span>
            </button>
            <span>•</span>
            <span className="font-mono text-[11px] text-zinc-500">TTL: {cacheTtlMinutes} min</span>
          </div>
        </div>
      </footer>

      {/* Quick Reader Modal Drawer */}
      <ArticleModal
        article={previewArticle}
        isOpen={Boolean(previewArticle)}
        isBookmarked={
          Boolean(previewArticle) &&
          bookmarks.some((b) => b.id === previewArticle?.id || b.url === previewArticle?.url)
        }
        onClose={() => setPreviewArticle(null)}
        onToggleBookmark={handleToggleBookmark}
      />

      {/* Standalone Code Export Modal (index.html, styles.css, app.js) */}
      <CodeExportModal
        isOpen={isCodeModalOpen}
        onClose={() => setIsCodeModalOpen(false)}
      />
    </div>
  );
}

export default App;
