import React, { useRef, useState } from 'react';
import { ArrowLeft, BookOpen, Database, Download, Link as LinkIcon, Trash2, Upload } from 'lucide-react';
import { useQuest } from '../../context/QuestContext';
import { getMergedDbQuestions, QUESTIONS_DB, TECH_DOMAINS } from '../../data/questionsDb';
import type { DbQuestion } from '../../types/quest';

export function DatabaseView() {
  const {
    player,
    navigatePlanet,
    fetchExternalDatabase,
    setExternalQuestions,
    clearExternalQuestions,
    openGlossary,
  } = useQuest();

  const [urlInput, setUrlInput] = useState(player.dburl);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const totalCombined = TECH_DOMAINS.reduce(
    (sum, d) => sum + getMergedDbQuestions(d.id, player.ext).length,
    0
  );

  const handleLoadUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatusMessage(null);
    const result = await fetchExternalDatabase(urlInput);
    setStatusMessage(result.message);
    setLoading(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const list = (Array.isArray(parsed) ? parsed : parsed?.questions ?? []) as DbQuestion[];
        const count = setExternalQuestions(list);
        setStatusMessage(`✅ ${count} questions valides importées depuis « ${file.name} ».`);
      } catch {
        setStatusMessage('❌ Fichier JSON invalide ou illisible.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleExport = () => {
    const allMerged: DbQuestion[] = TECH_DOMAINS.flatMap((d) =>
      getMergedDbQuestions(d.id, player.ext)
    );
    const payload = JSON.stringify({ version: 1, questions: allMerged }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const href = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = href;
    link.download = 'questions-db.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(href);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigatePlanet(player.loc)}
          className="inline-flex items-center gap-2 rounded-lg border border-teal-700/60 bg-[#0b2228] px-3.5 py-2 text-sm font-medium text-teal-100 hover:bg-teal-900/50 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour à la carte
        </button>

        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold text-teal-200/75 tabular-nums">
            {QUESTIONS_DB.length} intégrées · {player.ext.length} importées · {totalCombined} actives
          </span>
          <button
            type="button"
            onClick={openGlossary}
            className="inline-flex items-center gap-2 rounded-lg border border-teal-700/60 bg-[#0b2228] px-3 py-1.5 text-xs font-medium text-teal-200 hover:bg-teal-900/50 cursor-pointer"
          >
            <BookOpen className="h-3.5 w-3.5" />
            Glossaire
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-teal-700/60 bg-gradient-to-br from-[#0e2a30] via-[#0f2329] to-[#0b1b22] p-6 space-y-6 shadow-xl">
        <div className="flex items-center gap-2.5">
          <Database className="h-6 w-6 text-teal-300" />
          <div>
            <h1 className="font-display text-2xl font-extrabold text-white">
              Base de questions techniques
            </h1>
            <p className="text-sm text-teal-100/80">
              Alimente les zones avancées sur chaque planète. Tu peux importer ou synchroniser un
              fichier JSON externe (ex. Google Drive).
            </p>
          </div>
        </div>

        {/* Counts per domain */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {TECH_DOMAINS.map((domain) => {
            const count = getMergedDbQuestions(domain.id, player.ext).length;
            return (
              <div
                key={domain.id}
                className="rounded-xl border border-teal-800/75 bg-[#07161b] px-3.5 py-3"
              >
                <div className="text-xs text-teal-200/75">{domain.label}</div>
                <div className="mt-1 font-mono text-lg font-bold text-white tabular-nums">
                  {count} <span className="text-xs font-normal text-teal-200/60">questions</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* URL loader */}
        <form
          onSubmit={handleLoadUrl}
          className="rounded-xl border border-teal-800/75 bg-[#07161b]/85 p-4 space-y-3"
        >
          <label htmlFor="db-url-input" className="block text-sm font-semibold text-white">
            Lien JSON ou Google Drive (partage public)
          </label>
          <div className="flex flex-wrap gap-2">
            <input
              id="db-url-input"
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://drive.google.com/file/d/..."
              className="w-full sm:flex-1 sm:min-w-[240px] rounded-lg border border-teal-700/80 bg-[#061519] px-3.5 py-2.5 text-sm text-white placeholder:text-teal-200/40 focus:border-teal-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-500 disabled:opacity-50 cursor-pointer"
            >
              <LinkIcon className="h-4 w-4" />
              {loading ? 'Chargement…' : 'Charger le lien'}
            </button>
          </div>
        </form>

        {/* File actions */}
        <div className="flex flex-wrap items-center gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-lg border border-teal-700/70 bg-[#07161b] px-4 py-2.5 text-sm font-semibold text-teal-100 hover:bg-teal-900/50 cursor-pointer"
          >
            <Upload className="h-4 w-4" />
            Importer un fichier (.json)
          </button>

          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded-lg border border-teal-700/70 bg-[#07161b] px-4 py-2.5 text-sm font-semibold text-teal-100 hover:bg-teal-900/50 cursor-pointer"
          >
            <Download className="h-4 w-4" />
            Exporter questions-db.json
          </button>

          {player.ext.length > 0 && (
            <button
              type="button"
              onClick={() => {
                clearExternalQuestions();
                setUrlInput('');
                setStatusMessage('Base externe effacée.');
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-sm font-semibold text-rose-200 hover:bg-rose-500/20 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
              Purger l’import ({player.ext.length})
            </button>
          )}
        </div>

        {statusMessage && (
          <div className="rounded-lg border border-teal-700/60 bg-[#07161b] px-4 py-3 text-sm text-teal-50">
            {statusMessage}
          </div>
        )}

        <div className="rounded-xl border border-teal-800/75 bg-[#061519] p-4 text-xs text-teal-200/75 space-y-1">
          <div className="font-semibold text-teal-100">Format JSON attendu</div>
          <p>
            Tableau de questions ou objet{' '}
            <code className="text-teal-300">{`{ "version": 1, "questions": [...] }`}</code> avec{' '}
            <code className="text-teal-300">tech</code> (
            {TECH_DOMAINS.map((d) => d.id).join(', ')}), <code className="text-teal-300">t</code>{' '}
            (<code className="text-teal-300">q</code>, <code className="text-teal-300">tf</code>,{' '}
            <code className="text-teal-300">dd</code>, <code className="text-teal-300">pa</code>),{' '}
            <code className="text-teal-300">q</code> et <code className="text-teal-300">e</code>.
          </p>
        </div>
      </div>
    </div>
  );
}
