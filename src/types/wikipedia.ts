export interface SearchResultItem {
  pageid: number;
  title: string;
  extract?: string;
  snippet?: string;
  size?: number;
  wordcount?: number;
  timestamp?: string;
  thumbnail?: {
    source: string;
    width: number;
    height: number;
  };
  url?: string;
}

export interface SearchSuggestion {
  title: string;
  description?: string;
  thumbnail?: string;
}

export interface ArticleSection {
  toclevel: number;
  level: string;
  line: string;
  number: string;
  index: string;
  fromtitle: string;
  byteoffset?: number;
  anchor: string;
}

export interface ArticleDetail {
  pageid: number;
  title: string;
  displaytitle?: string;
  html: string;
  extract?: string;
  sections: ArticleSection[];
  categories?: string[];
  thumbnail?: string;
  revid?: number;
  url: string;
  lang: string;
  wordCount?: number;
}

export interface ArticleSummary {
  title: string;
  extract: string;
  description?: string;
  thumbnail?: {
    source: string;
    width: number;
    height: number;
  };
  content_urls?: {
    desktop?: {
      page: string;
    };
  };
}

export interface OnThisDayItem {
  text: string;
  year: number;
  pages: Array<{
    title: string;
    extract?: string;
    thumbnail?: {
      source: string;
    };
  }>;
}

export interface Bookmark {
  id: string;
  title: string;
  extract?: string;
  thumbnail?: string;
  lang: string;
  savedAt: number;
}

export type HistoryEntryKind = 'normal' | 'ai' | 'article' | 'book';

export type HistoryDeleteRange = 'all' | '30m' | '24h' | '7d' | 'older_3m';

export interface SearchHistoryItem {
  id?: string;
  query: string;
  lang: string;
  timestamp: number;
  kind?: HistoryEntryKind;
  aiSnippet?: string;
}

export interface NotificationSettings {
  enabled: boolean;
  aiAlerts: boolean;
  bookAlerts: boolean;
  systemAlerts: boolean;
}

export interface SupportedLanguage {
  code: string;
  name: string;
  nativeName: string;
}

export type ReaderTheme =
  | 'crimson'
  | 'dark'
  | 'light'
  | 'sepia'
  | 'gameta'
  | 'cyber-purple'
  | 'inferno'
  | 'bio-cyber';

export type ReaderFont = 'serif' | 'sans';
export type ReaderSize = 'sm' | 'base' | 'lg' | 'xl';

export interface ReaderSettings {
  theme: ReaderTheme;
  font: ReaderFont;
  size: ReaderSize;
}

export interface ThemeOptionMeta {
  id: ReaderTheme;
  label: string;
  subtitle: string;
  swatch: string;
  accent: string;
}

export const THEME_OPTIONS: ThemeOptionMeta[] = [
  {
    id: 'crimson',
    label: 'Carmesí',
    subtitle: 'Globo neón y dragón blanco',
    swatch: '#FF0033',
    accent: '#ffffff',
  },
  {
    id: 'dark',
    label: 'Noche',
    subtitle: 'Fondo negro · Studio Minomus',
    swatch: '#0a0a0d',
    accent: '#d4d4d8',
  },
  {
    id: 'light',
    label: 'Día',
    subtitle: 'Fondo blanco · WWbookscaner',
    swatch: '#ffffff',
    accent: '#0ea5e9',
  },
  {
    id: 'sepia',
    label: 'Caqui',
    subtitle: 'Blanco caqui · GIA Book',
    swatch: '#e8d9b8',
    accent: '#b45309',
  },
  {
    id: 'gameta',
    label: 'Gameta GIA',
    subtitle: 'C/bio sistemobile neón',
    swatch: '#581c87',
    accent: '#e879f9',
  },
  {
    id: 'cyber-purple',
    label: 'Matriz Morado',
    subtitle: 'Telemetría cyberpunk neón',
    swatch: '#3b0764',
    accent: '#c084fc',
  },
  {
    id: 'inferno',
    label: 'Infierno Fuego',
    subtitle: 'Lluvia de estrellas llamas neón',
    swatch: '#7c1d07',
    accent: '#fb923c',
  },
  {
    id: 'bio-cyber',
    label: 'Ciudad Cian',
    subtitle: 'Nebulosa, células y red verde cian',
    swatch: '#022c22',
    accent: '#2dd4bf',
  },
];

export function isDarkSurfaceTheme(theme: ReaderTheme): boolean {
  return (
    theme === 'dark' ||
    theme === 'gameta' ||
    theme === 'cyber-purple' ||
    theme === 'inferno' ||
    theme === 'bio-cyber'
  );
}

export type AccountProvider = 'google' | 'sistemobile' | 'msn-correodigital';

