import {
  SearchResultItem,
  SearchSuggestion,
  ArticleDetail,
  ArticleSummary,
  OnThisDayItem,
  SupportedLanguage
} from '../types/wikipedia';

export const SUPPORTED_LANGUAGES: SupportedLanguage[] = [
  { code: 'es', name: 'Español', nativeName: 'Español' },
  { code: 'en', name: 'Inglés', nativeName: 'English' },
  { code: 'fr', name: 'Francés', nativeName: 'Français' },
  { code: 'de', name: 'Alemán', nativeName: 'Deutsch' },
  { code: 'pt', name: 'Portugués', nativeName: 'Português' },
  { code: 'it', name: 'Italiano', nativeName: 'Italiano' },
  { code: 'ca', name: 'Catalán', nativeName: 'Català' },
];

const API_TIMEOUT = 12000;

function fetchWithTimeout(url: string, options: RequestInit = {}): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), API_TIMEOUT);
  return fetch(url, { ...options, signal: controller.signal }).finally(() => clearTimeout(id));
}

export function getApiBaseUrl(lang = 'es'): string {
  return `https://${lang}.wikipedia.org/w/api.php`;
}

export function getRestBaseUrl(lang = 'es'): string {
  return `https://${lang}.wikipedia.org/api/rest_v1`;
}

export interface SearchResponse {
  items: SearchResultItem[];
  totalHits: number;
  suggestion?: string;
}

export async function searchWikipedia(
  query: string,
  lang = 'es',
  limit = 15,
  offset = 0
): Promise<SearchResponse> {
  if (!query.trim()) {
    return { items: [], totalHits: 0 };
  }

  const endpoint = getApiBaseUrl(lang);
  
  // 1. Fetch search listings with snippets and total count
  const listParams = new URLSearchParams({
    action: 'query',
    list: 'search',
    srsearch: query,
    srlimit: limit.toString(),
    sroffset: offset.toString(),
    format: 'json',
    origin: '*',
  });

  // 2. Fetch generator search to get rich thumbnails and clean intro extracts
  const genParams = new URLSearchParams({
    action: 'query',
    generator: 'search',
    gsrsearch: query,
    gsrlimit: limit.toString(),
    gsroffset: offset.toString(),
    prop: 'pageimages|extracts|info',
    inprop: 'url',
    exintro: '1',
    explaintext: '1',
    exsentences: '3',
    piprop: 'thumbnail',
    pithumbsize: '400',
    pilimit: limit.toString(),
    format: 'json',
    origin: '*',
  });

  try {
    const [listRes, genRes] = await Promise.all([
      fetchWithTimeout(`${endpoint}?${listParams.toString()}`).then(r => r.json()),
      fetchWithTimeout(`${endpoint}?${genParams.toString()}`).then(r => r.json()).catch(() => null),
    ]);

    const totalHits: number = listRes?.query?.searchinfo?.totalhits ?? 0;
    const suggestion: string | undefined = listRes?.query?.searchinfo?.suggestion;
    const searchList: any[] = listRes?.query?.search || [];
    
    // Map of pages from generator by pageid
    const genPagesMap: Record<number, any> = {};
    if (genRes?.query?.pages) {
      Object.values(genRes.query.pages).forEach((page: any) => {
        genPagesMap[page.pageid] = page;
      });
    }

    const items: SearchResultItem[] = searchList.map((item) => {
      const genPage = genPagesMap[item.pageid];
      return {
        pageid: item.pageid,
        title: item.title,
        snippet: item.snippet,
        size: item.size,
        wordcount: item.wordcount,
        timestamp: item.timestamp,
        extract: genPage?.extract || undefined,
        thumbnail: genPage?.thumbnail || undefined,
        url: `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(item.title.replace(/ /g, '_'))}`,
      };
    });

    return { items, totalHits, suggestion };
  } catch (err) {
    console.error('Error searching Wikipedia:', err);
    throw new Error('No se pudo completar la búsqueda en Wikipedia. Revisa tu conexión.');
  }
}

