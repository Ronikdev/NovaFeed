import React from 'react';
import { CategoryId, ViewMode } from '../types/feed';
import {
  Sparkles,
  Globe,
  Tv,
  Crosshair,
  ShieldAlert,
  Bookmark,
  Volume2,
  VolumeX,
  FileCode,
  SlidersHorizontal,
  Trash2,
  Wifi,
  ExternalLink
} from 'lucide-react';

interface NavigationColProps {
  activeCategory: CategoryId;
  onSelectCategory: (cat: CategoryId) => void;
  categoryCounts: Record<CategoryId, number>;
  viewMode: ViewMode;
  onChangeViewMode: (mode: ViewMode) => void;
  onOpenCodeModal: () => void;
  onClearCache: () => void;
  isReadingAudio: boolean;
  onToggleAudioSummary: () => void;
  totalArticles: number;
}

export const NavigationCol: React.FC<NavigationColProps> = ({
  activeCategory,
  onSelectCategory,
  categoryCounts,
  viewMode,
  onChangeViewMode,
  onOpenCodeModal,
  onClearCache,
  isReadingAudio,
  onToggleAudioSummary,
  totalArticles
}) => {
  const navItems: {
    id: CategoryId;
    label: string;
    icon: React.ReactNode;
    colorClass: string;
    activeBorder: string;
    badgeClass: string;
  }[] = [
    {
      id: 'all',
      label: 'Pour vous (Tout)',
      icon: <Sparkles className="w-4 h-4 text-blue-400" />,
      colorClass: 'text-blue-400',
      activeBorder: 'border-blue-500 bg-blue-500/10 text-white',
      badgeClass: 'bg-zinc-800 text-zinc-400'
    },
    {
      id: 'togo-afrique',
      label: 'Togo & Afrique',
      icon: <Globe className="w-4 h-4 text-emerald-400" />,
      colorClass: 'text-emerald-400',
      activeBorder: 'border-emerald-500 bg-emerald-500/10 text-white',
      badgeClass: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
    },
    {
      id: 'anime-manga',
      label: 'Animés & Mangas',
      icon: <Tv className="w-4 h-4 text-purple-400" />,
      colorClass: 'text-purple-400',
      activeBorder: 'border-purple-500 bg-purple-500/10 text-white',
      badgeClass: 'bg-purple-500/15 text-purple-400 border border-purple-500/30'
    },
    {
      id: 'cod-mobile',
      label: 'CoD Mobile',
      icon: <Crosshair className="w-4 h-4 text-amber-400" />,
      colorClass: 'text-amber-400',
      activeBorder: 'border-amber-500 bg-amber-500/10 text-white',
      badgeClass: 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
    },
    {
      id: 'blood-strike',
      label: 'Blood Strike',
      icon: <ShieldAlert className="w-4 h-4 text-rose-400" />,
      colorClass: 'text-rose-400',
      activeBorder: 'border-rose-500 bg-rose-500/10 text-white',
      badgeClass: 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
    },
    {
      id: 'favorites',
      label: 'Favoris Sauvegardés',
      icon: <Bookmark className="w-4 h-4 text-amber-400" />,
      colorClass: 'text-amber-400',
      activeBorder: 'border-amber-500 bg-amber-500/10 text-white',
      badgeClass: 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
    }
  ];

  return (
    <aside className="space-y-5">
      {/* Brand Header */}
      <div className="linear-card rounded-2xl p-4 border border-zinc-800">
        <div className="flex items-center gap-2.5 mb-1.5">
          <div className="relative flex items-center justify-center">
            <span className="w-3 h-3 rounded-full bg-emerald-400 shadow-[0_0_12px_#10b981] animate-pulse" />
            <span className="absolute w-5 h-5 rounded-full bg-emerald-500/30 animate-ping" />
          </div>
          <div>
            <h1 className="font-extrabold text-base tracking-wider text-white leading-none flex items-center gap-1.5">
              <span>NOVA FEED</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 font-normal">
                LIVE
              </span>
            </h1>
          </div>
        </div>
        <p className="text-xs text-zinc-400 leading-relaxed">
          Fil chronologique unifié et résilient : Togo, Animés, CoD Mobile & Blood Strike.
        </p>

        <div className="mt-3 pt-3 border-t border-zinc-800/80 flex items-center justify-between text-[11px] text-zinc-500">
          <span className="flex items-center gap-1.5">
            <Wifi className="w-3.5 h-3.5 text-emerald-400" />
            <span>Multi-sources & CORS Fallback</span>
          </span>
          <span className="font-mono text-zinc-400">{totalArticles} flux</span>
        </div>
      </div>

      {/* Primary Category Navigation */}
      <div className="space-y-1">
        <div className="px-3 pb-1 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider flex items-center justify-between">
          <span>Flux Thématiques</span>
          <span className="text-[10px] text-zinc-600 font-mono">EN DIRECT</span>
        </div>

        {navItems.map((item) => {
          const isActive = activeCategory === item.id;
          const count = categoryCounts[item.id] || 0;

          return (
            <button
              key={item.id}
              onClick={() => onSelectCategory(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all group ${
                isActive
                  ? `border-l-2 shadow-sm ${item.activeBorder}`
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/80 border-l-2 border-transparent'
              }`}
            >
              <div className="flex items-center gap-2.5">
                {item.icon}
                <span className="truncate">{item.label}</span>
              </div>
              <span
                className={`text-[11px] font-mono px-2 py-0.5 rounded-full transition-colors ${
                  isActive ? 'bg-zinc-800 text-white' : item.badgeClass
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Density & View Mode Selector */}
      <div className="linear-card rounded-xl p-3 border border-zinc-800 space-y-2">
        <div className="flex items-center justify-between text-xs text-zinc-400">
          <span className="flex items-center gap-1.5 font-medium">
            <SlidersHorizontal className="w-3.5 h-3.5 text-zinc-400" />
            <span>Mode d'affichage</span>
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1 bg-zinc-900 p-1 rounded-lg border border-zinc-800/80 text-xs">
          <button
            onClick={() => onChangeViewMode('comfortable')}
            className={`py-1.5 px-2 rounded-md font-medium transition-all ${
              viewMode === 'comfortable'
                ? 'bg-zinc-800 text-white shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Confort
          </button>
          <button
            onClick={() => onChangeViewMode('compact')}
            className={`py-1.5 px-2 rounded-md font-medium transition-all ${
              viewMode === 'compact'
                ? 'bg-zinc-800 text-white shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Compact
          </button>
          <button
            onClick={() => onChangeViewMode('cards')}
            className={`py-1.5 px-2 rounded-md font-medium transition-all ${
              viewMode === 'cards'
                ? 'bg-zinc-800 text-white shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Cartes
          </button>
        </div>
      </div>

      {/* Audio Text-to-Speech Headline Reader */}
      <div className="linear-card rounded-xl p-3 border border-zinc-800 space-y-2">
        <div className="flex items-center justify-between text-xs text-zinc-300">
          <span className="font-semibold flex items-center gap-1.5">
            <Volume2 className="w-3.5 h-3.5 text-blue-400" />
            <span>Lecteur Vocal Express</span>
          </span>
          {isReadingAudio && (
            <span className="text-[10px] text-blue-400 font-mono animate-pulse">Lecture...</span>
          )}
        </div>
        <p className="text-[11px] text-zinc-400 leading-snug">
          Écoutez le résumé oral des 3 derniers gros titres de votre fil d'actualité.
        </p>
        <button
          onClick={onToggleAudioSummary}
          className={`w-full py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
            isReadingAudio
              ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/20'
              : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200'
          }`}
        >
          {isReadingAudio ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          <span>{isReadingAudio ? 'Arrêter la synthèse' : 'Écouter les titres'}</span>
        </button>
      </div>

      {/* Source Code Modal Trigger & Standalone Link */}
      <div className="p-3 rounded-xl bg-gradient-to-br from-zinc-900/90 to-zinc-950 border border-zinc-800/80 space-y-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-zinc-200">
          <FileCode className="w-4 h-4 text-emerald-400" />
          <span>Fichiers Sources (3 Fichiers)</span>
        </div>
        <p className="text-[11px] text-zinc-400 leading-snug">
          Code propre et commenté : index.html, styles.css et app.js prêts pour navigateur.
        </p>
        <div className="flex items-center gap-2 pt-1">
          <button
            onClick={onOpenCodeModal}
            className="flex-1 py-1.5 px-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-xs font-semibold text-zinc-200 transition-colors flex items-center justify-center gap-1.5"
          >
            <span>Voir le code</span>
          </button>
          <a
            href="/standalone/index.html"
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-300 hover:text-white transition-colors"
            title="Ouvrir la version standalone 3-fichiers"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Cache & LocalStorage reset */}
      <div className="pt-2 border-t border-zinc-800/60 flex items-center justify-between text-[11px] text-zinc-500">
        <span>Cache LocalStorage</span>
        <button
          onClick={onClearCache}
          className="flex items-center gap-1 text-zinc-500 hover:text-rose-400 transition-colors"
          title="Vider le cache d'actualités"
        >
          <Trash2 className="w-3 h-3" />
          <span>Vider cache</span>
        </button>
      </div>
    </aside>
  );
};
