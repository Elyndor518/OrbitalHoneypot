import { useState } from 'react';
import {
  AlertTriangle,
  Briefcase,
  CheckCircle2,
  Clock,
  GraduationCap,
  HeartPulse,
  Home,
  Laptop,
  Monitor,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';

type GeneralSectionId = 'history' | 'hardware' | 'usages' | 'balance';
type HistoryEraId = '1960' | '1984' | '2000' | 'today';
type SetupTypeId = 'personal' | 'room' | 'telepresence';
type UsageSectorId = 'work' | 'education' | 'health' | 'daily';

interface HistoryEra {
  id: HistoryEraId;
  period: string;
  title: string;
  subtitle: string;
  summary: string;
  limitationOrBreakthrough: string;
  eraLabel: string;
}

const HISTORY_ERAS: HistoryEra[] = [
  {
    id: '1960',
    period: 'Fin XIXe – 1967',
    title: 'Du rêve littéraire aux premiers prototypes',
    subtitle: 'L’époque du « visiophone » de démonstration',
    summary:
      'Très vite après l’invention du téléphone, des auteurs et ingénieurs imaginent transmettre l’image en même temps que la voix. Des cabines de démonstration apparaissent lors de grandes expositions internationales (1958, 1967).',
    limitationOrBreakthrough:
      'Curiosité technologique avant tout : les équipements étaient encombrants et inaccessibles au grand public.',
    eraLabel: 'Tube cathodique & ligne dédiée',
  },
  {
    id: '1984',
    period: '1970 – 1984',
    title: 'Les premières expérimentations réseau',
    subtitle: 'Des essais publics pionniers, notamment en France',
    summary:
      'Dans les années 1970, les centres de recherche en télécommunications (comme le CNET en France) lancent les premiers tests grandeur nature, jusqu’au programme pilote en fibre optique de Biarritz en 1984.',
    limitationOrBreakthrough:
      'Frein majeur de l’époque : les réseaux traditionnels manquaient de débit et le coût des liaisons restait prohibitif.',
    eraLabel: 'Expérimentation Biarritz / CNET',
  },
  {
    id: '2000',
    period: '1990 – 2005',
    title: 'Normalisation et salles d’entreprise',
    subtitle: 'La visioconférence s’installe dans les organisations',
    summary:
      'L’arrivée des lignes numériques puis des réseaux IP permet de définir des standards communs (H.323, SIP). Les grandes entreprises équipent des salles dédiées pour relier leurs sites sans multiplier les voyages.',
    limitationOrBreakthrough:
      'Avancée décisive : deux appareils de marques différentes commencent enfin à communiquer ensemble.',
    eraLabel: 'Standards IP & salles dédiées',
  },
  {
    id: 'today',
    period: '2010 – Aujourd’hui',
    title: 'Haut débit, navigateur et usage quotidien',
    subtitle: 'Le basculement vers le grand public et le travail hybride',
    summary:
      'Avec l’Internet haut débit, la voix sur IP (VoIP), les webcams intégrées aux smartphones/PC et les technologies web ouvertes (WebRTC), la visioconférence devient accessible en un clic, portée ensuite par l’essor massif du télétravail.',
    limitationOrBreakthrough:
      'Standard mondial : réunions d’équipe, cours en ligne, consultations et appels familiaux deviennent instantanés.',
    eraLabel: 'Fibre, 4G/5G & Cloud vidéo',
  },
];

interface HardwareSetup {
  id: SetupTypeId;
  label: string;
  tagline: string;
  participants: string;
  devices: string[];
  network: string;
  software: string;
}

const HARDWARE_SETUPS: Record<SetupTypeId, HardwareSetup> = {
  personal: {
    id: 'personal',
    label: 'Poste individuel',
    tagline: 'Ordinateur portable, tablette ou smartphone',
    participants: '1 personne face à son écran (mobilité maximale)',
    devices: [
      'Webcam intégrée ou caméra USB grand public',
      'Micro-casque (idéal contre l’écho) ou micro intégré',
      'Écran de l’appareil comme surface d’affichage',
    ],
    network: 'Wi-Fi domestique, câble Ethernet ou réseau mobile 4G/5G',
    software: 'Application installée ou simple navigateur web compatible WebRTC',
  },
  room: {
    id: 'room',
    label: 'Salle de réunion équipée',
    tagline: 'Terminal dédié pour accueillir plusieurs collègues autour d’une table',
    participants: '3 à 15 personnes réunies dans une même pièce',
    devices: [
      'Caméra grand angle ou motorisée orientée vers la table',
      'Microphones de table ou barre de son avec annulation d’écho',
      'Un ou deux grands écrans (ou vidéoprojecteur) pour voir les visages et les documents',
    ],
    network: 'Connexion filaire Ethernet d’entreprise stable et priorisée',
    software: 'Système autonome relié au service de réunion ou à l’annuaire interne',
  },
  telepresence: {
    id: 'telepresence',
    label: 'Téléprésence immersive',
    tagline: 'Environnement conçu pour donner l’impression de partager la même pièce',
    participants: 'Comités de direction ou réunions critiques multi-sites',
    devices: [
      'Plusieurs caméras et écrans haute définition à taille réelle',
      'Mobilier identique, éclairage calibré et traitement acoustique des murs',
      'Son spatialisé permettant de situer qui parle autour de la table',
    ],
    network: 'Liaison très haut débit à faible latence avec garantie de qualité',
    software: 'Plateforme d’entreprise dédiée pilotée depuis une tablette tactile',
  },
};

interface UsageSector {
  id: UsageSectorId;
  label: string;
  headline: string;
  examples: string[];
  collaborativeTools: string;
}

const USAGE_SECTORS: Record<UsageSectorId, UsageSector> = {
  work: {
    id: 'work',
    label: 'Monde professionnel',
    headline: 'Coordonner des équipes distantes et collaborer sans déplacement',
    examples: [
      'Points d’équipe quotidiens et comités de projet entre plusieurs bureaux',
      'Entretiens de recrutement, suivi commercial et support client à distance',
      'Webinaires d’entreprise et présentations de résultats',
    ],
    collaborativeTools: 'Partage d’écran, prise de contrôle, tableau blanc interactif et chat écrit.',
  },
  education: {
    id: 'education',
    label: 'Éducation & formation',
    headline: 'Maintenir le lien pédagogique en classe virtuelle',
    examples: [
      'Cours en direct pour des étudiants géographiquement dispersés',
      'Formations continues en entreprise et ateliers pratiques en sous-groupes',
      'Tutorat individuel, soutenances et conférences universitaires',
    ],
    collaborativeTools: 'Partage de diaporamas, sondages en direct, levée de main et salles de sous-groupe.',
  },
  health: {
    id: 'health',
    label: 'Santé & télémédecine',
    headline: 'Rapprocher patients et professionnels de santé',
    examples: [
      'Téléconsultations médicales pour les zones isolées ou le suivi chronique',
      'Télé-expertise entre médecins généralistes et spécialistes hospitaliers',
      'Réunions de concertation pluridisciplinaire entre établissements',
    ],
    collaborativeTools: 'Échange sécurisé d’ordonnances, de comptes rendus et d’imagerie médicale.',
  },
  daily: {
    id: 'daily',
    label: 'Services publics & vie courante',
    headline: 'Faciliter les démarches et rapprocher les proches',
    examples: [
      'Audiences, médiations ou rendez-vous administratifs à distance',
      'Appels familiaux ou amicaux internationaux en visiophonie',
      'Assemblées associatives ou réunions citoyennes accessibles depuis chez soi',
    ],
    collaborativeTools: 'Envoi instantané de liens, sous-titrage automatique et enregistrement encadré.',
  },
};

const GOOD_PRACTICES = [
  {
    id: 'light',
    label: 'Tester son micro, sa caméra et placer la lumière devant soi',
  },
  {
    id: 'access',
    label: 'Protéger l’accès à la réunion (lien privé, code ou salle d’attente)',
  },
  {
    id: 'mute',
    label: 'Couper son microphone quand on n’intervient pas pour limiter les bruits',
  },
  {
    id: 'breaks',
    label: 'Limiter l’enchaînement continu d’appels pour éviter la fatigue visuelle et mentale',
  },
] as const;

export function VisioGeneralWorkshop() {
  const [section, setSection] = useState<GeneralSectionId>('history');
  const [eraId, setEraId] = useState<HistoryEraId>('today');
  const [setupId, setSetupId] = useState<SetupTypeId>('personal');
  const [callScope, setCallScope] = useState<'point-to-point' | 'multipoint'>('multipoint');
  const [sectorId, setSectorId] = useState<UsageSectorId>('work');
  const [checkedHabits, setCheckedHabits] = useState<Record<string, boolean>>({
    light: true,
    access: true,
    mute: false,
    breaks: false,
  });

  const activeEra = HISTORY_ERAS.find((e) => e.id === eraId) ?? HISTORY_ERAS[0];
  const activeSetup = HARDWARE_SETUPS[setupId];
  const activeSector = USAGE_SECTORS[sectorId];
  const habitScore = Object.values(checkedHabits).filter(Boolean).length;

  const toggleHabit = (id: string) => {
    setCheckedHabits((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section className="rounded-xl border border-teal-700/60 bg-[#0b2228] p-4 sm:p-5 space-y-4">
      {/* Header + Definition banner */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              La visioconférence dans ses grandes lignes
            </h2>
            <p className="text-xs leading-relaxed text-teal-100/80 max-w-[76ch] mt-0.5">
              Aussi appelée vidéoconférence, elle associe la transmission en direct de la voix et de l’image animée
              entre deux personnes (<strong className="text-white">visiophonie</strong>) ou plusieurs participants (
              <strong className="text-white">réunion multipoint</strong>), souvent enrichie du partage d’écran ou de documents.
            </p>
          </div>
        </div>

        {/* 4 general thematic tabs */}
        <div className="flex flex-wrap gap-1.5 rounded-lg border border-teal-800/60 bg-[#07161a] p-1">
          {(
            [
              ['history', 'Histoire & essor', Clock],
              ['hardware', 'Matériel & formats', Monitor],
              ['usages', 'Usages & services', Briefcase],
              ['balance', 'Avantages, limites & réflexes', ShieldCheck],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSection(id)}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                section === id
                  ? 'bg-teal-600 text-white'
                  : 'text-teal-100/75 hover:text-white hover:bg-[#0f2b31]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* SECTION 1: HISTOIRE & ESSOR */}
      {section === 'history' && (
        <div className="grid gap-4 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 space-y-2">
            {HISTORY_ERAS.map((era) => {
              const selected = era.id === activeEra.id;
              return (
                <button
                  key={era.id}
                  type="button"
                  onClick={() => setEraId(era.id)}
                  className={`w-full rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                    selected
                      ? 'border-teal-400 bg-teal-950/60 text-white'
                      : 'border-teal-900/70 bg-[#07161b] text-teal-100/80 hover:border-teal-700 hover:bg-[#0c242b]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-teal-300 tabular-nums">{era.period}</span>
                    <span className="text-[11px] text-teal-200/70">{era.eraLabel}</span>
                  </div>
                  <div className="mt-1 text-sm font-bold leading-snug">{era.title}</div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7 rounded-xl border border-teal-800/70 bg-[#0e2830] p-4 sm:p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-3.5">
              <div>
                <div className="text-xs font-semibold text-teal-300 tabular-nums">{activeEra.period}</div>
                <h3 className="font-display text-xl font-bold text-white mt-0.5">{activeEra.title}</h3>
                <p className="text-xs text-teal-200/80 mt-0.5">{activeEra.subtitle}</p>
              </div>

              {/* Clean SVG era evolution graphic */}
              <svg
                viewBox="0 0 560 120"
                className="w-full h-auto rounded-lg border border-teal-900/80 bg-[#061519]"
                role="img"
                aria-label={`Évolution historique : ${activeEra.period}`}
              >
                <line x1="56" y1="54" x2="504" y2="54" stroke="#134e4a" strokeWidth="3" strokeLinecap="round" />
                {HISTORY_ERAS.map((era, idx) => {
                  const cx = 76 + idx * 136;
                  const active = era.id === activeEra.id;
                  return (
                    <g key={era.id}>
                      <circle
                        cx={cx}
                        cy={54}
                        r={active ? 14 : 9}
                        fill={active ? '#0d9488' : '#081b21'}
                        stroke={active ? '#5eead4' : '#2dd4bf'}
                        strokeWidth={active ? 3 : 1.5}
                      />
                      <text
                        x={cx}
                        y={58}
                        textAnchor="middle"
                        className={`text-[10px] font-bold ${active ? 'fill-white' : 'fill-teal-300'}`}
                      >
                        {idx + 1}
                      </text>
                      <text
                        x={cx}
                        y={90}
                        textAnchor="middle"
                        className={`text-[10px] font-semibold ${active ? 'fill-teal-200' : 'fill-slate-400'}`}
                      >
                        {era.period}
                      </text>
                    </g>
                  );
                })}
              </svg>

              <p className="text-sm leading-relaxed text-teal-50">{activeEra.summary}</p>
            </div>

            <div className="rounded-lg border border-amber-500/35 bg-amber-950/25 p-3">
              <div className="text-xs font-semibold text-amber-300">Ce qu’il faut retenir</div>
              <p className="mt-1 text-xs leading-relaxed text-slate-200">
                {activeEra.limitationOrBreakthrough}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: MATÉRIEL & FORMATS */}
      {section === 'hardware' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-teal-800/70 bg-[#07161b] px-3.5 py-2.5">
            <div className="text-xs font-semibold text-white">
              Comparer l’échelle de la conversation :
            </div>
            <div className="flex flex-wrap gap-1 rounded-md bg-[#051115] p-0.5">
              <button
                type="button"
                onClick={() => setCallScope('point-to-point')}
                className={`rounded px-2.5 py-1 text-xs font-medium cursor-pointer whitespace-nowrap ${
                  callScope === 'point-to-point'
                    ? 'bg-teal-600 text-white'
                    : 'text-teal-200/70 hover:text-white'
                }`}
              >
                À deux (Visiophonie)
              </button>
              <button
                type="button"
                onClick={() => setCallScope('multipoint')}
                className={`rounded px-2.5 py-1 text-xs font-medium cursor-pointer whitespace-nowrap ${
                  callScope === 'multipoint'
                    ? 'bg-teal-600 text-white'
                    : 'text-teal-200/70 hover:text-white'
                }`}
              >
                À plusieurs (Multipoint)
              </button>
            </div>
          </div>

          <div className="rounded-lg border border-teal-800/60 bg-[#0e2830] px-4 py-3 text-xs leading-relaxed text-slate-200">
            {callScope === 'point-to-point' ? (
              <span>
                <strong className="text-teal-300">Visiophonie (1 à 1) :</strong> deux correspondants se voient et
                s’entendent directement, comme un coup de téléphone enrichi par l’image.
              </span>
            ) : (
              <span>
                <strong className="text-teal-300">Visioconférence multipoint :</strong> trois participants ou plus se
                retrouvent dans une salle virtuelle commune, avec affichage en mosaïque ou mise en avant de la personne
                qui parle.
              </span>
            )}
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            {(Object.keys(HARDWARE_SETUPS) as SetupTypeId[]).map((id) => {
              const item = HARDWARE_SETUPS[id];
              const selected = id === setupId;
              const Icon = id === 'personal' ? Laptop : id === 'room' ? Users : Monitor;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSetupId(id)}
                  className={`rounded-xl border p-3.5 text-left transition-colors cursor-pointer space-y-1.5 ${
                    selected
                      ? 'border-teal-400 bg-teal-950/60 text-white'
                      : 'border-teal-900/70 bg-[#07161b] text-teal-100/80 hover:border-teal-700 hover:bg-[#0c242b]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4 text-teal-300 shrink-0" />
                    <span className="text-sm font-bold">{item.label}</span>
                  </div>
                  <p className="text-xs text-teal-100/75 leading-relaxed">{item.tagline}</p>
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-teal-800/70 bg-[#0e2830] p-4 sm:p-5 grid gap-4 md:grid-cols-2">
            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-teal-300">Équipements nécessaires</div>
              <p className="text-xs text-teal-100/75">{activeSetup.participants}</p>
              <ul className="space-y-1.5 text-xs text-slate-200 list-disc pl-4">
                {activeSetup.devices.map((dev) => (
                  <li key={dev} className="leading-relaxed">
                    {dev}
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <div className="rounded-lg border border-teal-900/70 bg-[#07161b] p-3">
                <div className="text-xs font-semibold text-teal-300">Connexion réseau</div>
                <p className="mt-1 text-xs leading-relaxed text-slate-200">{activeSetup.network}</p>
              </div>
              <div className="rounded-lg border border-teal-900/70 bg-[#07161b] p-3">
                <div className="text-xs font-semibold text-teal-300">Logiciel ou service</div>
                <p className="mt-1 text-xs leading-relaxed text-slate-200">{activeSetup.software}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: USAGES & SERVICES */}
      {section === 'usages' && (
        <div className="grid gap-4 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-4 space-y-2">
            {(
              [
                ['work', Briefcase],
                ['education', GraduationCap],
                ['health', HeartPulse],
                ['daily', Home],
              ] as const
            ).map(([id, Icon]) => {
              const sec = USAGE_SECTORS[id];
              const selected = id === sectorId;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSectorId(id)}
                  className={`w-full rounded-lg border p-3 text-left transition-colors cursor-pointer flex items-center gap-2.5 ${
                    selected
                      ? 'border-teal-400 bg-teal-950/60 text-white'
                      : 'border-teal-900/70 bg-[#07161b] text-teal-100/80 hover:border-teal-700 hover:bg-[#0c242b]'
                  }`}
                >
                  <Icon className="h-4 w-4 text-teal-300 shrink-0" />
                  <span className="text-sm font-bold">{sec.label}</span>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8 rounded-xl border border-teal-800/70 bg-[#0e2830] p-4 sm:p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div>
                <div className="text-xs font-semibold text-teal-300">Domaine d’application</div>
                <h3 className="font-display text-lg font-bold text-white mt-0.5">
                  {activeSector.headline}
                </h3>
              </div>

              <ul className="space-y-2 text-sm text-slate-200">
                {activeSector.examples.map((ex) => (
                  <li
                    key={ex}
                    className="flex items-start gap-2.5 rounded-lg border border-teal-900/70 bg-[#07161b] px-3.5 py-2.5 text-xs leading-relaxed"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-teal-300 shrink-0 mt-0.5" />
                    <span>{ex}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-teal-500/35 bg-teal-950/35 p-3">
              <div className="text-xs font-semibold text-teal-300">Fonctions associées au-delà de l’image</div>
              <p className="mt-1 text-xs leading-relaxed text-slate-200">
                {activeSector.collaborativeTools}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 4: AVANTAGES, LIMITES & BONNES PRATIQUES */}
      {section === 'balance' && (
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/20 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                Principaux avantages
              </div>
              <ul className="space-y-2 text-xs leading-relaxed text-slate-200 list-disc pl-4">
                <li>
                  <strong className="text-white">Abolir les distances :</strong> réunir instantanément des équipes ou
                  des proches sans frontière géographique.
                </li>
                <li>
                  <strong className="text-white">Économiser temps et coûts :</strong> éviter de longs trajets quotidiens
                  ou des voyages professionnels coûteux.
                </li>
                <li>
                  <strong className="text-white">Alléger l’empreinte carbone :</strong> limiter les déplacements en
                  voiture ou en avion lorsque la présence physique n’est pas indispensable.
                </li>
                <li>
                  <strong className="text-white">Préserver le non-verbal :</strong> voir les expressions et gestes
                  facilite la compréhension par rapport à un simple appel audio.
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-amber-500/35 bg-amber-950/20 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                Limites et points de vigilance
              </div>
              <ul className="space-y-2 text-xs leading-relaxed text-slate-200 list-disc pl-4">
                <li>
                  <strong className="text-white">Fatigue cognitive (« fatigue vidéo ») :</strong> se concentrer en
                  continu sur des visages à l’écran demande davantage d’effort mental.
                </li>
                <li>
                  <strong className="text-white">Santé & posture :</strong> multiplication des heures assis devant un
                  écran, tension oculaire et sédentarité.
                </li>
                <li>
                  <strong className="text-white">Dépendance technique :</strong> une connexion instable ou un matériel
                  mal réglé dégrade immédiatement l’échange.
                </li>
                <li>
                  <strong className="text-white">Sécurité & vie privée :</strong> sans mot de passe ni salle d’attente,
                  des inconnus peuvent perturber une réunion ou capter des informations sensibles.
                </li>
              </ul>
            </div>
          </div>

          <div className="rounded-xl border border-teal-800/70 bg-[#0e2830] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-semibold text-teal-300">Simulateur de bonnes pratiques</div>
                <p className="text-xs text-teal-100/75">
                  Coche les réflexes adoptés avant et pendant tes visioconférences :
                </p>
              </div>
              <span className="text-xs font-bold text-emerald-300 tabular-nums">
                {habitScore} / {GOOD_PRACTICES.length} réflexes actifs
              </span>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              {GOOD_PRACTICES.map((item) => {
                const checked = Boolean(checkedHabits[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleHabit(item.id)}
                    className={`flex items-start gap-2.5 rounded-lg border p-3 text-left text-xs leading-relaxed transition-colors cursor-pointer ${
                      checked
                        ? 'border-emerald-500/60 bg-emerald-950/35 text-white'
                        : 'border-teal-900/70 bg-[#07161b] text-teal-100/80 hover:border-teal-700'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[10px] font-bold ${
                        checked
                          ? 'border-emerald-400 bg-emerald-500 text-slate-950'
                          : 'border-teal-700 bg-[#051115] text-transparent'
                      }`}
                    >
                      ✓
                    </span>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
