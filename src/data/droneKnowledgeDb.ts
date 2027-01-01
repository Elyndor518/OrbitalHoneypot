import { GLOSSARY } from './glossary';
import { FUTURE_TECH_ARTICLES } from './futureTechArticles';
import { QUESTIONS_DB } from './questionsDb';

export type DroneDomain =
  | 'quantique'
  | 'pqc'
  | 'ia'
  | 'cyber'
  | 'reseaux'
  | 'cloud'
  | 'systemes';

export interface DroneIllustrationStep {
  label: string;
  detail: string;
  accent?: 'cyan' | 'violet' | 'amber' | 'emerald';
}

export interface DroneIllustration {
  title: string;
  kind: 'flow' | 'layers' | 'comparison' | 'qubits';
  steps: DroneIllustrationStep[];
  takeaway: string;
}

export interface DroneKnowledgeEntry {
  id: string;
  domain: DroneDomain;
  title: string;
  keywords: string[];
  synonyms?: string[];
  answer: string;
  illustration: DroneIllustration;
  followUps: string[];
}

export interface DroneSearchResult {
  answer: string;
  illustration: DroneIllustration | null;
  sourceLabel: string;
  domain: DroneDomain | 'general';
  followUps: string[];
  matchedTitle?: string;
}

export const DRONE_DOMAIN_LABELS: Record<DroneDomain | 'all', { label: string; emoji: string }> = {
  all: { label: 'Tous', emoji: '✨' },
  quantique: { label: 'Quantique', emoji: '⚛️' },
  pqc: { label: 'Post-Quantique', emoji: '🔐' },
  ia: { label: 'IA & Agents', emoji: '🧠' },
  cyber: { label: 'Cybersécurité', emoji: '🛡️' },
  reseaux: { label: 'Réseaux', emoji: '🌐' },
  cloud: { label: 'Cloud', emoji: '☁️' },
  systemes: { label: 'Systèmes', emoji: '🖥️' },
};

