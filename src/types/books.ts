export type PaperStyle = 'blanco' | 'lineas' | 'cuadricula';

export type BookCategory =
  | 'Cuento'
  | 'Receta'
  | 'Código'
  | 'Novela'
  | 'Poesía'
  | 'Guía'
  | 'Historia'
  | 'Diario'
  | 'Otro';

export interface BookPage {
  id: string;
  pageNumber: number;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserBook {
  id: string;
  title: string;
  author: string;
  category: BookCategory | string;
  coverImage: string | null;
  fontFamily: string;
  fontSize: number;
  backgroundColor: string;
  textColor: string;
  paperStyle: PaperStyle;
  pages: BookPage[];
  createdAt: string;
  updatedAt: string;
}

export interface BookFontOption {
  name: string;
  label: string;
  category: 'Editorial' | 'Moderna' | 'Manuscrita' | 'Código / Máquina';
  cssFamily: string;
}

export const BOOK_FONT_OPTIONS: BookFontOption[] = [
  { name: 'Lora', label: 'Lora', category: 'Editorial', cssFamily: "'Lora', Georgia, serif" },
  { name: 'Merriweather', label: 'Merriweather', category: 'Editorial', cssFamily: "'Merriweather', Georgia, serif" },
  { name: 'Playfair Display', label: 'Playfair Display', category: 'Editorial', cssFamily: "'Playfair Display', Georgia, serif" },
  { name: 'Instrument Serif', label: 'Instrument Serif', category: 'Editorial', cssFamily: "'Instrument Serif', Georgia, serif" },
  { name: 'EB Garamond', label: 'EB Garamond', category: 'Editorial', cssFamily: "'EB Garamond', Georgia, serif" },
  { name: 'Crimson Pro', label: 'Crimson Pro', category: 'Editorial', cssFamily: "'Crimson Pro', Georgia, serif" },
  { name: 'Libre Baskerville', label: 'Libre Baskerville', category: 'Editorial', cssFamily: "'Libre Baskerville', Georgia, serif" },
  { name: 'Plus Jakarta Sans', label: 'Plus Jakarta Sans', category: 'Moderna', cssFamily: "'Plus Jakarta Sans', system-ui, sans-serif" },
  { name: 'DM Sans', label: 'DM Sans', category: 'Moderna', cssFamily: "'DM Sans', system-ui, sans-serif" },
  { name: 'Montserrat', label: 'Montserrat', category: 'Moderna', cssFamily: "'Montserrat', system-ui, sans-serif" },
  { name: 'Raleway', label: 'Raleway', category: 'Moderna', cssFamily: "'Raleway', system-ui, sans-serif" },
  { name: 'Poppins', label: 'Poppins', category: 'Moderna', cssFamily: "'Poppins', system-ui, sans-serif" },
  { name: 'Quicksand', label: 'Quicksand', category: 'Moderna', cssFamily: "'Quicksand', system-ui, sans-serif" },
  { name: 'Caveat', label: 'Caveat', category: 'Manuscrita', cssFamily: "'Caveat', cursive" },
  { name: 'Dancing Script', label: 'Dancing Script', category: 'Manuscrita', cssFamily: "'Dancing Script', cursive" },
  { name: 'Pacifico', label: 'Pacifico', category: 'Manuscrita', cssFamily: "'Pacifico', cursive" },
  { name: 'Indie Flower', label: 'Indie Flower', category: 'Manuscrita', cssFamily: "'Indie Flower', cursive" },
  { name: 'Shadows Into Light', label: 'Shadows Into Light', category: 'Manuscrita', cssFamily: "'Shadows Into Light', cursive" },
  { name: 'JetBrains Mono', label: 'JetBrains Mono', category: 'Código / Máquina', cssFamily: "'JetBrains Mono', monospace" },
  { name: 'Courier Prime', label: 'Courier Prime', category: 'Código / Máquina', cssFamily: "'Courier Prime', monospace" },
];

export const BOOK_CATEGORIES: BookCategory[] = [
  'Cuento',
  'Receta',
  'Código',
  'Novela',
  'Poesía',
  'Guía',
  'Historia',
  'Diario',
  'Otro',
];

export interface PaperColorPreset {
  name: string;
  bg: string;
  text: string;
}

export const PAPER_COLOR_PRESETS: PaperColorPreset[] = [
  { name: 'Blanco Puro', bg: '#ffffff', text: '#1c1917' },
  { name: 'Papel Marfil', bg: '#fbf7ee', text: '#292524' },
  { name: 'Sepia Vintage', bg: '#f4e7cf', text: '#3b2c1a' },
  { name: 'Cielo Suave', bg: '#eff6ff', text: '#1e293b' },
  { name: 'Menta Fresca', bg: '#ecfdf5', text: '#064e3b' },
  { name: 'Rosa Pastel', bg: '#fff1f2', text: '#4c0519' },
  { name: 'Lavanda Clara', bg: '#f5f3ff', text: '#2e1065' },
  { name: 'Pizarra Oscura', bg: '#1e293b', text: '#f8fafc' },
  { name: 'Noche Tinta', bg: '#111827', text: '#f3f4f6' },
];

export function getFontCssFamily(fontName: string): string {
  const found = BOOK_FONT_OPTIONS.find((f) => f.name === fontName);
  return found ? found.cssFamily : "'Lora', Georgia, serif";
}
