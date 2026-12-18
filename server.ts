import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

let cachedAiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  if (!cachedAiClient) {
    cachedAiClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return cachedAiClient;
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'data');
const BOOKS_FILE = path.resolve(DATA_DIR, 'books.json');
const PORT = Number(process.env.PORT) || 3000;

const ALLOWED_PAPER_STYLES = new Set(['blanco', 'lineas', 'cuadricula']);
const ALLOWED_CATEGORIES = new Set([
  'Cuento',
  'Receta',
  'Código',
  'Novela',
  'Poesía',
  'Guía',
  'Historia',
  'Diario',
  'Otro',
]);
const ALLOWED_FONTS = new Set([
  'Lora',
  'Merriweather',
  'Playfair Display',
  'Instrument Serif',
  'EB Garamond',
  'Crimson Pro',
  'Libre Baskerville',
  'Plus Jakarta Sans',
  'DM Sans',
  'Montserrat',
  'Raleway',
  'Poppins',
  'Quicksand',
  'Caveat',
  'Dancing Script',
  'Pacifico',
  'Indie Flower',
  'Shadows Into Light',
  'JetBrains Mono',
  'Courier Prime',
]);

interface BookPageRecord {
  id: string;
  pageNumber: number;
  content: string;
  createdAt: string;
  updatedAt: string;
}

interface StoredBookRecord {
  id: string;
  title: string;
  author: string;
  category: string;
  coverImage: string | null;
  fontFamily: string;
  fontSize: number;
  backgroundColor: string;
  textColor: string;
  paperStyle: 'blanco' | 'lineas' | 'cuadricula';
  pages: BookPageRecord[];
  createdAt: string;
  updatedAt: string;
  pinSalt: string;
  pinHash: string;
}

interface PublicBookRecord {
  id: string;
  title: string;
  author: string;
  category: string;
  coverImage: string | null;
  fontFamily: string;
  fontSize: number;
  backgroundColor: string;
  textColor: string;
  paperStyle: 'blanco' | 'lineas' | 'cuadricula';
  pages: BookPageRecord[];
  createdAt: string;
  updatedAt: string;
}

function ensureStorage(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(BOOKS_FILE)) {
    fs.writeFileSync(BOOKS_FILE, '[]', 'utf8');
  }
}

