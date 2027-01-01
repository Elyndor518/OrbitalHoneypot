import * as THREE from 'three';
import type { PlanetId } from '../../../types/quest';

export type Explorer3DPlanet = 'venus' | 'mars' | 'europe' | 'saturn' | 'jupiter' | 'pluton' | 'forb' | 'cybermoon';

export interface OutpostEntry {
  worldId: string;
  label: string;
  x: number;
  z: number;
  requiresModuleId?: string;
  group: THREE.Group;
  beacon: THREE.Mesh;
  dish?: THREE.Group;
  visible: boolean;
}

export interface PlanetSceneContext {
  scene: THREE.Scene;
  isSoftwareGl: boolean;
  maxAnisotropy: number;
  playerDone: Record<string, number>;
  playerBadges: string[];
  track: <T extends { dispose(): void }>(d: T) => T;
}

export interface PlanetSceneHandle {
  heightAt: (x: number, z: number) => number;
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  startPose: { x: number; z: number; yaw: number };
  outposts: OutpostEntry[];
  interactiveTargets: THREE.Object3D[];
  rocketDestination: PlanetId;
  rocketLabel: string;
  rocketPos: { x: number; z: number };
  update: (dt: number, elapsed: number, cameraPos?: THREE.Vector3) => void;
  syncProgress?: (done: Record<string, number>) => void;
  triggerSpecial?: () => void;
  isMovementBlocked?: () => boolean;
  specialActionLabel?: string;
}

/** Converts 2D planet percentage coordinates (0..100) into roomy 3D world space */
export function mapPctTo3D(px: number, py: number): { x: number; z: number } {
  return {
    x: ((px - 50) / 50) * 32,
    z: ((py - 54) / 46) * 24 - 6,
  };
}
