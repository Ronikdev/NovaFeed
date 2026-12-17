import { Article, SourceStatus, CacheMetadata } from '../types/feed';

const CACHE_KEY_ARTICLES = 'nova_articles_cache_v2';
const CACHE_KEY_META = 'nova_cache_meta_v2';
const CACHE_KEY_BOOKMARKS = 'nova_bookmarks_v2';
const CACHE_KEY_READ_IDS = 'nova_read_ids_v2';
const CACHE_KEY_SETTINGS = 'nova_settings_v2';

export interface SavedSettings {
  ttlMinutes: number;
  viewMode: 'comfortable' | 'compact' | 'cards';
  soundEnabled: boolean;
}

const DEFAULT_SETTINGS: SavedSettings = {
  ttlMinutes: 15,
  viewMode: 'comfortable',
  soundEnabled: true
};

/**
 * Saves fetched articles & status to localStorage with timestamp
 */
export function saveToCache(
  articles: Article[],
  sourcesStatus: SourceStatus[],
  ttlMinutes: number = 15
): void {
  try {
    const meta: CacheMetadata = {
      timestamp: Date.now(),
      ttlMinutes,
      sourcesStatus
    };
    localStorage.setItem(CACHE_KEY_ARTICLES, JSON.stringify(articles));
    localStorage.setItem(CACHE_KEY_META, JSON.stringify(meta));
  } catch (err) {
    console.warn('Failed to save to localStorage (likely quota limit):', err);
  }
}

/**
 * Loads articles and cache metadata from localStorage
 */
export function loadFromCache(): {
  articles: Article[];
  sourcesStatus: SourceStatus[];
  isExpired: boolean;
  ageMinutes: number;
  timestamp: number;
} | null {
  try {
    const rawArticles = localStorage.getItem(CACHE_KEY_ARTICLES);
    const rawMeta = localStorage.getItem(CACHE_KEY_META);

    if (!rawArticles || !rawMeta) return null;

    const articles: Article[] = JSON.parse(rawArticles);
    const meta: CacheMetadata = JSON.parse(rawMeta);

    const now = Date.now();
    const ageMs = now - meta.timestamp;
    const ageMinutes = Math.floor(ageMs / (1000 * 60));
    const isExpired = ageMinutes >= meta.ttlMinutes;

    return {
      articles,
      sourcesStatus: meta.sourcesStatus || [],
      isExpired,
      ageMinutes,
      timestamp: meta.timestamp
    };
  } catch (err) {
    console.warn('Failed to load from cache:', err);
    return null;
  }
}

/**
 * Clears the article cache
 */
export function clearArticlesCache(): void {
  try {
    localStorage.removeItem(CACHE_KEY_ARTICLES);
    localStorage.removeItem(CACHE_KEY_META);
  } catch (e) {
    console.warn('Failed to clear cache:', e);
  }
}

/**
 * Bookmark management
 */
export function getSavedBookmarks(): Article[] {
  try {
    const raw = localStorage.getItem(CACHE_KEY_BOOKMARKS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveBookmark(article: Article): Article[] {
  try {
    const current = getSavedBookmarks();
    const exists = current.some((a) => a.id === article.id);
    let updated: Article[];
    if (exists) {
      updated = current.filter((a) => a.id !== article.id);
    } else {
      updated = [article, ...current];
    }
    localStorage.setItem(CACHE_KEY_BOOKMARKS, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
}

export function isArticleBookmarked(articleId: string): boolean {
  try {
    const current = getSavedBookmarks();
    return current.some((a) => a.id === articleId);
  } catch {
    return false;
  }
}

/**
 * Read status management
 */
export function getReadArticleIds(): Set<string> {
  try {
    const raw = localStorage.getItem(CACHE_KEY_READ_IDS);
    return new Set(raw ? JSON.parse(raw) : []);
  } catch {
    return new Set();
  }
}

export function markArticleAsRead(articleId: string): Set<string> {
  try {
    const set = getReadArticleIds();
    set.add(articleId);
    localStorage.setItem(CACHE_KEY_READ_IDS, JSON.stringify(Array.from(set)));
    return set;
  } catch {
    return new Set([articleId]);
  }
}

/**
 * App Settings
 */
export function getStoredSettings(): SavedSettings {
  try {
    const raw = localStorage.getItem(CACHE_KEY_SETTINGS);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveStoredSettings(settings: Partial<SavedSettings>): SavedSettings {
  try {
    const current = getStoredSettings();
    const updated = { ...current, ...settings };
    localStorage.setItem(CACHE_KEY_SETTINGS, JSON.stringify(updated));
    return updated;
  } catch {
    return DEFAULT_SETTINGS;
  }
}