function readBooks(): StoredBookRecord[] {
  ensureStorage();
  try {
    const raw = fs.readFileSync(BOOKS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeBooks(books: StoredBookRecord[]): void {
  ensureStorage();
  const tmpFile = `${BOOKS_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(books, null, 2), 'utf8');
  fs.renameSync(tmpFile, BOOKS_FILE);
}

function toPublicBook(book: StoredBookRecord): PublicBookRecord {
  return {
    id: book.id,
    title: book.title,
    author: book.author,
    category: book.category,
    coverImage: book.coverImage,
    fontFamily: book.fontFamily,
    fontSize: book.fontSize,
    backgroundColor: book.backgroundColor,
    textColor: book.textColor,
    paperStyle: book.paperStyle,
    pages: book.pages,
    createdAt: book.createdAt,
    updatedAt: book.updatedAt,
  };
}

function hashPin(pin: string, salt: string): string {
  return crypto.scryptSync(pin, salt, 64).toString('hex');
}

function verifyPinHash(pin: string, salt: string, storedHash: string): boolean {
  const candidate = Buffer.from(hashPin(pin, salt), 'hex');
  const expected = Buffer.from(storedHash, 'hex');
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}

// Simple in-memory rate limiter for PIN attempts (max 10 failed tries per 15 min per book+IP)
const pinAttempts = new Map<string, { count: number; resetAt: number }>();

function checkPinRateLimit(key: string): boolean {
  const now = Date.now();
  const entry = pinAttempts.get(key);
  if (!entry || now > entry.resetAt) {
    return true;
  }
  return entry.count < 10;
}

function recordPinFailure(key: string): void {
  const now = Date.now();
  const entry = pinAttempts.get(key);
  if (!entry || now > entry.resetAt) {
    pinAttempts.set(key, { count: 1, resetAt: now + 15 * 60 * 1000 });
  } else {
    entry.count += 1;
  }
}

function clearPinFailures(key: string): void {
  pinAttempts.delete(key);
}

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const PIN_RE = /^\d{5}$/;
const SAFE_DATA_IMAGE_RE = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/;

function validateBookPayload(body: unknown, existingCreatedAt?: string) {
  if (!body || typeof body !== 'object') {
    return { error: 'Datos del libro inválidos.' };
  }
  const b = body as Record<string, unknown>;

  const title = typeof b.title === 'string' ? b.title.trim() : '';
  if (!title || title.length > 140) {
    return { error: 'El título del libro es obligatorio (máximo 140 caracteres).' };
  }

  const author = typeof b.author === 'string' ? b.author.trim() : '';
  if (!author || author.length > 100) {
    return { error: 'El nombre del autor es obligatorio (máximo 100 caracteres).' };
  }

  const category =
    typeof b.category === 'string' && ALLOWED_CATEGORIES.has(b.category)
      ? b.category
      : 'Otro';

  let coverImage: string | null = null;
  if (b.coverImage !== undefined && b.coverImage !== null && b.coverImage !== '') {
    if (typeof b.coverImage !== 'string' || b.coverImage.length > 350_000 || !SAFE_DATA_IMAGE_RE.test(b.coverImage)) {
      return { error: 'La imagen de portada debe ser JPG, PNG o WebP válida y menor a 250 KB.' };
    }
    coverImage = b.coverImage;
  }

  const fontFamily =
    typeof b.fontFamily === 'string' && ALLOWED_FONTS.has(b.fontFamily)
      ? b.fontFamily
      : 'Lora';

  const rawFontSize = Number(b.fontSize);
  const fontSize = Number.isFinite(rawFontSize)
    ? Math.min(32, Math.max(12, Math.round(rawFontSize)))
    : 18;

  const backgroundColor =
    typeof b.backgroundColor === 'string' && HEX_COLOR_RE.test(b.backgroundColor)
      ? b.backgroundColor
      : '#ffffff';

  const textColor =
    typeof b.textColor === 'string' && HEX_COLOR_RE.test(b.textColor)
      ? b.textColor
      : '#1c1917';

  const paperStyle =
    typeof b.paperStyle === 'string' && ALLOWED_PAPER_STYLES.has(b.paperStyle)
      ? (b.paperStyle as 'blanco' | 'lineas' | 'cuadricula')
      : 'blanco';

  if (!Array.isArray(b.pages) || b.pages.length === 0 || b.pages.length > 100) {
    return { error: 'El libro debe tener entre 1 y 100 páginas.' };
  }

  const nowIso = new Date().toISOString();
  const pages: BookPageRecord[] = [];
  for (let i = 0; i < b.pages.length; i += 1) {
    const rawPage = b.pages[i];
    if (!rawPage || typeof rawPage !== 'object') {
      return { error: `Formato inválido en la página ${i + 1}.` };
    }
    const p = rawPage as Record<string, unknown>;
    const content = typeof p.content === 'string' ? p.content.slice(0, 25_000) : '';
    const pageId =
      typeof p.id === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(p.id)
        ? p.id
        : `p_${crypto.randomUUID().slice(0, 8)}`;
    const pageCreatedAt =
      typeof p.createdAt === 'string' && !Number.isNaN(Date.parse(p.createdAt))
        ? p.createdAt
        : existingCreatedAt || nowIso;

    pages.push({
      id: pageId,
      pageNumber: i + 1,
      content,
      createdAt: pageCreatedAt,
      updatedAt: nowIso,
    });
  }

  const hasSomeText = pages.some((p) => p.content.trim().length > 0);
  if (!hasSomeText) {
    return { error: 'Escribe contenido en al menos una página antes de guardar tu libro.' };
  }

  return {
    data: {
      title,
      author,
      category,
      coverImage,
      fontFamily,
      fontSize,
      backgroundColor,
      textColor,
      paperStyle,
      pages,
    },
  };
}

function normalizeSearchText(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

async function startServer() {
  ensureStorage();
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // Helper to extract a safe numeric/string error code without ever logging secrets
  function extractSafeErrorCode(err: unknown): string {
    if (err && typeof err === 'object') {
      const e = err as Record<string, unknown>;
      if (typeof e.status === 'number' || typeof e.status === 'string') return String(e.status);
      if (typeof e.code === 'number' || typeof e.code === 'string') return String(e.code);
      if (e.error && typeof e.error === 'object') {
        const inner = e.error as Record<string, unknown>;
        if (typeof inner.code === 'number' || typeof inner.code === 'string') return String(inner.code);
        if (typeof inner.status === 'string') return inner.status;
      }
    }
    return 'UPSTREAM_ERROR';
  }

  // AI Search endpoint (Modo IA) powered server-side by fast free-tier Gemini models via @google/genai
  app.post('/api/ai-search', async (req, res) => {
    const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    const lang = typeof req.body?.lang === 'string' && /^[a-z]{2,5}$/i.test(req.body.lang)
      ? req.body.lang.toLowerCase()
      : 'es';
    const rawContext = typeof req.body?.context === 'string' ? req.body.context.trim().slice(0, 2000) : '';

    if (!query || query.length > 500) {
      res.status(400).json({ error: 'Escribe una consulta válida (máximo 500 caracteres).' });
      return;
    }

    const aiClient = getAiClient();
    if (!aiClient) {
      console.error('AI search error code: MISSING_API_KEY');
      res.status(503).json({
        error: 'El Modo IA no está disponible temporalmente en el servidor. Inténtalo de nuevo más tarde.',
      });
      return;
    }

    const systemInstruction =
      'Eres el Modo IA de WWBOOKSCANR, el buscador y lector enciclopédico en español de Skaner dentro del ecosistema SXcaner. ' +
      'Ayudas a los usuarios a buscar, leer y guardar libros, así como a entender temas de la enciclopedia. ' +
      'Si la consulta incluye contexto de Wikipedia, úsalo y apóyate en él con precisión. ' +
      'Puedes mencionar los enlaces oficiales de Sistemobile (https://sistemobile.ai.studio) y MSN-CorreoDigital (https://msn-correodigital.ai.studio) solo cuando venga al caso. ' +
      'Responde siempre con un tono cálido, claro y directo en español, en 2 a 4 párrafos cortos (máximo 220 palabras), en texto plano limpio sin HTML. ' +
      'Si te preguntan por partes o funciones simuladas, sé honesto e indica que son DEMO. ' +
      'Nunca inventes precios ni enlaces. Nunca pidas contraseñas, claves ni códigos de acceso. No incluyas datos personales ni secretos.';

    const userPrompt = rawContext
      ? `Consulta (${lang}): ${query}\n\nContexto de Wikipedia:\n${rawContext}`
      : query;

    const candidates: Array<{
      model: string;
      generationConfig?: { thinking_level: 'low' };
    }> = [
      { model: 'gemini-3.5-flash-lite' },
      { model: 'gemini-4-hydrogen', generationConfig: { thinking_level: 'low' } },
    ];

    let lastCode = 'UPSTREAM_ERROR';
    for (const candidate of candidates) {
      try {
        const interaction = await aiClient.interactions.create({
          model: candidate.model,
          input: userPrompt,
          system_instruction: systemInstruction,
          ...(candidate.generationConfig ? { generation_config: candidate.generationConfig } : {}),
          store: false,
        });

        const answer = interaction.output_text?.trim() || '';
        if (answer) {
          res.json({ answer });
          return;
        }
        lastCode = 'EMPTY_RESPONSE';
        console.error('AI search error code:', lastCode, candidate.model);
      } catch (err: unknown) {
        lastCode = extractSafeErrorCode(err);
        console.error('AI search error code:', lastCode, candidate.model);
      }
    }

    const isQuota = lastCode === '429' || lastCode === 'RESOURCE_EXHAUSTED';
    res.status(isQuota ? 429 : 502).json({
      error: isQuota
        ? 'El Modo IA alcanzó temporalmente el límite de consultas gratuitas. Espera unos segundos e inténtalo de nuevo.'
        : 'No se pudo obtener respuesta del Modo IA en este momento. Inténtalo de nuevo en unos segundos.',
    });
  });

  // List or search published books
  app.get('/api/books', (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    let books = readBooks();

    if (q) {
      const needle = normalizeSearchText(q);
      books = books.filter((book) => {
        const inTitle = normalizeSearchText(book.title).includes(needle);
        const inAuthor = normalizeSearchText(book.author).includes(needle);
        const inCategory = normalizeSearchText(book.category).includes(needle);
        const inPages = book.pages.some((p) =>
          normalizeSearchText(p.content).includes(needle)
        );
        return inTitle || inAuthor || inCategory || inPages;
      });
    }

    books.sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
    res.json({ books: books.map(toPublicBook) });
  });

  // Get single book
  app.get('/api/books/:id', (req, res) => {
    const id = req.params.id;
    const book = readBooks().find((b) => b.id === id);
    if (!book) {
      res.status(404).json({ error: 'Libro no encontrado.' });
      return;
    }
    res.json({ book: toPublicBook(book) });
  });

  // Create new book with 5-digit PIN
  app.post('/api/books', (req, res) => {
    const pin = typeof req.body?.pin === 'string' ? req.body.pin.trim() : '';
    if (!PIN_RE.test(pin)) {
      res.status(400).json({ error: 'Debes definir una contraseña exacta de 5 dígitos numéricos.' });
      return;
    }

    const validated = validateBookPayload(req.body);
    if ('error' in validated) {
      res.status(400).json({ error: validated.error });
      return;
    }

    const nowIso = new Date().toISOString();
    const salt = crypto.randomBytes(16).toString('hex');
    const newBook: StoredBookRecord = {
      id: `bk_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`,
      ...validated.data,
      createdAt: nowIso,
      updatedAt: nowIso,
      pinSalt: salt,
      pinHash: hashPin(pin, salt),
    };

    const books = readBooks();
    books.unshift(newBook);
    writeBooks(books);

    res.status(201).json({ book: toPublicBook(newBook) });
  });

  // Verify 5-digit PIN to unlock editing
  app.post('/api/books/:id/verify-pin', (req, res) => {
    const id = req.params.id;
    const pin = typeof req.body?.pin === 'string' ? req.body.pin.trim() : '';
    const rateKey = `${req.ip || 'local'}:${id}`;

    if (!checkPinRateLimit(rateKey)) {
      res.status(429).json({ error: 'Demasiados intentos incorrectos. Espera unos minutos e inténtalo de nuevo.' });
      return;
    }

    if (!PIN_RE.test(pin)) {
      recordPinFailure(rateKey);
      res.status(400).json({ error: 'La contraseña debe tener exactamente 5 dígitos numéricos.' });
      return;
    }

    const book = readBooks().find((b) => b.id === id);
    if (!book) {
      res.status(404).json({ error: 'Libro no encontrado.' });
      return;
    }

    if (!verifyPinHash(pin, book.pinSalt, book.pinHash)) {
      recordPinFailure(rateKey);
      res.status(403).json({ error: 'Contraseña de 5 dígitos incorrecta.' });
      return;
    }

    clearPinFailures(rateKey);
    res.json({ verified: true, book: toPublicBook(book) });
  });

  // Update book (requires valid 5-digit PIN)
  app.put('/api/books/:id', (req, res) => {
    const id = req.params.id;
    const pin = typeof req.body?.pin === 'string' ? req.body.pin.trim() : '';
    const rateKey = `${req.ip || 'local'}:${id}`;

    if (!checkPinRateLimit(rateKey)) {
      res.status(429).json({ error: 'Demasiados intentos incorrectos. Espera unos minutos.' });
      return;
    }

    if (!PIN_RE.test(pin)) {
      recordPinFailure(rateKey);
      res.status(400).json({ error: 'Se requiere la contraseña de 5 dígitos para guardar cambios.' });
      return;
    }

    const books = readBooks();
    const index = books.findIndex((b) => b.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'Libro no encontrado.' });
      return;
    }

    const existing = books[index];
    if (!verifyPinHash(pin, existing.pinSalt, existing.pinHash)) {
      recordPinFailure(rateKey);
      res.status(403).json({ error: 'Contraseña de 5 dígitos incorrecta. No tienes permiso para editar este libro.' });
      return;
    }

    const validated = validateBookPayload(req.body, existing.createdAt);
    if ('error' in validated) {
      res.status(400).json({ error: validated.error });
      return;
    }

    clearPinFailures(rateKey);
    const updatedBook: StoredBookRecord = {
      ...existing,
      ...validated.data,
      createdAt: existing.createdAt,
      updatedAt: new Date().toISOString(),
    };

    books[index] = updatedBook;
    writeBooks(books);

    res.json({ book: toPublicBook(updatedBook) });
  });

  // Delete book (requires valid 5-digit PIN)
  app.delete('/api/books/:id', (req, res) => {
    const id = req.params.id;
    const pin = typeof req.body?.pin === 'string' ? req.body.pin.trim() : '';
    const rateKey = `${req.ip || 'local'}:${id}`;

    if (!checkPinRateLimit(rateKey)) {
      res.status(429).json({ error: 'Demasiados intentos incorrectos. Espera unos minutos.' });
      return;
    }

    const books = readBooks();
    const index = books.findIndex((b) => b.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'Libro no encontrado.' });
      return;
    }

    const existing = books[index];
    if (!PIN_RE.test(pin) || !verifyPinHash(pin, existing.pinSalt, existing.pinHash)) {
      recordPinFailure(rateKey);
      res.status(403).json({ error: 'Contraseña de 5 dígitos incorrecta.' });
      return;
    }

    clearPinFailures(rateKey);
    books.splice(index, 1);
    writeBooks(books);

    res.json({ deleted: true });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`WWBOOKSCANR server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
