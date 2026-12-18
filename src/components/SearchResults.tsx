import React, { useState } from 'react';
import { BookOpen, ExternalLink, Bookmark as BookmarkIcon, Eye, Clock, FileText, Sparkles, User, Calendar } from 'lucide-react';
import { SearchResultItem, ReaderTheme, isDarkSurfaceTheme } from '../types/wikipedia';
import { UserBook } from '../types/books';

interface SearchResultsProps {
  query: string;
  items: SearchResultItem[];
  matchingBooks?: UserBook[];
  onSelectUserBook?: (book: UserBook) => void;
  totalHits: number;
  suggestion?: string;
  isLoading: boolean;
  onSelectArticle: (title: string) => void;
  onPreviewArticle: (item: SearchResultItem) => void;
  onToggleBookmark: (item: SearchResultItem) => void;
  isBookmarked: (title: string) => boolean;
  onLoadMore?: () => void;
  hasMore?: boolean;
  isLoadingMore?: boolean;
  theme: ReaderTheme;
  lang: string;
}

export const SearchResults: React.FC<SearchResultsProps> = ({
  query,
  items,
  matchingBooks = [],
  onSelectUserBook,
  totalHits,
  suggestion,
  isLoading,
  onSelectArticle,
  onPreviewArticle,
  onToggleBookmark,
  isBookmarked,
  onLoadMore,
  hasMore,
  isLoadingMore,
  theme,
  lang,
}) => {
  const [filterMode, setFilterMode] = useState<'all' | 'with-image' | 'long'>('all');

  const filteredItems = items.filter((item) => {
    if (filterMode === 'with-image') return !!item.thumbnail;
    if (filterMode === 'long') return (item.wordcount || 0) > 1000;
    return true;
  });

  const isCrimson = theme === 'crimson';
  const isDark = isDarkSurfaceTheme(theme);
  const isSepia = theme === 'sepia';

  const renderCommunityBooksSection = () => {
    if (matchingBooks.length === 0) return null;
    return (
      <div className="mb-8">
        <div
          className={`flex items-center justify-between gap-2 mb-3 text-xs font-bold uppercase tracking-wider ${
            isCrimson ? 'text-white' : 'text-[#FF0033]'
          }`}
        >
          <span className="flex items-center gap-1.5">
            <BookOpen className="w-4 h-4" />
            <span>Libros de la Comunidad en WWBOOKSCANR ({matchingBooks.length})</span>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {matchingBooks.map((book) => (
            <article
              key={book.id}
              onClick={() => onSelectUserBook?.(book)}
              className={`p-4 rounded-3xl border flex gap-4 cursor-pointer transition-all hover:scale-[1.01] shadow-lg group ${
                isCrimson
                  ? 'bg-white text-stone-900 border-white/70'
                  : isDark
                  ? 'bg-stone-900 border-stone-800 text-stone-100'
                  : isSepia
                  ? 'bg-[#fcf8ef] border-[#e8dfcb] text-stone-900'
                  : 'bg-white border-stone-200 text-stone-900'
              }`}
            >
              {book.coverImage ? (
                <img
                  src={book.coverImage}
                  alt={`Portada de ${book.title}`}
                  className="w-20 h-28 rounded-xl object-cover border border-stone-200 shrink-0"
                />
              ) : (
                <div className="w-20 h-28 rounded-xl bg-gradient-to-br from-[#FF1744] to-[#B70025] text-white flex flex-col items-center justify-center p-2 text-center shrink-0">
                  <span className="font-instrument text-2xl font-bold">
                    {book.title.charAt(0).toUpperCase()}
                  </span>
                  <span className="text-[9px] uppercase tracking-wider opacity-85 mt-0.5">
                    {book.category}
                  </span>
                </div>
              )}

              <div className="flex-1 min-w-0 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-stone-500 mb-0.5">
                    <span className="px-2 py-0.5 rounded-full bg-red-50 text-[#FF0033] font-bold">
                      {book.category}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(book.createdAt).toLocaleDateString('es-ES')}
                    </span>
                  </div>

                  <h3 className="font-instrument text-2xl font-bold text-[#FF0033] group-hover:text-[#CC0000] truncate">
                    {book.title}
                  </h3>

                  <div className="flex items-center gap-1 text-xs font-semibold text-stone-600 dark:text-stone-300">
                    <User className="w-3 h-3 text-stone-400" />
                    <span className="truncate">{book.author}</span>
                  </div>

                  <p className="text-xs text-stone-500 dark:text-stone-400 line-clamp-2 mt-1">
                    {book.pages[0]?.content || 'Libro escrito en WWBOOKSCANR.'}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 mt-2 border-t border-stone-100 dark:border-stone-800">
                  <span className="text-[11px] text-stone-500">
                    {book.pages.length} {book.pages.length === 1 ? 'página' : 'páginas'}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-[#FF0033] text-white text-xs font-bold inline-flex items-center gap-1">
                    <BookOpen className="w-3 h-3" />
                    <span>Leer</span>
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto py-12 px-4 space-y-6">
        <div className={`flex items-center gap-2 text-sm font-medium ${isCrimson ? 'text-white' : 'text-stone-500'}`}>
          <span className={`w-4 h-4 border-2 border-t-transparent rounded-full animate-spin ${
            isCrimson ? 'border-white' : 'border-[#FF0033]'
          }`} />
          <span>Escaneando índice universal ({lang.toUpperCase()}) y libros de la comunidad...</span>
        </div>
        {[1, 2, 3, 4].map((n) => (
          <div
            key={n}
            className={`p-6 rounded-2xl border transition-all animate-pulse ${
              isCrimson
                ? 'bg-white/90 border-white/50 text-stone-900'
                : isDark
                ? 'bg-stone-800/40 border-stone-800'
                : 'bg-white border-stone-200'
            }`}
          >
            <div className="flex gap-6">
              <div className="flex-1 space-y-3">
                <div className="h-4 bg-stone-300 rounded w-1/4" />
                <div className="h-6 bg-red-200 rounded w-2/5" />
                <div className="h-4 bg-stone-200 rounded w-full" />
                <div className="h-4 bg-stone-200 rounded w-4/5" />
              </div>
              <div className="w-24 h-24 bg-stone-200 rounded-xl shrink-0" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (items.length === 0 && matchingBooks.length === 0) {
    return (
      <div className="max-w-2xl mx-auto py-16 px-4 text-center">
        <div className={`w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center ${
          isCrimson ? 'bg-white text-[#FF0033] shadow-lg' : 'bg-stone-200/60 dark:bg-stone-800 text-stone-500'
        }`}>
          <FileText className="w-8 h-8" />
        </div>
        <h3 className={`font-instrument text-3xl font-bold mb-2 ${isCrimson ? 'text-white' : ''}`}>
          No se encontraron resultados para "{query}"
        </h3>
        <p className={`text-sm mb-6 max-w-md mx-auto ${isCrimson ? 'text-white/80' : 'text-stone-500 dark:text-stone-400'}`}>
          Prueba con términos más amplios o cambia la edición lingüística en el selector superior.
        </p>

        {suggestion && (
          <div className="inline-flex items-center gap-2 p-3 bg-white text-stone-900 rounded-2xl shadow-md text-sm">
            <Sparkles className="w-4 h-4 text-[#FF0033] shrink-0" />
            <span>¿Quisiste buscar: </span>
            <button
              onClick={() => onSelectArticle(suggestion)}
              className="font-bold underline cursor-pointer text-[#FF0033] hover:text-[#CC0000]"
            >
              {suggestion}
            </button>
            <span>?</span>
          </div>
        )}
      </div>
    );
  }

  if (items.length === 0 && matchingBooks.length > 0) {
    return (
      <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6">
        {renderCommunityBooksSection()}
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6">
      {renderCommunityBooksSection()}

      {/* Search Header Info and Filters */}
      <div className={`mb-6 pb-4 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
        isCrimson ? 'border-white/20 text-white' : 'border-stone-200 dark:border-stone-800'
      }`}>
        <div>
          <div className={`flex items-center gap-2 text-xs ${isCrimson ? 'text-white/90' : 'text-stone-500 dark:text-stone-400'}`}>
            <span>Escaneo universal para</span>
            <span className="font-bold">"{query}"</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{totalHits.toLocaleString()} registros hallados</span>
          </div>
          {suggestion && (
            <div className={`mt-1 text-xs ${isCrimson ? 'text-amber-200' : 'text-[#FF0033]'}`}>
              Sugerencia de índice: <button onClick={() => onSelectArticle(suggestion)} className="underline font-bold">{suggestion}</button>
            </div>
          )}
        </div>

        {/* Filter Controls */}
        <div className={`flex items-center gap-1.5 p-1 rounded-xl self-start sm:self-auto text-xs font-medium ${
          isCrimson ? 'bg-black/20 text-white' : 'bg-stone-200/60 dark:bg-stone-800'
        }`}>
          <button
            onClick={() => setFilterMode('all')}
            className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              filterMode === 'all'
                ? isCrimson
                  ? 'bg-white text-[#FF0033] font-bold shadow-xs'
                  : 'bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-100 shadow-xs font-semibold'
                : isCrimson ? 'text-white/80 hover:text-white' : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
            }`}
          >
            Todos ({items.length})
          </button>
          <button
            onClick={() => setFilterMode('with-image')}
            className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              filterMode === 'with-image'
                ? isCrimson
                  ? 'bg-white text-[#FF0033] font-bold shadow-xs'
                  : 'bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-100 shadow-xs font-semibold'
                : isCrimson ? 'text-white/80 hover:text-white' : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
            }`}
          >
            Con imágenes
          </button>
          <button
            onClick={() => setFilterMode('long')}
            className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              filterMode === 'long'
                ? isCrimson
                  ? 'bg-white text-[#FF0033] font-bold shadow-xs'
                  : 'bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-100 shadow-xs font-semibold'
                : isCrimson ? 'text-white/80 hover:text-white' : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
            }`}
          >
            Extensos (+1.000 palabras)
          </button>
        </div>
      </div>

      {/* Results Container matching WWBOOKSCANR template */}
      <div className={`rounded-3xl shadow-xl divide-y transition-all ${
        isCrimson
          ? 'bg-white text-stone-900 border border-white/50 p-6 sm:p-8 divide-stone-200'
          : isDark
          ? 'bg-stone-900 border border-stone-800 text-stone-100 p-6 sm:p-8 divide-stone-800'
          : isSepia
          ? 'bg-[#fcf8ef] border border-[#e8dfcb] text-stone-900 p-6 sm:p-8 divide-[#e8dfcb]'
          : 'bg-white border border-stone-200 text-stone-900 p-6 sm:p-8 divide-stone-100'
      }`}>
        {filteredItems.map((item) => {
          const bookmarked = isBookmarked(item.title);
          const estReadTime = Math.max(1, Math.round((item.wordcount || 200) / 200));

          return (
            <article
              key={item.pageid}
              className="py-5 sm:py-6 first:pt-0 last:pb-0 group"
            >
              <div className="flex flex-col sm:flex-row gap-5">
                <div className="flex-1 min-w-0">
                  {/* URL breadcrumb matching WWBOOKSCANR: https://es.wikipedia.org/wiki/... · wwbookscanr.com */}
                  <div className="text-emerald-700 dark:text-emerald-400 font-mono text-xs tracking-tight mb-1 truncate flex items-center gap-1.5">
                    <span>https://{lang}.wikipedia.org/wiki/{encodeURIComponent(item.title.replace(/ /g, '_'))}</span>
                    <span className="text-stone-400 font-sans">·</span>
                    <span className="text-stone-500 font-sans font-medium">wwbookscanr.com</span>
                  </div>

                  {/* Title styled with #FF0033 */}
                  <h2 className="font-instrument text-2xl sm:text-3xl font-bold tracking-tight text-[#FF0033] hover:text-[#CC0000] dark:text-[#ff4060] transition-colors mb-2">
                    <button
                      onClick={() => onSelectArticle(item.title)}
                      className="text-left hover:underline cursor-pointer focus:outline-none"
                    >
                      {item.title}
                    </button>
                  </h2>

                  {/* Metadata line */}
                  <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400 mb-2">
                    <span className="uppercase font-semibold">Wikipedia {lang.toUpperCase()}</span>
                    {item.wordcount ? (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{item.wordcount.toLocaleString()} palabras</span>
                        <span aria-hidden="true">·</span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>~{estReadTime} min</span>
                        </span>
                      </>
                    ) : null}
                  </div>

                  {/* Snippet / Extract */}
                  {item.extract ? (
                    <p className="text-sm leading-relaxed text-stone-700 dark:text-stone-300 line-clamp-3 mb-4">
                      {item.extract}
                    </p>
                  ) : item.snippet ? (
                    <p
                      className="text-sm leading-relaxed text-stone-700 dark:text-stone-300 line-clamp-3 mb-4"
                      dangerouslySetInnerHTML={{ __html: item.snippet + '...' }}
                    />
                  ) : null}

                  {/* Actions Bar */}
                  <div className="flex flex-wrap items-center gap-2 pt-2 text-xs">
                    <button
                      onClick={() => onSelectArticle(item.title)}
                      className="px-3.5 py-1.5 font-bold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 bg-[#FF0033] hover:bg-[#CC0000] text-white cursor-pointer shadow-xs"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Escanear / Leer</span>
                    </button>

                    <button
                      onClick={() => onPreviewArticle(item)}
                      className="px-3 py-1.5 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 rounded-lg transition-colors flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Vista rápida</span>
                    </button>

                    <button
                      onClick={() => onToggleBookmark(item)}
                      className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                        bookmarked
                          ? 'text-[#FF0033] bg-red-50 dark:bg-red-950/40 font-bold'
                          : 'text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
                      }`}
                      title={bookmarked ? 'Guardado en Mis Libros' : 'Guardar en Mis Libros'}
                    >
                      <BookmarkIcon className={`w-3.5 h-3.5 ${bookmarked ? 'fill-current' : ''}`} />
                      <span>{bookmarked ? 'En mis libros' : 'Guardar'}</span>
                    </button>

                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-auto text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 text-xs"
                      title="Abrir página oficial en Wikipedia"
                    >
                      <span>Wikipedia</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>

                {/* Thumbnail Image */}
                {item.thumbnail ? (
                  <div className="sm:w-36 sm:h-36 w-full h-44 rounded-2xl overflow-hidden shrink-0 border border-stone-200 dark:border-stone-800 bg-stone-100 dark:bg-stone-800">
                    <img
                      src={item.thumbnail.source}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                ) : (
                  <div className="hidden sm:flex w-24 h-24 rounded-2xl shrink-0 items-center justify-center border border-red-100 bg-red-50/50 text-[#FF0033] font-instrument font-bold text-3xl">
                    {item.title.charAt(0)}
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Pagination Load More Button */}
      {hasMore && (
        <div className="mt-8 text-center">
          <button
            onClick={onLoadMore}
            disabled={isLoadingMore}
            className={`px-6 py-3 rounded-full text-sm font-bold transition-all shadow-md inline-flex items-center gap-2 cursor-pointer ${
              isCrimson
                ? 'bg-white text-[#FF0033] hover:bg-white/90'
                : 'bg-stone-900 text-white hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-900'
            }`}
          >
            {isLoadingMore ? (
              <>
                <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                <span>Escaneando más registros...</span>
              </>
            ) : (
              <span>Cargar más resultados del índice</span>
            )}
          </button>
        </div>
      )}
    </div>
  );
};
