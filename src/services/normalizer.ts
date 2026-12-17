import { Article, ArticleCategory } from '../types/feed';

/**
 * Strips all HTML tags and decodes common HTML entities
 */
export function cleanHtmlText(text: string | null | undefined): string {
  if (!text) return '';

  // Basic regex tag strip
  let cleaned = text.replace(/<[^>]+>/g, ' ');

  // Decode common HTML entities
  cleaned = cleaned
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#8217;/g, '’')
    .replace(/&#8220;/g, '“')
    .replace(/&#8221;/g, '”')
    .replace(/&#8211;/g, '–')
    .replace(/&#8212;/g, '—')
    .replace(/&hellip;/g, '…');

  // Collapse multiple whitespaces
  return cleaned.replace(/\s+/g, ' ').trim();
}

/**
 * Normalizes a URL to prevent duplication from tracking parameters
 */
export function normalizeUrl(rawUrl: string): string {
  if (!rawUrl) return '';
  try {
    const parsed = new URL(rawUrl);
    // Strip common tracking query params
    const trackingParams = [
      'utm_source',
      'utm_medium',
      'utm_campaign',
      'utm_term',
      'utm_content',
      'fbclid',
      'gclid',
      'ref',
      'ocid',
      'source'
    ];
    trackingParams.forEach((p) => parsed.searchParams.delete(p));
    // Remove trailing slash
    let clean = parsed.toString().replace(/\/+$/, '');
    return clean;
  } catch {
    return rawUrl.trim().replace(/\/+$/, '');
  }
}

/**
 * Generates a slug for title deduplication
 */
export function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, ' ')
    .trim()
    .slice(0, 60);
}

/**
 * Generates contextual hashtags from title and excerpt content
 */
export function extractTags(title: string, excerpt: string, category: ArticleCategory): string[] {
  const combined = `${title} ${excerpt}`.toLowerCase();
  const tags = new Set<string>();

  if (category === 'togo-afrique') {
    tags.add('#Afrique');
    if (combined.includes('togo') || combined.includes('lomé') || combined.includes('lome')) tags.add('#Togo');
    if (combined.includes('cedeao') || combined.includes('ecowas')) tags.add('#CEDEAO');
    if (combined.includes('uemoa')) tags.add('#UEMOA');
    if (combined.includes('économie') || combined.includes('economie') || combined.includes('cfa') || combined.includes('banque')) tags.add('#Économie');
    if (combined.includes('politique') || combined.includes('président') || combined.includes('gouvernement')) tags.add('#Politique');
    if (combined.includes('santé') || combined.includes('hopital') || combined.includes('social')) tags.add('#Société');
  } else if (category === 'anime-manga') {
    tags.add('#Anime');
    if (combined.includes('manga')) tags.add('#Manga');
    if (combined.includes('jujutsu') || combined.includes('jjk')) tags.add('#JJK');
    if (combined.includes('solo leveling')) tags.add('#SoloLeveling');
    if (combined.includes('chainsaw')) tags.add('#ChainsawMan');
    if (combined.includes('demon slayer') || combined.includes('kimetsu')) tags.add('#DemonSlayer');
    if (combined.includes('release') || combined.includes('sortie') || combined.includes('date')) tags.add('#Sortie');
    if (combined.includes('trailer') || combined.includes('bande-annonce') || combined.includes('teaser')) tags.add('#Trailer');
    if (combined.includes('saison') || combined.includes('season')) tags.add('#Saison2026');
  } else if (category === 'cod-mobile') {
    tags.add('#CODM');
    if (combined.includes('patch') || combined.includes('update') || combined.includes('mise à jour')) tags.add('#PatchNotes');
    if (combined.includes('season') || combined.includes('saison')) tags.add('#Saison');
    if (combined.includes('weapon') || combined.includes('arme') || combined.includes('gun') || combined.includes('buff') || combined.includes('nerf')) tags.add('#Armes');
    if (combined.includes('br') || combined.includes('battle royale')) tags.add('#BattleRoyale');
    if (combined.includes('ranked') || combined.includes('classé')) tags.add('#Ranked');
    if (combined.includes('mythic') || combined.includes('legendary') || combined.includes('skin')) tags.add('#Skins');
  } else if (category === 'blood-strike') {
    tags.add('#BloodStrike');
    if (combined.includes('patch') || combined.includes('update')) tags.add('#Patch');
    if (combined.includes('netease')) tags.add('#NetEase');
    if (combined.includes('striker') || combined.includes('hero') || combined.includes('personnage')) tags.add('#Striker');
    if (combined.includes('fps') || combined.includes('shooter')) tags.add('#FPS');
    if (combined.includes('sniper') || combined.includes('weapon') || combined.includes('arme')) tags.add('#Armes');
    if (combined.includes('br') || combined.includes('battle royale')) tags.add('#BattleRoyale');
    if (combined.includes('tip') || combined.includes('guide') || combined.includes('astuce')) tags.add('#Guide');
  }

  return Array.from(tags).slice(0, 4);
}

/**
 * Calculates estimated reading time
 */
export function estimateReadingTime(text: string): number {
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  const minutes = Math.ceil(wordCount / 180);
  return Math.max(1, Math.min(minutes, 10));
}

/**
 * Safe date to ISO string
 */
export function toSafeIsoDate(rawDate: string | number | undefined): string {
  if (!rawDate) return new Date().toISOString();
  try {
    const d = new Date(rawDate);
    if (!isNaN(d.getTime())) {
      return d.toISOString();
    }
  } catch {
    // ignore
  }
  return new Date().toISOString();
}

/**
 * Formats relative time in French (e.g. "il y a 2h", "à l'instant")
 */
export function formatRelativeTimeFrench(isoString: string): string {
  try {
    const now = Date.now();
    const then = new Date(isoString).getTime();
    const diffSeconds = Math.floor((now - then) / 1000);

    if (diffSeconds < 60) {
      return "À l'instant";
    }
    const diffMinutes = Math.floor(diffSeconds / 60);
    if (diffMinutes < 60) {
      return `Il y a ${diffMinutes} min`;
    }
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) {
      return `Il y a ${diffHours} h`;
    }
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) {
      return 'Hier';
    }
    if (diffDays < 7) {
      return `Il y a ${diffDays} j`;
    }
    const dateObj = new Date(isoString);
    return dateObj.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short'
    });
  } catch {
    return 'Récemment';
  }
}

/**
 * Deduplicates articles array by normalized URL and title slug
 */
export function deduplicateArticles(articles: Article[]): Article[] {
  const seenUrls = new Set<string>();
  const seenTitles = new Set<string>();
  const unique: Article[] = [];

  for (const article of articles) {
    const urlKey = normalizeUrl(article.url);
    const titleKey = slugifyTitle(article.title);

    if (!urlKey && !titleKey) continue;

    if (urlKey && seenUrls.has(urlKey)) continue;
    if (titleKey && seenTitles.has(titleKey)) continue;

    if (urlKey) seenUrls.add(urlKey);
    if (titleKey) seenTitles.add(titleKey);

    unique.push(article);
  }

  // Sort chronologically (most recent first)
  return unique.sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
}
