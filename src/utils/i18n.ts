export interface UiTranslations {
  subtitle: string;
  apiConnection: string;
  trends: string;
  settings: string;
  aiMode: string;
  incognitoMode: string;
  searchButton: string;
}

const TRANSLATIONS: Record<string, UiTranslations> = {
  es: {
    subtitle: 'buscador web universal digital',
    apiConnection: 'Conexión directa en tiempo real a la enciclopedia universal',
    trends: 'Tendencias:',
    settings: 'Ajustes',
    aiMode: 'Modo IA',
    incognitoMode: 'Modo incógnito',
    searchButton: 'Buscar WWBOOKSCANR',
  },
  en: {
    subtitle: 'universal digital web search',
    apiConnection: 'Direct real-time connection to the universal encyclopedia',
    trends: 'Trending:',
    settings: 'Settings',
    aiMode: 'AI Mode',
    incognitoMode: 'Incognito mode',
    searchButton: 'Search WWBOOKSCANR',
  },
  fr: {
    subtitle: 'moteur de recherche web universel',
    apiConnection: 'Connexion directe en temps réel à l’encyclopédie universelle',
    trends: 'Tendances :',
    settings: 'Paramètres',
    aiMode: 'Mode IA',
    incognitoMode: 'Mode privé',
    searchButton: 'Rechercher',
  },
  de: {
    subtitle: 'universelle digitale Websuche',
    apiConnection: 'Direkte Echtzeitverbindung zur universellen Enzyklopädie',
    trends: 'Trends:',
    settings: 'Einstellungen',
    aiMode: 'KI-Modus',
    incognitoMode: 'Inkognito',
    searchButton: 'Suchen',
  },
  pt: {
    subtitle: 'buscador web universal digital',
    apiConnection: 'Conexão direta em tempo real à enciclopédia universal',
    trends: 'Tendências:',
    settings: 'Ajustes',
    aiMode: 'Modo IA',
    incognitoMode: 'Modo anônimo',
    searchButton: 'Buscar WWBOOKSCANR',
  },
  it: {
    subtitle: 'motore di ricerca web universale',
    apiConnection: 'Connessione diretta in tempo reale all’enciclopedia universale',
    trends: 'Tendenze:',
    settings: 'Impostazioni',
    aiMode: 'Modalità IA',
    incognitoMode: 'Incognito',
    searchButton: 'Cerca',
  },
};

export function getUiTranslations(lang: string): UiTranslations {
  return TRANSLATIONS[lang] || TRANSLATIONS.es;
}
