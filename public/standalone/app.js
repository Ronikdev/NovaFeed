/**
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
  return text
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeUrl(url) {
  try {
    const u = new URL(url);
    ['utm_source', 'utm_medium', 'utm_campaign', 'ref', 'ocid'].forEach((p) =>
      u.searchParams.delete(p)
    );
    return u.toString().replace(/\/+$/, '');
  } catch {
    return (url || '').trim().replace(/\/+$/, '');
  }
}

function formatRelativeTime(iso) {
  const diffSec = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diffSec < 60) return "À l'instant";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `il y a ${diffMin} min`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `il y a ${diffHours} h`;
  const diffDays = Math.floor(diffHours / 24);
  return `il y a ${diffDays} j`;
}

// ============================================================================
// 3. COUCHE RÉCUPÉRATION & SCRAPING (RÉSILIENT AVEC PROMISE.ALLSETTLED)
// ============================================================================
async function fetchRssFeed(url, category, sourceName, icon) {
  const start = performance.now();
  try {
    const res = await fetch(
      `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(url)}`
    );
    const data = await res.json();
    if (data.status !== 'ok') throw new Error('RSS2JSON error');

    const articles = data.items.map((item, idx) => {
      let image = item.thumbnail || item.enclosure?.link || null;
      if (!image && typeof item.description === 'string') {
        const m = item.description.match(/<img[^>]+src=["']([^"']+)["']/i);
        if (m) image = m[1];
      }
      return {
        id: `${sourceName}-${idx}-${Date.now()}`,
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
      status: {
        name: sourceName,
        status: 'online',
        latency: Math.round(performance.now() - start),
        count: articles.length
      }
    };
  } catch (err) {
    return {
      articles: [],
      status: {
        name: sourceName,
        status: 'error',
        latency: Math.round(performance.now() - start),
        count: 0
      }
    };
  }
}

async function fetchAniListGraphQL() {
  const start = performance.now();
  try {
    const query = `query { Page(page: 1, perPage: 10) { media(sort: TRENDING_DESC, type: ANIME, status: RELEASING) { id title { english romaji } description coverImage { large } siteUrl updatedAt } } }`;
    const res = await fetch('https://graphql.anilist.co', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query })
    });
    const json = await res.json();
    const list = json?.data?.Page?.media || [];
    const articles = list.map((a) => ({
      id: `anilist-${a.id}`,
      title: `[Tendance Anime] ${a.title.english || a.title.romaji}`,
      excerpt: cleanHtml(a.description).slice(0, 240) + '…',
      url: a.siteUrl,
      image: a.coverImage?.large,
      source: 'AniList GraphQL',
      category: 'anime-manga',
      publishedAt: a.updatedAt
        ? new Date(a.updatedAt * 1000).toISOString()
        : new Date().toISOString(),
      isScraped: false,
      sourceIcon: '⚡'
    }));
    return {
      articles,
      status: {
        name: 'AniList GraphQL',
        status: 'online',
        latency: Math.round(performance.now() - start),
        count: articles.length
      }
    };
  } catch (e) {
    return {
      articles: [],
      status: {
        name: 'AniList GraphQL',
        status: 'error',
        latency: Math.round(performance.now() - start),
        count: 0
      }
    };
  }
}

async function fetchRedditRss(subreddit, category, sourceName, icon) {
  const start = performance.now();
  try {
    const url = `https://www.reddit.com/r/${subreddit}/new.rss`;
    const res = await fetch(
      `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(url)}`
    );
    const data = await res.json();
    if (data.status !== 'ok') throw new Error('Reddit RSS error');

    const articles = data.items.map((item, idx) => ({
      id: `${subreddit}-${idx}`,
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
      status: {
        name: sourceName,
        status: 'online',
        latency: Math.round(performance.now() - start),
        count: articles.length
      }
    };
  } catch {
    return {
      articles: [],
      status: {
        name: sourceName,
        status: 'error',
        latency: Math.round(performance.now() - start),
        count: 0
      }
    };
  }
}

// Master Fetcher
async function loadFeedData(force = false) {
  const statusText = document.getElementById('feed-status-text');
  const cacheIndicator = document.getElementById('cache-indicator');

  if (statusText) statusText.textContent = 'Synchronisation du fil...';

  // Vérifier le cache si force === false
  if (!force) {
    const cached = localStorage.getItem(CACHE_KEY);
    const meta = localStorage.getItem(CACHE_META_KEY);
    if (cached && meta) {
      const parsedMeta = JSON.parse(meta);
      const ageMin = (Date.now() - parsedMeta.timestamp) / 60000;
      if (ageMin < CACHE_TTL_MINUTES) {
        state.articles = JSON.parse(cached);
        state.sourcesStatus = (parsedMeta.sourcesStatus || []).map((s) => ({
          ...s,
          status: 'cached'
        }));
        if (statusText) statusText.textContent = `${state.articles.length} articles synchronisés`;
        if (cacheIndicator) {
          cacheIndicator.textContent = 'Cache (TTL 15m)';
          cacheIndicator.className =
            'text-[10px] font-mono px-2 py-0.5 rounded-full bg-yellow-500/10 text-yellow-400';
        }
        showSkeletons(false);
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
    fetchRssFeed(
      'https://www.animenewsnetwork.com/news/rss.xml',
      'anime-manga',
      'Anime News Network',
      '⛩️'
    ),
    fetchAniListGraphQL(),
    fetchRedditRss('CallOfDutyMobile', 'cod-mobile', 'r/CallOfDutyMobile', '🎖️'),
    fetchRssFeed('https://gamingonphone.com/feed/', 'cod-mobile', 'GamingOnPhone CODM', '🎮'),
    fetchRedditRss('ProjectBloodstrikeBR', 'blood-strike', 'r/ProjectBloodstrikeBR', '🩸')
  ];

  const results = await Promise.allSettled(tasks);
  const allArticles = [];
  const allStatus = [];

  results.forEach((res) => {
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
  unique.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  state.articles = unique;
  state.sourcesStatus = allStatus;

  // Sauvegarde cache
  localStorage.setItem(CACHE_KEY, JSON.stringify(unique));
  localStorage.setItem(
    CACHE_META_KEY,
    JSON.stringify({ timestamp: Date.now(), sourcesStatus: allStatus })
  );

  if (statusText) statusText.textContent = `${unique.length} articles synchronisés en direct`;
  if (cacheIndicator) {
    cacheIndicator.textContent = 'En ligne';
    cacheIndicator.className =
      'text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400';
  }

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
    list = list.filter((a) => a.category === state.activeCategory);
  }

  if (state.searchQuery) {
    const q = state.searchQuery.toLowerCase();
    list = list.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.source.toLowerCase().includes(q)
    );
  }

  updateCategoryCounts();

  if (list.length === 0) {
    container.innerHTML = '';
    emptyState?.classList.remove('hidden');
    return;
  }

  emptyState?.classList.add('hidden');
  container.innerHTML = list
    .map((a) => {
      const isBookmarked = state.bookmarks.some((b) => b.url === a.url);
      const catBadges = {
        'togo-afrique': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
        'anime-manga': 'bg-purple-500/10 text-purple-400 border-purple-500/30',
        'cod-mobile': 'bg-amber-500/10 text-amber-400 border-amber-500/30',
        'blood-strike': 'bg-rose-500/10 text-rose-400 border-rose-500/30'
      };

      return `
      <article class="linear-card glow-${a.category.split('-')[0]} rounded-2xl p-5 transition-all">
        <div class="flex items-center justify-between text-xs mb-2">
          <div class="flex items-center gap-2">
            <span class="px-2 py-0.5 rounded-full text-[11px] font-semibold border ${catBadges[a.category] || 'bg-zinc-800 text-zinc-300'}">
              ${a.category.toUpperCase().replace('-', ' ')}
            </span>
            <span class="text-zinc-400 font-medium">${a.sourceIcon || '📰'} ${a.source}</span>
          </div>
          <span class="text-zinc-500 font-mono text-[11px]">${formatRelativeTime(a.publishedAt)}</span>
        </div>
        <h2 class="text-base sm:text-lg font-bold text-zinc-100 hover:text-blue-400 transition-colors mb-2">
          <a href="${a.url}" target="_blank" rel="noopener noreferrer">${a.title}</a>
        </h2>
        <p class="text-zinc-400 text-xs sm:text-sm leading-relaxed mb-3">${a.excerpt}</p>
        ${a.image ? `<div class="w-full h-48 rounded-xl overflow-hidden mb-3 bg-zinc-900"><img src="${a.image}" class="w-full h-full object-cover" onerror="this.parentElement.style.display='none'"></div>` : ''}
        <div class="flex items-center justify-between pt-3 border-t border-zinc-800/80 text-xs">
          <a href="${a.url}" target="_blank" rel="noopener noreferrer" class="text-blue-400 hover:underline font-medium">Lire l'article &rarr;</a>
          <button onclick="toggleBookmarkByUrl('${encodeURIComponent(a.url)}')" class="p-1.5 rounded-lg text-zinc-400 hover:text-amber-400">
            ${isBookmarked ? '★ Enregistré' : '☆ Sauvegarder'}
          </button>
        </div>
      </article>
    `;
    })
    .join('');

  if (window.lucide) window.lucide.createIcons();
}

function renderMonitor() {
  const container = document.getElementById('sources-monitor-list');
  if (!container) return;

  container.innerHTML = state.sourcesStatus
    .map((s) => {
      const isCached = s.status === 'cached';
      const isOnline = s.status === 'online';
      const color = isCached
        ? 'text-yellow-400 bg-yellow-500/10'
        : isOnline
          ? 'text-emerald-400 bg-emerald-500/10'
          : 'text-rose-400 bg-rose-500/10';
      const label = isCached ? 'Cache' : isOnline ? 'En ligne' : 'Erreur';

      return `
      <div class="flex items-center justify-between p-2 rounded-lg bg-zinc-900/60 border border-zinc-800/60">
        <span class="font-medium text-zinc-300 truncate max-w-[130px]">${s.name}</span>
        <div class="flex items-center gap-2">
          <span class="font-mono text-[10px] text-zinc-500">${s.latency}ms</span>
          <span class="px-2 py-0.5 rounded text-[10px] font-semibold ${color}">${label}</span>
        </div>
      </div>
    `;
    })
    .join('');
}

function updateCategoryCounts() {
  const getCount = (cat) => state.articles.filter((a) => a.category === cat).length;
  const countAll = document.getElementById('count-all');
  const countTogo = document.getElementById('count-togo');
  const countAnime = document.getElementById('count-anime');
  const countCod = document.getElementById('count-cod');
  const countBlood = document.getElementById('count-blood');
  const countFav = document.getElementById('count-fav');

  if (countAll) countAll.textContent = state.articles.length;
  if (countTogo) countTogo.textContent = getCount('togo-afrique');
  if (countAnime) countAnime.textContent = getCount('anime-manga');
  if (countCod) countCod.textContent = getCount('cod-mobile');
  if (countBlood) countBlood.textContent = getCount('blood-strike');
  if (countFav) countFav.textContent = state.bookmarks.length;
}

function showSkeletons(show) {
  const sk = document.getElementById('skeleton-container');
  if (sk) sk.style.display = show ? 'block' : 'none';
}

window.toggleBookmarkByUrl = function (encodedUrl) {
  const url = decodeURIComponent(encodedUrl);
  const article = state.articles.find((a) => a.url === url);
  if (!article) return;
  const idx = state.bookmarks.findIndex((b) => b.url === url);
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
  document.querySelectorAll('.cat-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.cat-btn').forEach((b) => b.classList.remove('active'));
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

  // Audio summary
  document.getElementById('btn-audio-summary')?.addEventListener('click', () => {
    if (!('speechSynthesis' in window)) return;
    const topTitles = state.articles.slice(0, 3).map((a) => a.title).join('. ');
    const u = new SpeechSynthesisUtterance(`Voici les derniers titres : ${topTitles}`);
    u.lang = 'fr-FR';
    window.speechSynthesis.speak(u);
  });

  // Premier chargement
  loadFeedData(false);
});