export async function getSuggestions(query: string, lang = 'es'): Promise<SearchSuggestion[]> {
  if (!query || query.trim().length < 2) return [];

  const endpoint = getApiBaseUrl(lang);
  const params = new URLSearchParams({
    action: 'query',
    generator: 'prefixsearch',
    gpssearch: query,
    gpslimit: '7',
    prop: 'pageimages|description',
    piprop: 'thumbnail',
    pithumbsize: '120',
    pilimit: '7',
    format: 'json',
    origin: '*',
  });

  try {
    const res = await fetchWithTimeout(`${endpoint}?${params.toString()}`);
    const data = await res.json();
    if (!data?.query?.pages) {
      // Fallback to opensearch
      return getOpenSearchSuggestions(query, lang);
    }

    const pages = Object.values(data.query.pages) as any[];
    // Sort by index if provided
    pages.sort((a, b) => (a.index || 0) - (b.index || 0));

    return pages.map((page) => ({
      title: page.title,
      description: page.description,
      thumbnail: page.thumbnail?.source,
    }));
  } catch (err) {
    return getOpenSearchSuggestions(query, lang);
  }
}

async function getOpenSearchSuggestions(query: string, lang = 'es'): Promise<SearchSuggestion[]> {
  try {
    const endpoint = getApiBaseUrl(lang);
    const params = new URLSearchParams({
      action: 'opensearch',
      search: query,
      limit: '7',
      namespace: '0',
      format: 'json',
      origin: '*',
    });

    const res = await fetchWithTimeout(`${endpoint}?${params.toString()}`);
    const data = await res.json();
    if (!Array.isArray(data) || data.length < 2) return [];

    const titles: string[] = data[1] || [];
    const descriptions: string[] = data[2] || [];

    return titles.map((title, i) => ({
      title,
      description: descriptions[i] || undefined,
    }));
  } catch {
    return [];
  }
}

export async function getArticleDetail(title: string, lang = 'es'): Promise<ArticleDetail> {
  const endpoint = getApiBaseUrl(lang);

  const parseParams = new URLSearchParams({
    action: 'parse',
    page: title,
    prop: 'text|sections|displaytitle|categories|images|revid',
    disableeditsection: '1',
    disabletoc: '1',
    format: 'json',
    origin: '*',
  });

  const queryParams = new URLSearchParams({
    action: 'query',
    titles: title,
    prop: 'extracts|pageimages|info',
    inprop: 'url',
    exintro: '1',
    explaintext: '1',
    piprop: 'thumbnail',
    pithumbsize: '800',
    format: 'json',
    origin: '*',
  });

  const [parseRes, queryRes] = await Promise.all([
    fetchWithTimeout(`${endpoint}?${parseParams.toString()}`).then(r => r.json()),
    fetchWithTimeout(`${endpoint}?${queryParams.toString()}`).then(r => r.json()).catch(() => null),
  ]);

  if (parseRes?.error) {
    throw new Error(parseRes.error.info || 'Artículo no encontrado');
  }

  const parseData = parseRes.parse;
  let rawHtml: string = parseData?.text?.['*'] || '';

  // Clean raw HTML to make Wikipedia links app-friendly
  rawHtml = processWikiHtml(rawHtml, lang);

  // Extract from queryRes
  let extract = '';
  let thumbnail = '';
  let pageid = parseData.pageid;

  if (queryRes?.query?.pages) {
    const pages = Object.values(queryRes.query.pages) as any[];
    if (pages.length > 0) {
      const page = pages[0];
      extract = page.extract || '';
      thumbnail = page.thumbnail?.source || '';
      if (!pageid) pageid = page.pageid;
    }
  }

  // Count words roughly
  const wordCount = extract ? extract.split(/\s+/).length : undefined;

  return {
    pageid,
    title: parseData.title,
    displaytitle: parseData.displaytitle,
    html: rawHtml,
    extract,
    sections: parseData.sections || [],
    categories: parseData.categories?.map((c: any) => c['*']) || [],
    thumbnail,
    revid: parseData.revid,
    url: `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(parseData.title.replace(/ /g, '_'))}`,
    lang,
    wordCount,
  };
}

