/**
 * Standalone 3-file bundle generator (index.html, styles.css, app.js)
 * Clean, commented vanilla browser-ready implementation.
 */

export const STANDALONE_HTML = `<!DOCTYPE html>
<html lang="fr" class="dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>NOVA PULSE • Fil d'Actualité Temps Réel</title>
  <meta name="description" content="Fil d'actualité en temps réel à 3 colonnes : Togo & Afrique de l'Ouest, Animés/Mangas, CoD Mobile, Blood Strike.">
  <!-- Tailwind CSS via CDN -->
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          colors: {
            brand: {
              bg: '#09090b',
              card: '#121216',
              border: '#27272a'
            }
          }
        }
      }
    }
  </script>
  <!-- Lucide Icons via CDN -->
  <script src="https://unpkg.com/lucide@latest"></script>
  <!-- Styles personnalisés -->
  <link rel="stylesheet" href="styles.css">
</head>
<body class="bg-[#09090b] text-zinc-100 min-h-screen antialiased flex flex-col font-sans">

  <!-- Header Mobile / Top Bar -->
  <header class="lg:hidden sticky top-0 z-40 bg-[#09090b]/90 backdrop-blur-md border-b border-zinc-800 px-4 py-3 flex items-center justify-between">
    <div class="flex items-center gap-2">
      <div class="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></div>
      <span class="font-bold tracking-wider text-sm text-zinc-100">NOVA PULSE</span>
    </div>
    <div class="flex items-center gap-2">
      <button id="btn-mobile-refresh" class="p-2 text-zinc-400 hover:text-white bg-zinc-900 rounded-lg border border-zinc-800">
        <i data-lucide="refresh-cw" class="w-4 h-4"></i>
      </button>
    </div>
  </header>

  <!-- Layout Centré 3 Colonnes -->
  <div class="max-w-[1500px] w-full mx-auto px-2 sm:px-4 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 py-4">

    <!-- COLONNE GAUCHE : Navigation & Filtres Rapides (3 cols) -->
    <aside class="hidden lg:block lg:col-span-3 xl:col-span-3 sticky top-4 h-[calc(100vh-2rem)] overflow-y-auto pr-2">
      <div class="space-y-6">
        <!-- Logo & Titre -->
        <div class="p-4 rounded-2xl bg-zinc-900/50 border border-zinc-800/80">
          <div class="flex items-center gap-2.5 mb-1">
            <span class="w-3 h-3 rounded-full bg-emerald-400 shadow-[0_0_10px_#10b981] animate-pulse"></span>
            <h1 class="font-extrabold text-base tracking-wider text-white">NOVA PULSE</h1>
          </div>
          <p class="text-xs text-zinc-400 leading-relaxed">Fil d'actualité continu multi-sources en direct.</p>
        </div>

        <!-- Navigation par Catégories -->
        <div class="space-y-1">
          <p class="px-3 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider mb-2">Flux Thématiques</p>
          <button data-cat="all" class="cat-btn active w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold text-zinc-300 hover:bg-zinc-800/80 hover:text-white transition-all">
            <span class="flex items-center gap-2.5"><i data-lucide="sparkles" class="w-4 h-4 text-blue-400"></i> Pour vous (Tout)</span>
            <span id="count-all" class="text-[11px] px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400 font-mono">0</span>
          </button>
          <button data-cat="togo-afrique" class="cat-btn w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold text-zinc-300 hover:bg-zinc-800/80 hover:text-white transition-all">
            <span class="flex items-center gap-2.5"><i data-lucide="globe" class="w-4 h-4 text-emerald-400"></i> Togo & Afrique</span>
            <span id="count-togo" class="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-mono">0</span>
          </button>
          <button data-cat="anime-manga" class="cat-btn w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold text-zinc-300 hover:bg-zinc-800/80 hover:text-white transition-all">
            <span class="flex items-center gap-2.5"><i data-lucide="tv" class="w-4 h-4 text-purple-400"></i> Animés & Mangas</span>
            <span id="count-anime" class="text-[11px] px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400 font-mono">0</span>
          </button>
          <button data-cat="cod-mobile" class="cat-btn w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold text-zinc-300 hover:bg-zinc-800/80 hover:text-white transition-all">
            <span class="flex items-center gap-2.5"><i data-lucide="crosshair" class="w-4 h-4 text-amber-400"></i> CoD Mobile</span>
            <span id="count-cod" class="text-[11px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 font-mono">0</span>
          </button>
          <button data-cat="blood-strike" class="cat-btn w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold text-zinc-300 hover:bg-zinc-800/80 hover:text-white transition-all">
            <span class="flex items-center gap-2.5"><i data-lucide="shield-alert" class="w-4 h-4 text-rose-400"></i> Blood Strike</span>
            <span id="count-blood" class="text-[11px] px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-400 font-mono">0</span>
          </button>
          <button data-cat="favorites" class="cat-btn w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold text-zinc-300 hover:bg-zinc-800/80 hover:text-white transition-all">
            <span class="flex items-center gap-2.5"><i data-lucide="bookmark" class="w-4 h-4 text-amber-400"></i> Favoris Sauvegardés</span>
            <span id="count-fav" class="text-[11px] px-2 py-0.5 rounded-full bg-zinc-800 text-amber-400 font-mono">0</span>
          </button>
        </div>

        <!-- Outil Audio Synthèse Vocale -->
        <div class="p-3.5 rounded-xl bg-zinc-900/40 border border-zinc-800/60">
          <p class="text-xs font-semibold text-zinc-300 mb-2 flex items-center gap-1.5">
            <i data-lucide="volume-2" class="w-3.5 h-3.5 text-blue-400"></i> Synthèse Vocale
          </p>
          <button id="btn-audio-summary" class="w-full py-2 px-3 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-zinc-200 transition-colors flex items-center justify-center gap-2">
            <span>Écouter les titres</span>
          </button>
        </div>
      </div>
    </aside>

    <!-- COLONNE CENTRALE : Fil Chronologique (6 cols) -->
    <main class="lg:col-span-6 xl:col-span-6 space-y-4">
      <!-- Barre de Recherche & Contrôles -->
      <div class="sticky top-2 z-30 bg-[#09090b]/90 backdrop-blur-md p-3 rounded-2xl border border-zinc-800/80 shadow-xl space-y-3">
        <div class="relative flex items-center">
          <i data-lucide="search" class="w-4 h-4 text-zinc-400 absolute left-3.5"></i>
          <input
            id="search-input"
            type="text"
            placeholder="Rechercher par titre, extrait ou source... (/)"
            class="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-10 pr-10 py-2.5 text-xs sm:text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700"
          />
          <button id="btn-clear-search" class="hidden absolute right-3 text-zinc-500 hover:text-zinc-200">
            <i data-lucide="x" class="w-4 h-4"></i>
          </button>
        </div>

        <div class="flex items-center justify-between text-xs text-zinc-400 px-1">
          <div class="flex items-center gap-2">
            <span id="feed-status-text" class="text-zinc-400 font-medium">Chargement du flux...</span>
          </div>
          <button id="btn-refresh" class="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 transition-colors font-medium">
            <i data-lucide="rotate-cw" id="refresh-icon" class="w-3.5 h-3.5"></i>
            <span>Actualiser</span>
          </button>
        </div>
      </div>

      <!-- Skeleton Loaders (Affichés pendant la récupération) -->
      <div id="skeleton-container" class="space-y-4">
        <div class="linear-card rounded-2xl p-5 space-y-3">
          <div class="h-4 w-1/3 skeleton-shimmer rounded"></div>
          <div class="h-6 w-4/5 skeleton-shimmer rounded"></div>
          <div class="h-16 w-full skeleton-shimmer rounded"></div>
        </div>
        <div class="linear-card rounded-2xl p-5 space-y-3">
          <div class="h-4 w-1/4 skeleton-shimmer rounded"></div>
          <div class="h-6 w-3/4 skeleton-shimmer rounded"></div>
          <div class="h-16 w-full skeleton-shimmer rounded"></div>
        </div>
      </div>

      <!-- Container des Cartes d'Actualités -->
      <div id="articles-container" class="space-y-4"></div>

      <!-- État vide si aucun résultat -->
      <div id="empty-state" class="hidden linear-card rounded-2xl p-10 text-center space-y-3">
        <i data-lucide="inbox" class="w-10 h-10 text-zinc-600 mx-auto"></i>
        <h3 class="font-bold text-zinc-200 text-base">Aucun article ne correspond à vos critères</h3>
        <p class="text-xs text-zinc-500 max-w-sm mx-auto">Essayez de modifier votre recherche, de sélectionner une autre catégorie ou de rafraîchir le flux.</p>
        <button id="btn-reset-filters" class="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold rounded-xl text-zinc-200 transition-colors">
          Réinitialiser les filtres
        </button>
      </div>
    </main>

    <!-- COLONNE DROITE : Statut des Sources & Tendances (3 cols) -->
    <aside class="hidden lg:block lg:col-span-3 xl:col-span-3 sticky top-4 h-[calc(100vh-2rem)] overflow-y-auto pl-2 space-y-5">
      <!-- Moniteur de Statut des Sources -->
      <div class="linear-card rounded-2xl p-4 border border-zinc-800 space-y-3">
        <div class="flex items-center justify-between pb-2 border-b border-zinc-800/80">
          <h2 class="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
            <i data-lucide="activity" class="w-3.5 h-3.5 text-emerald-400"></i> Statut des Sources
          </h2>
          <span id="cache-indicator" class="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400">Direct</span>
        </div>
        <div id="sources-monitor-list" class="space-y-2 text-xs"></div>
        <button id="btn-force-reload" class="w-full mt-2 py-2 px-3 rounded-xl bg-zinc-800/80 hover:bg-zinc-800 border border-zinc-700/60 text-xs font-semibold text-zinc-200 transition-colors flex items-center justify-center gap-2">
          <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>
          <span>Forcer le rafraîchissement</span>
        </button>
      </div>

      <!-- Tendances / Mots-clés Populaire -->
      <div class="linear-card rounded-2xl p-4 border border-zinc-800 space-y-3">
        <h2 class="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
          <i data-lucide="flame" class="w-3.5 h-3.5 text-amber-400"></i> Tendances du Moment
        </h2>
        <div id="trending-tags-container" class="flex flex-wrap gap-1.5"></div>
      </div>
    </aside>

  </div>

  <script src="app.js"></script>
</body>
</html>`;

