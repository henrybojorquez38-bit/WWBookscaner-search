import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Search,
  X,
  Mic,
  MicOff,
  ArrowRight,
  Clock,
  Sparkles,
  BookOpen,
  EyeOff,
  Image,
  PlaySquare,
  Newspaper,
  Globe,
  Clapperboard,
  MapPin,
  TrendingUp,
  ExternalLink,
} from 'lucide-react';
import {
  SearchSuggestion,
  SearchHistoryItem,
  ReaderTheme,
  isDarkSurfaceTheme,
  SearchEngineId,
  SEARCH_ENGINES,
  SearchTypeId,
  SEARCH_TYPES,
  getSearchTypeTargetLabel,
  buildExternalSearchTypeUrl,
} from '../types/wikipedia';
import { UserBook } from '../types/books';
import { getSuggestions } from '../services/wikipediaApi';

const SEARCH_TYPE_ICONS: Record<SearchTypeId, React.ComponentType<{ className?: string }>> = {
  all: Search,
  images: Image,
  videos: PlaySquare,
  news: Newspaper,
  web: Globe,
  'short-videos': Clapperboard,
  books: BookOpen,
  maps: MapPin,
  finance: TrendingUp,
};

interface SearchBarProps {
  initialQuery?: string;
  lang: string;
  onSearch: (query: string) => void;
  onSelectSuggestion?: (title: string) => void;
  onSelectUserBook?: (book: UserBook) => void;
  userBooks?: UserBook[];
  history: SearchHistoryItem[];
  theme: ReaderTheme;
  aiMode: boolean;
  onToggleAiMode: () => void;
  incognitoMode: boolean;
  onToggleIncognitoMode: () => void;
  searchEngine: SearchEngineId;
  searchType: SearchTypeId;
  onSelectSearchType: (type: SearchTypeId) => void;
}

