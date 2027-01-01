/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Component, type ErrorInfo, type ReactNode } from 'react';
import { IntroCrawl } from './components/cinematics/IntroCrawl';
import { RocketLaunch } from './components/cinematics/RocketLaunch';
import { Header } from './components/layout/Header';
import { WorldDetailView } from './components/maps/WorldDetailView';
import { GlossaryModal } from './components/overlays/GlossaryModal';
import { InspectorPing } from './components/overlays/InspectorPing';
import { useDynamicGameViewport } from './utils/useDynamicGameViewport';
import { SearchModal } from './components/overlays/SearchModal';
import { TooltipPopover } from './components/overlays/TooltipPopover';
import { BriefingView } from './components/quiz/BriefingView';
import { QuizRunner } from './components/quiz/QuizRunner';
import { ResultView } from './components/quiz/ResultView';
import { SpaceStation3D } from './components/station/SpaceStation3D';
import { DatabaseView } from './components/views/DatabaseView';
import { GlossaryView } from './components/views/GlossaryView';
import { LeaderboardView } from './components/views/LeaderboardView';
import { AltairIceWorld3D } from './components/worlds/AltairIceWorld3D';
import { DesertPlanet3D } from './components/worlds/DesertPlanet3D';
import { EarthGlobe3D } from './components/worlds/EarthGlobe3D';
import { HistoryShip3D } from './components/worlds/HistoryShip3D';
import { LumerisWorld3D } from './components/worlds/LumerisWorld3D';
import { MoonWorld3D } from './components/worlds/MoonWorld3D';
import { NewYorkCity3D } from './components/worlds/NewYorkCity3D';
import { PandoraWorld3D } from './components/worlds/PandoraWorld3D';
import { ParisWorld3D } from './components/worlds/ParisWorld3D';
import { PlanetWorld3D } from './components/worlds/PlanetWorld3D';
import { SolarSystem3D } from './components/worlds/SolarSystem3D';
import { TitanAiVault3D } from './components/worlds/TitanAiVault3D';
import { TitanStargate3D } from './components/worlds/TitanStargate3D';
import { TitanSurface3D } from './components/worlds/TitanSurface3D';
import { UnderwaterWorld3D } from './components/worlds/UnderwaterWorld3D';
import { QuestProvider, useQuest } from './context/QuestContext';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error?.message || 'Erreur inattendue' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('OrbitalHoneypot ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#061519] text-slate-100 flex items-center justify-center p-6">
          <div className="max-w-lg rounded-xl border border-teal-700/60 bg-[#0b2228] p-6 space-y-3">
            <h1 className="font-display text-xl font-bold text-rose-300">
              ⚠️ Chargement interrompu
            </h1>
            <p className="text-sm text-slate-300">
              Un module graphique a rencontré une erreur : <span className="font-mono text-xs text-amber-300">{this.state.message}</span>
            </p>
            <button
              type="button"
              onClick={() => {
                try {
                  localStorage.removeItem('orbitalhoneypot_v2');
                  localStorage.removeItem('techquest_v2');
                } catch {
                  // ignore
                }
                window.location.reload();
              }}
              className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-500 cursor-pointer"
            >
              Relancer la mission
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function QuestShell() {
  const { view } = useQuest();

  const renderView = () => {
    switch (view.type) {
      case 'map':
        if (view.planet === 'solar') return <SolarSystem3D />;
        if (view.planet === 'station') return <SpaceStation3D />;
        if (view.planet === 'earth') return <EarthGlobe3D />;
        if (view.planet === 'moon') return <MoonWorld3D />;
        if (view.planet === 'underwater') return <UnderwaterWorld3D />;
        if (view.planet === 'newyork') return <NewYorkCity3D />;
        if (view.planet === 'paris') return <ParisWorld3D />;
        if (view.planet === 'history_ship') return <HistoryShip3D />;
        if (view.planet === 'titan') return <TitanStargate3D />;
        if (view.planet === 'titan_ai') return <TitanAiVault3D />;
        if (view.planet === 'titan_surface') return <TitanSurface3D />;
        if (view.planet === 'pandora') return <PandoraWorld3D />;
        if (view.planet === 'lumeris') return <LumerisWorld3D />;
        if (view.planet === 'altair_ice') return <AltairIceWorld3D />;
        if (view.planet === 'tataouine' || view.planet === 'arakis') {
          return <DesertPlanet3D key={view.planet} planet={view.planet} />;
        }
        return <PlanetWorld3D key={view.planet} planet={view.planet} />;
      case 'world':
        return <WorldDetailView key={view.worldId} worldId={view.worldId} />;
      case 'briefing':
        return (
          <BriefingView
            moduleId={view.moduleId}
            levelIdx={view.levelIdx}
            worldId={view.worldId}
          />
        );
      case 'quiz':
        if (view.mode === 'level') {
          return (
            <QuizRunner
              key={`level-${view.moduleId}-${view.levelIdx}`}
              mode="level"
              moduleId={view.moduleId}
              levelIdx={view.levelIdx}
              worldId={view.worldId}
            />
          );
        }
        if (view.mode === 'adv') {
          return (
            <QuizRunner
              key={`adv-${view.tech}-${view.worldId}`}
              mode="adv"
              tech={view.tech}
              worldId={view.worldId}
            />
          );
        }
        return <QuizRunner key="challenge" mode="challenge" />;
      case 'result':
        return (
          <ResultView
            mode={view.mode}
            okCount={view.okCount}
            total={view.total}
            moduleId={view.moduleId}
            levelIdx={view.levelIdx}
            worldId={view.worldId}
            tech={view.tech}
            newBadges={view.newBadges}
            bonus={view.bonus}
          />
        );
      case 'glossary':
        return <GlossaryView />;
      case 'scores':
        return <LeaderboardView />;
      case 'database':
        return <DatabaseView />;
    }
  };

  useDynamicGameViewport(view.type === 'map');

  return (
    <div className="min-h-screen bg-[#061519] text-slate-100">
      <Header />
      <main
        className={
          view.type === 'map'
            ? 'mx-auto w-full max-w-[97vw] 2xl:max-w-[1840px] px-2 sm:px-3 pt-2 pb-3'
            : 'mx-auto max-w-6xl px-4 py-6 pb-28'
        }
      >
        {renderView()}
      </main>
      <InspectorPing />
      <GlossaryModal />
      <SearchModal />
      <TooltipPopover />
      <RocketLaunch />
      <IntroCrawl />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-1 inset-x-0 z-10 overflow-hidden select-none"
      >
        <div className="morse-sos-drift w-full text-center">
          <span className="inline-block font-mono text-[10px] tracking-[0.45em] text-slate-300/[0.15]">
            ··· --- ···
          </span>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <QuestProvider>
        <QuestShell />
      </QuestProvider>
    </AppErrorBoundary>
  );
}