export const STANDALONE_CSS = `@charset "UTF-8";

/* ==========================================================================
   NOVA PULSE • Styles Personnalisés (Linear/X Dark #09090b)
   ========================================================================== */

:root {
  color-scheme: dark;
}

body {
  background-color: #09090b;
  color: #f4f4f5;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  overflow-x: hidden;
}

/* Scrollbar fine type Linear/X */
::-webkit-scrollbar {
  width: 5px;
  height: 5px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: #27272a;
  border-radius: 9999px;
}

::-webkit-scrollbar-thumb:hover {
  background: #3f3f46;
}

/* Linear Card Glassmorphism */
.linear-card {
  background-color: rgba(18, 18, 22, 0.75);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(39, 39, 42, 0.7);
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.linear-card:hover {
  border-color: rgba(63, 63, 70, 0.9);
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.4);
}

/* Glow Borders par catégorie */
.glow-togo:hover {
  border-color: rgba(16, 185, 129, 0.45);
  box-shadow: 0 4px 20px -2px rgba(16, 185, 129, 0.15);
}

.glow-anime:hover {
  border-color: rgba(168, 85, 247, 0.45);
  box-shadow: 0 4px 20px -2px rgba(168, 85, 247, 0.15);
}

.glow-cod:hover {
  border-color: rgba(245, 158, 11, 0.45);
  box-shadow: 0 4px 20px -2px rgba(245, 158, 11, 0.15);
}

.glow-blood:hover {
  border-color: rgba(244, 63, 94, 0.45);
  box-shadow: 0 4px 20px -2px rgba(244, 63, 94, 0.15);
}

/* Skeleton Loading Animation */
@keyframes shimmer {
  0% {
    background-position: -200% 0;
  }
  100% {
    background-position: 200% 0;
  }
}

.skeleton-shimmer {
  background: linear-gradient(
    90deg,
    rgba(39, 39, 42, 0.4) 25%,
    rgba(63, 63, 70, 0.7) 37%,
    rgba(39, 39, 42, 0.4) 63%
  );
  background-size: 200% 100%;
  animation: shimmer 1.8s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

/* Catégorie Bouton actif */
.cat-btn.active {
  background-color: rgba(39, 39, 42, 0.8);
  color: #ffffff;
  border-left: 2px solid #3b82f6;
}
`;

