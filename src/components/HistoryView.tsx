import React, { useState } from 'react';
import {
  History,
  Trash2,
  Search,
  ArrowRight,
  Clock,
  BookOpen,
  User,
  Calendar,
  PenTool,
  FileText,
} from 'lucide-react';
import { SearchHistoryItem, ReaderTheme, isDarkSurfaceTheme } from '../types/wikipedia';
import { UserBook, BOOK_CATEGORIES } from '../types/books';

interface HistoryViewProps {
  history: SearchHistoryItem[];
  onSelectQuery: (query: string, lang: string) => void;
  onClearHistory: () => void;
  theme: ReaderTheme;
  userBooks: UserBook[];
  isLoadingBooks: boolean;
  onReadBook: (book: UserBook) => void;
  onGoWriteBook: () => void;
}

function formatDateEs(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Fecha registrada';
  return d.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  history,
  onSelectQuery,
  onClearHistory,
  theme,
  userBooks,
  isLoadingBooks,
  onReadBook,
  onGoWriteBook,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'books' | 'searches'>('books');
  const [bookSearch, setBookSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');

  const isCrimson = theme === 'crimson';
  const isDark = isDarkSurfaceTheme(theme);
  const isSepia = theme === 'sepia';

  const filteredBooks = userBooks.filter((book) => {
    if (selectedCategory !== 'Todas' && book.category !== selectedCategory) return false;
    if (!bookSearch.trim()) return true;
    const q = bookSearch.toLowerCase();
    return (
      book.title.toLowerCase().includes(q) ||
      book.author.toLowerCase().includes(q) ||
      book.category.toLowerCase().includes(q)
    );
  });

  const cardSurface = isCrimson
    ? 'bg-white text-stone-900 border-white/60 shadow-lg'
    : isDark
    ? 'bg-stone-900 border-stone-800 text-stone-100 shadow-md'
    : isSepia
    ? 'bg-[#fcf8ef] border-[#e8dfcb] text-stone-900 shadow-md'
    : 'bg-white border-stone-200 text-stone-900 shadow-md';

  return (
    <div className="max-w-5xl mx-auto py-10 px-4 sm:px-6 space-y-8">
      {/* Header */}
      <div
        className={`flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b ${
          isCrimson ? 'border-white/25 text-white' : 'border-stone-200 dark:border-stone-800'
        }`}
      >
        <div>
          <h2
            className={`font-instrument text-4xl sm:text-5xl font-bold tracking-tight flex items-center gap-3 ${
              isCrimson ? 'text-white ww-glow-title' : 'text-stone-900 dark:text-stone-100'
            }`}
          >
            <History className={`w-7 h-7 ${isCrimson ? 'text-white' : 'text-[#FF0033]'}`} />
            <span>Historial y Biblioteca Compartida</span>
          </h2>
          <p className={`text-xs sm:text-sm mt-1.5 max-w-2xl ${isCrimson ? 'text-white/85' : 'text-stone-500'}`}>
            Explora y lee todos los libros publicados por la comunidad — recetas, cuentos, códigos, novelas e historias — o retoma tus búsquedas recientes.
          </p>
        </div>

        {/* Sub-tabs */}
        <div
          className={`flex items-center gap-1.5 p-1 rounded-2xl self-start md:self-auto text-xs font-bold ${
            isCrimson ? 'bg-black/25 text-white' : 'bg-stone-200/70 dark:bg-stone-800'
          }`}
        >
          <button
            type="button"
            onClick={() => setActiveSubTab('books')}
            className={`px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
              activeSubTab === 'books'
                ? isCrimson
                  ? 'bg-white text-[#FF0033] shadow-sm'
                  : 'bg-[#FF0033] text-white shadow-sm'
                : isCrimson
                ? 'text-white/85 hover:text-white'
                : 'text-stone-600 dark:text-stone-300'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Libros Compartidos ({userBooks.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab('searches')}
            className={`px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
              activeSubTab === 'searches'
                ? isCrimson
                  ? 'bg-white text-[#FF0033] shadow-sm'
                  : 'bg-[#FF0033] text-white shadow-sm'
                : isCrimson
                ? 'text-white/85 hover:text-white'
                : 'text-stone-600 dark:text-stone-300'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Escaneos ({history.length})</span>
          </button>
        </div>
      </div>

      {/* TAB 1: SHARED BOOKS HISTORY */}
      {activeSubTab === 'books' && (
        <div className="space-y-6">
          {/* Search & Category Filter Bar */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-stone-400 absolute left-4 top-3" />
              <input
                type="text"
                value={bookSearch}
                onChange={(e) => setBookSearch(e.target.value)}
                placeholder="Buscar libro por nombre, autor o tema..."
                className={`w-full pl-11 pr-4 py-2.5 text-sm rounded-full border focus:outline-none ${
                  isCrimson
                    ? 'bg-white text-stone-900 border-white/60 shadow-md placeholder-stone-400'
                    : isDark
                    ? 'bg-stone-800 border-stone-700 text-stone-100 placeholder-stone-500'
                    : 'bg-white border-stone-300 text-stone-900 placeholder-stone-400'
                }`}
              />
            </div>

            <button
              type="button"
              onClick={onGoWriteBook}
              className={`px-5 py-2.5 rounded-full text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-md ${
                isCrimson
                  ? 'bg-white text-[#FF0033] hover:bg-white/90'
                  : 'bg-[#FF0033] text-white hover:bg-[#CC0000]'
              }`}
            >
              <PenTool className="w-3.5 h-3.5" />
              <span>Escribir mi libro</span>
            </button>
          </div>

          {/* Category Filter Chips */}
          <div className="flex flex-wrap gap-1.5">
            {['Todas', ...BOOK_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer border ${
                  selectedCategory === cat
                    ? isCrimson
                      ? 'bg-white text-[#FF0033] border-white shadow-xs'
                      : 'bg-[#FF0033] text-white border-[#FF0033]'
                    : isCrimson
                    ? 'bg-white/15 border-white/30 text-white hover:bg-white/25'
                    : isDark
                    ? 'bg-stone-800 border-stone-700 text-stone-300 hover:bg-stone-700'
                    : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Books Grid */}
          {isLoadingBooks ? (
            <div className={`p-10 rounded-3xl border text-center text-sm ${cardSurface}`}>
              Cargando historial de libros compartidos...
            </div>
          ) : filteredBooks.length === 0 ? (
            <div
              className={`p-12 rounded-3xl border text-center space-y-3 ${
                isCrimson
                  ? 'bg-white/10 border-white/20 text-white backdrop-blur-xs'
                  : cardSurface
              }`}
            >
              <BookOpen className="w-10 h-10 mx-auto opacity-85" />
              <h3 className="font-instrument text-3xl font-bold">
                {userBooks.length === 0
                  ? 'Aún no hay libros publicados'
                  : 'No hay libros que coincidan con tu filtro'}
              </h3>
              <p className="text-xs max-w-md mx-auto opacity-85">
                {userBooks.length === 0
                  ? 'Sé la primera persona en compartir una receta, cuento, código o historia desde Mis Libros.'
                  : 'Intenta cambiar la categoría o buscar con otro término.'}
              </p>
              {userBooks.length === 0 && (
                <button
                  type="button"
                  onClick={onGoWriteBook}
                  className="mt-2 px-5 py-2.5 rounded-full bg-white text-[#FF0033] text-xs font-extrabold shadow-md hover:bg-white/90 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <PenTool className="w-3.5 h-3.5" />
                  <span>Ir a Mis Libros para escribir</span>
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredBooks.map((book) => (
                <article
                  key={book.id}
                  onClick={() => onReadBook(book)}
                  className={`p-5 rounded-3xl border flex gap-4 cursor-pointer transition-all hover:scale-[1.01] group ${cardSurface}`}
                >
                  {book.coverImage ? (
                    <img
                      src={book.coverImage}
                      alt={`Portada de ${book.title}`}
                      className="w-24 h-36 rounded-2xl object-cover border border-stone-200 shadow-sm shrink-0 group-hover:shadow-md transition-shadow"
                    />
                  ) : (
                    <div className="w-24 h-36 rounded-2xl bg-gradient-to-br from-[#FF1744] to-[#B70025] text-white flex flex-col items-center justify-center p-2 text-center shadow-sm shrink-0">
                      <span className="font-instrument text-3xl font-bold">
                        {book.title.charAt(0).toUpperCase()}
                      </span>
                      <span className="text-[10px] uppercase tracking-wider opacity-85 mt-1">
                        {book.category}
                      </span>
                    </div>
                  )}

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-stone-500 mb-1">
                        <span className="px-2 py-0.5 rounded-full bg-red-50 text-[#FF0033] font-bold">
                          {book.category}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {formatDateEs(book.createdAt)}
                        </span>
                      </div>

                      <h3 className="font-instrument text-2xl sm:text-3xl font-bold text-[#FF0033] group-hover:text-[#CC0000] leading-tight truncate">
                        {book.title}
                      </h3>

                      <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-600 dark:text-stone-300 mt-0.5">
                        <User className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                        <span className="truncate">{book.author}</span>
                      </div>

                      <p className="text-xs text-stone-500 dark:text-stone-400 line-clamp-2 mt-2">
                        {book.pages[0]?.content || 'Haz clic para leer este libro completo.'}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 mt-3 pt-2 border-t border-stone-100 dark:border-stone-800">
                      <span className="text-[11px] text-stone-500 inline-flex items-center gap-1 font-medium">
                        <FileText className="w-3.5 h-3.5" />
                        {book.pages.length} {book.pages.length === 1 ? 'página' : 'páginas'}
                      </span>

                      <span className="px-3.5 py-1.5 rounded-full bg-[#FF0033] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs group-hover:bg-[#CC0000] transition-colors">
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Leer libro</span>
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SEARCH HISTORY */}
      {activeSubTab === 'searches' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className={`text-xs ${isCrimson ? 'text-white/85' : 'text-stone-500'}`}>
              Consultas recientes del buscador registradas en este navegador
            </p>
            {history.length > 0 && (
              <button
                type="button"
                onClick={onClearHistory}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer ${
                  isCrimson
                    ? 'bg-white text-[#FF0033] hover:bg-white/90 shadow-xs'
                    : 'text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/40'
                }`}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Borrar escaneos</span>
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <div
                className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center ${
                  isCrimson ? 'bg-white/20 text-white' : 'bg-stone-100 dark:bg-stone-800 text-stone-400'
                }`}
              >
                <Clock className="w-8 h-8" />
              </div>
              <h3 className={`font-instrument text-2xl font-bold ${isCrimson ? 'text-white' : ''}`}>
                Sin escaneos recientes
              </h3>
              <p className={`text-xs max-w-sm mx-auto ${isCrimson ? 'text-white/80' : 'text-stone-500'}`}>
                Inicia sesión con tu cuenta desde Ajustes → Perfil (fuera del modo incógnito) para guardar y consultar tu historial por fecha y hora.
              </p>
            </div>
          ) : (
            <div
              className={`divide-y rounded-3xl border overflow-hidden shadow-md ${
                isCrimson
                  ? 'bg-white text-stone-900 border-white/60 divide-stone-100'
                  : isDark
                  ? 'bg-stone-900 border-stone-800 divide-stone-800'
                  : 'bg-white border-stone-200 divide-stone-100'
              }`}
            >
              {history.map((item, idx) => (
                <div
                  key={item.id || `${item.query}-${idx}`}
                  onClick={() => onSelectQuery(item.query, item.lang)}
                  className="p-4 flex items-center justify-between gap-4 cursor-pointer transition-colors hover:bg-red-50/50"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Search className="w-4 h-4 text-[#FF0033] shrink-0" />
                    <span className="text-sm font-semibold truncate hover:text-[#FF0033] transition-colors">
                      {item.query}
                    </span>
                    <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-red-50 text-[#FF0033] font-bold shrink-0">
                      {item.kind === 'ai'
                        ? 'Modo IA'
                        : item.kind === 'article'
                        ? 'Artículo'
                        : item.kind === 'book'
                        ? 'Libro'
                        : item.lang}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-stone-400 shrink-0">
                    <span>
                      {new Date(item.timestamp).toLocaleString('es-ES', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#FF0033]" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