export interface LinkedAccount {
  id: string;
  provider: AccountProvider;
  email: string;
  label?: string;
  addedAt: string;
}

export interface UserProfile {
  displayName: string;
  bio: string;
  accounts: LinkedAccount[];
  activeAccountId?: string | null;
}

export interface AccountProviderMeta {
  id: AccountProvider;
  name: string;
  shortName: string;
  url?: string;
  placeholder: string;
  accent: string;
}

export const ACCOUNT_PROVIDERS: AccountProviderMeta[] = [
  {
    id: 'google',
    name: 'Cuenta de Google',
    shortName: 'Google',
    placeholder: 'usuario@gmail.com',
    accent: '#ea4335',
  },
  {
    id: 'sistemobile',
    name: 'Sistemobile',
    shortName: 'Sistemobile',
    url: 'https://sistemobile.ai.studio',
    placeholder: 'usuario@sistemobile.ai.studio',
    accent: '#9333ea',
  },
  {
    id: 'msn-correodigital',
    name: 'MSN-CorreoDigital Sxcaner',
    shortName: 'MSN-CorreoDigital',
    url: 'https://msn-correodigital.ai.studio',
    placeholder: 'usuario@msn-correodigital.ai.studio',
    accent: '#0ea5e9',
  },
];

export type SearchEngineId =
  | 'chromobilsx'
  | 'google'
  | 'bing'
  | 'duckduckgo'
  | 'ecosia'
  | 'brave'
  | 'chrome'
  | 'chromium';

export interface SearchEngineMeta {
  id: SearchEngineId;
  name: string;
  domain: string;
  description: string;
  ecosystemPrimary?: boolean;
  homeUrl: string;
  accent: string;
}

export const SEARCH_ENGINES: SearchEngineMeta[] = [
  {
    id: 'chromobilsx',
    name: 'ChromobilSX · Sistemobile',
    domain: 'chromobilSX.ai.studio (sistemobile.ai.studio)',
    description: 'Buscador principal del ecosistema de esta plataforma',
    ecosystemPrimary: true,
    homeUrl: 'https://sistemobile.ai.studio',
    accent: '#FF0033',
  },
  {
    id: 'google',
    name: 'Google',
    domain: 'google.com',
    description: 'Motor de búsqueda web universal de Google',
    homeUrl: 'https://www.google.com',
    accent: '#4285F4',
  },
  {
    id: 'bing',
    name: 'Bing',
    domain: 'bing.com',
    description: 'Motor de búsqueda de Microsoft Bing',
    homeUrl: 'https://www.bing.com',
    accent: '#008373',
  },
  {
    id: 'duckduckgo',
    name: 'DuckDuckGo',
    domain: 'duckduckgo.com',
    description: 'Búsqueda enfocada en privacidad sin rastreo',
    homeUrl: 'https://duckduckgo.com',
    accent: '#DE5833',
  },
  {
    id: 'ecosia',
    name: 'Ecosia',
    domain: 'ecosia.org',
    description: 'Motor de búsqueda ecológico que planta árboles',
    homeUrl: 'https://www.ecosia.org',
    accent: '#36ACB8',
  },
  {
    id: 'brave',
    name: 'Brave Search',
    domain: 'search.brave.com',
    description: 'Índice independiente de búsqueda privada Brave',
    homeUrl: 'https://search.brave.com',
    accent: '#FB542B',
  },
  {
    id: 'chrome',
    name: 'Chrome',
    domain: 'chrome.com',
    description: 'Búsqueda y ecosistema web de Google Chrome',
    homeUrl: 'https://www.google.com/chrome/',
    accent: '#1A73E8',
  },
  {
    id: 'chromium',
    name: 'Chromium Issues',
    domain: 'issues.chromium.org',
    description: 'Buscador de reportes y proyectos de Chromium',
    homeUrl: 'https://issues.chromium.org',
    accent: '#4587F3',
  },
];

export function buildSearchEngineUrl(engineId: SearchEngineId, query: string): string {
  const encoded = encodeURIComponent(query.trim());
  switch (engineId) {
    case 'google':
      return encoded ? `https://www.google.com/search?q=${encoded}` : 'https://www.google.com';
    case 'bing':
      return encoded ? `https://www.bing.com/search?q=${encoded}` : 'https://www.bing.com';
    case 'duckduckgo':
      return encoded ? `https://duckduckgo.com/?q=${encoded}` : 'https://duckduckgo.com';
    case 'ecosia':
      return encoded ? `https://www.ecosia.org/search?q=${encoded}` : 'https://www.ecosia.org';
    case 'brave':
      return encoded ? `https://search.brave.com/search?q=${encoded}` : 'https://search.brave.com';
    case 'chrome':
      return encoded
        ? `https://www.google.com/search?q=${encodeURIComponent(`site:chrome.com ${query.trim()}`)}`
        : 'https://www.google.com/chrome/';
    case 'chromium':
      return encoded
        ? `https://issues.chromium.org/issues?q=${encoded}`
        : 'https://issues.chromium.org';
    case 'chromobilsx':
    default:
      return encoded
        ? `https://sistemobile.ai.studio/?q=${encoded}`
        : 'https://sistemobile.ai.studio';
  }
}

