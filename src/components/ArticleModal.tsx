import React, { useEffect, useState } from 'react';
import { Article } from '../types/feed';
import { formatRelativeTimeFrench } from '../services/normalizer';
import {
  X,
  ExternalLink,
  Bookmark,
  Share2,
  Check,
  Volume2,
  VolumeX,
  Clock,
  Sparkles,
  Calendar,
  Globe
} from 'lucide-react';

interface ArticleModalProps {
  article: Article | null;
  isOpen: boolean;
  isBookmarked: boolean;
  onClose: () => void;
  onToggleBookmark: (article: Article) => void;
}

export const ArticleModal: React.FC<ArticleModalProps> = ({
  article,
  isOpen,
  isBookmarked,
  onClose,
  onToggleBookmark
}) => {
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopSpeech();
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'auto';
      stopSpeech();
    };
  }, [isOpen, onClose]);

  const stopSpeech = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  const handleToggleSpeech = () => {
    if (!('speechSynthesis' in window) || !article) return;

    if (isSpeaking) {
      stopSpeech();
    } else {
      stopSpeech();
      const textToRead = `${article.title}. Source : ${article.source}. ${article.excerpt}`;
      const utterance = new SpeechSynthesisUtterance(textToRead);
      utterance.lang = 'fr-FR';
      utterance.rate = 1.0;
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
      setIsSpeaking(true);
    }
  };

  const handleShare = () => {
    if (!article) return;
    navigator.clipboard.writeText(article.url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen || !article) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md transition-opacity">
      <div
        className="relative w-full max-w-2xl max-h-[90vh] flex flex-col bg-zinc-950 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800/80 bg-zinc-900/60">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-zinc-300 flex items-center gap-1.5">
              <span>{article.sourceIcon || '📰'}</span>
              <span>{article.source}</span>
            </span>
            <span className="text-zinc-600">•</span>
            <span className="text-xs text-zinc-400">
              {formatRelativeTimeFrench(article.publishedAt)}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={handleToggleSpeech}
              className={`p-2 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors ${
                isSpeaking
                  ? 'bg-blue-500/20 text-blue-400 border border-blue-500/40 animate-pulse'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
              }`}
              title={isSpeaking ? 'Arrêter la lecture' : 'Écouter vocalement'}
            >
              {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              <span className="hidden sm:inline">{isSpeaking ? 'En lecture...' : 'Écouter'}</span>
            </button>

            <button
              onClick={() => {
                stopSpeech();
                onClose();
              }}
              className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
              title="Fermer (Échap)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
          {/* Category & Metadata */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-full bg-zinc-800 text-zinc-300 font-medium border border-zinc-700/60">
              {article.category.toUpperCase().replace('-', ' ')}
            </span>
            <span className="flex items-center gap-1 text-zinc-400">
              <Clock className="w-3.5 h-3.5" />
              {article.readTimeMinutes || 2} min de lecture
            </span>
            <span className="flex items-center gap-1 text-zinc-400">
              <Calendar className="w-3.5 h-3.5" />
              {new Date(article.publishedAt).toLocaleDateString('fr-FR', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
              })}
            </span>
            {article.isScraped && (
              <span className="flex items-center gap-1 text-blue-400 bg-blue-500/10 border border-blue-500/30 px-2 py-0.5 rounded-full text-[11px]">
                <Sparkles className="w-3 h-3" />
                Web Scraping DOM
              </span>
            )}
          </div>

          {/* Title */}
          <h1 className="text-xl sm:text-2xl font-bold text-zinc-100 leading-snug">
            {article.title}
          </h1>

          {/* Featured Image */}
          {article.image && (
            <div className="relative w-full h-52 sm:h-72 rounded-xl overflow-hidden bg-zinc-900 border border-zinc-800">
              <img
                src={article.image}
                alt={article.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            </div>
          )}

          {/* Excerpt / Body */}
          <div className="text-zinc-300 text-sm sm:text-base leading-relaxed space-y-3 bg-zinc-900/40 p-4 rounded-xl border border-zinc-800/80">
            <p className="font-medium text-zinc-200">{article.excerpt}</p>
            <p className="text-xs text-zinc-500 italic">
              Cet extrait provient du flux d'actualité en temps réel. Pour lire l'intégralité du reportage, des commentaires et des pièces jointes, consultez l'article sur la plateforme d'origine.
            </p>
          </div>

          {/* Tags */}
          {article.tags && article.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-2">
              {article.tags.map((tag) => (
                <span
                  key={tag}
                  className="font-mono text-xs text-zinc-400 bg-zinc-900 border border-zinc-800 px-2.5 py-1 rounded-md"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-t border-zinc-800 bg-zinc-900/80">
          <div className="flex items-center gap-2">
            {/* External Link */}
            <a
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs sm:text-sm px-4 py-2 rounded-xl transition-all shadow-lg shadow-blue-600/20"
            >
              <Globe className="w-4 h-4" />
              <span>Consulter l'article original</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="flex items-center gap-2">
            {/* Share */}
            <button
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs sm:text-sm font-medium px-3.5 py-2 rounded-xl transition-colors border border-zinc-700"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-400">Lien copié !</span>
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4" />
                  <span>Partager</span>
                </>
              )}
            </button>

            {/* Bookmark */}
            <button
              onClick={() => onToggleBookmark(article)}
              className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium px-3.5 py-2 rounded-xl transition-colors border ${
                isBookmarked
                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-400'
                  : 'bg-zinc-800 hover:bg-zinc-700 border-zinc-700 text-zinc-300'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-amber-400' : ''}`} />
              <span>{isBookmarked ? 'Enregistré' : 'Favori'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
