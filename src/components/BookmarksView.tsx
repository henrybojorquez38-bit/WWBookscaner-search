import React, { useState, useEffect, useRef } from 'react';
import {
  Bookmark as BookmarkIcon,
  Trash2,
  BookOpen,
  Download,
  Search,
  PenTool,
  Plus,
  ImagePlus,
  Lock,
  Unlock,
  Save,
  CheckCircle2,
  AlertCircle,
  Calendar,
  User,
  Type,
  Palette,
  Grid3X3,
  AlignJustify,
  FileText,
  X,
  RotateCcw,
  Eye,
  ShieldCheck,
} from 'lucide-react';
import { Bookmark, ReaderTheme, isDarkSurfaceTheme } from '../types/wikipedia';
import {
  UserBook,
  BookPage,
  PaperStyle,
  BOOK_FONT_OPTIONS,
  BOOK_CATEGORIES,
  PAPER_COLOR_PRESETS,
  getFontCssFamily,
} from '../types/books';
import {
  createBook,
  updateBook,
  verifyBookPin,
  deleteBook,
  compressCoverImage,
} from '../services/booksApi';

interface BookmarksViewProps {
  bookmarks: Bookmark[];
  onSelectArticle: (title: string) => void;
  onRemoveBookmark: (id: string) => void;
  theme: ReaderTheme;
  userBooks: UserBook[];
  isLoadingBooks: boolean;
  onBooksChanged: () => Promise<void> | void;
  onReadBook: (book: UserBook) => void;
  pendingEditBook?: UserBook | null;
  onClearPendingEditBook?: () => void;
  defaultAuthor?: string;
}

