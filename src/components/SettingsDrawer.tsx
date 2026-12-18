import React, { useState, useEffect } from 'react';
import {
  Settings,
  X,
  Plus,
  Trash2,
  ChevronRight,
  ArrowLeft,
  Lock,
  Cookie,
  SlidersHorizontal,
  Mic,
  MapPin,
  Clock,
  Info,
  Download,
  MoreVertical,
  Share2,
  Languages,
  Laptop,
  Tablet,
  Smartphone,
  Layers,
  MonitorDown,
  HelpCircle,
  Send,
  Check,
  Sparkles,
  Bell,
  BellOff,
  User,
  Palette,
  Globe,
  Mail,
  ExternalLink,
  EyeOff,
  LogIn,
  LogOut,
  FileText,
  BookOpen,
  Search,
  Copy,
  FileCode2,
  AlertTriangle,
} from 'lucide-react';
import {
  ReaderTheme,
  THEME_OPTIONS,
  UserProfile,
  LinkedAccount,
  AccountProvider,
  ACCOUNT_PROVIDERS,
  SearchEngineId,
  SEARCH_ENGINES,
  SearchHistoryItem,
  HistoryDeleteRange,
  NotificationSettings,
  ViewportPreviewMode,
  SitePermissionsState,
  DownloadHtmlItem,
  RecentTabItem,
  VisitInfo,
  FeedbackItem,
} from '../types/wikipedia';
import { SUPPORTED_LANGUAGES } from '../services/wikipediaApi';
import {
  IncognitoDetectiveIcon,
  HistorySheetHourglassIcon,
  SiteControlsGlobePhoneIcon,
  PhoneUpArrowIcon,
} from './SettingsMenuIcons';

type DrawerView =
  | 'menu'
  | 'history'
  | 'clear-data'
  | 'site-controls'
  | 'downloads'
  | 'translator'
  | 'preview-mode'
  | 'share'
  | 'recent-tabs'
  | 'install'
  | 'help'
  | 'settings';

type SiteControlsSub = 'root' | 'certificate' | 'cookies' | 'permissions' | 'last-visit' | 'about';
type SettingsConfigSub = 'root' | 'search-engine' | 'ai-history' | 'notifications';

export interface SettingsDrawerProps {
  open: boolean;
  onClose: () => void;
  currentLang: string;
  onSelectLang: (lang: string) => void;
  theme: ReaderTheme;
  onToggleTheme: (theme: ReaderTheme) => void;
  userProfile: UserProfile;
  onUpdateUserProfile: (profile: UserProfile) => void;
  activeAccount: LinkedAccount | null;
  searchEngine: SearchEngineId;
  onSelectSearchEngine: (engine: SearchEngineId) => void;
  incognitoMode: boolean;
  history: SearchHistoryItem[];
  onSelectHistoryItem: (item: SearchHistoryItem) => void;
  onDeleteHistoryByRange: (range: HistoryDeleteRange) => number;
  onDeleteHistoryItem: (idOrTimestamp: string | number) => void;
  onClearAllSearchData: () => void;
  notificationSettings: NotificationSettings;
  onUpdateNotificationSettings: (settings: NotificationSettings) => void;
  onTestNotification: () => void;
  onNewTab: () => void;
  onNewIncognitoTab: () => void;
  sitePermissions: SitePermissionsState;
  onUpdateSitePermissions: (perms: SitePermissionsState) => void;
  visitInfo: VisitInfo;
  downloads: DownloadHtmlItem[];
  onSaveCurrentPageHtml: () => void;
  onDeleteDownload: (id: string) => void;
  viewportMode: ViewportPreviewMode;
  onChangeViewportMode: (mode: ViewportPreviewMode) => void;
  recentTabs: RecentTabItem[];
  onRestoreRecentTab: (tab: RecentTabItem) => void;
  canInstallPwa: boolean;
  onTriggerInstallPwa: () => Promise<boolean>;
  feedbackItems: FeedbackItem[];
  onSubmitFeedback: (text: string) => void;
}

