import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { GLOSSARY, lookupGlossaryTerm, normalizeText } from '../data/glossary';
import { isLevelLocked, isModuleCompleted, levelKey, MODULES, MODULES_BY_ID } from '../data/modules';
import { isValidDbQuestion } from '../data/questionsDb';
import { BADGES, WORLDS_BY_ID } from '../data/worlds';
import type {
  AppView,
  DbQuestion,
  PingMessage,
  PlanetId,
  PlayerState,
  TechDomain,
} from '../types/quest';
import { playFeedbackTone } from '../utils/sound';
import { appendScore, createDefaultState, loadPlayerState, savePlayerState } from '../utils/storage';

interface QuestContextValue {
  player: PlayerState;
  view: AppView;
  setView: (view: AppView) => void;
  pingMessages: PingMessage[];
  pingOpen: boolean;
  pingUnread: boolean;
  pingLoading: boolean;
  setPingOpen: (open: boolean) => void;
  quipText: string | null;
  quip: (text: string) => void;
  sayPing: (text: string, links?: PingMessage['links'], webSearchQuery?: string) => void;
  askPing: (query: string) => Promise<void>;
  searchQuery: string | null;
  openSearch: (query: string) => void;
  closeSearch: () => void;
  tooltipTerm: string | null;
  openTooltip: (term: string) => void;
  closeTooltip: () => void;
  muted: boolean;
  toggleMute: () => void;
  introOpen: boolean;
  openIntro: () => void;
  closeIntro: () => void;
  glossaryOpen: boolean;
  openGlossary: () => void;
  closeGlossary: () => void;
  rocketLaunchActive: boolean;
  startRocketLaunch: () => void;
  cancelRocketLaunch: () => void;
  navigatePlanet: (planet: PlanetId) => void;
  openWorld: (worldId: string) => void;
  startBriefing: (moduleId: string, levelIdx: number, worldId?: string) => void;
  startLevelQuiz: (moduleId: string, levelIdx: number, worldId?: string) => void;
  startChallenge: () => void;
  startAdvQuiz: (tech: TechDomain, worldId: string) => void;
  awardPoints: (delta: number) => void;
  unlockBadge: (badgeId: string, bonusPts?: number) => boolean;
  finishLevel: (moduleId: string, levelIdx: number, okCount: number, total: number, worldId?: string) => void;
  finishChallenge: (okCount: number, total: number) => void;
  finishAdv: (tech: TechDomain, worldId: string, okCount: number, total: number) => void;
  updateAgentName: (name: string) => void;
  markEuropeSeen: () => void;
  setExternalQuestions: (questions: DbQuestion[], url?: string) => number;
  clearExternalQuestions: () => void;
  fetchExternalDatabase: (url: string) => Promise<{ ok: boolean; count?: number; message: string }>;
  resetProgress: () => void;
  playSound: (kind: 'ok' | 'ko' | 'win' | 'launch') => void;
}

const QuestContext = createContext<QuestContextValue | null>(null);

const INITIAL_PING_MESSAGE: PingMessage = {
  id: 'welcome',
  from: 'bot',
  text: 'Inspecteur Ping, spécialiste des paquets disparus 🕵️ ! Décris-moi la scène du crime ou demande-moi une définition. Essaie « c’est quoi un CUBE ? »',
};

const STOP_WORDS = new Set([
  'comment',
  'quel',
  'quelle',
  'quoi',
  'pour',
  'dans',
  'faire',
  'fonctionne',
  'sert',
  'avec',
  'explique',
]);