export async function getArticleSummary(title: string, lang = 'es'): Promise<ArticleSummary | null> {
  const restEndpoint = getRestBaseUrl(lang);
  try {
    const res = await fetchWithTimeout(`${restEndpoint}/page/summary/${encodeURIComponent(title.replace(/ /g, '_'))}`);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function getRandomArticles(lang = 'es', limit = 6): Promise<SearchResultItem[]> {
  const endpoint = getApiBaseUrl(lang);
  const params = new URLSearchParams({
    action: 'query',
    generator: 'random',
    grnnamespace: '0',
    grnlimit: limit.toString(),
    prop: 'pageimages|extracts|info',
    inprop: 'url',
    exintro: '1',
    explaintext: '1',
    exsentences: '3',
    piprop: 'thumbnail',
    pithumbsize: '400',
    pilimit: limit.toString(),
    format: 'json',
    origin: '*',
  });

  const res = await fetchWithTimeout(`${endpoint}?${params.toString()}`);
  const data = await res.json();

  if (!data?.query?.pages) return [];

  const pages = Object.values(data.query.pages) as any[];
  return pages.map((page) => ({
    pageid: page.pageid,
    title: page.title,
    extract: page.extract || 'Artículo enciclopédico de Wikipedia.',
    thumbnail: page.thumbnail,
    url: page.fullurl || `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(page.title.replace(/ /g, '_'))}`,
  }));
}

export async function getOnThisDay(lang = 'es'): Promise<OnThisDayItem[]> {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');

  // Try Wikimedia REST API
  try {
    const url = `https://${lang}.wikipedia.org/api/rest_v1/feed/onthisday/all/${month}/${day}`;
    const res = await fetchWithTimeout(url);
    if (res.ok) {
      const data = await res.json();
      const events: any[] = [
        ...(data.selected || []),
        ...(data.events || []),
      ];

      return events.slice(0, 8).map((ev) => ({
        text: ev.text,
        year: ev.year,
        pages: (ev.pages || []).slice(0, 3).map((p: any) => ({
          title: p.title,
          extract: p.extract,
          thumbnail: p.thumbnail,
        })),
      }));
    }
  } catch (err) {
    console.warn('Could not fetch on this day from REST API:', err);
  }

  // Fallback: curated historical milestones if offline or restricted
  return [
    {
      year: 1969,
      text: 'Se envía el primer mensaje a través de ARPANET, el predecesor directo del Internet actual.',
      pages: [{ title: 'ARPANET', extract: 'Red de computadoras creada por encargo del Departamento de Defensa de EE. UU.' }],
    },
    {
      year: 1874,
      text: 'Se crea la Unión Postal Universal mediante el Tratado de Berna, facilitando la correspondencia internacional.',
      pages: [{ title: 'Unión Postal Universal', extract: 'Organismo especializado de las Naciones Unidas.' }],
    },
    {
      year: 1604,
      text: 'El astrónomo Johannes Kepler observa la supernova SN 1604 en la Vía Láctea ("Supernova de Kepler").',
      pages: [{ title: 'Johannes Kepler', extract: 'Figura clave en la revolución científica del siglo XVII.' }],
    },
    {
      year: 2001,
      text: 'Wikipedia en español supera sus primeros miles de artículos tras su fundación en mayo.',
      pages: [{ title: 'Wikipedia en español', extract: 'Edición en idioma español de la enciclopedia libre.' }],
    },
  ];
}

function processWikiHtml(html: string, lang: string): string {
  // Ensure image protocols are intact
  let processed = html.replace(/\/\/upload\.wikimedia\.org/g, 'https://upload.wikimedia.org');

  // Rewrite internal wiki links so our React app can handle them
  // <a href="/wiki/Title" -> <a data-wiki-title="Title" href="#/article/Title"
  processed = processed.replace(
    /href="\/wiki\/([^":#]+)"/g,
    (_match, pageTitle) => {
      const decoded = decodeURIComponent(pageTitle).replace(/_/g, ' ');
      return `href="#/article/${encodeURIComponent(decoded)}" data-wiki-title="${encodeURIComponent(decoded)}"`;
    }
  );

  return processed;
}
