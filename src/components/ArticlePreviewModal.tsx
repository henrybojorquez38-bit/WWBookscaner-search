import React from 'react';
import { X, BookOpen, ExternalLink, Bookmark as BookmarkIcon, Clock } from 'lucide-react';
import { SearchResultItem } from '../types/wikipedia';

interface ArticlePreviewModalProps {
  item: SearchResultItem | null;
  onClose: () => void;
  onReadFull: (title: string) => void;
  onToggleBookmark: (item: SearchResultItem) => void;
  isBookmarked: boolean;
  lang: string;
}

export const ArticlePreviewModal: React.FC<ArticlePreviewModalProps> = ({
  item,
  onClose,
  onReadFull,
  onToggleBookmark,
  isBookmarked,
  lang,
}) => {
  if (!item) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="relative w-full max-w-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl overflow-hidden shadow-2xl transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="p-4 sm:p-6 pb-0 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-stone-500">
            <span className="font-semibold text-amber-700 dark:text-amber-400 uppercase tracking-wider">
              Wikipedia {lang.toUpperCase()}
            </span>
            <span aria-hidden="true">·</span>
            <span>Vista preliminar</span>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal body */}
        <div className="p-4 sm:p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          {item.thumbnail && (
            <div className="w-full h-56 rounded-2xl overflow-hidden border border-stone-100 dark:border-stone-800 bg-stone-100 dark:bg-stone-800">
              <img
                src={item.thumbnail.source}
                alt={item.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <h2 className="font-instrument text-3xl font-bold tracking-tight text-[#FF0033]">
            {item.title}
          </h2>

          {item.extract ? (
            <p className="text-base text-stone-600 dark:text-stone-300 leading-relaxed">
              {item.extract}
            </p>
          ) : item.snippet ? (
            <p
              className="text-base text-stone-600 dark:text-stone-300 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: item.snippet + '...' }}
            />
          ) : (
            <p className="text-sm text-stone-500 italic">
              Sin extracto disponible para previsualizar. Puedes consultar el artículo completo.
            </p>
          )}

          {item.wordcount && (
            <div className="flex items-center gap-2 text-xs text-stone-500 pt-2 border-t border-stone-100 dark:border-stone-800">
              <Clock className="w-3.5 h-3.5" />
              <span>Aproximadamente {item.wordcount.toLocaleString()} palabras en el artículo completo</span>
            </div>
          )}
        </div>

        {/* Modal footer */}
        <div className="p-4 sm:p-6 bg-stone-50 dark:bg-stone-850 border-t border-stone-200 dark:border-stone-800 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => onToggleBookmark(item)}
            className={`px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-colors ${
              isBookmarked
                ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                : 'text-stone-600 dark:text-stone-300 hover:bg-stone-200/60 dark:hover:bg-stone-800'
            }`}
          >
            <BookmarkIcon className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
            <span>{isBookmarked ? 'Guardado en marcadores' : 'Guardar marcador'}</span>
          </button>

          <div className="flex items-center gap-2 ml-auto">
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-2 text-xs text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 flex items-center gap-1 transition-colors"
            >
              <span>Wikipedia</span>
              <ExternalLink className="w-3 h-3" />
            </a>

            <button
              onClick={() => {
                onClose();
                onReadFull(item.title);
              }}
              className="px-5 py-2.5 bg-[#FF0033] hover:bg-[#CC0000] text-white text-xs font-bold rounded-full flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>Escanear artículo completo</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
