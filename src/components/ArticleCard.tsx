import React, { useState } from 'react';
import { Article, ArticleCategory } from '../types/feed';
import { formatRelativeTimeFrench } from '../services/normalizer';
import {
  Bookmark,
  Share2,
  ExternalLink,
  BookOpen,
  Check,
  Clock,
  Flame
} from 'lucide-react';

interface ArticleCardProps {
  article: Article;
  isBookmarked: boolean;
  isRead: boolean;
  onToggleBookmark: (article: Article) => void;
  onOpenPreview: (article: Article) => void;
  onMarkRead: (id: string) => void;
  onSelectTag?: (tag: string) => void;
  viewMode?: 'comfortable' | 'compact' | 'cards';
}

export const ArticleCard: React.FC<ArticleCardProps> = ({
  article,
  isBookmarked,
  isRead,
  onToggleBookmark,
  onOpenPreview,
  onMarkRead,
  onSelectTag,
  viewMode = 'comfortable'
}) => {
  const [imageError, setImageError] = useState(false);
  const [copied, setCopied] = useState(false);

  // Category styles & badges
  const getCategoryConfig = (cat: ArticleCategory) => {
    switch (cat) {
      case 'togo-afrique':
        return {
          label: 'Togo & Afrique',
          badgeClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20',
          dotClass: 'bg-emerald-400',
          glowClass: 'glow-togo'
        };
      case 'anime-manga':
        return {
          label: 'Animés & Mangas',
          badgeClass: 'bg-purple-500/10 text-purple-400 border-purple-500/30 hover:bg-purple-500/20',
          dotClass: 'bg-purple-400',
          glowClass: 'glow-anime'
        };
      case 'cod-mobile':
        return {
          label: 'CoD Mobile',
          badgeClass: 'bg-amber-500/10 text-amber-400 border-amber-500/30 hover:bg-amber-500/20',
          dotClass: 'bg-amber-400',
          glowClass: 'glow-cod'
        };
      case 'blood-strike':
        return {
          label: 'Blood Strike',
          badgeClass: 'bg-rose-500/10 text-rose-400 border-rose-500/30 hover:bg-rose-500/20',
          dotClass: 'bg-rose-400',
          glowClass: 'glow-blood'
        };
    }
  };

  const catConfig = getCategoryConfig(article.category);

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(article.url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLinkClick = () => {
    onMarkRead(article.id);
  };

  // Compact View Layout
  if (viewMode === 'compact') {
    return (
      <div
        className={`linear-card rounded-xl p-3 sm:p-4 mb-2.5 transition-all group ${catConfig.glowClass} ${
          isRead ? 'opacity-70' : 'opacity-100'
        }`}
      >
        <div className="flex items-start gap-3">
          {article.image && !imageError && (
            <div className="relative w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-lg overflow-hidden bg-zinc-900 border border-zinc-800">
              <img
                src={article.image}
                alt={article.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                onError={() => setImageError(true)}
                loading="lazy"
              />
            </div>
          )}

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1 text-xs">
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border ${catConfig.badgeClass}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${catConfig.dotClass}`} />
                {catConfig.label}
              </span>
              <span className="text-zinc-400 flex items-center gap-1 font-medium">
                <span>{article.sourceIcon || '📰'}</span>
                <span>{article.source}</span>
              </span>
              <span className="text-zinc-600">•</span>
              <span className="text-zinc-500">{formatRelativeTimeFrench(article.publishedAt)}</span>
            </div>

            <a
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleLinkClick}
              className="block font-semibold text-zinc-100 hover:text-blue-400 text-sm sm:text-base leading-snug mb-1 line-clamp-2"
            >
              {article.title}
            </a>

            <div className="flex items-center justify-between text-xs pt-1 border-t border-zinc-800/40">
              <div className="flex items-center gap-2 text-zinc-500">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {article.readTimeMinutes || 2} min
                </span>
                {article.isScraped && (
                  <span className="text-[10px] text-zinc-400 bg-zinc-800/80 px-1.5 py-0.2 rounded">
                    Scraping
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => onOpenPreview(article)}
                  className="p-1.5 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-md transition-colors"
                  title="Aperçu rapide"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleBookmark(article);
                  }}
                  className={`p-1.5 rounded-md transition-colors ${
                    isBookmarked
                      ? 'text-amber-400 hover:text-amber-300'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
                  }`}
                  title={isBookmarked ? 'Retirer des favoris' : 'Sauvegarder en favori'}
                >
                  <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-amber-400' : ''}`} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Comfortable / Full Card View Layout
  return (
    <article
      className={`linear-card rounded-2xl p-4 sm:p-5 mb-4 transition-all duration-200 group ${catConfig.glowClass} ${
        isRead ? 'opacity-85' : 'opacity-100'
      }`}
    >
      {/* Top Meta Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          {/* Category Badge */}
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-colors ${catConfig.badgeClass}`}
          >
            <span className={`w-2 h-2 rounded-full ${catConfig.dotClass} animate-pulse`} />
            {catConfig.label}
          </span>

          {/* Source Attribution */}
          <span className="inline-flex items-center gap-1.5 font-medium text-zinc-300 bg-zinc-900/80 px-2.5 py-1 rounded-md border border-zinc-800/80">
            <span>{article.sourceIcon || '📰'}</span>
            <span className="truncate max-w-[140px] sm:max-w-none">{article.source}</span>
          </span>

          {/* Relative Time */}
          <span className="text-zinc-500 font-mono text-[11px] flex items-center gap-1">
            <Clock className="w-3 h-3 text-zinc-600" />
            {formatRelativeTimeFrench(article.publishedAt)}
          </span>
        </div>

        {/* Read Time & Tech Badge */}
        <div className="flex items-center gap-1.5 text-zinc-500 text-[11px]">
          <span className="text-zinc-400 bg-zinc-900/60 px-2 py-0.5 rounded border border-zinc-800/60">
            {article.readTimeMinutes || 2} min de lecture
          </span>
          {article.isScraped && (
            <span
              className="text-[10px] text-blue-400 bg-blue-500/10 border border-blue-500/20 px-1.5 py-0.5 rounded"
              title="Donnée extraite via Web Scraping & DOMParser"
            >
              DOM
            </span>
          )}
          {article.score !== undefined && article.score > 0 && (
            <span className="flex items-center gap-0.5 text-amber-400 text-[11px] font-medium">
              <Flame className="w-3 h-3" />
              {article.score}
            </span>
          )}
        </div>
      </div>

      {/* Main Title */}
      <h2 className="mb-2.5">
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleLinkClick}
          className="font-bold text-zinc-100 hover:text-blue-400 transition-colors text-base sm:text-lg leading-snug tracking-tight block"
        >
          {article.title}
        </a>
      </h2>

      {/* Excerpt */}
      <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed mb-4 line-clamp-3">
        {article.excerpt}
      </p>

      {/* Image Preview with graceful error handling */}
      {article.image && !imageError && (
        <div
          onClick={() => onOpenPreview(article)}
          className="relative w-full h-44 sm:h-56 md:h-64 rounded-xl overflow-hidden mb-4 bg-zinc-950 border border-zinc-800/80 cursor-pointer group/img"
        >
          <img
            src={article.image}
            alt={article.title}
            className="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-500 ease-out"
            onError={() => setImageError(true)}
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover/img:opacity-100 transition-opacity flex items-end p-3">
            <span className="text-xs text-zinc-200 font-medium bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-md flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-blue-400" />
              Cliquer pour ouvrir l'aperçu rapide
            </span>
          </div>
        </div>
      )}

      {/* Tags row */}
      {article.tags && article.tags.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 mb-4">
          {article.tags.map((tag) => (
            <button
              key={tag}
              onClick={(e) => {
                e.stopPropagation();
                onSelectTag?.(tag);
              }}
              className="text-[11px] font-mono text-zinc-400 bg-zinc-900/90 hover:bg-zinc-800 hover:text-zinc-200 border border-zinc-800 px-2 py-0.5 rounded transition-colors"
            >
              {tag}
            </button>
          ))}
        </div>
      )}

      {/* Bottom Action Bar */}
      <div className="flex items-center justify-between pt-3 border-t border-zinc-800/60 text-xs text-zinc-400">
        <div className="flex items-center gap-2">
          {/* Quick Preview Button */}
          <button
            onClick={() => onOpenPreview(article)}
            className="flex items-center gap-1.5 text-zinc-300 hover:text-white bg-zinc-800/80 hover:bg-zinc-800 px-3 py-1.5 rounded-lg border border-zinc-700/60 transition-colors font-medium text-xs"
          >
            <BookOpen className="w-3.5 h-3.5 text-blue-400" />
            <span>Aperçu rapide</span>
          </button>

          {/* Read External Article */}
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleLinkClick}
            className="flex items-center gap-1 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50 px-2.5 py-1.5 rounded-lg transition-colors font-medium text-xs"
          >
            <span>Lire la source</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          {/* Share Button */}
          <button
            onClick={handleShare}
            className="flex items-center gap-1 p-2 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/70 rounded-lg transition-colors"
            title="Copier le lien"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-[11px] text-emerald-400 font-medium hidden sm:inline">Copié</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" />
                <span className="text-[11px] hidden sm:inline">Partager</span>
              </>
            )}
          </button>

          {/* Bookmark Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleBookmark(article);
            }}
            className={`flex items-center gap-1 p-2 rounded-lg transition-colors ${
              isBookmarked
                ? 'text-amber-400 bg-amber-500/10 border border-amber-500/30'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/70'
            }`}
            title={isBookmarked ? 'Supprimer des favoris' : 'Ajouter aux favoris'}
          >
            <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-amber-400' : ''}`} />
            <span className="text-[11px] font-medium hidden sm:inline">
              {isBookmarked ? 'Favori' : 'Sauvegarder'}
            </span>
          </button>
        </div>
      </div>
    </article>
  );
};
