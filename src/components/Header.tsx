import React, { useState, useEffect, useRef } from 'react';
import {
  MoreVertical,
  Settings,
  Search,
  Compass,
  BookOpen,
  Bookmark as BookmarkIcon,
  History,
  X,
  ChevronRight,
} from 'lucide-react';
import { isDarkSurfaceTheme } from '../types/wikipedia';
import { SettingsDrawer, SettingsDrawerProps } from './SettingsDrawer';
import { getUiTranslations } from '../utils/i18n';

export interface HeaderProps extends Omit<SettingsDrawerProps, 'open' | 'onClose'> {
  currentTab: 'search' | 'discovery' | 'onthisday' | 'bookmarks' | 'history';
  onSelectTab: (tab: 'search' | 'discovery' | 'onthisday' | 'bookmarks' | 'history') => void;
  bookmarksCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onSelectTab,
  bookmarksCount,
  currentLang,
  onSelectLang,
  theme,
  onToggleTheme,
  userProfile,
  onUpdateUserProfile,
  activeAccount,
  searchEngine,
  onSelectSearchEngine,
  incognitoMode,
  history,
  onSelectHistoryItem,
  onDeleteHistoryByRange,
  onDeleteHistoryItem,
  onClearAllSearchData,
  notificationSettings,
  onUpdateNotificationSettings,
  onTestNotification,
  onNewTab,
  onNewIncognitoTab,
  sitePermissions,
  onUpdateSitePermissions,
  visitInfo,
  downloads,
  onSaveCurrentPageHtml,
  onDeleteDownload,
  viewportMode,
  onChangeViewportMode,
  recentTabs,
  onRestoreRecentTab,
  canInstallPwa,
  onTriggerInstallPwa,
  feedbackItems,
  onSubmitFeedback,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement>(null);

