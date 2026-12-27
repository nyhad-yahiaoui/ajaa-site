import fr, { type Dict } from './fr';
import ar from './ar';
import en from './en';
export type Lang = 'fr' | 'ar' | 'en';
export type { Dict };
export const LANGS: Lang[] = ['fr', 'ar', 'en'];

/** Typographie française : espaces insécables devant ; : ! ? et dans les guillemets. */
const nbsp = (s: string) => s.replace(/ ([;:!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/'/g, '’').replace(/(\d) (m²|%|h)/g, '$1\u00a0$2');
const deep = <T>(v: T, k = ''): T =>
  typeof v === 'string' ? ((k === 'img' || k === 'room' ? v : nbsp(v)) as T)
  : Array.isArray(v) ? (v.map((x) => deep(x)) as T)
  : v && typeof v === 'object' ? (Object.fromEntries(Object.entries(v).map(([a, b]) => [a, deep(b, a)])) as T) : v;
export const DICT: Record<Lang, Dict> = { fr: deep(fr), ar, en };
export const pathFor = (l: Lang) => (l === 'fr' ? '/' : `/${l}/`);
