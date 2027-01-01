export type JourneyPhase =
  | 'moored'
  | 'departing'
  | 'open_sea'
  | 'fog_history'
  | 'post_history'
  | 'returning';

export interface EraAtmosphere {
  /** Sun elevation direction (normalized in shader) */
  sunDir: [number, number, number];
  /** Sky zenith color hex */
  skyTop: number;
  /** Sky horizon color hex */
  skyHorizon: number;
  /** Ambient fog color hex */
  fogColor: number;
  /** Light exterior fog density used in PiP & post-transition */
  seaFogDensity: number;
  /** Heavy salon exterior fog density while reading inside */
  salonMistDensity: number;
  /** Star visibility 0..1 */
  starAlpha: number;
  /** Moon visible & brightness */
  moonAlpha: number;
  /** Ocean deep/shallow colors */
  oceanDeep: number;
  oceanShallow: number;
  oceanSkyReflect: number;
  /** Swell height multiplier (0.6 calm -> 1.85 stormy) */
  waveAmp: number;
  /** Ocean speed multiplier */
  waveSpeed: number;
  /** Sun/hemi light colors & intensities */
  sunLightColor: number;
  sunLightIntensity: number;
  hemiSkyColor: number;
  hemiGroundColor: number;
  hemiIntensity: number;
  /** Rain / sea spray intensity 0..1 */
  rainIntensity: number;
  /** Weather label in French */
  weatherLabel: string;
  /** Distant sky traffic type */
  skyTraffic: 'birds' | 'airship' | 'prop_plane' | 'jet' | 'satellites';
  /** Audio wind intensity 0..1 */
  windLevel: number;
  /** Audio wave loudness 0..1 */
  waveLevel: number;
}

export interface HistoryEra {
  id: string;
  period: string;
  shortLabel: string;
  shipName: string;
  shipDesc: string;
  headline: string;
  accent: string;
  bgTint: string;
  audioProfile: 'quantum' | 'web' | 'crt' | 'mainframe' | 'steam' | 'sail' | 'galley';
  milestones: { year: string; title: string; detail: string }[];
  summary: string;
  atmosphere: EraAtmosphere;
}

