import type {
  DiagramLink,
  DiagramNode,
  DragDropQuestion,
  LabQuestion,
  Lesson,
  OrderQuestion,
  QcmQuestion,
  Question,
  TrueFalseQuestion,
} from '../../types/quest';

export const qcm = (q: string, o: string[], a: number, e: string): QcmQuestion => ({
  t: 'q',
  q,
  o,
  a,
  e,
});

export const tf = (q: string, a: boolean, e: string): TrueFalseQuestion => ({
  t: 'tf',
  q,
  a,
  e,
});

export const dd = (q: string, p: [string, string][], e: string): DragDropQuestion => ({
  t: 'dd',
  q,
  p,
  e,
});

export const pa = (q: string, s: string[], e: string): OrderQuestion => ({
  t: 'pa',
  q,
  s,
  e,
});

export const lab = (
  q: string,
  f: [string, string[], string?][],
  e: string
): LabQuestion => ({
  t: 'lab',
  q,
  f,
  e,
});

export const lesson = (
  t: string,
  txt: string,
  ex: string,
  n: DiagramNode[],
  l: DiagramLink[],
  qs: Question[],
  code?: string,
  opts?: {
    interactiveDiagram?: Lesson['interactiveDiagram'];
    practiceLab?: Lesson['practiceLab'];
    defaultNode?: string;
    chapter?: string;
  }
): Lesson => ({
  t,
  txt,
  ex,
  n,
  l,
  qs,
  ...(code ? { code } : {}),
  ...(opts ?? {}),
});
