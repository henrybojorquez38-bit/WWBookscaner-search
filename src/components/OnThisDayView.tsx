import React, { useState, useEffect } from 'react';
import { Calendar, BookOpen, Clock, ArrowRight, Sparkles } from 'lucide-react';
import { OnThisDayItem, ReaderTheme, isDarkSurfaceTheme } from '../types/wikipedia';
import { getOnThisDay } from '../services/wikipediaApi';

interface OnThisDayViewProps {
  lang: string;
  onSelectArticle: (title: string) => void;
  theme: ReaderTheme;
}

export const OnThisDayView: React.FC<OnThisDayViewProps> = ({
  lang,
  onSelectArticle,
  theme,
}) => {
  const [events, setEvents] = useState<OnThisDayItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const today = new Date();
  const dateFormatted = today.toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'long',
  });

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    getOnThisDay(lang)
      .then((items) => {
        if (isMounted) setEvents(items);
      })
      .catch((err) => console.warn(err))
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [lang]);

  const isCrimson = theme === 'crimson';
  const isDark = isDarkSurfaceTheme(theme);
  const isSepia = theme === 'sepia';

  return (
    <div className="max-w-4xl mx-auto py-10 px-4 sm:px-6 space-y-10">
      {/* Header */}
      <div className="text-center max-w-xl mx-auto space-y-3">
        <div className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold uppercase tracking-wider ${
          isCrimson ? 'text-white/90' : 'text-[#FF0033]'
        }`}>
          <Calendar className="w-3.5 h-3.5" />
          <span>Efemérides del Índice Universal</span>
        </div>
        <h2 className={`font-instrument text-4xl sm:text-5xl font-bold tracking-tight capitalize ${
          isCrimson ? 'text-white ww-glow-title' : 'text-stone-900 dark:text-stone-100'
        }`}>
          Un día como hoy: {dateFormatted}
        </h2>
        <p className={`text-sm leading-relaxed ${isCrimson ? 'text-white/80' : 'text-stone-600 dark:text-stone-400'}`}>
          Acontecimientos decisivos, descubrimientos y tratados que tuvieron lugar en esta fecha a lo largo de los siglos.
        </p>
      </div>

      {/* Events Timeline */}
      <div className="space-y-6">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className={`p-6 rounded-3xl border animate-pulse h-36 ${
                  isCrimson ? 'bg-white/20 border-white/30' : isDark ? 'bg-stone-800/40 border-stone-800' : 'bg-white border-stone-200'
                }`}
              />
            ))}
          </div>
        ) : (
          <div className={`relative pl-6 sm:pl-8 border-l-2 space-y-8 ${
            isCrimson ? 'border-white/30' : 'border-stone-200 dark:border-stone-800'
          }`}>
            {events.map((ev, idx) => (
              <div key={idx} className="relative group">
                {/* Year Marker */}
                <div className={`absolute -left-[31px] sm:-left-[39px] top-1.5 w-4 h-4 rounded-full border-4 ${
                  isCrimson ? 'border-[#B70025] bg-white' : 'border-white dark:border-stone-900 bg-[#FF0033]'
                }`} />

                <div
                  className={`p-5 sm:p-6 rounded-3xl border transition-all shadow-xs ${
                    isCrimson
                      ? 'bg-white text-stone-900 border-white/60 shadow-lg'
                      : isDark
                      ? 'bg-stone-900/60 border-stone-800 hover:border-stone-700'
                      : isSepia
                      ? 'bg-[#fcf8ef] border-[#e8dfcb] hover:border-[#dbcbb0]'
                      : 'bg-white border-stone-200 hover:border-stone-300'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-2 text-xs font-mono font-bold text-[#FF0033]">
                    <span className="text-xl font-instrument font-bold">{ev.year}</span>
                    <span className="text-stone-400 font-sans font-normal">· {Math.abs(today.getFullYear() - ev.year)} años atrás</span>
                  </div>

                  <p className="text-sm leading-relaxed text-stone-800 dark:text-stone-200 mb-4">
                    {ev.text}
                  </p>

                  {/* Connected Articles */}
                  {ev.pages && ev.pages.length > 0 && (
                    <div className="pt-3 border-t border-stone-100 dark:border-stone-800 flex flex-wrap gap-2">
                      {ev.pages.map((p, pIdx) => (
                        <button
                          key={pIdx}
                          onClick={() => onSelectArticle(p.title)}
                          className="px-3 py-1.5 rounded-xl text-xs font-bold bg-red-50 hover:bg-red-100 text-[#FF0033] dark:bg-stone-800 dark:text-stone-200 transition-colors flex items-center gap-1.5 cursor-pointer"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>{p.title}</span>
                          <ArrowRight className="w-3 h-3 text-stone-400" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
