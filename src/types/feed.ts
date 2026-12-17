export type CategoryId =
  | 'all'
  | 'togo-afrique'
  | 'anime-manga'
  | 'cod-mobile'
  | 'blood-strike'
  | 'favorites';

export type ArticleCategory =
  | 'togo-afrique'
  | 'anime-manga'
  | 'cod-mobile'
  | 'blood-strike';

export interface Article {
  id: string;
  title: string;
  excerpt: string;
  url: string;
  image: string | null;
  source: string;
  category: ArticleCategory;
  publishedAt: string; // ISO 8601 string
  isScraped: boolean;
  author?: string;
  tags?: string[];
  readTimeMinutes?: number;
  score?: number;
  sourceIcon?: string;
}

export type SourceStatusType = 'online' | 'cached' | 'fallback' | 'error';

export interface SourceStatus {
  id: string;
  name: string;
  category: ArticleCategory;
  status: SourceStatusType;
  latencyMs: number;
  itemsCount: number;
  lastFetched: string | null;
  errorMessage?: string;
  endpointType: 'rss2json' | 'graphql' | 'cors_proxy' | 'scraping';
}

export type ViewMode = 'comfortable' | 'compact' | 'cards';

export type SortOrder = 'newest' | 'oldest' | 'source';

export interface FeedFilterState {
  category: CategoryId;
  searchQuery: string;
  selectedTag: string | null;
  sortBy: SortOrder;
  onlyWithImages: boolean;
  viewMode: ViewMode;
  selectedSource: string | null;
}

export interface CacheMetadata {
  timestamp: number;
  ttlMinutes: number;
  sourcesStatus: SourceStatus[];
}