function normalizeSearch(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export const SearchBar: React.FC<SearchBarProps> = ({
  initialQuery = '',
  lang,
  onSearch,
  onSelectSuggestion,
  onSelectUserBook,
  userBooks = [],
  history,
  theme,
  aiMode,
  onToggleAiMode,
  incognitoMode,
  onToggleIncognitoMode,
  searchEngine,
  searchType,
  onSelectSearchType,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);
  const [isListening, setIsListening] = useState(false);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);

  const activeTypeMeta = SEARCH_TYPES.find((t) => t.id === searchType) || SEARCH_TYPES[0];
  const isExternalType = activeTypeMeta.external;
  const activeTargetLabel = getSearchTypeTargetLabel(searchType, searchEngine);
  const directExternalUrl = useMemo(
    () => buildExternalSearchTypeUrl(searchType, query, searchEngine),
    [searchType, query, searchEngine]
  );

  const matchingBooks = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed || userBooks.length === 0) return [];
    const norm = normalizeSearch(trimmed);
    return userBooks
      .filter(
        (b) =>
          normalizeSearch(b.title).includes(norm) ||
          normalizeSearch(b.author).includes(norm) ||
          normalizeSearch(b.category).includes(norm)
      )
      .slice(0, 4);
  }, [query, userBooks]);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  // Sync initial query
  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  // Global hotkey '/' to focus search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement !== inputRef.current && !(document.activeElement instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced suggestion fetch (only for internal search types)
  useEffect(() => {
    if (isExternalType || !query || query.trim().length < 2) {
      setSuggestions([]);
      setIsLoadingSuggestions(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsLoadingSuggestions(true);
      try {
        const results = await getSuggestions(query.trim(), lang);
        setSuggestions(results);
      } catch (err) {
        console.warn('Suggestions error:', err);
      } finally {
        setIsLoadingSuggestions(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [query, lang, isExternalType]);

  // Voice search setup (Web Speech API)
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = lang === 'es' ? 'es-ES' : lang === 'en' ? 'en-US' : lang;

      recognition.onresult = (event: any) => {
        const speechText = (event.results[0]?.[0]?.transcript || '').trim();
        setIsListening(false);
        if (!speechText) return;
        setQuery(speechText);
        setIsOpen(false);
        onSearch(speechText);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, [lang, onSearch]);

  const toggleVoiceSearch = () => {
    if (!recognitionRef.current) {
      setVoiceNotice('Tu navegador no soporta búsqueda por voz.');
      setTimeout(() => setVoiceNotice(null), 4000);
      return;
    }

    setVoiceNotice(null);
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (e) {
        console.error(e);
      }
    }
  };

  const visibleHistory = incognitoMode ? [] : history;
  const activeEngine = SEARCH_ENGINES.find((e) => e.id === searchEngine) || SEARCH_ENGINES[0];

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (isExternalType) {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
      return;
    }

    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        setIsOpen(true);
      }
      return;
    }

    const totalItems = suggestions.length > 0 ? suggestions.length : Math.min(visibleHistory.length, 5);

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < totalItems - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : totalItems - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex >= 0 && suggestions.length > 0 && suggestions[selectedIndex]) {
        const selected = suggestions[selectedIndex].title;
        setQuery(selected);
        setIsOpen(false);
        if (onSelectSuggestion) {
          onSelectSuggestion(selected);
        } else {
          onSearch(selected);
        }
      } else if (selectedIndex >= 0 && suggestions.length === 0 && visibleHistory[selectedIndex]) {
        const historyItem = visibleHistory[selectedIndex].query;
        setQuery(historyItem);
        setIsOpen(false);
        onSearch(historyItem);
      } else {
        setIsOpen(false);
        if (query.trim()) {
          onSearch(query.trim());
        }
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setIsOpen(false);
    onSearch(trimmed);
  };

  const isCrimson = theme === 'crimson';
  const isDark = isDarkSurfaceTheme(theme);
  const isSepia = theme === 'sepia';
  const isPurpleCyber = theme === 'cyber-purple' || theme === 'gameta';
  const isInferno = theme === 'inferno';
  const isBioCyber = theme === 'bio-cyber';

  const searchPlaceholder = isExternalType
    ? `Buscar ${activeTypeMeta.label.toLowerCase()} en ${activeTargetLabel}...`
    : searchType === 'books'
    ? 'Buscar libros y artículos en WWBOOKSCANR...'
    : aiMode
    ? 'Pregunta en Modo IA...'
    : searchEngine === 'chromobilsx'
    ? 'Buscar en WWBOOKSCANR · chromobilSX.ai.studio...'
    : `Buscar en ${activeEngine.domain} y WWBOOKSCANR...`;

  const getSearchTypeBtnClass = (active: boolean) => {
    if (active) {
      if (isCrimson) {
        return 'bg-white text-[#FF0033] border-white shadow-[0_2px_14px_rgba(255,255,255,0.45)]';
      }
      if (isPurpleCyber) {
        return 'bg-fuchsia-500 text-white border-fuchsia-300 shadow-[0_0_16px_rgba(217,70,239,0.65)]';
      }
      if (isInferno) {
        return 'bg-orange-500 text-white border-orange-300 shadow-[0_0_16px_rgba(249,115,22,0.65)]';
      }
      if (isBioCyber) {
        return 'bg-teal-400 text-[#021915] border-teal-200 shadow-[0_0_16px_rgba(45,212,191,0.65)]';
      }
      if (isDark) {
        return 'bg-white text-stone-950 border-white shadow-md';
      }
      return 'bg-[#FF0033] text-white border-[#FF0033] shadow-md';
    }
    if (isCrimson) {
      return 'bg-white/14 hover:bg-white/25 text-white border-white/30';
    }
    if (isDark) {
      return 'bg-black/50 hover:bg-black/75 text-stone-100 border-white/20';
    }
    if (isSepia) {
      return 'bg-[#f8f0dc]/88 hover:bg-[#efe0be] text-stone-800 border-[#cdb88c]';
    }
    return 'bg-white/88 hover:bg-stone-100 text-stone-800 border-stone-300 shadow-2xs';
  };

  return (
    <div ref={containerRef} className="w-full max-w-3xl mx-auto">
      {/* HORIZONTAL SEARCH TYPE SELECTOR ROW (9 EXACT TYPES IN SPANISH) */}
      <div
        role="group"
        aria-label="Tipo de búsqueda"
        className="w-full overflow-x-auto pb-2 mb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <div className="mx-auto w-fit flex items-center gap-1.5 px-1">
          {SEARCH_TYPES.map((item) => {
            const IconComp = SEARCH_TYPE_ICONS[item.id];
            const active = searchType === item.id;
            const targetLabel = getSearchTypeTargetLabel(item.id, searchEngine);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectSearchType(item.id);
                  if (item.external) {
                    setIsOpen(false);
                  }
                  inputRef.current?.focus();
                }}
                aria-pressed={active}
                title={
                  item.external
                    ? `${item.label} (${targetLabel}) — Se abrirá en una pestaña nueva`
                    : `${item.label} (${targetLabel})`
                }
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 cursor-pointer backdrop-blur-md focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${getSearchTypeBtnClass(
                  active
                )}`}
              >
                <IconComp className="w-3.5 h-3.5 shrink-0" />
                <span>{item.label}</span>
                {item.external && (
                  <ExternalLink className="w-2.5 h-2.5 shrink-0 opacity-75" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* CLEAR EXTERNAL TAB / BOOKS MODE INDICATOR */}
      {isExternalType && (
        <div
          className={`mb-2.5 px-2 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] font-medium ${
            isCrimson || isDark ? 'text-white/90' : 'text-stone-700'
          }`}
        >
          <span className="inline-flex items-center gap-1">
            <ExternalLink className="w-3 h-3 shrink-0" />
            <span>
              Búsqueda en <strong>{activeTargetLabel}</strong> · Se abrirá en una pestaña nueva
            </span>
          </span>
          {directExternalUrl && (
            <a
              href={directExternalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`underline font-bold inline-flex items-center gap-0.5 ${
                isCrimson || isDark ? 'text-white hover:opacity-85' : 'text-[#FF0033] hover:opacity-85'
              }`}
            >
              <span>Abrir ahora</span>
              <ExternalLink className="w-2.5 h-2.5" />
            </a>
          )}
        </div>
      )}

      {searchType === 'books' && (
        <div
          className={`mb-2.5 px-2 text-center text-[11px] font-medium ${
            isCrimson || isDark ? 'text-white/85' : 'text-stone-600'
          }`}
        >
          Búsqueda interna en Libros de la comunidad y Wikipedia
        </div>
      )}

      <div className="relative">
      <form onSubmit={handleSubmit} className="relative">
        <div
          className={`flex items-center w-full rounded-full transition-all duration-200 backdrop-blur-md ${
            isCrimson
              ? 'bg-white text-stone-900 border-2 border-white ww-search-glow'
              : isPurpleCyber
              ? 'bg-[#14052b]/85 border border-fuchsia-400/55 text-purple-50 shadow-[0_0_28px_rgba(192,38,211,0.35)]'
              : isInferno
              ? 'bg-[#220602]/85 border border-orange-500/55 text-orange-50 shadow-[0_0_28px_rgba(249,115,22,0.35)]'
              : isBioCyber
              ? 'bg-[#03201b]/85 border border-teal-400/55 text-teal-50 shadow-[0_0_28px_rgba(45,212,191,0.3)]'
              : isDark
              ? 'bg-stone-900/85 border border-stone-600 text-stone-100 shadow-lg'
              : isSepia
              ? 'bg-[#fbf4e4]/92 border border-[#cdb88c] text-stone-900 shadow-sm'
              : 'bg-white/92 border border-stone-300 text-stone-900 shadow-sm'
          } ${
            isOpen && !isCrimson ? 'ring-2 ring-stone-400 dark:ring-white/30' : ''
          }`}
        >
          <div className="pl-5 pr-2 text-stone-400 flex items-center">
            <Search className={`w-5 h-5 ${isCrimson ? 'text-[#FF0033]' : 'text-stone-400'}`} />
          </div>

          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
              setSelectedIndex(-1);
            }}
            onFocus={() => setIsOpen(true)}
            onKeyDown={handleKeyDown}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="w-full py-4 text-base sm:text-lg bg-transparent placeholder-stone-400 focus:outline-none"
          />

          <div className="flex items-center gap-1.5 pr-3">
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSuggestions([]);
                  inputRef.current?.focus();
                }}
                className="p-1.5 text-stone-400 hover:text-stone-600 rounded-full transition-colors"
                title="Borrar texto"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            {/* Voice Search Button */}
            <button
              type="button"
              onClick={toggleVoiceSearch}
              className={`p-2 rounded-full transition-colors ${
                isListening
                  ? 'text-red-600 bg-red-100 animate-pulse'
                  : 'text-stone-400 hover:text-stone-700'
              }`}
              title={isListening ? 'Escuchando voz...' : 'Búsqueda por voz'}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            {/* WWBOOKSCANR Submit Button */}
            <button
              type="submit"
              title={
                isExternalType
                  ? `Buscar en ${activeTargetLabel} (se abrirá en una pestaña nueva)`
                  : 'Buscar en WWBOOKSCANR'
              }
              className={`ml-1 px-4 sm:px-5 py-2.5 text-sm font-bold rounded-full transition-all flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
                isCrimson
                  ? 'bg-[#FF0033] text-white hover:bg-[#CC0000] shadow-md hover:shadow-lg'
                  : isPurpleCyber
                  ? 'bg-fuchsia-600 text-white hover:bg-fuchsia-500 shadow-[0_0_16px_rgba(217,70,239,0.5)]'
                  : isInferno
                  ? 'bg-orange-600 text-white hover:bg-orange-500 shadow-[0_0_16px_rgba(249,115,22,0.5)]'
                  : isBioCyber
                  ? 'bg-teal-400 text-[#021915] hover:bg-teal-300 shadow-[0_0_16px_rgba(45,212,191,0.5)]'
                  : isDark
                  ? 'bg-red-600 text-white hover:bg-red-500'
                  : 'bg-stone-900 text-white hover:bg-stone-800'
              }`}
            >
              <span>{isExternalType ? `Buscar · ${activeTypeMeta.label}` : 'Buscar WWBOOKSCANR'}</span>
              {isExternalType ? (
                <ExternalLink className="w-4 h-4 shrink-0" />
              ) : (
                <ArrowRight className="w-4 h-4 shrink-0" />
              )}
            </button>
          </div>
        </div>
      </form>

      {voiceNotice && (
        <div className="mt-2 text-center text-xs font-semibold px-3 py-1.5 rounded-full bg-black/40 text-white inline-block">
          {voiceNotice}
        </div>
      )}

      {/* Autocomplete / Suggestions Dropdown (internal search types only) */}
      {isOpen && !isExternalType && (
        <div
          className={`absolute left-0 right-0 top-full mt-3 rounded-2xl border shadow-2xl z-50 overflow-hidden divide-y backdrop-blur-md transition-all ${
            isDark
              ? 'bg-stone-900/95 border-stone-800 divide-stone-800 text-stone-100'
              : isSepia
              ? 'bg-[#faf4e6]/95 border-[#dfd4bd] divide-[#e8ddc6] text-stone-900'
              : 'bg-white/95 border-stone-200 divide-stone-100 text-stone-900'
          }`}
        >
          {matchingBooks.length > 0 && (
            <div className="py-2">
              <div className="px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#FF0033] flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                <span>Libros de la Comunidad · WWBOOKSCANR</span>
              </div>
              {matchingBooks.map((book) => (
                <button
                  key={book.id}
                  type="button"
                  onClick={() => {
                    setQuery(book.title);
                    setIsOpen(false);
                    if (onSelectUserBook) {
                      onSelectUserBook(book);
                    } else {
                      onSearch(book.title);
                    }
                  }}
                  className="w-full px-4 py-2.5 flex items-center gap-3 text-left transition-colors cursor-pointer hover:bg-red-50 dark:hover:bg-stone-800/70"
                >
                  {book.coverImage ? (
                    <img
                      src={book.coverImage}
                      alt={book.title}
                      className="w-9 h-11 object-cover rounded-md border border-stone-200 shrink-0"
                    />
                  ) : (
                    <div className="w-9 h-11 rounded-md bg-[#FF0033] text-white flex items-center justify-center shrink-0 text-sm font-instrument font-bold">
                      {book.title.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold text-[#FF0033] truncate">
                      {book.title}
                    </div>
                    <div className="text-xs text-stone-500 truncate">
                      Autor: {book.author} · {book.category} · {book.pages.length}{' '}
                      {book.pages.length === 1 ? 'pág.' : 'págs.'}
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-[#FF0033]" />
                </button>
              ))}
            </div>
          )}

          {isLoadingSuggestions && suggestions.length === 0 && matchingBooks.length === 0 && (
            <div className="p-4 text-xs text-stone-400 text-center flex items-center justify-center gap-2">
              <span className="w-3.5 h-3.5 border-2 border-[#FF0033] border-t-transparent rounded-full animate-spin" />
              <span>Escaneando índice universal en Wikipedia...</span>
            </div>
          )}

          {suggestions.length > 0 && (
            <div className="py-2">
              <div className="px-4 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                Índice Universal · Sugerencias
              </div>
              {suggestions.map((item, idx) => (
                <button
                  key={`${item.title}-${idx}`}
                  type="button"
                  onClick={() => {
                    setQuery(item.title);
                    setIsOpen(false);
                    if (onSelectSuggestion) {
                      onSelectSuggestion(item.title);
                    } else {
                      onSearch(item.title);
                    }
                  }}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`w-full px-4 py-2.5 flex items-center gap-3 text-left transition-colors cursor-pointer ${
                    selectedIndex === idx
                      ? isDark
                        ? 'bg-stone-800 text-white'
                        : 'bg-red-50 text-[#FF0033]'
                      : 'hover:bg-stone-50 dark:hover:bg-stone-800/50'
                  }`}
                >
                  {item.thumbnail ? (
                    <img
                      src={item.thumbnail}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 object-cover rounded-md border border-stone-200 shrink-0"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-md bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-stone-500 shrink-0 text-xs font-serif font-bold">
                      {item.title.charAt(0)}
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold truncate">
                      {item.title}
                    </div>
                    {item.description && (
                      <div className="text-xs text-stone-500 truncate">
                        {item.description}
                      </div>
                    )}
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-stone-400" />
                </button>
              ))}
            </div>
          )}

          {/* If no suggestions yet and we have search history (hidden during Incognito) */}
          {suggestions.length === 0 && !isLoadingSuggestions && visibleHistory.length > 0 && (
            <div className="py-2">
              <div className="px-4 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-stone-400 flex items-center justify-between">
                <span>Escaneos recientes</span>
                <span className="text-[10px] font-normal normal-case text-stone-400">Historial local</span>
              </div>
              {visibleHistory.slice(0, 5).map((item, idx) => (
                <button
                  key={`${item.query}-${idx}`}
                  type="button"
                  onClick={() => {
                    setQuery(item.query);
                    setIsOpen(false);
                    onSearch(item.query);
                  }}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`w-full px-4 py-2 flex items-center gap-3 text-left transition-colors cursor-pointer ${
                    selectedIndex === idx
                      ? 'bg-red-50 text-[#FF0033]'
                      : 'hover:bg-stone-50 dark:hover:bg-stone-800/50'
                  }`}
                >
                  <Clock className="w-4 h-4 text-stone-400 shrink-0" />
                  <span className="text-sm truncate flex-1">
                    {item.query}
                  </span>
                </button>
              ))}
            </div>
          )}

          {suggestions.length === 0 && !isLoadingSuggestions && incognitoMode && (
            <div className="px-4 py-3 text-xs text-stone-500 dark:text-stone-400 flex items-center gap-2">
              <EyeOff className="w-3.5 h-3.5 shrink-0" />
              <span>Modo incógnito activo · historial oculto y sin guardado</span>
            </div>
          )}

          {/* Quick Topics Footer */}
          <div className="px-4 py-2 bg-stone-50/70 dark:bg-stone-800/40 flex items-center justify-between text-xs text-stone-500">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#FF0033]" />
              <span>Presiona <kbd className="px-1.5 py-0.5 rounded bg-stone-200 dark:bg-stone-700 font-mono text-[10px]">Enter</kbd> para escanear en texto completo</span>
            </span>
            <span className="font-mono text-[10px]">Atajo: '/'</span>
          </div>
        </div>
      )}
      </div>

      {/* TWO ACTION BUTTONS DIRECTLY BELOW SEARCH BAR: Modo IA & Modo incógnito */}
      <div className="mt-3.5 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onToggleAiMode}
          aria-pressed={aiMode}
          aria-label="Modo IA"
          className={`px-4 py-2 rounded-xl border text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap backdrop-blur-md ${
            aiMode
              ? isCrimson
                ? 'bg-white text-[#FF0033] border-white shadow-[0_0_20px_rgba(255,255,255,0.6)]'
                : isPurpleCyber
                ? 'bg-fuchsia-500 text-white border-fuchsia-300 shadow-[0_0_20px_rgba(217,70,239,0.65)]'
                : isInferno
                ? 'bg-orange-500 text-white border-orange-300 shadow-[0_0_20px_rgba(249,115,22,0.65)]'
                : isBioCyber
                ? 'bg-teal-400 text-[#021915] border-teal-200 shadow-[0_0_20px_rgba(45,212,191,0.65)]'
                : 'bg-[#FF0033] text-white border-[#FF0033] shadow-md'
              : isCrimson
              ? 'bg-white/15 hover:bg-white/25 text-white border-white/35'
              : isDark
              ? 'bg-black/55 hover:bg-black/75 text-white border-white/25'
              : isSepia
              ? 'bg-[#f8f0dc]/90 hover:bg-[#efe0be] text-stone-900 border-[#cdb88c]'
              : 'bg-white/90 hover:bg-stone-100 text-stone-900 border-stone-300 shadow-xs'
          }`}
        >
          <Sparkles className="w-4 h-4 shrink-0" />
          <span>Modo IA</span>
        </button>

        <button
          type="button"
          onClick={onToggleIncognitoMode}
          aria-pressed={incognitoMode}
          className={`px-4 py-2 rounded-xl border text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap backdrop-blur-md ${
            incognitoMode
              ? isDark
                ? 'bg-white text-stone-950 border-white shadow-lg'
                : 'bg-stone-950 text-white border-stone-950 shadow-lg'
              : isCrimson
              ? 'bg-white/15 hover:bg-white/25 text-white border-white/35'
              : isDark
              ? 'bg-black/55 hover:bg-black/75 text-white border-white/25'
              : isSepia
              ? 'bg-[#f8f0dc]/90 hover:bg-[#efe0be] text-stone-900 border-[#cdb88c]'
              : 'bg-white/90 hover:bg-stone-100 text-stone-900 border-stone-300 shadow-xs'
          }`}
        >
          <EyeOff className="w-4 h-4 shrink-0" />
          <span>Modo incógnito</span>
          {incognitoMode && (
            <span className="text-[10px] font-extrabold uppercase tracking-wider opacity-90">
              · Activo
            </span>
          )}
        </button>
      </div>

      {incognitoMode && (
        <div
          className={`mt-2 text-center text-[11px] font-medium ${
            isCrimson || isDark ? 'text-white/80' : 'text-stone-600'
          }`}
        >
          Modo incógnito activo — las búsquedas no se guardarán en el historial
        </div>
      )}
    </div>
  );
};
