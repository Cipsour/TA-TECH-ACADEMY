import type { Track } from '../types';
import { AP_CSP_TRACK } from './digital-ap-csp';
import { IGCSE_TRACK } from './digital-igcse';
import { AI_TRACK, IC3_TRACK, MOS_TRACK } from './digital-open';

export const DIGITAL_TRACKS: Track[] = [IC3_TRACK, MOS_TRACK, AI_TRACK, AP_CSP_TRACK, IGCSE_TRACK];
