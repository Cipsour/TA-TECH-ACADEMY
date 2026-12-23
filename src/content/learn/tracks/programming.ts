import type { Track } from '../types';
import { HSG_TRACK } from './programming-hsg';
import { CPP_TRACK, WEB_TRACK } from './programming-ondemand';
import { ARDUINO_TRACK, GODOT_TRACK } from './programming-stem';
import { THCS_TRACK } from './programming-thcs';

export const PROGRAMMING_TRACKS: Track[] = [THCS_TRACK, HSG_TRACK, CPP_TRACK, WEB_TRACK, GODOT_TRACK, ARDUINO_TRACK];
