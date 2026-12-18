import React, { useState, useEffect } from 'react';
import { Compass, RefreshCw, BookOpen, Sparkles, Globe, ArrowRight } from 'lucide-react';
import { SearchResultItem, ReaderTheme, isDarkSurfaceTheme } from '../types/wikipedia';
import { getRandomArticles } from '../services/wikipediaApi';

interface DiscoveryViewProps {
  lang: string;
  onSelectArticle: (title: string) => void;
  onSearchCategory: (category: string) => void;
  theme: ReaderTheme;
}

const KNOWLEDGE_CATEGORIES = [
  { name: 'Cosmología y Astronomía', query: 'Astronomía', desc: 'Galaxias, agujeros negros y la historia del universo.' },
  { name: 'Historia Universal', query: 'Historia universal', desc: 'Grandes imperios, revoluciones y memorias humanas.' },
  { name: 'Inteligencia Artificial', query: 'Inteligencia artificial', desc: 'Redes neuronales, algoritmos y el futuro del pensamiento.' },
  { name: 'Filosofía y Epistemología', query: 'Filosofía occidental', desc: 'La búsqueda de la verdad, la ética y la lógica.' },
  { name: 'Literatura Clásica', query: 'Literatura universal', desc: 'Obras maestras, autores y movimientos literarios.' },
  { name: 'Biología y Evolución', query: 'Biología evolutiva', desc: 'La diversidad de los seres vivos y el origen de las especies.' },
];

export const DiscoveryView: React.FC<DiscoveryViewProps> = ({
  lang,
  onSelectArticle,
  onSearchCategory,
  theme,
}) => {
  const [randomArticles, setRandomArticles] = useState<SearchResultItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchRandom = async () => {
    setIsLoading(true);
    try {
      const items = await getRandomArticles(lang, 6);
      setRandomArticles(items);
    } catch (err) {
      console.warn('Could not fetch random articles:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRandom();
  }, [lang]);

  const isCrimson = theme === 'crimson';
  const isDark = isDarkSurfaceTheme(theme);
  const isSepia = theme === 'sepia';

  return (
    <div className="max-w-6xl mx-auto py-10 px-4 sm:px-6 space-y-12">
      {/* Header marquee */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold uppercase tracking-wider ${
          isCrimson ? 'text-white/90' : 'text-[#FF0033]'
        }`}>
          <Sparkles className="w-3.5 h-3.5" />
          <span>Índice Aleatorio · Wikipedia {lang.toUpperCase()}</span>
        </div>
        <h2 className={`font-instrument text-4xl sm:text-5xl font-bold tracking-tight ${
          isCrimson ? 'text-white ww-glow-title' : 'text-stone-900 dark:text-stone-100'
        }`}>
          Caleidoscopio del Saber Universal
        </h2>
        <p className={`text-sm leading-relaxed ${isCrimson ? 'text-white/80' : 'text-stone-600 dark:text-stone-400'}`}>
          Navega al azar por los millones de artículos que conforman la mayor enciclopedia libre jamás escrita por la humanidad.
        </p>
      </div>

      {/* Random Articles Grid with Shuffle Button */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className={`text-xs font-bold uppercase tracking-widest ${isCrimson ? 'text-white/80' : 'text-stone-500'}`}>
            Volúmenes al Azar
          </div>
          <button
            onClick={fetchRandom}
            disabled={isLoading}
            className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-2 border transition-all cursor-pointer ${
              isCrimson
                ? 'bg-white text-[#FF0033] border-white hover:bg-white/90 shadow-md'
                : isDark
                ? 'bg-stone-800 border-stone-700 text-stone-200 hover:bg-stone-700'
                : 'bg-white border-stone-200 text-stone-800 hover:bg-stone-50 shadow-xs'
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Escanear otros 6 artículos</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading && randomArticles.length === 0
            ? [1, 2, 3, 4, 5, 6].map((i) => (
                <div
                  key={i}
                  className={`p-6 rounded-3xl border animate-pulse h-64 ${
                    isCrimson ? 'bg-white/20 border-white/30' : isDark ? 'bg-stone-800/40 border-stone-800' : 'bg-white border-stone-200'
                  }`}
                />
              ))
            : randomArticles.map((art) => (
                <div
                  key={art.pageid}
                  onClick={() => onSelectArticle(art.title)}
                  className={`p-6 rounded-3xl border cursor-pointer group transition-all duration-200 flex flex-col justify-between shadow-xs ${
                    isCrimson
                      ? 'bg-white text-stone-900 border-white/50 hover:shadow-xl hover:scale-[1.01]'
                      : isDark
                      ? 'bg-stone-900/60 border-stone-800 hover:border-stone-700 hover:bg-stone-850'
                      : isSepia
                      ? 'bg-[#fcf8ef] border-[#e8dfcb] hover:border-[#dbcbb0]'
                      : 'bg-white border-stone-200 hover:border-stone-300 hover:shadow-md'
                  }`}
                >
                  <div className="space-y-3">
                    {art.thumbnail ? (
                      <div className="w-full h-36 rounded-2xl overflow-hidden border border-stone-100 bg-stone-100">
                        <img
                          src={art.thumbnail.source}
                          alt={art.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    ) : null}

                    <h3 className="font-instrument text-2xl font-bold tracking-tight text-[#FF0033] group-hover:text-[#CC0000] transition-colors">
                      {art.title}
                    </h3>

                    {art.extract && (
                      <p className="text-xs text-stone-600 dark:text-stone-300 line-clamp-3 leading-relaxed">
                        {art.extract}
                      </p>
                    )}
                  </div>

                  <div className="pt-4 mt-4 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between text-xs text-stone-500 group-hover:text-[#FF0033]">
                    <span className="font-bold">Escanear artículo</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              ))}
        </div>
      </div>

      {/* Curated Portals / Topics */}
      <div className={`space-y-6 pt-6 border-t ${isCrimson ? 'border-white/20' : 'border-stone-200 dark:border-stone-800'}`}>
        <div className={`text-xs font-bold uppercase tracking-widest ${isCrimson ? 'text-white/80' : 'text-stone-500'}`}>
          Portales del Conocimiento Universal
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {KNOWLEDGE_CATEGORIES.map((cat, idx) => (
            <button
              key={idx}
              onClick={() => onSearchCategory(cat.query)}
              className={`p-5 rounded-2xl border text-left transition-all group cursor-pointer ${
                isCrimson
                  ? 'bg-white/10 border-white/20 text-white hover:bg-white hover:text-stone-900 shadow-xs'
                  : isDark
                  ? 'bg-stone-900/40 border-stone-800 hover:border-stone-700 hover:bg-stone-800/60'
                  : isSepia
                  ? 'bg-[#fcf8ef] border-[#e8dfcb] hover:border-[#dbcbb0]'
                  : 'bg-white border-stone-200 hover:border-stone-300 hover:shadow-xs'
              }`}
            >
              <div className="font-instrument text-xl font-bold group-hover:text-[#FF0033] mb-1">
                {cat.name}
              </div>
              <p className={`text-xs leading-relaxed mb-3 ${isCrimson ? 'opacity-80 group-hover:opacity-100 group-hover:text-stone-600' : 'text-stone-500 dark:text-stone-400'}`}>
                {cat.desc}
              </p>
              <span className="text-[11px] font-bold text-[#FF0033] flex items-center gap-1">
                <span>Escanear temática</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
