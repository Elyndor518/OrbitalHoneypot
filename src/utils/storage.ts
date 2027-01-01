import type { PlayerState, ScoreEntry } from '../types/quest';
import { isValidDbQuestion } from '../data/questionsDb';

const STORAGE_KEY = 'orbitalhoneypot_v2';
const PREV_STORAGE_KEY = 'techquest_v2';
const LEGACY_STORAGE_KEY = 'ciscoquest';

export function createDefaultState(): PlayerState {
  return {
    n: 'Agent X',
    pts: 0,
    done: {},
    badges: [],
    scores: [],
    loc: 'earth',
    posWorldId: 'archipel-visio',
    ext: [],
    dburl: '',
    euSeen: false,
    introSeen: false,
  };
}

function sanitizeScores(raw: unknown): ScoreEntry[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (s): s is ScoreEntry =>
        Boolean(s) &&
        typeof s === 'object' &&
        typeof (s as ScoreEntry).n === 'string' &&
        typeof (s as ScoreEntry).p === 'number' &&
        typeof (s as ScoreEntry).d === 'string'
    )
    .sort((a, b) => b.p - a.p)
    .slice(0, 10);
}

// Legacy MODS index -> stable string module ID mapping for seamless save migration
const LEGACY_MOD_IDS = [
  'wc', 'tel', 'lab', 'inc',
  'net', 'eq', 'ra', 'rl',
  'gb', 'ga', 'gl',
  'ad', 'ex', 'aa', 'ea', 'al', 'el',
  'pk', 'pa', 'pl',
  'wb', 'wa', 'wl', 'lb', 'la', 'll',
  'lanb', 'lana', 'wfb', 'wfa', 'wnb', 'wna',
];

export function loadPlayerState(): PlayerState {
  const fallback = createDefaultState();
  try {
    const rawV2 = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(PREV_STORAGE_KEY);
    if (rawV2) {
      const parsed = JSON.parse(rawV2) as Partial<PlayerState>;
      return {
        ...fallback,
        n: typeof parsed.n === 'string' && parsed.n.trim() ? parsed.n.slice(0, 20) : fallback.n,
        pts: typeof parsed.pts === 'number' && parsed.pts >= 0 ? parsed.pts : 0,
        done: parsed.done && typeof parsed.done === 'object' ? parsed.done : {},
        badges: Array.isArray(parsed.badges) ? parsed.badges.filter((b): b is string => typeof b === 'string') : [],
        scores: sanitizeScores(parsed.scores),
        loc: parsed.loc ?? 'earth',
        posWorldId: typeof parsed.posWorldId === 'string' ? parsed.posWorldId : fallback.posWorldId,
        ext: Array.isArray(parsed.ext) ? parsed.ext.filter(isValidDbQuestion) : [],
        dburl: typeof parsed.dburl === 'string' ? parsed.dburl : '',
        euSeen: Boolean(parsed.euSeen),
        introSeen: Boolean(parsed.introSeen),
      };
    }

    const rawLegacy = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (rawLegacy) {
      const legacy = JSON.parse(rawLegacy) as Record<string, unknown>;
      const done: Record<string, number> = {};
      if (legacy.done && typeof legacy.done === 'object') {
        for (const [k, v] of Object.entries(legacy.done as Record<string, unknown>)) {
          if (typeof v === 'number' && v > 0) {
            // Legacy keys were like "wc0", "tel1", etc. Convert to "wc:0"
            const match = LEGACY_MOD_IDS.find((id) => k.startsWith(id) && /^\d+$/.test(k.slice(id.length)));
            if (match) {
              done[`${match}:${k.slice(match.length)}`] = v;
            }
          }
        }
      }
      return {
        ...fallback,
        n: typeof legacy.n === 'string' && legacy.n.trim() ? legacy.n.slice(0, 20) : fallback.n,
        pts: typeof legacy.pts === 'number' && legacy.pts >= 0 ? legacy.pts : 0,
        done,
        badges: Array.isArray(legacy.badges) ? legacy.badges.filter((b): b is string => typeof b === 'string') : [],
        scores: sanitizeScores(legacy.scores),
        ext: Array.isArray(legacy.ext) ? legacy.ext.filter(isValidDbQuestion) : [],
        dburl: typeof legacy.dburl === 'string' ? legacy.dburl : '',
        euSeen: Boolean(legacy.euSeen),
        introSeen: true,
      };
    }
  } catch {
    // Ignore malformed storage and return defaults
  }
  return fallback;
}

export function savePlayerState(state: PlayerState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-browsing errors
  }
}

export function appendScore(scores: ScoreEntry[], entry: ScoreEntry): ScoreEntry[] {
  return [...scores, entry].sort((a, b) => b.p - a.p).slice(0, 10);
}
