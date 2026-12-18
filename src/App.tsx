/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Header } from './components/Header';
import { SearchBar } from './components/SearchBar';
import { SearchResults } from './components/SearchResults';
import { ArticleReader } from './components/ArticleReader';
import { ArticlePreviewModal } from './components/ArticlePreviewModal';
import { DiscoveryView } from './components/DiscoveryView';
import { OnThisDayView } from './components/OnThisDayView';
import { BookmarksView } from './components/BookmarksView';
import { HistoryView } from './components/HistoryView';
import { ThemeBackgrounds } from './components/ThemeBackgrounds';
import { BookReaderModal } from './components/BookReaderModal';
import {
  SearchResultItem,
  ArticleDetail,
  Bookmark,
  SearchHistoryItem,
  ReaderSettings,
  ReaderTheme,
  UserProfile,
  SearchEngineId,
  SEARCH_ENGINES,
  buildSearchEngineUrl,
  HistoryDeleteRange,
  NotificationSettings,
  isDarkSurfaceTheme,
  ViewportPreviewMode,
  SitePermissionsState,
  DownloadHtmlItem,
  RecentTabItem,
  VisitInfo,
  FeedbackItem,
  SearchTypeId,
  buildExternalSearchTypeUrl,
} from './types/wikipedia';
import { UserBook } from './types/books';
import { searchWikipedia, getArticleDetail } from './services/wikipediaApi';
import { fetchAllBooks } from './services/booksApi';
import {
  getBookmarks,
  toggleBookmark,
  isArticleBookmarked,
  removeBookmark,
  getSearchHistory,
  addSearchHistory,
  deleteSearchHistoryByRange,
  deleteSearchHistoryItem,
  clearSearchHistory,
  getReaderSettings,
  saveReaderSettings,
  getUserProfile,
  saveUserProfile,
  getActiveAccount,
  getSearchEngine,
  saveSearchEngine,
  getNotificationSettings,
  saveNotificationSettings,
  getSitePermissions,
  saveSitePermissions,
  getDownloadsList,
  saveDownloadsList,
  recordAndGetVisitInfo,
  getViewportMode,
  saveViewportMode,
  getFeedbackItems,
  addFeedbackItem,
  clearAllSearchDataEverywhere,
} from './utils/storage';
import { getUiTranslations } from './utils/i18n';
import { BookOpen, Sparkles, Globe, Compass, ExternalLink, RotateCcw, Bell, X, Monitor, Tablet, Smartphone } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

