export type TechDomain =
  | 'wc'
  | 'tel'
  | 'net'
  | 'gws'
  | 'tms'
  | 'ad'
  | 'exc'
  | 'pki'
  | 'win'
  | 'lin'
  | 'lan'
  | 'wifi'
  | 'wan'
  | 'sec'
  | 'cld'
  | 'ctn'
  | 'db';

export type PlanetId =
  | 'earth'
  | 'underwater'
  | 'newyork'
  | 'paris'
  | 'history_ship'
  | 'moon'
  | 'venus'
  | 'mars'
  | 'europe'
  | 'saturn'
  | 'jupiter'
  | 'pluton'
  | 'titan'
  | 'titan_ai'
  | 'titan_surface'
  | 'pandora'
  | 'tataouine'
  | 'arakis'
  | 'lumeris'
  | 'altair_ice'
  | 'forb'
  | 'cybermoon'
  | 'station'
  | 'solar';

export interface QcmQuestion {
  t: 'q';
  q: string;
  o: string[];
  a: number;
  e: string;
  tech?: TechDomain;
  tags?: string;
}

export interface TrueFalseQuestion {
  t: 'tf';
  q: string;
  a: boolean;
  e: string;
  tech?: TechDomain;
  tags?: string;
}

export interface DragDropQuestion {
  t: 'dd';
  q: string;
  p: [string, string][];
  e: string;
  tech?: TechDomain;
  tags?: string;
}

export interface OrderQuestion {
  t: 'pa';
  q: string;
  s: string[];
  e: string;
  tech?: TechDomain;
  tags?: string;
}

export interface LabField {
  label: string;
  accepted: string[];
  placeholder?: string;
}

export interface LabQuestion {
  t: 'lab';
  q: string;
  f: [string, string[], string?][];
  e: string;
}

export type Question =
  | QcmQuestion
  | TrueFalseQuestion
  | DragDropQuestion
  | OrderQuestion
  | LabQuestion;

export type DbQuestion = (QcmQuestion | TrueFalseQuestion | DragDropQuestion | OrderQuestion) & {
  tech: TechDomain;
  tags?: string;
};

export type DiagramNode = [label: string, x: number, y: number, variant?: 'c' | 'x'];
export type DiagramLink = [fromIdx: number, toIdx: number, label: string];

export interface Lesson {
  t: string;
  txt: string;
  ex: string;
  n: DiagramNode[];
  l: DiagramLink[];
  qs: Question[];
  code?: string;
  interactiveDiagram?: 'visio-universal' | 'visio-vendors' | 'cisco-arch';
  practiceLab?: { track: 'visio' | 'toip'; labIdx: number };
  defaultNode?: string;
  chapter?: string;
}

export interface ModuleDef {
  id: string;
  name: string;
  ic: string;
  lv: Lesson[];
}

export interface WorldDef {
  id: string;
  n: string;
  ic: string;
  planet: Exclude<
    PlanetId,
    | 'forb'
    | 'station'
    | 'titan'
    | 'titan_ai'
    | 'titan_surface'
    | 'pandora'
    | 'tataouine'
    | 'arakis'
    | 'lumeris'
    | 'altair_ice'
    | 'solar'
  >;
  x: number;
  y: number;
  moduleId?: string;
  advTech?: TechDomain;
  requiresModuleId?: string;
  d: string;
  say: string;
  dec: string[];
}

export interface ScoreEntry {
  n: string;
  p: number;
  d: string;
}

export interface PlayerState {
  n: string;
  pts: number;
  done: Record<string, number>;
  badges: string[];
  scores: ScoreEntry[];
  loc: PlanetId;
  posWorldId: string;
  ext: DbQuestion[];
  dburl: string;
  euSeen: boolean;
  introSeen: boolean;
}

export type AppView =
  | { type: 'map'; planet: PlanetId }
  | { type: 'world'; worldId: string }
  | { type: 'briefing'; moduleId: string; levelIdx: number; worldId?: string }
  | { type: 'quiz'; mode: 'level'; moduleId: string; levelIdx: number; worldId?: string }
  | { type: 'quiz'; mode: 'challenge' }
  | { type: 'quiz'; mode: 'adv'; tech: TechDomain; worldId: string }
  | { type: 'result'; mode: 'level' | 'challenge' | 'adv'; okCount: number; total: number; moduleId?: string; levelIdx?: number; worldId?: string; tech?: TechDomain; newBadges: string[]; bonus: number }
  | { type: 'glossary' }
  | { type: 'scores' }
  | { type: 'database' };

export interface PingMessage {
  id: string;
  from: 'bot' | 'user';
  text: string;
  links?: { label: string; moduleId: string; levelIdx: number; locked: boolean }[];
  webSearchQuery?: string;
}
