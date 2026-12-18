import {
  Bookmark,
  SearchHistoryItem,
  ReaderSettings,
  HistoryEntryKind,
  HistoryDeleteRange,
  NotificationSettings,
  UserProfile,
  LinkedAccount,
  SearchEngineId,
  ViewportPreviewMode,
  SitePermissionsState,
  DownloadHtmlItem,
  VisitInfo,
  FeedbackItem,
} from '../types/wikipedia';

const BOOKMARKS_KEY = 'wikisearch_bookmarks_v1';
const HISTORY_PREFIX = 'wwbookscanr_history_v2_';
const SETTINGS_KEY = 'wikisearch_reader_settings_v1';
const NOTIFICATIONS_KEY = 'wwbookscanr_notifications_v1';

export function getActiveAccount(profile: UserProfile): LinkedAccount | null {
  if (!profile.accounts || profile.accounts.length === 0) return null;
  if (profile.activeAccountId === null) return null;
  if (profile.activeAccountId) {
    const found = profile.accounts.find((a) => a.id === profile.activeAccountId);
    if (found) return found;
  }
  return profile.accounts[0] || null;
}

export function getAccountHistoryKey(account: LinkedAccount | null): string | null {
  if (!account) return null;
  return `${HISTORY_PREFIX}${account.provider}_${account.email.trim().toLowerCase()}`;
}

