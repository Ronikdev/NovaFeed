import { Article, ArticleCategory, SourceStatus } from '../types/feed';
import {
  cleanHtmlText,
  extractTags,
  estimateReadingTime,
  toSafeIsoDate,
  deduplicateArticles
} from './normalizer';
import { FALLBACK_BACKUP_ARTICLES } from './mockData';

// Public CORS Proxies with fallback chain
const CORS_PROXY_ALLORIGINS = 'https://api.allorigins.win/raw?url=';
const CORS_PROXY_IO = 'https://corsproxy.io/?url=';

/**
 * Utility to fetch with timeout
 */
async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs: number = 7500
): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal
    });
    return response;
  } finally {
    clearTimeout(id);
  }
}

/**
 * 1. Fetch RSS feed via rss2json
 */
export async function fetchRssFeedViaRss2Json(
  rssUrl: string,
  category: ArticleCategory,
  sourceName: string,
  sourceIcon: string = '📰'
): Promise<{ articles: Article[]; status: SourceStatus }> {
  const startTime = performance.now();
  const sourceId = `rss-${sourceName.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;

  try {
    const target = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`;
    const res = await fetchWithTimeout(target, {}, 8000);

    if (!res.ok) {
      throw new Error(`HTTP Error ${res.status}`);
    }

    const data = await res.json();

    if (data.status !== 'ok' || !Array.isArray(data.items)) {
      throw new Error(data.message || 'Invalid RSS format from rss2json');
    }

    const articles: Article[] = data.items.map((item: any, idx: number) => {
      // Find best image from enclosure, thumbnail, or content img
      let image: string | null = null;
      if (item.thumbnail && item.thumbnail.startsWith('http')) {
        image = item.thumbnail;
      } else if (item.enclosure && item.enclosure.link && item.enclosure.link.startsWith('http')) {
        image = item.enclosure.link;
      } else if (typeof item.description === 'string') {
        const imgMatch = item.description.match(/<img[^>]+src=["']([^"']+)["']/i);
        if (imgMatch && imgMatch[1] && imgMatch[1].startsWith('http')) {
          image = imgMatch[1];
        }
      }

      const cleanTitle = cleanHtmlText(item.title) || 'Actualité sans titre';
      const cleanExcerpt = cleanHtmlText(item.description || item.content) || cleanTitle;

      return {
        id: `${sourceId}-${idx}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: cleanTitle,
        excerpt: cleanExcerpt.slice(0, 260) + (cleanExcerpt.length > 260 ? '…' : ''),
        url: item.link || rssUrl,
        image,
        source: sourceName,
        category,
        publishedAt: toSafeIsoDate(item.pubDate),
        isScraped: false,
        author: item.author || sourceName,
        tags: extractTags(cleanTitle, cleanExcerpt, category),
        readTimeMinutes: estimateReadingTime(cleanExcerpt),
        sourceIcon
      };
    });

    const latencyMs = Math.round(performance.now() - startTime);

    return {
      articles,
      status: {
        id: sourceId,
        name: sourceName,
        category,
        status: 'online',
        latencyMs,
        itemsCount: articles.length,
        lastFetched: new Date().toISOString(),
        endpointType: 'rss2json'
      }
    };
  } catch (err: any) {
    const latencyMs = Math.round(performance.now() - startTime);
    return {
      articles: [],
      status: {
        id: sourceId,
        name: sourceName,
        category,
        status: 'error',
        latencyMs,
        itemsCount: 0,
        lastFetched: null,
        errorMessage: err.message || 'Erreur de connexion',
        endpointType: 'rss2json'
      }
    };
  }
}

/**
 * 2. Fetch AniList GraphQL API for Trending Anime & Mangas
 */
export async function fetchAniListTrending(): Promise<{ articles: Article[]; status: SourceStatus }> {
  const startTime = performance.now();
  const sourceId = 'anilist-graphql';

  try {
    const query = `
      query {
        Page(page: 1, perPage: 12) {
          media(sort: TRENDING_DESC, type: ANIME, status_in: [RELEASING, NOT_YET_RELEASED]) {
            id
            title { english romaji userPreferred }
            description
            coverImage { extraLarge large }
            siteUrl
            updatedAt
            genres
            averageScore
            status
            nextAiringEpisode { episode airingAt }
          }
        }
      }
    `;

    const res = await fetchWithTimeout(
      'https://graphql.anilist.co',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({ query })
      },
      8000
    );

    if (!res.ok) {
      throw new Error(`AniList HTTP ${res.status}`);
    }

    const json = await res.json();
    const mediaList = json?.data?.Page?.media || [];

    const articles: Article[] = mediaList.map((anime: any) => {
      const title =
        anime.title.english || anime.title.romaji || anime.title.userPreferred || 'Nouvelle Sortie Anime';
      const cleanDesc = cleanHtmlText(anime.description) || `Diffusion en cours : ${title}. Suivez les derniers épisodes et nouveautés.`;

      const tags = ['#Anime', ...(anime.genres || []).slice(0, 2).map((g: string) => `#${g}`)];

      return {
        id: `anilist-${anime.id}`,
        title: `[Tendance Anime] ${title} - Nouveautés & Sorties`,
        excerpt: cleanDesc.slice(0, 260) + (cleanDesc.length > 260 ? '…' : ''),
        url: anime.siteUrl || `https://anilist.co/anime/${anime.id}`,
        image: anime.coverImage?.extraLarge || anime.coverImage?.large || null,
        source: 'AniList GraphQL',
        category: 'anime-manga' as ArticleCategory,
        publishedAt: anime.updatedAt
          ? new Date(anime.updatedAt * 1000).toISOString()
          : new Date().toISOString(),
        isScraped: false,
        author: 'AniList Community',
        tags,
        readTimeMinutes: estimateReadingTime(cleanDesc),
        score: anime.averageScore ? Math.round(anime.averageScore / 10) : undefined,
        sourceIcon: '⚡'
      };
    });

    const latencyMs = Math.round(performance.now() - startTime);

    return {
      articles,
      status: {
        id: sourceId,
        name: 'AniList API GraphQL',
        category: 'anime-manga',
        status: 'online',
        latencyMs,
        itemsCount: articles.length,
        lastFetched: new Date().toISOString(),
        endpointType: 'graphql'
      }
    };
  } catch (err: any) {
    const latencyMs = Math.round(performance.now() - startTime);
    return {
      articles: [],
      status: {
        id: sourceId,
        name: 'AniList API GraphQL',
        category: 'anime-manga',
        status: 'error',
        latencyMs,
        itemsCount: 0,
        lastFetched: null,
        errorMessage: err.message || 'Erreur de requête GraphQL',
        endpointType: 'graphql'
      }
    };
  }
}