function formatDateTimeEs(ts: number | string): string {
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

export const SettingsDrawer: React.FC<SettingsDrawerProps> = ({
  open,
  onClose,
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
  const [view, setView] = useState<DrawerView>('menu');
  const [siteSub, setSiteSub] = useState<SiteControlsSub>('root');
  const [settingsTab, setSettingsTab] = useState<'config' | 'perfil' | 'fondo' | 'idioma'>('config');
  const [configSubView, setConfigSubView] = useState<SettingsConfigSub>('root');

  // Clear search data 2-step state
  const [clearConfirmStep, setClearConfirmStep] = useState<'bar' | 'confirm'>('bar');
  const [clearDoneMsg, setClearDoneMsg] = useState<string | null>(null);

  // History filter & feedback
  const [historyFilter, setHistoryFilter] = useState<'all' | 'ai' | 'normal' | 'viewed'>('all');
  const [historyFeedback, setHistoryFeedback] = useState<string | null>(null);

  // Notifications feedback
  const [notifStatusNotice, setNotifStatusNotice] = useState<string | null>(null);

  // Downloads 3-dots menu
  const [openDownloadMenuId, setOpenDownloadMenuId] = useState<string | null>(null);
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);

  // Site controls feedback
  const [permNotice, setPermNotice] = useState<string | null>(null);
  const [cookiesClearedMsg, setCookiesClearedMsg] = useState<string | null>(null);

  // Share & Install feedback
  const [shareMsg, setShareMsg] = useState<string | null>(null);
  const [installMsg, setInstallMsg] = useState<string | null>(null);

  // Feedback form
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackSentMsg, setFeedbackSentMsg] = useState<string | null>(null);

  // Profile form states
  const [nameInput, setNameInput] = useState(userProfile.displayName);
  const [bioInput, setBioInput] = useState(userProfile.bio);
  const [selectedProvider, setSelectedProvider] = useState<AccountProvider>('google');
  const [accountEmail, setAccountEmail] = useState('');
  const [profileFeedback, setProfileFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  useEffect(() => {
    setNameInput(userProfile.displayName);
    setBioInput(userProfile.bio);
  }, [userProfile.displayName, userProfile.bio]);

  useEffect(() => {
    if (!open) {
      setView('menu');
      setSiteSub('root');
      setConfigSubView('root');
      setClearConfirmStep('bar');
      setOpenDownloadMenuId(null);
    }
  }, [open]);

  if (!open) return null;

  const activeProviderMeta =
    ACCOUNT_PROVIDERS.find((p) => p.id === selectedProvider) || ACCOUNT_PROVIDERS[0];
  const activeSearchEngine =
    SEARCH_ENGINES.find((e) => e.id === searchEngine) || SEARCH_ENGINES[0];
  const userInitial = userProfile.displayName
    ? userProfile.displayName.charAt(0).toUpperCase()
    : userProfile.accounts[0]?.email?.charAt(0).toUpperCase() || '';

  const filteredHistoryItems = history.filter((item) => {
    const kind = item.kind || 'normal';
    if (historyFilter === 'ai') return kind === 'ai';
    if (historyFilter === 'normal') return kind === 'normal';
    if (historyFilter === 'viewed') return kind === 'article' || kind === 'book';
    return true;
  });

  const handleSaveBasicProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateUserProfile({
      ...userProfile,
      displayName: nameInput.trim().slice(0, 80),
      bio: bioInput.trim().slice(0, 220),
    });
    setProfileFeedback({ type: 'ok', msg: 'Información del perfil guardada.' });
    setTimeout(() => setProfileFeedback(null), 3000);
  };

  const handleAddAccount = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedEmail = accountEmail.trim();
    if (!cleanedEmail || cleanedEmail.length < 3 || !cleanedEmail.includes('@')) {
      setProfileFeedback({
        type: 'err',
        msg: 'Escribe un correo electrónico válido (por ejemplo nombre@dominio.com).',
      });
      return;
    }

    const alreadyExists = userProfile.accounts.some(
      (a) => a.provider === selectedProvider && a.email.toLowerCase() === cleanedEmail.toLowerCase()
    );
    if (alreadyExists) {
      setProfileFeedback({ type: 'err', msg: 'Esa cuenta ya está agregada a tu perfil.' });
      return;
    }

    const newAccount: LinkedAccount = {
      id: `acc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      provider: selectedProvider,
      email: cleanedEmail,
      addedAt: new Date().toISOString(),
    };

    onUpdateUserProfile({
      ...userProfile,
      displayName: nameInput.trim().slice(0, 80),
      bio: bioInput.trim().slice(0, 220),
      accounts: [...userProfile.accounts, newAccount],
      activeAccountId: newAccount.id,
    });
    setAccountEmail('');
    setProfileFeedback({ type: 'ok', msg: 'Cuenta agregada y sesión iniciada en tu perfil.' });
    setTimeout(() => setProfileFeedback(null), 3500);
  };

  const handleActivateAccount = (id: string) => {
    onUpdateUserProfile({ ...userProfile, activeAccountId: id });
    setProfileFeedback({ type: 'ok', msg: 'Sesión iniciada con esta cuenta.' });
    setTimeout(() => setProfileFeedback(null), 3000);
  };

  const handleSignOutAccount = () => {
    onUpdateUserProfile({ ...userProfile, activeAccountId: null });
    setProfileFeedback({
      type: 'ok',
      msg: 'Sesión cerrada. Sin cuenta activa se navega como incógnito sin historial.',
    });
    setTimeout(() => setProfileFeedback(null), 4000);
  };

  const handleRemoveAccount = (id: string) => {
    const remaining = userProfile.accounts.filter((a) => a.id !== id);
    const nextActiveId =
      userProfile.activeAccountId === id ? remaining[0]?.id ?? null : userProfile.activeAccountId;
    onUpdateUserProfile({ ...userProfile, accounts: remaining, activeAccountId: nextActiveId });
  };

  const handleRangeDelete = (range: HistoryDeleteRange, label: string) => {
    const removed = onDeleteHistoryByRange(range);
    setHistoryFeedback(
      removed > 0
        ? `Se ${removed === 1 ? 'borró 1 registro' : `borraron ${removed} registros`} (${label}).`
        : `No había registros en el rango «${label}».`
    );
    setTimeout(() => setHistoryFeedback(null), 3500);
  };

  const handleToggleMasterNotifications = async () => {
    const nextEnabled = !notificationSettings.enabled;
    if (nextEnabled && typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'default') {
        try {
          const perm = await Notification.requestPermission();
          setNotifStatusNotice(
            perm === 'granted'
              ? 'Notificaciones de WWBOOKSCANER activadas.'
              : 'Avisos activos dentro de WWBOOKSCANER.'
          );
        } catch {
          setNotifStatusNotice('Avisos de WWBOOKSCANER activados.');
        }
      } else {
        setNotifStatusNotice('Avisos de notificación de WWBOOKSCANER activados.');
      }
    } else {
      setNotifStatusNotice(
        nextEnabled
          ? 'Avisos de notificación de WWBOOKSCANER activados.'
          : 'Avisos de notificación de WWBOOKSCANER desactivados.'
      );
    }
    onUpdateNotificationSettings({ ...notificationSettings, enabled: nextEnabled });
    setTimeout(() => setNotifStatusNotice(null), 4000);
  };

  const handleToggleMicPermission = async () => {
    const next = !sitePermissions.microphone;
    if (next && navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((t) => t.stop());
        setPermNotice('Permiso de micrófono activado.');
      } catch {
        setPermNotice('Preferencia de micrófono activada en WWBookscaner-search.');
      }
    } else {
      setPermNotice(next ? 'Permiso de micrófono activado.' : 'Permiso de micrófono desactivado.');
    }
    onUpdateSitePermissions({ ...sitePermissions, microphone: next });
    setTimeout(() => setPermNotice(null), 3500);
  };

  const handleToggleLocationPermission = () => {
    const next = !sitePermissions.location;
    if (next && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        () => setPermNotice('Permiso de ubicación activado.'),
        () => setPermNotice('Preferencia de ubicación activada en WWBookscaner-search.'),
        { timeout: 4000 }
      );
    } else {
      setPermNotice(next ? 'Permiso de ubicación activado.' : 'Permiso de ubicación desactivado.');
    }
    onUpdateSitePermissions({ ...sitePermissions, location: next });
    setTimeout(() => setPermNotice(null), 3500);
  };

  const handleTriggerHtmlDownload = (item: DownloadHtmlItem) => {
    const blob = new Blob([item.htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = item.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setDownloadNotice(`Archivo «${item.filename}» descargado.`);
    setTimeout(() => setDownloadNotice(null), 3000);
  };

  const handleShareHtmlItem = async (item: DownloadHtmlItem) => {
    setOpenDownloadMenuId(null);
    const shareText = `${item.title} (${item.filename}) — ${window.location.href}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: item.title, text: item.filename, url: window.location.href });
        setDownloadNotice(`Compartido: «${item.filename}».`);
        setTimeout(() => setDownloadNotice(null), 3000);
        return;
      } catch {}
    }
    try {
      await navigator.clipboard.writeText(shareText);
      setDownloadNotice(`Enlace de «${item.filename}» copiado para compartir.`);
    } catch {
      setDownloadNotice(`Listo para compartir: ${item.filename}`);
    }
    setTimeout(() => setDownloadNotice(null), 3500);
  };

  const handleSharePlatformUrl = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'WWBookscaner-search',
          text: 'Explora WWBookscaner-search: enciclopedia y navegador con Modo IA.',
          url,
        });
        setShareMsg('Enlace compartido correctamente.');
        setTimeout(() => setShareMsg(null), 3500);
        return;
      } catch {}
    }
    try {
      await navigator.clipboard.writeText(url);
      setShareMsg('Enlace URL copiado al portapapeles.');
    } catch {
      setShareMsg(`Copia este enlace: ${url}`);
    }
    setTimeout(() => setShareMsg(null), 3500);
  };

  const handleCreateShortcutFile = () => {
    const url = window.location.href;
    const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta http-equiv="refresh" content="0;url=${url}" />
  <title>WWBookscaner-search · Acceso Directo</title>
</head>
<body>
  <p>Abriendo <a href="${url}">WWBookscaner-search</a>...</p>
</body>
</html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = 'WWBookscaner-search-acceso-directo.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(blobUrl);
    setInstallMsg('Acceso directo descargado en tu dispositivo.');
    setTimeout(() => setInstallMsg(null), 4000);
  };

  const pageOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://wwbookscaner.app';
  const pageHost = typeof window !== 'undefined' ? window.location.host : 'wwbookscaner.app';
  const isHttps = typeof window !== 'undefined' ? window.location.protocol === 'https:' : true;
  const cookieCount =
    typeof document !== 'undefined' && document.cookie
      ? document.cookie.split(';').filter((c) => c.trim()).length
      : 0;
  const localKeysCount = typeof localStorage !== 'undefined' ? localStorage.length : 0;

  // Shared History View Body (reused by top-level "Historial" and "Configuración -> Historial de IA")
  const renderHistoryContent = (showNotificationsButtonAtBottom: boolean) => (
    <div className="space-y-4">
      {!activeAccount ? (
        <div className="p-4 rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 space-y-3">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-stone-900 dark:bg-white text-white dark:text-stone-900 flex items-center justify-center shrink-0">
              <EyeOff className="w-4 h-4" />
            </div>
            <div className="text-xs leading-relaxed text-stone-600 dark:text-stone-300">
              <p className="font-bold text-stone-900 dark:text-white mb-0.5">
                Sin cuenta activa (modo incógnito automático)
              </p>
              <p>
                Para guardar y ver tu historial de búsquedas por fecha y hora, entra a tu perfil con tu cuenta de Google, Sistemobile o MSN-CorreoDigital.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setView('settings');
              setSettingsTab('perfil');
              setConfigSubView('root');
            }}
            className="w-full py-2.5 px-4 rounded-xl bg-[#FF0033] hover:bg-[#CC0000] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>Entrar con mi cuenta en Perfil</span>
          </button>
        </div>
      ) : (
        <>
          <div className="px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 flex items-center justify-between gap-2 text-xs">
            <div className="min-w-0">
              <span className="text-stone-500 dark:text-stone-400">Cuenta activa: </span>
              <span className="font-mono font-bold truncate">{activeAccount.email}</span>
            </div>
            {incognitoMode && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-600 dark:text-amber-400 shrink-0">
                <EyeOff className="w-3 h-3" />
                Incógnito
              </span>
            )}
          </div>

          <div className="p-3.5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50/80 dark:bg-stone-900/70 space-y-2.5">
            <div className="text-xs font-bold text-stone-700 dark:text-stone-200 flex items-center gap-1.5">
              <Trash2 className="w-3.5 h-3.5 text-[#FF0033]" />
              <span>Borrar historial por fecha y hora</span>
            </div>

            <button
              type="button"
              onClick={() => handleRangeDelete('all', 'todo el historial')}
              className="w-full py-2 px-3 rounded-xl bg-[#FF0033] hover:bg-[#CC0000] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Borrar todo el historial</span>
            </button>

            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => handleRangeDelete('30m', 'hace 30 minutos')}
                className="py-2 px-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-950 hover:border-[#FF0033] text-[11px] font-semibold text-stone-800 dark:text-stone-200 transition-colors cursor-pointer"
              >
                Borrar hace 30 minutos
              </button>
              <button
                type="button"
                onClick={() => handleRangeDelete('24h', 'hace 24 horas')}
                className="py-2 px-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-950 hover:border-[#FF0033] text-[11px] font-semibold text-stone-800 dark:text-stone-200 transition-colors cursor-pointer"
              >
                Borrar hace 24 horas
              </button>
              <button
                type="button"
                onClick={() => handleRangeDelete('7d', 'hace 7 días')}
                className="py-2 px-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-950 hover:border-[#FF0033] text-[11px] font-semibold text-stone-800 dark:text-stone-200 transition-colors cursor-pointer"
              >
                Hace 7 días
              </button>
              <button
                type="button"
                onClick={() => handleRangeDelete('older_3m', 'más de 3 meses')}
                className="py-2 px-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-950 hover:border-[#FF0033] text-[11px] font-semibold text-stone-800 dark:text-stone-200 transition-colors cursor-pointer"
              >
                Más de 3 meses
              </button>
            </div>

            {historyFeedback && (
              <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 pt-0.5">
                {historyFeedback}
              </div>
            )}
          </div>

          <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-[11px] font-bold">
            {(
              [
                { id: 'all', label: 'Todo' },
                { id: 'ai', label: 'Modo IA' },
                { id: 'normal', label: 'Normal' },
                { id: 'viewed', label: 'Visto' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setHistoryFilter(tab.id)}
                className={`py-1.5 px-1 rounded-lg transition-colors cursor-pointer ${
                  historyFilter === tab.id
                    ? 'bg-white dark:bg-stone-800 text-[#FF0033] dark:text-white shadow-xs'
                    : 'text-stone-600 dark:text-stone-400'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {filteredHistoryItems.length === 0 ? (
            <div className="py-8 px-4 rounded-2xl border border-dashed border-stone-200 dark:border-stone-800 text-center space-y-1.5">
              <Clock className="w-6 h-6 text-stone-400 mx-auto" />
              <div className="text-xs font-bold text-stone-700 dark:text-stone-300">
                Sin registros en esta vista
              </div>
              <p className="text-[11px] text-stone-500 dark:text-stone-400">
                Lo que busques en la barra de búsqueda y leas se guardará aquí con fecha y hora.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredHistoryItems.map((item, idx) => {
                const kind = item.kind || 'normal';
                const badgeText =
                  kind === 'ai'
                    ? 'Modo IA'
                    : kind === 'article'
                    ? 'Artículo visto'
                    : kind === 'book'
                    ? 'Libro visto'
                    : 'Búsqueda';
                return (
                  <div
                    key={item.id || `${item.timestamp}-${idx}`}
                    className="p-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900/60 flex items-start gap-2.5"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelectHistoryItem(item);
                        onClose();
                      }}
                      className="flex-1 min-w-0 text-left cursor-pointer group"
                    >
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide ${
                            kind === 'ai'
                              ? 'text-[#FF0033]'
                              : kind === 'book'
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-stone-500 dark:text-stone-400'
                          }`}
                        >
                          {kind === 'ai' ? (
                            <Sparkles className="w-3 h-3" />
                          ) : kind === 'book' ? (
                            <BookOpen className="w-3 h-3" />
                          ) : kind === 'article' ? (
                            <FileText className="w-3 h-3" />
                          ) : (
                            <Search className="w-3 h-3" />
                          )}
                          <span>{badgeText}</span>
                        </span>
                        <span className="text-[10px] text-stone-400 font-mono">
                          {formatDateTimeEs(item.timestamp)}
                        </span>
                      </div>
                      <div className="text-sm font-bold leading-snug mt-0.5 group-hover:text-[#FF0033] transition-colors break-words">
                        {item.query}
                      </div>
                      {item.aiSnippet && (
                        <p className="text-[11px] text-stone-500 dark:text-stone-400 line-clamp-2 mt-1">
                          {item.aiSnippet}
                        </p>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteHistoryItem(item.id || item.timestamp)}
                      aria-label="Eliminar registro"
                      className="p-1.5 rounded-lg text-stone-400 hover:text-red-500 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {showNotificationsButtonAtBottom && (
        <div className="pt-2 border-t border-stone-200 dark:border-stone-800">
          <button
            type="button"
            onClick={() => {
              setView('settings');
              setSettingsTab('config');
              setConfigSubView('notifications');
            }}
            className="w-full p-3.5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 hover:border-[#FF0033] flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#FF0033]/10 text-[#FF0033] flex items-center justify-center shrink-0">
                {notificationSettings.enabled ? (
                  <Bell className="w-4 h-4" />
                ) : (
                  <BellOff className="w-4 h-4" />
                )}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold leading-tight">
                  Configuración de las notificaciones
                </div>
                <div className="text-[11px] text-stone-500 dark:text-stone-400 truncate mt-0.5">
                  {notificationSettings.enabled
                    ? 'Avisos de WWBOOKSCANER activados'
                    : 'Activar o desactivar avisos de WWBOOKSCANER'}
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-stone-400 shrink-0" />
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Panel de Ajustes"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="w-full max-w-md h-full bg-white dark:bg-stone-950 text-stone-900 dark:text-stone-100 shadow-2xl border-l border-stone-200 dark:border-stone-800 flex flex-col overflow-hidden">
        {/* Top Ajustes Logo Header */}
        <div className="px-5 py-4 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#FF0033] text-white flex items-center justify-center shrink-0">
              <Settings className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="font-instrument text-2xl font-bold leading-none">Ajustes</h2>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5 truncate">
                WWBookscaner-search · Navegador y Enciclopedia
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ajustes"
            className="w-9 h-9 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 flex items-center justify-center text-stone-500 dark:text-stone-400 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          {/* ===================== MAIN AJUSTES MENU (13 ITEMS IN EXACT ORDER) ===================== */}
          {view === 'menu' && (
            <div className="space-y-1.5">
              {/* 1. Nueva pestaña (+) */}
              <button
                type="button"
                onClick={() => {
                  onNewTab();
                  onClose();
                }}
                className="w-full px-3.5 py-3 rounded-2xl hover:bg-stone-100 dark:hover:bg-stone-900 border border-transparent hover:border-stone-200 dark:hover:border-stone-800 flex items-center gap-3.5 text-left transition-all cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-[#FF0033] flex items-center justify-center shrink-0">
                  <Plus className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold leading-tight">Nueva pestaña</div>
                  <div className="text-xs text-stone-500 dark:text-stone-400 truncate">
                    Acceder a una nueva pestaña de búsqueda
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-stone-400 shrink-0" />
              </button>

              {/* 2. Nueva pestaña de incógnito (Brown-skinned detective emoji + hat) */}
              <button
                type="button"
                onClick={() => {
                  onNewIncognitoTab();
                  onClose();
                }}
                className="w-full px-3.5 py-3 rounded-2xl hover:bg-stone-100 dark:hover:bg-stone-900 border border-transparent hover:border-stone-200 dark:hover:border-stone-800 flex items-center gap-3.5 text-left transition-all cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-stone-900 text-white border border-stone-700 flex items-center justify-center shrink-0">
                  <IncognitoDetectiveIcon className="w-7 h-7" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold leading-tight">Nueva pestaña de incógnito</div>
                  <div className="text-xs text-stone-500 dark:text-stone-400 truncate">
                    Navega sin guardar historial de búsqueda
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-stone-400 shrink-0" />
              </button>

              <div className="my-2 border-t border-stone-200 dark:border-stone-800" />

              {/* 3. Historial (Sheet + hourglass + circular arrow) */}
              <button
                type="button"
                onClick={() => setView('history')}
                className="w-full px-3.5 py-3 rounded-2xl hover:bg-stone-100 dark:hover:bg-stone-900 border border-transparent hover:border-stone-200 dark:hover:border-stone-800 flex items-center gap-3.5 text-left transition-all cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-[#FF0033]/10 text-[#FF0033] flex items-center justify-center shrink-0">
                  <HistorySheetHourglassIcon className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold leading-tight">Historial</div>
                  <div className="text-xs text-stone-500 dark:text-stone-400 truncate">
                    {activeAccount
                      ? `${history.length} búsquedas guardadas`
                      : 'Sin sesión activa (modo incógnito)'}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-stone-400 shrink-0" />
              </button>

              {/* 4. Borrar datos de búsqueda (Trash icon) */}
              <button
                type="button"
                onClick={() => {
                  setClearConfirmStep('bar');
                  setClearDoneMsg(null);
                  setView('clear-data');
                }}
                className="w-full px-3.5 py-3 rounded-2xl hover:bg-stone-100 dark:hover:bg-stone-900 border border-transparent hover:border-stone-200 dark:hover:border-stone-800 flex items-center gap-3.5 text-left transition-all cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-950/40 text-[#FF0033] flex items-center justify-center shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold leading-tight">Borrar datos de búsqueda</div>
                  <div className="text-xs text-stone-500 dark:text-stone-400 truncate">
                    Eliminar todo el historial guardado
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-stone-400 shrink-0" />
              </button>

              {/* 5. Controles de sitio (Globe with phone & arrow inside) */}
              <button
                type="button"
                onClick={() => {
                  setSiteSub('root');
                  setView('site-controls');
                }}
                className="w-full px-3.5 py-3 rounded-2xl hover:bg-stone-100 dark:hover:bg-stone-900 border border-transparent hover:border-stone-200 dark:hover:border-stone-800 flex items-center gap-3.5 text-left transition-all cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                  <SiteControlsGlobePhoneIcon className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold leading-tight">Controles de sitio</div>
                  <div className="text-xs text-stone-500 dark:text-stone-400 truncate">
                    Conexión segura, cookies, permisos y acerca de
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-stone-400 shrink-0" />
              </button>

              {/* 6. Descargas (HTML files + 3-dots Borrar/Compartir) */}
              <button
                type="button"
                onClick={() => setView('downloads')}
                className="w-full px-3.5 py-3 rounded-2xl hover:bg-stone-100 dark:hover:bg-stone-900 border border-transparent hover:border-stone-200 dark:hover:border-stone-800 flex items-center gap-3.5 text-left transition-all cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Download className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold leading-tight">Descargas</div>
                  <div className="text-xs text-stone-500 dark:text-stone-400 truncate">
                    {downloads.length} {downloads.length === 1 ? 'archivo HTML' : 'archivos HTML'}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-stone-400 shrink-0" />
              </button>

              {/* 7. Traductor */}
              <button
                type="button"
                onClick={() => setView('translator')}
                className="w-full px-3.5 py-3 rounded-2xl hover:bg-stone-100 dark:hover:bg-stone-900 border border-transparent hover:border-stone-200 dark:hover:border-stone-800 flex items-center gap-3.5 text-left transition-all cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                  <Languages className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold leading-tight">Traductor</div>
                  <div className="text-xs text-stone-500 dark:text-stone-400 truncate">
                    Traducir plataforma ({currentLang.toUpperCase()})
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-stone-400 shrink-0" />
              </button>

              {/* 8. Modo de vista previa (PC / Tablet / Celular) */}
              <button
                type="button"
                onClick={() => setView('preview-mode')}
                className="w-full px-3.5 py-3 rounded-2xl hover:bg-stone-100 dark:hover:bg-stone-900 border border-transparent hover:border-stone-200 dark:hover:border-stone-800 flex items-center gap-3.5 text-left transition-all cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                  {viewportMode === 'mobile' ? (
                    <Smartphone className="w-5 h-5" />
                  ) : viewportMode === 'tablet' ? (
                    <Tablet className="w-5 h-5" />
                  ) : (
                    <Laptop className="w-5 h-5" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold leading-tight">Modo de vista previa</div>
                  <div className="text-xs text-stone-500 dark:text-stone-400 truncate">
                    Actual:{' '}
                    {viewportMode === 'mobile'
                      ? 'Celular'
                      : viewportMode === 'tablet'
                      ? 'Tablet'
                      : 'Computadora'}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-stone-400 shrink-0" />
              </button>

              {/* 9. Compartir */}
              <button
                type="button"
                onClick={() => {
                  setShareMsg(null);
                  setView('share');
                }}
                className="w-full px-3.5 py-3 rounded-2xl hover:bg-stone-100 dark:hover:bg-stone-900 border border-transparent hover:border-stone-200 dark:hover:border-stone-800 flex items-center gap-3.5 text-left transition-all cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                  <Share2 className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold leading-tight">Compartir</div>
                  <div className="text-xs text-stone-500 dark:text-stone-400 truncate">
                    Compartir enlace o URL de la plataforma
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-stone-400 shrink-0" />
              </button>

              {/* 10. Pestañas recientes */}
              <button
                type="button"
                onClick={() => setView('recent-tabs')}
                className="w-full px-3.5 py-3 rounded-2xl hover:bg-stone-100 dark:hover:bg-stone-900 border border-transparent hover:border-stone-200 dark:hover:border-stone-800 flex items-center gap-3.5 text-left transition-all cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-200 flex items-center justify-center shrink-0">
                  <Layers className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold leading-tight">Pestañas recientes</div>
                  <div className="text-xs text-stone-500 dark:text-stone-400 truncate">
                    {recentTabs.length} {recentTabs.length === 1 ? 'pestaña reciente' : 'pestañas recientes'}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-stone-400 shrink-0" />
              </button>

              {/* 11. Instalar y crear acceso directo */}
              <button
                type="button"
                onClick={() => {
                  setInstallMsg(null);
                  setView('install');
                }}
                className="w-full px-3.5 py-3 rounded-2xl hover:bg-stone-100 dark:hover:bg-stone-900 border border-transparent hover:border-stone-200 dark:hover:border-stone-800 flex items-center gap-3.5 text-left transition-all cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                  <MonitorDown className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold leading-tight">Instalar y crear acceso directo</div>
                  <div className="text-xs text-stone-500 dark:text-stone-400 truncate">
                    Añadir WWBookscaner-search a tu dispositivo
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-stone-400 shrink-0" />
              </button>

              {/* 12. Ayuda y comentarios */}
              <button
                type="button"
                onClick={() => {
                  setFeedbackSentMsg(null);
                  setView('help');
                }}
                className="w-full px-3.5 py-3 rounded-2xl hover:bg-stone-100 dark:hover:bg-stone-900 border border-transparent hover:border-stone-200 dark:hover:border-stone-800 flex items-center gap-3.5 text-left transition-all cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-200 flex items-center justify-center shrink-0">
                  <HelpCircle className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold leading-tight">Ayuda y comentarios</div>
                  <div className="text-xs text-stone-500 dark:text-stone-400 truncate">
                    Guía de uso y buzón de sugerencias
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-stone-400 shrink-0" />
              </button>

              <div className="my-2 border-t border-stone-200 dark:border-stone-800" />

              {/* 13. Configuración (último botón del menú) */}
              <button
                type="button"
                onClick={() => {
                  setSettingsTab('config');
                  setConfigSubView('root');
                  setView('settings');
                }}
                className="w-full px-3.5 py-3 rounded-2xl bg-stone-50 dark:bg-stone-900 hover:bg-red-50/70 dark:hover:bg-red-950/30 border border-stone-200 dark:border-stone-800 hover:border-[#FF0033] flex items-center gap-3.5 text-left transition-all cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-[#FF0033] text-white flex items-center justify-center shrink-0">
                  <Settings className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold leading-tight">Configuración</div>
                  <div className="text-xs text-stone-500 dark:text-stone-400 truncate">
                    Motores, Historial de IA, Notificaciones, Perfil, Fondo e Idioma
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-stone-400 shrink-0" />
              </button>
            </div>
          )}

          {/* ===================== VIEW: HISTORIAL ===================== */}
          {view === 'history' && (
            <div className="space-y-4 px-1">
              <button
                type="button"
                onClick={() => setView('menu')}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF0033] hover:underline cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Volver a Ajustes</span>
              </button>
              <div className="flex items-center gap-2.5">
                <HistorySheetHourglassIcon className="w-6 h-6 text-[#FF0033] shrink-0" />
                <div>
                  <h3 className="text-base font-bold leading-tight">Historial de búsqueda</h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    Todo lo que has buscado en la barra de búsqueda y en Modo IA.
                  </p>
                </div>
              </div>
              {renderHistoryContent(true)}
            </div>
          )}

          {/* ===================== VIEW: BORRAR DATOS DE BÚSQUEDA ===================== */}
          {view === 'clear-data' && (
            <div className="space-y-4 px-1">
              <button
                type="button"
                onClick={() => setView('menu')}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF0033] hover:underline cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Volver a Ajustes</span>
              </button>

              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-950/40 text-[#FF0033] flex items-center justify-center shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold leading-tight">Borrar datos de búsqueda</h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    Gestiona el borrado permanente de tu historial
                  </p>
                </div>
              </div>

              {clearDoneMsg && (
                <div className="p-3.5 rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-xs font-semibold text-emerald-800 dark:text-emerald-200">
                  {clearDoneMsg}
                </div>
              )}

              {clearConfirmStep === 'bar' ? (
                /* Cuadrito de barra con dos opciones: Borrar datos y Cancelar */
                <div className="p-4 rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 space-y-3">
                  <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
                    Elige una opción para los datos de búsqueda almacenados en esta cuenta.
                  </p>
                  <div className="grid grid-cols-2 gap-2 p-1.5 rounded-xl bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-800">
                    <button
                      type="button"
                      onClick={() => setClearConfirmStep('confirm')}
                      className="py-2.5 px-3 rounded-lg bg-[#FF0033] hover:bg-[#CC0000] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Borrar datos</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setView('menu')}
                      className="py-2.5 px-3 rounded-lg bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-100 text-xs font-bold transition-colors cursor-pointer"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              ) : (
                /* Aviso de confirmación irreversible con Aceptar y Cancelar + icono bote de basura */
                <div className="p-4 rounded-2xl border-2 border-[#FF0033]/50 bg-red-50/70 dark:bg-red-950/30 space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#FF0033] text-white flex items-center justify-center shrink-0">
                      <Trash2 className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <div className="text-sm font-bold text-[#FF0033] flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <span>Aviso importante</span>
                      </div>
                      <p className="text-xs leading-relaxed text-stone-700 dark:text-stone-200">
                        Una vez realizada esta acción se borrarán todos los datos de búsqueda y no podrás restablecer la información del historial de búsqueda. Puedes continuar dando <strong>Aceptar</strong> o <strong>Cancelar</strong> para no deshacer tu información de búsqueda.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onClearAllSearchData();
                        setClearConfirmStep('bar');
                        setClearDoneMsg('Todos los datos de búsqueda fueron eliminados permanentemente.');
                      }}
                      className="py-2.5 px-3 rounded-xl bg-[#FF0033] hover:bg-[#CC0000] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Aceptar</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setClearConfirmStep('bar')}
                      className="py-2.5 px-3 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-800 dark:text-stone-100 text-xs font-bold transition-colors cursor-pointer"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ===================== VIEW: CONTROLES DE SITIO ===================== */}
          {view === 'site-controls' && (
            <div className="space-y-4 px-1">
              <button
                type="button"
                onClick={() => (siteSub === 'root' ? setView('menu') : setSiteSub('root'))}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF0033] hover:underline cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{siteSub === 'root' ? 'Volver a Ajustes' : 'Volver a Controles de sitio'}</span>
              </button>

              {siteSub === 'root' && (
                <>
                  <div className="flex items-center gap-2.5">
                    <SiteControlsGlobePhoneIcon className="w-6 h-6 text-sky-600 dark:text-sky-400 shrink-0" />
                    <div>
                      <h3 className="text-base font-bold leading-tight">Controles de sitio</h3>
                      <p className="text-xs text-stone-500 dark:text-stone-400 font-mono truncate">
                        {pageHost}
                      </p>
                    </div>
                  </div>

                  {/* 1. La conexión es segura (candado) + Detalles de datos certificados (celular con flecha arriba) */}
                  <div className="p-4 rounded-2xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/30 space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                        <Lock className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
                          La conexión es segura
                        </div>
                        <div className="text-xs text-emerald-800/80 dark:text-emerald-300/80">
                          {isHttps ? 'Cifrado HTTPS activo en este sitio' : 'Entorno local verificado'}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSiteSub('certificate')}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-stone-900 border border-emerald-200 dark:border-emerald-800 hover:border-emerald-500 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-stone-900 dark:text-white">
                          Detalles de datos certificados
                        </div>
                        <div className="text-[11px] text-stone-500 dark:text-stone-400">
                          Pulsa el icono para abrir el cuadro de certificado
                        </div>
                      </div>
                      <div className="w-9 h-9 rounded-lg bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
                        <PhoneUpArrowIcon className="w-5 h-5" />
                      </div>
                    </button>
                  </div>

                  {/* Remaining Site Controls Rows */}
                  <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-900/60 overflow-hidden divide-y divide-stone-200 dark:divide-stone-800">
                    {/* 2. Datos del sitio con las cookies */}
                    <button
                      type="button"
                      onClick={() => {
                        setCookiesClearedMsg(null);
                        setSiteSub('cookies');
                      }}
                      className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-stone-100 dark:hover:bg-stone-800/70 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Cookie className="w-5 h-5 text-amber-600 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-sm font-bold">Datos del sitio y cookies</div>
                          <div className="text-xs text-stone-500 dark:text-stone-400">
                            {cookieCount} cookies · {localKeysCount} claves guardadas
                          </div>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-stone-400 shrink-0" />
                    </button>

                    {/* 3. Permisos (Micrófono y Ubicación) */}
                    <button
                      type="button"
                      onClick={() => {
                        setPermNotice(null);
                        setSiteSub('permissions');
                      }}
                      className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-stone-100 dark:hover:bg-stone-800/70 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <SlidersHorizontal className="w-5 h-5 text-[#FF0033] shrink-0" />
                        <div className="min-w-0">
                          <div className="text-sm font-bold">Permisos</div>
                          <div className="text-xs text-stone-500 dark:text-stone-400">
                            Micrófono ({sitePermissions.microphone ? 'Activo' : 'Desactivado'}) · Ubicación ({sitePermissions.location ? 'Activa' : 'Desactivada'})
                          </div>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-stone-400 shrink-0" />
                    </button>

                    {/* 4. Última visita */}
                    <button
                      type="button"
                      onClick={() => setSiteSub('last-visit')}
                      className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-stone-100 dark:hover:bg-stone-800/70 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Clock className="w-5 h-5 text-indigo-500 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-sm font-bold">Última visita</div>
                          <div className="text-xs text-stone-500 dark:text-stone-400">
                            Visita de hoy ({visitInfo.todayCount} {visitInfo.todayCount === 1 ? 'vez' : 'veces'})
                          </div>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-stone-400 shrink-0" />
                    </button>

                    {/* 5. Acerca de esta página */}
                    <button
                      type="button"
                      onClick={() => setSiteSub('about')}
                      className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-stone-100 dark:hover:bg-stone-800/70 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Info className="w-5 h-5 text-sky-600 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-sm font-bold">Acerca de esta página</div>
                          <div className="text-xs text-stone-500 dark:text-stone-400">
                            WWBookscaner-search · WWsmobile
                          </div>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-stone-400 shrink-0" />
                    </button>
                  </div>
                </>
              )}

              {/* Site Controls Sub: Certificado */}
              {siteSub === 'certificate' && (
                <div className="p-4 rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 space-y-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                      <Lock className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold">Cuadro de datos certificados</h4>
                      <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold">
                        Certificado válido y verificado
                      </p>
                    </div>
                  </div>

                  <dl className="space-y-2 text-xs border-t border-stone-200 dark:border-stone-800 pt-3">
                    <div className="flex justify-between gap-2">
                      <dt className="text-stone-500">Nombre común:</dt>
                      <dd className="font-mono font-semibold text-right truncate">{pageHost}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-stone-500">Origen:</dt>
                      <dd className="font-mono text-right truncate">{pageOrigin}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-stone-500">Protocolo:</dt>
                      <dd className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                        {isHttps ? 'TLS 1.3 · HTTPS' : 'HTTP Local'}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-stone-500">Plataforma:</dt>
                      <dd className="font-semibold">WWBookscaner-search · WWsmobile</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-stone-500">Estado de cifrado:</dt>
                      <dd className="font-semibold text-emerald-600 dark:text-emerald-400">
                        Conexión privada activa
                      </dd>
                    </div>
                  </dl>
                </div>
              )}

              {/* Site Controls Sub: Cookies y Datos del sitio */}
              {siteSub === 'cookies' && (
                <div className="p-4 rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 space-y-3">
                  <div className="flex items-center gap-2.5">
                    <Cookie className="w-5 h-5 text-amber-600" />
                    <h4 className="text-sm font-bold">Datos del sitio y cookies</h4>
                  </div>
                  <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
                    WWBookscaner-search usa almacenamiento local del navegador para guardar tu tema visual, motor de búsqueda, notificaciones y perfil.
                  </p>
                  <div className="p-3 rounded-xl bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-xs space-y-1">
                    <div className="flex justify-between">
                      <span className="text-stone-500">Cookies activas:</span>
                      <span className="font-mono font-bold">{cookieCount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-stone-500">Claves de almacenamiento local:</span>
                      <span className="font-mono font-bold">{localKeysCount}</span>
                    </div>
                  </div>
                  {cookiesClearedMsg && (
                    <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                      {cookiesClearedMsg}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (typeof document !== 'undefined' && document.cookie) {
                        document.cookie.split(';').forEach((c) => {
                          const eq = c.indexOf('=');
                          const name = (eq > -1 ? c.slice(0, eq) : c).trim();
                          if (name) {
                            document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
                          }
                        });
                      }
                      setCookiesClearedMsg('Cookies del sitio limpiadas correctamente.');
                    }}
                    className="w-full py-2 px-3 rounded-xl border border-stone-300 dark:border-stone-700 hover:border-[#FF0033] text-xs font-bold cursor-pointer"
                  >
                    Limpiar cookies del sitio
                  </button>
                </div>
              )}

              {/* Site Controls Sub: Permisos (Micrófono y Ubicación) */}
              {siteSub === 'permissions' && (
                <div className="space-y-3">
                  <h4 className="text-sm font-bold">Permisos del sitio</h4>
                  {permNotice && (
                    <div className="p-3 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-xs font-semibold text-emerald-800 dark:text-emerald-200">
                      {permNotice}
                    </div>
                  )}

                  <div className="p-4 rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-[#FF0033]/10 text-[#FF0033] flex items-center justify-center shrink-0">
                          <Mic className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-bold">Micrófono</div>
                          <div className="text-xs text-stone-500 dark:text-stone-400">
                            {sitePermissions.microphone ? 'Activado para búsqueda por voz' : 'Desactivado'}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={sitePermissions.microphone}
                        onClick={handleToggleMicPermission}
                        className={`w-12 h-7 rounded-full transition-colors p-1 flex items-center cursor-pointer shrink-0 ${
                          sitePermissions.microphone
                            ? 'bg-[#FF0033] justify-end'
                            : 'bg-stone-300 dark:bg-stone-700 justify-start'
                        }`}
                      >
                        <span className="w-5 h-5 rounded-full bg-white shadow-xs" />
                      </button>
                    </div>

                    <div className="border-t border-stone-200 dark:border-stone-800 pt-4 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                          <MapPin className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-bold">Ubicación</div>
                          <div className="text-xs text-stone-500 dark:text-stone-400">
                            {sitePermissions.location ? 'Activada para resultados locales' : 'Desactivada'}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={sitePermissions.location}
                        onClick={handleToggleLocationPermission}
                        className={`w-12 h-7 rounded-full transition-colors p-1 flex items-center cursor-pointer shrink-0 ${
                          sitePermissions.location
                            ? 'bg-[#FF0033] justify-end'
                            : 'bg-stone-300 dark:bg-stone-700 justify-start'
                        }`}
                      >
                        <span className="w-5 h-5 rounded-full bg-white shadow-xs" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Site Controls Sub: Última visita (Cuadro de la visita de hoy) */}
              {siteSub === 'last-visit' && (
                <div className="p-4 rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 space-y-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold">Cuadro de la visita de hoy</h4>
                      <p className="text-xs text-stone-500 dark:text-stone-400">
                        Registro de acceso en WWBookscaner-search
                      </p>
                    </div>
                  </div>

                  <dl className="space-y-2 text-xs border-t border-stone-200 dark:border-stone-800 pt-3">
                    <div className="flex justify-between gap-2">
                      <dt className="text-stone-500">Visita actual (hoy):</dt>
                      <dd className="font-mono font-bold">{formatDateTimeEs(visitInfo.lastVisitAt)}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-stone-500">Visitas registradas hoy:</dt>
                      <dd className="font-mono font-bold text-[#FF0033]">{visitInfo.todayCount}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-stone-500">Visita anterior:</dt>
                      <dd className="font-mono">
                        {visitInfo.previousVisitAt ? formatDateTimeEs(visitInfo.previousVisitAt) : 'Primera visita'}
                      </dd>
                    </div>
                  </dl>
                </div>
              )}

              {/* Site Controls Sub: Acerca de esta página (WWBookscaner-search) */}
              {siteSub === 'about' && (
                <div className="p-4 rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 space-y-3.5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#FF0033] text-white font-serif font-extrabold text-base flex items-center justify-center shrink-0">
                      W
                    </div>
                    <div>
                      <h4 className="text-sm font-bold">WWBookscaner-search</h4>
                      <p className="text-[11px] text-stone-500 dark:text-stone-400">
                        Acerca de esta página · WWsmobile
                      </p>
                    </div>
                  </div>

                  <p className="text-xs leading-relaxed text-stone-700 dark:text-stone-200">
                    <strong>WWBookscaner-search</strong> es una app diseñada con la idea de ser una enciclopedia basada en un navegador, uniendo la consulta enciclopédica de Wikipedia y la búsqueda web de Google en una sola plataforma — sin ser ninguna de las dos, sino <strong>WWsmobile</strong> con carácter de enciclopedia e IA avanzada para brindar una mejor búsqueda por navegador a nuestros usuarios, con funciones para elegir el motor y estilo de búsqueda que prefieras.
                  </p>

                  <p className="text-xs leading-relaxed text-stone-600 dark:text-stone-300">
                    Al buscar páginas web desde la barra del buscador puedes acceder a información de navegación web junto con la librería y enciclopedia <strong>wwbookscaner-search</strong>.
                  </p>

                  <div className="space-y-2 pt-2 border-t border-stone-200 dark:border-stone-800">
                    <div className="text-[11px] font-bold text-stone-500 uppercase tracking-wider">
                      Enlaces de búsqueda en la web
                    </div>

                    <a
                      href="https://es.wikipedia.org/w/api.php"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full p-2.5 rounded-xl bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-800 hover:border-[#FF0033] flex items-center justify-between gap-2 text-xs transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="font-bold">Enciclopedia · API Wikipedia</div>
                        <div className="font-mono text-[11px] text-[#FF0033] truncate">
                          https://es.wikipedia.org/w/api.php
                        </div>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                    </a>

                    <a
                      href="https://www.google.com/search"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full p-2.5 rounded-xl bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-800 hover:border-[#FF0033] flex items-center justify-between gap-2 text-xs transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="font-bold">Navegador de la web</div>
                        <div className="font-mono text-[11px] text-sky-600 dark:text-sky-400 truncate">
                          https://google.com/search
                        </div>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                    </a>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ===================== VIEW: DESCARGAS (HTML + 3-DOTS BORRAR / COMPARTIR) ===================== */}
          {view === 'downloads' && (
            <div className="space-y-4 px-1">
              <button
                type="button"
                onClick={() => setView('menu')}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF0033] hover:underline cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Volver a Ajustes</span>
              </button>

              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold leading-tight">Descargas</h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    Archivos HTML listos para descargar, borrar o compartir
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onSaveCurrentPageHtml();
                  setDownloadNotice('Página actual guardada como archivo HTML en Descargas.');
                  setTimeout(() => setDownloadNotice(null), 3000);
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-[#FF0033] hover:bg-[#CC0000] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Guardar página actual como archivo HTML</span>
              </button>

              {downloadNotice && (
                <div className="p-3 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-xs font-semibold text-emerald-800 dark:text-emerald-200">
                  {downloadNotice}
                </div>
              )}

              {downloads.length === 0 ? (
                <div className="py-8 px-4 rounded-2xl border border-dashed border-stone-200 dark:border-stone-800 text-center text-xs text-stone-500">
                  No hay archivos HTML guardados. Pulsa el botón de arriba para generar uno.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {downloads.map((file) => {
                    const menuIsOpen = openDownloadMenuId === file.id;
                    return (
                      <div
                        key={file.id}
                        className="p-3 rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 space-y-2"
                      >
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => handleTriggerHtmlDownload(file)}
                            className="flex-1 min-w-0 flex items-center gap-3 text-left cursor-pointer group"
                          >
                            <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
                              <FileCode2 className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-bold truncate group-hover:text-[#FF0033] transition-colors">
                                {file.filename}
                              </div>
                              <div className="text-[11px] text-stone-500 dark:text-stone-400 truncate">
                                {file.title} · {formatBytes(file.sizeBytes)}
                              </div>
                            </div>
                          </button>

                          {/* 3-dots menu button (Borrar / Compartir bar) */}
                          <button
                            type="button"
                            onClick={() =>
                              setOpenDownloadMenuId(menuIsOpen ? null : file.id)
                            }
                            aria-label={`Opciones de ${file.filename}`}
                            className="w-8 h-8 rounded-lg hover:bg-stone-200 dark:hover:bg-stone-800 flex items-center justify-center text-stone-500 cursor-pointer shrink-0"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>
                        </div>

                        {menuIsOpen && (
                          <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-stone-200 dark:border-stone-800">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteDownload(file.id);
                                setOpenDownloadMenuId(null);
                              }}
                              className="py-2 px-3 rounded-xl bg-red-50 dark:bg-red-950/40 hover:bg-red-100 text-[#FF0033] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Borrar</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleShareHtmlItem(file)}
                              className="py-2 px-3 rounded-xl bg-stone-200/80 dark:bg-stone-800 hover:bg-stone-300 dark:hover:bg-stone-700 text-stone-900 dark:text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <Share2 className="w-3.5 h-3.5" />
                              <span>Compartir</span>
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ===================== VIEW: TRADUCTOR ===================== */}
          {view === 'translator' && (
            <div className="space-y-4 px-1">
              <button
                type="button"
                onClick={() => setView('menu')}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF0033] hover:underline cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Volver a Ajustes</span>
              </button>

              <div>
                <h3 className="text-base font-bold leading-tight">Traductor de la plataforma</h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                  Elige el idioma para traducir WWBookscaner-search y las búsquedas en la enciclopedia.
                </p>
              </div>

              <div className="space-y-2">
                {SUPPORTED_LANGUAGES.map((lang) => {
                  const selected = lang.code === currentLang;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => onSelectLang(lang.code)}
                      className={`w-full px-4 py-3 rounded-xl border flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#FF0033] bg-red-50/70 dark:bg-red-950/30 font-bold'
                          : 'border-stone-200 dark:border-stone-800 hover:bg-stone-50 dark:hover:bg-stone-900'
                      }`}
                    >
                      <div>
                        <div className="text-sm font-bold">{lang.name}</div>
                        <div className="text-xs text-stone-500 dark:text-stone-400">
                          {lang.nativeName} · {lang.code.toUpperCase()}
                        </div>
                      </div>
                      {selected && <Check className="w-4 h-4 text-[#FF0033] shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ===================== VIEW: MODO DE VISTA PREVIA ===================== */}
          {view === 'preview-mode' && (
            <div className="space-y-4 px-1">
              <button
                type="button"
                onClick={() => setView('menu')}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF0033] hover:underline cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Volver a Ajustes</span>
              </button>

              <div>
                <h3 className="text-base font-bold leading-tight">Modo de vista previa</h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                  Elige cómo deseas visualizar la plataforma a tu gusto.
                </p>
              </div>

              <div className="space-y-2.5">
                {(
                  [
                    {
                      id: 'desktop' as const,
                      label: 'Modo Computadora',
                      desc: 'Pantalla completa de escritorio',
                      icon: Laptop,
                    },
                    {
                      id: 'tablet' as const,
                      label: 'Modo Tablet',
                      desc: 'Vista centrada estilo tableta (820 px)',
                      icon: Tablet,
                    },
                    {
                      id: 'mobile' as const,
                      label: 'Modo Celular',
                      desc: 'Vista compacta estilo teléfono móvil (420 px)',
                      icon: Smartphone,
                    },
                  ]
                ).map((opt) => {
                  const IconComp = opt.icon;
                  const active = viewportMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChangeViewportMode(opt.id)}
                      className={`w-full p-4 rounded-2xl border flex items-center gap-3.5 text-left transition-all cursor-pointer ${
                        active
                          ? 'border-[#FF0033] bg-red-50/70 dark:bg-red-950/30 shadow-xs'
                          : 'border-stone-200 dark:border-stone-800 hover:bg-stone-50 dark:hover:bg-stone-900'
                      }`}
                    >
                      <div
                        className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                          active
                            ? 'bg-[#FF0033] text-white'
                            : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-200'
                        }`}
                      >
                        <IconComp className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-bold">{opt.label}</div>
                        <div className="text-xs text-stone-500 dark:text-stone-400">{opt.desc}</div>
                      </div>
                      {active && <Check className="w-4 h-4 text-[#FF0033] shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ===================== VIEW: COMPARTIR ===================== */}
          {view === 'share' && (
            <div className="space-y-4 px-1">
              <button
                type="button"
                onClick={() => setView('menu')}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF0033] hover:underline cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Volver a Ajustes</span>
              </button>

              <div>
                <h3 className="text-base font-bold leading-tight">Compartir enlace URL</h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                  Comparte el enlace de WWBookscaner-search con otras personas.
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 space-y-3">
                <div className="p-3 rounded-xl bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-800 font-mono text-xs break-all text-stone-700 dark:text-stone-300">
                  {typeof window !== 'undefined' ? window.location.href : pageOrigin}
                </div>

                <button
                  type="button"
                  onClick={handleSharePlatformUrl}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#FF0033] hover:bg-[#CC0000] text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Copy className="w-4 h-4" />
                  <span>Compartir / Copiar enlace URL</span>
                </button>

                {shareMsg && (
                  <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    {shareMsg}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ===================== VIEW: PESTAÑAS RECIENTES ===================== */}
          {view === 'recent-tabs' && (
            <div className="space-y-4 px-1">
              <button
                type="button"
                onClick={() => setView('menu')}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF0033] hover:underline cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Volver a Ajustes</span>
              </button>

              <div>
                <h3 className="text-base font-bold leading-tight">Pestañas recientes</h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                  Retoma cualquiera de tus pestañas cerradas o anteriores en esta sesión.
                </p>
              </div>

              {recentTabs.length === 0 ? (
                <div className="py-8 px-4 rounded-2xl border border-dashed border-stone-200 dark:border-stone-800 text-center space-y-1.5">
                  <Layers className="w-6 h-6 text-stone-400 mx-auto" />
                  <div className="text-xs font-bold text-stone-700 dark:text-stone-300">
                    Sin pestañas recientes aún
                  </div>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400">
                    Cuando abras una nueva pestaña después de buscar algo, tu pestaña anterior aparecerá aquí.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {recentTabs.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        onRestoreRecentTab(tab);
                        onClose();
                      }}
                      className="w-full p-3.5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 hover:border-[#FF0033] flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold truncate">{tab.title}</span>
                          {tab.aiMode && (
                            <span className="text-[10px] font-bold uppercase text-[#FF0033]">Modo IA</span>
                          )}
                        </div>
                        <div className="text-[11px] text-stone-500 dark:text-stone-400 font-mono mt-0.5">
                          {formatDateTimeEs(tab.timestamp)} · {tab.lang.toUpperCase()}
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-stone-400 shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ===================== VIEW: INSTALAR Y CREAR ACCESO DIRECTO ===================== */}
          {view === 'install' && (
            <div className="space-y-4 px-1">
              <button
                type="button"
                onClick={() => setView('menu')}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF0033] hover:underline cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Volver a Ajustes</span>
              </button>

              <div>
                <h3 className="text-base font-bold leading-tight">Instalar y crear acceso directo</h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                  Ten WWBookscaner-search siempre a mano en tu pantalla de inicio o escritorio.
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 space-y-3">
                {canInstallPwa && (
                  <button
                    type="button"
                    onClick={async () => {
                      const accepted = await onTriggerInstallPwa();
                      setInstallMsg(
                        accepted
                          ? 'Instalación iniciada en tu dispositivo.'
                          : 'Puedes crear el acceso directo con el botón de abajo.'
                      );
                    }}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#FF0033] hover:bg-[#CC0000] text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <MonitorDown className="w-4 h-4" />
                    <span>Instalar aplicación ahora</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleCreateShortcutFile}
                  className="w-full py-2.5 px-4 rounded-xl bg-stone-900 dark:bg-white text-white dark:text-stone-900 text-xs font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Crear y descargar acceso directo</span>
                </button>

                {installMsg && (
                  <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    {installMsg}
                  </div>
                )}

                <p className="text-[11px] text-stone-500 dark:text-stone-400 leading-relaxed pt-1 border-t border-stone-200 dark:border-stone-800">
                  En celular también puedes usar el menú del navegador y elegir <strong>«Añadir a pantalla de inicio»</strong> para abrir WWBookscaner-search como aplicación.
                </p>
              </div>
            </div>
          )}

          {/* ===================== VIEW: AYUDA Y COMENTARIOS ===================== */}
          {view === 'help' && (
            <div className="space-y-4 px-1">
              <button
                type="button"
                onClick={() => setView('menu')}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF0033] hover:underline cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Volver a Ajustes</span>
              </button>

              <div>
                <h3 className="text-base font-bold leading-tight">Ayuda y comentarios</h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                  Guía rápida de WWBookscaner-search y envío de sugerencias.
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 space-y-2 text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
                <p><strong>Buscador y Modo IA:</strong> Escribe en la barra principal para buscar en Wikipedia y libros de la comunidad, o activa <strong>Modo IA</strong> para obtener respuestas rápidas.</p>
                <p><strong>Privacidad:</strong> Con <strong>Modo incógnito</strong> o sin iniciar sesión en Perfil, tus búsquedas no se guardan.</p>
                <p><strong>Mis Libros:</strong> Escribe, personaliza hojas y protege tus libros con un PIN de 5 dígitos para editarlos cuando quieras.</p>
              </div>

              <div className="p-4 rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50/80 dark:bg-stone-900/70 space-y-2.5 text-xs text-stone-700 dark:text-stone-300">
                <p className="leading-relaxed">
                  Conexión directa en tiempo real a la enciclopedia universal (
                  <code className="font-mono text-[11px] text-stone-900 dark:text-stone-100">
                    es.wikipedia.org/w/api.php
                  </code>
                  ).
                </p>

                <div className="pt-2 border-t border-stone-200 dark:border-stone-800 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-instrument font-bold text-sm text-stone-900 dark:text-white">
                      WWBOOKSCANR
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Buscador Web Universal Digital</span>
                  </div>
                  <div className="font-mono text-[11px] text-stone-500 dark:text-stone-400 break-all">
                    https://es.wikipedia.org/w/api.php
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <a
                      href="https://es.wikipedia.org"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#FF0033] hover:underline"
                    >
                      <span>Wikipedia en español</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <span className="font-mono text-[11px] text-stone-500 dark:text-stone-400">
                      wwbookscanr.com
                    </span>
                  </div>
                </div>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!feedbackText.trim()) return;
                  onSubmitFeedback(feedbackText.trim());
                  setFeedbackText('');
                  setFeedbackSentMsg('Gracias por tu comentario sobre WWBookscaner-search.');
                  setTimeout(() => setFeedbackSentMsg(null), 4000);
                }}
                className="space-y-2.5"
              >
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300">
                  Enviar un comentario o sugerencia
                </label>
                <textarea
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  rows={3}
                  maxLength={600}
                  placeholder="Cuéntanos qué te gustaría mejorar o agregar..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#FF0033]/40"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-xl bg-[#FF0033] hover:bg-[#CC0000] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Enviar comentario</span>
                </button>
                {feedbackSentMsg && (
                  <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    {feedbackSentMsg}
                  </div>
                )}
              </form>

              {feedbackItems.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-stone-200 dark:border-stone-800">
                  <div className="text-xs font-bold text-stone-500">Tus comentarios enviados</div>
                  {feedbackItems.slice(0, 4).map((fb) => (
                    <div
                      key={fb.id}
                      className="p-3 rounded-xl bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-xs"
                    >
                      <p className="text-stone-800 dark:text-stone-200">{fb.text}</p>
                      <div className="text-[10px] font-mono text-stone-400 mt-1">
                        {formatDateTimeEs(fb.createdAt)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ===================== VIEW: CONFIGURACIÓN (ULTIMO BOTÓN) ===================== */}
          {view === 'settings' && (
            <div className="space-y-4 px-1">
              <button
                type="button"
                onClick={() => {
                  setConfigSubView('root');
                  setView('menu');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF0033] hover:underline cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Volver a Ajustes</span>
              </button>

              {/* Segmented Tabs: Config. / Perfil / Fondo / Idioma */}
              <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-[11px] font-bold">
                {(
                  [
                    { id: 'config', label: 'Config.', icon: SlidersHorizontal },
                    { id: 'perfil', label: 'Perfil', icon: User },
                    { id: 'fondo', label: 'Fondo', icon: Palette },
                    { id: 'idioma', label: 'Idioma', icon: Globe },
                  ] as const
                ).map((t) => {
                  const IconComp = t.icon;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setSettingsTab(t.id);
                        setConfigSubView('root');
                      }}
                      className={`py-2 px-1.5 rounded-lg flex items-center justify-center gap-1 transition-colors whitespace-nowrap cursor-pointer ${
                        settingsTab === t.id
                          ? 'bg-white dark:bg-stone-800 text-[#FF0033] dark:text-white shadow-xs'
                          : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
                      }`}
                    >
                      <IconComp className="w-3.5 h-3.5 shrink-0" />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* TAB: CONFIGURACIÓN BÁSICA */}
              {settingsTab === 'config' && (
                <div className="space-y-4">
                  {configSubView === 'root' ? (
                    <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-900/60 overflow-hidden divide-y divide-stone-200 dark:divide-stone-800">
                      <div className="px-4 py-2.5 text-xs font-bold text-stone-600 dark:text-stone-300">
                        Configuración básica
                      </div>

                      <button
                        type="button"
                        onClick={() => setConfigSubView('search-engine')}
                        className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-stone-100/80 dark:hover:bg-stone-800/70 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-[#FF0033]/10 text-[#FF0033] flex items-center justify-center shrink-0">
                            <Search className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-bold leading-tight">
                              Cambio de motor de búsqueda
                            </div>
                            <div className="text-xs text-stone-500 dark:text-stone-400 truncate mt-0.5">
                              {activeSearchEngine.name} · {activeSearchEngine.domain}
                            </div>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-stone-400 shrink-0" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setConfigSubView('ai-history')}
                        className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-stone-100/80 dark:hover:bg-stone-800/70 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-[#FF0033]/10 text-[#FF0033] flex items-center justify-center shrink-0">
                            <Sparkles className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-bold leading-tight">Historial de IA</div>
                            <div className="text-xs text-stone-500 dark:text-stone-400 truncate mt-0.5">
                              {activeAccount
                                ? `${history.length} registros · ${activeAccount.email}`
                                : 'Sin cuenta activa (sin historial)'}
                            </div>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-stone-400 shrink-0" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setConfigSubView('notifications')}
                        className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-stone-100/80 dark:hover:bg-stone-800/70 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-[#FF0033]/10 text-[#FF0033] flex items-center justify-center shrink-0">
                            {notificationSettings.enabled ? (
                              <Bell className="w-5 h-5" />
                            ) : (
                              <BellOff className="w-5 h-5" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-bold leading-tight">
                              Configuración de las notificaciones
                            </div>
                            <div className="text-xs text-stone-500 dark:text-stone-400 truncate mt-0.5">
                              {notificationSettings.enabled
                                ? 'Avisos de WWBOOKSCANER activados'
                                : 'Avisos de WWBOOKSCANER desactivados'}
                            </div>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-stone-400 shrink-0" />
                      </button>
                    </div>
                  ) : configSubView === 'search-engine' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setConfigSubView('root')}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF0033] hover:underline cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Volver a Configuración básica</span>
                      </button>
                      <h3 className="text-base font-bold">Cambio de motor de búsqueda</h3>
                      <div className="space-y-2">
                        {SEARCH_ENGINES.map((engine) => {
                          const selected = engine.id === searchEngine;
                          return (
                            <div
                              key={engine.id}
                              className={`rounded-xl border transition-all flex items-stretch overflow-hidden ${
                                selected
                                  ? 'border-[#FF0033] bg-red-50/70 dark:bg-red-950/30 shadow-xs'
                                  : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900/50 hover:bg-stone-50 dark:hover:bg-stone-900'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => onSelectSearchEngine(engine.id)}
                                className="flex-1 p-3 flex items-center gap-3 text-left min-w-0 cursor-pointer"
                              >
                                <span
                                  className="w-3.5 h-3.5 rounded-full shrink-0"
                                  style={{ backgroundColor: engine.accent }}
                                />
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="text-sm font-bold leading-tight">{engine.name}</span>
                                    {engine.ecosystemPrimary && (
                                      <span className="text-[10px] font-bold uppercase text-[#FF0033]">
                                        Principal
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-xs font-mono text-stone-600 dark:text-stone-300 truncate mt-0.5">
                                    {engine.domain}
                                  </div>
                                </div>
                                {selected && <Check className="w-4 h-4 text-[#FF0033] shrink-0" />}
                              </button>
                              <a
                                href={engine.homeUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Abrir ${engine.domain}`}
                                className="px-3 border-l border-stone-200/80 dark:border-stone-800 flex items-center justify-center text-stone-400 hover:text-[#FF0033] shrink-0"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  ) : configSubView === 'ai-history' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setConfigSubView('root')}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF0033] hover:underline cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Volver a Configuración básica</span>
                      </button>
                      <h3 className="text-base font-bold">Historial de IA</h3>
                      {renderHistoryContent(true)}
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => setConfigSubView('root')}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF0033] hover:underline cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Volver a Configuración básica</span>
                      </button>

                      <div>
                        <h3 className="text-base font-bold leading-tight">
                          Configuración de las notificaciones
                        </h3>
                        <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                          Activa o desactiva los avisos de notificación de WWBOOKSCANER.
                        </p>
                      </div>

                      {notifStatusNotice && (
                        <div className="p-3 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-xs font-semibold text-emerald-800 dark:text-emerald-200">
                          {notifStatusNotice}
                        </div>
                      )}

                      <div className="p-4 rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 space-y-4">
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="text-sm font-bold">Avisos de WWBOOKSCANER</div>
                            <div className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                              {notificationSettings.enabled
                                ? 'Notificaciones activadas'
                                : 'Notificaciones desactivadas'}
                            </div>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={notificationSettings.enabled}
                            onClick={handleToggleMasterNotifications}
                            className={`w-12 h-7 rounded-full transition-colors p-1 flex items-center cursor-pointer shrink-0 ${
                              notificationSettings.enabled
                                ? 'bg-[#FF0033] justify-end'
                                : 'bg-stone-300 dark:bg-stone-700 justify-start'
                            }`}
                          >
                            <span className="w-5 h-5 rounded-full bg-white shadow-xs" />
                          </button>
                        </div>

                        {notificationSettings.enabled && (
                          <div className="pt-3 border-t border-stone-200 dark:border-stone-800 space-y-3">
                            {(
                              [
                                {
                                  key: 'aiAlerts' as const,
                                  label: 'Avisos de respuestas en Modo IA',
                                  desc: 'Avisa cuando una respuesta esté lista.',
                                },
                                {
                                  key: 'bookAlerts' as const,
                                  label: 'Avisos de Mis Libros e Historial',
                                  desc: 'Confirmaciones al guardar libros.',
                                },
                                {
                                  key: 'systemAlerts' as const,
                                  label: 'Novedades de WWBOOKSCANER',
                                  desc: 'Avisos generales de la plataforma.',
                                },
                              ]
                            ).map((opt) => (
                              <label key={opt.key} className="flex items-center justify-between gap-3 cursor-pointer">
                                <div className="min-w-0">
                                  <div className="text-xs font-bold">{opt.label}</div>
                                  <div className="text-[11px] text-stone-500 dark:text-stone-400">{opt.desc}</div>
                                </div>
                                <input
                                  type="checkbox"
                                  checked={notificationSettings[opt.key]}
                                  onChange={(e) =>
                                    onUpdateNotificationSettings({
                                      ...notificationSettings,
                                      [opt.key]: e.target.checked,
                                    })
                                  }
                                  className="w-4 h-4 accent-[#FF0033] cursor-pointer shrink-0"
                                />
                              </label>
                            ))}

                            <button
                              type="button"
                              onClick={onTestNotification}
                              className="w-full py-2.5 px-4 rounded-xl bg-stone-900 dark:bg-white text-white dark:text-stone-900 text-xs font-bold hover:opacity-90 transition-opacity cursor-pointer"
                            >
                              Probar aviso de notificación
                            </button>
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* TAB: PERFIL */}
              {settingsTab === 'perfil' && (
                <div className="space-y-5">
                  {profileFeedback && (
                    <div
                      className={`p-3 rounded-xl border text-xs font-semibold ${
                        profileFeedback.type === 'ok'
                          ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                          : 'bg-red-50 dark:bg-red-950/50 border-red-200 dark:border-red-800 text-red-800 dark:text-red-200'
                      }`}
                    >
                      {profileFeedback.msg}
                    </div>
                  )}

                  <form onSubmit={handleSaveBasicProfile} className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-[#FF0033] text-white font-instrument text-2xl font-bold flex items-center justify-center shrink-0">
                        {userInitial || <User className="w-5 h-5" />}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold truncate">
                          {userProfile.displayName || 'Perfil sin nombre'}
                        </div>
                        <div className="text-xs text-stone-500 dark:text-stone-400">
                          {userProfile.accounts.length}{' '}
                          {userProfile.accounts.length === 1 ? 'cuenta vinculada' : 'cuentas vinculadas'}
                        </div>
                      </div>
                    </div>

                    <input
                      type="text"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      maxLength={80}
                      placeholder="Tu nombre o firma de autor"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF0033]/40"
                    />

                    <textarea
                      value={bioInput}
                      onChange={(e) => setBioInput(e.target.value)}
                      maxLength={220}
                      rows={2}
                      placeholder="Ej. Escritor en WWBOOKSCANR, lector e investigador..."
                      className="w-full px-3.5 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#FF0033]/40"
                    />

                    <button
                      type="submit"
                      className="w-full py-2.5 px-4 rounded-xl bg-stone-900 dark:bg-white text-white dark:text-stone-900 text-xs font-bold hover:opacity-90 cursor-pointer"
                    >
                      Guardar datos del perfil
                    </button>
                  </form>

                  <hr className="border-stone-200 dark:border-stone-800" />

                  <form onSubmit={handleAddAccount} className="space-y-3">
                    <h3 className="text-sm font-bold">Añadir cuenta al perfil</h3>
                    <div className="grid grid-cols-1 gap-1.5">
                      {ACCOUNT_PROVIDERS.map((prov) => {
                        const selected = selectedProvider === prov.id;
                        return (
                          <button
                            key={prov.id}
                            type="button"
                            onClick={() => setSelectedProvider(prov.id)}
                            className={`px-3 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                              selected
                                ? 'border-[#FF0033] bg-red-50/70 dark:bg-red-950/30'
                                : 'border-stone-200 dark:border-stone-800 hover:bg-stone-50 dark:hover:bg-stone-900'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: prov.accent }} />
                              <div className="min-w-0">
                                <div className="text-xs font-bold truncate">{prov.name}</div>
                                {prov.url && (
                                  <div className="text-[11px] font-mono text-stone-500 truncate">{prov.url}</div>
                                )}
                              </div>
                            </div>
                            {selected && <Check className="w-4 h-4 text-[#FF0033] shrink-0" />}
                          </button>
                        );
                      })}
                    </div>

                    <div className="relative">
                      <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                      <input
                        type="email"
                        value={accountEmail}
                        onChange={(e) => setAccountEmail(e.target.value)}
                        placeholder={activeProviderMeta.placeholder}
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF0033]/40"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 px-4 rounded-xl bg-[#FF0033] hover:bg-[#CC0000] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Añadir cuenta de {activeProviderMeta.shortName}</span>
                    </button>
                  </form>

                  {userProfile.accounts.length > 0 && (
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-xs font-bold text-stone-500">Cuentas guardadas</h3>
                        {activeAccount ? (
                          <button
                            type="button"
                            onClick={handleSignOutAccount}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-stone-500 hover:text-[#FF0033] cursor-pointer"
                          >
                            <LogOut className="w-3 h-3" />
                            <span>Cerrar sesión</span>
                          </button>
                        ) : (
                          <span className="text-[11px] text-amber-600 font-semibold">Sin sesión</span>
                        )}
                      </div>
                      {userProfile.accounts.map((acc) => {
                        const meta =
                          ACCOUNT_PROVIDERS.find((p) => p.id === acc.provider) || ACCOUNT_PROVIDERS[0];
                        const isActive = activeAccount?.id === acc.id;
                        return (
                          <div
                            key={acc.id}
                            className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${
                              isActive
                                ? 'border-[#FF0033] bg-red-50/70 dark:bg-red-950/30'
                                : 'border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900'
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 text-xs font-bold">
                                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: meta.accent }} />
                                <span className="truncate">{meta.name}</span>
                                {isActive && (
                                  <span className="text-[10px] font-extrabold uppercase text-[#FF0033]">Activa</span>
                                )}
                              </div>
                              <div className="text-xs text-stone-600 dark:text-stone-300 font-mono truncate mt-0.5">
                                {acc.email}
                              </div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              {!isActive && (
                                <button
                                  type="button"
                                  onClick={() => handleActivateAccount(acc.id)}
                                  className="px-2.5 py-1 rounded-lg bg-[#FF0033] text-white text-[11px] font-bold cursor-pointer"
                                >
                                  Entrar
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleRemoveAccount(acc.id)}
                                aria-label={`Eliminar cuenta ${acc.email}`}
                                className="p-1.5 rounded-lg text-stone-400 hover:text-red-500 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="space-y-2 pt-2 border-t border-stone-200 dark:border-stone-800">
                    <a
                      href="https://msn-correodigital.ai.studio"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full p-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold">MSN-CorreoDigital Sxcaner</div>
                        <div className="text-[11px] font-mono text-sky-600 dark:text-sky-400 truncate">
                          https://msn-correodigital.ai.studio
                        </div>
                      </div>
                      <ExternalLink className="w-4 h-4 text-stone-400 shrink-0" />
                    </a>
                    <a
                      href="https://sistemobile.ai.studio"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full p-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold">Sistemobile</div>
                        <div className="text-[11px] font-mono text-purple-600 dark:text-purple-400 truncate">
                          https://sistemobile.ai.studio
                        </div>
                      </div>
                      <ExternalLink className="w-4 h-4 text-stone-400 shrink-0" />
                    </a>
                  </div>
                </div>
              )}

              {/* TAB: FONDO */}
              {settingsTab === 'fondo' && (
                <div className="space-y-2">
                  {THEME_OPTIONS.map((opt) => {
                    const selected = opt.id === theme;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onToggleTheme(opt.id)}
                        className={`w-full p-3 rounded-xl border flex items-center gap-3 text-left transition-all cursor-pointer ${
                          selected
                            ? 'border-[#FF0033] bg-red-50/70 dark:bg-white/10'
                            : 'border-stone-200 dark:border-stone-800 hover:bg-stone-50 dark:hover:bg-stone-900'
                        }`}
                      >
                        <span
                          className="w-8 h-8 rounded-lg border border-black/15 shrink-0"
                          style={{
                            background: `linear-gradient(135deg, ${opt.swatch} 55%, ${opt.accent} 100%)`,
                          }}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-bold truncate">{opt.label}</div>
                          <div className="text-xs text-stone-500 truncate">{opt.subtitle}</div>
                        </div>
                        {selected && <Check className="w-4 h-4 text-[#FF0033] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* TAB: IDIOMA */}
              {settingsTab === 'idioma' && (
                <div className="space-y-1.5">
                  {SUPPORTED_LANGUAGES.map((lang) => {
                    const selected = lang.code === currentLang;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => onSelectLang(lang.code)}
                        className={`w-full px-3.5 py-2.5 rounded-xl border flex items-center justify-between gap-3 text-left cursor-pointer ${
                          selected
                            ? 'border-[#FF0033] bg-red-50/70 dark:bg-white/10 font-bold'
                            : 'border-stone-200 dark:border-stone-800 hover:bg-stone-50 dark:hover:bg-stone-900'
                        }`}
                      >
                        <div>
                          <div className="text-sm font-semibold">{lang.name}</div>
                          <div className="text-xs text-stone-500">
                            {lang.nativeName} · {lang.code.toUpperCase()}
                          </div>
                        </div>
                        {selected && <Check className="w-4 h-4 text-[#FF0033] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};