// Comprehensive verified local encyclopedia (works 100% offline, zero API needed)
export const DRONE_KNOWLEDGE_DB: DroneKnowledgeEntry[] = [
  // ── 1. ARCHITECTURES QUANTIQUES ─────────────────────────────────────────
  {
    id: 'q-architectures-compare',
    domain: 'quantique',
    title: 'Comparatif des architectures quantiques',
    keywords: [
      'architecture',
      'architectures',
      'compare',
      'supraconducteur',
      'supraconducteurs',
      'ions',
      'pieges',
      'atomes',
      'neutres',
      'photonique',
      'spin',
      'silicium',
      'topologique',
      'hardware',
      'materiel',
      'technologie',
      'qubit',
      'qubits',
    ],
    answer:
      'Aucune technologie unique n’a encore tout remporté : chaque famille de qubits optimise un compromis différent entre vitesse, fidélité, connectivité et mise à l’échelle.\n\n- **Supraconducteurs (transmon, fluxonium)** : portes très rapides (dizaines de ns), gravure proche du semi-conducteur, mais refroidissement extrême (~10–15 mK) et connectivité limitée aux voisins.\n- **Ions piégés (architecture QCCD)** : records de fidélité (> 99,99 % en systèmes commerciaux) et connectivité tout-à-tout, mais portes plus lentes et navettes d’ions délicates à grandir.\n- **Atomes neutres (pinces optiques & portes de Rydberg)** : montée rapide à plusieurs milliers de qubits reconfigurables dynamiquement par lasers — idéaux pour les codes qLDPC.\n- **Photonique intégrée (MBQC)** : qubits optiques à température ambiante, liaison fibre native et excellente modularité, mais pertes optiques et détection exigeantes.\n- **Spin silicium (Si-MOS / boîtes quantiques)** : taille nanométrique compatible CMOS, mais variabilité matérielle et câblage dense à basse température.\n- **Topologiques (modes de Majorana)** : protection intrinsèque par tressage contre le bruit local, encore au stade de recherche avancée.',
    illustration: {
      title: 'Grandes familles de qubits',
      kind: 'comparison',
      steps: [
        { label: 'Supraconducteurs', detail: 'Très rapides (ns) · frigo à dilution 15 mK · grille fixe.', accent: 'cyan' },
        { label: 'Ions piégés', detail: 'Fidélité record (>99,99 %) · architecture QCCD mobile.', accent: 'violet' },
        { label: 'Atomes neutres', detail: 'Milliers d’atomes en pinces optiques · topologie reconfigurable.', accent: 'emerald' },
        { label: 'Photonique & Spin', detail: 'Optique ambiante ou CMOS silicium ultra-compact.', accent: 'amber' },
      ],
      takeaway: 'Les atomes neutres et ions piégés dominent en connectivité longue portée (qLDPC), tandis que supraconducteurs et silicium visent la vitesse et la fabrication industrielle.',
    },
    followUps: [
      'Quelle est la différence entre Surface Code et qLDPC ?',
      'Comment fonctionne un frigo à dilution cryogénique ?',
      'Qu’est-ce qu’une porte de Rydberg ?',
    ],
  },
  {
    id: 'q-superconducting',
    domain: 'quantique',
    title: 'Qubits supraconducteurs (Transmon & Fluxonium)',
    keywords: ['supraconducteur', 'supraconducteurs', 'transmon', 'fluxonium', 'josephson', 'dilution', 'cryogenie', 'kelvin', 'mk'],
    answer:
      'Les qubits supraconducteurs sont des circuits électriques microscopiques refroidis à ~10–15 millikelvins (-273,13 °C) dans un **cryostat à dilution** afin d’éliminer toute résistance électrique et le bruit thermique.\n\n- **Jonction Josephson** : élément non linéaire indispensable pour isoler précisément les niveaux d’énergie |0⟩ et |1⟩.\n- **Transmon** : architecture standard très mature, peu sensible au bruit de charge, pilotée par impulsions micro-ondes.\n- **Fluxonium** : variante moderne offrant des temps de cohérence nettement plus longs et une anharmonicité accrue.\n- **Coupleurs accordables** : interrupteurs quantiques réglables pour réduire la diaphonie (crosstalk) entre qubits voisins.\n- **Défi** : chaque ligne coaxiale ajoute de la chaleur ; l’électronique de contrôle cryogénique et le multiplexage sont clés pour dépasser quelques milliers de qubits.',
    illustration: {
      title: 'Chaîne supraconductrice',
      kind: 'layers',
      steps: [
        { label: 'Contrôle micro-ondes', detail: 'Impulsions GHz générées à température ambiante puis atténuées.', accent: 'amber' },
        { label: 'Cryostat à dilution', detail: 'Étages 50 K → 4 K → 800 mK → 100 mK → 15 mK.', accent: 'cyan' },
        { label: 'Puce transmon/fluxonium', detail: 'Jonctions Josephson couplées en grille 2D.', accent: 'violet' },
        { label: 'Lecture résonateur', detail: 'Mesure dispersive amplifiée par amplificateur paramétrique.', accent: 'emerald' },
      ],
      takeaway: 'Le transmon reste la plateforme la plus industrialisée, tandis que le fluxonium repousse les limites de cohérence.',
    },
    followUps: [
      'Pourquoi faut-il refroidir à 15 millikelvins ?',
      'Compare les architectures quantiques',
      'Explique la décohérence T1 et T2',
    ],
  },
  {
    id: 'q-trapped-ions',
    domain: 'quantique',
    title: 'Ions piégés & architecture QCCD',
    keywords: ['ion', 'ions', 'piege', 'pieges', 'qccd', 'paul', 'laser', 'fidelite', 'navette', 'shuttling'],
    answer:
      'Les ordinateurs à **ions piégés** capturent des atomes chargés individuellement dans le vide grâce à des champs électromagnétiques (piège de Paul), puis manipulent leurs états internes avec des lasers ultra-précis.\n\n- **Avantage majeur** : tous les ions d’un même élément sont naturellement identiques, ce qui élimine les défauts de gravure et permet des fidélités de portes record (> 99,99 %).\n- **Connectivité tout-à-tout** : grâce aux modes vibratoires communs d’une chaîne d’ions, deux ions peuvent interagir sans passer par de longs relais.\n- **QCCD (Quantum Charge-Coupled Device)** : pour passer à l’échelle, on découpe le processeur en petites zones et on déplace physiquement les ions (shuttling) à travers des jonctions.\n- **Limite principale** : les portes sont plus lentes (µs–ms) que celles des supraconducteurs.',
    illustration: {
      title: 'Architecture ionique QCCD',
      kind: 'flow',
      steps: [
        { label: 'Piégeage électromagnétique', detail: 'Ions suspendus en ultravide au-dessus d’une puce à électrodes.', accent: 'cyan' },
        { label: 'Refroidissement laser', detail: 'Stabilisation des vibrations pour garder la cohérence.', accent: 'violet' },
        { label: 'Navettes QCCD', detail: 'Transport physique des ions vers les zones de calcul.', accent: 'amber' },
        { label: 'Lecture fluorescence', detail: 'Caméra ultra-sensible détectant |0⟩ (sombre) vs |1⟩ (brillant).', accent: 'emerald' },
      ],
      takeaway: 'La connectivité mobile QCCD et la fidélité extrême rendent les ions piégés idéaux pour les codes correcteurs avancés.',
    },
    followUps: [
      'Compare ions piégés et atomes neutres',
      'Qu’est-ce qu’un code qLDPC ?',
      'Qu’est-ce qu’une porte CNOT ?',
    ],
  },
  {
    id: 'q-neutral-atoms',
    domain: 'quantique',
    title: 'Atomes neutres, pinces optiques & portes de Rydberg',
    keywords: ['atome', 'atomes', 'neutre', 'neutres', 'pince', 'pinces', 'optique', 'optiques', 'rydberg', 'quera', 'pasqal'],
    answer:
      'Les **atomes neutres** (rubidium, strontium, ytterbium) sont piégés sans charge électrique dans des **pinces optiques** générées par laser, formant des grilles 2D ou 3D de milliers de qubits.\n\n- **Reconfigurabilité dynamique** : les pinces mobiles peuvent déplacer les atomes en cours de calcul pour rapprocher n’importe quelle paire — un atout décisif pour les codes **qLDPC**.\n- **Portes de Rydberg** : en excitant un atome vers un niveau électronique géant, un « blocage de Rydberg » empêche les voisins de s’exciter simultanément, réalisant des portes intriquantes rapides à 2 ou plusieurs qubits.\n- **Passer à l’échelle** : l’absence de câblage individuel par qubit facilite le passage à des matrices massives de plusieurs milliers d’atomes cohérents.',
    illustration: {
      title: 'Calcul par atomes neutres',
      kind: 'flow',
      steps: [
        { label: 'Pièges laser', detail: 'Réseaux reconfigurables de milliers d’atomes ultrafroids.', accent: 'cyan' },
        { label: 'Transport optique', detail: 'Déplacement physique dynamique pour connecter les qubits.', accent: 'emerald' },
        { label: 'Blocage de Rydberg', detail: 'Interaction géante entre atomes excités réalisant CZ/CNOT.', accent: 'violet' },
        { label: 'Imagerie parallèle', detail: 'Lecture instantanée de toute la matrice par fluorescence.', accent: 'amber' },
      ],
      takeaway: 'La géométrie reconfigurable des atomes neutres réduit drastiquement le nombre de qubits physiques nécessaires pour corriger les erreurs.',
    },
    followUps: [
      'Pourquoi qLDPC remplace-t-il progressivement le code de surface ?',
      'Compare les architectures quantiques',
      'Explique la différence entre qubit physique et qubit logique',
    ],
  },
  {
    id: 'q-photonic-spin-topo',
    domain: 'quantique',
    title: 'Photonique, Spin Silicium, Topologique & Recuit',
    keywords: ['photonique', 'photon', 'mbqc', 'spin', 'silicium', 'cmos', 'topologique', 'majorana', 'recuit', 'annealing', 'diamant', 'nv'],
    answer:
      'Au-delà des trois leaders actuels, quatre pistes matérielles ciblent la rupture industrielle :\n\n- **Photonique intégrée (MBQC)** : manipule des photons dans des guides d’ondes silicium. Fonctionne à **température ambiante** pour les calculs optiques et se connecte nativement aux fibres télécoms (idéal pour un futur Internet quantique).\n- **Spin silicium (Si-MOS)** : piège un électron unique dans une boîte quantique compatible avec les fonderies CMOS classiques. Taille nanométrique = potentiel de millions de qubits sur une seule puce.\n- **Qubits topologiques (Majorana)** : encodent l’information dans des propriétés globales tressées, immunisées en théorie contre les perturbations locales. Travaux de démonstration toujours très actifs.\n- **Centres NV dans le diamant** : qubits spin-photon stables à température ambiante, champions en capteurs quantiques et répéteurs réseau.\n- **Recuit quantique (Annealing)** : machine spécialisée uniquement dans l’optimisation combinatoire (minimisation d’énergie), pas un calculateur universel.',
    illustration: {
      title: 'Architectures de rupture',
      kind: 'comparison',
      steps: [
        { label: 'Photonique', detail: 'Température ambiante · réseau fibre natif · calcul MBQC.', accent: 'cyan' },
        { label: 'Spin silicium', detail: 'Microscopique · fabrication CMOS standard en fonderie.', accent: 'amber' },
        { label: 'Topologique', detail: 'Protection matérielle par tressage contre les erreurs locales.', accent: 'violet' },
        { label: 'Annealing & NV', detail: 'Optimisation dédiée (recuit) ou capteurs/répéteurs (diamant).', accent: 'emerald' },
      ],
      takeaway: 'Chaque technologie peut trouver sa niche : photonique pour le réseau quantique, silicium pour la densité extrême.',
    },
    followUps: [
      'Comment fonctionne la QKD (BB84) ?',
      'Qu’est-ce qu’un ordinateur quantique tolérant aux fautes (FTQC) ?',
      'À quoi servent VQE et QAOA ?',
    ],
  },

  // ── 2. FONDAMENTAUX & ALGORITHMES QUANTIQUES ────────────────────────────
  {
    id: 'q-fundamentals',
    domain: 'quantique',
    title: 'Qubit, Superposition, Intrication & Interférence',
    keywords: ['superposition', 'intrication', 'interference', 'bloch', 'bell', 'bit', 'fondamentaux', 'principe', 'comment marche'],
    answer:
      'La puissance du calcul quantique repose sur quatre phénomènes physiques indissociables :\n\n- **Qubit** : au lieu de valoir 0 ou 1 comme un bit classique, son état |ψ⟩ = α|0⟩ + β|1⟩ est représenté sur la **sphère de Bloch** avec des amplitudes complexes α et β (|α|² + |β|² = 1).\n- **Superposition** : un registre de *n* qubits combine simultanément 2ⁿ amplitudes (300 qubits ≈ plus d’états que d’atomes dans l’univers observable).\n- **Intrication** : deux qubits liés forment un état global inséparable (états de Bell) ; mesurer l’un détermine instantanément la corrélation de l’autre.\n- **Interférence** : les algorithmes quantiques manipulent les phases pour **amplifier** les amplitudes des bonnes réponses et **annuler** les mauvaises avant la mesure finale.',
    illustration: {
      title: 'Mécanique d’un calcul quantique',
      kind: 'qubits',
      steps: [
        { label: '1. Initialisation', detail: 'Tous les qubits démarrent dans l’état de référence |0⟩.', accent: 'cyan' },
        { label: '2. Superposition', detail: 'Des portes Hadamard ouvrent toutes les pistes possibles.', accent: 'violet' },
        { label: '3. Intrication & phase', detail: 'CNOT/CZ et oracles corrèlent les amplitudes de probabilité.', accent: 'amber' },
        { label: '4. Interférence & mesure', detail: 'Les mauvaises réponses s’annulent ; on lit le résultat optimal.', accent: 'emerald' },
      ],
      takeaway: 'Un ordinateur quantique ne teste pas tout en parallèle au hasard : il orchestre des interférences pour révéler la bonne réponse.',
    },
    followUps: [
      'Explique les portes quantiques H, X, T et CNOT',
      'Quelles normes ISO encadrent l’informatique quantique ?',
      'Pourquoi la décohérence détruit-elle le calcul ?',
    ],
  },
  {
    id: 'q-overview-sources',
    domain: 'quantique',
    title: 'Vulgarisation & Normes ISO de l’informatique quantique',
    keywords: ['polytechnique', 'insights', 'iso', 'iec', '4879', 'jtc', 'norme', 'normes', 'standard', 'afnor', 'piece', 'labyrinthe', 'vulgarisation', 'benchmark', 'source', 'sources', 'comprendre', '15 minutes', 'resume'],
    answer:
      'Synthèse issue des éclairages scientifiques (**Polytechnique Insights**) et du cadre de normalisation internationale (**ISO / CEI**) :\n\n- **Image intuitive (Polytechnique Insights)** : alors qu’un bit classique est une pièce posée sur *pile* (0) ou *face* (1), un **qubit en superposition** ressemble à une pièce en pleine rotation tant qu’on ne l’observe pas. Manipulés ensemble grâce à l’**intrication**, les qubits explorent un espace gigantesque (comme explorer plusieurs chemins d’un labyrinthe à la fois) avant que la mesure ne fige le résultat.\n- **Pourquoi ce n’est pas un PC grand public** : l’ordinateur quantique ne remplacera pas un smartphone ou un navigateur Web. Ses usages ciblés concernent la **chimie/matériaux**, la **santé**, l’**optimisation logistique** et la **cryptanalyse** — des calculs hors de portée des supercalculateurs classiques.\n- **Défi thermique & fragilité** : la **décohérence** impose pour plusieurs architectures (comme les supraconducteurs) un refroidissement extrême au **millikelvin**, plus froid que l’espace interstellaire, couplé à des codes de **correction d’erreurs**.\n- **Normalisation internationale (ISO / IEC JTC 3)** : le comité conjoint *Quantum technologies* (avec l’appui d’organismes nationaux comme l’AFNOR) unifie le secteur.\n  - **ISO/IEC 4879:2024** : fixe officiellement le **vocabulaire commun** de l’informatique quantique à l’échelle mondiale.\n  - **Travaux en cours** : classification des algorithmes, méthodes de *benchmarking* de performance des processeurs quantiques et intégration de la **cryptographie post-quantique**.\n\n*Sources consultées : polytechnique-insights.com (« L’ordinateur quantique : tout comprendre en 15 minutes ») et iso.org (informatique quantique & comité ISO/IEC JTC 3).*',
    illustration: {
      title: 'Repères scientifiques & normes ISO',
      kind: 'comparison',
      steps: [
        { label: 'Analogie pièce / labyrinthe', detail: 'Polytechnique Insights : superposition, intrication et exploration simultanée.', accent: 'cyan' },
        { label: 'Millikelvin & décohérence', detail: 'Isolement extrême + correction d’erreurs pour préserver l’état quantique.', accent: 'amber' },
        { label: 'ISO/IEC 4879:2024', detail: 'Vocabulaire international officiel unifié (comité ISO/IEC JTC 3).', accent: 'violet' },
        { label: 'Usages & sécurité', detail: 'Chimie, optimisation, benchmarking et transition post-quantique.', accent: 'emerald' },
      ],
      takeaway: 'Comprendre le quantique, c’est associer physique subatomique rigoureuse (superposition, décohérence) et standards internationaux communs (ISO/IEC JTC 3).',
    },
    followUps: [
      'Qubit, Superposition, Intrication & Interférence',
      'Explique les standards post-quantiques NIST',
      'Décohérence, temps T1/T2 et bruit quantique',
    ],
  },
  {
    id: 'q-gates',
    domain: 'quantique',
    title: 'Portes quantiques & circuits (H, X, Y, Z, CNOT, T)',
    keywords: ['porte', 'portes', 'hadamard', 'cnot', 'cz', 'pauli', 'toffoli', 'circuit', 'unitaire', 'openqasm', 'qir'],
    answer:
      'Contrairement à une porte logique classique (AND, OR), toute porte quantique est **réversible et unitaire** : elle fait pivoter le vecteur d’état sur la sphère de Bloch.\n\n- **X, Y, Z (Pauli)** : rotations de 180° (X joue le rôle du NOT, Z inverse la phase de |1⟩).\n- **H (Hadamard)** : place |0⟩ en superposition équilibrée (|0⟩ + |1⟩)/√2.\n- **T & S** : rotations de phase fines nécessaires pour l’universalité du calcul tolérant aux fautes (la porte **T** est la plus coûteuse en correction d’erreurs : *magic state distillation*).\n- **CNOT / CZ** : portes à 2 qubits qui créent l’**intrication** (CNOT inverse la cible si le contrôle vaut |1⟩).\n- **Formats standards** : **OpenQASM 3** (langage circuit) et **QIR** (représentation intermédiaire compatible LLVM).',
    illustration: {
      title: 'Portes quantiques essentielles',
      kind: 'layers',
      steps: [
        { label: 'Portes 1 qubit', detail: 'H (superposition), X/Y/Z (Pauli), S et T (phase).', accent: 'cyan' },
        { label: 'Portes 2 qubits', detail: 'CNOT & CZ créent l’intrication entre registres.', accent: 'violet' },
        { label: 'Portes universelles', detail: 'Clifford + T permettent d’approcher tout algorithme.', accent: 'amber' },
        { label: 'Mesure finale', detail: 'Projection irréversible vers des bits classiques 0 ou 1.', accent: 'emerald' },
      ],
      takeaway: 'En correction d’erreurs, les portes Clifford sont simples à protéger, alors que la porte T exige un budget matériel important.',
    },
    followUps: [
      'Qu’est-ce qu’un état de Bell ?',
      'Explique l’algorithme de Shor',
      'Quels SDK quantiques utiliser (Qiskit, Cirq, PennyLane) ?',
    ],
  },
  {
    id: 'q-decoherence',
    domain: 'quantique',
    title: 'Décohérence, temps T1/T2 et bruit quantique',
    keywords: ['decoherence', 'bruit', 't1', 't2', 'fidelite', 'nisq', 'ftqc', 'erreur', 'thermique'],
    answer:
      'La **décohérence** est l’ennemi n° 1 des ordinateurs quantiques : la moindre interaction avec l’environnement (chaleur, photon parasite, champ magnétique, vibration) détruit la superposition et la phase.\n\n- **T1 (relaxation)** : temps moyen avant qu’un qubit excité |1⟩ ne retombe vers |0⟩.\n- **T2 (déphasage)** : temps pendant lequel la phase relative reste intacte (toujours T2 ≤ 2·T1).\n- **Ère NISQ** (Noisy Intermediate-Scale Quantum) : machines actuelles de dizaines à centaines de qubits bruités, nécessitant de la **mitigation**.\n- **Ère FTQC** (Fault-Tolerant Quantum Computing) : machines corrigées d’erreurs combinant qubits physiques en qubits logiques ultra-fiables.',
    illustration: {
      title: 'Du NISQ au FTQC',
      kind: 'comparison',
      steps: [
        { label: 'Bruit T1 / T2', detail: 'Relaxation d’énergie et perte de cohérence de phase.', accent: 'amber' },
        { label: 'Ère NISQ', detail: 'Circuits courts + mitigation (ZNE, PEC, readout).', accent: 'cyan' },
        { label: 'Seuil d’erreur', detail: 'Portes physiques assez fiables (>99–99,9 %) pour corriger.', accent: 'violet' },
        { label: 'Ère FTQC', detail: 'Qubits logiques capables d’exécuter Shor ou la chimie longue.', accent: 'emerald' },
      ],
      takeaway: 'Tant que le taux d’erreur reste au-dessus du seuil critique, ajouter des qubits augmente le bruit au lieu de le corriger.',
    },
    followUps: [
      'Comment fonctionnent Surface Codes et qLDPC ?',
      'Explique ZNE et PEC (mitigation d’erreurs)',
      'Quelle architecture offre la meilleure fidélité ?',
    ],
  },
  {
    id: 'q-error-correction',
    domain: 'quantique',
    title: 'Correction d’erreurs : Surface Codes vs qLDPC',
    keywords: ['correction', 'erreur', 'erreurs', 'surface', 'code', 'codes', 'qldpc', 'ldpc', 'logique', 'logiques', 'syndrome', 'decodeur', 'mitigation', 'zne', 'pec'],
    answer:
      'On ne peut pas dupliquer un qubit (théorème de non-clonage) ! La correction d’erreurs quantiques (**QEC**) répartit donc 1 **qubit logique** sur de nombreux **qubits physiques** via l’intrication et mesure indirectement les erreurs grâce à des **qubits ancillas** (extraction de syndromes).\n\n- **Surface Code (code de surface)** : référence historique robuste qui n’exige que des connexions entre voisins immédiats sur grille 2D. Son défaut : un surcoût énorme (~1 000 qubits physiques pour 1 qubit logique à très bas taux d’erreur).\n- **Révolution qLDPC (Quantum Low-Density Parity-Check)** : les vérifications de parité relient des qubits distants. Résultat : **jusqu’à 10× moins de qubits physiques** nécessaires pour un niveau de protection équivalent !\n- **Synergie matérielle** : les **atomes neutres** (déplacement optique) et les **ions piégés** (QCCD) exploitent naturellement la connectivité longue portée requise par les codes qLDPC.\n- **Mitigation (court terme)** : ZNE (extrapolation à bruit nul) et PEC corrigent statistiquement les résultats sans coder de qubits logiques.',
    illustration: {
      title: 'Surface Code vs qLDPC',
      kind: 'comparison',
      steps: [
        { label: 'Qubit physique', detail: 'Sensible au bruit : ~1 erreur sur 100 à 10 000 portes.', accent: 'amber' },
        { label: 'Surface Code', detail: 'Connexions locales 2D simples · ~500–1 000 physiques / logique.', accent: 'cyan' },
        { label: 'Codes qLDPC', detail: 'Liens longue portée · surcoût réduit jusqu’à ×10.', accent: 'emerald' },
        { label: 'Décodage temps réel', detail: 'ASIC/FPGA/GPU décode les syndromes en microsecondes.', accent: 'violet' },
      ],
      takeaway: 'Le passage du Surface Code au qLDPC accélère considérablement le calendrier vers les calculateurs tolérants aux fautes.',
    },
    followUps: [
      'Pourquoi les atomes neutres sont-ils parfaits pour qLDPC ?',
      'Quelle est la différence entre mitigation et correction ?',
      'Comment fonctionne l’hybride HPC + QPU ?',
    ],
  },
  {
    id: 'q-shor-grover',
    domain: 'quantique',
    title: 'Algorithmes de Shor, Grover, QFT & HHL',
    keywords: ['shor', 'grover', 'qft', 'hhl', 'algorithme', 'factorisation', 'recherche', 'rsa', 'avantage', 'suprematie'],
    answer:
      'Deux algorithmes célèbres fixent l’impact du quantique sur la cybersécurité :\n\n- **Algorithme de Shor (1994)** : utilise la Transformée de Fourier Quantique (**QFT**) pour trouver la période d’une fonction modulaire en temps polynomial. Il **casse complètement RSA, Diffie-Hellman (DH) et les courbes elliptiques (ECC/ECDSA)** dès qu’un grand calculateur tolérant aux fautes existera.\n- **Algorithme de Grover (1996)** : recherche dans une base non structurée de taille N en √N étapes au lieu de N. C’est un **gain quadratique** : il ne casse pas le chiffrement symétrique, il divise sa sécurité effective par 2. **Solution simple : passer d’AES-128 à AES-256** (et SHA-256/SHA-3).\n- **HHL** : résout certains systèmes linéaires avec gain exponentiel sous conditions strictes d’encodage des données.',
    illustration: {
      title: 'Impact de Shor et Grover',
      kind: 'comparison',
      steps: [
        { label: 'RSA / ECC (Asymétrique)', detail: 'Cassé exponentiellement par Shor → migration PQC obligatoire.', accent: 'amber' },
        { label: 'AES-128 → AES-256', detail: 'Grover divise les bits par 2 : AES-256 conserve 128 bits sûrs.', accent: 'emerald' },
        { label: 'SHA-256 / SHA-3', detail: 'Hachage robuste face à Grover avec sorties ≥ 256 bits.', accent: 'cyan' },
        { label: 'QFT (Cœur de Shor)', detail: 'Révèle la périodicité cachée grâce aux interférences.', accent: 'violet' },
      ],
      takeaway: 'Shor menace la clé publique (RSA/ECC), tandis qu’AES-256 et SHA-256/SHA-3 restent résistants au quantique.',
    },
    followUps: [
      'Explique les standards NIST ML-KEM, ML-DSA et HQC',
      'Qu’est-ce que l’attaque Harvest Now Decrypt Later ?',
      'À quoi servent VQE et QAOA ?',
    ],
  },
  {
    id: 'q-hybrid-hpc',
    domain: 'quantique',
    title: 'Calcul hybride HPC + GPU + QPU (VQE, QAOA & SDK)',
    keywords: ['hybride', 'hpc', 'qpu', 'vqe', 'qaoa', 'qiskit', 'cirq', 'pennylane', 'pulser', 'stim', 'pqc', 'variational', 'chimie', 'optimisation'],
    answer:
      'Un QPU ne remplace jamais un serveur classique : les datacenters modernes orchestrent un **trio hybride HPC + GPU + QPU**.\n\n- **Principe variationnel (VQE / QAOA)** : le **QPU** prépare et mesure un circuit quantique paramétré (*ansatz* / PQC) ; le **CPU/GPU** calcule la fonction de coût, ajuste les paramètres par optimiseur classique et relance la boucle.\n- **Usages concrets** : **VQE** pour la chimie moléculaire (batteries, catalyseurs CO₂, médicaments) ; **QAOA** pour l’optimisation combinatoire (logistique, réseaux électriques, finance).\n- **Écosystème logiciel moderne** : **Qiskit** (IBM / circuits généraux), **Cirq** (Google), **PennyLane** (calcul différentiable IA+Quantique), **Pulser** (atomes neutres), **Stim** (simulation ultra-rapide de codes correcteurs).',
    illustration: {
      title: 'Boucle hybride HPC + GPU + QPU',
      kind: 'flow',
      steps: [
        { label: 'CPU / HPC Orchestrateur', detail: 'Découpe le problème et compile en OpenQASM 3 / QIR.', accent: 'cyan' },
        { label: 'QPU (Unité Quantique)', detail: 'Exécute le circuit paramétré et retourne les statistiques.', accent: 'violet' },
        { label: 'GPU (Optimiseur / IA)', detail: 'Décode les syndromes et met à jour les paramètres.', accent: 'amber' },
        { label: 'Convergence', detail: 'Répétition jusqu’au minimum d’énergie ou solution optimale.', accent: 'emerald' },
      ],
      takeaway: 'Le futur du calcul scientifique n’est pas 100 % quantique, mais hybride avec un QPU accélérant des sous-tâches précises.',
    },
    followUps: [
      'Quelle est la différence entre NISQ et FTQC ?',
      'Compare les architectures quantiques',
      'Explique les codes qLDPC',
    ],
  },

  // ── 3. CRYPTOGRAPHIE POST-QUANTIQUE & QKD ───────────────────────────────
  {
    id: 'pqc-nist',
    domain: 'pqc',
    title: 'Standards NIST Post-Quantiques (FIPS 203, 204, 205, HQC & FN-DSA)',
    keywords: ['post-quantique', 'pqc', 'nist', 'fips', '203', '204', '205', '206', 'ml-kem', 'kyber', 'ml-dsa', 'dilithium', 'slh-dsa', 'sphincs', 'hqc', 'falcon', 'fn-dsa', 'cnsa'],
    answer:
      'Pour neutraliser l’algorithme de Shor avant l’arrivée de grands calculateurs FTQC, le **NIST** a publié son socle officiel de standards post-quantiques et préparé des algorithmes de diversification :\n\n- **FIPS 203 · ML-KEM (ex-Kyber)** : échange de clés (KEM) basé sur les **réseaux euclidiens** (*module lattices*), rapide et compact. Remplace RSA/ECDH dans TLS 1.3 et VPN.\n- **FIPS 204 · ML-DSA (ex-Dilithium)** : standard principal de **signature numérique** (certificats PKI, mises à jour logicielles, authentification).\n- **FIPS 205 · SLH-DSA (ex-SPHINCS+)** : signature de **secours** sans état basée uniquement sur les **fonctions de hachage** (indépendante des réseaux euclidiens).\n- **HQC (Hamming Quasi-Cyclic)** : sélectionné par le NIST comme **KEM de secours** basé sur les **codes correcteurs d’erreurs**, afin d’éviter une monoculture mathématique autour des réseaux.\n- **FN-DSA (ex-Falcon, futur FIPS 206)** : signature ultra-compacte prévue pour les environnements contraints.\n- **Déploiement** : **CNSA 2.0** et **NIST IR 8547** imposent une migration progressive avec modes hybrides.',
    illustration: {
      title: 'Suite Post-Quantique NIST (2025–2026)',
      kind: 'layers',
      steps: [
        { label: 'FIPS 203 · ML-KEM', detail: 'Échange de clés principal (réseaux) — ex-Kyber.', accent: 'cyan' },
        { label: 'FIPS 204 · ML-DSA', detail: 'Signature principale (réseaux) — ex-Dilithium.', accent: 'violet' },
        { label: 'FIPS 205 · SLH-DSA', detail: 'Signature de secours par hachage — ex-SPHINCS+.', accent: 'emerald' },
        { label: 'HQC & FN-DSA (206)', detail: 'KEM secours (codes) + signature compacte Falcon.', accent: 'amber' },
      ],
      takeaway: 'Diversifier les familles mathématiques (réseaux + hachage + codes) protège contre toute découverte mathématique future.',
    },
    followUps: [
      'Pourquoi combiner X25519 + ML-KEM en mode hybride ?',
      'Qu’est-ce que Harvest Now, Decrypt Later ?',
      'Quelle différence entre PQC et QKD ?',
    ],
  },
  {
    id: 'pqc-hndl-hybrid',
    domain: 'pqc',
    title: 'Harvest Now, Decrypt Later & Hybridation X25519+ML-KEM',
    keywords: ['harvest', 'later', 'hybride', 'hybridation', 'x25519', 'tls', 'migration', 'agilite', 'crypto-agilite', 'pki'],
    answer:
      'La menace quantique est **déjà active** pour les secrets à longue durée de vie (santé, défense, brevets, bancaire) :\n\n- **Harvest Now, Decrypt Later (Collecter maintenant, déchiffrer plus tard)** : un attaquant intercepte aujourd’hui du trafic TLS/VPN chiffré en RSA/ECDHE et le stocke en attendant un ordinateur quantique capable d’en extraire la clé privée.\n- **Hybridation cryptographique** : les navigateurs (Chrome, Firefox), Signal et Cloudflare combinent **X25519 + ML-KEM-768**. L’attaquant doit casser **à la fois** la cryptographie classique ET post-quantique pour lire les données.\n- **Crypto-agilité** : concevoir sa PKI, ses API et ses serveurs TLS pour changer d’algorithme par simple configuration sans réécrire les applications.',
    illustration: {
      title: 'Migration hybride sans rupture',
      kind: 'flow',
      steps: [
        { label: 'Inventaire CBOM', detail: 'Cartographier tous les usages de RSA, ECC, DH et certificats.', accent: 'amber' },
        { label: 'Prioriser les secrets', detail: 'Protéger d’abord les données sensibles > 5–10 ans.', accent: 'cyan' },
        { label: 'Activer l’hybride', detail: 'Déployer TLS 1.3 hybride X25519 + ML-KEM.', accent: 'violet' },
        { label: 'Crypto-agilité', detail: 'Automatiser le renouvellement PKI (ACME / CLM).', accent: 'emerald' },
      ],
      takeaway: 'L’hybridation X25519 + ML-KEM garantit une sécurité au moins égale au meilleur des deux mondes dès aujourd’hui.',
    },
    followUps: [
      'Explique les standards FIPS 203, 204, 205 et HQC',
      'Qu’est-ce que la distribution quantique de clés (QKD) ?',
      'AES-256 résiste-t-il au quantique ?',
    ],
  },
  {
    id: 'pqc-qkd',
    domain: 'pqc',
    title: 'Distribution Quantique de Clés (QKD · BB84 & E91)',
    keywords: ['qkd', 'bb84', 'e91', 'distribution', 'fibre', 'photons', 'cle', 'cles', 'pqc'],
    answer:
      'La **QKD** (Quantum Key Distribution) n’est pas un algorithme mathématique : c’est un protocole **physique** qui transmet une clé secrète à l’aide de photons uniques.\n\n- **BB84** : Alice envoie des photons polarisés selon deux bases aléatoires. Si Ève intercepte et mesure le photon, la mécanique quantique modifie son état et **trahit immédiatement sa présence** (hausse du taux d’erreur QBER).\n- **E91** : repose sur des paires de photons **intriqués** et la violation des inégalités de Bell.\n- **Différence clé avec la PQC** : la QKD exige une **fibre optique dédiée** (portée limitée ~100 km sans nœuds de confiance ou satellite) et ne remplace pas la signature numérique. La **PQC** fonctionne immédiatement sur tout Internet.',
    illustration: {
      title: 'PQC mathématique vs QKD physique',
      kind: 'comparison',
      steps: [
        { label: 'PQC (Logiciel)', detail: 'Problèmes mathématiques durs · marche partout sur Internet.', accent: 'emerald' },
        { label: 'QKD (Matériel)', detail: 'Lois de la physique · détecte toute écoute sur la fibre.', accent: 'cyan' },
        { label: 'Protocole BB84', detail: 'Polarisation aléatoire + réconciliation & amplification.', accent: 'violet' },
        { label: 'Complémentarité', detail: 'La QKD nécessite encore une authentification (souvent PQC).', accent: 'amber' },
      ],
      takeaway: 'La PQC est la solution universelle pour Internet ; la QKD complète certains liens critiques point-à-point.',
    },
    followUps: [
      'Qu’est-ce que l’intrication quantique ?',
      'Explique FIPS 203 ML-KEM',
      'Quelle est la différence entre chiffrement symétrique et asymétrique ?',
    ],
  },

  // ── 4. INTELLIGENCE ARTIFICIELLE MODERNE ────────────────────────────────
  {
    id: 'ia-transformers-llm',
    domain: 'ia',
    title: 'Transformers, Attention & fonctionnement des LLM',
    keywords: ['transformer', 'transformers', 'attention', 'llm', 'token', 'tokens', 'embedding', 'embeddings', 'parametre', 'ia', 'gpt', 'gemini', 'claude', 'llama'],
    answer:
      'Les grands modèles de langage (**LLM**) reposent sur l’architecture **Transformer** (2017) et son mécanisme d’**auto-attention (self-attention)**.\n\n- **Tokenisation & Embeddings** : le texte (ou l’image/audio) est découpé en morceaux (*tokens*) convertis en vecteurs numériques dans un espace de sens.\n- **Self-Attention (Q, K, V)** : chaque token calcule un score d’attention envers tous les autres tokens du contexte pour saisir les nuances, les pronoms et les dépendances lointaines.\n- **Génération autorégressive** : couche après couche (Blocs Attention + MLP + normalisation), le modèle prédit la distribution de probabilité du token suivant.\n- **Contexte natif long** : les optimisations d’attention (FlashAttention, KV-cache compressé) permettent aujourd’hui de traiter des centaines de milliers à plus d’un million de tokens.',
    illustration: {
      title: 'Pipeline d’un Transformer',
      kind: 'flow',
      steps: [
        { label: 'Tokenisation', detail: 'Découpage du texte en unités numériques et embeddings.', accent: 'cyan' },
        { label: 'Self-Attention', detail: 'Chaque mot pondère les autres via Queries, Keys et Values.', accent: 'violet' },
        { label: 'Blocs FFN / MoE', detail: 'Transformation non linéaire et rappel de connaissances.', accent: 'amber' },
        { label: 'Prédiction du token', detail: 'Probabilités Softmax puis échantillonnage du mot suivant.', accent: 'emerald' },
      ],
      takeaway: 'L’attention permet à un LLM de comprendre un mot selon l’intégralité de son contexte, et non mot à mot.',
    },
    followUps: [
      'Qu’est-ce qu’une architecture Mixture of Experts (MoE) ?',
      'Comment fonctionnent les modèles de raisonnement ?',
      'Explique le RAG et le GraphRAG',
    ],
  },
  {
    id: 'ia-reasoning-moe',
    domain: 'ia',
    title: 'Modèles de raisonnement & Mixture of Experts (MoE)',
    keywords: ['raisonnement', 'reasoning', 'cot', 'chain', 'thought', 'inference', 'scaling', 'moe', 'mixture', 'experts', 'routage', 'deepseek', 'o1', 'o3'],
    answer:
      'Deux innovations majeures dominent les architectures IA de 2025–2026 :\n\n- **Scaling au temps d’inférence (Reasoning Models)** : au lieu de répondre instantanément, le modèle alloue du temps de calcul à une **chaîne de pensée interne (Chain of Thought)** : il pose des hypothèses, vérifie ses calculs et corrige ses erreurs avant de produire la réponse finale.\n- **Mixture of Experts (MoE)** : au lieu d’activer 100 % des milliards de paramètres pour chaque mot, un **routeur intelligent** active uniquement quelques sous-réseaux « experts » pertinents (ex. 37B actifs sur 671B totaux). Résultat : une capacité énorme à coût d’inférence divisé.\n- **Routage adaptatif** : en production, les questions simples passent par un modèle rapide peu coûteux, et les problèmes complexes basculent vers un modèle de raisonnement.',
    illustration: {
      title: 'MoE + Raisonnement adaptatif',
      kind: 'comparison',
      steps: [
        { label: 'Modèle dense', detail: 'Active tous ses paramètres à chaque token (coût élevé).', accent: 'amber' },
        { label: 'Architecture MoE', detail: 'Routeur léger n’activant qu’une fraction d’experts spécialisés.', accent: 'emerald' },
        { label: 'Inférence réflexive', detail: 'Chaîne de pensée interne avant la réponse finale.', accent: 'violet' },
        { label: 'Post-entraînement RL', detail: 'Renforcement récompensant les preuves et solutions vérifiées.', accent: 'cyan' },
      ],
      takeaway: 'MoE optimise le coût par token tandis que le calcul au temps d’inférence décuple la rigueur logique.',
    },
    followUps: [
      'Explique le Model Context Protocol (MCP)',
      'Quelle est la différence entre RAG et fine-tuning ?',
      'Qu’est-ce que la quantization (FP8 / INT4) ?',
    ],
  },
  {
    id: 'ia-rag-graphrag',
    domain: 'ia',
    title: 'RAG, GraphRAG & Context Engineering',
    keywords: ['rag', 'graphrag', 'vecteur', 'vectoriel', 'vectorielle', 'hallucination', 'context', 'engineering', 'chunk', 'embeddings', 'bm25'],
    answer:
      'Le **RAG** (Retrieval-Augmented Generation) ancre un LLM dans vos propres documents vérifiés pour réduire fortement les hallucinations sans réentraîner le modèle.\n\n- **RAG hybride moderne** : combine recherche **sémantique vectorielle** (sens) et **BM25 lexicale** (sigles, numéros d’erreur, commandes exactes), suivies d’un **reranker** qui trie les passages les plus utiles.\n- **GraphRAG** : ajoute un **graphe de connaissances** reliant entités et dépendances (ex. *quel serveur dépend de quel VLAN et quel certificat ?*), idéal pour les questions transversales où des extraits isolés échouent.\n- **Context Engineering** : art de gouverner précisément les données fraîches, les permissions d’accès et la mémoire fournis au modèle (souvent appelé « mémoire d’entreprise »).',
    illustration: {
      title: 'Pipeline RAG / GraphRAG',
      kind: 'flow',
      steps: [
        { label: 'Indexation', detail: 'Découpage + embeddings vectoriels + graphe d’entités.', accent: 'cyan' },
        { label: 'Recherche hybride', detail: 'Vecteurs (sens) + BM25 (mots-clés exacts) + graphe.', accent: 'violet' },
        { label: 'Reranking', detail: 'Sélection rigoureuse des meilleurs extraits vérifiés.', accent: 'amber' },
        { label: 'Génération sourcée', detail: 'Le LLM synthétise uniquement à partir des preuves trouvées.', accent: 'emerald' },
      ],
      takeaway: 'Le RAG apporte fraîcheur et citations vérifiables ; le fine-tuning sert plutôt à apprendre un style ou un format spécifique.',
    },
    followUps: [
      'Fine-tuning vs LoRA vs RAG : quoi choisir ?',
      'Qu’est-ce que le Model Context Protocol (MCP) ?',
      'Comment se protéger contre la prompt injection ?',
    ],
  },
  {
    id: 'ia-mcp-agents',
    domain: 'ia',
    title: 'Agents IA, Workflows & Model Context Protocol (MCP)',
    keywords: ['mcp', 'model context protocol', 'agent', 'agents', 'workflow', 'workflows', 'react', 'outils', 'tools', 'function calling', 'orchestration', 'multi-agent'],
    answer:
      'Les **agents IA** dépassent la simple conversation en exécutant des actions encadrées via des outils externes.\n\n- **Model Context Protocol (MCP)** : devenu le standard universel — un peu comme « l’USB-C de l’IA ». Au lieu d’écrire des connecteurs sur mesure fragiles pour chaque base SQL, dépôt Git ou API, un serveur MCP expose proprement **outils, ressources et consignes** à n’importe quel client IA.\n- **Workflows vs Agents** : en production, on privilégie des **graphes d’états déterministes** (*workflows*) pour les étapes critiques, et des boucles **ReAct** (*Reasoning + Acting*) bornées pour les tâches ouvertes.\n- **Multi-agents & garde-fous** : des sous-agents spécialisés (lecture, code, test, sécurité) coopèrent sous contrôle strict : permissions minimales et **validation humaine** (*human-in-the-loop*) avant toute action sensible.',
    illustration: {
      title: 'Architecture Agentique + MCP',
      kind: 'layers',
      steps: [
        { label: 'Orchestrateur & État', detail: 'Workflow déterministe bornant étapes, délais et budgets.', accent: 'cyan' },
        { label: 'Modèle de raisonnement', detail: 'Planifie, décide quel outil appeler et vérifie le résultat.', accent: 'violet' },
        { label: 'Couche MCP standard', detail: 'Connecteur unifié vers bases, fichiers, API et logs.', accent: 'emerald' },
        { label: 'Garde-fous humains', detail: 'Moindre privilège, audit et validation avant écriture critique.', accent: 'amber' },
      ],
      takeaway: 'MCP élimine le bricolage d’intégrations et transforme l’IA en système gouvernable et modulaire.',
    },
    followUps: [
      'Comment fonctionnent les modèles de raisonnement ?',
      'Qu’est-ce que la prompt injection ?',
      'Explique le RAG et le GraphRAG',
    ],
  },
  {
    id: 'ia-finetuning-quantization-edge',
    domain: 'ia',
    title: 'Fine-tuning (LoRA/QLoRA), Quantization & Edge AI',
    keywords: ['fine-tuning', 'finetuning', 'lora', 'qlora', 'quantization', 'quantification', 'fp8', 'int8', 'int4', 'slm', 'edge', 'local', 'ollama', 'gpu', 'tpu', 'npu', 'diffusion', 'multimodal'],
    answer:
      'Pour adapter et faire tourner des modèles IA rapidement (même en local sans cloud), quatre leviers dominent :\n\n- **Fine-tuning & LoRA/QLoRA** : au lieu de modifier tous les poids, LoRA ajoute de petites matrices d’adaptation légères (souvent < 1 % des paramètres). Idéal pour fixer un style, un format JSON strict ou un jargon métier.\n- **Quantization (FP8, INT8, INT4)** : réduit la précision numérique des poids afin de diviser par 2 à 4 la mémoire VRAM et accélérer l’inférence avec très peu de perte de qualité.\n- **SLM & Edge AI** : les modèles compacts spécialisés (Small Language Models) tournent localement sur PC, **NPU** ou smartphone → confidentialité maximale, latence nulle et fonctionnement **hors-ligne**.\n- **Multimodalité native & Diffusion** : les modèles récents traitent texte, image, audio et vidéo dans un seul espace de tokens, tandis que la **diffusion** génère des images/vidéos en débruitant progressivement un signal.',
    illustration: {
      title: 'Optimiser & déployer un modèle IA',
      kind: 'comparison',
      steps: [
        { label: 'Prompt / RAG', detail: 'Le plus rapide pour injecter des faits récents et sourcés.', accent: 'emerald' },
        { label: 'LoRA / QLoRA', detail: 'Adapte le comportement/format avec faible coût GPU.', accent: 'violet' },
        { label: 'Quantization INT4/FP8', detail: 'Réduit la VRAM et accélère la vitesse de génération.', accent: 'amber' },
        { label: 'SLM sur NPU / Local', detail: '100 % privé, sans dépendance serveur ni latence réseau.', accent: 'cyan' },
      ],
      takeaway: 'En entreprise, commence toujours par le prompt + RAG avant d’investir dans un fine-tuning lourd.',
    },
    followUps: [
      'Explique Transformers & Attention',
      'Quels sont les risques de sécurité liés aux LLM ?',
      'Compare GPU, TPU et NPU',
    ],
  },
  {
    id: 'ia-security',
    domain: 'ia',
    title: 'Sécurité IA : Prompt Injection, fuite de données & alignement',
    keywords: ['prompt injection', 'injection', 'jailbreak', 'securite ia', 'alignement', 'rlhf', 'rgpd', 'souverainete', 'owasp llm', 'empoisonnement'],
    answer:
      'Les systèmes IA exposent de nouveaux risques spécifiques (classés dans l’**OWASP Top 10 LLM**) :\n\n- **Prompt Injection (directe ou indirecte)** : une consigne malveillante cachée dans un e-mail, un PDF ou une page web tente de détourner l’agent IA de ses règles initiales.\n- **Fuites de données & secrets** : envoyer des clés API, logs sensibles ou données personnelles vers un SaaS IA externe sans cadre contractuel ni anonymisation.\n- **Actions excessives (Excessive Agency)** : donner à un agent un droit en écriture ou de suppression sans confirmation humaine.\n- **Défenses clés** : séparation stricte données/instructions, moindre privilège sur les serveurs **MCP**, filtrage en entrée/sortie, journalisation d’audit et hébergement souverain/local pour les données critiques.',
    illustration: {
      title: 'Défense en profondeur IA',
      kind: 'layers',
      steps: [
        { label: 'Filtrage & DLP', detail: 'Masquage des secrets/PII avant tout appel modèle.', accent: 'cyan' },
        { label: 'Isolation de contexte', detail: 'Traiter les documents externes comme non fiables.', accent: 'amber' },
        { label: 'Permissions minimales', detail: 'Limiter strictement les outils MCP accessibles à l’agent.', accent: 'violet' },
        { label: 'Validation humaine', detail: 'Approbation obligatoire avant action irréversible.', accent: 'emerald' },
      ],
      takeaway: 'Ne fais jamais confiance au seul « prompt système » comme frontière de sécurité : impose des contrôles techniques côté code.',
    },
    followUps: [
      'Comment fonctionne le modèle Zero Trust ?',
      'Explique le Model Context Protocol (MCP)',
      'Quelle est la différence entre RAG et fine-tuning ?',
    ],
  },

  // ── 5. CYBERSÉCURITÉ, RÉSEAUX, CLOUD & SYSTÈMES (Synthèse rapide) ───────
  {
    id: 'sec-zero-trust',
    domain: 'cyber',
    title: 'Zero Trust, SOC/SIEM & Défense en profondeur',
    keywords: ['zero trust', 'soc', 'siem', 'edr', 'xdr', 'soar', 'pentest', 'ransomware', 'mfa', 'fido2', 'passkey'],
    answer:
      'Le modèle **Zero Trust** repose sur un principe simple : *« ne jamais faire confiance par défaut, toujours vérifier »*, que l’utilisateur soit à l’intérieur ou à l’extérieur du réseau.\n\n- **Piliers** : identité forte (**MFA résistant au phishing / FIDO2-Passkeys**), santé du poste vérifiée (**EDR**), moindre privilège (**RBAC/JIT**) et **micro-segmentation** réseau.\n- **Détection & réponse** : un **SIEM** centralise et corrèle les journaux (AD, pare-feu, cloud, EDR) pour l’équipe **SOC**, tandis qu’un **SOAR** automatise le confinement (ex. isoler un poste suspect ou révoquer une session).\n- **Résilience** : sauvegardes **3-2-1-1-0** avec une copie immuable/hors-ligne pour survivre aux ransomwares.',
    illustration: {
      title: 'Architecture Zero Trust',
      kind: 'layers',
      steps: [
        { label: 'Identité & MFA', detail: 'Passkeys / FIDO2 + accès conditionnel temps réel.', accent: 'cyan' },
        { label: 'Conformité poste', detail: 'Chiffrement disque, correctifs OS et agent EDR sain.', accent: 'violet' },
        { label: 'Micro-segmentation', detail: 'Accès par application uniquement (ZTNA), jamais tout le LAN.', accent: 'emerald' },
        { label: 'Supervision SOC', detail: 'Corrélation SIEM/XDR continue et réponse automatisée.', accent: 'amber' },
      ],
      takeaway: 'Le périmètre réseau ne suffit plus : l’identité et la vérification continue forment le vrai pare-feu moderne.',
    },
    followUps: [
      'Explique les standards post-quantiques NIST',
      'Quelle est la différence entre VLAN, VPN et ZTNA ?',
      'Comment protéger la sécurité d’un agent IA ?',
    ],
  },
  {
    id: 'net-core',
    domain: 'reseaux',
    title: 'Réseaux modernes : TCP/IP, VLAN, BGP, DNS, TLS 1.3 & Wi-Fi 7',
    keywords: ['reseau', 'tcp', 'udp', 'ip', 'vlan', 'bgp', 'ospf', 'dns', 'dhcp', 'nat', 'wifi', 'wi-fi', 'sd-wan', 'vpn', 'wireguard', 'sip', 'voip', 'tls'],
    answer:
      'Les fondations d’Internet et du réseau d’entreprise s’articulent autour de couches complémentaires :\n\n- **LAN & Segmentation** : commutation Ethernet, **VLAN (802.1Q)** pour isoler voix, utilisateurs, serveurs et IoT ; **Wi-Fi 7** (bande 6 GHz, MLO multi-liens, canaux 320 MHz) pour de très hauts débits à faible latence.\n- **Routage & WAN** : **OSPF** en interne, **BGP** entre opérateurs/clouds, **SD-WAN** pour piloter intelligemment les liens fibre/5G selon la qualité applicative.\n- **Services clés** : **DHCP** (attribution IP), **DNS** (résolution de noms — cause fréquente de pannes !), **NAT**, **TLS 1.3** (handshake 1-RTT chiffré, désormais hybride post-quantique) et **VPN WireGuard/IPsec**.\n- **Voix/Visio** : **SIP** pour la signalisation, **RTP/SRTP** pour le flux média temps réel sensible à la gigue.',
    illustration: {
      title: 'Chaîne réseau d’entreprise',
      kind: 'flow',
      steps: [
        { label: 'Accès (LAN / Wi-Fi 7)', detail: 'Segmentation VLAN 802.1Q, 802.1X et QoS VoIP.', accent: 'cyan' },
        { label: 'Services de base', detail: 'DHCP, DNS, NTP et passerelle par défaut.', accent: 'amber' },
        { label: 'Routage & WAN', detail: 'OSPF, BGP, SD-WAN et tunnels VPN chiffrés.', accent: 'violet' },
        { label: 'Transport & Sécurité', detail: 'TCP/UDP, QUIC/HTTP3 et TLS 1.3 (hybride PQC).', accent: 'emerald' },
      ],
      takeaway: 'Avant de suspecter une panne complexe, vérifie toujours l’ordre : lien → IP/DHCP → passerelle → DNS → pare-feu/TLS.',
    },
    followUps: [
      'Comment TLS 1.3 intègre-t-il ML-KEM ?',
      'Qu’est-ce que le Zero Trust ?',
      'Comment fonctionne Kubernetes côté réseau ?',
    ],
  },
  {
    id: 'cloud-k8s',
    domain: 'cloud',
    title: 'Cloud, Docker, Kubernetes, CI/CD & GPU/TPU/NPU',
    keywords: ['cloud', 'aws', 'azure', 'gcp', 'docker', 'conteneur', 'kubernetes', 'k8s', 'devops', 'cicd', 'gitops', 'terraform', 'iac', 'serverless', 'gpu', 'tpu', 'npu'],
    answer:
      'L’infrastructure moderne combine automatisation déclarative et accélérateurs spécialisés :\n\n- **Conteneurs & Kubernetes** : **Docker** emballe une application et ses dépendances de façon portable ; **Kubernetes (K8s)** orchestre déploiement, redémarrage automatique, autoscaling et équilibrage de charge.\n- **IaC & GitOps** : **Terraform/OpenTofu** décrit les serveurs et réseaux en code versionné ; le **CI/CD** teste et déploie chaque changement automatiquement.\n- **Accélérateurs IA** : **CPU** (logique générale), **GPU** (calcul massivement parallèle pour entraînement/inférence LLM), **TPU** (circuits ASIC dédiés aux matrices tensorielles) et **NPU** (puces basse consommation intégrées aux PC/mobiles pour l’Edge AI).',
    illustration: {
      title: 'Stack Cloud & Accélération IA',
      kind: 'layers',
      steps: [
        { label: 'Infrastructure as Code', detail: 'Terraform/OpenTofu + VPC + sécurité réseau.', accent: 'cyan' },
        { label: 'Orchestration K8s', detail: 'Conteneurs résilients, scalabilité et GitOps.', accent: 'violet' },
        { label: 'Accélérateurs', detail: 'CPU (système), GPU/TPU (cloud IA), NPU (local).', accent: 'amber' },
        { label: 'Observabilité', detail: 'Métriques, logs structurés et traces OpenTelemetry.', accent: 'emerald' },
      ],
      takeaway: 'Décrire l’infrastructure en code (IaC) rend les déploiements reproductibles, auditables et rapides à restaurer.',
    },
    followUps: [
      'Comment fonctionne l’architecture hybride HPC + GPU + QPU ?',
      'Explique la quantization pour réduire le coût GPU',
      'Qu’est-ce que le Zero Trust ?',
    ],
  },
  {
    id: 'sys-ad-pki',
    domain: 'systemes',
    title: 'Active Directory, Entra ID, PKI, Windows & Linux',
    keywords: ['active directory', 'ad', 'kerberos', 'ldap', 'gpo', 'entra', 'exchange', 'spf', 'dkim', 'dmarc', 'pki', 'x509', 'certificat', 'linux', 'windows', 'powershell', 'bash'],
    answer:
      'Les systèmes d’entreprise fédèrent identités, certificats et postes de travail :\n\n- **Active Directory & Entra ID** : **AD** gère utilisateurs, groupes, **GPO** et authentification **Kerberos/LDAP** en interne ; **Entra ID** étend l’identité vers le cloud (OAuth2, OIDC, SAML, Conditional Access).\n- **Messagerie sécurisée** : **SPF** (IP autorisées), **DKIM** (signature cryptographique du message) et **DMARC** (politique de rejet/quarantaine) protègent contre l’usurpation.\n- **PKI & Certificats X.509** : chaîne de confiance (Root CA → Sub CA → Certificat feuille). Clé : préparer les futures autorités signées en **ML-DSA** (post-quantique).\n- **Windows & Linux** : PowerShell côté Windows Server ; noyau, permissions POSIX, systemd, SSH et Bash côté Linux.',
    illustration: {
      title: 'Identités & Confiance Système',
      kind: 'layers',
      steps: [
        { label: 'Identité hybride', detail: 'Active Directory (Kerberos/GPO) + Entra ID (OIDC/SAML).', accent: 'cyan' },
        { label: 'Confiance PKI', detail: 'Certificats X.509 (bientôt hybrides ML-DSA post-quantiques).', accent: 'violet' },
        { label: 'Sécurité E-mail', detail: 'Alignement SPF + DKIM + DMARC contre le phishing.', accent: 'amber' },
        { label: 'OS & Automatisation', detail: 'Linux (Bash/systemd) & Windows Server (PowerShell).', accent: 'emerald' },
      ],
      takeaway: 'En environnement hybride, une panne d’heure (NTP > 5 min) casse Kerberos, TLS et les signatures cryptographiques.',
    },
    followUps: [
      'Comment migrer sa PKI vers le post-quantique ?',
      'Explique le principe Zero Trust',
      'Qu’est-ce que le RAG pour la documentation IT ?',
    ],
  },
];

