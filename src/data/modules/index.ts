import type { ModuleDef } from '../../types/quest';
import { CISCO_MODULES } from './cisco';
import { CLOUD_MODULES } from './cloud';
import { CYBERSECURITY_MODULES } from './cybersecurity';
import { DATABASE_MODULES } from './databases';
import { ENDPOINT_MODULES } from './endpoints';
import { MICROSOFT_AND_PKI_MODULES } from './microsoftAndPki';
import { NETWORK_MODULES } from './network';
import { WORKSPACE_MODULES } from './workspace';

// Split NETWORK_MODULES cleanly into the original progression groups
const CORE_NETWORK_IDS = new Set(['net', 'eq', 'ra', 'rl']);
const SPECIALIZED_NETWORK_IDS = new Set(['lanb', 'lana', 'wfb', 'wfa', 'wnb', 'wna']);

export const MODULES: ModuleDef[] = [
  ...CISCO_MODULES,
  ...NETWORK_MODULES.filter((m) => CORE_NETWORK_IDS.has(m.id)),
  ...WORKSPACE_MODULES,
  ...MICROSOFT_AND_PKI_MODULES,
  ...ENDPOINT_MODULES,
  ...NETWORK_MODULES.filter((m) => SPECIALIZED_NETWORK_IDS.has(m.id)),
  ...CYBERSECURITY_MODULES,
  ...CLOUD_MODULES,
  ...DATABASE_MODULES,
];

export const MODULES_BY_ID: Record<string, ModuleDef> = Object.fromEntries(
  MODULES.map((m) => [m.id, m])
);

export function getModuleById(id: string): ModuleDef | undefined {
  return MODULES_BY_ID[id];
}

export function levelKey(moduleId: string, levelIdx: number): string {
  return `${moduleId}:${levelIdx}`;
}

export function isModuleCompleted(moduleId: string, done: Record<string, number>): boolean {
  const mod = MODULES_BY_ID[moduleId];
  if (!mod) return false;
  return mod.lv.every((_, idx) => Boolean(done[levelKey(moduleId, idx)]));
}

export function isLevelLocked(
  moduleId: string,
  levelIdx: number,
  done: Record<string, number>
): boolean {
  if (levelIdx === 0) return false;
  return !done[levelKey(moduleId, levelIdx - 1)];
}

export interface GameQuizProgress {
  completedLevels: number;
  totalLevels: number;
  completedModules: number;
  totalModules: number;
  allCompleted: boolean;
}

export function getGameQuizProgress(done: Record<string, number>): GameQuizProgress {
  let completedLevels = 0;
  let totalLevels = 0;
  let completedModules = 0;

  for (const mod of MODULES) {
    totalLevels += mod.lv.length;
    let modDone = true;
    for (let idx = 0; idx < mod.lv.length; idx++) {
      if (done[levelKey(mod.id, idx)]) {
        completedLevels++;
      } else {
        modDone = false;
      }
    }
    if (mod.lv.length > 0 && modDone) {
      completedModules++;
    }
  }

  return {
    completedLevels,
    totalLevels,
    completedModules,
    totalModules: MODULES.length,
    allCompleted: totalLevels > 0 && completedLevels >= totalLevels,
  };
}