export const HISTORY_ERAS: HistoryEra[] = [
  {
    id: 'ai_quantum',
    period: '2020 – Aujourd’hui',
    shortLabel: '2020+',
    shipName: 'Navire high-tech futuriste (Cloud & Quantique)',
    shipDesc:
      'Coque blanche composite épurée, passerelle OLED vitrée, capteurs LiDAR tournants, ailes solaires photovoltaïques, réseaux de neurones embarqués et drone de surface autonome relié par liaison satellite basse orbite.',
    headline: 'Cloud massif, IA multimodale, GPU & Informatique quantique',
    accent: '#38bdf8',
    bgTint: '#051526',
    audioProfile: 'quantum',
    milestones: [
      {
        year: '2025–2026',
        title: 'Agents multimodaux & calcul hybride CPU/GPU/QPU',
        detail: 'Les architectures d’agents planifient, exécutent du code, pilotent des outils scientifiques et génèrent du texte, de l’audio, de la vidéo et de la 3D temps réel. Les centres de données associent puces GPU spécialisées (FP8/FP4), accélérateurs TPU/NPU et premiers co-processeurs quantiques à correction d’erreurs.',
      },
      {
        year: '2023–2024',
        title: 'Supercalculateurs exascales & IA de frontière',
        detail: 'Frontier et El Capitan franchissent durablement le seuil de l’exaFLOPS (plus d’un milliard de milliards d’opérations flottantes par seconde). Les modèles fondés sur l’architecture Transformer (Vaswani et al., 2017) révolutionnent le repliement des protéines (AlphaFold, prix Nobel 2024), la prévision météo et l’ingénierie logicielle.',
      },
      {
        year: '2022',
        title: 'Démocratisation de l’IA générative',
        detail: 'Le lancement grand public des grands modèles de langage (LLM) et des modèles de diffusion d’images marque un tournant culturel comparable à l’arrivée du navigateur web en 1993. Plus de 100 millions d’utilisateurs adoptent le dialogue naturel avec les machines en seulement deux mois.',
      },
      {
        year: '2020–2021',
        title: 'Gravure sub-5 nm, puces ARM et qubits supraconducteurs',
        detail: 'La transition vers les processeurs ARM unifiés (mémoire partagée à très faible consommation) redéfinit l’efficacité énergétique des ordinateurs portables et des serveurs, tandis que les laboratoires atteignent plus de 100 qubits physiques et démontrent les premiers codes de correction d’erreurs quantiques.',
      },
      {
        year: '2017–2019',
        title: 'Architecture Transformer & suprématie quantique',
        detail: 'Le papier « Attention Is All You Need » (Google Research, 2017) remplace les réseaux récurrents par l’auto-attention massivement parallélisable sur GPU. En 2019, un processeur supraconducteur de 53 qubits exécute une tâche d’échantillonnage probabiliste en 200 secondes.',
      },
    ],
    summary:
      'Le pont composite s’illumine sous un crépuscule clair parsemé de satellites en orbite basse. Nous sommes à l’ère du calcul distribué mondial, de la miniaturisation atomique (2–3 nm) et de l’intelligence artificielle générative. Remontez le temps pour voir votre navire et les révolutions de l’informatique se métamorphoser.',
    atmosphere: {
      sunDir: [0.55, 0.24, 0.8],
      skyTop: 0x0b254a,
      skyHorizon: 0x4b8ec2,
      fogColor: 0x8bb6d8,
      seaFogDensity: 0.0042,
      salonMistDensity: 0.095,
      starAlpha: 0.45,
      moonAlpha: 0.35,
      oceanDeep: 0x04233d,
      oceanShallow: 0x0c5b80,
      oceanSkyReflect: 0x6ea8d6,
      waveAmp: 0.78,
      waveSpeed: 0.95,
      sunLightColor: 0xe6f4ff,
      sunLightIntensity: 1.9,
      hemiSkyColor: 0x7cb8e8,
      hemiGroundColor: 0x102840,
      hemiIntensity: 1.1,
      rainIntensity: 0.0,
      weatherLabel: 'Crépuscule clair · Brise légère',
      skyTraffic: 'satellites',
      windLevel: 0.28,
      waveLevel: 0.42,
    },
  },
  {
    id: 'web_mobile',
    period: '1990 – 2019',
    shortLabel: '1990–2019',
    shipName: 'Bâtiment océanographique années 2000',
    shipDesc:
      'Coque bleu marine et blanche, doubles radômes satellites VSAT, baies serveurs Ethernet Gigabit, câbles en fibre optique et moniteurs LCD plats.',
    headline: 'Web mondial, Smartphones, Open Source & Deep Learning',
    accent: '#22d3ee',
    bgTint: '#061c26',
    audioProfile: 'web',
    milestones: [
      {
        year: '2012',
        title: 'Réveil du Deep Learning (AlexNet)',
        detail: 'L’entraînement d’un réseau convolutif profond sur deux GPU grand public pulvérise le concours de reconnaissance visuelle ImageNet. Cette percée déclenche la renaissance moderne de l’apprentissage profond et le boom des accélérateurs GPU.',
      },
      {
        year: '2007–2008',
        title: 'Révolution du smartphone & boutiques d’applications',
        detail: 'L’iPhone puis Android combinent écran tactile multipoint capacitif, puce ARM basse consommation, GPS, capteurs inertiels et navigateur complet : plus de 4 milliards d’humains portent désormais dans leur poche un ordinateur plus puissant qu’un supercalculateur des années 1980.',
      },
      {
        year: '2004–2006',
        title: 'Web 2.0, réseaux sociaux & Cloud computing (AWS)',
        detail: 'L’interactivité AJAX transforme les pages statiques en applications collaboratives (Wikipédia, YouTube, réseaux sociaux). En 2006, la location à la demande de serveurs virtualisés (EC2, S3) lance l’ère du cloud élastique.',
      },
      {
        year: '1998–2000',
        title: 'PageRank, Wi-Fi & essor des moteurs de recherche',
        detail: 'L’algorithme PageRank indexe le Web par son graphe d’hyperliens, tandis que la norme IEEE 802.11b (Wi-Fi) libère les ordinateurs portables des câbles réseau et prépare l’explosion de l’Internet mobile.',
      },
      {
        year: '1991–1993',
        title: 'World Wide Web, Linux & navigateur Mosaic',
        detail: 'Tim Berners-Lee met en ligne le premier site au CERN (HTTP, HTML, URL) en 1991 et le place dans le domaine public en 1993. La même année 1991, Linus Torvalds publie le noyau libre Linux, pilier futur des serveurs, du cloud et d’Android.',
      },
    ],
    summary:
      'Sous un plein soleil marin, l’acier peint en bleu marine remplace les composites et les radômes satellites pointent vers l’horizon. En trois décennies, l’informatique passe du PC de bureau isolé à une toile planétaire interconnectée par fibre optique, Wi-Fi et téléphones intelligents.',
    atmosphere: {
      sunDir: [0.48, 0.52, 0.7],
      skyTop: 0x1c69b5,
      skyHorizon: 0xbfe2fa,
      fogColor: 0xc4e0f4,
      seaFogDensity: 0.0036,
      salonMistDensity: 0.1,
      starAlpha: 0.0,
      moonAlpha: 0.0,
      oceanDeep: 0x053456,
      oceanShallow: 0x0e6e94,
      oceanSkyReflect: 0xaad3ef,
      waveAmp: 0.92,
      waveSpeed: 1.05,
      sunLightColor: 0xfff5e4,
      sunLightIntensity: 2.4,
      hemiSkyColor: 0xcae6ff,
      hemiGroundColor: 0x1b4560,
      hemiIntensity: 1.15,
      rainIntensity: 0.0,
      weatherLabel: 'Grand soleil · Mer belle',
      skyTraffic: 'jet',
      windLevel: 0.34,
      waveLevel: 0.48,
    },
  },
  {
    id: 'micro_pc',
    period: '1970 – 1989',
    shortLabel: '1970–1989',
    shipName: 'Navire de recherche années 70–80',
    shipDesc:
      'Coque orange vif haute étrave, antennes paraboliques, lecteurs de disquettes 5¼ pouces, écrans cathodiques (CRT) monochromes vert/ambre et claviers mécaniques.',
    headline: 'Microprocesseurs, Micro-ordinateurs, GUI & TCP/IP',
    accent: '#fb923c',
    bgTint: '#241206',
    audioProfile: 'crt',
    milestones: [
      {
        year: '1984–1985',
        title: 'Interfaces graphiques (Macintosh, Windows 1.0)',
        detail: 'Inspirés par le Xerox Alto (1973) et la souris de Douglas Engelbart (1968), les systèmes à fenêtres, icônes et menus déroulants rendent l’ordinateur accessible au grand public sans mémoriser de lignes de commande.',
      },
      {
        year: '1983',
        title: 'Jour du drapeau : naissance d’Internet (TCP/IP)',
        detail: 'Le 1er janvier 1983, ARPANET bascule intégralement vers la suite de protocoles TCP/IP conçue par Vint Cerf et Bob Kahn. La même année apparaissent le système DNS (.com, .org, .fr) et le langage C++.',
      },
      {
        year: '1977–1981',
        title: 'Trinité 1977 & IBM PC (x86 / MS-DOS)',
        detail: 'L’Apple II (Wozniak/Jobs), le TRS-80 et le Commodore PET démocratisent la micro-informatique en 1977. En 1981, l’IBM PC 5150 à architecture ouverte impose le processeur Intel 8088/x86 et le système MS-DOS pour des décennies.',
      },
      {
        year: '1972–1976',
        title: 'Langage C, Ethernet & premières puces 8 bits',
        detail: 'Dennis Ritchie crée le langage C aux laboratoires Bell pour réécrire Unix de façon portable. Bob Metcalfe invente le réseau local Ethernet (1973), tandis que le Motorola 6800, le MOS 6502 et le Zilog Z80 alimentent ordinateurs personnels et consoles.',
      },
      {
        year: '1971',
        title: 'Intel 4004 : le premier microprocesseur commercial',
        detail: 'Gravé en 10 µm, il rassemble 2 300 transistors sur 12 mm² à 740 kHz — soit une unité centrale complète 4 bits sur une seule puce de silicium, inaugurant la célèbre loi de Moore.',
      },
    ],
    summary:
      'L’horizon s’embrase d’une lumière dorée de fin d’après-midi. Dans le salon, les moniteurs cathodiques crépitent en vert et ambre tandis que les disquettes magnétiques cliquettent : en vingt ans, l’informatique quitte les salles climatisées pour entrer dans les foyers et les bureaux.',
    atmosphere: {
      sunDir: [-0.72, 0.17, 0.67],
      skyTop: 0x2c4b78,
      skyHorizon: 0xf4b277,
      fogColor: 0xdca880,
      seaFogDensity: 0.0052,
      salonMistDensity: 0.105,
      starAlpha: 0.12,
      moonAlpha: 0.0,
      oceanDeep: 0x0b2a42,
      oceanShallow: 0x1b5c72,
      oceanSkyReflect: 0xe6ad7a,
      waveAmp: 1.08,
      waveSpeed: 1.15,
      sunLightColor: 0xffd09a,
      sunLightIntensity: 2.15,
      hemiSkyColor: 0xf7cfa0,
      hemiGroundColor: 0x203242,
      hemiIntensity: 0.95,
      rainIntensity: 0.0,
      weatherLabel: 'Coucher de soleil doré · Brise soutenue',
      skyTraffic: 'jet',
      windLevel: 0.48,
      waveLevel: 0.6,
    },
  },
  {
    id: 'mainframes',
    period: '1940 – 1969',
    shortLabel: '1940–1969',
    shipName: 'Cargo océanographique d’après-guerre',
    shipDesc:
      'Coque sombre rivetée, antennes radar massives, cheminée rouge fumante, pupitres analogiques à galvanomètres, lampes témoins, bandes perforées et bobines magnétiques.',
    headline: 'ENIAC, Tubes à vide, Transistors, Circuits intégrés & Apollo',
    accent: '#f87171',
    bgTint: '#1f0d0f',
    audioProfile: 'mainframe',
    milestones: [
      {
        year: '1969',
        title: 'Apollo 11 (AGC), ARPANET & naissance d’Unix',
        detail: 'Margaret Hamilton dirige le logiciel embarqué temps réel de l’Apollo Guidance Computer (72 Ko de mémoire morte à tores tissés) qui pose l’Homme sur la Lune. La même année, le premier paquet circule sur ARPANET entre UCLA et Stanford et Ken Thompson/Dennis Ritchie lancent Unix aux Bell Labs.',
      },
      {
        year: '1964',
        title: 'IBM System/360 & langage BASIC',
        detail: 'IBM unifie toute sa gamme d’ordinateurs autour d’une architecture logicielle compatible de 8 Ko à plusieurs Mo, créant le concept moderne de « famille d’ordinateurs ». Simultanément, Kemeny et Kurtz inventent BASIC pour initier les étudiants à la programmation.',
      },
      {
        year: '1957–1959',
        title: 'FORTRAN, COBOL & circuit intégré',
        detail: 'John Backus (FORTRAN, 1957) puis Grace Hopper et le comité CODASYL (COBOL, 1959) créent les premiers langages de haut niveau indépendants du matériel. En 1958–1959, Jack Kilby puis Robert Noyce gravent plusieurs transistors sur un unique cristal de silicium.',
      },
      {
        year: '1947–1948',
        title: 'Invention du transistor & théorie de l’information',
        detail: 'Bardeen, Brattain et Shockley remplacent les fragiles tubes à vide chauffants par le transistor à semi-conducteur (prix Nobel 1956). En 1948, Claude Shannon formalise le bit et la théorie mathématique des communications numériques.',
      },
      {
        year: '1943–1945',
        title: 'Colossus, ENIAC & architecture de von Neumann',
        detail: 'En 1943, Tommy Flowers construit Colossus à Bletchley Park pour déchiffrer les codes Lorenz. En 1945, l’ENIAC (30 tonnes, 17 468 tubes, 150 kW) exécute 5 000 additions/s, tandis que John von Neumann théorise le stockage commun du programme et des données en mémoire.',
      },
    ],
    summary:
      'Une houle orageuse de l’Atlantique Nord secoue le navire acier tandis que les bobines magnétiques tournent et que les radars balaient la pluie. C’est l’âge héroïque des géants de verre et de silicium, des pionniers du logiciel et des premiers réseaux.',
    atmosphere: {
      sunDir: [0.3, 0.25, -0.9],
      skyTop: 0x1b2733,
      skyHorizon: 0x5c6d7a,
      fogColor: 0x62707c,
      seaFogDensity: 0.0085,
      salonMistDensity: 0.118,
      starAlpha: 0.0,
      moonAlpha: 0.0,
      oceanDeep: 0x0b1a24,
      oceanShallow: 0x1f3a47,
      oceanSkyReflect: 0x6b7c8a,
      waveAmp: 1.72,
      waveSpeed: 1.55,
      sunLightColor: 0xc2d0dc,
      sunLightIntensity: 1.25,
      hemiSkyColor: 0x7e90a0,
      hemiGroundColor: 0x1a2630,
      hemiIntensity: 0.85,
      rainIntensity: 0.85,
      weatherLabel: 'Houle orageuse · Pluie & rafales',
      skyTraffic: 'prop_plane',
      windLevel: 0.88,
      waveLevel: 0.92,
    },
  },
  {
    id: 'steam_punched',
    period: '1830 – 1939',
    shortLabel: '1830–1939',
    shipName: 'Vapeur à roues à aubes en acier riveté',
    shipDesc:
      'Coque en fer riveté, engrenages et roues à aubes écarlates, hautes cheminées fumantes, télégraphe à laiton, cartes perforées et lampes à incandescence.',
    headline: 'Machine analytique, Algèbre de Boole, Hollerith & Turing',
    accent: '#fbbf24',
    bgTint: '#1d1608',
    audioProfile: 'steam',
    milestones: [
      {
        year: '1936–1938',
        title: 'Machine de Turing & relais de Shannon',
        detail: 'Alan Turing démontre l’existence d’une machine universelle capable de simuler tout algorithme (et pose les limites de la calculabilité). En 1937–1938, Claude Shannon relie l’algèbre de Boole aux circuits électriques à relais — fondement direct des processeurs binaires.',
      },
      {
        year: '1924',
        title: 'Essor de la mécanographie industrielle (IBM)',
        detail: 'La Computing-Tabulating-Recording Company fondée autour des brevets de Herman Hollerith est rebaptisée International Business Machines (IBM). Ses trieuses et tabulatrices à cartes de 80 colonnes automatisent banques, assurances et statistiques d’État.',
      },
      {
        year: '1890',
        title: 'Tabulatrice électromécanique d’Hollerith',
        detail: 'Pour le recensement américain de 1890, Herman Hollerith remplace le comptage manuel (8 ans) par des cartes perforées lues par des aiguilles électriques plongeant dans des godets de mercure : l’opération est bouclée en moins d’un an.',
      },
      {
        year: '1847–1854',
        title: 'Algèbre de Boole (logique binaire VRAI / FAUX)',
        detail: 'Le mathématicien anglais George Boole traduit le raisonnement logique en opérations algébriques (ET, OU, NON) sur deux valeurs 0 et 1 — la grammaire invisible de chaque porte logique moderne.',
      },
      {
        year: '1837–1843',
        title: 'Charles Babbage & premier algorithme d’Ada Lovelace',
        detail: 'Babbage conçoit la Machine analytique : unité arithmétique (« moulin »), mémoire (« magasin »), boucles et sauts conditionnels. En 1843, Ada Lovelace y publie le premier programme informatique (calcul des nombres de Bernoulli) et pressent qu’une machine pourra manipuler symboles et musique.',
      },
    ],
    summary:
      'Un brouillard industriel ambré glisse sur les vagues tandis que les engrenages de laiton cliquettent et que les roues à aubes fendent la mer. Entre mécanique de précision et mathématiques pures, tous les concepts de l’ordinateur moderne sont déjà inventés avant même l’électronique.',
    atmosphere: {
      sunDir: [-0.45, 0.14, 0.88],
      skyTop: 0x262e38,
      skyHorizon: 0xa68964,
      fogColor: 0x9b866d,
      seaFogDensity: 0.0082,
      salonMistDensity: 0.115,
      starAlpha: 0.05,
      moonAlpha: 0.25,
      oceanDeep: 0x0e1e26,
      oceanShallow: 0x28434a,
      oceanSkyReflect: 0x9e8b73,
      waveAmp: 1.32,
      waveSpeed: 1.25,
      sunLightColor: 0xf0c992,
      sunLightIntensity: 1.55,
      hemiSkyColor: 0xbda588,
      hemiGroundColor: 0x1e2124,
      hemiIntensity: 0.82,
      rainIntensity: 0.22,
      weatherLabel: 'Brume industrielle · Houle grise',
      skyTraffic: 'airship',
      windLevel: 0.62,
      waveLevel: 0.68,
    },
  },
  {
    id: 'sail_pascal',
    period: '1642 – 1829',
    shortLabel: '1642–1829',
    shipName: 'Frégate à voiles en chêne massif',
    shipDesc:
      'Coque en chêne sculpté, château arrière doré, lanternes de laiton, voiles carrées frappées de la Croix occitane, compas marins et bureau d’étude abritant la Pascaline.',
    headline: 'La Pascaline, Leibniz, le Binaire & le Métier Jacquard',
    accent: '#d97706',
    bgTint: '#1b1207',
    audioProfile: 'sail',
    milestones: [
      {
        year: '1801–1804',
        title: 'Métier à tisser programmable de Jacquard',
        detail: 'Joseph Marie Jacquard perfectionne les travaux de Bouchon, Falcon et Vaucanson avec un ruban sans fin de cartes perforées : chaque trou lève un fil de chaîne. Ce système inspire directement Babbage et la programmation par instructions.',
      },
      {
        year: '1703',
        title: 'Explication de l’arithmétique binaire (Leibniz)',
        detail: 'Gottfried Wilhelm Leibniz publie « Explication de l’arithmétique binaire » inspirée notamment des hexagrammes du Yi Jing. Il montre que toute la numération et la logique peuvent s’écrire uniquement avec les symboles 0 et 1.',
      },
      {
        year: '1673',
        title: 'Roue de Leibniz (multiplication mécanique)',
        detail: 'Leibniz invente le tambour à dents inégales (cylindre étagé) permettant d’exécuter automatiquement les quatre opérations (+, −, ×, ÷) et resté en usage dans les calculatrices mécaniques jusqu’aux années 1970.',
      },
      {
        year: '1642–1645',
        title: 'La Pascaline de Blaise Pascal',
        detail: 'À seulement 19 ans, Blaise Pascal crée la première machine arithmétique commercialisée pour aider son père intendant des impôts à Rouen. Son mécanisme de « sautoir » automatise le report des retenues en laiton sur 5 à 8 roues dentées.',
      },
      {
        year: '1614–1622',
        title: 'Logarithmes de Napier & règle à calcul',
        detail: 'John Napier invente les logarithmes (transformant multiplications complexes en simples additions) et les « bâtons de Napier ». William Oughtred conçoit peu après la règle à calcul circulaire qui équipera ingénieurs et navigateurs jusqu’en 1972.',
      },
    ],
    summary:
      'Le silence du grand large revient sous un ciel d’aurore rose-orangé. Seuls résonnent le vent dans les voiles frappées de la Croix occitane et le léger craquement du chêne : les mathématiciens des Lumières automatisent pour la première fois le calcul et le tissage par cartes perforées.',
    atmosphere: {
      sunDir: [0.68, 0.16, 0.71],
      skyTop: 0x1f3a66,
      skyHorizon: 0xf2b591,
      fogColor: 0xdba98d,
      seaFogDensity: 0.0046,
      salonMistDensity: 0.105,
      starAlpha: 0.18,
      moonAlpha: 0.2,
      oceanDeep: 0x06253c,
      oceanShallow: 0x134e69,
      oceanSkyReflect: 0xe3b39a,
      waveAmp: 1.05,
      waveSpeed: 1.05,
      sunLightColor: 0xffd5b0,
      sunLightIntensity: 2.05,
      hemiSkyColor: 0xf2cba8,
      hemiGroundColor: 0x182e3d,
      hemiIntensity: 0.95,
      rainIntensity: 0.0,
      weatherLabel: 'Aurore marine · Vent portant',
      skyTraffic: 'birds',
      windLevel: 0.56,
      waveLevel: 0.58,
    },
  },
  {
    id: 'antiquity',
    period: 'Antiquité – 1641',
    shortLabel: 'Antiquité',
    shipName: 'Galère antique en cèdre & bronze',
    shipDesc:
      'Coque effilée en cèdre, éperon de bronze, voile rayée frappée de la Croix occitane, bancs transversaux de rameurs synchronisés au tambour, boulier et cadran astronomique d’Anticythère.',
    headline: 'Abaques, Bouliers, Machine d’Anticythère & Al-Khwârizmî',
    accent: '#e2a36b',
    bgTint: '#160e08',
    audioProfile: 'galley',
    milestones: [
      {
        year: 'XIIIe–XVIe s.',
        title: 'Suànpan chinois & Léonard de Vinci',
        detail: 'Le boulier chinois suànpan (deux billes en haut, cinq en bas) permet des calculs commerciaux ultra-rapides. Vers 1500, Léonard de Vinci dessine un mécanisme additionneur à engrenages à dix dents ; en 1623, Wilhelm Schickard ébauche une « horloge calculante ».',
      },
      {
        year: 'IXe s.',
        title: 'Al-Khwârizmî : algèbre & naissance du mot « algorithme »',
        detail: 'À la Maison de la Sagesse de Bagdad, le savant persan Muhammad ibn Mûsâ al-Khwârizmî décrit des méthodes de résolution finies, systématiques et pas à pas. Son nom latinisé (« Algoritmi ») donne le mot « algorithme », cœur de toute programmation.',
      },
      {
        year: 'IIIe s. av. J.-C.',
        title: 'Algorithme d’Euclide (plus ancien programme connu)',
        detail: 'Dans ses Éléments, le mathématicien grec Euclide formule une boucle itérative permettant de trouver le plus grand commun diviseur (PGCD) de deux entiers — encore enseignée telle quelle en informatique aujourd’hui.',
      },
      {
        year: '100 av. J.-C.',
        title: 'Machine d’Anticythère : premier calculateur analogique',
        detail: 'Repêché en mer Égée en 1901, cet instrument grec de la taille d’une boîte à chaussures contient au moins 30 engrenages épicycloïdaux en bronze calculant les positions du Soleil, de la Lune, les éclipses et le calendrier des Jeux Olympiques.',
      },
      {
        year: '2500 av. J.-C.',
        title: 'Tablettes sumériennes, abaques & numération positionnelle',
        detail: 'Les scribes mésopotamiens calculent en base 60 (origine de nos 60 minutes et 360°) sur tablettes d’argile et jetons. L’abaque puis les bouliers externalisent la mémoire et l’addition bien avant l’invention de l’écriture alphabétique.',
      },
    ],
    summary:
      'Sous un ciel étoilé méditerranéen illuminé par la Lune, les rames en cèdre fendent l’eau phosphorescente. Vous avez atteint l’origine millénaire du calcul : compter, modéliser le cosmos et enchaîner des étapes logiques précises.',
    atmosphere: {
      sunDir: [-0.38, 0.34, 0.86],
      skyTop: 0x050e21,
      skyHorizon: 0x1c3154,
      fogColor: 0x1b2b44,
      seaFogDensity: 0.0048,
      salonMistDensity: 0.11,
      starAlpha: 1.0,
      moonAlpha: 1.0,
      oceanDeep: 0x020c1a,
      oceanShallow: 0x09243b,
      oceanSkyReflect: 0x3b5880,
      waveAmp: 0.62,
      waveSpeed: 0.78,
      sunLightColor: 0xb7d0f7,
      sunLightIntensity: 1.15,
      hemiSkyColor: 0x456594,
      hemiGroundColor: 0x081321,
      hemiIntensity: 0.78,
      rainIntensity: 0.0,
      weatherLabel: 'Nuit étoilée · Mer calme & Lune',
      skyTraffic: 'birds',
      windLevel: 0.22,
      waveLevel: 0.36,
    },
  },
];