// Normalize accents, punctuation and case for resilient French offline search
function normalizeText(raw: string): string {
  return raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s+-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const STOP_WORDS = new Set([
  'le', 'la', 'les', 'un', 'une', 'des', 'du', 'de', 'd', 'l', 'et', 'ou', 'en', 'au', 'aux',
  'a', 'est', 'sont', 'pour', 'par', 'sur', 'dans', 'avec', 'sans', 'plus', 'moins', 'que', 'qui',
  'quoi', 'quel', 'quelle', 'quels', 'quelles', 'comment', 'pourquoi', 'quand', 'ce', 'cette',
  'ces', 'mon', 'ma', 'mes', 'ton', 'ta', 'tes', 'son', 'sa', 'ses', 'nous', 'vous', 'ils',
  'elles', 'je', 'tu', 'il', 'elle', 'on', 'se', 'ne', 'pas', 'me', 'te', 'explique', 'moi',
  'peux', 'peut', 'fais', 'fait', 'faire', 'cest', 'quest', 'difference', 'entre', 'tout', 'tous',
  'toutes', 'aussi', 'bien', 'tres', 'comme', 'vers', 'chez', 'etre', 'avoir', 'mais', 'donc',
  'car', 'ni', 'si', 'y', 'en', 'donne', 'parle', 'dis', 'savoir',
]);

function tokenize(raw: string): string[] {
  const clean = normalizeText(raw);
  return clean
    .split(' ')
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
}

function mapTechToDomain(tech: string): DroneDomain {
  const t = normalizeText(tech);
  if (t.includes('quant') || t.includes('qubit')) return 'quantique';
  if (t.includes('pki') || t.includes('certif') || t.includes('crypto')) return 'pqc';
  if (t.includes('cyber') || t.includes('secu')) return 'cyber';
  if (t.includes('cloud') || t.includes('docker') || t.includes('k8s')) return 'cloud';
  if (t.includes('ia') || t.includes('ai')) return 'ia';
  if (t.includes('win') || t.includes('linux') || t.includes('ad') || t.includes('exchange') || t.includes('workspace') || t.includes('teams')) {
    return 'systemes';
  }
  return 'reseaux';
}

export function queryDroneKnowledgeBase(
  rawQuestion: string,
  domainFilter: DroneDomain | 'all' = 'all'
): DroneSearchResult {
  const normQ = normalizeText(rawQuestion);
  const tokens = tokenize(rawQuestion);

  // Greeting / identity quick answers
  if (/^(bonjour|salut|hello|coucou|bonsoir|hey|yo)\b/.test(normQ) && tokens.length <= 2) {
    return {
      answer:
        'Bonjour ! Je suis le **drone-relais AETHER** d’OrbitalHoneypot. Ma base de connaissances embarquée fonctionne **même 100 % en local hors-ligne**.\n\nPose-moi n’importe quelle question sur :\n- **Quantique** : supraconducteurs, ions piégés, atomes neutres, photonique, spin, topologique, Surface Code & **qLDPC**, Shor, Grover, VQE/QAOA\n- **Post-Quantique** : **FIPS 203 (ML-KEM)**, **FIPS 204 (ML-DSA)**, **FIPS 205 (SLH-DSA)**, **HQC**, FN-DSA, hybridation et **QKD**\n- **IA moderne** : Transformers, **MoE**, modèles de raisonnement, **RAG/GraphRAG**, **MCP**, agents et sécurité IA\n- **IT & Cyber** : Zero Trust, réseaux, Cloud/Kubernetes, Active Directory, Exchange, PKI, Windows et Linux',
      illustration: null,
      sourceLabel: 'Base locale embarquée · AETHER',
      domain: 'general',
      followUps: [
        'Compare les architectures quantiques',
        'Explique les standards post-quantiques NIST',
        'Qu’est-ce que le Model Context Protocol (MCP) ?',
      ],
    };
  }

  // 1. Score curated encyclopedic entries (highest accuracy + rich visual illustration)
  let bestEntry: DroneKnowledgeEntry | null = null;
  let bestScore = 0;

  for (const entry of DRONE_KNOWLEDGE_DB) {
    if (domainFilter !== 'all' && entry.domain !== domainFilter) continue;
    let score = 0;
    const normTitle = normalizeText(entry.title);
    const normBody = normalizeText(entry.answer);

    if (normQ.length >= 4 && normTitle.includes(normQ)) score += 28;
    for (const kw of entry.keywords) {
      const nkw = normalizeText(kw);
      if (normQ.includes(nkw)) {
        score += nkw.includes(' ') ? 14 : nkw.length >= 5 ? 9 : 6;
      }
      for (const tok of tokens) {
        if (tok === nkw) score += 8;
        else if (tok.length >= 4 && (nkw.startsWith(tok) || tok.startsWith(nkw))) score += 4;
      }
    }
    for (const tok of tokens) {
      if (normTitle.includes(tok)) score += 5;
      if (normBody.includes(tok)) score += 1.2;
    }

    if (score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  }

  if (bestEntry && bestScore >= 6) {
    return {
      answer: bestEntry.answer,
      illustration: bestEntry.illustration,
      sourceLabel: `Base locale · ${DRONE_DOMAIN_LABELS[bestEntry.domain].label}`,
      domain: bestEntry.domain,
      matchedTitle: bestEntry.title,
      followUps: bestEntry.followUps,
    };
  }

  // 2. Search FUTURE_TECH_ARTICLES (rich long-form local articles)
  let bestArticleScore = 0;
  let bestArticleText = '';
  let bestArticleTitle = '';
  for (const art of FUTURE_TECH_ARTICLES) {
    const hayTitle = normalizeText(`${art.title} ${art.subtitle} ${art.category}`);
    const hayBody = normalizeText(
      `${art.summary} ${art.keyTakeaways.join(' ')} ${art.sections.map((s) => `${s.heading} ${s.body}`).join(' ')}`
    );
    let score = 0;
    for (const tok of tokens) {
      if (hayTitle.includes(tok)) score += 7;
      if (hayBody.includes(tok)) score += 2;
    }
    if (score > bestArticleScore) {
      bestArticleScore = score;
      bestArticleTitle = art.title;
      bestArticleText = `**${art.title}**\n\n${art.summary}\n\n${art.keyTakeaways.map((t) => `- ${t}`).join('\n')}`;
    }
  }

  // 3. Search GLOSSARY (exact IT term definitions)
  const glossaryHits: Array<{ term: string; def: string; score: number }> = [];
  for (const [term, def] of Object.entries(GLOSSARY)) {
    const nt = normalizeText(term);
    const nd = normalizeText(def);
    let score = 0;
    if (normQ.includes(nt)) score += 16;
    for (const tok of tokens) {
      if (nt === tok) score += 12;
      else if (nt.includes(tok)) score += 5;
      else if (nd.includes(tok)) score += 1.5;
    }
    if (score >= 5) glossaryHits.push({ term, def, score });
  }
  glossaryHits.sort((a, b) => b.score - a.score);

  // 4. Search QUESTIONS_DB (hundreds of verified technical Q&A cards)
  const qdbHits: Array<{ q: string; a: string; e: string; tech: string; score: number }> = [];
  for (const item of QUESTIONS_DB) {
    if (!item.e) continue;
    const hay = normalizeText(`${item.q} ${item.e} ${item.tech}`);
    let score = 0;
    for (const tok of tokens) {
      if (normalizeText(item.q).includes(tok)) score += 4.5;
      else if (hay.includes(tok)) score += 1.6;
    }
    if (score >= 5) {
      const answerLabel =
        'o' in item && 'a' in item && Array.isArray(item.o) && typeof item.a === 'number'
          ? (item.o[item.a] ?? '')
          : 'items' in item && Array.isArray(item.items)
            ? item.items.map((it) => `${it.label} → ${it.match}`).join(' · ')
            : '';
      qdbHits.push({
        q: item.q,
        a: answerLabel,
        e: item.e,
        tech: item.tech,
        score,
      });
    }
  }
  qdbHits.sort((a, b) => b.score - a.score);

  // Return best synthesized local database match
  if (glossaryHits.length > 0 && glossaryHits[0].score >= Math.max(bestArticleScore, qdbHits[0]?.score ?? 0)) {
    const top = glossaryHits.slice(0, 3);
    return {
      answer: top.map((g) => `**${g.term}** : ${g.def}`).join('\n\n'),
      illustration: {
        title: `Définitions clés · ${top[0].term}`,
        kind: 'layers',
        steps: top.map((g, i) => ({
          label: g.term.slice(0, 48),
          detail: g.def.slice(0, 140),
          accent: (['cyan', 'violet', 'emerald'] as const)[i % 3],
        })),
        takeaway: 'Extrait directement du glossaire local embarqué d’OrbitalHoneypot.',
      },
      sourceLabel: 'Glossaire local · OrbitalHoneypot',
      domain: mapTechToDomain(top[0].term),
      matchedTitle: top[0].term,
      followUps: [
        'Compare les architectures quantiques',
        'Explique les standards post-quantiques NIST',
        'Qu’est-ce que le Zero Trust ?',
      ],
    };
  }

  if (bestArticleScore >= 6 && bestArticleScore >= (qdbHits[0]?.score ?? 0)) {
    return {
      answer: bestArticleText,
      illustration: null,
      sourceLabel: 'Encyclopédie Futur Tech · Locale',
      domain: mapTechToDomain(bestArticleTitle),
      matchedTitle: bestArticleTitle,
      followUps: [
        'Compare Surface Code et qLDPC',
        'Explique le RAG et le GraphRAG',
        'Comment fonctionne l’hybride HPC + QPU ?',
      ],
    };
  }

  if (qdbHits.length > 0) {
    const top = qdbHits.slice(0, 2);
    const lines = top.map(
      (hit) => `**${hit.tech}** — *${hit.q}*\n- Réponse : **${hit.a}**\n- ${hit.e}`
    );
    return {
      answer: lines.join('\n\n'),
      illustration: {
        title: `Base technique · ${top[0].tech}`,
        kind: 'flow',
        steps: top.map((hit, idx) => ({
          label: hit.tech.slice(0, 40),
          detail: hit.e.slice(0, 145),
          accent: idx === 0 ? 'cyan' : 'emerald',
        })),
        takeaway: `Extrait vérifié de la base locale (${QUESTIONS_DB.length}+ fiches intégrées).`,
      },
      sourceLabel: `Base QCM locale · ${top[0].tech}`,
      domain: mapTechToDomain(top[0].tech),
      matchedTitle: top[0].tech,
      followUps: [
        'Explique les fondamentaux du qubit',
        'Explique les standards post-quantiques NIST',
        'Qu’est-ce que le Model Context Protocol (MCP) ?',
      ],
    };
  }

  // Helpful guided fallback listing concrete local database domains
  return {
    answer:
      `Je n’ai pas trouvé de fiche exacte pour « ${rawQuestion.slice(0, 80)} » dans la base locale embarquée, mais je peux te répondre immédiatement en local sur **${DRONE_KNOWLEDGE_DB.length} fiches spécialisées + ${QUESTIONS_DB.length}+ questions techniques + le glossaire complet**.\n\nEssaie avec un mot-clé précis comme :\n- **Quantique** : *supraconducteurs, ions piégés, atomes neutres, photonique, spin, qLDPC, Surface Code, Shor, Grover, VQE/QAOA*\n- **Post-Quantique** : *ML-KEM, ML-DSA, SLH-DSA, HQC, FN-DSA, QKD, Harvest Now*\n- **IA moderne** : *Transformers, MoE, raisonnement, RAG, GraphRAG, MCP, LoRA, quantization, prompt injection*\n- **IT & Cyber** : *Zero Trust, VLAN, BGP, DNS, TLS 1.3, Wi-Fi 7, Kubernetes, Active Directory, PKI*`,
    illustration: null,
    sourceLabel: 'Base locale embarquée · AETHER',
    domain: 'general',
    followUps: [
      'Compare les architectures quantiques',
      'Explique les standards post-quantiques NIST',
      'Explique MoE et les modèles de raisonnement',
    ],
  };
}

export function getDroneTopicSuggestions(domain: DroneDomain | 'all' = 'all'): DroneKnowledgeEntry[] {
  const list =
    domain === 'all'
      ? DRONE_KNOWLEDGE_DB
      : DRONE_KNOWLEDGE_DB.filter((e) => e.domain === domain);
  return list.slice(0, 8);
}

export const DRONE_DB_STATS = {
  encyclopediaEntries: DRONE_KNOWLEDGE_DB.length,
  glossaryTerms: Object.keys(GLOSSARY).length,
  techArticles: FUTURE_TECH_ARTICLES.length,
  qcmQuestions: QUESTIONS_DB.length,
};
