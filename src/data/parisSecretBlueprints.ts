export type BlueprintVesselId = 'enterprise' | 'death_star';

export interface BlueprintCallout {
  num: number;
  title: string;
  zone: string;
  summary: string;
  specs: string[];
  cx: number;
  cy: number;
}

export interface BlueprintSpecRow {
  label: string;
  value: string;
}

export interface SecretBlueprintDef {
  id: BlueprintVesselId;
  codeName: string;
  title: string;
  universe: string;
  classification: string;
  accentHex: string;
  bgHex: string;
  borderHex: string;
  overview: string;
  metrics: BlueprintSpecRow[];
  subsystems: { title: string; detail: string }[];
  tacticalNote: { heading: string; body: string };
  callouts: BlueprintCallout[];
}

export const PARIS_SECRET_BLUEPRINTS: Record<BlueprintVesselId, SecretBlueprintDef> = {
  enterprise: {
    id: 'enterprise',
    codeName: 'PLAN-ARCHIVE · NCC-1701',
    title: 'USS Enterprise (Classe Constitution)',
    universe: 'Starfleet · Fédération des Planètes Unies (Star Trek)',
    classification: 'Plan d’ingénierie confidentiel — Sauvegardé sous l’Arc de Triomphe',
    accentHex: '#38bdf8',
    bgHex: '#061526',
    borderHex: '#0284c7',
    overview:
      'Croiseur lourd d’exploration spatiale à long rayon d’action conçu aux chantiers orbitaux de San Francisco. Sa silhouette tri-modulaire sépare la coque primaire habitable (soucoupe) du réacteur matière/antimatière et des nacelles de distorsion afin d’isoler l’équipage des radiations subspatiales.',
    metrics: [
      { label: 'Longueur hors-tout', value: '288,6 m' },
      { label: 'Largeur (soucoupe)', value: '127,1 m' },
      { label: 'Hauteur totale', value: '72,6 m' },
      { label: 'Masse à vide', value: '190 000 tonnes' },
      { label: 'Ponts habitables', value: '23 ponts (11 en soucoupe)' },
      { label: 'Équipage nominal', value: '430 officiers & spécialistes' },
      { label: 'Vitesse de croisière', value: 'Warp 6 (~216 × c)' },
      { label: 'Vitesse critique max.', value: 'Warp 8 (pointes à Warp 9,2)' },
    ],
    subsystems: [
      {
        title: 'Propulsion Distorsion & Impulsion',
        detail:
          'Cœur M/AM (Deutérium + Antideutérium) régulé par matrice de cristaux de Dilithium dans la coque technique. Le plasma énergétique alimente les bobines de verteron des deux nacelles latérales pour courber l’espace-temps sans provoquer de dilatation temporelle.',
      },
      {
        title: 'Réseau Informatique Duotronique & LCARS',
        detail:
          'Trois cœurs duotroniques redondants reliés par bus optique isolinéaire, capables d’orchestrer simultanément la navigation stellaire, le confinement du réacteur, le traducteur universel et les téléporteurs quantiques.',
      },
      {
        title: 'Systèmes Défensifs & Armement',
        detail:
          'Six banques de phaseurs doubles orientables à fréquence modulable + deux tubes frontaux de torpilles à photons (ogives matière/antimatière). Enveloppe complète de boucliers déflecteurs gravitoniques.',
      },
    ],
    tacticalNote: {
      heading: 'Protocole d’urgence & point critique',
      body: 'En cas de surcharge critique du confinement magnétique d’antimatière, la soucoupe peut être découplée par boulons explosifs au niveau du col dorsal (Pont 12), ou le cœur Warp éjecté par la trappe ventrale de la coque secondaire.',
    },
    callouts: [
      {
        num: 1,
        title: 'Passerelle & Soucoupe (Ponts 1–11)',
        zone: 'Coque primaire · Ø 127,1 m',
        summary:
          'Poste de commandement principal au sommet (Pont 1), laboratoires scientifiques, infirmerie, quartiers de l’équipage et générateurs auxiliaires de réacteur à fusion.',
        specs: [
          'Dôme passerelle blindé avec capteurs longue portée',
          'Séparation d’urgence possible avec la coque technique',
          'Moteurs à impulsion subluminique intégrés à l’arrière',
        ],
        cx: 176,
        cy: 112,
      },
      {
        num: 2,
        title: 'Col Dorsal & Turbolifts',
        zone: 'Interconnexion primaire / secondaire',
        summary:
          'Structure renforcée abritant les gaines de turbolifts à grande vitesse, les conduits d’alimentation en plasma auxiliaire et le réseau principal des tubes à torpilles à photons.',
        specs: [
          '2 tubes de lancement à torpilles à photons (avant)',
          'Câblage blindé des cœurs duotroniques vers la passerelle',
          'Verrous pyrotechniques de séparation soucoupe',
        ],
        cx: 286,
        cy: 162,
      },
      {
        num: 3,
        title: 'Antenne Déflectrice Principale',
        zone: 'Proue de la coque technique',
        summary:
          'Parabole cuivrée émettant un cône de déflexion gravitonique vers l’avant afin de repousser micrométéoroïdes, poussières interstellaires et débris à vitesse supraluminique.',
        specs: [
          'Essentiel au vol au-dessus de 0,25 × c',
          'Reconfigurable en émetteur subspatial d’urgence',
          'Alimenté en dérivation directe depuis le cœur Warp',
        ],
        cx: 230,
        cy: 214,
      },
      {
        num: 4,
        title: 'Ingénierie & Cœur de Distorsion',
        zone: 'Coque secondaire (Ponts 15–21)',
        summary:
          'Salle des machines hébergeant la chambre de réaction Matière/Antimatière, la matrice de cristaux de Dilithium et les injecteurs magnétiques vers les pylônes.',
        specs: [
          'Stockage cryogénique de deutérium & capsules d’antimatière',
          'Confinement magnétique haute tension en continu',
          'Trappe d’éjection d’urgence sous la quille',
        ],
        cx: 332,
        cy: 216,
      },
      {
        num: 5,
        title: 'Nacelles de Distorsion (Warp)',
        zone: 'Paires bâbord / tribord · 154 m',
        summary:
          'Cylindres propulsifs contenant les collecteurs d’hydrogène Bussard à dôme orange à l’avant et des séries de bobines de distorsion en alliage de corténide créant la bulle subspatiale.',
        specs: [
          'Montées hors axe sur pylônes inclinés (sécurité radiative)',
          'Collecteurs Bussard de ravitaillement en hydrogène spatial',
          'Évents arrière d’évacuation du plasma résiduel',
        ],
        cx: 416,
        cy: 90,
      },
      {
        num: 6,
        title: 'Hangar à Navettes (Baie Principale)',
        zone: 'Poupe de la coque technique',
        summary:
          'Baie pressurisée équipée d’une porte coquille orientée vers l’arrière, abritant la flottille de navettes de classe F (dont la Galileo NCC-1701/7) et les générateurs de champ de force de pont.',
        specs: [
          'Pont d’envol avec grue tractrice et contrôleur atmosphérique',
          'Capacité : 4 navettes spatiales + 2 modules cargo',
          'Sas d’appontage rapide sans dépressurisation',
        ],
        cx: 438,
        cy: 218,
      },
    ],
  },
  death_star: {
    id: 'death_star',
    codeName: 'ARCHIVES IMPÉRIALES · DS-1',
    title: 'Étoile Noire (Station de Combat Orbitale DS-1)',
    universe: 'Empire Galactique · Projet Stardust (Star Wars)',
    classification: 'Dossier secret volé — Faille structurelle critique détectée',
    accentHex: '#f87171',
    bgHex: '#1b0b0e',
    borderHex: '#dc2626',
    overview:
      'Station de combat sphérique de taille planétaire conçue par le Grand Moff Tarkin et Galen Erso pour imposer la doctrine de la terreur impériale. Son dôme focalise un superlaser à cristaux Kyber capable de désintégrer une planète entière en un seul tir.',
    metrics: [
      { label: 'Diamètre sphérique', value: '160 km' },
      { label: 'Niveaux internes', value: '84 niveaux principaux' },
      { label: 'Arme primaire', value: 'Superlaser axial (8 faisceaux Kyber)' },
      { label: 'Défense de surface', value: '15 000 turbolasers & canons à ions' },
      { label: 'Garnison totale', value: '1 700 000 personnels & Stormtroopers' },
      { label: 'Flotte embarquée', value: '7 200 chasseurs TIE/ln + navettes' },
      { label: 'Hyperpropulsion', value: 'Classe 4 (123 générateurs couplés)' },
      { label: 'Faille détectée', value: 'Conduit thermique Ø 2 m (Secteur Nord)' },
    ],
    subsystems: [
      {
        title: 'Superlaser & Chambre à Cristaux Kyber',
        detail:
          'Huit lasers tributaires situés sur le pourtour de la parabole concave de 38 km convergent en un faisceau central amplifié par d’immenses cristaux Kyber. Temps de recharge à pleine puissance : 24 heures (mode tactique anti-croiseur en quelques minutes).',
      },
      {
        title: 'Réacteur d’Hypermatière Central',
        detail:
          'Sphère d’énergie de 22 km de diamètre au centre géométrique de la station. Alimente simultanément le superlaser, la gravité artificielle de 160 km d’infrastructure, les boucliers déflecteurs et les propulseurs subluminiques.',
      },
      {
        title: 'Tranchée Équatoriale & Baies d’Appontage',
        detail:
          'Ceinture équatoriale profonde abritant 123 hangars pressurisés (dont la Baie 327), des générateurs de rayons tracteurs et les ateliers de maintenance lourde pour croiseurs et escadrons TIE.',
      },
    ],
    tacticalNote: {
      heading: 'ANALYSE DE VULNÉRABILITÉ (CRITIQUE)',
      body: 'Le puits d’évacuation thermique principal situé dans la tranchée polaire nord ne mesure que 2 mètres de large, mais descend directement jusqu’au réacteur principal. Il est protégé par un écran anti-rayons : seules des torpilles à protons tirées à bout portant peuvent provoquer une réaction en chaîne fatale.',
    },
    callouts: [
      {
        num: 1,
        title: 'Parabole du Superlaser',
        zone: 'Hémisphère Nord · Ø 38 km',
        summary:
          'Cuvette concave renfermant 8 canons convergents et une lentille focale centrale à cristaux Kyber générant un tir destructeur de planète.',
        specs: [
          '8 émetteurs périphériques synchronisés à la microseconde',
          'Cycle d’amorçage à haute signature thermique',
          'Blindage de superstructure en quadrillacier renforcé',
        ],
        cx: 222,
        cy: 112,
      },
      {
        num: 2,
        title: 'Réacteur d’Hypermatière Central',
        zone: 'Noyau géométrique · Ø 22 km',
        summary:
          'Cœur énergétique colossal convertissant l’hypermatière en plasma haute densité. Toute brèche dans sa chambre de confinement entraîne la destruction totale de la station.',
        specs: [
          'Puissance nominale équivalente à plusieurs étoiles naines',
          'Refroidissement par boucles d’azote liquide et conduits radiaux',
          'Aucune cloison étanche dans l’axe du conduit nord',
        ],
        cx: 266,
        cy: 165,
      },
      {
        num: 3,
        title: 'Tranchée Équatoriale & Baie 327',
        zone: 'Ceinture équatoriale · Hauteur 1,8 km',
        summary:
          'Gorge périphérique regroupant les hangars principaux, les contrôles magnétiques d’appontage et les 7 tours de faisceaux tracteurs.',
        specs: [
          '123 hangars pressurisés avec champ atmosphérique',
          'Systèmes de verrouillage tracteur (désactivables par secteur)',
          'Accès direct vers les blocs de détention AA-23',
        ],
        cx: 150,
        cy: 165,
      },
      {
        num: 4,
        title: 'Surplomb de Commandement (Tarkin)',
        zone: 'Secteur supérieur · Pont de contrôle',
        summary:
          'Centre nerveux impérial hébergeant la salle tactique holographique, le contrôle de tir du superlaser et les relais de chiffrement HoloNet.',
        specs: [
          'Supervision directe de la flotte de Star Destroyers',
          'Console d’autorisation à double clé pour le superlaser',
          'Liaisons internes isolées par passerelles sécurisées',
        ],
        cx: 312,
        cy: 92,
      },
      {
        num: 5,
        title: 'Batteries Turbolasers & Tours TIE',
        zone: 'Coque externe (Quadrants I–IV)',
        summary:
          'Réseau dense de 15 000 tourelles turbolasers lourdes pensées pour anéantir une flotte de vaisseaux capitaux — trop lentes pour suivre de petits chasseurs agiles à basse altitude.',
        specs: [
          'Tourelles XX-9 optimisées contre croiseurs & frégates',
          'Angle mort tactique sous les 45 m d’altitude en tranchée',
          'Soutien aérien par chasseurs TIE/ln sans boucliers',
        ],
        cx: 365,
        cy: 208,
      },
      {
        num: 6,
        title: 'Conduit d’Évacuation Thermique (FAILLE)',
        zone: 'Tranchée méridienne Nord · Ø 2 m',
        summary:
          'Orifice de ventilation secondaire menant en ligne droite au réacteur central. Blindé contre les tirs laser, mais vulnérable aux torpilles à protons avec virage à 90° à l’entrée.',
        specs: [
          'Largeur de cible : 2 mètres (comparable à un Womp Rat)',
          'Ray-shielded (écran anti-rayons, laisse passer les masses)',
          'Cible unique de l’assaut Rebelle en tranchée polaire',
        ],
        cx: 266,
        cy: 52,
      },
    ],
  },
};