export function QuestProvider({ children }: { children: React.ReactNode }) {
  const shouldShowIntroOnBoot = (st: PlayerState): boolean => {
    if (!st.introSeen) return true;
    try {
      if (typeof window !== 'undefined' && window.location.protocol === 'file:') {
        return !sessionStorage.getItem('orbitalhoneypot_intro_session');
      }
    } catch {
      // Ignore storage errors
    }
    return false;
  };

  const [player, setPlayer] = useState<PlayerState>(() => {
    const st = loadPlayerState();
    return shouldShowIntroOnBoot(st) ? { ...st, loc: 'earth' } : st;
  });
  const [view, setView] = useState<AppView>(() => {
    const st = loadPlayerState();
    return {
      type: 'map',
      planet: shouldShowIntroOnBoot(st) ? 'earth' : st.loc,
    };
  });
  const [pingMessages, setPingMessages] = useState<PingMessage[]>([INITIAL_PING_MESSAGE]);
  const [pingOpen, setPingOpenState] = useState(false);
  const [pingUnread, setPingUnread] = useState(false);
  const [pingLoading, setPingLoading] = useState(false);
  const pingMessagesRef = useRef<PingMessage[]>(pingMessages);
  pingMessagesRef.current = pingMessages;
  const [quipText, setQuipText] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string | null>(null);
  const [tooltipTerm, setTooltipTerm] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const [introOpen, setIntroOpen] = useState(() => shouldShowIntroOnBoot(loadPlayerState()));
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [rocketLaunchActive, setRocketLaunchActive] = useState(false);

  const quipTimerRef = useRef<number | null>(null);

  useEffect(() => {
    savePlayerState(player);
  }, [player]);

  // Auto-load external database URL on startup if configured
  useEffect(() => {
    if (!player.dburl) return;
    const url = player.dburl;
    const match = url.match(/\/d\/([\w-]+)|[?&]id=([\w-]+)/);
    const resolved = match ? `https://drive.google.com/uc?export=download&id=${match[1] || match[2]}` : url;
    const controller = new AbortController();
    fetch(resolved, { signal: controller.signal })
      .then((r) => r.json())
      .then((data) => {
        const list = (Array.isArray(data) ? data : (data?.questions ?? [])).filter(isValidDbQuestion);
        if (list.length) {
          setPlayer((prev) => ({ ...prev, ext: list }));
        }
      })
      .catch(() => {
        // Silent fallback on initial background sync
      });
    return () => controller.abort();
    // Only run once on mount if a URL was stored
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    return () => {
      if (quipTimerRef.current) window.clearTimeout(quipTimerRef.current);
    };
  }, []);

  const setPingOpen = useCallback((open: boolean) => {
    setPingOpenState(open);
    if (open) setPingUnread(false);
  }, []);

  const quip = useCallback((text: string) => {
    setQuipText(text);
    if (quipTimerRef.current) window.clearTimeout(quipTimerRef.current);
    quipTimerRef.current = window.setTimeout(() => setQuipText(null), 3500);
  }, []);

  const sayPing = useCallback(
    (text: string, links?: PingMessage['links'], webSearchQuery?: string) => {
      setPingMessages((prev) => [
        ...prev.slice(-40),
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          from: 'bot',
          text,
          links,
          webSearchQuery,
        },
      ]);
      if (!pingOpen) setPingUnread(true);
    },
    [pingOpen]
  );

  const askPing = useCallback(
    async (rawQuery: string) => {
      const q = rawQuery.trim();
      if (!q) return;

      const userMsg: PingMessage = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}-u`,
        from: 'user',
        text: q,
      };
      const recentHistory = pingMessagesRef.current
        .slice(-6)
        .map((m) => ({ from: m.from, text: m.text }));

      setPingMessages((prev) => [...prev.slice(-40), userMsg]);

      // Match local glossary & training modules immediately for useful quick links
      const { term, cleaned } = lookupGlossaryTerm(q);
      const words = cleaned.split(/[^a-z0-9.]+/).filter((w) => w.length > 3 && !STOP_WORDS.has(w));
      const scored: { score: number; moduleId: string; levelIdx: number; title: string }[] = [];

      MODULES.forEach((mod) => {
        mod.lv.forEach((lv, levelIdx) => {
          const haystack = normalizeText(`${lv.t} ${lv.txt.replace(/<[^>]+>/g, ' ')} ${lv.ex}`);
          const score = words.filter((w) => haystack.includes(w)).length;
          if (score > 0) {
            scored.push({ score, moduleId: mod.id, levelIdx, title: lv.t });
          }
        });
      });
      scored.sort((a, b) => b.score - a.score);

      const links = scored
        .slice(0, 2)
        .filter((s) => s.score >= (term ? 2 : 1))
        .map((s) => ({
          label: s.title,
          moduleId: s.moduleId,
          levelIdx: s.levelIdx,
          locked: isLevelLocked(s.moduleId, s.levelIdx, player.done),
        }));

      setPingLoading(true);
      try {
        const res = await fetch('/api/ping/ask', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ question: q, history: recentHistory }),
        });
        const data = (await res.json().catch(() => ({}))) as { answer?: string; error?: string };
        if (!res.ok || !data.answer) {
          const errDetail = data.error || `Erreur serveur (${res.status}).`;
          const fallbackHint = term ? `\n\nDéfinition locale (${term}) : ${GLOSSARY[term]}` : '';
          setPingMessages((prev) => [
            ...prev.slice(-40),
            {
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}-e`,
              from: 'bot',
              text: `Service technique indisponible : ${errDetail}${fallbackHint}`,
              links,
              webSearchQuery: q,
            },
          ]);
          return;
        }
        const answerText = data.answer;
        setPingMessages((prev) => [
          ...prev.slice(-40),
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}-b`,
            from: 'bot',
            text: answerText,
            links,
            webSearchQuery: q,
          },
        ]);
      } catch {
        const fallbackHint = term
          ? `\n\nDéfinition locale (${term}) : ${GLOSSARY[term]}`
          : '';
        setPingMessages((prev) => [
          ...prev.slice(-40),
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}-e`,
            from: 'bot',
            text: `Impossible de joindre le serveur d’analyse d’Inspecteur Ping.${fallbackHint}`,
            links,
            webSearchQuery: q,
          },
        ]);
      } finally {
        setPingLoading(false);
      }
    },
    [player.done]
  );

  const openSearch = useCallback((query: string) => {
    if (query.trim()) setSearchQuery(query.trim());
  }, []);

  const closeSearch = useCallback(() => setSearchQuery(null), []);

  const openTooltip = useCallback((term: string) => {
    if (GLOSSARY[term]) setTooltipTerm(term);
  }, []);

  const closeTooltip = useCallback(() => setTooltipTerm(null), []);

  const toggleMute = useCallback(() => setMuted((m) => !m), []);

  const openIntro = useCallback(() => setIntroOpen(true), []);

  const closeIntro = useCallback(() => {
    setIntroOpen(false);
    try {
      sessionStorage.setItem('orbitalhoneypot_intro_session', '1');
    } catch {
      // Ignore storage errors
    }
    setView({ type: 'map', planet: 'earth' });
    setPlayer((prev) => ({
      ...prev,
      loc: 'earth',
      introSeen: true,
    }));
  }, []);

  const openGlossary = useCallback(() => setGlossaryOpen(true), []);
  const closeGlossary = useCallback(() => setGlossaryOpen(false), []);

  const playSound = useCallback(
    (kind: 'ok' | 'ko' | 'win' | 'launch') => {
      playFeedbackTone(kind, muted);
    },
    [muted]
  );

  const navigatePlanet = useCallback((planet: PlanetId) => {
    setPlayer((prev) => ({ ...prev, loc: planet }));
    setView({ type: 'map', planet });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const startRocketLaunch = useCallback(() => {
    playFeedbackTone('launch', muted);
    setRocketLaunchActive(true);
  }, [muted]);

  const cancelRocketLaunch = useCallback(() => {
    setRocketLaunchActive(false);
    setPlayer((prev) => ({ ...prev, loc: 'station' }));
    setView({ type: 'map', planet: 'station' });
    quip('Bienvenue à bord de la station !');
  }, [quip]);

  const openWorld = useCallback(
    (worldId: string) => {
      const world = WORLDS_BY_ID[worldId];
      if (!world) return;
      setPlayer((prev) => ({ ...prev, posWorldId: worldId, loc: world.planet }));
      setView({ type: 'world', worldId });
      sayPing(world.say);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [sayPing]
  );

  const startBriefing = useCallback((moduleId: string, levelIdx: number, worldId?: string) => {
    setView({ type: 'briefing', moduleId, levelIdx, worldId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const startLevelQuiz = useCallback((moduleId: string, levelIdx: number, worldId?: string) => {
    setView({ type: 'quiz', mode: 'level', moduleId, levelIdx, worldId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const startChallenge = useCallback(() => {
    setView({ type: 'quiz', mode: 'challenge' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const startAdvQuiz = useCallback((tech: TechDomain, worldId: string) => {
    setView({ type: 'quiz', mode: 'adv', tech, worldId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const awardPoints = useCallback((delta: number) => {
    setPlayer((prev) => ({ ...prev, pts: prev.pts + delta }));
  }, []);

  const unlockBadge = useCallback(
    (badgeId: string, bonusPts = 0): boolean => {
      if (!BADGES[badgeId]) return false;
      let newlyUnlocked = false;
      setPlayer((prev) => {
        if (prev.badges.includes(badgeId)) return prev;
        newlyUnlocked = true;
        const nextPts = prev.pts + bonusPts;
        return {
          ...prev,
          pts: nextPts,
          badges: [...prev.badges, badgeId],
          scores:
            bonusPts > 0
              ? appendScore(prev.scores, {
                  n: prev.n,
                  p: nextPts,
                  d: new Date().toLocaleDateString('fr-FR'),
                })
              : prev.scores,
        };
      });
      if (newlyUnlocked) playFeedbackTone('win', muted);
      return newlyUnlocked;
    },
    [muted]
  );

  const finishLevel = useCallback(
    (moduleId: string, levelIdx: number, okCount: number, total: number, worldId?: string) => {
      const passed = okCount >= Math.ceil(total * 0.6);
      const stars = okCount === total ? 3 : passed ? (okCount >= total - 1 ? 2 : 1) : 0;
      const bonus = passed ? stars * 50 : 0;
      const newBadges: string[] = [];

      setPlayer((prev) => {
        const nextDone = { ...prev.done };
        const nextBadges = [...prev.badges];
        const addBadge = (id: string) => {
          if (BADGES[id] && !nextBadges.includes(id)) {
            nextBadges.push(id);
            newBadges.push(id);
          }
        };

        if (passed) {
          const k = levelKey(moduleId, levelIdx);
          nextDone[k] = Math.max(nextDone[k] || 0, stars);
          addBadge('first');
          if (stars === 3) addBadge('perf');
          if (isModuleCompleted(moduleId, nextDone)) {
            addBadge(moduleId);
          }
        }

        const nextPts = prev.pts + bonus;
        return {
          ...prev,
          pts: nextPts,
          done: nextDone,
          badges: nextBadges,
          scores: appendScore(prev.scores, {
            n: prev.n,
            p: nextPts,
            d: new Date().toLocaleDateString('fr-FR'),
          }),
        };
      });

      if (passed) playFeedbackTone('win', muted);
      setView({
        type: 'result',
        mode: 'level',
        okCount,
        total,
        moduleId,
        levelIdx,
        worldId,
        newBadges,
        bonus,
      });
    },
    [muted]
  );

  const finishChallenge = useCallback(
    (okCount: number, total: number) => {
      const newBadges: string[] = [];
      setPlayer((prev) => {
        const nextBadges = [...prev.badges];
        if (okCount >= 5 && !nextBadges.includes('ch')) {
          nextBadges.push('ch');
          newBadges.push('ch');
        }
        return {
          ...prev,
          badges: nextBadges,
          scores: appendScore(prev.scores, {
            n: `${prev.n} ⚡`,
            p: prev.pts,
            d: new Date().toLocaleDateString('fr-FR'),
          }),
        };
      });
      if (okCount >= 5) playFeedbackTone('win', muted);
      setView({
        type: 'result',
        mode: 'challenge',
        okCount,
        total,
        newBadges,
        bonus: 0,
      });
    },
    [muted]
  );

  const finishAdv = useCallback(
    (tech: TechDomain, worldId: string, okCount: number, total: number) => {
      const passed = okCount >= Math.ceil(total * 0.6);
      const bonus = okCount >= total - 1 ? 100 : 0;
      const newBadges: string[] = [];
      const badgeId = `adv${tech}`;

      setPlayer((prev) => {
        const nextBadges = [...prev.badges];
        if (passed && BADGES[badgeId] && !nextBadges.includes(badgeId)) {
          nextBadges.push(badgeId);
          newBadges.push(badgeId);
        }
        const nextPts = prev.pts + bonus;
        return {
          ...prev,
          pts: nextPts,
          badges: nextBadges,
          scores: appendScore(prev.scores, {
            n: `${prev.n} 🎲`,
            p: nextPts,
            d: new Date().toLocaleDateString('fr-FR'),
          }),
        };
      });

      if (passed) playFeedbackTone('win', muted);
      setView({
        type: 'result',
        mode: 'adv',
        tech,
        worldId,
        okCount,
        total,
        newBadges,
        bonus,
      });
    },
    [muted]
  );

  const updateAgentName = useCallback((name: string) => {
    const clean = name.slice(0, 20);
    setPlayer((prev) => ({ ...prev, n: clean || 'Agent X' }));
  }, []);

  const markEuropeSeen = useCallback(() => {
    setPlayer((prev) => (prev.euSeen ? prev : { ...prev, euSeen: true }));
  }, []);

  const setExternalQuestions = useCallback((questions: DbQuestion[], url?: string) => {
    const valid = questions.filter(isValidDbQuestion);
    setPlayer((prev) => ({
      ...prev,
      ext: valid,
      ...(url !== undefined ? { dburl: url } : {}),
    }));
    return valid.length;
  }, []);

  const clearExternalQuestions = useCallback(() => {
    setPlayer((prev) => ({ ...prev, ext: [], dburl: '' }));
  }, []);

  const fetchExternalDatabase = useCallback(
    async (url: string) => {
      const trimmed = url.trim();
      if (!trimmed) {
        return { ok: false, message: 'Veuillez coller un lien JSON ou Google Drive.' };
      }
      const match = trimmed.match(/\/d\/([\w-]+)|[?&]id=([\w-]+)/);
      const resolved = match
        ? `https://drive.google.com/uc?export=download&id=${match[1] || match[2]}`
        : trimmed;
      try {
        const res = await fetch(resolved);
        const data = await res.json();
        const rawList = Array.isArray(data) ? data : data?.questions ?? [];
        const valid = rawList.filter(isValidDbQuestion);
        setPlayer((prev) => ({ ...prev, ext: valid, dburl: trimmed }));
        return {
          ok: true,
          count: valid.length,
          message: `✅ ${valid.length} questions chargées depuis le lien.`,
        };
      } catch {
        return {
          ok: false,
          message:
            '⚠️ Chargement impossible (réseau ou accès CORS bloqué par le navigateur). Utilise « Importer un fichier ».',
        };
      }
    },
    []
  );

  const resetProgress = useCallback(() => {
    setPlayer((prev) => {
      const fresh = createDefaultState();
      return {
        ...fresh,
        n: prev.n,
        ext: prev.ext,
        dburl: prev.dburl,
        introSeen: true,
      };
    });
    sayPing('🧹 Progression réinitialisée : tout repart de zéro !');
    quip('Score remis à zéro !');
  }, [quip, sayPing]);

  // Helper check kept exported via context implicitly when needed
  void MODULES_BY_ID;

  return (
    <QuestContext.Provider
      value={{
        player,
        view,
        setView,
        pingMessages,
        pingOpen,
        pingUnread,
        pingLoading,
        setPingOpen,
        quipText,
        quip,
        sayPing,
        askPing,
        searchQuery,
        openSearch,
        closeSearch,
        tooltipTerm,
        openTooltip,
        closeTooltip,
        muted,
        toggleMute,
        introOpen,
        openIntro,
        closeIntro,
        glossaryOpen,
        openGlossary,
        closeGlossary,
        rocketLaunchActive,
        startRocketLaunch,
        cancelRocketLaunch,
        navigatePlanet,
        openWorld,
        startBriefing,
        startLevelQuiz,
        startChallenge,
        startAdvQuiz,
        awardPoints,
        unlockBadge,
        finishLevel,
        finishChallenge,
        finishAdv,
        updateAgentName,
        markEuropeSeen,
        setExternalQuestions,
        clearExternalQuestions,
        fetchExternalDatabase,
        resetProgress,
        playSound,
      }}
    >
      {children}
    </QuestContext.Provider>
  );
}

export function useQuest(): QuestContextValue {
  const ctx = useContext(QuestContext);
  if (!ctx) throw new Error('useQuest must be used within QuestProvider');
  return ctx;
}