/**
 * 3. Fetch Reddit community feed with resilient fallback (JSON -> RSS via rss2json)
 */
export async function fetchRedditFeed(
  subreddit: string,
  category: ArticleCategory,
  sourceName: string,
  sourceIcon: string = '👾'
): Promise<{ articles: Article[]; status: SourceStatus }> {
  const startTime = performance.now();
  const sourceId = `reddit-${subreddit.toLowerCase()}`;

  // Step 1: Try Reddit RSS via rss2json (which works stably and bypasses browser 403 on Reddit JSON)
  try {
    const rssUrl = `https://www.reddit.com/r/${subreddit}/new.rss`;
    const target = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`;
    const res = await fetchWithTimeout(target, {}, 8000);

    if (res.ok) {
      const data = await res.json();
      if (data.status === 'ok' && Array.isArray(data.items) && data.items.length > 0) {
        const articles: Article[] = data.items.map((item: any, idx: number) => {
          // Check thumbnail or image from description
          let image: string | null = null;
          if (item.thumbnail && item.thumbnail.startsWith('http') && !item.thumbnail.includes('default') && !item.thumbnail.includes('self')) {
            image = item.thumbnail;
          } else if (item.enclosure && item.enclosure.link && item.enclosure.link.startsWith('http')) {
            image = item.enclosure.link;
          } else if (typeof item.description === 'string') {
            const imgMatch = item.description.match(/<img[^>]+src=["']([^"']+)["']/i);
            if (imgMatch && imgMatch[1] && imgMatch[1].startsWith('http')) {
              image = imgMatch[1];
            }
          }

          const cleanTitle = cleanHtmlText(item.title) || 'Publication Reddit';
          let cleanDesc = cleanHtmlText(item.description || item.content);
          if (cleanDesc.includes('submitted by') || cleanDesc.length < 15) {
            cleanDesc = `Discussion et actualités de la communauté r/${subreddit} : ${cleanTitle}`;
          }

          return {
            id: `${sourceId}-${idx}-${Date.now()}`,
            title: cleanTitle,
            excerpt: cleanDesc.slice(0, 240) + (cleanDesc.length > 240 ? '…' : ''),
            url: item.link || `https://www.reddit.com/r/${subreddit}`,
            image,
            source: sourceName,
            category,
            publishedAt: toSafeIsoDate(item.pubDate),
            isScraped: true,
            author: item.author || `u/${subreddit}`,
            tags: extractTags(cleanTitle, cleanDesc, category),
            readTimeMinutes: estimateReadingTime(cleanDesc),
            sourceIcon
          };
        });

        const latencyMs = Math.round(performance.now() - startTime);
        return {
          articles,
          status: {
            id: sourceId,
            name: sourceName,
            category,
            status: 'online',
            latencyMs,
            itemsCount: articles.length,
            lastFetched: new Date().toISOString(),
            endpointType: 'rss2json'
          }
        };
      }
    }
  } catch (rssErr) {
    console.warn(`Reddit RSS fallback for r/${subreddit}:`, rssErr);
  }

  // Step 2: Try direct or CORS proxy Reddit JSON
  try {
    const jsonUrl = `https://www.reddit.com/r/${subreddit}/new.json?limit=12`;
    const proxyUrl = `${CORS_PROXY_ALLORIGINS}${encodeURIComponent(jsonUrl)}`;
    const res = await fetchWithTimeout(proxyUrl, {}, 7000);

    if (res.ok) {
      const rawText = await res.text();
      const json = JSON.parse(rawText);
      const posts = json?.data?.children || [];

      if (posts.length > 0) {
        const articles: Article[] = posts.map((child: any) => {
          const p = child.data;
          let image: string | null = null;
          if (p.preview?.images?.[0]?.source?.url) {
            image = p.preview.images[0].source.url.replace(/&amp;/g, '&');
          } else if (p.thumbnail && p.thumbnail.startsWith('http')) {
            image = p.thumbnail;
          }

          const cleanTitle = cleanHtmlText(p.title);
          const excerpt = cleanHtmlText(p.selftext) || `Discussion communautaire [${p.ups} upvotes, ${p.num_comments} commentaires] : ${cleanTitle}`;

          return {
            id: `${sourceId}-${p.id}`,
            title: cleanTitle,
            excerpt: excerpt.slice(0, 240) + (excerpt.length > 240 ? '…' : ''),
            url: `https://www.reddit.com${p.permalink}`,
            image,
            source: sourceName,
            category,
            publishedAt: new Date(p.created_utc * 1000).toISOString(),
            isScraped: true,
            author: `u/${p.author}`,
            tags: extractTags(cleanTitle, excerpt, category),
            readTimeMinutes: estimateReadingTime(excerpt),
            score: p.ups || 0,
            sourceIcon
          };
        });

        const latencyMs = Math.round(performance.now() - startTime);
        return {
          articles,
          status: {
            id: sourceId,
            name: sourceName,
            category,
            status: 'fallback',
            latencyMs,
            itemsCount: articles.length,
            lastFetched: new Date().toISOString(),
            endpointType: 'cors_proxy'
          }
        };
      }
    }
  } catch (jsonErr: any) {
    console.warn(`Reddit JSON fallback for r/${subreddit}:`, jsonErr);
  }

  const latencyMs = Math.round(performance.now() - startTime);
  return {
    articles: [],
    status: {
      id: sourceId,
      name: sourceName,
      category,
      status: 'error',
      latencyMs,
      itemsCount: 0,
      lastFetched: null,
      errorMessage: 'Échec de connexion Reddit (CORS/403)',
      endpointType: 'cors_proxy'
    }
  };
}

