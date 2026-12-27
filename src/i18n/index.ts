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
/** Les pages du site, dans l'ordre du menu. Même adresse dans les trois langues, précédée de /ar ou /en. */
export const PAGES = ['association', 'maison', 'communaute', 'comprendre', 'soutenir', 'contact'] as const;
export type Page = (typeof PAGES)[number] | 'home';
export const pathFor = (l: Lang, p: Page = 'home') => (l === 'fr' ? '/' : `/${l}/`) + (p === 'home' ? '' : p + '/');
export const langPaths = () => [{ params: { lang: undefined }, props: { lang: 'fr' as Lang } }, { params: { lang: 'ar' }, props: { lang: 'ar' as Lang } }, { params: { lang: 'en' }, props: { lang: 'en' as Lang } }];
