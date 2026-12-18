import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Bookmark as BookmarkIcon,
  Share2,
  ExternalLink,
  List,
  Type,
  Quote,
  Check,
  Copy,
  Clock,
  Sparkles,
  ChevronRight,
  BookOpen
} from 'lucide-react';
import { ArticleDetail, ReaderSettings, ReaderFont, ReaderSize, isDarkSurfaceTheme } from '../types/wikipedia';

interface ArticleReaderProps {
  article: ArticleDetail;
  isLoading: boolean;
  onBack: () => void;
  onNavigateArticle: (title: string) => void;
  onToggleBookmark: (article: ArticleDetail) => void;
  isBookmarked: boolean;
  readerSettings: ReaderSettings;
  onUpdateSettings: (settings: Partial<ReaderSettings>) => void;
  onSearchCategory: (category: string) => void;
}

export const ArticleReader: React.FC<ArticleReaderProps> = ({
  article,
  isLoading,
  onBack,
  onNavigateArticle,
  onToggleBookmark,
  isBookmarked,
  readerSettings,
  onUpdateSettings,
  onSearchCategory,
}) => {
  const [showToc, setShowToc] = useState(false);
  const [showCitation, setShowCitation] = useState(false);
  const [citationFormat, setCitationFormat] = useState<'apa' | 'mla' | 'chicago' | 'wikipedia'>('apa');
  const [copiedCitation, setCopiedCitation] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  // Audio / Text-to-Speech state
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [isAudioPaused, setIsAudioPaused] = useState(false);
  const [speechRate, setSpeechRate] = useState(1);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const contentRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  // Scroll listener for progress
  useEffect(() => {
    const handleScroll = () => {
      const el = document.documentElement;
      const total = el.scrollHeight - el.clientHeight;
      if (total > 0) {
        setScrollProgress((el.scrollTop / total) * 100);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Cleanup speech on unmount or article change
  useEffect(() => {
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, [article.title]);

  // Click delegation for internal links inside Wikipedia HTML
  const handleContentClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    const anchor = target.closest('a');
    if (!anchor) return;

    // Check if it's an internal wiki link
    const wikiTitle = anchor.getAttribute('data-wiki-title');
    const href = anchor.getAttribute('href');

    if (wikiTitle) {
      e.preventDefault();
      onNavigateArticle(decodeURIComponent(wikiTitle));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (href && href.startsWith('#')) {
      // Local section anchor
      e.preventDefault();
      const targetId = href.replace(/^#/, '');
      const targetEl = document.getElementById(targetId) || document.querySelector(`[name="${targetId}"]`);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  // Text to Speech playback
  const handleToggleAudio = () => {
    if (!window.speechSynthesis) {
      alert('Tu navegador no soporta síntesis de voz (Text-to-Speech).');
      return;
    }

    if (isPlayingAudio && !isAudioPaused) {
      window.speechSynthesis.pause();
      setIsAudioPaused(true);
      return;
    }

    if (isPlayingAudio && isAudioPaused) {
      window.speechSynthesis.resume();
      setIsAudioPaused(false);
      return;
    }

    window.speechSynthesis.cancel();

    // Prepare text: read title and intro extract or sanitized text
    const textToRead = `${article.title}. ${article.extract || ''}`;
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.lang = article.lang === 'es' ? 'es-ES' : article.lang === 'en' ? 'en-US' : article.lang;
    utterance.rate = speechRate;

    utterance.onend = () => {
      setIsPlayingAudio(false);
      setIsAudioPaused(false);
    };

    utterance.onerror = () => {
      setIsPlayingAudio(false);
      setIsAudioPaused(false);
    };

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
    setIsPlayingAudio(true);
    setIsAudioPaused(false);
  };

  const handleStopAudio = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsPlayingAudio(false);
    setIsAudioPaused(false);
  };

  // Generate citation string
  const getCitationText = () => {
    const today = new Date();
    const day = today.getDate();
    const monthsEs = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
    const month = monthsEs[today.getMonth()];
    const year = today.getFullYear();

    switch (citationFormat) {
      case 'apa':
        return `Colaboradores de Wikipedia. (${year}). ${article.title}. En Wikipedia, la enciclopedia libre. Recuperado el ${day} de ${month} de ${year}, de ${article.url}`;
      case 'mla':
        return `Colaboradores de Wikipedia. "${article.title}." Wikipedia, la enciclopedia libre. ${day} ${month}. ${year}. Web. <${article.url}>.`;
      case 'chicago':
        return `Wikipedia contributors, "${article.title}," Wikipedia, The Free Encyclopedia, ${article.url} (accedido el ${day} de ${month} de ${year}).`;
      case 'wikipedia':
        return `{{Cita web |url=${article.url} |título=${article.title} |autor=Colaboradores de Wikipedia |año=${year} |obra=Wikipedia, la enciclopedia libre |fechaacceso=${day} de ${month} de ${year}}}`;
      default:
        return article.url;
    }
  };

  const handleCopyCitation = () => {
    navigator.clipboard.writeText(getCitationText());
    setCopiedCitation(true);
    setTimeout(() => setCopiedCitation(false), 2000);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: article.title,
        text: article.extract?.slice(0, 140) || article.title,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(article.url);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    }
  };

  const scrollToSection = (anchor: string) => {
    const el = document.getElementById(anchor) || document.querySelector(`[name="${anchor}"]`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      setShowToc(false);
    }
  };

  const isCrimson = readerSettings.theme === 'crimson';
  const isDark = isDarkSurfaceTheme(readerSettings.theme);
  const isSepia = readerSettings.theme === 'sepia';

  const fontClass = readerSettings.font === 'serif' ? 'font-instrument' : 'font-sans';
  const sizeClass = {
    sm: 'text-sm leading-relaxed',
    base: 'text-base leading-relaxed',
    lg: 'text-lg leading-loose',
    xl: 'text-xl leading-loose',
  }[readerSettings.size];

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto py-16 px-4 space-y-6">
        <div className={`flex items-center gap-2 animate-pulse text-sm ${isCrimson ? 'text-white' : 'text-stone-500'}`}>
          <span className={`w-4 h-4 border-2 border-t-transparent rounded-full animate-spin ${
            isCrimson ? 'border-white' : 'border-[#FF0033]'
          }`} />
          <span>Escaneando artículo de Wikipedia...</span>
        </div>
        <div className="h-10 bg-white/40 dark:bg-stone-800 rounded w-3/4 animate-pulse" />
        <div className="h-6 bg-white/30 dark:bg-stone-800 rounded w-1/3 animate-pulse" />
        <div className="space-y-3 pt-6 animate-pulse">
          <div className="h-4 bg-white/30 dark:bg-stone-800 rounded w-full" />
          <div className="h-4 bg-white/30 dark:bg-stone-800 rounded w-full" />
          <div className="h-4 bg-white/30 dark:bg-stone-800 rounded w-4/5" />
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen transition-colors duration-200 ${
      isCrimson
        ? 'bg-[#fcf8f8] text-stone-900'
        : isDark
        ? 'bg-stone-900 text-stone-100 theme-dark'
        : isSepia
        ? 'bg-[#fbf7ee] text-stone-900'
        : 'bg-[#fafafa] text-stone-900'
    }`}>
      {/* Scroll Reading Progress Bar */}
      <div
        className="fixed top-0 left-0 h-1 bg-[#FF0033] z-50 transition-all duration-100"
        style={{ width: `${scrollProgress}%` }}
      />

      {/* Reader Floating Controls Toolbar */}
      <div className={`sticky top-16 z-30 border-b backdrop-blur-md transition-colors ${
        isCrimson
          ? 'bg-[#B70025] border-[#FF1744]/40 text-white shadow-md'
          : isDark
          ? 'bg-stone-900/95 border-stone-800'
          : isSepia
          ? 'bg-[#fbf7ee]/95 border-[#e8dfcb]'
          : 'bg-white/95 border-stone-200'
      }`}>
        <div className="max-w-4xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3">
          {/* Back button */}
          <button
            onClick={onBack}
            className={`flex items-center gap-1.5 text-xs font-semibold p-1.5 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isCrimson
                ? 'text-white hover:bg-white/20'
                : 'text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Volver al Buscador</span>
          </button>

          {/* Center controls: Audio & TOC */}
          <div className="flex items-center gap-2">
            {/* Audio Reader */}
            <div className={`flex items-center gap-1 rounded-lg p-0.5 text-xs ${
              isCrimson ? 'bg-white/20 text-white' : 'bg-stone-100 dark:bg-stone-800'
            }`}>
              <button
                onClick={handleToggleAudio}
                className={`px-2.5 py-1 rounded-md flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isCrimson ? 'hover:bg-white/20' : 'hover:bg-white dark:hover:bg-stone-700'
                }`}
                title={isPlayingAudio && !isAudioPaused ? 'Pausar locución' : 'Escuchar artículo con voz'}
              >
                {isPlayingAudio && !isAudioPaused ? (
                  <>
                    <Pause className={`w-3.5 h-3.5 ${isCrimson ? 'text-amber-200' : 'text-red-500'}`} />
                    <span className="hidden md:inline">Pausar</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span className="hidden md:inline">Narrar</span>
                  </>
                )}
              </button>

              {isPlayingAudio && (
                <button
                  onClick={handleStopAudio}
                  className="p-1 hover:text-red-300 rounded transition-colors"
                  title="Detener audio"
                >
                  <VolumeX className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Table of Contents toggle */}
            {article.sections.length > 0 && (
              <button
                onClick={() => setShowToc(!showToc)}
                className={`flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  showToc
                    ? isCrimson
                      ? 'bg-white text-[#FF0033] border-white font-bold'
                      : 'bg-red-100 dark:bg-red-950/40 border-red-300 text-red-900 dark:text-red-200 font-bold'
                    : isCrimson
                    ? 'border-white/30 text-white hover:bg-white/20'
                    : 'bg-stone-100 dark:bg-stone-800 border-transparent hover:border-stone-300'
                }`}
                title="Tabla de contenidos del artículo"
              >
                <List className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Índice ({article.sections.length})</span>
              </button>
            )}
          </div>

          {/* Right controls: Typography & Actions */}
          <div className="flex items-center gap-1.5">
            {/* Typography Controls */}
            <div className={`flex items-center rounded-lg p-0.5 text-xs ${
              isCrimson ? 'bg-white/20 text-white' : 'bg-stone-100 dark:bg-stone-800'
            }`}>
              {/* Font toggle */}
              <button
                onClick={() => onUpdateSettings({ font: readerSettings.font === 'serif' ? 'sans' : 'serif' })}
                className="px-2 py-1 rounded font-medium hover:bg-white/20 transition-colors"
                title={`Cambiar a fuente ${readerSettings.font === 'serif' ? 'Sans-serif' : 'Instrument Serif'}`}
              >
                {readerSettings.font === 'serif' ? 'Serif' : 'Sans'}
              </button>

              {/* Font size */}
              <button
                onClick={() => {
                  const sizes: ReaderSize[] = ['sm', 'base', 'lg', 'xl'];
                  const cur = sizes.indexOf(readerSettings.size);
                  const next = sizes[(cur + 1) % sizes.length];
                  onUpdateSettings({ size: next });
                }}
                className="px-2 py-1 rounded hover:bg-white/20 transition-colors uppercase font-mono text-[11px]"
                title="Ajustar tamaño de texto"
              >
                {readerSettings.size}
              </button>
            </div>

            {/* Bookmark button */}
            <button
              onClick={() => onToggleBookmark(article)}
              className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                isBookmarked
                  ? isCrimson
                    ? 'bg-white text-[#FF0033] border-white'
                    : 'bg-red-50 dark:bg-red-950/40 border-red-300 text-red-600'
                  : isCrimson
                  ? 'border-white/30 text-white hover:bg-white/20'
                  : 'hover:bg-stone-100 dark:hover:bg-stone-800 border-transparent'
              }`}
              title={isBookmarked ? 'Guardado en Mis Libros' : 'Guardar en Mis Libros'}
            >
              <BookmarkIcon className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
            </button>

            {/* Citation tool */}
            <button
              onClick={() => setShowCitation(true)}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                isCrimson ? 'hover:bg-white/20 text-white' : 'hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-600'
              }`}
              title="Citar este artículo (APA, MLA, etc.)"
            >
              <Quote className="w-4 h-4" />
            </button>

            {/* Share */}
            <button
              onClick={handleShare}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                isCrimson ? 'hover:bg-white/20 text-white' : 'hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-600'
              }`}
              title={copiedShare ? '¡Enlace copiado!' : 'Compartir artículo'}
            >
              {copiedShare ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
            </button>

            {/* Original Wikipedia link */}
            <a
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`p-1.5 rounded-lg transition-colors ${
                isCrimson ? 'hover:bg-white/20 text-white/90' : 'hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-500'
              }`}
              title="Abrir página oficial en Wikipedia"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 flex gap-8">
        {/* Floating Table of Contents */}
        {showToc && article.sections.length > 0 && (
          <aside className={`hidden lg:block w-72 shrink-0 sticky top-32 h-[calc(100vh-10rem)] overflow-y-auto pr-4 border-r text-xs ${
            isDark ? 'border-stone-800 text-stone-300' : 'border-stone-200 text-stone-700'
          }`}>
            <div className="font-instrument font-bold text-base mb-3 flex items-center justify-between text-[#FF0033]">
              <span>Contenido del Volumen</span>
              <button onClick={() => setShowToc(false)} className="text-stone-400 hover:text-stone-600 cursor-pointer">×</button>
            </div>
            <nav className="space-y-1">
              {article.sections.map((sec, idx) => (
                <button
                  key={`${sec.anchor}-${idx}`}
                  onClick={() => scrollToSection(sec.anchor)}
                  className={`block w-full text-left py-1 hover:text-[#FF0033] transition-colors truncate cursor-pointer ${
                    sec.toclevel === 1 ? 'font-semibold' : sec.toclevel === 2 ? 'pl-3' : 'pl-6 text-[11px]'
                  }`}
                >
                  {sec.line}
                </button>
              ))}
            </nav>
          </aside>
        )}

        {/* Article Body Content on a Book Paper Card */}
        <main className={`flex-1 min-w-0 max-w-3xl mx-auto p-6 sm:p-10 rounded-3xl border shadow-sm ${
          isDark
            ? 'bg-stone-900/90 border-stone-800'
            : 'bg-white border-stone-200'
        }`}>
          {/* Article Header with breadcrumb */}
          <header className="mb-8 pb-6 border-b border-stone-200 dark:border-stone-800">
            {/* Signature WWBOOKSCANR URL breadcrumb */}
            <div className="text-emerald-700 dark:text-emerald-400 font-mono text-xs tracking-tight mb-2 truncate">
              https://{article.lang}.wikipedia.org/wiki/{encodeURIComponent(article.title.replace(/ /g, '_'))} · wwbookscanr.com
            </div>

            <h1
              className="font-instrument text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#FF0033] dark:text-[#ff4060] mb-4 leading-tight"
              dangerouslySetInnerHTML={{ __html: article.displaytitle || article.title }}
            />

            {article.extract && (
              <p className="text-base sm:text-lg text-stone-700 dark:text-stone-300 leading-relaxed italic border-l-2 border-[#FF0033]/60 pl-4 py-1">
                {article.extract}
              </p>
            )}
          </header>

          {/* Hero Thumbnail if present */}
          {article.thumbnail && (
            <div className="mb-8 rounded-2xl overflow-hidden border border-stone-200 dark:border-stone-800 shadow-sm max-h-96">
              <img
                src={article.thumbnail}
                alt={article.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Article HTML Body with custom styling */}
          <div
            ref={contentRef}
            onClick={handleContentClick}
            className={`wiki-content ${fontClass} ${sizeClass} select-text`}
            dangerouslySetInnerHTML={{ __html: article.html }}
          />

          {/* Categories at the footer */}
          {article.categories && article.categories.length > 0 && (
            <footer className="mt-12 pt-8 border-t border-stone-200 dark:border-stone-800">
              <div className="text-xs uppercase tracking-wider font-semibold text-stone-500 mb-3">
                Categorías de este artículo
              </div>
              <div className="flex flex-wrap gap-2">
                {article.categories.map((cat, i) => (
                  <button
                    key={i}
                    onClick={() => onSearchCategory(cat)}
                    className="px-3 py-1 text-xs font-medium bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 rounded-lg transition-colors cursor-pointer"
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </footer>
          )}
        </main>
      </div>

      {/* Citation Generator Modal */}
      {showCitation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold">Citar este artículo</h3>
              <button
                onClick={() => setShowCitation(false)}
                className="text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 text-sm"
              >
                Cerrar
              </button>
            </div>

            {/* Format selector tabs */}
            <div className="flex items-center gap-1 p-1 bg-stone-100 dark:bg-stone-800 rounded-xl text-xs font-medium">
              {(['apa', 'mla', 'chicago', 'wikipedia'] as const).map((fmt) => (
                <button
                  key={fmt}
                  onClick={() => setCitationFormat(fmt)}
                  className={`flex-1 py-1.5 rounded-lg uppercase tracking-wider transition-colors ${
                    citationFormat === fmt
                      ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-100 shadow-xs font-bold'
                      : 'text-stone-500 hover:text-stone-800'
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>

            {/* Citation box */}
            <div className="p-4 rounded-xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700 text-xs font-mono leading-relaxed select-all">
              {getCitationText()}
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-stone-500">
                Formato académico listo para tu bibliografía
              </span>
              <button
                onClick={handleCopyCitation}
                className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white dark:bg-stone-100 dark:text-stone-900 text-xs font-medium rounded-xl flex items-center gap-1.5 transition-colors"
              >
                {copiedCitation ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>¡Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copiar cita</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