function createEmptyPage(pageNumber: number): BookPage {
  const now = new Date().toISOString();
  return {
    id: `page-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    pageNumber,
    content: '',
    createdAt: now,
    updatedAt: now,
  };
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

function formatDateEs(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Hoy';
  return d.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export const BookmarksView: React.FC<BookmarksViewProps> = ({
  bookmarks,
  onSelectArticle,
  onRemoveBookmark,
  theme,
  userBooks,
  isLoadingBooks,
  onBooksChanged,
  onReadBook,
  pendingEditBook,
  onClearPendingEditBook,
  defaultAuthor = '',
}) => {
  const [sectionTab, setSectionTab] = useState<'studio' | 'wikipedia'>('studio');
  const [filterQuery, setFilterQuery] = useState('');
  const [booksFilter, setBooksFilter] = useState('');

  // Book editor state
  const [editingBookId, setEditingBookId] = useState<string | null>(null);
  const [activePin, setActivePin] = useState<string | null>(null);
  const [bookCreatedAt, setBookCreatedAt] = useState<string>(() => new Date().toISOString());

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState(defaultAuthor);
  const [category, setCategory] = useState<string>('Cuento');
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [fontFamily, setFontFamily] = useState<string>('Lora');
  const [fontSize, setFontSize] = useState<number>(18);
  const [backgroundColor, setBackgroundColor] = useState<string>('#ffffff');
  const [textColor, setTextColor] = useState<string>('#1c1917');
  const [paperStyle, setPaperStyle] = useState<PaperStyle>('lineas');
  const [pages, setPages] = useState<BookPage[]>(() => [createEmptyPage(1)]);
  const [activePageIndex, setActivePageIndex] = useState<number>(0);

  // UI feedback & modals
  const [isSaving, setIsSaving] = useState(false);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [statusBanner, setStatusBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Create-PIN modal (for first-time save of a new book)
  const [showCreatePinModal, setShowCreatePinModal] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [confirmNewPin, setConfirmNewPin] = useState('');
  const [createPinError, setCreatePinError] = useState('');

  // Unlock-PIN modal (to edit an existing saved book)
  const [unlockTargetBook, setUnlockTargetBook] = useState<UserBook | null>(null);
  const [unlockPinInput, setUnlockPinInput] = useState('');
  const [unlockError, setUnlockError] = useState('');
  const [isVerifyingPin, setIsVerifyingPin] = useState(false);

  // Delete confirmation inline state
  const [confirmDeleteBook, setConfirmDeleteBook] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const editorTopRef = useRef<HTMLDivElement>(null);

  // If user requested editing a book from BookReaderModal
  useEffect(() => {
    if (pendingEditBook) {
      setSectionTab('studio');
      setUnlockTargetBook(pendingEditBook);
      setUnlockPinInput('');
      setUnlockError('');
      onClearPendingEditBook?.();
    }
  }, [pendingEditBook, onClearPendingEditBook]);

  const resetEditorToNewBook = () => {
    setEditingBookId(null);
    setActivePin(null);
    setBookCreatedAt(new Date().toISOString());
    setTitle('');
    setAuthor(defaultAuthor);
    setCategory('Cuento');
    setCoverImage(null);
    setFontFamily('Lora');
    setFontSize(18);
    setBackgroundColor('#ffffff');
    setTextColor('#1c1917');
    setPaperStyle('lineas');
    setPages([createEmptyPage(1)]);
    setActivePageIndex(0);
    setConfirmDeleteBook(false);
    setStatusBanner(null);
  };

  const loadBookIntoEditor = (book: UserBook, verifiedPin: string) => {
    setEditingBookId(book.id);
    setActivePin(verifiedPin);
    setBookCreatedAt(book.createdAt);
    setTitle(book.title);
    setAuthor(book.author);
    setCategory(book.category || 'Cuento');
    setCoverImage(book.coverImage || null);
    setFontFamily(book.fontFamily || 'Lora');
    setFontSize(book.fontSize || 18);
    setBackgroundColor(book.backgroundColor || '#ffffff');
    setTextColor(book.textColor || '#1c1917');
    setPaperStyle(book.paperStyle || 'blanco');
    setPages(book.pages.length > 0 ? book.pages : [createEmptyPage(1)]);
    setActivePageIndex(0);
    setConfirmDeleteBook(false);
    setStatusBanner({
      type: 'success',
      text: `Libro "${book.title}" desbloqueado. Ya puedes agregar páginas o editar cualquier detalle.`,
    });
    editorTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsProcessingImage(true);
    setStatusBanner(null);
    try {
      const compressed = await compressCoverImage(file);
      setCoverImage(compressed);
    } catch (err) {
      setStatusBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'No se pudo cargar la imagen de portada.',
      });
    } finally {
      setIsProcessingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handlePageContentChange = (value: string) => {
    const now = new Date().toISOString();
    setPages((prev) =>
      prev.map((p, idx) => (idx === activePageIndex ? { ...p, content: value, updatedAt: now } : p))
    );
  };

  const handleAddPage = () => {
    if (pages.length >= 100) {
      setStatusBanner({ type: 'error', text: 'Se alcanzó el límite máximo de 100 páginas por libro.' });
      return;
    }
    const nextPage = createEmptyPage(pages.length + 1);
    setPages((prev) => [...prev, nextPage]);
    setActivePageIndex(pages.length);
  };

  const handleDeleteCurrentPage = () => {
    if (pages.length <= 1) return;
    setPages((prev) => {
      const updated = prev
        .filter((_, idx) => idx !== activePageIndex)
        .map((p, idx) => ({ ...p, pageNumber: idx + 1 }));
      return updated;
    });
    setActivePageIndex((prev) => Math.max(0, prev - 1));
  };

  const validateBookBeforeSave = (): string | null => {
    if (!title.trim()) return 'Escribe el título del libro antes de guardar.';
    if (!author.trim()) return 'Escribe el nombre del autor del libro.';
    const hasSomeText = pages.some((p) => p.content.trim().length > 0);
    if (!hasSomeText) return 'Escribe contenido en al menos una página antes de guardar.';
    return null;
  };

  const handleClickSaveBook = async () => {
    setStatusBanner(null);
    const validationErr = validateBookBeforeSave();
    if (validationErr) {
      setStatusBanner({ type: 'error', text: validationErr });
      return;
    }

    // If editing an already unlocked book, update immediately using verified PIN
    if (editingBookId && activePin) {
      setIsSaving(true);
      try {
        const updated = await updateBook(editingBookId, {
          title: title.trim(),
          author: author.trim(),
          category,
          coverImage,
          fontFamily,
          fontSize,
          backgroundColor,
          textColor,
          paperStyle,
          pages: pages.map((p, i) => ({ ...p, pageNumber: i + 1 })),
          pin: activePin,
        });
        setPages(updated.pages);
        setBookCreatedAt(updated.createdAt);
        await onBooksChanged();
        setStatusBanner({
          type: 'success',
          text: `Cambios guardados en "${updated.title}". Se mantiene aquí para seguir editando y actualizado en el Historial.`,
        });
      } catch (err) {
        setStatusBanner({
          type: 'error',
          text: err instanceof Error ? err.message : 'No se pudieron guardar los cambios.',
        });
      } finally {
        setIsSaving(false);
      }
      return;
    }

    // First-time save -> ask for a 5-digit PIN
    setNewPin('');
    setConfirmNewPin('');
    setCreatePinError('');
    setShowCreatePinModal(true);
  };

  const handleConfirmCreateBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatePinError('');

    if (!/^\d{5}$/.test(newPin)) {
      setCreatePinError('La contraseña debe tener exactamente 5 dígitos numéricos (0-9).');
      return;
    }
    if (newPin !== confirmNewPin) {
      setCreatePinError('Los 5 dígitos no coinciden. Verifica ambos campos.');
      return;
    }

    setIsSaving(true);
    try {
      const created = await createBook({
        title: title.trim(),
        author: author.trim(),
        category,
        coverImage,
        fontFamily,
        fontSize,
        backgroundColor,
        textColor,
        paperStyle,
        pages: pages.map((p, i) => ({ ...p, pageNumber: i + 1 })),
        pin: newPin,
      });

      setShowCreatePinModal(false);
      setEditingBookId(created.id);
      setActivePin(newPin);
      setBookCreatedAt(created.createdAt);
      setPages(created.pages);
      setNewPin('');
      setConfirmNewPin('');
      await onBooksChanged();

      setStatusBanner({
        type: 'success',
        text: `¡Libro "${created.title}" guardado y compartido! Ya aparece en Historial y en el Buscador, y permanece abierto aquí protegido con tu contraseña de 5 dígitos.`,
      });
    } catch (err) {
      setCreatePinError(
        err instanceof Error ? err.message : 'Ocurrió un error al guardar el libro.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleVerifyUnlockPin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!unlockTargetBook) return;
    setUnlockError('');

    if (!/^\d{5}$/.test(unlockPinInput)) {
      setUnlockError('Ingresa los 5 dígitos numéricos con los que guardaste este libro.');
      return;
    }

    setIsVerifyingPin(true);
    try {
      const verifiedBook = await verifyBookPin(unlockTargetBook.id, unlockPinInput);
      const pinToKeep = unlockPinInput;
      setUnlockTargetBook(null);
      setUnlockPinInput('');
      loadBookIntoEditor(verifiedBook, pinToKeep);
    } catch (err) {
      setUnlockError(
        err instanceof Error ? err.message : 'Contraseña de 5 dígitos incorrecta.'
      );
    } finally {
      setIsVerifyingPin(false);
    }
  };

  const handleDeleteEditingBook = async () => {
    if (!editingBookId || !activePin) return;
    setIsDeleting(true);
    try {
      await deleteBook(editingBookId, activePin);
      resetEditorToNewBook();
      await onBooksChanged();
      setStatusBanner({
        type: 'success',
        text: 'El libro fue eliminado correctamente.',
      });
    } catch (err) {
      setStatusBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'No se pudo eliminar el libro.',
      });
    } finally {
      setIsDeleting(false);
      setConfirmDeleteBook(false);
    }
  };

  const filteredBookmarks = bookmarks.filter(
    (b) =>
      b.title.toLowerCase().includes(filterQuery.toLowerCase()) ||
      (b.extract && b.extract.toLowerCase().includes(filterQuery.toLowerCase()))
  );

  const filteredUserBooks = userBooks.filter((b) => {
    if (!booksFilter.trim()) return true;
    const q = booksFilter.toLowerCase();
    return (
      b.title.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      b.category.toLowerCase().includes(q)
    );
  });

  const exportAsMarkdown = () => {
    const md = [
      '# Mi Colección de Lecturas - Wikipedia',
      `*Exportado el ${new Date().toLocaleDateString('es-ES')}*`,
      '',
      ...bookmarks.map(
        (b) =>
          `- [${b.title}](https://${b.lang}.wikipedia.org/wiki/${encodeURIComponent(
            b.title.replace(/ /g, '_')
          )}) (${b.lang.toUpperCase()})`
      ),
    ].join('\n');

    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wwbookscanr-libros-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const isCrimson = theme === 'crimson';
  const isDark = isDarkSurfaceTheme(theme);
  const isSepia = theme === 'sepia';

  const currentPage = pages[Math.min(activePageIndex, pages.length - 1)];
  const isDarkPaper = isDarkHexColor(backgroundColor);
  const lineHeightPx = Math.round(fontSize * 1.7);
  const paperClass =
    paperStyle === 'lineas'
      ? 'paper-lineas'
      : paperStyle === 'cuadricula'
      ? 'paper-cuadricula'
      : 'paper-blanco';

  const textareaStyle = {
    backgroundColor,
    color: textColor,
    fontFamily: getFontCssFamily(fontFamily),
    fontSize: `${fontSize}px`,
    lineHeight: `${lineHeightPx}px`,
    '--paper-line-height': `${lineHeightPx}px`,
    '--paper-line-color': isDarkPaper
      ? 'rgba(255, 255, 255, 0.16)'
      : 'rgba(120, 113, 108, 0.24)',
  } as React.CSSProperties;

  const cardSurface = isCrimson
    ? 'bg-white text-stone-900 border-white/60 shadow-xl'
    : isDark
    ? 'bg-stone-900 border-stone-800 text-stone-100 shadow-lg'
    : isSepia
    ? 'bg-[#fcf8ef] border-[#e8dfcb] text-stone-900 shadow-md'
    : 'bg-white border-stone-200 text-stone-900 shadow-md';

  const inputSurface = isDark
    ? 'bg-stone-800 border-stone-700 text-stone-100 placeholder-stone-500'
    : 'bg-stone-50 border-stone-300 text-stone-900 placeholder-stone-400';

  return (
    <div ref={editorTopRef} className="max-w-5xl mx-auto py-8 sm:py-10 px-4 sm:px-6 space-y-8">
      {/* Section Header & Switcher */}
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
            <PenTool className={`w-7 h-7 ${isCrimson ? 'text-white' : 'text-[#FF0033]'}`} />
            <span>Mis Libros · Estudio de Escritura</span>
          </h2>
          <p className={`text-xs sm:text-sm mt-1.5 max-w-2xl ${isCrimson ? 'text-white/85' : 'text-stone-500'}`}>
            Escribe recetas, cuentos, códigos, novelas o diarios con tu portada y estilo propio. Se guardan con fecha automática, protegidos con contraseña de 5 dígitos para editar, y se comparten en el Historial y el Buscador.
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
            onClick={() => setSectionTab('studio')}
            className={`px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
              sectionTab === 'studio'
                ? isCrimson
                  ? 'bg-white text-[#FF0033] shadow-sm'
                  : 'bg-[#FF0033] text-white shadow-sm'
                : isCrimson
                ? 'text-white/85 hover:text-white'
                : 'text-stone-600 dark:text-stone-300'
            }`}
          >
            <PenTool className="w-3.5 h-3.5" />
            <span>Escribir y Mis Libros ({userBooks.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setSectionTab('wikipedia')}
            className={`px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
              sectionTab === 'wikipedia'
                ? isCrimson
                  ? 'bg-white text-[#FF0033] shadow-sm'
                  : 'bg-[#FF0033] text-white shadow-sm'
                : isCrimson
                ? 'text-white/85 hover:text-white'
                : 'text-stone-600 dark:text-stone-300'
            }`}
          >
            <BookmarkIcon className="w-3.5 h-3.5" />
            <span>Wikipedia ({bookmarks.length})</span>
          </button>
        </div>
      </div>

      {/* STUDIO TAB */}
      {sectionTab === 'studio' && (
        <div className="space-y-10">
          {/* Status Banner */}
          {statusBanner && (
            <div
              className={`p-4 rounded-2xl border flex items-start justify-between gap-3 text-sm font-medium shadow-md ${
                statusBanner.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-red-50 border-red-200 text-red-900'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {statusBanner.type === 'success' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                )}
                <span>{statusBanner.text}</span>
              </div>
              <button
                type="button"
                onClick={() => setStatusBanner(null)}
                className="p-1 rounded-lg hover:bg-black/5 shrink-0 cursor-pointer"
                aria-label="Cerrar aviso"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* BOOK WRITER CARD */}
          <section className={`rounded-3xl border overflow-hidden ${cardSurface}`}>
            {/* Studio Top Bar */}
            <div className="px-5 sm:px-7 py-4 bg-gradient-to-r from-[#CC0000] via-[#FF0033] to-[#FF1744] text-white flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                {editingBookId ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#FF0033] text-xs font-extrabold shadow-xs">
                    <Unlock className="w-3.5 h-3.5" />
                    <span>Editando libro desbloqueado</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-bold">
                    <Plus className="w-3.5 h-3.5" />
                    <span>Nuevo Libro</span>
                  </span>
                )}
                <span className="text-xs text-white/90 inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Fecha del libro: {formatDateEs(bookCreatedAt)}</span>
                </span>
              </div>

              <div className="flex items-center gap-2">
                {editingBookId && (
                  <button
                    type="button"
                    onClick={resetEditorToNewBook}
                    className="px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Escribir otro libro</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleClickSaveBook}
                  disabled={isSaving}
                  className="px-5 py-2 rounded-full bg-white text-[#FF0033] hover:bg-white/90 disabled:opacity-60 text-xs sm:text-sm font-extrabold flex items-center gap-1.5 shadow-md transition-all cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>
                    {isSaving
                      ? 'Guardando...'
                      : editingBookId
                      ? 'Guardar cambios'
                      : 'Guardar libro (PIN 5 dígitos)'}
                  </span>
                </button>
              </div>
            </div>

            <div className="p-5 sm:p-7 space-y-6">
              {/* Row 1: Cover Upload + Title / Author / Category */}
              <div className="grid grid-cols-1 md:grid-cols-[170px_1fr] gap-6 items-start">
                {/* Gallery Cover Picker */}
                <div className="flex flex-col items-center gap-2.5">
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className={`relative w-40 h-52 rounded-2xl border-2 border-dashed overflow-hidden flex flex-col items-center justify-center text-center cursor-pointer transition-all group ${
                      coverImage
                        ? 'border-[#FF0033]/50 shadow-md'
                        : isDark
                        ? 'border-stone-700 bg-stone-800/60 hover:border-[#FF0033]'
                        : 'border-stone-300 bg-stone-50 hover:border-[#FF0033] hover:bg-red-50/30'
                    }`}
                  >
                    {coverImage ? (
                      <>
                        <img
                          src={coverImage}
                          alt="Vista previa de portada"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white text-xs font-bold p-2">
                          <ImagePlus className="w-5 h-5 mb-1" />
                          <span>Cambiar portada</span>
                        </div>
                      </>
                    ) : (
                      <div className="p-4 flex flex-col items-center gap-2">
                        <div className="w-11 h-11 rounded-2xl bg-red-50 text-[#FF0033] flex items-center justify-center">
                          <ImagePlus className="w-5 h-5" />
                        </div>
                        <span className="text-xs font-bold leading-snug">
                          {isProcessingImage ? 'Cargando...' : 'Subir portada desde galería'}
                        </span>
                        <span className="text-[10px] text-stone-400">JPG, PNG o WebP</span>
                      </div>
                    )}
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleCoverUpload}
                    className="hidden"
                    aria-label="Seleccionar imagen de portada desde tu galería"
                  />

                  {coverImage && (
                    <button
                      type="button"
                      onClick={() => setCoverImage(null)}
                      className="text-[11px] font-semibold text-red-600 hover:underline cursor-pointer"
                    >
                      Quitar portada
                    </button>
                  )}
                </div>

                {/* Metadata Inputs */}
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-1.5">
                        Título del libro *
                      </label>
                      <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        maxLength={140}
                        placeholder="Ej. Recetas de la Abuela, Cuentos de Orión..."
                        className={`w-full px-4 py-3 rounded-xl border text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#FF0033]/40 ${inputSurface}`}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-1.5">
                        Autor del libro *
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
                        <input
                          type="text"
                          value={author}
                          onChange={(e) => setAuthor(e.target.value)}
                          maxLength={80}
                          placeholder="Tu nombre o seudónimo"
                          className={`w-full pl-10 pr-4 py-3 rounded-xl border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#FF0033]/40 ${inputSurface}`}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Category Chips */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">
                      Tema / Categoría
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {BOOK_CATEGORIES.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setCategory(cat)}
                          className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer border ${
                            category === cat
                              ? 'bg-[#FF0033] text-white border-[#FF0033] shadow-xs'
                              : isDark
                              ? 'bg-stone-800 border-stone-700 text-stone-300 hover:bg-stone-700'
                              : 'bg-stone-100 border-stone-200 text-stone-700 hover:bg-stone-200'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Row 2: Formatting Toolbar (20 Fonts, Font Size, Background Color, Sheet Style) */}
              <div
                className={`p-4 sm:p-5 rounded-2xl border space-y-4 ${
                  isDark ? 'bg-stone-800/60 border-stone-700' : 'bg-stone-50 border-stone-200'
                }`}
              >
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  {/* 20 Font Styles Selector */}
                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-stone-500 mb-1.5">
                      <Type className="w-3.5 h-3.5 text-[#FF0033]" />
                      <span>Estilo de letra (20 fuentes)</span>
                    </label>
                    <select
                      value={fontFamily}
                      onChange={(e) => setFontFamily(e.target.value)}
                      style={{ fontFamily: getFontCssFamily(fontFamily) }}
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#FF0033]/40 cursor-pointer ${
                        isDark
                          ? 'bg-stone-900 border-stone-700 text-stone-100'
                          : 'bg-white border-stone-300 text-stone-900'
                      }`}
                    >
                      {BOOK_FONT_OPTIONS.map((f, index) => (
                        <option
                          key={f.name}
                          value={f.name}
                          style={{ fontFamily: f.cssFamily }}
                        >
                          {index + 1}. {f.label} ({f.category})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Font Size Slider + Buttons */}
                  <div>
                    <label className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-stone-500 mb-1.5">
                      <span>Tamaño de letra</span>
                      <span className="font-mono text-[#FF0033] font-extrabold">{fontSize} px</span>
                    </label>
                    <div className="flex items-center gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={() => setFontSize((s) => Math.max(12, s - 1))}
                        className={`w-8 h-8 rounded-lg border font-bold text-sm flex items-center justify-center cursor-pointer ${
                          isDark
                            ? 'bg-stone-900 border-stone-700 hover:bg-stone-700'
                            : 'bg-white border-stone-300 hover:bg-stone-100'
                        }`}
                        aria-label="Reducir tamaño de letra"
                      >
                        -
                      </button>
                      <input
                        type="range"
                        min={12}
                        max={32}
                        value={fontSize}
                        onChange={(e) => setFontSize(Number(e.target.value))}
                        className="flex-1 accent-[#FF0033] cursor-pointer"
                        aria-label="Tamaño de letra"
                      />
                      <button
                        type="button"
                        onClick={() => setFontSize((s) => Math.min(32, s + 1))}
                        className={`w-8 h-8 rounded-lg border font-bold text-sm flex items-center justify-center cursor-pointer ${
                          isDark
                            ? 'bg-stone-900 border-stone-700 hover:bg-stone-700'
                            : 'bg-white border-stone-300 hover:bg-stone-100'
                        }`}
                        aria-label="Aumentar tamaño de letra"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Sheet Style (Blanco / Líneas / Cuadrícula) */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-1.5">
                      Estilo de hoja
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { id: 'blanco', label: 'Blanco', icon: FileText },
                          { id: 'lineas', label: 'Líneas', icon: AlignJustify },
                          { id: 'cuadricula', label: 'Cuadrícula', icon: Grid3X3 },
                        ] as const
                      ).map(({ id, label, icon: Icon }) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setPaperStyle(id)}
                          className={`py-2 px-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                            paperStyle === id
                              ? 'bg-[#FF0033] text-white border-[#FF0033] shadow-xs'
                              : isDark
                              ? 'bg-stone-900 border-stone-700 text-stone-300 hover:bg-stone-700'
                              : 'bg-white border-stone-300 text-stone-700 hover:bg-stone-100'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Color de fondo & tinta */}
                <div className="pt-2 border-t border-stone-200/80 dark:border-stone-700 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-stone-500 mr-1">
                      <Palette className="w-3.5 h-3.5 text-[#FF0033]" />
                      <span>Color de fondo:</span>
                    </span>
                    {PAPER_COLOR_PRESETS.map((preset) => {
                      const active = backgroundColor.toLowerCase() === preset.bg.toLowerCase();
                      return (
                        <button
                          key={preset.name}
                          type="button"
                          onClick={() => {
                            setBackgroundColor(preset.bg);
                            setTextColor(preset.text);
                          }}
                          title={preset.name}
                          style={{ backgroundColor: preset.bg }}
                          className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer ${
                            active
                              ? 'border-[#FF0033] scale-110 ring-2 ring-[#FF0033]/30'
                              : 'border-stone-300 hover:scale-105'
                          }`}
                        />
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-3 text-xs font-semibold">
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <span className="text-stone-500">Fondo libre:</span>
                      <input
                        type="color"
                        value={backgroundColor}
                        onChange={(e) => {
                          const nextBg = e.target.value;
                          setBackgroundColor(nextBg);
                          setTextColor(isDarkHexColor(nextBg) ? '#f8fafc' : '#1c1917');
                        }}
                        className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent"
                      />
                    </label>

                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <span className="text-stone-500">Tinta:</span>
                      <input
                        type="color"
                        value={textColor}
                        onChange={(e) => setTextColor(e.target.value)}
                        className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent"
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Row 3: Multi-Page Bar & Writing Sheet */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {pages.map((p, idx) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setActivePageIndex(idx)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                          idx === activePageIndex
                            ? 'bg-[#FF0033] text-white border-[#FF0033] shadow-xs'
                            : isDark
                            ? 'bg-stone-800 border-stone-700 text-stone-300 hover:bg-stone-700'
                            : 'bg-stone-100 border-stone-200 text-stone-700 hover:bg-stone-200'
                        }`}
                      >
                        Página {idx + 1}
                      </button>
                    ))}

                    <button
                      type="button"
                      onClick={handleAddPage}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 border border-dashed transition-colors cursor-pointer ${
                        isDark
                          ? 'border-stone-600 text-stone-200 hover:border-[#FF0033] hover:text-[#FF0033]'
                          : 'border-stone-300 text-stone-700 hover:border-[#FF0033] hover:text-[#FF0033]'
                      }`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Nueva página</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-stone-500">
                    {currentPage && (
                      <span className="inline-flex items-center gap-1 font-medium">
                        <Calendar className="w-3.5 h-3.5 text-[#FF0033]" />
                        <span>Página {activePageIndex + 1} · {formatDateEs(currentPage.createdAt)}</span>
                      </span>
                    )}

                    {pages.length > 1 && (
                      <button
                        type="button"
                        onClick={handleDeleteCurrentPage}
                        className="text-red-600 hover:underline font-semibold cursor-pointer"
                      >
                        Eliminar página
                      </button>
                    )}
                  </div>
                </div>

                {/* Live Styled Writing Sheet */}
                <div className="rounded-2xl overflow-hidden border border-stone-300 dark:border-stone-700 shadow-inner">
                  <textarea
                    value={currentPage?.content || ''}
                    onChange={(e) => handlePageContentChange(e.target.value)}
                    placeholder={`Escribe aquí la página ${activePageIndex + 1} de tu libro (recetas, cuentos, códigos, poemas o lo que quieras compartir)...`}
                    rows={13}
                    className={`w-full min-h-[360px] px-6 sm:px-8 py-5 resize-y focus:outline-none ${paperClass}`}
                    style={textareaStyle}
                  />
                </div>

                {/* Bottom Studio Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <div className="text-xs text-stone-500 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#FF0033] shrink-0" />
                    <span>
                      {editingBookId
                        ? 'Libro desbloqueado con tus 5 dígitos. Tus cambios se actualizan al instante en Mis Libros, Historial y Buscador.'
                        : 'Al guardar por primera vez crearás tu contraseña de 5 dígitos para volver a editar tu libro cuando quieras.'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {editingBookId && !confirmDeleteBook && (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteBook(true)}
                        className="px-3.5 py-2 rounded-full text-xs font-bold text-red-600 hover:bg-red-50 border border-red-200 flex items-center gap-1.5 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Eliminar libro</span>
                      </button>
                    )}

                    {editingBookId && confirmDeleteBook && (
                      <div className="flex items-center gap-2 bg-red-50 border border-red-200 px-3 py-1.5 rounded-full text-xs">
                        <span className="font-bold text-red-700">¿Eliminar definitivamente?</span>
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={handleDeleteEditingBook}
                          className="px-2.5 py-1 rounded-full bg-red-600 text-white font-bold hover:bg-red-700 cursor-pointer"
                        >
                          {isDeleting ? 'Borrando...' : 'Sí, borrar'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteBook(false)}
                          className="px-2 py-1 rounded-full text-stone-600 hover:bg-stone-200 font-semibold cursor-pointer"
                        >
                          Cancelar
                        </button>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={handleClickSaveBook}
                      disabled={isSaving}
                      className="px-6 py-2.5 rounded-full bg-[#FF0033] hover:bg-[#CC0000] disabled:opacity-60 text-white text-sm font-extrabold flex items-center gap-2 shadow-md transition-colors cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      <span>
                        {isSaving
                          ? 'Guardando...'
                          : editingBookId
                          ? 'Guardar cambios del libro'
                          : 'Guardar y compartir libro'}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SAVED BOOKS LIST IN MIS LIBROS (stays here so writers can resume editing with their 5-digit PIN) */}
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3
                  className={`font-instrument text-3xl font-bold flex items-center gap-2 ${
                    isCrimson ? 'text-white ww-glow-title' : ''
                  }`}
                >
                  <BookOpen className={`w-6 h-6 ${isCrimson ? 'text-white' : 'text-[#FF0033]'}`} />
                  <span>Libros Guardados en Mis Libros</span>
                </h3>
                <p className={`text-xs mt-0.5 ${isCrimson ? 'text-white/85' : 'text-stone-500'}`}>
                  Retoma cualquier libro para agregar más páginas o corregir detalles usando la contraseña de 5 dígitos con la que fue guardado.
                </p>
              </div>

              {userBooks.length > 0 && (
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={booksFilter}
                    onChange={(e) => setBooksFilter(e.target.value)}
                    placeholder="Filtrar libros por título o autor..."
                    className={`w-full pl-10 pr-4 py-2 text-xs rounded-full border focus:outline-none ${
                      isCrimson
                        ? 'bg-white text-stone-900 border-white/60 shadow-sm'
                        : isDark
                        ? 'bg-stone-800 border-stone-700 text-stone-100'
                        : 'bg-white border-stone-300 text-stone-900'
                    }`}
                  />
                </div>
              )}
            </div>

            {isLoadingBooks ? (
              <div className={`p-8 rounded-3xl border text-center text-sm ${cardSurface}`}>
                Cargando libros guardados...
              </div>
            ) : filteredUserBooks.length === 0 ? (
              <div
                className={`p-10 rounded-3xl border text-center space-y-2 ${
                  isCrimson
                    ? 'bg-white/10 border-white/20 text-white backdrop-blur-xs'
                    : cardSurface
                }`}
              >
                <BookOpen className="w-9 h-9 mx-auto opacity-80" />
                <h4 className="font-instrument text-2xl font-bold">
                  {userBooks.length === 0
                    ? 'Aún no hay libros escritos'
                    : 'No se encontraron libros con ese filtro'}
                </h4>
                <p className="text-xs opacity-80 max-w-md mx-auto">
                  {userBooks.length === 0
                    ? 'Usa el estudio de escritura de arriba para publicar tu primer cuento, receta, código o historia.'
                    : 'Prueba buscando con otro nombre o autor.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredUserBooks.map((book) => {
                  const isCurrentlyEditing = editingBookId === book.id;
                  return (
                    <article
                      key={book.id}
                      className={`p-5 rounded-3xl border flex gap-4 transition-all ${
                        isCurrentlyEditing ? 'ring-2 ring-[#FF0033]' : ''
                      } ${cardSurface}`}
                    >
                      {book.coverImage ? (
                        <img
                          src={book.coverImage}
                          alt={`Portada de ${book.title}`}
                          className="w-24 h-32 rounded-2xl object-cover border border-stone-200 shadow-sm shrink-0"
                        />
                      ) : (
                        <div className="w-24 h-32 rounded-2xl bg-gradient-to-br from-[#FF1744] to-[#B70025] text-white flex flex-col items-center justify-center p-2 text-center shadow-sm shrink-0">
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
                            <span>{formatDateEs(book.createdAt)}</span>
                            <span>·</span>
                            <span>
                              {book.pages.length} {book.pages.length === 1 ? 'pág.' : 'págs.'}
                            </span>
                          </div>

                          <h4 className="font-instrument text-2xl font-bold text-[#FF0033] leading-tight truncate">
                            {book.title}
                          </h4>

                          <p className="text-xs font-semibold text-stone-600 dark:text-stone-300 mt-0.5 truncate">
                            Por {book.author}
                          </p>

                          <p className="text-xs text-stone-500 line-clamp-2 mt-1.5">
                            {book.pages[0]?.content || 'Libro compartido en WWBOOKSCANR.'}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 mt-3 pt-2 border-t border-stone-100 dark:border-stone-800">
                          <button
                            type="button"
                            onClick={() => onReadBook(book)}
                            className="px-3.5 py-1.5 rounded-full bg-stone-900 hover:bg-stone-800 dark:bg-stone-700 dark:hover:bg-stone-600 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Leer</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              if (isCurrentlyEditing) {
                                editorTopRef.current?.scrollIntoView({ behavior: 'smooth' });
                              } else {
                                setUnlockTargetBook(book);
                                setUnlockPinInput('');
                                setUnlockError('');
                              }
                            }}
                            className="px-3.5 py-1.5 rounded-full bg-[#FF0033] hover:bg-[#CC0000] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors shadow-xs"
                          >
                            {isCurrentlyEditing ? (
                              <>
                                <Unlock className="w-3.5 h-3.5" />
                                <span>En edición</span>
                              </>
                            ) : (
                              <>
                                <Lock className="w-3.5 h-3.5" />
                                <span>Editar (PIN 5 dígitos)</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* WIKIPEDIA BOOKMARKS TAB */}
      {sectionTab === 'wikipedia' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className={`text-xs ${isCrimson ? 'text-white/85' : 'text-stone-500'}`}>
              {bookmarks.length}{' '}
              {bookmarks.length === 1
                ? 'artículo de Wikipedia guardado en este navegador'
                : 'artículos de Wikipedia guardados en este navegador'}
            </p>

            {bookmarks.length > 0 && (
              <button
                type="button"
                onClick={exportAsMarkdown}
                className={`px-4 py-2 rounded-full text-xs font-bold border flex items-center gap-1.5 transition-colors cursor-pointer self-start sm:self-auto ${
                  isCrimson
                    ? 'bg-white text-[#FF0033] border-white hover:bg-white/90 shadow-md'
                    : isDark
                    ? 'bg-stone-800 border-stone-700 text-stone-200 hover:bg-stone-700'
                    : 'bg-white border-stone-300 text-stone-800 hover:bg-stone-50'
                }`}
              >
                <Download className="w-3.5 h-3.5" />
                <span>Exportar (.md)</span>
              </button>
            )}
          </div>

          {bookmarks.length > 0 && (
            <div className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-4 top-3.5" />
              <input
                type="text"
                value={filterQuery}
                onChange={(e) => setFilterQuery(e.target.value)}
                placeholder="Filtrar artículos guardados de Wikipedia..."
                className={`w-full pl-11 pr-4 py-3 text-sm rounded-2xl border transition-colors focus:outline-none ${
                  isCrimson
                    ? 'bg-white text-stone-900 border-white/60 shadow-md placeholder-stone-400'
                    : isDark
                    ? 'bg-stone-800/80 border-stone-700 text-stone-100 placeholder-stone-500'
                    : 'bg-white border-stone-200 text-stone-900 placeholder-stone-400'
                }`}
              />
            </div>
          )}

          {bookmarks.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <div
                className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center ${
                  isCrimson ? 'bg-white/20 text-white' : 'bg-stone-100 dark:bg-stone-800 text-stone-400'
                }`}
              >
                <BookmarkIcon className="w-8 h-8" />
              </div>
              <h3 className={`font-instrument text-2xl font-bold ${isCrimson ? 'text-white' : ''}`}>
                No tienes artículos de Wikipedia guardados
              </h3>
              <p className={`text-xs max-w-sm mx-auto ${isCrimson ? 'text-white/80' : 'text-stone-500'}`}>
                Haz clic en el botón Guardar al leer artículos de Wikipedia para conservarlos aquí.
              </p>
            </div>
          ) : filteredBookmarks.length === 0 ? (
            <div className={`py-12 text-center text-xs ${isCrimson ? 'text-white/80' : 'text-stone-500'}`}>
              Ningún artículo coincide con "{filterQuery}".
            </div>
          ) : (
            <div className="space-y-4">
              {filteredBookmarks.map((b) => (
                <div
                  key={b.id}
                  className={`p-5 rounded-3xl border transition-all flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between ${cardSurface}`}
                >
                  <div className="flex gap-4 items-start flex-1 min-w-0">
                    {b.thumbnail ? (
                      <img
                        src={b.thumbnail}
                        alt={b.title}
                        referrerPolicy="no-referrer"
                        className="w-16 h-16 rounded-2xl object-cover border border-stone-200 shrink-0"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-2xl bg-red-50 text-[#FF0033] flex items-center justify-center font-instrument font-bold text-2xl shrink-0">
                        {b.title.charAt(0)}
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 text-[11px] text-stone-400 mb-1 font-mono">
                        <span className="uppercase font-semibold text-[#FF0033]">
                          Wikipedia {b.lang.toUpperCase()}
                        </span>
                        <span>·</span>
                        <span>{new Date(b.savedAt).toLocaleDateString('es-ES')}</span>
                      </div>

                      <h3
                        onClick={() => onSelectArticle(b.title)}
                        className="font-instrument text-2xl font-bold text-[#FF0033] hover:text-[#CC0000] cursor-pointer truncate"
                      >
                        {b.title}
                      </h3>

                      {b.extract && (
                        <p className="text-xs text-stone-600 dark:text-stone-400 line-clamp-2 mt-1">
                          {b.extract}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                    <button
                      type="button"
                      onClick={() => onSelectArticle(b.title)}
                      className="px-4 py-2 bg-[#FF0033] hover:bg-[#CC0000] text-white text-xs font-bold rounded-full flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Escanear</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onRemoveBookmark(b.id)}
                      className="p-2 text-stone-400 hover:text-red-500 rounded-xl hover:bg-stone-100 transition-colors cursor-pointer"
                      title="Eliminar de favoritos"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODAL 1: SET 5-DIGIT PIN ON FIRST SAVE */}
      {showCreatePinModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Crear contraseña de 5 dígitos"
        >
          <form
            onSubmit={handleConfirmCreateBook}
            className="w-full max-w-md bg-white text-stone-900 rounded-3xl shadow-2xl overflow-hidden border border-stone-200"
          >
            <div className="px-6 py-5 bg-gradient-to-r from-[#CC0000] to-[#FF0033] text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Lock className="w-5 h-5" />
                <h3 className="font-instrument text-2xl font-bold">Protege tu libro con 5 dígitos</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCreatePinModal(false)}
                className="p-1.5 rounded-full hover:bg-white/20 cursor-pointer"
                aria-label="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-xs text-stone-600 leading-relaxed">
                Crea una contraseña personal de <strong>5 dígitos numéricos</strong> para{' '}
                <strong>"{title.trim()}"</strong>. Solo con esos 5 dígitos podrás volver a abrir tu libro para editarlo o agregar páginas. Otras personas podrán leerlo libremente desde el Historial y el Buscador.
              </p>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Contraseña de 5 dígitos
                  </label>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={5}
                    value={newPin}
                    onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 5))}
                    placeholder="•••••"
                    autoFocus
                    className="w-full px-4 py-3 rounded-xl border border-stone-300 text-center text-2xl tracking-[0.5em] font-mono font-bold focus:outline-none focus:ring-2 focus:ring-[#FF0033]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Confirmar los 5 dígitos
                  </label>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={5}
                    value={confirmNewPin}
                    onChange={(e) =>
                      setConfirmNewPin(e.target.value.replace(/\D/g, '').slice(0, 5))
                    }
                    placeholder="•••••"
                    className="w-full px-4 py-3 rounded-xl border border-stone-300 text-center text-2xl tracking-[0.5em] font-mono font-bold focus:outline-none focus:ring-2 focus:ring-[#FF0033]"
                  />
                </div>
              </div>

              {createPinError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{createPinError}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreatePinModal(false)}
                  className="px-4 py-2.5 rounded-full text-xs font-bold text-stone-600 hover:bg-stone-100 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2.5 rounded-full bg-[#FF0033] hover:bg-[#CC0000] disabled:opacity-60 text-white text-xs font-extrabold shadow-md cursor-pointer"
                >
                  {isSaving ? 'Guardando...' : 'Guardar libro'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 2: VERIFY 5-DIGIT PIN TO RESUME EDITING */}
      {unlockTargetBook && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Desbloquear libro para editar"
        >
          <form
            onSubmit={handleVerifyUnlockPin}
            className="w-full max-w-md bg-white text-stone-900 rounded-3xl shadow-2xl overflow-hidden border border-stone-200"
          >
            <div className="px-6 py-5 bg-gradient-to-r from-[#CC0000] to-[#FF0033] text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Lock className="w-5 h-5" />
                <h3 className="font-instrument text-2xl font-bold">Permiso de Escritor</h3>
              </div>
              <button
                type="button"
                onClick={() => setUnlockTargetBook(null)}
                className="p-1.5 rounded-full hover:bg-white/20 cursor-pointer"
                aria-label="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-stone-50 border border-stone-200">
                {unlockTargetBook.coverImage ? (
                  <img
                    src={unlockTargetBook.coverImage}
                    alt={unlockTargetBook.title}
                    className="w-12 h-16 rounded-lg object-cover shrink-0"
                  />
                ) : (
                  <div className="w-12 h-16 rounded-lg bg-[#FF0033] text-white flex items-center justify-center font-instrument text-2xl font-bold shrink-0">
                    {unlockTargetBook.title.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="font-instrument text-xl font-bold text-[#FF0033] truncate">
                    {unlockTargetBook.title}
                  </div>
                  <div className="text-xs text-stone-500 truncate">
                    Autor: {unlockTargetBook.author}
                  </div>
                </div>
              </div>

              <p className="text-xs text-stone-600">
                Ingresa la contraseña de <strong>5 dígitos</strong> que elegiste al guardar este libro para agregar páginas o hacer cambios.
              </p>

              <input
                type="password"
                inputMode="numeric"
                maxLength={5}
                value={unlockPinInput}
                onChange={(e) => setUnlockPinInput(e.target.value.replace(/\D/g, '').slice(0, 5))}
                placeholder="•••••"
                autoFocus
                className="w-full px-4 py-3 rounded-xl border border-stone-300 text-center text-2xl tracking-[0.5em] font-mono font-bold focus:outline-none focus:ring-2 focus:ring-[#FF0033]"
              />

              {unlockError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{unlockError}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setUnlockTargetBook(null)}
                  className="px-4 py-2.5 rounded-full text-xs font-bold text-stone-600 hover:bg-stone-100 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isVerifyingPin}
                  className="px-6 py-2.5 rounded-full bg-[#FF0033] hover:bg-[#CC0000] disabled:opacity-60 text-white text-xs font-extrabold shadow-md cursor-pointer"
                >
                  {isVerifyingPin ? 'Verificando...' : 'Abrir para editar'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
