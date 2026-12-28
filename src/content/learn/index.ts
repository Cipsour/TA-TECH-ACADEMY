import type { DocMeta, Track } from './types';
import { PYTHON_TRACKS } from './tracks/python';
import { PROGRAMMING_TRACKS } from './tracks/programming';
import { DIGITAL_TRACKS } from './tracks/digital';
import { PYTHON_DOCS } from './docs/python';
import { PROGRAMMING_DOCS } from './docs/programming';
import { DIGITAL_DOCS } from './docs/digital';

export * from './types';

export const TRACKS: Track[] = [...PYTHON_TRACKS, ...PROGRAMMING_TRACKS, ...DIGITAL_TRACKS];
export const DOCS: DocMeta[] = [...PYTHON_DOCS, ...PROGRAMMING_DOCS, ...DIGITAL_DOCS];

export function getTrack(slug: string): Track | undefined {
  return TRACKS.find((t) => t.slug === slug);
}

export function getDoc(slug: string): DocMeta | undefined {
  return DOCS.find((d) => d.slug === slug);
}