export type ViewportPreviewMode = 'desktop' | 'tablet' | 'mobile';

export interface SitePermissionsState {
  microphone: boolean;
  location: boolean;
}

export interface DownloadHtmlItem {
  id: string;
  filename: string;
  title: string;
  htmlContent: string;
  sizeBytes: number;
  createdAt: string;
}

export interface RecentTabItem {
  id: string;
  title: string;
  query: string;
  lang: string;
  aiMode: boolean;
  incognito: boolean;
  timestamp: number;
}

export interface VisitInfo {
  todayCount: number;
  todayDate: string;
  lastVisitAt: string;
  previousVisitAt: string | null;
}

export interface FeedbackItem {
  id: string;
  text: string;
  createdAt: string;
}

export type SearchTypeId =
  | 'all'
  | 'images'
  | 'videos'
  | 'news'
  | 'web'
  | 'short-videos'
  | 'books'
  | 'maps'
  | 'finance';

export interface SearchTypeMeta {
  id: SearchTypeId;
  label: string;
  external: boolean;
}

export const SEARCH_TYPES: SearchTypeMeta[] = [
  { id: 'all', label: 'Todo', external: false },
  { id: 'images', label: 'Imágenes', external: true },
  { id: 'videos', label: 'Videos', external: true },
  { id: 'news', label: 'Noticias', external: true },
  { id: 'web', label: 'Web', external: true },
  { id: 'short-videos', label: 'Videos cortos', external: true },
  { id: 'books', label: 'Libros', external: false },
  { id: 'maps', label: 'Maps', external: true },
  { id: 'finance', label: 'Finanzas', external: true },
];

export function getSearchTypeTargetLabel(
  typeId: SearchTypeId,
  searchEngine: SearchEngineId
): string {
  switch (typeId) {
    case 'all':
      return 'WWBOOKSCANR / Wikipedia';
    case 'books':
      return 'Libros y Wikipedia';
    case 'web':
      switch (searchEngine) {
        case 'duckduckgo':
          return 'DuckDuckGo';
        case 'bing':
          return 'Bing';
        case 'ecosia':
          return 'Ecosia';
        case 'brave':
          return 'Brave Search';
        case 'google':
        default:
          return 'Google';
      }
    case 'images':
      return searchEngine === 'bing' ? 'Bing Imágenes' : 'Google Imágenes';
    case 'videos':
      return 'YouTube';
    case 'news':
      return 'Google News';
    case 'short-videos':
      return 'YouTube Shorts';
    case 'maps':
      return 'Google Maps';
    case 'finance':
      return 'Google Finance';
  }
}

export function buildExternalSearchTypeUrl(
  typeId: SearchTypeId,
  query: string,
  searchEngine: SearchEngineId
): string | null {
  const trimmed = query.trim();
  if (!trimmed) return null;
  const encoded = encodeURIComponent(trimmed);

  switch (typeId) {
    case 'all':
    case 'books':
      return null;
    case 'web':
      switch (searchEngine) {
        case 'duckduckgo':
          return `https://duckduckgo.com/?q=${encoded}`;
        case 'bing':
          return `https://www.bing.com/search?q=${encoded}`;
        case 'ecosia':
          return `https://www.ecosia.org/search?q=${encoded}`;
        case 'brave':
          return `https://search.brave.com/search?q=${encoded}`;
        case 'google':
        default:
          return `https://www.google.com/search?q=${encoded}`;
      }
    case 'images':
      return searchEngine === 'bing'
        ? `https://www.bing.com/images/search?q=${encoded}`
        : `https://www.google.com/search?tbm=isch&q=${encoded}`;
    case 'videos':
      return `https://www.youtube.com/results?search_query=${encoded}`;
    case 'news':
      return `https://news.google.com/search?q=${encoded}&hl=es-419`;
    case 'short-videos':
      return `https://www.youtube.com/results?search_query=${encodeURIComponent(`${trimmed} #shorts`)}&sp=EgQQARgB`;
    case 'maps':
      return `https://www.google.com/maps/search/?api=1&query=${encoded}`;
    case 'finance':
      return `https://www.google.com/finance?q=${encoded}`;
  }
}