function escapeHtmlText(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function openUrlInNewTab(url: string): void {
  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

const POPULAR_SEARCHES = [
  'Inteligencia artificial',
  'Biblioteca de Alejandría',
  'Historia de España',
  'Mecánica cuántica',
  'Gabriel García Márquez',
  'Cosmología',
  'Filosofía',
  'Revolución industrial',
];

export default function App() {
  const [currentTab, setCurrentTab] = useState<'search' | 'discovery' | 'onthisday' | 'bookmarks' | 'history'>('search');
  const [lang, setLang] = useState<string>('es');
  
  // Reader & Theme Settings (default: 'crimson')
  const [readerSettings, setReaderSettings] = useState<ReaderSettings>(getReaderSettings());
  
  // Search state
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResultItem[]>([]);
  const [totalHits, setTotalHits] = useState(0);
  const [searchSuggestion, setSearchSuggestion] = useState<string | undefined>();
  const [isSearching, setIsSearching] = useState(false);
  const [searchOffset, setSearchOffset] = useState(0);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  // Active viewed article
  const [activeArticle, setActiveArticle] = useState<ArticleDetail | null>(null);
  const [isLoadingArticle, setIsLoadingArticle] = useState(false);

  // Quick preview modal
  const [previewItem, setPreviewItem] = useState<SearchResultItem | null>(null);

  // Storage states
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile>(() => getUserProfile());
  const activeAccount = getActiveAccount(userProfile);
  const [history, setHistory] = useState<SearchHistoryItem[]>(() => getSearchHistory(getActiveAccount(getUserProfile())));
  const [searchEngine, setSearchEngine] = useState<SearchEngineId>(() => getSearchEngine());
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>(() =>
    getNotificationSettings()
  );
  const [appNotice, setAppNotice] = useState<{ title: string; body: string } | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  // Modo IA, Modo incógnito & Search Type states
  const [aiMode, setAiMode] = useState<boolean>(false);
  const [incognitoMode, setIncognitoMode] = useState<boolean>(false);
  const [searchType, setSearchType] = useState<SearchTypeId>('all');
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);
  const [isLoadingAi, setIsLoadingAi] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const aiAbortRef = useRef<AbortController | null>(null);

  // Browser controls, site info, downloads, preview mode, recent tabs, PWA install & feedback
  const [sitePermissions, setSitePermissions] = useState<SitePermissionsState>(() => getSitePermissions());
  const [visitInfo] = useState<VisitInfo>(() => recordAndGetVisitInfo());
  const [downloads, setDownloads] = useState<DownloadHtmlItem[]>(() => getDownloadsList());
  const [viewportMode, setViewportMode] = useState<ViewportPreviewMode>(() => getViewportMode());
  const [recentTabs, setRecentTabs] = useState<RecentTabItem[]>([]);
  const [feedbackItems, setFeedbackItems] = useState<FeedbackItem[]>(() => getFeedbackItems());
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const onBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
  }, []);

  const emitNotification = useCallback(
    (category: 'ai' | 'book' | 'system', title: string, body: string) => {
      if (!notificationSettings.enabled) return;
      if (category === 'ai' && !notificationSettings.aiAlerts) return;
      if (category === 'book' && !notificationSettings.bookAlerts) return;
      if (category === 'system' && !notificationSettings.systemAlerts) return;

      setAppNotice({ title, body });
      if (noticeTimerRef.current) {
        window.clearTimeout(noticeTimerRef.current);
      }
      noticeTimerRef.current = window.setTimeout(() => setAppNotice(null), 5000);

      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        try {
          new Notification(title, { body });
        } catch {}
      }
    },
    [notificationSettings]
  );

  const handleUpdateUserProfile = (nextProfile: UserProfile) => {
    setUserProfile(nextProfile);
    saveUserProfile(nextProfile);
    const nextActive = getActiveAccount(nextProfile);
    setHistory(getSearchHistory(nextActive));
  };

  const handleUpdateNotificationSettings = (nextSettings: NotificationSettings) => {
    setNotificationSettings(nextSettings);
    saveNotificationSettings(nextSettings);
  };

  const handleSelectSearchEngine = (engine: SearchEngineId) => {
    setSearchEngine(engine);
    saveSearchEngine(engine);
  };

  // Shared user books state
  const [userBooks, setUserBooks] = useState<UserBook[]>([]);
  const [isLoadingBooks, setIsLoadingBooks] = useState<boolean>(true);
  const [matchedUserBooks, setMatchedUserBooks] = useState<UserBook[]>([]);
  const [activeUserBook, setActiveUserBook] = useState<UserBook | null>(null);
  const [pendingEditBook, setPendingEditBook] = useState<UserBook | null>(null);
  const [articleError, setArticleError] = useState<string | null>(null);

  const refreshUserBooks = useCallback(async () => {
    try {
      const books = await fetchAllBooks();
      setUserBooks(books);
    } catch (err) {
      console.error('Error cargando libros compartidos:', err);
    } finally {
      setIsLoadingBooks(false);
    }
  }, []);

  // Initial load of storage & shared books
  useEffect(() => {
    setBookmarks(getBookmarks());
    refreshUserBooks();
  }, [refreshUserBooks]);

  // Sync account-scoped history whenever active account changes
  useEffect(() => {
    setHistory(getSearchHistory(activeAccount));
  }, [activeAccount?.id, activeAccount?.email]);

  // Update theme class on HTML element
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove(
      'dark',
      'theme-dark',
      'theme-sepia',
      'theme-crimson',
      'theme-gameta',
      'theme-cyber-purple',
      'theme-inferno',
      'theme-bio-cyber'
    );
    if (readerSettings.theme === 'crimson') {
      root.classList.add('theme-crimson');
    } else if (readerSettings.theme === 'sepia') {
      root.classList.add('theme-sepia');
    } else if (isDarkSurfaceTheme(readerSettings.theme)) {
      root.classList.add('dark', 'theme-dark', `theme-${readerSettings.theme}`);
    }
    saveReaderSettings(readerSettings);
  }, [readerSettings]);

  const handleUpdateReaderSettings = (updates: Partial<ReaderSettings>) => {
    setReaderSettings((prev) => ({ ...prev, ...updates }));
  };

  const handleToggleTheme = (newTheme: ReaderTheme) => {
    handleUpdateReaderSettings({ theme: newTheme });
  };

  // Modo IA query via server-side /api/ai-search
  const runAiSearch = useCallback(
    async (searchQuery: string, searchLang: string) => {
      aiAbortRef.current?.abort();
      const controller = new AbortController();
      aiAbortRef.current = controller;

      setIsLoadingAi(true);
      setAiError(null);
      setAiAnswer(null);

      try {
        const response = await fetch('/api/ai-search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: searchQuery, lang: searchLang }),
          signal: controller.signal,
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(data.error || 'No se pudo obtener respuesta de Modo IA.');
        }
        const answerText = typeof data.answer === 'string' ? data.answer : '';
        setAiAnswer(answerText);

        // Save AI search with snippet to active account history (skipped when incognito or signed out)
        if (activeAccount && !incognitoMode && answerText) {
          const updated = addSearchHistory(activeAccount, searchQuery, searchLang, 'ai', answerText);
          setHistory(updated);
        }

        emitNotification('ai', 'Modo IA · WWBOOKSCANER', `Respuesta lista para «${searchQuery}».`);
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        const rawMsg = err instanceof Error ? err.message : '';
        const friendlyMsg =
          !rawMsg || /failed to fetch|networkerror|load failed/i.test(rawMsg)
            ? 'No se pudo conectar con el servicio de Modo IA. Inténtalo de nuevo en unos segundos.'
            : rawMsg;
        setAiError(friendlyMsg);
      } finally {
        if (aiAbortRef.current === controller) {
          setIsLoadingAi(false);
        }
      }
    },
    [activeAccount, incognitoMode, emitNotification]
  );

  const handleToggleAiMode = () => {
    setAiMode((prev) => {
      const next = !prev;
      if (next && query.trim()) {
        runAiSearch(query.trim(), lang);
      } else if (!next) {
        aiAbortRef.current?.abort();
        setIsLoadingAi(false);
        setAiAnswer(null);
        setAiError(null);
      }
      return next;
    });
  };

  const handleToggleIncognitoMode = () => {
    setIncognitoMode((prev) => !prev);
  };

  // Perform internal search (Wikipedia + Community User Books + optional Modo IA in parallel)
  const executeSearch = useCallback(
    async (searchQuery: string, searchLang = lang, forceAi?: boolean, preserveAiToggle = false) => {
      if (!searchQuery.trim()) return;

      const useAi = forceAi !== undefined ? forceAi : aiMode;
      if (forceAi !== undefined && !preserveAiToggle) {
        setAiMode(forceAi);
      }

      setIsSearching(true);
      setArticleError(null);
      setQuery(searchQuery);
      setCurrentTab('search');
      setActiveArticle(null); // return to search results mode
      setSearchOffset(0);

      // Save to account history ONLY when user has an active account AND Modo incógnito is OFF
      if (activeAccount && !incognitoMode && !useAi) {
        const updatedHistory = addSearchHistory(activeAccount, searchQuery, searchLang, 'normal');
        setHistory(updatedHistory);
      }

      if (useAi) {
        runAiSearch(searchQuery, searchLang);
      } else {
        aiAbortRef.current?.abort();
        setIsLoadingAi(false);
        setAiAnswer(null);
        setAiError(null);
      }

      try {
        const [wikiRes, booksRes] = await Promise.all([
          searchWikipedia(searchQuery, searchLang, 15, 0).catch((err) => {
            console.error(err);
            return { items: [] as SearchResultItem[], totalHits: 0, suggestion: undefined };
          }),
          fetchAllBooks(searchQuery).catch((err) => {
            console.error(err);
            return [] as UserBook[];
          }),
        ]);
        setSearchResults(wikiRes.items);
        setTotalHits(wikiRes.totalHits);
        setSearchSuggestion(wikiRes.suggestion);
        setMatchedUserBooks(booksRes);
      } finally {
        setIsSearching(false);
      }
    },
    [lang, activeAccount, incognitoMode, aiMode, runAiSearch]
  );

  // Route search according to active search type (9 types: Todo/Libros internal, 7 external)
  const handleSearchByType = useCallback(
    (rawQuery: string) => {
      const trimmed = rawQuery.trim();
      if (!trimmed) return;

      const externalUrl = buildExternalSearchTypeUrl(searchType, trimmed, searchEngine);
      if (externalUrl) {
        if (activeAccount && !incognitoMode) {
          const updatedHistory = addSearchHistory(activeAccount, trimmed, lang, 'normal');
          setHistory(updatedHistory);
        }
        openUrlInNewTab(externalUrl);
        return;
      }

      if (searchType === 'books') {
        executeSearch(trimmed, lang, false, true);
      } else {
        executeSearch(trimmed, lang);
      }
    },
    [searchType, searchEngine, lang, activeAccount, incognitoMode, executeSearch]
  );

  // Load more search results
  const handleLoadMore = async () => {
    if (isLoadingMore || !query) return;
    const nextOffset = searchOffset + 15;
    setIsLoadingMore(true);
    try {
      const res = await searchWikipedia(query, lang, 15, nextOffset);
      setSearchResults((prev) => [...prev, ...res.items]);
      setSearchOffset(nextOffset);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingMore(false);
    }
  };

  // Open full article reader
  const handleOpenArticle = useCallback(
    async (title: string, targetLang = lang) => {
      setIsLoadingArticle(true);
      setArticleError(null);
      setPreviewItem(null);
      try {
        const detail = await getArticleDetail(title, targetLang);
        setActiveArticle(detail);
        setCurrentTab('search');
        if (activeAccount && !incognitoMode) {
          const updated = addSearchHistory(activeAccount, detail.title, targetLang, 'article');
          setHistory(updated);
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Error desconocido';
        setArticleError(`No se pudo cargar el artículo "${title}": ${msg}`);
      } finally {
        setIsLoadingArticle(false);
      }
    },
    [lang, activeAccount, incognitoMode]
  );

  const handleOpenUserBook = useCallback(
    (book: UserBook) => {
      setActiveUserBook(book);
      if (activeAccount && !incognitoMode) {
        const updated = addSearchHistory(activeAccount, book.title, lang, 'book');
        setHistory(updated);
      }
    },
    [activeAccount, incognitoMode, lang]
  );

  // Bookmark handlers
  const handleToggleBookmarkFromItem = (item: SearchResultItem) => {
    const added = toggleBookmark({
      title: item.title,
      extract: item.extract,
      thumbnail: item.thumbnail?.source,
      lang,
    });
    setBookmarks(getBookmarks());
    if (added) {
      emitNotification('book', 'Guardado en Mis Libros', `«${item.title}» se agregó a tu colección.`);
    }
  };

  const handleToggleBookmarkFromArticle = (art: ArticleDetail) => {
    const added = toggleBookmark({
      title: art.title,
      extract: art.extract,
      thumbnail: art.thumbnail,
      lang: art.lang,
    });
    setBookmarks(getBookmarks());
    if (added) {
      emitNotification('book', 'Guardado en Mis Libros', `«${art.title}» se agregó a tu colección.`);
    }
  };

  const handleRemoveBookmark = (id: string) => {
    const updated = removeBookmark(id);
    setBookmarks(updated);
  };

  const handleClearHistory = () => {
    clearSearchHistory(activeAccount);
    setHistory([]);
  };

  const handleDeleteHistoryByRange = (range: HistoryDeleteRange): number => {
    const { items, removedCount } = deleteSearchHistoryByRange(activeAccount, range);
    setHistory(items);
    return removedCount;
  };

  const handleDeleteHistoryItem = (idOrTimestamp: string | number) => {
    const next = deleteSearchHistoryItem(activeAccount, idOrTimestamp);
    setHistory(next);
  };

  const handleSelectHistoryItem = (item: SearchHistoryItem) => {
    const kind = item.kind || 'normal';
    setLang(item.lang);
    if (kind === 'article') {
      handleOpenArticle(item.query, item.lang);
    } else if (kind === 'book') {
      const matched = userBooks.find(
        (b) => b.title.toLowerCase() === item.query.toLowerCase()
      );
      if (matched) {
        handleOpenUserBook(matched);
      } else {
        executeSearch(item.query, item.lang, false);
      }
    } else if (kind === 'ai') {
      executeSearch(item.query, item.lang, true);
    } else {
      executeSearch(item.query, item.lang, false);
    }
  };

  const handleTestNotification = () => {
    emitNotification(
      'system',
      'WWBOOKSCANER · Avisos activos',
      'Las notificaciones de WWBOOKSCANER están activadas correctamente.'
    );
  };

  const archiveCurrentTabIfActive = useCallback(() => {
    const activeTitle = activeArticle?.title || query.trim();
    if (!activeTitle || incognitoMode) return;
    const newEntry: RecentTabItem = {
      id: `tab-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: activeTitle,
      query: query.trim() || activeTitle,
      lang,
      aiMode,
      incognito: false,
      timestamp: Date.now(),
    };
    setRecentTabs((prev) => {
      const deduped = prev.filter(
        (tab) => tab.title.toLowerCase() !== activeTitle.toLowerCase() || tab.lang !== lang
      );
      return [newEntry, ...deduped].slice(0, 15);
    });
  }, [activeArticle, query, incognitoMode, lang, aiMode]);

  const handleNewTab = () => {
    archiveCurrentTabIfActive();
    aiAbortRef.current?.abort();
    setIncognitoMode(false);
    setAiMode(false);
    setSearchType('all');
    setQuery('');
    setSearchResults([]);
    setMatchedUserBooks([]);
    setTotalHits(0);
    setSearchSuggestion(undefined);
    setActiveArticle(null);
    setAiAnswer(null);
    setAiError(null);
    setIsLoadingAi(false);
    setCurrentTab('search');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNewIncognitoTab = () => {
    archiveCurrentTabIfActive();
    aiAbortRef.current?.abort();
    setIncognitoMode(true);
    setAiMode(false);
    setSearchType('all');
    setQuery('');
    setSearchResults([]);
    setMatchedUserBooks([]);
    setTotalHits(0);
    setSearchSuggestion(undefined);
    setActiveArticle(null);
    setAiAnswer(null);
    setAiError(null);
    setIsLoadingAi(false);
    setCurrentTab('search');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRestoreRecentTab = (tab: RecentTabItem) => {
    setLang(tab.lang);
    setIncognitoMode(false);
    executeSearch(tab.query, tab.lang, tab.aiMode);
  };

  const handleClearAllSearchData = () => {
    clearAllSearchDataEverywhere(activeAccount);
    aiAbortRef.current?.abort();
    setHistory([]);
    setRecentTabs([]);
    setQuery('');
    setSearchResults([]);
    setMatchedUserBooks([]);
    setTotalHits(0);
    setSearchSuggestion(undefined);
    setActiveArticle(null);
    setAiAnswer(null);
    setAiError(null);
    setIsLoadingAi(false);
  };

  const handleUpdateSitePermissions = (perms: SitePermissionsState) => {
    setSitePermissions(perms);
    saveSitePermissions(perms);
  };

  const handleSaveCurrentPageHtml = () => {
    const nowIso = new Date().toISOString();
    const rawTitle = activeArticle?.title || (query.trim() ? `Búsqueda: ${query.trim()}` : 'WWBookscaner-search · Inicio');
    const safeSlug = rawTitle
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'wwbookscaner-pagina';

    const bodySections: string[] = [];
    if (activeArticle) {
      bodySections.push(`<h1>${escapeHtmlText(activeArticle.title)}</h1>`);
      if (activeArticle.extract) {
        bodySections.push(`<p>${escapeHtmlText(activeArticle.extract)}</p>`);
      }
      if (activeArticle.url) {
        bodySections.push(`<p>Fuente original: <a href="${escapeHtmlText(activeArticle.url)}">${escapeHtmlText(activeArticle.url)}</a></p>`);
      }
    } else if (query.trim()) {
      bodySections.push(`<h1>${escapeHtmlText(`Resultados de "${query.trim()}"`)}</h1>`);
      if (aiAnswer) {
        bodySections.push(`<section><h2>Resumen Modo IA</h2><p>${escapeHtmlText(aiAnswer).replace(/\n/g, '<br/>')}</p></section>`);
      }
      if (searchResults.length > 0) {
        const listItems = searchResults
          .slice(0, 12)
          .map((item) => `<li><strong>${escapeHtmlText(item.title)}</strong>${item.extract ? `: ${escapeHtmlText(item.extract)}` : ''}</li>`)
          .join('');
        bodySections.push(`<section><h2>Resultados de Wikipedia</h2><ul>${listItems}</ul></section>`);
      }
    } else {
      bodySections.push(`<h1>WWBookscaner-search</h1><p>Enciclopedia y navegador web universal digital impulsado por WWsmobile.</p>`);
    }

    const htmlContent = `<!DOCTYPE html>
<html lang="${escapeHtmlText(lang)}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtmlText(rawTitle)} · WWBookscaner-search</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; max-width: 760px; margin: 40px auto; padding: 0 20px; line-height: 1.65; color: #1c1917; }
    h1 { color: #FF0033; }
    a { color: #FF0033; }
    footer { margin-top: 40px; padding-top: 16px; border-top: 1px solid #e7e5e4; font-size: 12px; color: #78716c; }
  </style>
</head>
<body>
  ${bodySections.join('\n  ')}
  <footer>Guardado desde WWBookscaner-search el ${escapeHtmlText(new Date().toLocaleString('es-ES'))}</footer>
</body>
</html>`;

    const newItem: DownloadHtmlItem = {
      id: `dl-${Date.now()}`,
      filename: `${safeSlug}.html`,
      title: rawTitle,
      htmlContent,
      sizeBytes: new Blob([htmlContent]).size,
      createdAt: nowIso,
    };

    const nextList = [newItem, ...downloads];
    setDownloads(nextList);
    saveDownloadsList(nextList);
    emitNotification('system', 'Descargas · WWBookscaner-search', `Se guardó «${newItem.filename}» en Descargas.`);
  };

  const handleDeleteDownload = (id: string) => {
    const nextList = downloads.filter((d) => d.id !== id);
    setDownloads(nextList);
    saveDownloadsList(nextList);
  };

  const handleChangeViewportMode = (mode: ViewportPreviewMode) => {
    setViewportMode(mode);
    saveViewportMode(mode);
  };

  const handleTriggerInstallPwa = async (): Promise<boolean> => {
    if (!deferredInstallPrompt) return false;
    try {
      await deferredInstallPrompt.prompt();
      const choice = await deferredInstallPrompt.userChoice;
      setDeferredInstallPrompt(null);
      return choice.outcome === 'accepted';
    } catch {
      return false;
    }
  };

  const handleSubmitFeedback = (text: string) => {
    const next = addFeedbackItem(text);
    setFeedbackItems(next);
  };

  const t = getUiTranslations(lang);
  const effectiveHistory = activeAccount && !incognitoMode ? history : [];

  const activeSearchEngine =
    SEARCH_ENGINES.find((e) => e.id === searchEngine) || SEARCH_ENGINES[0];

  const isCrimson = readerSettings.theme === 'crimson';
  const isDark = isDarkSurfaceTheme(readerSettings.theme);
  const isSepia = readerSettings.theme === 'sepia';
  const isPurpleCyber = readerSettings.theme === 'cyber-purple' || readerSettings.theme === 'gameta';
  const isInferno = readerSettings.theme === 'inferno';
  const isBioCyber = readerSettings.theme === 'bio-cyber';

  const rootBgClass = isCrimson
    ? 'bg-crimson-radial text-white'
    : isPurpleCyber
    ? 'bg-cyber-purple text-purple-50'
    : isInferno
    ? 'bg-inferno-hell text-orange-50'
    : isBioCyber
    ? 'bg-bio-cyber text-teal-50'
    : isDark
    ? 'bg-[#050507] text-stone-100'
    : isSepia
    ? 'bg-khaki-paper text-stone-900'
    : 'bg-white text-stone-900';

  const titleGlowClass = isCrimson
    ? 'text-white ww-glow-title'
    : isPurpleCyber
    ? 'text-white ww-glow-purple'
    : isInferno
    ? 'text-amber-50 ww-glow-inferno'
    : isBioCyber
    ? 'text-teal-50 ww-glow-cyan'
    : isDark
    ? 'text-white drop-shadow-[0_2px_18px_rgba(255,255,255,0.28)]'
    : 'text-stone-900';

  const isSimulatedViewport = viewportMode !== 'desktop';
  const viewportFrameClass =
    viewportMode === 'mobile'
      ? 'max-w-[420px] w-full mx-auto min-h-screen shadow-2xl border-x border-white/20 overflow-x-hidden'
      : viewportMode === 'tablet'
      ? 'max-w-[820px] w-full mx-auto min-h-screen shadow-2xl border-x border-white/20 overflow-x-hidden'
      : 'w-full min-h-screen';

  return (
    <div className={isSimulatedViewport ? 'min-h-screen bg-stone-950 flex flex-col items-center' : ''}>
      {isSimulatedViewport && (
        <div className="sticky top-0 z-50 w-full bg-stone-900/95 border-b border-white/15 px-3 py-1.5 flex items-center justify-center gap-3 text-xs text-stone-100 backdrop-blur-md">
          <span className="inline-flex items-center gap-1.5 font-bold">
            {viewportMode === 'mobile' ? (
              <Smartphone className="w-3.5 h-3.5 text-[#FF0033]" />
            ) : (
              <Tablet className="w-3.5 h-3.5 text-[#FF0033]" />
            )}
            <span>
              {viewportMode === 'mobile' ? 'Modo Celular (vista previa)' : 'Modo Tablet (vista previa)'}
            </span>
          </span>
          <button
            type="button"
            onClick={() => handleChangeViewportMode('desktop')}
            className="px-2.5 py-0.5 rounded-lg bg-[#FF0033] hover:bg-[#CC0000] text-white font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <Monitor className="w-3 h-3" />
            <span>Volver a Computadora</span>
          </button>
        </div>
      )}

      <div className={`relative flex flex-col font-sans transition-colors duration-200 ${viewportFrameClass} ${rootBgClass}`}>
      {/* Dynamic Background Layer for all 8 Themes */}
      {!activeArticle && <ThemeBackgrounds theme={readerSettings.theme} />}

      {/* Top Header */}
      <Header
        currentTab={currentTab}
        onSelectTab={(tab) => {
          setCurrentTab(tab);
          if (tab !== 'search') {
            setActiveArticle(null);
          }
        }}
        currentLang={lang}
        onSelectLang={(newLang) => {
          setLang(newLang);
          if (query) {
            executeSearch(query, newLang);
          }
        }}
        theme={readerSettings.theme}
        onToggleTheme={handleToggleTheme}
        bookmarksCount={userBooks.length + bookmarks.length}
        userProfile={userProfile}
        onUpdateUserProfile={handleUpdateUserProfile}
        activeAccount={activeAccount}
        searchEngine={searchEngine}
        onSelectSearchEngine={handleSelectSearchEngine}
        incognitoMode={incognitoMode}
        history={activeAccount ? history : []}
        onSelectHistoryItem={handleSelectHistoryItem}
        onDeleteHistoryByRange={handleDeleteHistoryByRange}
        onDeleteHistoryItem={handleDeleteHistoryItem}
        onClearAllSearchData={handleClearAllSearchData}
        notificationSettings={notificationSettings}
        onUpdateNotificationSettings={handleUpdateNotificationSettings}
        onTestNotification={handleTestNotification}
        onNewTab={handleNewTab}
        onNewIncognitoTab={handleNewIncognitoTab}
        sitePermissions={sitePermissions}
        onUpdateSitePermissions={handleUpdateSitePermissions}
        visitInfo={visitInfo}
        downloads={downloads}
        onSaveCurrentPageHtml={handleSaveCurrentPageHtml}
        onDeleteDownload={handleDeleteDownload}
        viewportMode={viewportMode}
        onChangeViewportMode={handleChangeViewportMode}
        recentTabs={recentTabs}
        onRestoreRecentTab={handleRestoreRecentTab}
        canInstallPwa={Boolean(deferredInstallPrompt)}
        onTriggerInstallPwa={handleTriggerInstallPwa}
        feedbackItems={feedbackItems}
        onSubmitFeedback={handleSubmitFeedback}
      />

      {articleError && (
        <div className="relative z-20 max-w-3xl mx-auto mt-4 px-4">
          <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold flex items-center justify-between gap-3 shadow-md">
            <span>{articleError}</span>
            <button
              type="button"
              onClick={() => setArticleError(null)}
              className="px-2 py-0.5 rounded-lg bg-red-100 hover:bg-red-200 text-red-900 cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}

      {/* Main View Area */}
      <div className="relative z-10 flex-1">
        {/* If an article is actively open, render the Article Reader */}
        {activeArticle ? (
          <ArticleReader
            article={activeArticle}
            isLoading={isLoadingArticle}
            onBack={() => setActiveArticle(null)}
            onNavigateArticle={(nextTitle) => handleOpenArticle(nextTitle, lang)}
            onToggleBookmark={handleToggleBookmarkFromArticle}
            isBookmarked={isArticleBookmarked(activeArticle.title, activeArticle.lang)}
            readerSettings={readerSettings}
            onUpdateSettings={handleUpdateReaderSettings}
            onSearchCategory={(cat) => executeSearch(cat, lang)}
          />
        ) : (
          <>
            {/* TAB: SEARCH */}
            {currentTab === 'search' && (
              <div>
                {/* Hero Search Section - WWBOOKSCANR Authentic Look */}
                <div className={`pt-8 sm:pt-10 pb-14 px-4 transition-colors ${
                  isCrimson || isDark
                    ? 'text-white'
                    : isSepia
                    ? 'text-stone-900'
                    : 'text-stone-900'
                }`}>
                  <div className="max-w-4xl mx-auto text-center mb-6">
                    {/* WWBOOKSCANR Official Hero Logo */}
                    <div className="flex justify-center mb-4">
                      <img
                        src="/logo.webp"
                        alt="Logo oficial de WWBOOKSCANR"
                        className={`w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 rounded-2xl object-cover border transition-transform duration-300 hover:scale-[1.03] ${
                          isCrimson
                            ? 'border-white/35 shadow-[0_0_28px_rgba(255,255,255,0.28)]'
                            : isPurpleCyber
                            ? 'border-fuchsia-400/50 shadow-[0_0_28px_rgba(217,70,239,0.4)]'
                            : isInferno
                            ? 'border-orange-400/50 shadow-[0_0_28px_rgba(249,115,22,0.4)]'
                            : isBioCyber
                            ? 'border-teal-400/50 shadow-[0_0_28px_rgba(45,212,191,0.4)]'
                            : isDark
                            ? 'border-white/25 shadow-[0_0_24px_rgba(255,255,255,0.16)]'
                            : 'border-stone-300 shadow-lg'
                        }`}
                      />
                    </div>

                    {/* WWBOOKSCANR Grand Logo */}
                    <h1 className={`font-instrument text-5xl sm:text-7xl md:text-8xl font-bold tracking-tight mb-2 ${titleGlowClass}`}>
                      WWBOOKSCANR
                    </h1>

                    {/* Subtitle */}
                    <div className={`tracking-[4px] uppercase text-xs sm:text-sm font-semibold ${
                      isCrimson || isDark ? 'text-white/90 drop-shadow-sm' : 'text-stone-600'
                    }`}>
                      {t.subtitle}
                    </div>
                  </div>

                  {/* High Performance Glowing Search Bar */}
                  <div className="max-w-3xl mx-auto">
                    <SearchBar
                      initialQuery={query}
                      lang={lang}
                      onSearch={handleSearchByType}
                      onSelectSuggestion={(selected) => handleOpenArticle(selected, lang)}
                      onSelectUserBook={(book) => handleOpenUserBook(book)}
                      userBooks={userBooks}
                      history={effectiveHistory}
                      theme={readerSettings.theme}
                      aiMode={aiMode}
                      onToggleAiMode={handleToggleAiMode}
                      incognitoMode={incognitoMode}
                      onToggleIncognitoMode={handleToggleIncognitoMode}
                      searchEngine={searchEngine}
                      searchType={searchType}
                      onSelectSearchType={setSearchType}
                    />

                    {/* Popular Topics / Suggested queries */}
                    <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs">
                      <span className={`font-medium ${isCrimson || isDark ? 'text-white/85' : 'text-stone-600'}`}>
                        {t.trends}
                      </span>
                      {POPULAR_SEARCHES.map((term) => (
                        <button
                          key={term}
                          onClick={() => executeSearch(term, lang)}
                          className={`px-3 py-1 rounded-full transition-all cursor-pointer border backdrop-blur-xs ${
                            isCrimson
                              ? 'bg-white/15 border-white/30 text-white hover:bg-white hover:text-[#FF0033] shadow-xs'
                              : isPurpleCyber
                              ? 'bg-purple-950/60 border-fuchsia-400/40 text-purple-100 hover:bg-fuchsia-500 hover:text-white'
                              : isInferno
                              ? 'bg-orange-950/65 border-orange-400/40 text-orange-100 hover:bg-orange-500 hover:text-white'
                              : isBioCyber
                              ? 'bg-teal-950/65 border-teal-400/40 text-teal-100 hover:bg-teal-400 hover:text-[#021915]'
                              : isDark
                              ? 'bg-black/60 border-stone-600 text-stone-200 hover:bg-white hover:text-stone-900'
                              : isSepia
                              ? 'bg-[#f8f0dc]/85 border-[#cdb88c] text-stone-800 hover:bg-[#efe0be]'
                              : 'bg-white/85 border-stone-300 text-stone-800 hover:bg-stone-100'
                          }`}
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Search Results list or Empty Welcome Banner */}
                {query ? (
                  <>
                    {/* External Search Engine Bar (when an external engine is chosen in Ajustes -> Configuración) */}
                    {searchEngine !== 'chromobilsx' && (
                      <div className="max-w-4xl mx-auto px-4 mb-4">
                        <div
                          className={`p-4 rounded-2xl border backdrop-blur-md flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                            isCrimson
                              ? 'bg-white/14 border-white/30 text-white'
                              : isDark
                              ? 'bg-stone-950/80 border-white/20 text-white'
                              : isSepia
                              ? 'bg-[#fbf4e4]/92 border-[#cdb88c] text-stone-900'
                              : 'bg-white/92 border-stone-200 text-stone-900 shadow-xs'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className="w-3.5 h-3.5 rounded-full shrink-0"
                              style={{ backgroundColor: activeSearchEngine.accent }}
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-bold">
                                Motor activo: {activeSearchEngine.name} ({activeSearchEngine.domain})
                              </div>
                              <div className="text-[11px] opacity-80 truncate">
                                Abre «{query}» directamente en {activeSearchEngine.domain} o explora los resultados integrados abajo.
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <a
                              href={buildSearchEngineUrl(searchEngine, query)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3.5 py-2 rounded-xl bg-[#FF0033] hover:bg-[#CC0000] text-white text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                            >
                              <span>Abrir en {activeSearchEngine.domain}</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                            <button
                              type="button"
                              onClick={() => handleSelectSearchEngine('chromobilsx')}
                              className={`px-3 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                                isCrimson || isDark
                                  ? 'border-white/25 hover:bg-white/15 text-white'
                                  : 'border-stone-300 hover:bg-stone-100 text-stone-700'
                              }`}
                            >
                              Usar ChromobilSX
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Modo IA Synthesis Card */}
                    {(aiMode || isLoadingAi || aiAnswer || aiError) && (
                      <div className="max-w-4xl mx-auto px-4 mb-6">
                        <div
                          className={`p-5 sm:p-6 rounded-3xl border backdrop-blur-md transition-all ${
                            isCrimson
                              ? 'bg-white/95 border-white text-stone-900 shadow-xl'
                              : isPurpleCyber
                              ? 'bg-[#14052b]/90 border-fuchsia-400/50 text-purple-50 shadow-[0_0_24px_rgba(192,38,211,0.25)]'
                              : isInferno
                              ? 'bg-[#210602]/90 border-orange-500/50 text-orange-50 shadow-[0_0_24px_rgba(249,115,22,0.25)]'
                              : isBioCyber
                              ? 'bg-[#03201b]/90 border-teal-400/50 text-teal-50 shadow-[0_0_24px_rgba(45,212,191,0.22)]'
                              : isDark
                              ? 'bg-stone-950/90 border-stone-700 text-stone-100 shadow-xl'
                              : isSepia
                              ? 'bg-[#fbf4e4]/95 border-[#cdb88c] text-stone-900 shadow-md'
                              : 'bg-white/95 border-stone-200 text-stone-900 shadow-md'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                            <div className="flex items-center gap-2 min-w-0">
                              <div className="w-8 h-8 rounded-xl bg-[#FF0033] text-white flex items-center justify-center shrink-0">
                                <Sparkles className="w-4 h-4" />
                              </div>
                              <div className="min-w-0">
                                <h2 className="text-sm font-bold leading-tight">
                                  Modo IA
                                </h2>
                                <p className="text-[11px] opacity-70 truncate">
                                  Consulta: «{query}»
                                </p>
                              </div>
                            </div>

                            {aiError && (
                              <button
                                type="button"
                                onClick={() => runAiSearch(query, lang)}
                                className="px-3 py-1.5 rounded-lg bg-[#FF0033] text-white text-xs font-bold flex items-center gap-1.5 hover:bg-[#CC0000] cursor-pointer shrink-0"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                                <span>Reintentar</span>
                              </button>
                            )}
                          </div>

                          {isLoadingAi ? (
                            <div className="flex items-center gap-2.5 py-3 text-sm opacity-80">
                              <span className="w-4 h-4 border-2 border-[#FF0033] border-t-transparent rounded-full animate-spin shrink-0" />
                              <span>Generando respuesta con Modo IA...</span>
                            </div>
                          ) : aiError ? (
                            <div className="text-xs sm:text-sm font-medium text-red-600 dark:text-red-400">
                              {aiError}
                            </div>
                          ) : aiAnswer ? (
                            <div className="text-sm sm:text-[15px] leading-relaxed whitespace-pre-wrap">
                              {aiAnswer}
                            </div>
                          ) : null}
                        </div>
                      </div>
                    )}

                    <SearchResults
                      query={query}
                      items={searchResults}
                      matchingBooks={matchedUserBooks}
                      onSelectUserBook={(book) => handleOpenUserBook(book)}
                      totalHits={totalHits}
                      suggestion={searchSuggestion}
                      isLoading={isSearching}
                      onSelectArticle={(title) => handleOpenArticle(title, lang)}
                      onPreviewArticle={(item) => setPreviewItem(item)}
                      onToggleBookmark={handleToggleBookmarkFromItem}
                      isBookmarked={(title) => isArticleBookmarked(title, lang)}
                      onLoadMore={handleLoadMore}
                      hasMore={searchResults.length < totalHits}
                      isLoadingMore={isLoadingMore}
                      theme={readerSettings.theme}
                      lang={lang}
                    />
                  </>
                ) : (
                  <div className="max-w-5xl mx-auto py-12 px-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {[
                        {
                          icon: BookOpen,
                          title: 'Escáner Universal',
                          desc: 'Acceso instantáneo a millones de volúmenes y artículos indexados de Wikipedia con vista rápida y lector de inmersión editorial.',
                        },
                        {
                          icon: Globe,
                          title: 'Índice en Español',
                          desc: 'Consultas sincronizadas a través de https://es.wikipedia.org/w/api.php para artículos siempre actualizados.',
                        },
                        {
                          icon: Compass,
                          title: 'Locución y Citas',
                          desc: 'Generación instantánea de citas bibliográficas (APA, MLA, Wikipedia) y síntesis de voz con narración en audio de los textos.',
                        },
                      ].map((feature, idx) => {
                        const IconComp = feature.icon;
                        return (
                          <div
                            key={idx}
                            className={`p-6 rounded-3xl border transition-all backdrop-blur-md ${
                              isCrimson
                                ? 'bg-white/10 border-white/25 text-white'
                                : isPurpleCyber
                                ? 'bg-[#16072d]/75 border-fuchsia-500/35 text-purple-50'
                                : isInferno
                                ? 'bg-[#220602]/78 border-orange-500/35 text-orange-50'
                                : isBioCyber
                                ? 'bg-[#03221d]/78 border-teal-400/35 text-teal-50'
                                : isDark
                                ? 'bg-stone-950/75 border-stone-700/80 text-stone-100'
                                : isSepia
                                ? 'bg-[#fbf5e6]/88 border-[#d9c79e] text-stone-900 shadow-xs'
                                : 'bg-white/88 border-stone-200 text-stone-900 shadow-xs'
                            }`}
                          >
                            <div
                              className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 ${
                                isCrimson
                                  ? 'bg-white text-[#FF0033]'
                                  : isPurpleCyber
                                  ? 'bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-400/40'
                                  : isInferno
                                  ? 'bg-orange-500/20 text-orange-300 border border-orange-400/40'
                                  : isBioCyber
                                  ? 'bg-teal-400/20 text-teal-300 border border-teal-400/40'
                                  : isDark
                                  ? 'bg-white/10 text-white'
                                  : 'bg-red-100 text-red-600'
                              }`}
                            >
                              <IconComp className="w-6 h-6" />
                            </div>
                            <h3 className="font-instrument text-2xl font-bold mb-2">{feature.title}</h3>
                            <p
                              className={`text-xs leading-relaxed ${
                                isCrimson || isDark ? 'text-white/80' : 'text-stone-600'
                              }`}
                            >
                              {feature.desc}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB: DISCOVERY */}
            {currentTab === 'discovery' && (
              <DiscoveryView
                lang={lang}
                onSelectArticle={(title) => handleOpenArticle(title, lang)}
                onSearchCategory={(cat) => executeSearch(cat, lang)}
                theme={readerSettings.theme}
              />
            )}

            {/* TAB: ON THIS DAY */}
            {currentTab === 'onthisday' && (
              <OnThisDayView
                lang={lang}
                onSelectArticle={(title) => handleOpenArticle(title, lang)}
                theme={readerSettings.theme}
              />
            )}

            {/* TAB: BOOKMARKS (MIS LIBROS) */}
            {currentTab === 'bookmarks' && (
              <BookmarksView
                bookmarks={bookmarks}
                onSelectArticle={(title) => handleOpenArticle(title, lang)}
                onRemoveBookmark={handleRemoveBookmark}
                theme={readerSettings.theme}
                userBooks={userBooks}
                isLoadingBooks={isLoadingBooks}
                onBooksChanged={() => {
                  refreshUserBooks();
                  emitNotification('book', 'Mis Libros · WWBOOKSCANER', 'Tus cambios en Mis Libros fueron guardados.');
                }}
                onReadBook={(book) => handleOpenUserBook(book)}
                pendingEditBook={pendingEditBook}
                onClearPendingEditBook={() => setPendingEditBook(null)}
                defaultAuthor={userProfile.displayName}
              />
            )}

            {/* TAB: HISTORY (HISTORIAL DE LIBROS COMPARTIDOS Y BÚSQUEDAS) */}
            {currentTab === 'history' && (
              <HistoryView
                history={effectiveHistory}
                onSelectQuery={(q, histLang) => {
                  setLang(histLang);
                  executeSearch(q, histLang);
                }}
                onClearHistory={handleClearHistory}
                theme={readerSettings.theme}
                userBooks={userBooks}
                isLoadingBooks={isLoadingBooks}
                onReadBook={(book) => handleOpenUserBook(book)}
                onGoWriteBook={() => setCurrentTab('bookmarks')}
              />
            )}
          </>
        )}
      </div>

      {/* WWBOOKSCANER In-App Notification Banner */}
      {appNotice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm w-[calc(100%-2.5rem)] rounded-2xl border border-stone-200 dark:border-stone-700 bg-white/95 dark:bg-stone-950/95 text-stone-900 dark:text-stone-100 shadow-2xl backdrop-blur-md p-4 flex items-start gap-3"
        >
          <div className="w-9 h-9 rounded-xl bg-[#FF0033] text-white flex items-center justify-center shrink-0">
            <Bell className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-bold leading-tight">{appNotice.title}</div>
            <div className="text-xs text-stone-600 dark:text-stone-300 mt-0.5 leading-snug">
              {appNotice.body}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAppNotice(null)}
            aria-label="Cerrar notificación"
            className="p-1 rounded-lg text-stone-400 hover:text-stone-700 dark:hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Community Book Reader Modal */}
      {activeUserBook && (
        <BookReaderModal
          book={activeUserBook}
          onClose={() => setActiveUserBook(null)}
          onRequestEdit={(book) => {
            setActiveUserBook(null);
            setPendingEditBook(book);
            setCurrentTab('bookmarks');
          }}
        />
      )}

      {/* Quick Preview Modal */}
      {previewItem && (
        <ArticlePreviewModal
          item={previewItem}
          onClose={() => setPreviewItem(null)}
          onReadFull={(title) => handleOpenArticle(title, lang)}
          onToggleBookmark={handleToggleBookmarkFromItem}
          isBookmarked={isArticleBookmarked(previewItem.title, lang)}
          lang={lang}
        />
      )}
      </div>
    </div>
  );
}
