import fs from 'fs/promises';
import path from 'path';
import { isNotFound } from './lms/jsonFile';
import { parseStoredLine, type StoredTrialEvent, type TrialEventInput } from '../src/lib/trialStats';

/** Vượt ngưỡng này thì ngừng ghi thêm (khoảng 200.000 dòng), tránh đầy ổ VPS nếu bị spam. */
export const TRIAL_FILE_MAX_BYTES = 20 * 1024 * 1024;
const FILE = 'trial-events.jsonl';

/** Ghi nối một dòng JSON vào DATA_DIR/trial-events.jsonl. Trả false khi file đã đầy. */
export async function appendTrialEvent(dataDir: string, input: TrialEventInput, now = new Date()): Promise<boolean> {
  const file = path.join(dataDir, FILE);
  try {
    if ((await fs.stat(file)).size >= TRIAL_FILE_MAX_BYTES) return false;
  } catch (err) {
    if (!isNotFound(err)) throw err;
    await fs.mkdir(dataDir, { recursive: true });
  }
  const row: StoredTrialEvent = { t: now.toISOString(), s: input.sessionId, l: input.lessonId, g: input.stage };
  await fs.appendFile(file, `${JSON.stringify(row)}\n`, 'utf-8');
  return true;
}

export async function readTrialEvents(dataDir: string): Promise<StoredTrialEvent[]> {
  let raw: string;
  try {
    raw = await fs.readFile(path.join(dataDir, FILE), 'utf-8');
  } catch (err) {
    if (isNotFound(err)) return [];
    throw err;
  }
  return raw.split('\n').flatMap((line) => {
    const e = line.trim() ? parseStoredLine(line) : null;
    return e ? [e] : [];
  });
}
