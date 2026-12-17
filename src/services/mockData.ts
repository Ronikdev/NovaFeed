import { Article } from '../types/feed';

/**
 * Curated backup articles used as ultimate resilience fallback
 * when network is offline, CORS proxies are blocked, or rate-limited.
 */
export const FALLBACK_BACKUP_ARTICLES: Article[] = [
  // Togo & Afrique de l'Ouest
  {
    id: 'backup-togo-1',
    title: 'Togo : Le Port Autonome de Lomé consolide sa position de leader du transbordement en Afrique de l’Ouest',
    excerpt: 'Avec plus de 1,8 million de conteneurs traités cette année, le hub maritime togolais confirme sa suprématie régionale face à Abidjan et Téma grâce aux investissements dans la digitalisation et la modernisation de ses quais.',
    url: 'https://www.republicoftogo.com/toutes-les-nouvelles/economie',
    image: 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=1000&q=80',
    source: 'TogoFirst / PAL',
    category: 'togo-afrique',
    publishedAt: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
    isScraped: true,
    author: 'Rédaction Économique',
    tags: ['#Togo', '#Lomé', '#Économie'],
    readTimeMinutes: 3,
    sourceIcon: '⚓'
  },
  {
    id: 'backup-togo-2',
    title: 'CEDEAO : Sommet extraordinaire à Lomé sur l’intégration monétaire et la sécurité régionale',
    excerpt: 'Les chefs d’État et de gouvernement de la sous-région ouest-africaine se réunissent au Togo pour aborder la résilience économique, la feuille de route de la monnaie Eco et les transitions démocratiques.',
    url: 'https://www.rfi.fr/fr/afrique/',
    image: 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1000&q=80',
    source: 'RFI Afrique',
    category: 'togo-afrique',
    publishedAt: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
    isScraped: false,
    author: 'RFI Lomé',
    tags: ['#CEDEAO', '#Togo', '#Politique'],
    readTimeMinutes: 4,
    sourceIcon: '🌍'
  },
  {
    id: 'backup-togo-3',
    title: 'Énergie solaire : Mise en service de la phase 3 de la centrale photovoltaïque de Blitta',
    excerpt: 'La plus grande centrale solaire d’Afrique de l’Ouest, située dans la région centrale du Togo, voit sa capacité portée à 70 MWc, fournissant de l’électricité propre à plus de 150 000 foyers togolais.',
    url: 'https://www.jeuneafrique.com/',
    image: 'https://images.unsplash.com/photo-1509391365360-2e959784a276?auto=format&fit=crop&w=1000&q=80',
    source: 'Jeune Afrique',
    category: 'togo-afrique',
    publishedAt: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
    isScraped: false,
    author: 'Pôle Énergie',
    tags: ['#Togo', '#Économie', '#Société'],
    readTimeMinutes: 3,
    sourceIcon: '☀️'
  },

  // Animés & Mangas
  {
    id: 'backup-anime-1',
    title: 'Jujutsu Kaisen : Le Studio MAPPA dévoile le premier teaser officiel de l’arc Traque Meurtrière (Culling Game)',
    excerpt: 'Après le succès phénoménal de l’arc du Drame de Shibuya, le studio MAPPA officialise la diffusion de la saison 3 avec des visuels inédits de Yuji Itadori, Yuta Okkotsu et Megumi Fushiguro.',
    url: 'https://www.animenewsnetwork.com/',
    image: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=1000&q=80',
    source: 'Anime News Network',
    category: 'anime-manga',
    publishedAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    isScraped: false,
    author: 'ANN Staff',
    tags: ['#JJK', '#Anime', '#Trailer'],
    readTimeMinutes: 2,
    sourceIcon: '⛩️'
  },
  {
    id: 'backup-anime-2',
    title: 'Solo Leveling Saison 2 - Arise from the Shadow : Records d’audience pulvérisés sur Crunchyroll',
    excerpt: 'Sung Jin-woo passe un nouveau palier dans la hiérarchie des monarques. Les épisodes récents battent les serveurs de streaming à l’international avec une animation signée A-1 Pictures saluée unanimement.',
    url: 'https://graphql.anilist.co',
    image: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=1000&q=80',
    source: 'AniList Trends',
    category: 'anime-manga',
    publishedAt: new Date(Date.now() - 1000 * 60 * 110).toISOString(),
    isScraped: false,
    author: 'AniList Data',
    tags: ['#SoloLeveling', '#Anime', '#Saison2026'],
    readTimeMinutes: 3,
    sourceIcon: '⚡'
  },
  {
    id: 'backup-anime-3',
    title: 'Chainsaw Man : Le film d’animation « Reze Arc » confirme sa fenêtre de sortie cinéma mondiale',
    excerpt: 'Denji et l’explosive Reze seront à l’honneur dans un long-métrage spectaculaire. La production confirme une bande-son inédite et une diffusion en IMAX sur les cinq continents.',
    url: 'https://www.animenewsnetwork.com/',
    image: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1000&q=80',
    source: 'Anime News Network',
    category: 'anime-manga',
    publishedAt: new Date(Date.now() - 1000 * 60 * 220).toISOString(),
    isScraped: false,
    author: 'Egan Loo',
    tags: ['#ChainsawMan', '#Anime', '#Sortie'],
    readTimeMinutes: 2,
    sourceIcon: '🔥'
  },

  // CoD Mobile
  {
    id: 'backup-cod-1',
    title: 'CoD Mobile Saison 2026 : Patch Notes complets, nouvelle SMG mythique et équilibrage des fusils d’assaut',
    excerpt: 'Activision déploie la mise à jour majeure : buffs sur la Type 19 et la BP50, ajustements cruciaux en mode Classé Multijoueur, et nouvelle carte remasterisée dans les zones urbaines d’Isolated.',
    url: 'https://www.reddit.com/r/CallOfDutyMobile/',
    image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1000&q=80',
    source: 'r/CallOfDutyMobile',
    category: 'cod-mobile',
    publishedAt: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
    isScraped: true,
    author: 'Activision Official / Reddit',
    tags: ['#CODM', '#PatchNotes', '#Armes'],
    readTimeMinutes: 4,
    sourceIcon: '🎖️'
  },
  {
    id: 'backup-cod-2',
    title: 'World Championship CODM : Les équipes francophones se qualifient pour les phases de groupes régionales',
    excerpt: 'Les qualifications pour le circuit mondial confirment la domination des compos axées sur le contrôle de points stratégiques et les rotations snipers en SnD. Résumé des scores et loadouts.',
    url: 'https://gamingonphone.com/',
    image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1000&q=80',
    source: 'GamingOnPhone',
    category: 'cod-mobile',
    publishedAt: new Date(Date.now() - 1000 * 60 * 150).toISOString(),
    isScraped: false,
    author: 'Esports Desk',
    tags: ['#CODM', '#Ranked', '#BattleRoyale'],
    readTimeMinutes: 3,
    sourceIcon: '🎮'
  },

  // Blood Strike
  {
    id: 'backup-blood-1',
    title: 'Blood Strike : NetEase annonce le nouveau Striker « Zero » et une refonte complète du Shutter Island',
    excerpt: 'Le fast-FPS mobile ultra-dynamique dévoile son nouvel agent doté d’un grappin tactique et d’une compétence de brouillage thermique. La mise à jour promet des performances à 120 FPS stables.',
    url: 'https://www.reddit.com/r/ProjectBloodstrikeBR/',
    image: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=1000&q=80',
    source: 'r/ProjectBloodstrikeBR',
    category: 'blood-strike',
    publishedAt: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
    isScraped: true,
    author: 'NetEase Games / Reddit',
    tags: ['#BloodStrike', '#Striker', '#Patch'],
    readTimeMinutes: 3,
    sourceIcon: '🩸'
  },
  {
    id: 'backup-blood-2',
    title: 'Blood Strike Meta Tier List : Les meilleures armes pour dominer le Battle Royale en solo et escouade',
    excerpt: 'Analyse approfondie des reculs et time-to-kill : la KAG-6 et le fusil de précision Kala prennent la tête de la méta actuelle avec les accessoires de vélocité de balle.',
    url: 'https://gamingonphone.com/',
    image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1000&q=80',
    source: 'GamingOnPhone',
    category: 'blood-strike',
    publishedAt: new Date(Date.now() - 1000 * 60 * 130).toISOString(),
    isScraped: false,
    author: 'FPS Pro Guide',
    tags: ['#BloodStrike', '#Armes', '#Guide'],
    readTimeMinutes: 4,
    sourceIcon: '🎯'
  }
];
