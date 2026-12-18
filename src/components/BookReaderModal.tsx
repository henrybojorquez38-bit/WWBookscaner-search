import React, { useState, useEffect } from 'react';
import {
  X,
  BookOpen,
  User,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Lock,
  Tag,
  FileText,
} from 'lucide-react';
import { UserBook, getFontCssFamily } from '../types/books';

interface BookReaderModalProps {
  book: UserBook;
  onClose: () => void;
  onRequestEdit?: (book: UserBook) => void;
}

function isDarkHexColor(hex: string): boolean {
  const cleaned = hex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) return false;
  const r = parseInt(cleaned.slice(0, 2), 16);
  const g = parseInt(cleaned.slice(2, 4), 16);
  const b = parseInt(cleaned.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.45;
}

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Fecha registrada';
  return d.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

export const BookReaderModal: React.FC<BookReaderModalProps> = ({
  book,
  onClose,
  onRequestEdit,
}) => {
  const [pageIdx, setPageIdx] = useState(0);

  useEffect(() => {
    setPageIdx(0);
  }, [book.id]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') {
        setPageIdx((prev) => Math.min(prev + 1, Math.max(0, book.pages.length - 1)));
      }
      if (e.key === 'ArrowLeft') {
        setPageIdx((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [book.pages.length, onClose]);

  const safeIdx = Math.min(pageIdx, Math.max(0, book.pages.length - 1));
  const currentPage = book.pages[safeIdx];
  const isDarkPaper = isDarkHexColor(book.backgroundColor);
  const lineHeightPx = Math.round(book.fontSize * 1.7);
  const paperClass =
    book.paperStyle === 'lineas'
      ? 'paper-lineas'
      : book.paperStyle === 'cuadricula'
      ? 'paper-cuadricula'
      : 'paper-blanco';

  const paperStyleVars = {
    backgroundColor: book.backgroundColor,
    color: book.textColor,
    fontFamily: getFontCssFamily(book.fontFamily),
    fontSize: `${book.fontSize}px`,
    lineHeight: `${lineHeightPx}px`,
    '--paper-line-height': `${lineHeightPx}px`,
    '--paper-line-color': isDarkPaper
      ? 'rgba(255, 255, 255, 0.16)'
      : 'rgba(120, 113, 108, 0.24)',
  } as React.CSSProperties;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={`Leyendo ${book.title}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-4xl bg-white text-stone-900 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] border border-white/30">
        {/* Top Book Header */}
        <div className="bg-gradient-to-r from-[#CC0000] via-[#FF0033] to-[#FF1744] text-white px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            {book.coverImage ? (
              <img
                src={book.coverImage}
                alt={`Portada de ${book.title}`}
                className="w-14 h-20 rounded-xl object-cover border-2 border-white/80 shadow-md shrink-0"
              />
            ) : (
              <div className="w-14 h-20 rounded-xl bg-white/15 border border-white/40 flex items-center justify-center font-instrument text-3xl font-bold shrink-0">
                {book.title.charAt(0).toUpperCase()}
              </div>
            )}

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-white/90 mb-0.5">
                <span className="inline-flex items-center gap-1 bg-white/20 px-2 py-0.5 rounded-md">
                  <Tag className="w-3 h-3" />
                  {book.category}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  Creado el {formatDateTime(book.createdAt)}
                </span>
              </div>

              <h2 className="font-instrument text-2xl sm:text-3xl font-bold leading-tight truncate">
                {book.title}
              </h2>

              <div className="flex flex-wrap items-center gap-3 text-xs text-white/90 mt-1">
                <span className="inline-flex items-center gap-1 font-medium">
                  <User className="w-3.5 h-3.5" />
                  <span>Autor: {book.author}</span>
                </span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5" />
                  <span>
                    {book.pages.length} {book.pages.length === 1 ? 'página' : 'páginas'}
                  </span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
            {onRequestEdit && (
              <button
                type="button"
                onClick={() => onRequestEdit(book)}
                className="px-3.5 py-2 rounded-full bg-white text-[#FF0033] hover:bg-white/90 text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                title="Retomar y editar este libro con tu contraseña de 5 dígitos"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Editar (PIN)</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
              aria-label="Cerrar lector"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Page Metadata & Navigation Bar */}
        <div className="px-5 py-3 bg-stone-100 border-b border-stone-200 flex flex-wrap items-center justify-between gap-3 text-xs text-stone-600">
          <div className="flex items-center gap-2 font-medium">
            <BookOpen className="w-4 h-4 text-[#FF0033]" />
            <span>
              Página <strong className="text-stone-900">{safeIdx + 1}</strong> de{' '}
              <strong className="text-stone-900">{book.pages.length}</strong>
            </span>
            {currentPage && (
              <>
                <span className="text-stone-400">·</span>
                <span className="text-stone-500">
                  Fecha de página: {formatDateTime(currentPage.createdAt)}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-stone-500">
            <span>Letra: {book.fontFamily}</span>
            <span>·</span>
            <span>{book.fontSize}px</span>
            <span>·</span>
            <span className="capitalize">Hoja: {book.paperStyle}</span>
          </div>
        </div>

        {/* Sheet Body (Safe React text rendering only) */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-stone-200/70">
          <div
            className={`min-h-[380px] sm:min-h-[460px] rounded-2xl border border-stone-300/80 shadow-inner px-6 sm:px-10 py-6 sm:py-8 ${paperClass}`}
            style={paperStyleVars}
          >
            {currentPage && currentPage.content.trim().length > 0 ? (
              <div className="whitespace-pre-wrap break-words">
                {currentPage.content}
              </div>
            ) : (
              <div className="italic opacity-60">
                Esta página aún no tiene contenido escrito.
              </div>
            )}
          </div>
        </div>

        {/* Footer Page Controls */}
        <div className="px-5 py-3.5 bg-white border-t border-stone-200 flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={safeIdx === 0}
            onClick={() => setPageIdx((prev) => Math.max(0, prev - 1))}
            className="px-4 py-2 rounded-full text-xs font-bold border border-stone-300 text-stone-700 hover:bg-stone-100 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Página anterior</span>
          </button>

          <div className="flex items-center gap-1.5 overflow-x-auto max-w-[45%] py-0.5">
            {book.pages.map((p, idx) => (
              <button
                key={p.id || idx}
                type="button"
                onClick={() => setPageIdx(idx)}
                className={`w-7 h-7 rounded-full text-xs font-bold shrink-0 transition-colors cursor-pointer ${
                  idx === safeIdx
                    ? 'bg-[#FF0033] text-white shadow-xs'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {idx + 1}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={safeIdx >= book.pages.length - 1}
            onClick={() => setPageIdx((prev) => Math.min(book.pages.length - 1, prev + 1))}
            className="px-4 py-2 rounded-full text-xs font-bold bg-[#FF0033] text-white hover:bg-[#CC0000] disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
          >
            <span>Página siguiente</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
