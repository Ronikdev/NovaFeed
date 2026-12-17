import React from 'react';
import { SourceStatus, SortOrder } from '../types/feed';
import {
  Activity,
  RotateCw,
  Flame,
  BarChart3,
  Clock,
  Filter,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Image as ImageIcon
} from 'lucide-react';

interface AsideColProps {
  sourcesStatus: SourceStatus[];
  isLoading: boolean;
  onForceRefresh: () => void;
  cacheTtlMinutes: number;
  onChangeTtl: (minutes: number) => void;
  trendingTags: { tag: string; count: number }[];
  selectedTag: string | null;
  onSelectTag: (tag: string | null) => void;
  sortBy: SortOrder;
  onChangeSortBy: (sort: SortOrder) => void;
  onlyWithImages: boolean;
  onToggleOnlyWithImages: () => void;
  totalArticlesCount: number;
  bookmarksCount: number;
  isLoadedFromCache: boolean;
  cacheAgeMinutes: number;
}

export const AsideCol: React.FC<AsideColProps> = ({
  sourcesStatus,
  isLoading,
  onForceRefresh,
  cacheTtlMinutes,
  onChangeTtl,
  trendingTags,
  selectedTag,
  onSelectTag,
  sortBy,
  onChangeSortBy,
  onlyWithImages,
  onToggleOnlyWithImages,
  totalArticlesCount,
  bookmarksCount,
  isLoadedFromCache,
  cacheAgeMinutes
}) => {
  // Compute average latency
  const validLatencies = sourcesStatus.map((s) => s.latencyMs).filter((l) => l > 0);
  const avgLatency =
    validLatencies.length > 0
      ? Math.round(validLatencies.reduce((a, b) => a + b, 0) / validLatencies.length)
      : 240;

  const onlineCount = sourcesStatus.filter(
    (s) => s.status === 'online' || s.status === 'cached' || s.status === 'fallback'
  ).length;

  return (
    <aside className="space-y-5">
      {/* 1. Moniteur de Statut des Sources */}
      <div className="linear-card rounded-2xl p-4 border border-zinc-800 space-y-3.5">
        <div className="flex items-center justify-between pb-2.5 border-b border-zinc-800/80">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-400" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-200">
              Statut des Sources
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            <span
              className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                isLoadedFromCache
                  ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30'
                  : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
              }`}
            >
              {isLoadedFromCache ? `Cache (${cacheAgeMinutes}m)` : 'En direct'}
            </span>
          </div>
        </div>

        {/* Source Status List */}
        <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
          {sourcesStatus.length === 0 ? (
            <div className="text-xs text-zinc-500 text-center py-4">
              Initialisation des sources...
            </div>
          ) : (
            sourcesStatus.map((source) => {
              const isCached = source.status === 'cached';
              const isOnline = source.status === 'online';
              const isFallback = source.status === 'fallback';

              const badgeColor = isCached
                ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                : isOnline
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                : isFallback
                ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                : 'bg-rose-500/10 text-rose-400 border-rose-500/20';

              const label = isCached
                ? 'Cache'
                : isOnline
                ? 'En ligne'
                : isFallback
                ? 'Secours'
                : 'Erreur';

              const statusIcon = isOnline ? (
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
              ) : isCached ? (
                <Clock className="w-3 h-3 text-yellow-400" />
              ) : isFallback ? (
                <HelpCircle className="w-3 h-3 text-amber-400" />
              ) : (
                <AlertCircle className="w-3 h-3 text-rose-400" />
              );

              return (
                <div
                  key={source.id}
                  className="p-2 rounded-xl bg-zinc-900/60 border border-zinc-800/60 hover:border-zinc-700/80 transition-colors flex items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {statusIcon}
                    <div className="truncate">
                      <p className="font-semibold text-zinc-200 truncate leading-tight">
                        {source.name}
                      </p>
                      <p className="text-[10px] text-zinc-500 font-mono">
                        {source.endpointType} • {source.itemsCount} arts
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="font-mono text-[10px] text-zinc-400">
                      {source.latencyMs}ms
                    </span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-semibold border ${badgeColor}`}
                    >
                      {label}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* TTL & Force Refresh Controls */}
        <div className="pt-2 border-t border-zinc-800/80 space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Expiration du cache (TTL) :</span>
            <select
              value={cacheTtlMinutes}
              onChange={(e) => onChangeTtl(Number(e.target.value))}
              className="bg-zinc-900 border border-zinc-800 rounded-md px-2 py-1 text-xs text-zinc-200 focus:outline-none focus:border-zinc-700"
            >
              <option value={5}>5 minutes</option>
              <option value={15}>15 minutes</option>
              <option value={30}>30 minutes</option>
              <option value={60}>1 heure</option>
            </select>
          </div>

          <button
            onClick={onForceRefresh}
            disabled={isLoading}
            className="w-full py-2 px-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 text-xs font-semibold text-zinc-200 transition-all flex items-center justify-center gap-2 border border-zinc-700/80"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-blue-400' : ''}`} />
            <span>{isLoading ? 'Actualisation en cours...' : 'Forcer l’actualisation'}</span>
          </button>
        </div>
      </div>

      {/* 2. Tendances du Moment (#Trending) */}
      <div className="linear-card rounded-2xl p-4 border border-zinc-800 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-amber-400" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-200">
              Tendances du Moment
            </h2>
          </div>
          {selectedTag && (
            <button
              onClick={() => onSelectTag(null)}
              className="text-[11px] text-zinc-500 hover:text-zinc-200 underline"
            >
              Effacer
            </button>
          )}
        </div>

        <p className="text-[11px] text-zinc-400">
          Cliquez sur un mot-clé pour filtrer instantanément le fil :
        </p>

        <div className="flex flex-wrap gap-1.5">
          {trendingTags.length === 0 ? (
            <span className="text-xs text-zinc-500">Extraction des tendances...</span>
          ) : (
            trendingTags.map(({ tag, count }) => {
              const isSelected = selectedTag === tag;
              return (
                <button
                  key={tag}
                  onClick={() => onSelectTag(isSelected ? null : tag)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono transition-all ${
                    isSelected
                      ? 'bg-blue-600 text-white font-semibold shadow-md shadow-blue-600/30'
                      : 'bg-zinc-900/90 hover:bg-zinc-800 text-zinc-300 border border-zinc-800/80'
                  }`}
                >
                  <span>{tag}</span>
                  <span className="text-[10px] opacity-60">({count})</span>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* 3. Filtres Avancés & Tri */}
      <div className="linear-card rounded-2xl p-4 border border-zinc-800 space-y-3">
        <div className="flex items-center gap-2 pb-2 border-b border-zinc-800/80">
          <Filter className="w-4 h-4 text-blue-400" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-200">
            Filtres & Tri
          </h2>
        </div>

        {/* Sort By */}
        <div className="space-y-1.5 text-xs">
          <label className="text-zinc-400 font-medium">Trier les actualités :</label>
          <div className="grid grid-cols-3 gap-1 bg-zinc-900 p-1 rounded-lg border border-zinc-800/80">
            <button
              onClick={() => onChangeSortBy('newest')}
              className={`py-1 rounded text-xs font-medium transition-colors ${
                sortBy === 'newest' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Récents
            </button>
            <button
              onClick={() => onChangeSortBy('oldest')}
              className={`py-1 rounded text-xs font-medium transition-colors ${
                sortBy === 'oldest' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Anciens
            </button>
            <button
              onClick={() => onChangeSortBy('source')}
              className={`py-1 rounded text-xs font-medium transition-colors ${
                sortBy === 'source' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Source
            </button>
          </div>
        </div>

        {/* Only With Images Toggle */}
        <div className="flex items-center justify-between text-xs text-zinc-300 pt-1">
          <span className="flex items-center gap-1.5">
            <ImageIcon className="w-3.5 h-3.5 text-zinc-400" />
            <span>Images seulement</span>
          </span>
          <button
            onClick={onToggleOnlyWithImages}
            className={`w-9 h-5 flex items-center rounded-full p-0.5 transition-colors ${
              onlyWithImages ? 'bg-blue-600 justify-end' : 'bg-zinc-800 justify-start'
            }`}
          >
            <span className="w-4 h-4 rounded-full bg-white shadow-md transform transition-transform" />
          </button>
        </div>
      </div>

      {/* 4. Statistiques du Flux */}
      <div className="linear-card rounded-2xl p-4 border border-zinc-800 space-y-2 text-xs">
        <div className="flex items-center gap-2 pb-2 border-b border-zinc-800/80">
          <BarChart3 className="w-4 h-4 text-purple-400" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-200">
            Statistiques du Flux
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <div className="bg-zinc-900/60 p-2.5 rounded-xl border border-zinc-800/60">
            <p className="text-[11px] text-zinc-500">Articles chargés</p>
            <p className="text-base font-bold text-zinc-100 font-mono">{totalArticlesCount}</p>
          </div>
          <div className="bg-zinc-900/60 p-2.5 rounded-xl border border-zinc-800/60">
            <p className="text-[11px] text-zinc-500">Sources en ligne</p>
            <p className="text-base font-bold text-emerald-400 font-mono">
              {onlineCount}/{sourcesStatus.length}
            </p>
          </div>
          <div className="bg-zinc-900/60 p-2.5 rounded-xl border border-zinc-800/60">
            <p className="text-[11px] text-zinc-500">Favoris gardés</p>
            <p className="text-base font-bold text-amber-400 font-mono">{bookmarksCount}</p>
          </div>
          <div className="bg-zinc-900/60 p-2.5 rounded-xl border border-zinc-800/60">
            <p className="text-[11px] text-zinc-500">Latence moyenne</p>
            <p className="text-base font-bold text-blue-400 font-mono">{avgLatency} ms</p>
          </div>
        </div>
      </div>
    </aside>
  );
};
