import { UserBook } from '../types/books';

export interface SaveBookPayload {
  title: string;
  author: string;
  category: string;
  coverImage: string | null;
  fontFamily: string;
  fontSize: number;
  backgroundColor: string;
  textColor: string;
  paperStyle: 'blanco' | 'lineas' | 'cuadricula';
  pages: Array<{
    id: string;
    pageNumber: number;
    content: string;
    createdAt: string;
    updatedAt: string;
  }>;
  pin: string;
}

async function parseJsonResponse<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || 'Error de conexión con el servidor de libros.');
  }
  return data as T;
}

export async function fetchAllBooks(query?: string): Promise<UserBook[]> {
  const url = query && query.trim()
    ? `/api/books?q=${encodeURIComponent(query.trim())}`
    : '/api/books';
  const res = await fetch(url);
  const data = await parseJsonResponse<{ books: UserBook[] }>(res);
  return data.books || [];
}

export async function fetchBookById(id: string): Promise<UserBook> {
  const res = await fetch(`/api/books/${encodeURIComponent(id)}`);
  const data = await parseJsonResponse<{ book: UserBook }>(res);
  return data.book;
}

export async function createBook(payload: SaveBookPayload): Promise<UserBook> {
  const res = await fetch('/api/books', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonResponse<{ book: UserBook }>(res);
  return data.book;
}

export async function verifyBookPin(id: string, pin: string): Promise<UserBook> {
  const res = await fetch(`/api/books/${encodeURIComponent(id)}/verify-pin`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pin }),
  });
  const data = await parseJsonResponse<{ verified: boolean; book: UserBook }>(res);
  return data.book;
}

export async function updateBook(id: string, payload: SaveBookPayload): Promise<UserBook> {
  const res = await fetch(`/api/books/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonResponse<{ book: UserBook }>(res);
  return data.book;
}

export async function deleteBook(id: string, pin: string): Promise<void> {
  const res = await fetch(`/api/books/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pin }),
  });
  await parseJsonResponse<{ deleted: boolean }>(res);
}

/**
 * Compresses a user-selected gallery image into a crisp book cover JPEG data URL.
 */
export function compressCoverImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Selecciona una imagen válida de tu galería (JPG, PNG o WebP).'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen seleccionada.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('El archivo no es una imagen compatible.'));
      img.onload = () => {
        const maxWidth = 420;
        const maxHeight = 580;
        let { width, height } = img;

        const ratio = Math.min(maxWidth / width, maxHeight / height, 1);
        width = Math.max(1, Math.round(width * ratio));
        height = Math.max(1, Math.round(height * ratio));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('No se pudo procesar la imagen en este navegador.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