export const STANDALONE_JS = `/**
 * NOVA PULSE • Architecture Modulaire (app.js)
 * Récupération asynchrone (Promise.allSettled), Normalisation,
 * Cache LocalStorage TTL, Filtrage en temps réel et rendu DOM.
 */

// ============================================================================
// 1. CONFIGURATION & CONSTANTES
// ============================================================================
const CACHE_KEY = 'nova_pulse_articles_v1';
const CACHE_META_KEY = 'nova_pulse_meta_v1';
const BOOKMARKS_KEY = 'nova_pulse_bookmarks_v1';
const CACHE_TTL_MINUTES = 15;

const CORS_PROXY_ALLORIGINS = 'https://api.allorigins.win/raw?url=';
const CORS_PROXY_IO = 'https://corsproxy.io/?url=';

let state = {
  articles: [],
  sourcesStatus: [],
  activeCategory: 'all',
  searchQuery: '',
  selectedTag: null,
  bookmarks: JSON.parse(localStorage.getItem(BOOKMARKS_KEY) || '[]')
};

// ============================================================================
// 2. UTILITAIRES DE NORMALISATION
// ============================================================================
function cleanHtml(text) {
  if (!text) return '';
  return text.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ').replace(/\\s+/g, ' ').trim();
}

function normalizeUrl(url) {
  try {
    const u = new URL(url);
    ['utm_source', 'utm_medium', 'utm_campaign', 'ref', 'ocid'].forEach(p => u.searchParams.delete(p));
    return u.toString().replace(/\\/+$/, '');
  } catch {
    return (url || '').trim().replace(/\\/+$/, '');
  }
}

function formatRelativeTime(iso) {
  const diffSec = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diffSec < 60) return "À l'instant";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return \`il y a \${diffMin} min\`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return \`il y a \${diffHours} h\`;
  const diffDays = Math.floor(diffHours / 24);
  return \`il y a \${diffDays} j\`;
}

// ============================================================================
// 3. COUCHE RÉCUPÉRATION & SCRAPING (RÉSILECE AVEC PROMISE.ALLSETTLED)
// ============================================================================
async function fetchRssFeed(url, category, sourceName, icon) {
  const start = performance.now();
  try {
    const res = await fetch(\`https://api.rss2json.com/v1/api.json?rss_url=\${encodeURIComponent(url)}\`);
    const data = await res.json();
    if (data.status !== 'ok') throw new Error('RSS2JSON error');

    const articles = data.items.map((item, idx) => {
      let image = item.thumbnail || item.enclosure?.link || null;
      if (!image && typeof item.description === 'string') {
        const m = item.description.match(/<img[^>]+src=["']([^"']+)["']/i);
        if (m) image = m[1];
      }
      return {
        id: \`\${sourceName}-\${idx}-\${Date.now()}\`,
        title: cleanHtml(item.title),
        excerpt: cleanHtml(item.description || item.content).slice(0, 240) + '…',
        url: item.link,
        image,
        source: sourceName,
        category,
        publishedAt: new Date(item.pubDate || Date.now()).toISOString(),
        isScraped: false,
        sourceIcon: icon
      };
    });

    return {
      articles,
      status: { name: sourceName, status: 'online', latency: Math.round(performance.now() - start), count: articles.length }
    };
  } catch (err) {
    return {
      articles: [],
      status: { name: sourceName, status: 'error', latency: Math.round(performance.now() - start), count: 0 }
    };
  }
}

async function fetchAniListGraphQL() {
  const start = performance.now();
  try {
    const query = \`query { Page(page: 1, perPage: 10) { media(sort: TRENDING_DESC, type: ANIME, status: RELEASING) { id title { english romaji } description coverImage { large } siteUrl updatedAt } } }\`;
    const res = await fetch('https://graphql.anilist.co', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query })
    });
    const json = await res.json();
    const list = json?.data?.Page?.media || [];
    const articles = list.map(a => ({
      id: \`anilist-\${a.id}\`,
      title: \`[Tendance Anime] \${a.title.english || a.title.romaji}\`,
      excerpt: cleanHtml(a.description).slice(0, 240) + '…',
      url: a.siteUrl,
      image: a.coverImage?.large,
      source: 'AniList GraphQL',
      category: 'anime-manga',
      publishedAt: a.updatedAt ? new Date(a.updatedAt * 1000).toISOString() : new Date().toISOString(),
      isScraped: false,
      sourceIcon: '⚡'
    }));
    return {
      articles,
      status: { name: 'AniList GraphQL', status: 'online', latency: Math.round(performance.now() - start), count: articles.length }
    };
  } catch (e) {
    return {
      articles: [],
      status: { name: 'AniList GraphQL', status: 'error', latency: Math.round(performance.now() - start), count: 0 }
    };
  }
}

async function fetchRedditRss(subreddit, category, sourceName, icon) {
  const start = performance.now();
  try {
    const url = \`https://www.reddit.com/r/\${subreddit}/new.rss\`;
    const res = await fetch(\`https://api.rss2json.com/v1/api.json?rss_url=\${encodeURIComponent(url)}\`);
    const data = await res.json();
    if (data.status !== 'ok') throw new Error('Reddit RSS error');

    const articles = data.items.map((item, idx) => ({
      id: \`\${subreddit}-\${idx}\`,
      title: cleanHtml(item.title),
      excerpt: cleanHtml(item.description).slice(0, 240) + '…',
      url: item.link,
      image: item.thumbnail || null,
      source: sourceName,
      category,
      publishedAt: new Date(item.pubDate || Date.now()).toISOString(),
      isScraped: true,
      sourceIcon: icon
    }));

    return {
      articles,
      status: { name: sourceName, status: 'online', latency: Math.round(performance.now() - start), count: articles.length }
    };
  } catch {
    return {
      articles: [],
      status: { name: sourceName, status: 'error', latency: Math.round(performance.now() - start), count: 0 }
    };
  }
}

// Master Fetcher
async function loadFeedData(force = false) {
  // Vérifier le cache si force === false
  if (!force) {
    const cached = localStorage.getItem(CACHE_KEY);
    const meta = localStorage.getItem(CACHE_META_KEY);
    if (cached && meta) {
      const parsedMeta = JSON.parse(meta);
      const ageMin = (Date.now() - parsedMeta.timestamp) / 60000;
      if (ageMin < CACHE_TTL_MINUTES) {
        state.articles = JSON.parse(cached);
        state.sourcesStatus = parsedMeta.sourcesStatus.map(s => ({ ...s, status: 'cached' }));
        renderFeed();
        renderMonitor();
        return;
      }
    }
  }

  showSkeletons(true);

  const tasks = [
    fetchRssFeed('https://www.rfi.fr/fr/afrique/rss', 'togo-afrique', 'RFI Afrique', '🌍'),
    fetchRssFeed('https://www.france24.com/fr/afrique/rss', 'togo-afrique', 'France 24', '📡'),
    fetchRssFeed('https://www.animenewsnetwork.com/news/rss.xml', 'anime-manga', 'Anime News Network', '⛩️'),
    fetchAniListGraphQL(),
    fetchRedditRss('CallOfDutyMobile', 'cod-mobile', 'r/CallOfDutyMobile', '🎖️'),
    fetchRssFeed('https://gamingonphone.com/feed/', 'cod-mobile', 'GamingOnPhone CODM', '🎮'),
    fetchRedditRss('ProjectBloodstrikeBR', 'blood-strike', 'r/ProjectBloodstrikeBR', '🩸')
  ];

  const results = await Promise.allSettled(tasks);
  const allArticles = [];
  const allStatus = [];

  results.forEach(res => {
    if (res.status === 'fulfilled') {
      allArticles.push(...res.value.articles);
      allStatus.push(res.value.status);
    }
  });

  // Déduplication
  const seen = new Set();
  const unique = [];
  for (const a of allArticles) {
    const norm = normalizeUrl(a.url);
    if (!seen.has(norm)) {
      seen.add(norm);
      unique.push(a);
    }
  }

  // Tri chronologique
  unique.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));

  state.articles = unique;
  state.sourcesStatus = allStatus;

  // Sauvegarde cache
  localStorage.setItem(CACHE_KEY, JSON.stringify(unique));
  localStorage.setItem(CACHE_META_KEY, JSON.stringify({ timestamp: Date.now(), sourcesStatus: allStatus }));

  showSkeletons(false);
  renderFeed();
  renderMonitor();
}

// ============================================================================
// 4. RENDU DOM & FILTRES
// ============================================================================
function renderFeed() {
  const container = document.getElementById('articles-container');
  const emptyState = document.getElementById('empty-state');
  if (!container) return;

  // Filtrer
  let list = state.articles;
  if (state.activeCategory === 'favorites') {
    list = state.bookmarks;
  } else if (state.activeCategory !== 'all') {
    list = list.filter(a => a.category === state.activeCategory);
  }

  if (state.searchQuery) {
    const q = state.searchQuery.toLowerCase();
    list = list.filter(a => a.title.toLowerCase().includes(q) || a.excerpt.toLowerCase().includes(q) || a.source.toLowerCase().includes(q));
  }

  updateCategoryCounts();

  if (list.length === 0) {
    container.innerHTML = '';
    emptyState.classList.remove('hidden');
    return;
  }

  emptyState.classList.add('hidden');
  container.innerHTML = list.map(a => {
    const isBookmarked = state.bookmarks.some(b => b.url === a.url);
    const catBadges = {
      'togo-afrique': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
      'anime-manga': 'bg-purple-500/10 text-purple-400 border-purple-500/30',
      'cod-mobile': 'bg-amber-500/10 text-amber-400 border-amber-500/30',
      'blood-strike': 'bg-rose-500/10 text-rose-400 border-rose-500/30'
    };

    return \`
      <article class="linear-card glow-\${a.category.split('-')[0]} rounded-2xl p-5 transition-all">
        <div class="flex items-center justify-between text-xs mb-2">
          <div class="flex items-center gap-2">
            <span class="px-2 py-0.5 rounded-full text-[11px] font-semibold border \${catBadges[a.category] || 'bg-zinc-800 text-zinc-300'}">
              \${a.category.toUpperCase().replace('-', ' ')}
            </span>
            <span class="text-zinc-400 font-medium">\${a.sourceIcon || '📰'} \${a.source}</span>
          </div>
          <span class="text-zinc-500 font-mono text-[11px]">\${formatRelativeTime(a.publishedAt)}</span>
        </div>
        <h2 class="text-base sm:text-lg font-bold text-zinc-100 hover:text-blue-400 transition-colors mb-2">
          <a href="\${a.url}" target="_blank" rel="noopener noreferrer">\${a.title}</a>
        </h2>
        <p class="text-zinc-400 text-xs sm:text-sm leading-relaxed mb-3">\${a.excerpt}</p>
        \${a.image ? \`<div class="w-full h-48 rounded-xl overflow-hidden mb-3 bg-zinc-900"><img src="\${a.image}" class="w-full h-full object-cover" onerror="this.parentElement.style.display='none'"></div>\` : ''}
        <div class="flex items-center justify-between pt-3 border-t border-zinc-800/80 text-xs">
          <a href="\${a.url}" target="_blank" rel="noopener noreferrer" class="text-blue-400 hover:underline font-medium">Lire l'article &rarr;</a>
          <button onclick="toggleBookmarkByUrl('\${encodeURIComponent(a.url)}')" class="p-1.5 rounded-lg text-zinc-400 hover:text-amber-400">
            \${isBookmarked ? '★ Enregistré' : '☆ Sauvegarder'}
          </button>
        </div>
      </article>
    \`;
  }).join('');

  if (window.lucide) window.lucide.createIcons();
}

function renderMonitor() {
  const container = document.getElementById('sources-monitor-list');
  if (!container) return;

  container.innerHTML = state.sourcesStatus.map(s => {
    const isCached = s.status === 'cached';
    const isOnline = s.status === 'online';
    const color = isCached ? 'text-yellow-400 bg-yellow-500/10' : isOnline ? 'text-emerald-400 bg-emerald-500/10' : 'text-rose-400 bg-rose-500/10';
    const label = isCached ? 'Cache' : isOnline ? 'En ligne' : 'Erreur';

    return \`
      <div class="flex items-center justify-between p-2 rounded-lg bg-zinc-900/60 border border-zinc-800/60">
        <span class="font-medium text-zinc-300 truncate max-w-[130px]">\${s.name}</span>
        <div class="flex items-center gap-2">
          <span class="font-mono text-[10px] text-zinc-500">\${s.latency}ms</span>
          <span class="px-2 py-0.5 rounded text-[10px] font-semibold \${color}">\${label}</span>
        </div>
      </div>
    \`;
  }).join('');
}

function updateCategoryCounts() {
  const getCount = (cat) => state.articles.filter(a => a.category === cat).length;
  document.getElementById('count-all').textContent = state.articles.length;
  document.getElementById('count-togo').textContent = getCount('togo-afrique');
  document.getElementById('count-anime').textContent = getCount('anime-manga');
  document.getElementById('count-cod').textContent = getCount('cod-mobile');
  document.getElementById('count-blood').textContent = getCount('blood-strike');
  document.getElementById('count-fav').textContent = state.bookmarks.length;
}

function showSkeletons(show) {
  const sk = document.getElementById('skeleton-container');
  if (sk) sk.style.display = show ? 'block' : 'none';
}

window.toggleBookmarkByUrl = function(encodedUrl) {
  const url = decodeURIComponent(encodedUrl);
  const article = state.articles.find(a => a.url === url);
  if (!article) return;
  const idx = state.bookmarks.findIndex(b => b.url === url);
  if (idx > -1) state.bookmarks.splice(idx, 1);
  else state.bookmarks.unshift(article);
  localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(state.bookmarks));
  renderFeed();
};

// ============================================================================
// 5. ÉVÉNEMENTS & INITIALISATION
// ============================================================================
document.addEventListener('DOMContentLoaded', () => {
  if (window.lucide) window.lucide.createIcons();

  // Catégories
  document.querySelectorAll('.cat-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.activeCategory = btn.dataset.cat;
      renderFeed();
    });
  });

  // Recherche
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      renderFeed();
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === '/' && document.activeElement !== searchInput) {
        e.preventDefault();
        searchInput.focus();
      }
    });
  }

  // Refresh
  document.getElementById('btn-refresh')?.addEventListener('click', () => loadFeedData(true));
  document.getElementById('btn-force-reload')?.addEventListener('click', () => loadFeedData(true));

  // Premier chargement
  loadFeedData(false);
});
`;