  const t = getUiTranslations(currentLang);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setSettingsOpen(false);
      }
    };
    const onOutside = (e: MouseEvent) => {
      if (menuOpen && menuContainerRef.current && !menuContainerRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onOutside);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onOutside);
    };
  }, [menuOpen]);

  const isCrimson = theme === 'crimson';
  const isDark = isDarkSurfaceTheme(theme);
  const isSepia = theme === 'sepia';

  const headerChromeClass =
    theme === 'crimson'
      ? 'bg-[#6e0008]/88 border-white/20 text-white'
      : theme === 'cyber-purple' || theme === 'gameta'
      ? 'bg-[#120426]/85 border-purple-500/35 text-purple-50'
      : theme === 'inferno'
      ? 'bg-[#1c0402]/88 border-orange-500/35 text-orange-50'
      : theme === 'bio-cyber'
      ? 'bg-[#021915]/88 border-teal-400/30 text-teal-50'
      : theme === 'dark'
      ? 'bg-[#09090c]/88 border-stone-800 text-stone-100'
      : isSepia
      ? 'bg-[#f8f0dc]/90 border-[#dfd0ab] text-stone-900'
      : 'bg-white/90 border-stone-200 text-stone-900';

  const iconBtnClass = isCrimson
    ? 'bg-white/15 hover:bg-white/25 border-white/30 text-white'
    : isDark
    ? 'bg-white/10 hover:bg-white/20 border-white/20 text-white'
    : isSepia
    ? 'bg-[#efe4ca] hover:bg-[#e7d8b5] border-[#d4c29a] text-stone-900'
    : 'bg-stone-100 hover:bg-stone-200 border-stone-200 text-stone-800';

  const navItems: Array<{
    id: 'search' | 'discovery' | 'onthisday' | 'bookmarks' | 'history';
    label: string;
    desc: string;
    icon: React.ComponentType<{ className?: string }>;
    extra?: string;
  }> = [
    {
      id: 'search',
      label: 'Buscador',
      desc: 'Página principal universal',
      icon: Search,
    },
    {
      id: 'discovery',
      label: 'Índice',
      desc: 'Artículos aleatorios y portales',
      icon: Compass,
    },
    {
      id: 'onthisday',
      label: 'Un día como hoy',
      desc: 'Efemérides históricas del día',
      icon: BookOpen,
    },
    {
      id: 'bookmarks',
      label: 'Mis Libros',
      desc: 'Escribir libros y favoritos',
      icon: BookmarkIcon,
      extra: bookmarksCount > 0 ? `${bookmarksCount}` : undefined,
    },
    {
      id: 'history',
      label: 'Historial',
      desc: 'Libros compartidos y búsquedas',
      icon: History,
    },
  ];

  const userInitial = userProfile.displayName
    ? userProfile.displayName.charAt(0).toUpperCase()
    : userProfile.accounts[0]?.email?.charAt(0).toUpperCase() || '';

  return (
    <>
      <header
        className={`border-b transition-colors duration-200 sticky top-0 z-40 backdrop-blur-md ${headerChromeClass}`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* TOP-LEFT: Three-Dots Menu Button + Brand Mark */}
          <div ref={menuContainerRef} className="relative flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                setMenuOpen((prev) => !prev);
                setSettingsOpen(false);
              }}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              aria-label="Abrir menú de secciones"
              title="Menú: Índice, Un día como hoy, Mis Libros, Historial"
              className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${iconBtnClass}`}
            >
              {menuOpen ? <X className="w-5 h-5" /> : <MoreVertical className="w-5 h-5" />}
            </button>

            <button
              type="button"
              onClick={() => {
                onSelectTab('search');
                setMenuOpen(false);
              }}
              className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-lg p-1 cursor-pointer"
            >
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center font-serif font-extrabold text-lg shadow-sm group-hover:scale-105 transition-transform ${
                  isCrimson
                    ? 'bg-white text-[#FF0033]'
                    : theme === 'cyber-purple' || theme === 'gameta'
                    ? 'bg-fuchsia-500 text-white shadow-[0_0_12px_rgba(217,70,239,0.7)]'
                    : theme === 'inferno'
                    ? 'bg-orange-500 text-white shadow-[0_0_12px_rgba(249,115,22,0.7)]'
                    : theme === 'bio-cyber'
                    ? 'bg-teal-400 text-[#021915] shadow-[0_0_12px_rgba(45,212,191,0.7)]'
                    : isDark
                    ? 'bg-stone-100 text-stone-900'
                    : 'bg-stone-900 text-white'
                }`}
              >
                W
              </div>
              <span className="font-instrument font-bold text-xl tracking-tight leading-none">
                WWBOOKSCANR
              </span>
            </button>

            {/* THREE-DOTS DROPDOWN TAB PANEL */}
            {menuOpen && (
              <div
                role="menu"
                aria-label="Secciones de WWBOOKSCANR"
                className="absolute left-0 top-full mt-3 w-72 sm:w-80 rounded-2xl border border-stone-200 dark:border-stone-700 bg-white/95 dark:bg-stone-950/95 backdrop-blur-xl shadow-2xl p-2.5 z-50 text-stone-900 dark:text-stone-100"
              >
                <div className="px-3 py-2 border-b border-stone-100 dark:border-stone-800 mb-1.5 flex items-center justify-between">
                  <span className="text-xs font-bold text-stone-500 dark:text-stone-400">
                    Navegación
                  </span>
                  <span className="text-[11px] font-mono text-stone-400">WWBOOKSCANR</span>
                </div>

                <div className="space-y-1">
                  {navItems.map((item) => {
                    const IconComp = item.icon;
                    const active = currentTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          onSelectTab(item.id);
                          setMenuOpen(false);
                        }}
                        className={`w-full px-3 py-2.5 rounded-xl flex items-center gap-3 text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#FF0033] text-white shadow-sm'
                            : 'hover:bg-stone-100 dark:hover:bg-white/10'
                        }`}
                      >
                        <div
                          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                            active
                              ? 'bg-white/20 text-white'
                              : 'bg-stone-100 dark:bg-stone-800 text-[#FF0033] dark:text-stone-200'
                          }`}
                        >
                          <IconComp className="w-4 h-4" />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold leading-tight truncate">
                              {item.label}
                            </span>
                            {item.extra && (
                              <span
                                className={`text-xs font-mono tabular-nums ${
                                  active ? 'text-white/90' : 'text-stone-500 dark:text-stone-400'
                                }`}
                              >
                                · {item.extra}
                              </span>
                            )}
                          </div>
                          <div
                            className={`text-xs truncate ${
                              active ? 'text-white/80' : 'text-stone-500 dark:text-stone-400'
                            }`}
                          >
                            {item.desc}
                          </div>
                        </div>

                        <ChevronRight
                          className={`w-4 h-4 shrink-0 ${
                            active ? 'text-white' : 'text-stone-400'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* TOP-RIGHT: Settings Button (Ajustes) */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => {
                setSettingsOpen(true);
                setMenuOpen(false);
              }}
              aria-label="Abrir ajustes"
              title="Ajustes: Pestañas, Historial, Controles de sitio, Descargas, Traductor, Vista previa y Configuración"
              className={`h-10 px-3.5 rounded-xl border flex items-center gap-2 text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${iconBtnClass}`}
            >
              {userInitial ? (
                <span className="w-5 h-5 rounded-full bg-[#FF0033] text-white text-[11px] font-extrabold flex items-center justify-center shrink-0">
                  {userInitial}
                </span>
              ) : null}
              <Settings className="w-4 h-4 shrink-0" />
              <span>{t.settings}</span>
            </button>
          </div>
        </div>
      </header>

      {/* RIGHT SLIDE-OVER SETTINGS DRAWER */}
      <SettingsDrawer
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        currentLang={currentLang}
        onSelectLang={onSelectLang}
        theme={theme}
        onToggleTheme={onToggleTheme}
        userProfile={userProfile}
        onUpdateUserProfile={onUpdateUserProfile}
        activeAccount={activeAccount}
        searchEngine={searchEngine}
        onSelectSearchEngine={onSelectSearchEngine}
        incognitoMode={incognitoMode}
        history={history}
        onSelectHistoryItem={onSelectHistoryItem}
        onDeleteHistoryByRange={onDeleteHistoryByRange}
        onDeleteHistoryItem={onDeleteHistoryItem}
        onClearAllSearchData={onClearAllSearchData}
        notificationSettings={notificationSettings}
        onUpdateNotificationSettings={onUpdateNotificationSettings}
        onTestNotification={onTestNotification}
        onNewTab={onNewTab}
        onNewIncognitoTab={onNewIncognitoTab}
        sitePermissions={sitePermissions}
        onUpdateSitePermissions={onUpdateSitePermissions}
        visitInfo={visitInfo}
        downloads={downloads}
        onSaveCurrentPageHtml={onSaveCurrentPageHtml}
        onDeleteDownload={onDeleteDownload}
        viewportMode={viewportMode}
        onChangeViewportMode={onChangeViewportMode}
        recentTabs={recentTabs}
        onRestoreRecentTab={onRestoreRecentTab}
        canInstallPwa={canInstallPwa}
        onTriggerInstallPwa={onTriggerInstallPwa}
        feedbackItems={feedbackItems}
        onSubmitFeedback={onSubmitFeedback}
      />
    </>
  );
};
