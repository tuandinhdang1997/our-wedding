import data from '../data/photos.json';

export type Chapter = 'rose' | 'amory';
export type Photo = {
  id: string;
  original: string;
  chapter: Chapter;
  index: number;
  width: number;
  height: number;
  lqip: string;
  alt: string;
};

export const photos = data as Photo[];
const byKey = new Map(photos.map((p) => [p.original, p]));

export function photo(key: string): Photo {
  const p = byKey.get(key.toUpperCase());
  if (!p) throw new Error(`Không tìm thấy ảnh "${key}" trong src/data/photos.json`);
  return p;
}

export const chapterPhotos = (c: Chapter) => photos.filter((p) => p.chapter === c);

const WIDTHS = [480, 960, 1600];
const BASE = import.meta.env.BASE_URL;
export const src = (p: Photo, w: number, fmt: 'avif' | 'webp') => `${BASE}images/${p.chapter}/${p.id}-${w}.${fmt}`;
export const srcSet = (p: Photo, fmt: 'avif' | 'webp') => WIDTHS.map((w) => `${src(p, w, fmt)} ${w}w`).join(', ');