export function getBookmarks(): Bookmark[] {
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function isArticleBookmarked(title: string, lang: string): boolean {
  const bookmarks = getBookmarks();
  return bookmarks.some(b => b.title.toLowerCase() === title.toLowerCase() && b.lang === lang);
}

export function toggleBookmark(data: {
  title: string;
  extract?: string;
  thumbnail?: string;
  lang: string;
}): boolean {
  const bookmarks = getBookmarks();
  const existingIndex = bookmarks.findIndex(
    b => b.title.toLowerCase() === data.title.toLowerCase() && b.lang === data.lang
  );

  if (existingIndex >= 0) {
    bookmarks.splice(existingIndex, 1);
    try {
      localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
    } catch (e) {
      console.warn('Storage save error', e);
    }
    return false; // removed
  } else {
    const newBookmark: Bookmark = {
      id: `${data.lang}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      title: data.title,
      extract: data.extract,
      thumbnail: data.thumbnail,
      lang: data.lang,
      savedAt: Date.now(),
    };
    bookmarks.unshift(newBookmark);
    try {
      localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
    } catch (e) {
      console.warn('Storage save error', e);
    }
    return true; // added
  }
}

export function removeBookmark(id: string): Bookmark[] {
  const bookmarks = getBookmarks().filter(b => b.id !== id);
  try {
    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
  } catch (e) {
    console.warn('Storage save error', e);
  }
  return bookmarks;
}

export function getSearchHistory(account: LinkedAccount | null): SearchHistoryItem[] {
  const key = getAccountHistoryKey(account);
  if (!key) return [];
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function addSearchHistory(
  account: LinkedAccount | null,
  query: string,
  lang: string,
  kind: HistoryEntryKind = 'normal',
  aiSnippet?: string
): SearchHistoryItem[] {
  const key = getAccountHistoryKey(account);
  if (!key) return [];
  if (!query || !query.trim()) return getSearchHistory(account);

  const trimmed = query.trim();
  const now = Date.now();
  const current = getSearchHistory(account);

  // Avoid duplicate back-to-back identical entry within 10 seconds
  const filtered = current.filter((item) => {
    const sameQuery = item.query.toLowerCase() === trimmed.toLowerCase();
    const sameKind = (item.kind || 'normal') === kind;
    const veryRecent = Math.abs(now - item.timestamp) < 10_000;
    return !(sameQuery && sameKind && veryRecent);
  });

  const entry: SearchHistoryItem = {
    id: `hist_${now}_${Math.random().toString(36).slice(2, 7)}`,
    query: trimmed,
    lang,
    timestamp: now,
    kind,
    ...(aiSnippet ? { aiSnippet: aiSnippet.slice(0, 180) } : {}),
  };

  const list = [entry, ...filtered].slice(0, 200);
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch (e) {
    console.warn('Storage save error', e);
  }
  return list;
}

export function deleteSearchHistoryItem(
  account: LinkedAccount | null,
  idOrTimestamp: string | number
): SearchHistoryItem[] {
  const key = getAccountHistoryKey(account);
  if (!key) return [];
  const next = getSearchHistory(account).filter((item) =>
    typeof idOrTimestamp === 'string'
      ? item.id !== idOrTimestamp
      : item.timestamp !== idOrTimestamp
  );
  try {
    localStorage.setItem(key, JSON.stringify(next));
  } catch {}
  return next;
}

export function deleteSearchHistoryByRange(
  account: LinkedAccount | null,
  range: HistoryDeleteRange
): { items: SearchHistoryItem[]; removedCount: number } {
  const key = getAccountHistoryKey(account);
  if (!key) return { items: [], removedCount: 0 };

  const current = getSearchHistory(account);
  if (range === 'all') {
    try {
      localStorage.removeItem(key);
    } catch {}
    return { items: [], removedCount: current.length };
  }

  const now = Date.now();
  const MS_30M = 30 * 60 * 1000;
  const MS_24H = 24 * 60 * 60 * 1000;
  const MS_7D = 7 * 24 * 60 * 60 * 1000;
  const MS_90D = 90 * 24 * 60 * 60 * 1000;

  const kept = current.filter((item) => {
    const age = now - item.timestamp;
    switch (range) {
      case '30m':
        return age > MS_30M;
      case '24h':
        return age > MS_24H;
      case '7d':
        return age > MS_7D;
      case 'older_3m':
        return age <= MS_90D;
      default:
        return true;
    }
  });

  try {
    localStorage.setItem(key, JSON.stringify(kept));
  } catch {}

  return { items: kept, removedCount: current.length - kept.length };
}

export function clearSearchHistory(account: LinkedAccount | null): void {
  const key = getAccountHistoryKey(account);
  if (!key) return;
  try {
    localStorage.removeItem(key);
  } catch {}
}

export const DEFAULT_READER_SETTINGS: ReaderSettings = {
  theme: 'crimson',
  font: 'serif',
  size: 'base',
};

export function getReaderSettings(): ReaderSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return raw ? { ...DEFAULT_READER_SETTINGS, ...JSON.parse(raw) } : DEFAULT_READER_SETTINGS;
  } catch {
    return DEFAULT_READER_SETTINGS;
  }
}

export function saveReaderSettings(settings: ReaderSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {}
}

const PROFILE_KEY = 'wwbookscanr_user_profile_v1';

export const DEFAULT_USER_PROFILE: UserProfile = {
  displayName: '',
  bio: '',
  accounts: [],
  activeAccountId: null,
};

export function getUserProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return { ...DEFAULT_USER_PROFILE, accounts: [] };
    const parsed = JSON.parse(raw);
    const accounts: LinkedAccount[] = Array.isArray(parsed.accounts) ? parsed.accounts : [];
    const activeAccountId =
      parsed.activeAccountId === null
        ? null
        : typeof parsed.activeAccountId === 'string'
        ? parsed.activeAccountId
        : accounts[0]?.id ?? null;
    return {
      displayName: typeof parsed.displayName === 'string' ? parsed.displayName : '',
      bio: typeof parsed.bio === 'string' ? parsed.bio : '',
      accounts,
      activeAccountId,
    };
  } catch {
    return { ...DEFAULT_USER_PROFILE, accounts: [] };
  }
}

export function saveUserProfile(profile: UserProfile): void {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {}
}

export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  enabled: false,
  aiAlerts: true,
  bookAlerts: true,
  systemAlerts: true,
};

export function getNotificationSettings(): NotificationSettings {
  try {
    const raw = localStorage.getItem(NOTIFICATIONS_KEY);
    if (!raw) return { ...DEFAULT_NOTIFICATION_SETTINGS };
    const parsed = JSON.parse(raw);
    return {
      enabled: Boolean(parsed.enabled),
      aiAlerts: parsed.aiAlerts !== false,
      bookAlerts: parsed.bookAlerts !== false,
      systemAlerts: parsed.systemAlerts !== false,
    };
  } catch {
    return { ...DEFAULT_NOTIFICATION_SETTINGS };
  }
}

export function saveNotificationSettings(settings: NotificationSettings): void {
  try {
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(settings));
  } catch {}
}

const SEARCH_ENGINE_KEY = 'wwbookscanr_search_engine_v1';
const VALID_ENGINES = new Set([
  'chromobilsx',
  'google',
  'bing',
  'duckduckgo',
  'ecosia',
  'brave',
  'chrome',
  'chromium',
]);

export function getSearchEngine(): SearchEngineId {
  try {
    const raw = localStorage.getItem(SEARCH_ENGINE_KEY);
    if (raw && VALID_ENGINES.has(raw)) {
      return raw as SearchEngineId;
    }
    return 'chromobilsx';
  } catch {
    return 'chromobilsx';
  }
}

export function saveSearchEngine(engine: SearchEngineId): void {
  try {
    localStorage.setItem(SEARCH_ENGINE_KEY, engine);
  } catch {}
}

const SITE_PERMISSIONS_KEY = 'wwbookscanr_site_permissions_v1';
const DOWNLOADS_KEY = 'wwbookscanr_html_downloads_v1';
const VISIT_INFO_KEY = 'wwbookscanr_visit_info_v1';
const VIEWPORT_MODE_KEY = 'wwbookscanr_viewport_mode_v1';
const FEEDBACK_KEY = 'wwbookscanr_feedback_v1';

export function getSitePermissions(): SitePermissionsState {
  try {
    const raw = localStorage.getItem(SITE_PERMISSIONS_KEY);
    if (!raw) return { microphone: false, location: false };
    const parsed = JSON.parse(raw);
    return {
      microphone: Boolean(parsed.microphone),
      location: Boolean(parsed.location),
    };
  } catch {
    return { microphone: false, location: false };
  }
}

export function saveSitePermissions(perms: SitePermissionsState): void {
  try {
    localStorage.setItem(SITE_PERMISSIONS_KEY, JSON.stringify(perms));
  } catch {}
}

function buildDefaultHtmlFile(): DownloadHtmlItem {
  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>WWBookscaner-search · Enciclopedia y Navegador</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 720px; margin: 40px auto; padding: 0 20px; line-height: 1.6; color: #1c1917; }
    h1 { color: #FF0033; }
    a { color: #FF0033; }
  </style>
</head>
<body>
  <h1>WWBookscaner-search</h1>
  <p>Enciclopedia y navegador web universal digital impulsado por WWsmobile con búsquedas en Wikipedia y Modo IA.</p>
  <ul>
    <li>API Wikipedia: <a href="https://es.wikipedia.org/w/api.php">https://es.wikipedia.org/w/api.php</a></li>
    <li>Búsqueda web: <a href="https://www.google.com/search">https://www.google.com/search</a></li>
  </ul>
</body>
</html>`;
  return {
    id: 'dl-wwbookscaner-inicio',
    filename: 'wwbookscaner-search-inicio.html',
    title: 'WWBookscaner-search · Guía HTML',
    htmlContent: html,
    sizeBytes: new Blob([html]).size,
    createdAt: new Date().toISOString(),
  };
}

export function getDownloadsList(): DownloadHtmlItem[] {
  try {
    const raw = localStorage.getItem(DOWNLOADS_KEY);
    if (!raw) {
      const defaults = [buildDefaultHtmlFile()];
      localStorage.setItem(DOWNLOADS_KEY, JSON.stringify(defaults));
      return defaults;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [buildDefaultHtmlFile()];
  }
}

export function saveDownloadsList(items: DownloadHtmlItem[]): void {
  try {
    localStorage.setItem(DOWNLOADS_KEY, JSON.stringify(items.slice(0, 30)));
  } catch {}
}

export function recordAndGetVisitInfo(): VisitInfo {
  const now = new Date();
  const todayDate = now.toISOString().slice(0, 10);
  const nowIso = now.toISOString();
  try {
    const raw = localStorage.getItem(VISIT_INFO_KEY);
    if (raw) {
      const prev = JSON.parse(raw) as Partial<VisitInfo>;
      const sameDay = prev.todayDate === todayDate;
      const next: VisitInfo = {
        todayDate,
        todayCount: sameDay ? (Number(prev.todayCount) || 0) + 1 : 1,
        lastVisitAt: nowIso,
        previousVisitAt: typeof prev.lastVisitAt === 'string' ? prev.lastVisitAt : null,
      };
      localStorage.setItem(VISIT_INFO_KEY, JSON.stringify(next));
      return next;
    }
  } catch {}

  const initial: VisitInfo = {
    todayDate,
    todayCount: 1,
    lastVisitAt: nowIso,
    previousVisitAt: null,
  };
  try {
    localStorage.setItem(VISIT_INFO_KEY, JSON.stringify(initial));
  } catch {}
  return initial;
}

export function getViewportMode(): ViewportPreviewMode {
  try {
    const raw = localStorage.getItem(VIEWPORT_MODE_KEY);
    if (raw === 'tablet' || raw === 'mobile' || raw === 'desktop') return raw;
    return 'desktop';
  } catch {
    return 'desktop';
  }
}

export function saveViewportMode(mode: ViewportPreviewMode): void {
  try {
    localStorage.setItem(VIEWPORT_MODE_KEY, mode);
  } catch {}
}

export function getFeedbackItems(): FeedbackItem[] {
  try {
    const raw = localStorage.getItem(FEEDBACK_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function addFeedbackItem(text: string): FeedbackItem[] {
  const next: FeedbackItem[] = [
    {
      id: `fb_${Date.now()}`,
      text: text.trim().slice(0, 600),
      createdAt: new Date().toISOString(),
    },
    ...getFeedbackItems(),
  ].slice(0, 20);
  try {
    localStorage.setItem(FEEDBACK_KEY, JSON.stringify(next));
  } catch {}
  return next;
}

export function clearAllSearchDataEverywhere(account: LinkedAccount | null): void {
  clearSearchHistory(account);
  try {
    // Also remove any legacy search history keys
    localStorage.removeItem('wikisearch_history_v1');
  } catch {}
}