/**
 * 4. Light Web Scraping with CORS Proxy & DOMParser()
 * Extracts titles, links, og:image or <img> and excerpts from targeted news HTML pages
 */
export async function fetchWithLightScraping(
  targetUrl: string,
  category: ArticleCategory,
  sourceName: string,
  sourceIcon: string = '🕷️'
): Promise<{ articles: Article[]; status: SourceStatus }> {
  const startTime = performance.now();
  const sourceId = `scrape-${sourceName.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;

  try {
    let htmlText = '';

    try {
      const proxyUrl = `${CORS_PROXY_ALLORIGINS}${encodeURIComponent(targetUrl)}`;
      const res = await fetchWithTimeout(proxyUrl, {}, 6000);
      if (res.ok) {
        htmlText = await res.text();
      }
    } catch {
      // Primary proxy failed, try secondary CORS proxy
      const backupProxyUrl = `${CORS_PROXY_IO}${encodeURIComponent(targetUrl)}`;
      const res = await fetchWithTimeout(backupProxyUrl, {}, 6000);
      if (res.ok) {
        htmlText = await res.text();
      }
    }

    if (!htmlText) {
      throw new Error('All CORS proxies failed to retrieve HTML content');
    }
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlText, 'text/html');

    // Extract articles, og tags, or news list elements
    const articles: Article[] = [];

    // Check meta tags first (single main article)
    const ogTitle = doc.querySelector('meta[property="og:title"]')?.getAttribute('content');
    const ogDesc = doc.querySelector('meta[property="og:description"]')?.getAttribute('content');
    const ogImage = doc.querySelector('meta[property="og:image"]')?.getAttribute('content');

    if (ogTitle && ogDesc) {
      articles.push({
        id: `${sourceId}-og-${Date.now()}`,
        title: cleanHtmlText(ogTitle),
        excerpt: cleanHtmlText(ogDesc),
        url: targetUrl,
        image: ogImage && ogImage.startsWith('http') ? ogImage : null,
        source: sourceName,
        category,
        publishedAt: new Date().toISOString(),
        isScraped: true,
        tags: extractTags(ogTitle, ogDesc, category),
        readTimeMinutes: estimateReadingTime(ogDesc),
        sourceIcon
      });
    }

    // Extract multiple article cards from the parsed DOM
    const cardNodes = doc.querySelectorAll('article, .article, .news-item, .post-item, .card');
    cardNodes.forEach((node, idx) => {
      if (idx >= 6) return;
      const titleEl = node.querySelector('h1, h2, h3, .title, .entry-title');
      const linkEl = node.querySelector('a[href]');
      const excerptEl = node.querySelector('p, .excerpt, .summary, .description');
      const imgEl = node.querySelector('img[src]');

      const title = cleanHtmlText(titleEl?.textContent);
      const excerpt = cleanHtmlText(excerptEl?.textContent) || title;
      const href = linkEl?.getAttribute('href');
      const imgSrc = imgEl?.getAttribute('src');

      if (title && title.length > 10) {
        let fullUrl = href || targetUrl;
        if (fullUrl && fullUrl.startsWith('/')) {
          try {
            const base = new URL(targetUrl);
            fullUrl = `${base.origin}${fullUrl}`;
          } catch {
            // ignore
          }
        }

        let fullImg = imgSrc || null;
        if (fullImg && fullImg.startsWith('/')) {
          try {
            const base = new URL(targetUrl);
            fullImg = `${base.origin}${fullImg}`;
          } catch {
            // ignore
          }
        }

        articles.push({
          id: `${sourceId}-card-${idx}-${Date.now()}`,
          title,
          excerpt: excerpt.slice(0, 240) + (excerpt.length > 240 ? '…' : ''),
          url: fullUrl,
          image: fullImg && fullImg.startsWith('http') ? fullImg : null,
          source: `${sourceName} (DOM)`,
          category,
          publishedAt: new Date(Date.now() - idx * 1000 * 60 * 40).toISOString(),
          isScraped: true,
          tags: extractTags(title, excerpt, category),
          readTimeMinutes: estimateReadingTime(excerpt),
          sourceIcon
        });
      }
    });

    const latencyMs = Math.round(performance.now() - startTime);

    return {
      articles,
      status: {
        id: sourceId,
        name: sourceName,
        category,
        status: articles.length > 0 ? 'online' : 'fallback',
        latencyMs,
        itemsCount: articles.length,
        lastFetched: new Date().toISOString(),
        endpointType: 'scraping'
      }
    };
  } catch (err: any) {
    const latencyMs = Math.round(performance.now() - startTime);
    return {
      articles: [],
      status: {
        id: sourceId,
        name: sourceName,
        category,
        status: 'error',
        latencyMs,
        itemsCount: 0,
        lastFetched: null,
        errorMessage: err.message || 'Erreur de scraping DOM',
        endpointType: 'scraping'
      }
    };
  }
}

/**
 * Main Master Fetcher:
 * Executes all source promises in parallel using Promise.allSettled
 */
export async function fetchAllNewsSources(): Promise<{
  articles: Article[];
  sourcesStatus: SourceStatus[];
}> {
  // Define source retrieval promises across the 4 specific required categories
  const tasks = [
    // 1. Togo & Afrique de l'Ouest
    fetchRssFeedViaRss2Json(
      'https://www.rfi.fr/fr/afrique/rss',
      'togo-afrique',
      'RFI Afrique',
      '🌍'
    ),
    fetchRssFeedViaRss2Json(
      'https://www.france24.com/fr/afrique/rss',
      'togo-afrique',
      'France 24 Afrique',
      '📡'
    ),
    fetchRssFeedViaRss2Json(
      'https://www.jeuneafrique.com/feed/',
      'togo-afrique',
      'Jeune Afrique',
      '🗞️'
    ),
    fetchWithLightScraping(
      'https://www.republicoftogo.com/toutes-les-nouvelles',
      'togo-afrique',
      'Republic of Togo Web',
      '🇹🇬'
    ),

    // 2. Animés & Mangas
    fetchRssFeedViaRss2Json(
      'https://www.animenewsnetwork.com/news/rss.xml',
      'anime-manga',
      'Anime News Network',
      '⛩️'
    ),
    fetchAniListTrending(),

    // 3. CoD Mobile
    fetchRedditFeed(
      'CallOfDutyMobile',
      'cod-mobile',
      'r/CallOfDutyMobile',
      '🎖️'
    ),
    fetchRssFeedViaRss2Json(
      'https://gamingonphone.com/feed/',
      'cod-mobile',
      'GamingOnPhone CODM',
      '🎮'
    ),

    // 4. Blood Strike
    fetchRedditFeed(
      'ProjectBloodstrikeBR',
      'blood-strike',
      'r/ProjectBloodstrikeBR',
      '🩸'
    ),
    fetchRssFeedViaRss2Json(
      'https://www.pocketgamer.com/rss/',
      'blood-strike',
      'Pocket Gamer Blood Strike',
      '🎯'
    )
  ];

  // Execute all settled
  const results = await Promise.allSettled(tasks);

  const collectedArticles: Article[] = [];
  const sourcesStatus: SourceStatus[] = [];

  results.forEach((res) => {
    if (res.status === 'fulfilled') {
      const { articles, status } = res.value;
      collectedArticles.push(...articles);
      sourcesStatus.push(status);
    } else {
      console.warn('One feed fetcher rejected:', res.reason);
    }
  });

  // Verify that each category has items. If any category is empty (e.g. rate limit),
  // inject relevant curated backup articles to ensure uninterrupted high-quality user experience.
  const categories: ArticleCategory[] = [
    'togo-afrique',
    'anime-manga',
    'cod-mobile',
    'blood-strike'
  ];

  categories.forEach((cat) => {
    const count = collectedArticles.filter((a) => a.category === cat).length;
    if (count < 2) {
      const backups = FALLBACK_BACKUP_ARTICLES.filter((a) => a.category === cat);
      collectedArticles.push(...backups);
    }
  });

  // Deduplicate and chronologically sort
  const deduplicated = deduplicateArticles(collectedArticles);

  return {
    articles: deduplicated,
    sourcesStatus
  };
}
