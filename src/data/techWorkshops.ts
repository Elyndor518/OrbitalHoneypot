export interface WorkshopEra {
  id: string;
  period: string;
  eraLabel: string;
  title: string;
  subtitle: string;
  summary: string;
  takeaway: string;
}

export interface WorkshopSetupCard {
  id: string;
  icon: 'personal' | 'office' | 'enterprise';
  label: string;
  tagline: string;
  scope: string;
  elements: string[];
  infra: string;
  software: string;
}

export interface WorkshopUsageCard {
  id: string;
  icon: 'work' | 'edu' | 'infra' | 'daily';
  label: string;
  headline: string;
  examples: string[];
  extras: string;
}

export interface TechWorkshopDef {
  moduleId: string;
  title: string;
  intro: string;
  eras: WorkshopEra[];
  comparisonLabel: string;
  comparisons: [
    { id: string; label: string; boldLead: string; description: string },
    { id: string; label: string; boldLead: string; description: string },
  ];
  setups: WorkshopSetupCard[];
  setupLabels: {
    elements: string;
    infra: string;
    software: string;
  };
  usages: WorkshopUsageCard[];
  usagesExtraLabel: string;
  advantages: { lead: string; text: string }[];
  limits: { lead: string; text: string }[];
  goodPractices: { id: string; label: string }[];
}

export const TECH_WORKSHOPS: Record<string, TechWorkshopDef> = {
  tel: {
    moduleId: 'tel',
    title: 'La téléphonie IP (ToIP) dans ses grandes lignes',
    intro:
      'La téléphonie sur IP transforme la voix humaine en petits paquets numériques transportés sur le même réseau informatique que vos ordinateurs, remplaçant les anciennes lignes téléphoniques en cuivre.',
    eras: [
      {
        id: 'rtc',
        period: '1876 – 1980',
        eraLabel: 'Cuivre & RTC analogique',
        title: 'Du fil de cuivre dédié aux centraux manuels puis automatiques',
        subtitle: 'Une ligne physique réservée pour chaque appel vocal',
        summary:
          'Pendant un siècle, chaque bureau ou foyer disposait d’une paire de fils de cuivre reliée au central téléphonique (RTC). L’appel monopolisait un circuit électrique continu du début à la fin de la conversation.',
        takeaway: 'Fiable mais rigide : deux câblages séparés étaient nécessaires pour l’informatique et le téléphone.',
      },
      {
        id: 'pabx',
        period: '1980 – 1998',
        eraLabel: 'PABX & RNIS numérique',
        title: 'Les standards d’entreprise (PABX) et lignes numériques',
        subtitle: 'Numéros internes courts, transferts et messagerie vocale',
        summary:
          'Les entreprises installent un autocommutateur privé (PABX) pour partager quelques lignes opérateur entre des centaines de postes internes à 4 chiffres, mais la gestion reste cloisonnée au local technique.',
        takeaway: 'Déplacer un collaborateur de bureau obligeait souvent à recâbler sa prise dans la baie.',
      },
      {
        id: 'voip',
        period: '1999 – 2012',
        eraLabel: 'IPBX, SIP & VoIP',
        title: 'La convergence voix-données sur le réseau IP',
        subtitle: 'Un seul câble RJ45 pour le téléphone et le PC',
        summary:
          'Grâce aux protocoles SIP (pour appeler) et RTP (pour transporter la voix en temps réel), le téléphone se branche sur le switch Ethernet comme un ordinateur et conserve son numéro partout sur le réseau.',
        takeaway: 'Le standard devient un serveur logiciel (IPBX / CUCM) offrant annuaire, conférence et renvois.',
      },
      {
        id: 'ucaas',
        period: '2013 – Aujourd’hui',
        eraLabel: 'Softphones & Cloud UCaaS',
        title: 'Téléphonie unifiée sur PC, mobile et Cloud',
        subtitle: 'Votre numéro fixe vous suit en télétravail',
        summary:
          'Les appels professionnels passent aujourd’hui aussi bien par un combiné de bureau que par un logiciel (softphone, Teams, Webex) via Internet ou 4G/5G, reliés aux opérateurs par des liaisons SIP Trunk.',
        takeaway: 'Plus besoin de standard physique dans chaque agence : la téléphonie devient mobile et logicielle.',
      },
    ],
    comparisonLabel: 'Comparer deux modes d’appel :',
    comparisons: [
      {
        id: 'internal',
        label: 'Appel interne (Extension)',
        boldLead: 'Appel interne sur IP :',
        description:
          'deux collègues s’appellent par numéro court (ex. 1001 → 1002) ; la voix reste à l’intérieur du réseau de l’entreprise sans coûter de communication opérateur.',
      },
      {
        id: 'external',
        label: 'Appel externe (SIP Trunk)',
        boldLead: 'Appel vers l’extérieur :',
        description:
          'l’IPBX transmet l’appel à une passerelle SBC (Session Border Controller) qui le route vers l’opérateur télécom pour joindre un mobile ou un client.',
      },
    ],
    setups: [
      {
        id: 'softphone',
        icon: 'personal',
        label: 'Softphone (PC / Mobile)',
        tagline: 'Téléphone logiciel idéal pour le télétravail et la mobilité',
        scope: '1 utilisateur avec casque audio ou smartphone professionnel',
        elements: [
          'Application installée (Webex, Jabber, Teams, client SIP)',
          'Micro-casque antibruit USB ou Bluetooth pour une voix claire',
          'Connexion chiffrée vers l’entreprise ou le Cloud',
        ],
        infra: 'Wi-Fi d’entreprise, fibre à domicile ou réseau mobile 4G/5G',
        software: 'Authentification par compte utilisateur et profil de sonnerie unique',
      },
      {
        id: 'deskphone',
        icon: 'office',
        label: 'Poste IP de bureau',
        tagline: 'Combiné physique alimenté directement par le câble réseau',
        scope: 'Bureaux fixes, accueils, postes partagés et zones logistiques',
        elements: [
          'Téléphone IP avec écran, touches de ligne et haut-parleur mains libres',
          'Câble Ethernet RJ45 transportant à la fois les données et l’électricité (PoE)',
          'Port PC intégré permettant de chaîner l’ordinateur sur une seule prise murale',
        ],
        infra: 'Switch PoE avec VLAN Voix dédié et option DHCP 150 / LLDP-MED',
        software: 'Enregistrement automatique (SIP/TFTP) sur le serveur IPBX / CUCM',
      },
      {
        id: 'cluster',
        icon: 'enterprise',
        label: 'Infrastructure centrale & SBC',
        tagline: 'Cœur de téléphonie haute disponibilité pour plusieurs centaines de lignes',
        scope: 'Siège social et agences interconnectées',
        elements: [
          'Serveurs d’appels redondés (Publisher + Subscriber)',
          'Passerelle SBC (ex. Cisco CUBE) protégeant l’accès vers les opérateurs',
          'Boîtier de survie locale (SRST) en cas de coupure de la liaison WAN',
        ],
        infra: 'QoS priorisant les paquets voix (DSCP EF) pour éviter les coupures',
        software: 'Plan de numérotation centralisé, annuaire LDAP et chiffrement TLS/SRTP',
      },
    ],
    setupLabels: {
      elements: 'Équipements et composants',
      infra: 'Réseau et alimentation',
      software: 'Fonctionnement logiciel',
    },
    usages: [
      {
        id: 'accueil',
        icon: 'work',
        label: 'Accueil & standard',
        headline: 'Orienter immédiatement chaque appelant vers le bon service',
        examples: [
          'Serveur vocal interactif (« Tapez 1 pour le support, 2 pour la facturation »)',
          'Groupes de sonnerie en cascade ou simultanée pour ne rater aucun appel',
          'Transfert accompagné et mise en attente musicale personnalisée',
        ],
        extras: 'Supervision des lignes occupées (BLF), journal des appels manqués et horaires d’ouverture.',
      },
      {
        id: 'remote',
        icon: 'daily',
        label: 'Travail hybride',
        headline: 'Conserver son numéro professionnel de bureau partout',
        examples: [
          'Recevoir les appels de sa ligne fixe directement sur son PC ou smartphone',
          'Appeler un client en affichant le numéro officiel de l’entreprise (et non son mobile perso)',
          'Basculer un appel en cours du poste fixe vers le téléphone portable sans raccrocher',
        ],
        extras: 'Synchronisation avec l’agenda et statut « Ne pas déranger » automatique en réunion.',
      },
      {
        id: 'support',
        icon: 'infra',
        label: 'Support & astreinte',
        headline: 'Gérer les pics d’appels et les urgences critiques 24 h/24',
        examples: [
          'Files d’attente avec annonce du temps estimé et rappel automatique',
          'Numéros d’urgence et d’astreinte redirigés selon le planning de garde',
          'Enregistrement légal des conversations pour la qualité ou la traçabilité',
        ],
        extras: 'Tableaux de bord temps réel sur le taux de réponse et la durée moyenne d’appel.',
      },
      {
        id: 'multi',
        icon: 'edu',
        label: 'Campus & multi-sites',
        headline: 'Relier entrepôts, boutiques, écoles ou hôpitaux sans surcoût',
        examples: [
          'Appels internes gratuits entre Paris, Lyon et les entrepôts via le réseau WAN',
          'Bornes sans fil DECT pour les techniciens, soignants ou préparateurs de commandes',
          'Interphonie de portail et sonorisation d’annonces intégrées au réseau IP',
        ],
        extras: 'Appels d’urgence géolocalisés par bâtiment pour guider les secours au bon étage.',
      },
    ],
    usagesExtraLabel: 'Fonctions associées au quotidien',
    advantages: [
      { lead: 'Un câblage unique :', text: 'plus besoin de double réseau cuivre + Ethernet dans les bureaux.' },
      { lead: 'Mobilité totale :', text: 'un poste déplacé d’un bureau ou d’un site garde automatiquement son numéro.' },
      { lead: 'Économies importantes :', text: 'appels internes gratuits et réduction des abonnements RTC opérateur.' },
      { lead: 'Fonctions avancées :', text: 'boîte vocale par e-mail, renvois intelligents, conférences et annuaire intégré.' },
    ],
    limits: [
      { lead: 'Dépendance électrique :', text: 'sans électricité ni switch PoE secouru (onduleur), le poste IP s’éteint.' },
      { lead: 'Sensibilité réseau :', text: 'un réseau saturé sans QoS provoque des voix robotiques ou hachées (gigue).' },
      { lead: 'Sécurité SIP :', text: 'un IPBX mal protégé exposé sur Internet attire les fraudes aux numéros surtaxés.' },
      { lead: 'Appels d’urgence :', text: 'il faut déclarer précisément l’adresse physique de chaque site pour les secours.' },
    ],
    goodPractices: [
      { id: 'vlan', label: 'Isoler les téléphones dans un VLAN Voix séparé des postes PC' },
      { id: 'qos', label: 'Activer la priorité QoS pour protéger la voix lors de gros téléchargements' },
      { id: 'ups', label: 'Raccorder les switchs PoE et le cœur ToIP à un onduleur de secours' },
      { id: 'tls', label: 'Chiffrer la signalisation (TLS) et l’audio (SRTP) hors du réseau local' },
    ],
  },

  net: {
    moduleId: 'net',
    title: 'Les réseaux informatiques dans leurs grandes lignes',
    intro:
      'Un réseau informatique relie des machines (ordinateurs, téléphones, serveurs, objets) pour qu’elles puissent échanger des messages, partager des fichiers et accéder à des services locaux ou à Internet.',
    eras: [
      {
        id: 'arpanet',
        period: '1969 – 1982',
        eraLabel: 'ARPANET & paquets',
        title: 'L’invention du découpage en paquets et de TCP/IP',
        subtitle: 'Faire communiquer des universités malgré les pannes de lignes',
        summary:
          'Au lieu d’établir une ligne unique fragile, les chercheurs découpent chaque message en petits paquets numérotés capables de contourner une coupure, puis créent la langue commune universelle TCP/IP.',
        takeaway: 'C’est la naissance du fonctionnement de base d’Internet et de tous nos réseaux modernes.',
      },
      {
        id: 'ethernet',
        period: '1983 – 1995',
        eraLabel: 'LAN Ethernet & Web',
        title: 'Les réseaux locaux d’entreprise et l’arrivée du Web',
        subtitle: 'Partager imprimantes, fichiers et premières pages HTML',
        summary:
          'Les câbles Ethernet se généralisent dans les bureaux pour relier les PC à des serveurs locaux, puis le World Wide Web (HTTP) démocratise la connexion à Internet via modems.',
        takeaway: 'Chaque ordinateur reçoit une adresse IP pour être identifié et joignable.',
      },
      {
        id: 'broadband',
        period: '1996 – 2012',
        eraLabel: 'ADSL, Wi-Fi & Fibre',
        title: 'Le haut débit permanent et l’explosion du sans-fil',
        subtitle: 'Fini le bruit du modem : connexion continue partout',
        summary:
          'L’ADSL, la fibre optique et le Wi-Fi multiplient les débits par mille. La voix, la vidéo et la sauvegarde migrent sur les mêmes réseaux IP unifiés.',
        takeaway: 'La vitesse et la stabilité deviennent suffisantes pour travailler en temps réel à distance.',
      },
      {
        id: 'modern',
        period: '2013 – Aujourd’hui',
        eraLabel: 'Fibre, 5G & Cloud',
        title: 'Des réseaux omniprésents, chiffrés et automatisés',
        subtitle: 'Des milliards d’objets, de smartphones et de services Cloud interconnectés',
        summary:
          'Aujourd’hui, le trafic passe majoritairement chiffré (HTTPS/TLS), IPv6 prend le relais d’IPv4 face à la pénurie d’adresses, et les réseaux s’adaptent dynamiquement par logiciel (SD-WAN).',
        takeaway: 'Sans réseau fiable et sécurisé, aucune application moderne d’entreprise ne fonctionne.',
      },
    ],
    comparisonLabel: 'Comparer les deux grandes échelles :',
    comparisons: [
      {
        id: 'lan',
        label: 'Réseau local (LAN)',
        boldLead: 'LAN (Local Area Network) :',
        description:
          'réseau privé à l’intérieur d’une maison, d’un bureau ou d’un campus. Débits très rapides (1 à 10 Gbps) gérés directement par l’entreprise.',
      },
      {
        id: 'wan',
        label: 'Réseau étendu (WAN)',
        boldLead: 'WAN (Wide Area Network) :',
        description:
          'réseau longue distance reliant plusieurs villes ou pays via un opérateur télécom (fibre, MPLS, 4G/5G, Internet).',
      },
    ],
    setups: [
      {
        id: 'home',
        icon: 'personal',
        label: 'Réseau domestique / TPE',
        tagline: 'Une box tout-en-un pour relier quelques appareils',
        scope: '1 logement ou petit bureau de 1 à 10 personnes',
        elements: [
          'Box opérateur combinant modem, routeur, switch 4 ports et borne Wi-Fi',
          'Câbles Ethernet Cat 6 pour les postes fixes ou consoles',
          'Smartphones, tablettes et ordinateurs portables en Wi-Fi',
        ],
        infra: 'Une connexion fibre ou 4G/5G avec une adresse IP publique unique partagée (NAT)',
        software: 'Attribution automatique des adresses IP par DHCP et résolution DNS de la box',
      },
      {
        id: 'office',
        icon: 'office',
        label: 'Réseau d’entreprise (LAN)',
        tagline: 'Architecture structurée, rapide et cloisonnée par usages',
        scope: 'Immeuble de bureaux ou campus de 20 à 1 000 personnes',
        elements: [
          'Baie de brassage avec switchs Ethernet PoE distribuant chaque prise murale',
          'Bornes Wi-Fi professionnelles couvrant tous les espaces',
          'Serveurs internes (fichiers, annuaire, impression) et pare-feu de sortie',
        ],
        infra: 'Segmentation en VLAN (Bureaux, Voix, Invités, Caméras) et fibre entre étages',
        software: 'Services centraux DHCP, DNS interne et contrôle d’accès réseau',
      },
      {
        id: 'multisite',
        icon: 'enterprise',
        label: 'Réseau multi-sites & Cloud',
        tagline: 'Interconnexion sécurisée entre siège, agences et datacenters',
        scope: 'Organisation nationale ou internationale',
        elements: [
          'Routeurs de bordure redondés sur deux opérateurs différents',
          'Tunnels chiffrés VPN IPsec ou architecture SD-WAN vers les agences',
          'Liaisons privées et sécurisées vers AWS, Azure ou Google Cloud',
        ],
        infra: 'Routage dynamique (OSPF/BGP) contournant automatiquement une panne de fibre',
        software: 'Supervision continue (SNMP/télémétrie) et détection d’intrusions',
      },
    ],
    setupLabels: {
      elements: 'Composants typiques',
      infra: 'Liens et organisation',
      software: 'Services indispensables',
    },
    usages: [
      {
        id: 'share',
        icon: 'work',
        label: 'Travail collaboratif',
        headline: 'Partager instantanément fichiers, imprimantes et outils métiers',
        examples: [
          'Accéder à un dossier comptable commun sans transporter de clé USB',
          'Lancer une impression depuis n’importe quel poste du bâtiment',
          'Synchroniser ses e-mails et agendas entre PC et téléphone',
        ],
        extras: 'Sauvegardes nocturnes automatiques vers un serveur de stockage sécurisé.',
      },
      {
        id: 'realtime',
        icon: 'daily',
        label: 'Audio & Vidéo en direct',
        headline: 'Transmettre la voix et l’image sans délai perceptible',
        examples: [
          'Téléphonie IP d’entreprise et visioconférences haute définition',
          'Diffusion d’événements internes en direct sur plusieurs sites',
          'Prise en main à distance par le support informatique pour dépanner un utilisateur',
        ],
        extras: 'Gestion de la latence (< 150 ms) et priorité QoS sur le trafic temps réel.',
      },
      {
        id: 'cloud',
        icon: 'edu',
        label: 'Web, Cloud & Formation',
        headline: 'Ouvrir l’accès aux applications hébergées et plateformes en ligne',
        examples: [
          'Navigation sécurisée sur le Web et accès aux suites SaaS (M365, Google Workspace)',
          'Classes virtuelles, examens en ligne et ressources pédagogiques partagées',
          'Téléchargement de mises à jour système et correctifs de sécurité',
        ],
        extras: 'Filtrage DNS et pare-feu protégeant les utilisateurs des sites malveillants.',
      },
      {
        id: 'iot',
        icon: 'infra',
        label: 'Bâtiment & Industrie',
        headline: 'Connecter capteurs, badges d’accès et automates',
        examples: [
          'Contrôle d’accès par badge, caméras de surveillance et alarmes IP',
          'Sondes de température des salles serveurs alertant en cas de surchauffe',
          'Terminaux code-barres Wi-Fi dans les entrepôts logistiques',
        ],
        extras: 'Isolement strict de ces équipements dans un réseau séparé par sécurité.',
      },
    ],
    usagesExtraLabel: 'Apports techniques complémentaires',
    advantages: [
      { lead: 'Partage immédiat :', text: 'une seule imprimante, connexion Internet ou base de données sert à tous.' },
      { lead: 'Communication rapide :', text: 'échanges instantanés à l’échelle d’un bureau comme de la planète.' },
      { lead: 'Gestion centralisée :', text: 'sauvegardes, sécurité et mises à jour pilotées depuis un point unique.' },
      { lead: 'Évolutivité :', text: 'ajouter un nouvel utilisateur ou un appareil prend quelques secondes.' },
    ],
    limits: [
      { lead: 'Point de panne critique :', text: 'si le réseau ou le DNS tombe, presque toute l’activité de l’entreprise s’arrête.' },
      { lead: 'Surface d’attaque :', text: 'tout appareil connecté doit être protégé contre les intrusions et virus.' },
      { lead: 'Congestion possible :', text: 'un téléchargement massif peut ralentir les appels et applis s’il n’est pas régulé.' },
      { lead: 'Complexité croissante :', text: 'plus il y a de sites et de VLAN, plus la documentation et la supervision sont vitales.' },
    ],
    goodPractices: [
      { id: 'doc', label: 'Tenir à jour un plan d’adressage IP et une cartographie des prises' },
      { id: 'seg', label: 'Séparer le réseau invités/IoT du réseau interne de l’entreprise' },
      { id: 'dns', label: 'Prévoir au moins deux serveurs DNS et une sauvegarde des configurations' },
      { id: 'mon', label: 'Superviser le trafic et les alertes matérielles avant que les utilisateurs appellent' },
    ],
  },

  eq: {
    moduleId: 'eq',
    title: 'Les équipements réseau dans leurs grandes lignes',
    intro:
      'Pour que les paquets circulent vite et en sécurité, chaque boîtier de la baie informatique joue un rôle très précis : relier les câbles, choisir les routes, diffuser le sans-fil ou bloquer les intrus.',
    eras: [
      {
        id: 'hub',
        period: '1985 – 1995',
        eraLabel: 'Répéteurs & Hubs',
        title: 'L’époque des concentrateurs (Hubs) qui répétaient tout à tous',
        subtitle: 'Un seul couloir partagé où tout le monde s’entendait parler',
        summary:
          'Les premiers hubs renvoyaient chaque message reçu vers absolument tous les ports branchés. Dès que plusieurs PC parlaient en même temps, des collisions ralentissaient tout le réseau.',
        takeaway: 'Aujourd’hui totalement obsolète, remplacé par le switch intelligent.',
      },
      {
        id: 'switch-router',
        period: '1996 – 2005',
        eraLabel: 'Switchs & Routeurs IP',
        title: 'Le tri ciblé par Switch et l’orientation entre réseaux par Routeur',
        subtitle: 'Chaque appareil reçoit uniquement les paquets qui lui sont destinés',
        summary:
          'Le switch apprend l’adresse physique (MAC) sur chaque prise pour envoyer le message au bon destinataire, tandis que le routeur relie des réseaux différents entre eux grâce aux adresses IP.',
        takeaway: 'C’est le duo fondamental de toute architecture réseau moderne.',
      },
      {
        id: 'security-poe',
        period: '2006 – 2016',
        eraLabel: 'Pare-feux NGFW & PoE',
        title: 'L’alimentation électrique par câble réseau et le filtrage avancé',
        subtitle: 'Les équipements deviennent autonomes et inspectent les menaces',
        summary:
          'Les switchs PoE alimentent directement bornes Wi-Fi, caméras et téléphones sans prise secteur. Les pare-feux nouvelle génération (NGFW) identifient applications, virus et intrusions.',
        takeaway: 'On réduit le câblage électrique tout en renforçant fortement la défense.',
      },
      {
        id: 'sdn',
        period: '2017 – Aujourd’hui',
        eraLabel: 'Pilotage Cloud & SD-WAN',
        title: 'Des équipements pilotés centralement depuis le Cloud',
        subtitle: 'Déployer une agence entière en quelques clics à distance',
        summary:
          'Switchs, bornes Wi-Fi et routeurs SD-WAN téléchargent leur configuration depuis un tableau de bord centralisé, optimisent automatiquement les flux Teams/Webex et détectent les pannes par télémétrie.',
        takeaway: 'Moins d’interventions manuelles boîtier par boîtier, plus de fiabilité globale.',
      },
    ],
    comparisonLabel: 'Ne plus jamais confondre les deux piliers :',
    comparisons: [
      {
        id: 'switch',
        label: 'Le Switch (Commutateur)',
        boldLead: 'Rôle du Switch (Niveau 2) :',
        description:
          'agit à l’intérieur d’un même réseau local (LAN). Il lit l’adresse matérielle MAC et relie PC, imprimantes, bornes Wi-Fi et serveurs du même site.',
      },
      {
        id: 'router',
        label: 'Le Routeur',
        boldLead: 'Rôle du Routeur (Niveau 3) :',
        description:
          'relie plusieurs réseaux distincts entre eux (ex. votre LAN et Internet). Il lit l’adresse IP de destination et choisit le meilleur chemin.',
      },
    ],
    setups: [
      {
        id: 'switch',
        icon: 'personal',
        label: 'Switch (Commutateur Ethernet)',
        tagline: 'La multiprise intelligente qui distribue le réseau dans les bureaux',
        scope: 'De 8 à 48 ports RJ45 + liaisons fibre montantes (SFP+)',
        elements: [
          'Table d’adresses MAC mémorisant qui est branché sur quel port',
          'Ports PoE/PoE+ fournissant jusqu’à 30 W ou 60 W par câble Ethernet',
          'Support des VLAN pour isoler plusieurs réseaux sur le même boîtier',
        ],
        infra: 'Installé dans les baies de brassage de chaque étage ou bâtiment',
        software: 'Configuration des ports (access/trunk) et protection anti-boucle STP',
      },
      {
        id: 'router-fw',
        icon: 'office',
        label: 'Routeur & Pare-feu (Firewall)',
        tagline: 'La porte d’entrée et le vigile entre le réseau interne et l’extérieur',
        scope: 'Bordure Internet, interconnexion WAN et zones DMZ',
        elements: [
          'Tables de routage dirigeant les paquets IP vers la bonne passerelle',
          'Traduction d’adresses (NAT) pour partager l’IP publique vers Internet',
          'Règles de filtrage autorisant uniquement les ports et flux légitimes',
        ],
        infra: 'Placé en coupure entre le cœur de réseau interne et les box/fibres opérateurs',
        software: 'Pare-feu avec état (stateful), VPN IPsec/SSL et prévention d’intrusion (IPS)',
      },
      {
        id: 'ap-core',
        icon: 'enterprise',
        label: 'Bornes Wi-Fi & Cœur de réseau',
        tagline: 'Distribution sans fil et haute capacité entre serveurs et étages',
        scope: 'Campus complets, entrepôts et datacenters',
        elements: [
          'Points d’accès Wi-Fi (AP) fixés au plafond et alimentés en PoE',
          'Contrôleur Wi-Fi (WLC) gérant canaux radio et passage fluide (roaming)',
          'Switchs cœur de réseau (L3) redondés à 10/40/100 Gbps en fibre optique',
        ],
        infra: 'Double alimentation électrique et liens agrégés (LACP) sans point unique de panne',
        software: 'Pilotage centralisé, journaux Syslog et alertes de charge en direct',
      },
    ],
    setupLabels: {
      elements: 'Fonctions matérielles clés',
      infra: 'Emplacement et redondance',
      software: 'Intelligence embarquée',
    },
    usages: [
      {
        id: 'bureau',
        icon: 'work',
        label: 'Connecter un open-space',
        headline: 'Relier des dizaines de postes, téléphones et imprimantes',
        examples: [
          'Chaque prise murale RJ45 du bureau arrive sur un switch d’étage dans la baie',
          'Un téléphone IP et un PC peuvent partager le même port grâce aux VLAN',
          'Les bornes Wi-Fi du plafond offrent une couverture homogène aux portables',
        ],
        extras: 'Brassage propre avec jarretières étiquetées et brassage couleur par usage.',
      },
      {
        id: 'protect',
        icon: 'infra',
        label: 'Protéger l’entreprise',
        headline: 'Bloquer attaques externes et isoler les serveurs exposés',
        examples: [
          'Le pare-feu bloque tout trafic entrant non sollicité depuis Internet',
          'Une zone tampon (DMZ) isole les serveurs web publics du reste du réseau interne',
          'Les télétravailleurs se connectent via un tunnel VPN chiffré validé par MFA',
        ],
        extras: 'Journaux de connexions conservés pour enquêter en cas d’incident.',
      },
      {
        id: 'wan',
        icon: 'daily',
        label: 'Relier plusieurs sites',
        headline: 'Assurer la continuité même si une fibre est coupée dans la rue',
        examples: [
          'Le routeur bascule automatiquement sur la seconde fibre ou la 5G de secours',
          'Les appels VoIP restent prioritaires sur les transferts de gros fichiers',
          'Les sites distants accèdent aux applications centrales comme s’ils étaient sur place',
        ],
        extras: 'Routage dynamique adaptant les chemins selon la latence mesurée.',
      },
      {
        id: 'campus',
        icon: 'edu',
        label: 'Campus & Salles de cours',
        headline: 'Encaisser des centaines de connexions simultanées sans ralentir',
        examples: [
          'Agrégation de plusieurs câbles fibre entre bâtiments pour multiplier le débit',
          'Bornes Wi-Fi haute densité dans les amphithéâtres et salles de réunion',
          'Authentification individuelle 802.1X attribuant automatiquement le bon VLAN',
        ],
        extras: 'Mise à jour planifiée des firmwares la nuit pour zéro coupure en journée.',
      },
    ],
    usagesExtraLabel: 'Bonnes pratiques d’exploitation',
    advantages: [
      { lead: 'Performance dédiée :', text: 'les switchs modernes offrent plein débit simultané sur chaque port.' },
      { lead: 'Sécurité intégrée :', text: 'pare-feux, VLAN et contrôle d’accès filtrent dès le premier branchement.' },
      { lead: 'Alimentation simplifiée :', text: 'le PoE supprime le besoin de prises électriques au plafond pour Wi-Fi/caméras.' },
      { lead: 'Tolérance aux pannes :', text: 'les liens redondants et doubles alimentations évitent les coupures.' },
    ],
    limits: [
      { lead: 'Coût et budget PoE :', text: 'un switch PoE puissant coûte plus cher et consomme davantage d’énergie.' },
      { lead: 'Boucles réseau :', text: 'brancher un câble entre deux ports sans protection STP peut paralyser le LAN.' },
      { lead: 'Obsolescence & failles :', text: 'un équipement non mis à jour reste exposé aux vulnérabilités connues.' },
      { lead: 'Chaleur & ventilation :', text: 'les baies mal ventilées réduisent la durée de vie des cartes électroniques.' },
    ],
    goodPractices: [
      { id: 'stp', label: 'Laisser Spanning Tree (RSTP) actif pour éviter les tempêtes de diffusion' },
      { id: 'upd', label: 'Appliquer régulièrement les correctifs de firmware et changer les mots de passe par défaut' },
      { id: 'cfg', label: 'Sauvegarder automatiquement la configuration de chaque switch, routeur et pare-feu' },
      { id: 'ups', label: 'Protéger la baie informatique par un onduleur et surveiller la température' },
    ],
  },

  lanb: {
    moduleId: 'lanb',
    title: 'Le réseau local (LAN) dans ses grandes lignes',
    intro:
      'Le LAN (Local Area Network) est le réseau privé de proximité qui relie tous les appareils d’un même bâtiment ou campus : c’est la fondation rapide et câblée sur laquelle s’appuient téléphonie, serveurs et Wi-Fi.',
    eras: [
      {
        id: 'coax',
        period: '1980 – 1992',
        eraLabel: 'Coaxial & Bus partagé',
        title: 'Un seul câble coaxial traversant tout le bureau en série',
        subtitle: 'Si un connecteur en T lâchait, tout le service perdait le réseau',
        summary:
          'Les premiers réseaux locaux utilisaient un câble coaxial épais ou fin en guirlande. Une seule coupure ou fiche mal vissée suffisait à paralyser tous les PC du couloir.',
        takeaway: 'Cette fragilité a poussé vers le câblage en étoile avec prises individuelles.',
      },
      {
        id: 'rj45',
        period: '1993 – 2003',
        eraLabel: 'Paire torsadée RJ45 & 100M',
        title: 'L’arrivée du câble RJ45 en étoile et des switchs Fast Ethernet',
        subtitle: 'Chaque prise murale rejoint directement la baie de brassage',
        summary:
          'Le câblage structuré en paires torsadées (Cat 5/5e) permet à chaque PC d’avoir sa ligne dédiée vers le switch. Si un câble casse, un seul poste est touché.',
        takeaway: 'C’est encore l’architecture physique universelle de nos bâtiments.',
      },
      {
        id: 'giga-vlan',
        period: '2004 – 2015',
        eraLabel: 'Gigabit, PoE & VLAN',
        title: 'Le Gigabit généralisé et le découpage virtuel en VLAN',
        subtitle: 'Plusieurs réseaux logiques sécurisés sur les mêmes switchs',
        summary:
          'Avec les VLAN (IEEE 802.1Q), on sépare logiquement les PC, les téléphones IP, les imprimantes et les visiteurs sans acheter un switch différent pour chaque usage.',
        takeaway: 'Le LAN devient 10 fois plus rapide tout en cloisonnant la sécurité.',
      },
      {
        id: 'multigig',
        period: '2016 – Aujourd’hui',
        eraLabel: 'Multi-Gig, PoE++ & NAC',
        title: 'Haut débit 2,5G/10G, alimentation forte puissance et contrôle d’accès',
        subtitle: 'Des prises qui identifient chaque appareil avant d’ouvrir le réseau',
        summary:
          'Les switchs modernes délivrent jusqu’à 90 W en PoE++ (écrans, bornes Wi-Fi 6E/7) à 2,5 ou 10 Gbps et vérifient l’identité (802.1X) de tout équipement branché sur une prise murale.',
        takeaway: 'Une prise murale libre dans un hall d’accueil ne donne plus accès au réseau interne.',
      },
    ],
    comparisonLabel: 'Comprendre la structure physique vs logique :',
    comparisons: [
      {
        id: 'phys',
        label: 'Topologie physique (Câbles)',
        boldLead: 'Câblage en étoile :',
        description:
          'chaque prise murale RJ45 part vers un panneau de brassage dans la baie d’étage (max 90–100 m en cuivre), reliée au switch central par fibre optique.',
      },
      {
        id: 'logic',
        label: 'Topologie logique (VLAN / IP)',
        boldLead: 'Découpage en VLAN :',
        description:
          'sur les mêmes switchs, on crée des groupes étanches (VLAN 10 Données, VLAN 20 Voix, VLAN 99 Invités) avec chacun son propre sous-réseau IP.',
      },
    ],
    setups: [
      {
        id: 'desk',
        icon: 'personal',
        label: 'Poste câblé RJ45',
        tagline: 'La connexion la plus stable, rapide et sécurisée du bureau',
        scope: 'PC fixes, stations CAO, postes d’accueil et salles de visioconférence',
        elements: [
          'Cordon de brassage Cat 6/6A entre prise murale et ordinateur',
          'Carte réseau Gigabit (1 000 Mbps) identifiée par une adresse MAC unique',
          'Latence quasi nulle (< 1 ms) et insensibilité aux interférences radio',
        ],
        infra: 'Câble cuivre limité à 100 mètres maximum entre le poste et le switch',
        software: 'Configuration automatique d’adresse IP via serveur DHCP et ARP sur le LAN',
      },
      {
        id: 'access',
        icon: 'office',
        label: 'Baie d’étage & Switch d’accès',
        tagline: 'Le point de concentration des prises d’un plateau de bureaux',
        scope: '24 à 200 prises réseau par armoire informatique',
        elements: [
          'Panneau de brassage numéroté relié aux switchs par cordons courts',
          'Ports Access (un seul VLAN pour un PC) et ports Trunk (plusieurs VLAN vers un autre switch)',
          'Liens montants en fibre optique vers le cœur de réseau',
        ],
        infra: 'Alimentation PoE pour bornes Wi-Fi, caméras et téléphones sans bloc secteur',
        software: 'Protection anti-boucle (STP), DHCP Snooping et limitation de tempête de broadcast',
      },
      {
        id: 'campus',
        icon: 'enterprise',
        label: 'Cœur de LAN redondé (L2/L3)',
        tagline: 'Colonne vertébrale haute disponibilité entre bâtiments et serveurs',
        scope: 'Entreprises multi-bâtiments, hôpitaux, usines et universités',
        elements: [
          'Double cœur de switchs en pile (Stack/VSS) ou châssis redondés',
          'Agrégation de liens (EtherChannel / LACP) doublant débit et tolérance de panne',
          'Routage inter-VLAN rapide avec listes de contrôle (ACL) entre services',
        ],
        infra: 'Fibre optique multimode ou monomode parcourant plusieurs centaines de mètres',
        software: 'Contrôle d’accès 802.1X authentifiant postes et certificats avant ouverture du port',
      },
    ],
    setupLabels: {
      elements: 'Éléments du LAN',
      infra: 'Support physique & portée',
      software: 'Règles & protocoles',
    },
    usages: [
      {
        id: 'voip',
        icon: 'work',
        label: 'Bureautique & VoIP',
        headline: 'Faire cohabiter postes de travail et téléphones sur une même prise',
        examples: [
          'Le PC travaille sur le VLAN Données tandis que le téléphone reste isolé sur le VLAN Voix',
          'Accès quasi instantané aux gros fichiers sur le serveur local ou NAS',
          'Démarrage réseau et télédéploiement de logiciels la nuit (PXE / Wake-on-LAN)',
        ],
        extras: 'Découverte automatique du VLAN Voix par LLDP-MED dès le branchement du téléphone.',
      },
      {
        id: 'sec',
        icon: 'infra',
        label: 'Cloisonnement & Sécurité',
        headline: 'Empêcher qu’un problème ou un invité ne se propage partout',
        examples: [
          'Isoler les caméras IP et badgeuses dans un VLAN technique dédié',
          'Limiter la portée des diffusions (broadcast) pour garder un réseau réactif',
          'Bloquer les faux serveurs DHCP branchés par erreur (DHCP Snooping)',
        ],
        extras: 'Port Security limitant le nombre d’appareils autorisés par prise murale.',
      },
      {
        id: 'media',
        icon: 'daily',
        label: 'Salles Visio & Création',
        headline: 'Garantir un débit constant sans aucune micro-coupure',
        examples: [
          'Salles de visioconférence câblées pour éviter les aléas du Wi-Fi en réunion critique',
          'Transferts de montages vidéo, plans 3D ou sauvegardes volumineuses à 1–10 Gbps',
          'Écrans d’affichage dynamique et tableaux interactifs pilotés sur le LAN',
        ],
        extras: 'Priorité de trafic (QoS) accordée aux flux audio/vidéo dès le port du switch.',
      },
      {
        id: 'edu',
        icon: 'edu',
        label: 'Salles informatiques & Labos',
        headline: 'Déployer et réinitialiser des dizaines de postes en quelques minutes',
        examples: [
          'Clonage de 30 PC de salle de formation simultanément par le réseau local',
          'Séparation stricte entre le réseau des étudiants/stagiaires et l’administration',
          'Bornes Wi-Fi de classe alimentées directement par le switch du couloir',
        ],
        extras: 'Journalisation claire permettant d’identifier rapidement quel port est en défaut.',
      },
    ],
    usagesExtraLabel: 'Atouts opérationnels',
    advantages: [
      { lead: 'Vitesse et stabilité :', text: 'débits de 1 à 10 Gbps garantis, bien plus réguliers que la radio.' },
      { lead: 'Confidentialité :', text: 'le trafic câblé ne rayonne pas dans la rue comme les ondes Wi-Fi.' },
      { lead: 'Souplesse des VLAN :', text: 'on réorganise les groupes logiques sans déplacer un seul câble.' },
      { lead: 'Alimentation PoE :', text: 'un seul câble apporte données et courant aux appareils muraux/plafond.' },
    ],
    limits: [
      { lead: 'Distance maximale :', text: 'le câble cuivre Ethernet plafonne à 100 m (au-delà, il faut de la fibre).' },
      { lead: 'Travaux de câblage :', text: 'tirer de nouvelles prises murales demande du temps et du perçage.' },
      { lead: 'Erreur de boucle :', text: 'relier deux prises murales entre elles peut bloquer un switch mal configuré.' },
      { lead: 'Prises exposées :', text: 'une prise RJ45 active dans un couloir public reste un risque sans contrôle d’accès.' },
    ],
    goodPractices: [
      { id: 'cat', label: 'Utiliser au minimum du câblage Cat 6 et respecter les 100 m max' },
      { id: 'vlan', label: 'Séparer Voix, Utilisateurs, Serveurs et Objets connectés en VLAN distincts' },
      { id: 'label', label: 'Étiqueter chaque prise murale et chaque port du panneau de brassage' },
      { id: 'dhcpsnoop', label: 'Activer DHCP Snooping et Spanning Tree (PortFast / BPDU Guard) sur les ports d’accès' },
    ],
  },

  wfb: {
    moduleId: 'wfb',
    title: 'Le Wi-Fi (WLAN) dans ses grandes lignes',
    intro:
      'Le Wi-Fi (norme IEEE 802.11) permet de connecter ordinateurs, smartphones et tablettes au réseau local sans aucun câble, en transportant les données par ondes radio entre l’appareil et une borne d’accès (AP).',
    eras: [
      {
        id: 'wifi1',
        period: '1997 – 2008',
        eraLabel: '802.11b/g (2,4 GHz)',
        title: 'Les débuts du sans-fil grand public à 11 puis 54 Mbps',
        subtitle: 'Liberté de mouvement, mais débits limités et sécurité WEP fragile',
        summary:
          'Le Wi-Fi libère enfin les portables des câbles dans les bureaux, cafés et hôtels. Le chiffrement initial WEP se révèle vite cassable, remplacé par WPA puis WPA2.',
        takeaway: 'La bande 2,4 GHz reste aujourd’hui très encombrée par le Bluetooth et les voisins.',
      },
      {
        id: 'wifi45',
        period: '2009 – 2018',
        eraLabel: 'Wi-Fi 4 & 5 (5 GHz)',
        title: 'L’arrivée de la bande 5 GHz et du MIMO multi-antennes',
        subtitle: 'Des débits dépassant le câble Ethernet classique sur courte distance',
        summary:
          'Grâce au 5 GHz, beaucoup plus large et moins saturé, les entreprises peuvent utiliser la visioconférence et travailler en mobilité sur des open-spaces complets.',
        takeaway: 'Plus la fréquence monte (5 GHz), plus le débit augmente mais moins elle traverse les murs.',
      },
      {
        id: 'wifi6',
        period: '2019 – 2023',
        eraLabel: 'Wi-Fi 6 / 6E & WPA3',
        title: 'Haute densité, bande 6 GHz et sécurité renforcée WPA3',
        subtitle: 'Gérer des dizaines d’appareils simultanés sans chute de débit',
        summary:
          'Le Wi-Fi 6 (802.11ax) organise mieux le temps de parole entre appareils (OFDMA) pour les amphithéâtres ou bureaux denses, tandis que le 6E ouvre la toute nouvelle autoroute 6 GHz.',
        takeaway: 'Conçu avant tout pour supporter de nombreux clients en même temps, pas juste un record solo.',
      },
      {
        id: 'wifi7',
        period: '2024 – Aujourd’hui',
        eraLabel: 'Wi-Fi 7 (MLO)',
        title: 'Agrégation multi-liens et latence ultra-faible',
        subtitle: 'Combiner 5 GHz et 6 GHz simultanément sur un seul appareil',
        summary:
          'Le Wi-Fi 7 (802.11be) permet à un terminal d’émettre sur plusieurs bandes en même temps (MLO) pour rivaliser avec la fibre sur les usages critiques, réalité mixte et cloud temps réel.',
        takeaway: 'Un Wi-Fi d’entreprise performant exige toujours un solide câblage filaire derrière les bornes.',
      },
    ],
    comparisonLabel: 'Comparer les bandes de fréquences :',
    comparisons: [
      {
        id: '24',
        label: '2,4 GHz (Portée)',
        boldLead: 'Bande 2,4 GHz :',
        description:
          'traverse mieux les murs et porte plus loin, mais n’a que 3 canaux sans chevauchement (1, 6, 11) et subit beaucoup d’interférences.',
      },
      {
        id: '56',
        label: '5 GHz & 6 GHz (Vitesse)',
        boldLead: 'Bandes 5 GHz & 6 GHz :',
        description:
          'offrent de nombreux canaux larges et des débits élevés avec moins de bruit, mais portent moins loin derrière les cloisons épaisses.',
      },
    ],
    setups: [
      {
        id: 'home',
        icon: 'personal',
        label: 'Box / Répéteur domestique',
        tagline: 'Point d’accès unique diffusant un SSID avec mot de passe partagé',
        scope: 'Appartement, maison ou très petite boutique',
        elements: [
          'Une box ou borne unique diffusant le nom de réseau (SSID)',
          'Sécurité WPA2/WPA3-Personnel avec phrase secrète commune',
          'Système Mesh grand public si l’étage est mal couvert',
        ],
        infra: 'Relié directement à la fibre/ADSL sans contrôleur central séparé',
        software: 'Choix automatique du canal radio par la box',
      },
      {
        id: 'enterprise',
        icon: 'office',
        label: 'Wi-Fi d’entreprise à bornes multiples',
        tagline: 'Couverture continue permettant de marcher en appel sans coupure',
        scope: 'Bureaux, hôtels, écoles, cliniques de plusieurs étages',
        elements: [
          'Bornes AP professionnelles au plafond alimentées en PoE par les switchs',
          'Plusieurs SSID (ex. CORP interne, INVITES isolé, IOT séparé)',
          'Roaming fluide (802.11k/v/r) basculant automatiquement vers la borne la plus proche',
        ],
        infra: 'Câblage Ethernet Gigabit/Multi-Gig jusqu’à chaque point d’accès au plafond',
        software: 'Pilotage centralisé (contrôleur WLC ou Cloud) évitant les conflits de canaux',
      },
      {
        id: 'secure',
        icon: 'enterprise',
        label: 'Wi-Fi 802.1X & Haute densité',
        tagline: 'Authentification individuelle par compte ou certificat d’entreprise',
        scope: 'Grands campus, entrepôts, auditoriums et sites sensibles',
        elements: [
          'Authentification 802.1X / WPA-Enterprise reliée à un serveur RADIUS & Active Directory',
          'Étude de couverture radio (site survey) calibrant puissance et placement',
          'Antennes directionnelles adaptées aux allées d’entrepôt ou grands halls',
        ],
        infra: 'Tunnels CAPWAP ou bascule locale vers le cœur de réseau avec QoS WMM',
        software: 'Attribution dynamique de VLAN selon l’identité de la personne connectée',
      },
    ],
    setupLabels: {
      elements: 'Architecture radio',
      infra: 'Raccordement filaire',
      software: 'Sécurité et pilotage',
    },
    usages: [
      {
        id: 'mob',
        icon: 'work',
        label: 'Mobilité au bureau',
        headline: 'Travailler librement en salle de réunion ou en flex-office',
        examples: [
          'Déplacer son PC portable d’un bureau à une salle de réunion sans débrancher',
          'Maintenir un appel Teams/Webex en marchant d’un étage à l’autre grâce au roaming',
          'Connecter tablettes et smartphones professionnels sans adaptateur RJ45',
        ],
        extras: 'Certificat d’entreprise évitant d’avoir à ressaisir son mot de passe après un changement.',
      },
      {
        id: 'guest',
        icon: 'daily',
        label: 'Accueil des visiteurs',
        headline: 'Offrir Internet aux clients sans exposer les serveurs internes',
        examples: [
          'Portail captif avec acceptation de la charte et code temporaire',
          'Isolation complète des clients (Client Isolation) pour qu’ils ne se voient pas entre eux',
          'Limitation de bande passante pour ne pas pénaliser le Wi-Fi interne des employés',
        ],
        extras: 'Trafic invité dirigé directement vers Internet via un VLAN dédié.',
      },
      {
        id: 'logi',
        icon: 'infra',
        label: 'Entrepôts & Commerce',
        headline: 'Guider terminaux code-barres, tablettes vendeurs et robots',
        examples: [
          'Scanners portatifs lisant les palettes en temps réel sur des rayonnages de 12 m',
          'Terminaux de paiement sans fil et caisses mobiles en boutique',
          'Suivi d’inventaire continu relié à l’ERP en direct',
        ],
        extras: 'Couverture calculée malgré les masses métalliques des rayons qui absorbent les ondes.',
      },
      {
        id: 'campus',
        icon: 'edu',
        label: 'Écoles, Campus & Santé',
        headline: 'Connecter des centaines d’utilisateurs dans un même espace',
        examples: [
          'Classes équipées de 30 tablettes ou ordinateurs simultanés',
          'Tablettes médicales et chariots connectés suivant les soignants dans les couloirs',
          'Accès inter-universités unifié (Eduroam) avec identifiant de son établissement',
        ],
        extras: 'Planification stricte des canaux sans interférence entre salles voisines.',
      },
    ],
    usagesExtraLabel: 'Facteurs clés de qualité',
    advantages: [
      { lead: 'Liberté totale :', text: 'zéro câble au bureau, compatible avec PC, tablettes, mobiles et objets.' },
      { lead: 'Déploiement rapide :', text: 'connecter une nouvelle équipe dans un espace libre est immédiat.' },
      { lead: 'Multi-réseaux :', text: 'une même borne diffuse simultanément le Wi-Fi interne et le Wi-Fi invités.' },
      { lead: 'Roaming transparent :', text: 'on reste connecté en changeant de pièce ou d’étage.' },
    ],
    limits: [
      { lead: 'Support partagé :', text: 'tous les appareils d’un même canal se partagent la bande passante radio.' },
      { lead: 'Obstacles physiques :', text: 'béton armé, métal, ascenseurs et eau affaiblissent fortement le signal.' },
      { lead: 'Exposition radio :', text: 'les ondes traversent les murs de l’immeuble ; le chiffrement fort est vital.' },
      { lead: 'Interférences :', text: 'micro-ondes, réseaux voisins et mauvais réglages dégradent la stabilité.' },
    ],
    goodPractices: [
      { id: 'wpa3', label: 'Utiliser WPA2-AES ou WPA3 (et 802.1X en entreprise), jamais de WEP' },
      { id: 'plan', label: 'Utiliser uniquement les canaux 1, 6 et 11 en 2,4 GHz sans se chevaucher' },
      { id: 'iso', label: 'Isoler totalement le réseau Wi-Fi Invités du réseau interne' },
      { id: 'cable', label: 'Toujours privilégier le câble Ethernet pour les serveurs, NAS et postes fixes critiques' },
    ],
  },

  wnb: {
    moduleId: 'wnb',
    title: 'Le réseau étendu (WAN) dans ses grandes lignes',
    intro:
      'Le WAN (Wide Area Network) regroupe les liaisons longue distance fournies par les opérateurs télécoms et les architectures de tunnel sécurisé permettant de relier des agences, des télétravailleurs et le Cloud à travers villes et pays.',
    eras: [
      {
        id: 'rnis',
        period: '1975 – 1997',
        eraLabel: 'Lignes louées & RNIS',
        title: 'Les premières liaisons numériques dédiées entre sites',
        subtitle: 'Coûteuses et lentes (64 Kbps à 2 Mbps), facturées au kilomètre',
        summary:
          'Pour relier Paris et Lyon, les entreprises louaient des circuits point-à-point ou des accès Frame Relay / RNIS très onéreux aux opérateurs nationaux.',
        takeaway: 'Réservé aux échanges essentiels : aucune vidéo ni sauvegarde massive n’était envisageable.',
      },
      {
        id: 'mpls',
        period: '1998 – 2012',
        eraLabel: 'MPLS & VPN IPsec',
        title: 'Le règne du réseau privé opérateur MPLS et des tunnels VPN sur ADSL',
        subtitle: 'Mailler plusieurs sites de manière fiable avec garantie de qualité',
        summary:
          'Le MPLS permet à l’opérateur de créer un réseau privé multi-sites avec garantie de débit (QoS) pour la voix, tandis que le VPN IPsec permet aux petites agences d’utiliser Internet à moindre coût.',
        takeaway: 'C’est l’époque où tout le trafic des agences remontait vers le siège central.',
      },
      {
        id: 'fiber',
        period: '2013 – 2018',
        eraLabel: 'Fibre FTTO / 4G',
        title: 'La démocratisation de la fibre dédiée et du secours cellulaire',
        subtitle: 'Des débits symétriques élevés à tarif abordable',
        summary:
          'La fibre optique dédiée (FTTO) ou mutualisée (FTTH) et les routeurs 4G/5G de secours rendent les coupures beaucoup plus rares et accompagnent l’essor du SaaS.',
        takeaway: 'Les applications quittent le siège pour le Cloud (Microsoft 365, Salesforce, AWS).',
      },
      {
        id: 'sdwan',
        period: '2019 – Aujourd’hui',
        eraLabel: 'SD-WAN & SASE',
        title: 'Des liens intelligents multi-opérateurs orientés Cloud et sécurité',
        subtitle: 'Cumuler fibre, câble et 5G et sortir directement vers le Cloud en sécurité',
        summary:
          'Le SD-WAN pilote automatiquement plusieurs liaisons à la fois en mesurant la latence, envoie la voix sur la meilleure ligne et permet aux agences d’accéder au Cloud via une sécurité unifiée (SASE).',
        takeaway: 'On ne dépend plus d’un seul tuyau ni d’un seul opérateur.',
      },
    ],
    comparisonLabel: 'Comparer les deux approches d’interconnexion :',
    comparisons: [
      {
        id: 'mpls',
        label: 'Liaison privée opérateur (MPLS)',
        boldLead: 'WAN privé MPLS / Fibre dédiée :',
        description:
          'ligne garantie avec contrat de rétablissement rapide (GTR 4 h) et qualité de service maîtrisée de bout en bout, plus coûteuse au mégabit.',
      },
      {
        id: 'sdwan',
        label: 'Internet + VPN / SD-WAN',
        boldLead: 'WAN hybride chiffré (SD-WAN) :',
        description:
          'combine deux accès Internet abordables (Fibre + 5G) sécurisés par tunnels chiffrés et bascule instantanée en cas de coupure.',
      },
    ],
    setups: [
      {
        id: 'branch',
        icon: 'personal',
        label: 'Petite agence / Télétravail',
        tagline: 'Un accès Internet fibre avec tunnel VPN chiffré vers le siège',
        scope: 'Boutique, agence locale ou poste nomade',
        elements: [
          'Connexion Fibre Internet (FTTH) ou box 4G/5G',
          'Client VPN logiciel (WireGuard, IPsec, SSL) ou petit routeur VPN',
          'Authentification forte (MFA) avant d’entrer dans le réseau d’entreprise',
        ],
        infra: 'Dépend de la qualité de l’Internet public entre l’utilisateur et le siège',
        software: 'Chiffrement de bout en bout rendant les données illisibles sur Internet',
      },
      {
        id: 'dual',
        icon: 'office',
        label: 'Site professionnel double accès',
        tagline: 'Fibre principale garantie + lien secondaire anti-coupure',
        scope: 'Site de 20 à 300 personnes ne pouvant tolérer un arrêt réseau',
        elements: [
          'Fibre dédiée (FTTO) avec débit symétrique et GTR 4 heures',
          'Seconde liaison sur un autre opérateur (FTTH ou routeur 5G extérieur)',
          'Routeur/Pare-feu WAN gérant la bascule automatique (failover)',
        ],
        infra: 'Adductions physiques distinctes si possible (pour éviter qu’une pelleteuse coupe les deux)',
        software: 'Tests de santé permanents basculant en quelques secondes en cas de perte',
      },
      {
        id: 'sdwan',
        icon: 'enterprise',
        label: 'Architecture SD-WAN multi-sites',
        tagline: 'Pilotage applicatif centralisé entre agences, datacenters et Cloud',
        scope: 'Entreprises nationales ou internationales',
        elements: [
          'Boîtiers SD-WAN sur chaque site reliés à un orchestrateur central',
          'Mesure permanente de la latence, gigue et perte de paquets par lien',
          'Sortie Internet locale sécurisée (Breakout) vers Microsoft 365 / Google / Webex',
        ],
        infra: 'Mix optimal MPLS + Fibre Internet + 5G selon la criticité de chaque site',
        software: 'Routage dynamique : Teams/VoIP passe par le lien le plus propre à la seconde près',
      },
    ],
    setupLabels: {
      elements: 'Briques WAN',
      infra: 'Résilience physique',
      software: 'Intelligence de routage',
    },
    usages: [
      {
        id: 'agencies',
        icon: 'work',
        label: 'Siège & Agences',
        headline: 'Travailler sur les mêmes outils depuis n’importe quelle ville',
        examples: [
          'Accès partagé à l’ERP, à la comptabilité et aux annuaires d’entreprise',
          'Réplication de données et sauvegardes croisées entre deux sites distants',
          'Téléphonie d’entreprise unifiée entre toutes les succursales',
        ],
        extras: 'Qualité de service (QoS) protégeant les applications interactives de bureau à distance.',
      },
      {
        id: 'nomad',
        icon: 'daily',
        label: 'Nomadisme & Télétravail',
        headline: 'Se connecter en sécurité depuis la maison, le train ou l’hôtel',
        examples: [
          'Accès chiffré par VPN aux dossiers internes sans exposer de serveurs sur Internet',
          'Utilisation transparente des applications Cloud via authentification unique (SSO)',
          'Partage de connexion 4G/5G sécurisé en déplacement professionnel',
        ],
        extras: 'Protection Zero Trust vérifiant que l’antivirus et le système du PC sont à jour.',
      },
      {
        id: 'retail',
        icon: 'infra',
        label: 'Points de vente & Usines',
        headline: 'Éviter que les caisses ou lignes de production ne s’arrêtent',
        examples: [
          'Bascule instantanée vers la 4G/5G pour continuer les paiements par carte bancaire',
          'Remontée de télémétrie industrielle et vidéosurveillance multi-sites',
          'Connexion sécurisée pour la télémaintenance des machines par un fournisseur',
        ],
        extras: 'Contrat opérateur avec Garantie de Temps de Rétablissement (GTR) sous 4 heures.',
      },
      {
        id: 'cloud',
        icon: 'edu',
        label: 'Accès direct au Cloud',
        headline: 'Éviter l’effet entonnoir au siège social pour les applis SaaS',
        examples: [
          'Une agence sort directement sur Internet vers Teams/Workspace sans repasser par Paris',
          'Liaisons privées dédiées (Direct Connect / ExpressRoute) vers les datacenters Cloud',
          'Optimisation WAN limitant la bande passante utilisée pour les gros transferts',
        ],
        extras: 'Sécurité appliquée dans le Cloud (proxy/pare-feu SASE) au plus près de l’agence.',
      },
    ],
    usagesExtraLabel: 'Garanties et sécurité',
    advantages: [
      { lead: 'Portée sans limite :', text: 'unifie des bureaux à des milliers de kilomètres comme un réseau unique.' },
      { lead: 'Continuité d’activité :', text: 'avec deux opérateurs et du SD-WAN, une coupure fibre devient invisible.' },
      { lead: 'Chiffrement natif :', text: 'les tunnels VPN/IPsec protègent les échanges même sur Internet public.' },
      { lead: 'Optimisation des coûts :', text: 'le SD-WAN remplace des liaisons MPLS coûteuses par de la fibre abordable.' },
    ],
    limits: [
      { lead: 'Latence physique :', text: 'la lumière dans la fibre prend du temps sur longue distance (ex. Paris–New York ≈ 75 ms).' },
      { lead: 'Dépendance opérateur :', text: 'les travaux de voirie ou pannes régionales échappent au contrôle de l’entreprise.' },
      { lead: 'Débit plus faible que le LAN :', text: 'le goulot d’étranglement se situe presque toujours à la sortie WAN.' },
      { lead: 'Effet goulet VPN :', text: 'faire revenir tout le trafic Cloud vers le siège sature inutilement la ligne centrale.' },
    ],
    goodPractices: [
      { id: 'backup', label: 'Prévoir une liaison de secours sur un second opérateur (ou 4G/5G)' },
      { id: 'vpn', label: 'Exiger chiffrement fort et authentification MFA pour tout accès VPN distant' },
      { id: 'qos', label: 'Prioriser la voix, la vidéo et les applis critiques à l’entrée du routeur WAN' },
      { id: 'gtr', label: 'Vérifier la différence entre FTTH grand public et FTTO pro avec GTR garantie' },
    ],
  },

  gb: {
    moduleId: 'gb',
    title: 'Google Workspace dans ses grandes lignes',
    intro:
      'Google Workspace est la suite collaborative 100 % Cloud (SaaS) de Google pour les entreprises et écoles : messagerie, stockage, bureautique en co-édition et visioconférence fonctionnent directement dans un navigateur web.',
    eras: [
      {
        id: 'gmail',
        period: '2004 – 2008',
        eraLabel: 'Gmail & Google Apps',
        title: 'Du courrier web gratuit aux premiers domaines d’entreprise',
        subtitle: '1 Go de stockage quand les concurrents offraient 10 Mo',
        summary:
          'Google lance Gmail avec une recherche instantanée et une interface web fluide, puis ouvre « Google Apps for Your Domain » pour permettre aux sociétés d’utiliser @monentreprise.fr.',
        takeaway: 'Plus besoin de client lourd installé ni de serveur de messagerie à entretenir chez soi.',
      },
      {
        id: 'drive',
        period: '2009 – 2015',
        eraLabel: 'Docs temps réel & Drive',
        title: 'La révolution de la co-édition simultanée dans le navigateur',
        subtitle: 'Fini les fichiers « Rapport_v4_FINAL_definitif.docx » envoyés par e-mail',
        summary:
          'Avec Google Drive et Docs/Sheets/Slides, plusieurs collègues écrivent en même temps dans un document unique, avec historique automatique des versions.',
        takeaway: 'On partage un lien avec des droits précis au lieu de dupliquer des pièces jointes.',
      },
      {
        id: 'gsuite',
        period: '2016 – 2019',
        eraLabel: 'G Suite & Chromebook',
        title: 'Adoption massive dans les startups, l’éducation et le retail',
        subtitle: 'Administration centralisée, Drive partagés d’équipe et sécurité DLP',
        summary:
          'Rebaptisé G Suite, l’outil s’enrichit des Drive partagés (les fichiers appartiennent à l’équipe, pas à un seul employé) et du coffre-fort légal Vault.',
        takeaway: 'La console d’administration unifie comptes, appareils mobiles et règles de sécurité.',
      },
      {
        id: 'workspace',
        period: '2020 – Aujourd’hui',
        eraLabel: 'Google Workspace & IA',
        title: 'Espace de travail intégré avec Meet, Chat et assistance IA',
        subtitle: 'Messagerie, discussion, documents et visio réunis dans un même écran',
        summary:
          'Google Workspace rassemble Gmail, Chat, Meet, Drive et Gemini pour rédiger, résumer les réunions, sécuriser les échanges (Zero Trust / Context-Aware) et gérer les identités SSO.',
        takeaway: 'Une plateforme accessible en quelques secondes depuis n’importe quel poste connecté.',
      },
    ],
    comparisonLabel: 'Comparer stockage personnel vs d’équipe :',
    comparisons: [
      {
        id: 'mydrive',
        label: 'Mon Drive (Personnel)',
        boldLead: 'Mon Drive :',
        description:
          'espace individuel d’un collaborateur. Si son compte est supprimé à son départ, ses fichiers risquent de disparaître sans transfert préalable.',
      },
      {
        id: 'shared',
        label: 'Drive partagé (Équipe)',
        boldLead: 'Drive partagé (Shared Drive) :',
        description:
          'espace appartenant à l’entreprise/service. Même si un employé quitte la société, tous les documents restent en sécurité pour l’équipe.',
      },
    ],
    setups: [
      {
        id: 'browser',
        icon: 'personal',
        label: 'Navigateur Web & Mobile',
        tagline: 'Zéro installation logicielle lourde, mises à jour automatiques',
        scope: 'Tout PC Windows/Mac/Linux, tablette ou smartphone iOS/Android',
        elements: [
          'Un simple navigateur moderne (Chrome, Edge, Firefox) connecté au compte pro',
          'Mode hors connexion activable pour relire et éditer ses documents dans le train',
          'Applications mobiles dédiées (Gmail, Drive, Meet, Chat) protégées par code ou biométrie',
        ],
        infra: 'Connexion Internet standard ; aucun serveur de fichiers ni de mail dans les locaux',
        software: 'Modèle SaaS pur : sauvegarde, correctifs et montée de version gérés par Google',
      },
      {
        id: 'chromebook',
        icon: 'office',
        label: 'Chromebook & Matériel Meet',
        tagline: 'Postes légers et salles vidéo natifs Google Workspace',
        scope: 'Équipes mobiles, écoles, centres d’appels et salles de réunion',
        elements: [
          'PC Chromebook démarrant en 8 secondes, synchronisé sur le profil Cloud',
          'Kits Google Meet Hardware (caméra, micro de table, écran tactile) dans les salles',
          'Chiffrement matériel automatique du disque local',
        ],
        infra: 'Wi-Fi d’entreprise et gestion des appareils depuis la console d’administration',
        software: 'ChromeOS mis à jour silencieusement avec profils séparés par utilisateur',
      },
      {
        id: 'admin',
        icon: 'enterprise',
        label: 'Console Admin & Sécurité',
        tagline: 'Gouvernance centrale des identités, domaines DNS et données',
        scope: 'Pilotage IT de 10 à 50 000 comptes d’entreprise',
        elements: [
          'Unités d’organisation (OU) et groupes pour appliquer des règles par service',
          'Authentification 2FA / clés de sécurité FIDO2 et SSO vers d’autres applis SaaS',
          'Google Vault pour l’archivage légal et la recherche eDiscovery',
        ],
        infra: 'Enregistrements DNS critiques sur le domaine : MX, SPF, DKIM et DMARC',
        software: 'Protection DLP empêchant de partager publiquement des fichiers confidentiels',
      },
    ],
    setupLabels: {
      elements: 'Outils et fonctions',
      infra: 'Prérequis réseau / DNS',
      software: 'Administration & sécurité',
    },
    usages: [
      {
        id: 'coedit',
        icon: 'work',
        label: 'Bureautique collaborative',
        headline: 'Rédiger propositions, budgets et présentations à plusieurs en direct',
        examples: [
          'Commentaires, suggestions avec suivi et attribution de tâches dans Google Docs',
          'Tableaux dynamiques dans Sheets reliés à des formulaires Forms',
          'Historique complet permettant de restaurer le document d’il y a 3 jours en un clic',
        ],
        extras: 'Plus de conflits de versions ni de pièces jointes lourdes qui saturent les boîtes mail.',
      },
      {
        id: 'mail',
        icon: 'daily',
        label: 'Messagerie & Agenda',
        headline: 'Organiser les échanges professionnels et réserver les salles',
        examples: [
          'Filtres puissants, libellés et délégation de boîte de direction à un assistant',
          'Superposition des agendas collègues pour trouver un créneau commun en 5 secondes',
          'Réservation automatique des salles physiques avec lien Google Meet généré',
        ],
        extras: 'Authentification SPF/DKIM/DMARC protégeant contre l’usurpation d’e-mails.',
      },
      {
        id: 'edu',
        icon: 'edu',
        label: 'Éducation & Associations',
        headline: 'Distribuer devoirs, supports de cours et espaces partagés',
        examples: [
          'Google Classroom pour distribuer une copie personnalisée à chaque élève',
          'Quiz autocorrigés via Google Forms pour évaluer immédiatement une classe',
          'Sites intranet internes créés sans code avec Google Sites',
        ],
        extras: 'Gestion granulaire par unités organisationnelles (Élèves vs Enseignants).',
      },
      {
        id: 'sec',
        icon: 'infra',
        label: 'Sécurité & Conformité IT',
        headline: 'Protéger l’entreprise sans bloquer la productivité nomade',
        examples: [
          'Désactivation immédiate d’un compte et effacement à distance d’un mobile perdu',
          'Alertes automatiques si un employé partage tout son Drive en lien public',
          'Connexion unique (SSO SAML/OIDC) vers les autres outils SaaS de la société',
        ],
        extras: 'Journaux d’audit détaillant chaque ouverture, téléchargement ou partage de fichier.',
      },
    ],
    usagesExtraLabel: 'Contrôle informatique',
    advantages: [
      { lead: 'Co-édition imbattable :', text: 'travail fluide en temps réel à plusieurs sur le même document.' },
      { lead: 'Zéro serveur local :', text: 'aucun serveur de messagerie ou de stockage à maintenir en interne.' },
      { lead: 'Multi-plateforme :', text: 'fonctionne à l’identique sous Windows, Mac, Linux, ChromeOS et mobile.' },
      { lead: 'Recherche ultra-rapide :', text: 'retrouver un vieux mail ou PDF prend moins d’une seconde.' },
    ],
    limits: [
      { lead: 'Dépendance Internet :', text: 'sans réseau (hors mode offline pré-activé), l’accès aux fichiers bloque.' },
      { lead: 'Habitudes bureautiques :', text: 'certaines macros Excel complexes ou mises en page Word exigent des ajustements.' },
      { lead: 'Partage trop facile :', text: 'sans règles DLP strictes, un utilisateur peut partager un lien « tout le monde ».' },
      { lead: 'Souveraineté & coûts :', text: 'abonnement mensuel récurrent par utilisateur et hébergement dans le Cloud.' },
    ],
    goodPractices: [
      { id: '2fa', label: 'Imposer la double authentification (2FA) à tous les comptes, surtout les admins' },
      { id: 'shared', label: 'Stocker les documents d’entreprise dans des Drives partagés, pas « Mon Drive »' },
      { id: 'dns', label: 'Configurer correctement SPF, DKIM et DMARC pour protéger l’image de domaine' },
      { id: 'ext', label: 'Restreindre le partage externe « Tout utilisateur disposant du lien »' },
    ],
  },

  tb: {
    moduleId: 'tb',
    title: 'Microsoft Teams dans ses grandes lignes',
    intro:
      'Microsoft Teams est le hub central de collaboration de Microsoft 365 : il réunit messagerie instantanée d’équipe, réunions vidéo, stockage de fichiers SharePoint/OneDrive et téléphonie d’entreprise au sein d’une même interface.',
    eras: [
      {
        id: 'lcs',
        period: '2003 – 2014',
        eraLabel: 'Messenger & Lync',
        title: 'Les débuts de la présence et du chat d’entreprise chez Microsoft',
        subtitle: 'Office Communicator puis Lync Server sur les serveurs internes',
        summary:
          'Les entreprises déploient Lync pour voir si un collègue est disponible (vert/rouge/jaune), discuter en direct et lancer des appels internes reliés à Active Directory.',
        takeaway: 'Interface principalement pensée pour l’audio/chat rapide, avec serveurs lourds sur site.',
      },
      {
        id: 'sfb',
        period: '2015 – 2017',
        eraLabel: 'Skype for Business',
        title: 'L’unification sous la marque familière Skype Entreprise',
        subtitle: 'Passage progressif vers Office 365 dans le Cloud',
        summary:
          'Lync devient Skype for Business : il conserve l’interface familière pour les utilisateurs mais peine à gérer les conversations persistantes de groupe et le travail mobile moderne.',
        takeaway: 'C’est le pont de transition avant le lancement d’un tout nouvel outil Cloud.',
      },
      {
        id: 'teams',
        period: '2017 – 2021',
        eraLabel: 'Lancement de Teams',
        title: 'Teams remplace Skype et explose avec le travail hybride',
        subtitle: 'Équipes, canaux structurés, SharePoint intégré et réunions massives',
        summary:
          'Lancé en 2017, Teams adopte la structure en Équipes et Canaux reliée à SharePoint/OneDrive, puis devient la plateforme mondiale de réunions et de cours à distance dès 2020.',
        takeaway: 'Teams n’est pas un outil isolé : il s’appuie sur SharePoint, OneDrive et Exchange.',
      },
      {
        id: 'mtr',
        period: '2022 – Aujourd’hui',
        eraLabel: 'Teams Rooms, Phone & Copilot',
        title: 'Salles certifiées, téléphonie opérateur et résumés intelligents',
        subtitle: 'Un écosystème complet du bureau individuel à la salle du conseil',
        summary:
          'Teams intègre aujourd’hui la téléphonie complète (Operator Connect / Direct Routing), les salles matérielles Teams Rooms (Poly, Logitech, Yealink, Cisco) et des assistants IA de compte rendu.',
        takeaway: 'Centralise presque toute la communication interne et externe des entreprises M365.',
      },
    ],
    comparisonLabel: 'Bien distinguer deux espaces de travail :',
    comparisons: [
      {
        id: 'chat',
        label: 'Conversation (Chat) + OneDrive',
        boldLead: 'Discussion privée (1-à-1 ou petit groupe) :',
        description:
          'échange rapide et informel. Les fichiers que tu y déposes sont stockés dans ton espace personnel OneDrive.',
      },
      {
        id: 'team',
        label: 'Équipe & Canal + SharePoint',
        boldLead: 'Équipe & Canal thématique :',
        description:
          'espace durable organisé par projet ou service. Les documents partagés vivent automatiquement dans un site SharePoint d’équipe.',
      },
    ],
    setups: [
      {
        id: 'client',
        icon: 'personal',
        label: 'Poste utilisateur (Client Teams)',
        tagline: 'Application Desktop, Web ou Mobile synchronisée en temps réel',
        scope: 'Collaborateurs au bureau et en télétravail',
        elements: [
          'Client Teams (Windows, macOS, Web, iOS, Android) lié au compte Microsoft 365',
          'Micro-casque ou barre vidéo certifiée Teams pour une détection automatique sans écho',
          'Édition directe de fichiers Word, Excel et PowerPoint sans quitter la fenêtre Teams',
        ],
        infra: 'Flux média UDP 3478–3481 priorisés vers le Cloud Microsoft',
        software: 'Identité gérée par Microsoft Entra ID (ex-Azure AD) avec MFA et accès conditionnel',
      },
      {
        id: 'mtr',
        icon: 'office',
        label: 'Salle Microsoft Teams Rooms (MTR)',
        tagline: 'Salle de réunion dédiée démarrant en un clic sur console tactile',
        scope: 'Salles de 4 à 20 personnes avec matériel certifié',
        elements: [
          'Barre vidéo ou caméra PTZ + micros de table certifiés (Logitech, Yealink, Poly, Cisco)',
          'Console tactile sur la table affichant les réunions du calendrier de la salle',
          'Compte ressource Exchange dédié (ex. salle-paris@entreprise.fr)',
        ],
        infra: 'Câblage Ethernet filaire recommandé et accès réseau aux endpoints Microsoft',
        software: 'Pilotage et mises à jour centralisées depuis le portail Teams Admin Center',
      },
      {
        id: 'admin',
        icon: 'enterprise',
        label: 'Teams Admin Center & Téléphonie',
        tagline: 'Gouvernance, qualité d’appels (CQD) et raccordement télécom',
        scope: 'Administration DSI de l’environnement M365',
        elements: [
          'Stratégies de réunion (salle d’attente, enregistrement, accès invités externes)',
          'Passerelle SBC (Direct Routing) ou opérateur Cloud pour appeler des numéros fixes/mobiles',
          'Analytique Call Quality Dashboard (CQD) identifiant les problèmes réseau/Wi-Fi',
        ],
        infra: 'Pare-feux ouverts sans inspection SSL casse-flux sur les adresses Teams',
        software: 'Règles de rétention, gouvernance de création d’équipes et politiques d’applications',
      },
    ],
    setupLabels: {
      elements: 'Éléments clés',
      infra: 'Exigences réseau',
      software: 'Administration M365',
    },
    usages: [
      {
        id: 'projects',
        icon: 'work',
        label: 'Projets & Équipes',
        headline: 'Remplacer les chaînes d’e-mails interminables par des canaux clairs',
        examples: [
          'Un canal par thème (Budget, Technique, Livraison) pour retrouver l’historique en 2 secondes',
          'Co-édition native de fichiers Word/Excel stockés dans le SharePoint du canal',
          'Intégration d’onglets Planner, tableaux blancs et outils métiers',
        ],
        extras: 'Nouvel arrivant immédiatement à jour grâce à l’historique complet du canal.',
      },
      {
        id: 'meetings',
        icon: 'daily',
        label: 'Réunions & Webinaires',
        headline: 'Collaborer en direct avec partage, sous-titres et enregistrement',
        examples: [
          'Réunions planifiées depuis Outlook avec salle d’attente automatique pour les externes',
          'Salles de sous-groupe (Breakout Rooms) pour ateliers en petits comités',
          'Enregistrements stockés automatiquement avec transcription consultable après la séance',
        ],
        extras: 'Invitation de partenaires externes en fédération ou en mode invité sécurisé.',
      },
      {
        id: 'phone',
        icon: 'infra',
        label: 'Téléphonie d’entreprise',
        headline: 'Remplacer ou compléter les standards téléphoniques classiques',
        examples: [
          'Standard automatique et files d’attente d’appels configurés dans Teams Admin',
          'Numéro de téléphone fixe attribué au compte Teams de chaque salarié',
          'Appels entrants et sortants depuis le PC, le smartphone ou un poste Teams de bureau',
        ],
        extras: 'Connexion possible à un SBC local (Direct Routing) pour garder ses lignes existantes.',
      },
      {
        id: 'edu',
        icon: 'edu',
        label: 'Éducation & Terrain',
        headline: 'Classes virtuelles et équipes de terrain (Firstline Workers)',
        examples: [
          'Teams Éducation avec onglets Devoirs, Notes et cahiers de classe OneNote',
          'Planning d’équipe (Shifts) et talkie-walkie sur smartphone pour magasins/usines',
          'Diffusion d’assemblées générales (Town Hall) jusqu’à plusieurs milliers de spectateurs',
        ],
        extras: 'Contrôle strict de qui peut parler, partager son écran ou enregistrer la session.',
      },
    ],
    usagesExtraLabel: 'Sécurité et gouvernance',
    advantages: [
      { lead: 'Tout-en-un M365 :', text: 'chat, réunions, SharePoint, Outlook et téléphonie parlent nativement ensemble.' },
      { lead: 'Co-édition Office :', text: 'modifier un vrai fichier Excel ou PowerPoint à plusieurs sans sortir de Teams.' },
      { lead: 'Sécurité unifiée :', text: 'hérite directement de la conformité, MFA et chiffrement Microsoft 365.' },
      { lead: 'Salles certifiées :', text: 'vaste choix de matériels Teams Rooms simples à rejoindre en un toucher.' },
    ],
    limits: [
      { lead: 'Prolifération d’équipes :', text: 'sans règles, tout le monde crée des dizaines d’équipes doublons ou abandonnées.' },
      { lead: 'Consommation réseau/CPU :', text: 'sensible à un mauvais Wi-Fi ou à l’inspection SSL d’un proxy.' },
      { lead: 'Complexité des droits :', text: 'mélange entre droits Teams, SharePoint et OneDrive parfois déroutant.' },
      { lead: 'Licences et modules :', text: 'téléphonie et fonctions avancées exigent des licences complémentaires.' },
    ],
    goodPractices: [
      { id: 'canal', label: 'Privilégier les Équipes et Canaux pour les projets durables plutôt que des chats éclatés' },
      { id: 'lobby', label: 'Activer la salle d’attente pour les participants externes aux réunions' },
      { id: 'net', label: 'Contourner le proxy/inspection TLS sur les flux audio-vidéo Teams (UDP 3478–3481)' },
      { id: 'gov', label: 'Encadrer la création d’équipes et archiver les projets terminés' },
    ],
  },

  ad: {
    moduleId: 'ad',
    title: 'Active Directory (AD) dans ses grandes lignes',
    intro:
      'Active Directory est le grand annuaire central des entreprises sous Windows : il recense tous les utilisateurs, ordinateurs et groupes, vérifie qui a le droit de se connecter et applique automatiquement les règles de sécurité sur chaque PC.',
    eras: [
      {
        id: 'local',
        period: '1990 – 1998',
        eraLabel: 'Comptes locaux & NT4',
        title: 'Des mots de passe gérés PC par PC, puis les premiers domaines NT',
        subtitle: 'Créer un compte manuellement sur chaque machine était un cauchemar',
        summary:
          'Au début, chaque ordinateur stockait ses propres utilisateurs localement. Les domaines Windows NT ont commencé à centraliser les comptes, mais sans hiérarchie ni délégation souple.',
        takeaway: 'Dès qu’un salarié changeait de PC ou de mot de passe, il fallait tout refaire.',
      },
      {
        id: 'ad2000',
        period: '2000 – 2010',
        eraLabel: 'Active Directory + GPO',
        title: 'L’annuaire hiérarchique, Kerberos et les stratégies de groupe (GPO)',
        subtitle: 'DNS, LDAP, Kerberos et GPO deviennent le standard des entreprises',
        summary:
          'Avec Windows 2000 Server, Microsoft lance Active Directory : unités d’organisation (OU) en arbre, authentification ticket Kerberos sans renvoyer le mot de passe, et GPO configurant 500 PC d’un seul clic.',
        takeaway: 'C’est encore aujourd’hui le cœur de l’administration interne de la majorité des sociétés.',
      },
      {
        id: 'adfs',
        period: '2011 – 2018',
        eraLabel: 'Fédération & Hybride',
        title: 'Relier l’annuaire interne aux premiers services Web et Cloud',
        subtitle: 'Utiliser le même mot de passe d’entreprise pour l’intranet et le SaaS',
        summary:
          'Les entreprises déploient ADFS ou Azure AD Connect pour répliquer leurs comptes Active Directory vers le Cloud Microsoft 365 et activer la connexion unique (SSO).',
        takeaway: 'Un seul identifiant suit le collaborateur dans ses outils locaux et Cloud.',
      },
      {
        id: 'entra',
        period: '2019 – Aujourd’hui',
        eraLabel: 'AD + Microsoft Entra ID',
        title: 'Coexistence hybride, durcissement Tiering et accès sans mot de passe',
        subtitle: 'Protéger AD contre les ransomwares et passer au Zero Trust',
        summary:
          'L’AD local reste la référence sur site pour les serveurs et PC joints au domaine, mais fonctionne main dans la main avec Entra ID (ex-Azure AD), la MFA, Windows Hello et un cloisonnement strict des admins.',
        takeaway: 'Protéger Active Directory est la priorité n°1 en cybersécurité car il détient toutes les clés.',
      },
    ],
    comparisonLabel: 'Comprendre deux notions centrales d’AD :',
    comparisons: [
      {
        id: 'auth',
        label: 'Authentification (Qui es-tu ?)',
        boldLead: 'Vérifier l’identité (Kerberos / LDAP) :',
        description:
          'quand tu ouvres ta session Windows le matin, le Contrôleur de Domaine vérifie ton identité et te délivre un ticket sécurisé valable pour tes dossiers et applis.',
      },
      {
        id: 'gpo',
        label: 'Stratégie de groupe (GPO)',
        boldLead: 'Appliquer des règles automatiques (GPO) :',
        description:
          'permet d’installer une imprimante, mapper le lecteur réseau P:, verrouiller l’écran après 10 min ou bloquer les clés USB sur un service entier sans toucher aux PC.',
      },
    ],
    setups: [
      {
        id: 'dc',
        icon: 'office',
        label: 'Contrôleur de Domaine (DC)',
        tagline: 'Le serveur gardien de la base des comptes et des tickets',
        scope: 'Toujours au minimum 2 serveurs DC pour éviter toute panne totale',
        elements: [
          'Base annuaire NTDS.dit stockant utilisateurs, groupes, ordinateurs et mots de passe',
          'Serveur DNS intégré obligatoire (AD ne fonctionne pas sans résolution DNS exacte !)',
          'Synchronisation d’heure NTP stricte (< 5 minutes d’écart) pour Kerberos',
        ],
        infra: 'Deux contrôleurs de domaine minimum, isolés et sauvegardés régulièrement',
        software: 'Protocoles Kerberos (tickets), LDAP/LDAPS (requêtes annuaire) et SMB (SYSVOL)',
      },
      {
        id: 'pc',
        icon: 'personal',
        label: 'Poste joint au Domaine',
        tagline: 'Un PC enregistré dans AD utilisable par n’importe quel salarié autorisé',
        scope: 'Postes Windows Pro/Enterprise en bureau ou nomades',
        elements: [
          'Objet Ordinateur classé dans une Unité d’Organisation (ex. OU=Compta)',
          'Application automatique des GPO au démarrage du PC et à l’ouverture de session',
          'Mise en cache sécurisée permettant de se connecter même hors ligne en déplacement',
        ],
        infra: 'Accès réseau au DC (au bureau ou via VPN) pour mettre à jour règles et mots de passe',
        software: 'Accès transparent aux partages fichiers et imprimantes sans ressaisir ses identifiants',
      },
      {
        id: 'hybrid',
        icon: 'enterprise',
        label: 'Architecture Multi-sites & Hybride',
        tagline: 'Forêt, sites AD et synchronisation vers le Cloud (Entra ID)',
        scope: 'Entreprises avec plusieurs agences et services Cloud M365/Google',
        elements: [
          'Réplication AD entre sièges et agences pour authentifier localement chaque site',
          'Délégation des droits : le support réinitialise les mots de passe sans être Admin du Domaine',
          'Passerelle Cloud (Entra Connect / LDAPS) synchronisant les comptes vers le SaaS',
        ],
        infra: 'Modèle en niveaux (Tier 0 DC, Tier 1 Serveurs, Tier 2 Postes) bloquant le vol de droits',
        software: 'Audit des connexions, détection de comptes dormants et accès à privilèges contrôlés',
      },
    ],
    setupLabels: {
      elements: 'Composants critiques',
      infra: 'Exigences de résilience',
      software: 'Protocoles & hygiène',
    },
    usages: [
      {
        id: 'sso',
        icon: 'work',
        label: 'Compte unique salarié',
        headline: 'Un seul identifiant et mot de passe pour tout le système d’information',
        examples: [
          'Ouvrir Windows, sa messagerie, les lecteurs réseau et l’intranet avec le même compte',
          'Désactiver un seul compte lors du départ d’un salarié pour couper tous ses accès',
          'Changer de PC en 2 minutes en cas de panne : la session et les lecteurs suivent',
        ],
        extras: 'Groupes de sécurité (AGDLP) attribuant proprement les droits par rôle métier.',
      },
      {
        id: 'gpo',
        icon: 'infra',
        label: 'Automatisation par GPO',
        headline: 'Configurer 1 000 postes de façon homogène sans se déplacer',
        examples: [
          'Appliquer automatiquement le fond d’écran, les favoris intranet et le proxy',
          'Imposer une longueur de mot de passe, le chiffrement BitLocker et le pare-feu Windows',
          'Connecter les lecteurs partagés et imprimantes d’étage dès l’ouverture de session',
        ],
        extras: 'Test sur une petite OU pilote avant d’appliquer une GPO à toute l’entreprise.',
      },
      {
        id: 'apps',
        icon: 'daily',
        label: 'Annuaire pour applis (LDAP)',
        headline: 'Relier Wi-Fi, VPN, Visio et progiciels à un seul annuaire fiable',
        examples: [
          'Le serveur VPN ou Wi-Fi 802.1X interroge AD via RADIUS pour autoriser un employé',
          'CUCM / Webex / Google importent la liste des collaborateurs et numéros en LDAPS',
          'Les applications web authentifient les utilisateurs sans créer de mots de passe séparés',
        ],
        extras: 'Toujours chiffrer ces échanges annuaire en LDAPS (port 636) plutôt qu’en LDAP clair (389).',
      },
      {
        id: 'edu',
        icon: 'edu',
        label: 'Écoles & Campus',
        headline: 'Séparer immédiatement droits des étudiants, profs et administration',
        examples: [
          'OU distinctes : les étudiants n’ont ni accès administratif ni modification du système',
          'Comptes temporaires ou de promotion générés et archivés en lot par script PowerShell',
          'Chaque salle de TP récupère ses logiciels et restrictions dédiés par GPO',
        ],
        extras: 'Principe du moindre privilège : jamais de droits admin locaux sur les postes utilisateurs.',
      },
    ],
    usagesExtraLabel: 'Sécurité indispensable',
    advantages: [
      { lead: 'Centralisation totale :', text: 'un compte créé ou bloqué prend effet sur tout le parc informatique.' },
      { lead: 'Gain de temps énorme :', text: 'les GPO automatisent réglages, sécurité et lecteurs réseau à grande échelle.' },
      { lead: 'Standard universel :', text: 'presque tous les logiciels, pare-feux, VPN et IPBX savent interroger AD.' },
      { lead: 'Sécurité Kerberos :', text: 'les mots de passe ne circulent pas en clair sur le réseau.' },
    ],
    limits: [
      { lead: 'Cible n°1 des pirates :', text: 'compromettre un compte « Admin du Domaine » donne la main sur toute l’entreprise.' },
      { lead: 'Dépendance DNS/NTP :', text: 'un DNS cassé ou une horloge décalée bloque immédiatement les connexions.' },
      { lead: 'Périmètre interne :', text: 'conçu à l’origine pour les bureaux reliés au LAN (moins fluide en 100 % nomade sans VPN/Cloud).' },
      { lead: 'Dette accumulée :', text: 'vieux comptes jamais supprimés et GPO empilées ralentissent l’ouverture de session.' },
    ],
    goodPractices: [
      { id: '2dc', label: 'Avoir toujours au moins 2 Contrôleurs de Domaine et des sauvegardes hors-ligne' },
      { id: 'tier', label: 'Ne jamais naviguer sur Internet ni ouvrir ses mails avec un compte Admin du Domaine' },
      { id: 'ldaps', label: 'Chiffrer les connexions annuaire externes en LDAPS (636) au lieu de LDAP en clair' },
      { id: 'clean', label: 'Désactiver rapidement les comptes des prestataires et salariés partis' },
    ],
  },

  ex: {
    moduleId: 'ex',
    title: 'La messagerie Exchange dans ses grandes lignes',
    intro:
      'Microsoft Exchange est le moteur de messagerie collaborative professionnel leader en entreprise : il gère les boîtes aux lettres, les calendriers partagés, la réservation de salles et les contacts, soit sur vos serveurs (On-Premises), soit dans le Cloud (Exchange Online).',
    eras: [
      {
        id: 'smtp',
        period: '1982 – 1995',
        eraLabel: 'SMTP & POP3 basiques',
        title: 'Les premiers e-mails texte sans agenda partagé ni synchronisation',
        subtitle: 'Les messages téléchargés sur un PC disparaissaient du serveur',
        summary:
          'Aux débuts d’Internet, les protocoles SMTP (envoi) et POP3 (réception) ne géraient que le courrier simple : impossible de voir ses mails sur deux appareils ou de consulter l’agenda d’un collègue.',
        takeaway: 'C’est pour dépasser ce courrier basique que les suites de messagerie collaborative sont nées.',
      },
      {
        id: 'ex-onprem',
        period: '1996 – 2012',
        eraLabel: 'Exchange Server + Outlook',
        title: 'Le duo Exchange + Outlook : mails, agendas, salles et tâches unifiés',
        subtitle: 'La messagerie devient le cœur de l’organisation quotidienne',
        summary:
          'Installé dans la salle serveur de l’entreprise et lié à Active Directory, Exchange synchronise tout en direct (MAPI / ActiveSync) : si vous lisez un mail sur mobile, il est lu sur votre PC.',
        takeaway: 'Demande toutefois des serveurs puissants, de grosses sauvegardes et des mises à jour critiques.',
      },
      {
        id: 'o365',
        period: '2013 – 2019',
        eraLabel: 'Exchange Online & Hybride',
        title: 'La bascule massive vers Microsoft 365 et le mode Hybride',
        subtitle: 'Des boîtes de 50 à 100 Go hébergées dans le Cloud sans gérer le stockage',
        summary:
          'Plutôt que de gérer des grappes de serveurs Exchange internes (DAG), la majorité des entreprises migre les boîtes aux lettres vers Exchange Online tout en conservant parfois un relais hybride.',
        takeaway: 'La disponibilité, l’antispam de base et l’espace disque sont pris en charge dans le Cloud.',
      },
      {
        id: 'modern-sec',
        period: '2020 – Aujourd’hui',
        eraLabel: 'DMARC, OAuth2 & Anti-phishing',
        title: 'Fin des protocoles anciens et bouclier anti-usurpation strict',
        subtitle: 'MFA obligatoire et authentification cryptographique de chaque e-mail',
        summary:
          'Aujourd’hui, Microsoft bloque les vieux protocoles sans MFA (authentification basique POP/IMAP) au profit d’OAuth2, et impose SPF, DKIM et DMARC pour stopper phishing et faux virements.',
        takeaway: 'La messagerie reste le premier vecteur d’attaque : sécuriser Exchange est vital.',
      },
    ],
    comparisonLabel: 'Comparer les deux modes d’hébergement :',
    comparisons: [
      {
        id: 'onprem',
        label: 'Exchange sur site (On-Premises)',
        boldLead: 'Serveurs internes :',
        description:
          'vos données restent physiquement chez vous, mais votre équipe IT doit gérer matériel, réplication DAG, certificats, antispam et patchs de sécurité urgents.',
      },
      {
        id: 'online',
        label: 'Exchange Online (Microsoft 365)',
        boldLead: 'Service Cloud SaaS :',
        description:
          'Microsoft gère les serveurs, le stockage (50–100 Go/boîte) et les mises à jour ; votre équipe pilote règles de transport, sécurité MFA, SPF/DKIM/DMARC et droits.',
      },
    ],
    setups: [
      {
        id: 'client',
        icon: 'personal',
        label: 'Clients Outlook, Webmail & Mobile',
        tagline: 'Accéder à sa boîte, ses agendas et contacts partout en temps réel',
        scope: 'PC Windows/Mac, navigateur OWA et smartphones',
        elements: [
          'Outlook Desktop ou nouveau client Outlook synchronisé instantanément',
          'Webmail OWA (Outlook on the Web) accessible depuis n’importe quel navigateur',
          'Découverte automatique des réglages par Autodiscover (zéro saisie manuelle)',
        ],
        infra: 'Chiffrement HTTPS (port 443) avec authentification moderne OAuth2 + MFA',
        software: 'Profil mis en cache localement (.ost) pour consulter ses anciens mails hors-ligne',
      },
      {
        id: 'dns-sec',
        icon: 'office',
        label: 'Routage DNS & Passerelle Mail',
        tagline: 'Les panneaux de signalisation qui livrent et authentifient vos e-mails',
        scope: 'Indispensable sur tout nom de domaine (@entreprise.fr)',
        elements: [
          'Enregistrement MX indiquant à Internet quel serveur reçoit vos e-mails',
          'SPF listant les serveurs autorisés à envoyer des mails en votre nom',
          'DKIM (signature cryptographique) et DMARC (règle en cas de fraude)',
        ],
        infra: 'Relais antispam / antivirus filtrant pièces jointes piégées et liens de phishing',
        software: 'Règles de flux (Transport Rules) pour signatures légales ou avertissements « Externe »',
      },
      {
        id: 'collab',
        icon: 'enterprise',
        label: 'Boîtes partagées, Salles & Haute Dispo',
        tagline: 'Travail en équipe, ressources physiques et archivage légal',
        scope: 'Services support, directions et grandes organisations',
        elements: [
          'Boîtes partagées (ex. contact@, support@) accessibles à plusieurs agents sans licence dédiée',
          'Boîtes de ressources (Salles de réunion, Voitures) gérant les conflits horaires automatiquement',
          'Haute disponibilité DAG (On-Prem) ou réplication géo-redondante Cloud + sauvegarde externe',
        ],
        infra: 'Sauvegarde indépendante des boîtes (car la corbeille Cloud ne suffit pas contre toute erreur)',
        software: 'Journalisation, archivage légal (Litigation Hold) et rétention automatisée',
      },
    ],
    setupLabels: {
      elements: 'Composants de messagerie',
      infra: 'Sécurité & résilience',
      software: 'Fonctionnement technique',
    },
    usages: [
      {
        id: 'team',
        icon: 'work',
        label: 'Boîtes partagées d’équipe',
        headline: 'Traiter ensemble les demandes clients sans partager un mot de passe',
        examples: [
          'Chaque membre du support ouvre support@entreprise.fr depuis son propre Outlook',
          'On voit immédiatement qui a répondu ou classé un message par catégorie de couleur',
          'Délégation « Envoyer en tant que » contrôlée proprement par l’administrateur',
        ],
        extras: 'Aucune fuite ni perte quand un membre change d’équipe : on retire juste son droit.',
      },
      {
        id: 'cal',
        icon: 'daily',
        label: 'Agendas & Salles',
        headline: 'Planifier réunions et équipements sans double réservation',
        examples: [
          'Voir les créneaux libres/occupés des collègues grâce à l’Assistant Planification',
          'Inviter « Salle Eiffel » qui accepte ou refuse automatiquement si déjà prise',
          'Partager un calendrier d’équipe ou de congés visible par tout le service',
        ],
        extras: 'Synchronisation transparente avec Microsoft Teams et les tablettes d’affichage de salle.',
      },
      {
        id: 'sec',
        icon: 'infra',
        label: 'Lutte anti-phishing & Fraude',
        headline: 'Bloquer virus, faux RIB et usurpations d’identité du dirigeant',
        examples: [
          'Bandeau « Attention : e-mail externe » prévenant contre les faux collègues',
          'Quarantaine automatique des pièces jointes suspectes (.exe, macros piégées)',
          'Rapports DMARC repérant qui tente d’usurper le nom de domaine de l’entreprise',
        ],
        extras: 'Protection des comptes dirigeants par MFA stricte contre la compromission de boîte (BEC).',
      },
      {
        id: 'comply',
        icon: 'edu',
        label: 'Archivage & Conformité',
        headline: 'Conserver les preuves et libérer de l’espace sans perdre l’historique',
        examples: [
          'Boîte d’archive en ligne déplaçant les vieux mails de plus de 2 ans automatiquement',
          'Conservation légale empêchant la suppression définitive en cas de litige',
          'Migration fluide depuis d’anciens serveurs ou Google Workspace vers Exchange',
        ],
        extras: 'Recherche rapide par mots-clés, dates ou expéditeurs sur toute l’entreprise.',
      },
    ],
    usagesExtraLabel: 'Gouvernance et traçabilité',
    advantages: [
      { lead: 'Synchronisation totale :', text: 'mails, agendas, contacts et salles sont identiques sur tous vos écrans.' },
      { lead: 'Outils d’équipe natifs :', text: 'boîtes partagées et délégations évitent de se prêter des mots de passe.' },
      { lead: 'Écosystème Outlook/Teams :', text: 'intégration immédiate avec Office, Teams et Active Directory.' },
      { lead: 'Robustesse éprouvée :', text: 'adapté de la PME de 5 personnes aux groupes de 100 000 comptes.' },
    ],
    limits: [
      { lead: 'Cible prioritaire d’attaques :', text: '90 % des cyberattaques démarrent par un e-mail de phishing reçu.' },
      { lead: 'Réputation domaine sensible :', text: 'sans SPF/DKIM/DMARC, vos mails légitimes finissent en spam chez les clients.' },
      { lead: 'Maintenance On-Prem lourde :', text: 'un Exchange local non patché rapidement est très exposé sur Internet.' },
      { lead: 'Surcharge d’information :', text: 'le mail reste souvent utilisé à tort pour de la discussion rapide ou du gros stockage.' },
    ],
    goodPractices: [
      { id: 'spf', label: 'Publier et vérifier les enregistrements DNS SPF, DKIM et DMARC du domaine' },
      { id: 'mfa', label: 'Couper les vieux accès POP/IMAP sans MFA et imposer OAuth2 + MFA' },
      { id: 'shared', label: 'Utiliser des boîtes partagées à droits individuels plutôt qu’un compte générique partagé' },
      { id: 'bak', label: 'Conserver une sauvegarde externe régulière des boîtes critiques (y compris en Cloud)' },
    ],
  },

  pk: {
    moduleId: 'pk',
    title: 'La PKI et les certificats dans leurs grandes lignes',
    intro:
      'La PKI (Infrastructure à Clés Publiques) est le système mondial de cartes d’identité numériques et de cadenas cryptographiques : elle permet de vérifier avec certitude à qui on parle sur un réseau et de chiffrer les échanges pour que personne ne puisse les espionner.',
    eras: [
      {
        id: 'clear',
        period: '1989 – 1994',
        eraLabel: 'Web HTTP en clair',
        title: 'Les débuts d’Internet sans cadenas ni chiffrement',
        subtitle: 'Mots de passe et numéros de carte circulaient lisibles sur le réseau',
        summary:
          'Aux origines du Web, tout passait en clair (HTTP, Telnet, FTP) : n’importe quel équipement sur le chemin pouvait lire ou modifier les pages et capturer les identifiants.',
        takeaway: 'Impossible de faire du commerce en ligne ou du télétravail sécurisé sans chiffrement fiable.',
      },
      {
        id: 'ssl',
        period: '1995 – 2013',
        eraLabel: 'SSL/TLS & Autorités (CA)',
        title: 'L’invention du cadenas HTTPS et des Autorités de Certification',
        subtitle: 'La cryptographie asymétrique résout le partage de secrets à distance',
        summary:
          'Grâce aux paires clé publique / clé privée et aux Autorités de Certification (CA) reconnues par les navigateurs, deux inconnus peuvent prouver leur identité et créer un tunnel chiffré TLS.',
        takeaway: 'Les certificats étaient alors chers et réservés aux pages de paiement ou de connexion.',
      },
      {
        id: 'letsencrypt',
        period: '2014 – 2020',
        eraLabel: 'HTTPS généralisé & ACME',
        title: 'Le chiffrement devient gratuit, automatisé et universel',
        subtitle: 'Plus de 95 % du Web passe en HTTPS grâce au renouvellement automatique',
        summary:
          'L’arrivée de Let’s Encrypt et du protocole automatique ACME supprime le coût et les oublis manuels sur Internet, tandis que les entreprises déploient des PKI internes (ADCS) pour leurs serveurs et Wi-Fi.',
        takeaway: 'Aujourd’hui, un site sans certificat valide déclenche immédiatement un écran d’alerte rouge.',
      },
      {
        id: 'pqc',
        period: '2021 – Aujourd’hui',
        eraLabel: 'Certificats courts & Post-Quantique',
        title: 'Automatisation totale, durée de vie courte et cryptographie future',
        subtitle: 'Des certificats renouvelés toutes les semaines et résistants aux futurs ordinateurs',
        summary:
          'Pour limiter les risques si une clé fuit, les navigateurs raccourcissent la durée des certificats (vers 47–90 jours) imposant l’automatisation, et intègrent les premiers algorithmes post-quantiques.',
        takeaway: 'La gestion manuelle dans un fichier Excel est définitivement révolue : il faut automatiser.',
      },
    ],
    comparisonLabel: 'Comprendre la paire de clés d’un certificat :',
    comparisons: [
      {
        id: 'pub',
        label: 'Clé publique (Le cadenas ouvert)',
        boldLead: 'Clé publique (dans le certificat X.509) :',
        description:
          'distribuée à tout le monde. Elle permet à vos correspondants de vérifier votre signature ou de chiffrer un message que VOUS seul pourrez lire.',
      },
      {
        id: 'priv',
        label: 'Clé privée (La clé secrète)',
        boldLead: 'Clé privée (secrète sur le serveur) :',
        description:
          'ne quitte JAMAIS le serveur ou la carte à puce. Elle seule permet de déchiffrer ce qui a été envoyé et de prouver votre identité devant un tiers.',
      },
    ],
    setups: [
      {
        id: 'site',
        icon: 'personal',
        label: 'Certificat de serveur (HTTPS / TLS)',
        tagline: 'Le passeport numérique d’un site web, d’un portail VPN ou d’une API',
        scope: 'Serveurs web, pare-feux, Expressway, Exchange, CUCM',
        elements: [
          'Identité vérifiée via le champ SAN (Subject Alternative Name : liste exacte des noms DNS)',
          'Validité limitée dans le temps (dates de début et d’expiration)',
          'Chaîne complète reliant le serveur à une Autorité de Certification de confiance',
        ],
        infra: 'Noms DNS internes/externes alignés exactement sur les noms inscrits dans le champ SAN',
        software: 'Renouvellement automatique (ACME / SCEP) avant expiration pour éviter la panne nocturne',
      },
      {
        id: 'ca',
        icon: 'office',
        label: 'PKI interne d’entreprise (CA)',
        tagline: 'Votre propre mairie délivrant des certificats privés en interne',
        scope: 'Réseaux d’entreprise (ADCS, HashiCorp Vault, EJBCA)',
        elements: [
          'CA Racine (Root CA) gardée éteinte dans un coffre numérique ultra-protégé',
          'CA Émettrice (Subordinate CA) en ligne signant les demandes des serveurs et PC',
          'Liste de révocation (CRL / OCSP) pour invalider immédiatement un certificat volé',
        ],
        infra: 'Certificat Racine distribué automatiquement sur tous les PC de l’entreprise par GPO/MDM',
        software: 'Modèles (Templates) séparant certificats Web, Postes Wi-Fi, Signatures et Code',
      },
      {
        id: 'hw',
        icon: 'enterprise',
        label: 'Cartes à puce, TPM & HSM',
        tagline: 'Coffres matériels empêchant physiquement d’extraire une clé privée',
        scope: 'Autorités critiques, badges d’accès, PC sécurisés et signature',
        elements: [
          'Puce TPM soudée dans chaque PC stockant le certificat d’appareil Windows Hello / 802.1X',
          'Badge à puce ou clé USB FIDO2/PKI pour authentifier les administrateurs',
          'Boîtier HSM (Hardware Security Module) protégeant les clés maîtresses en datacenter',
        ],
        infra: 'Double contrôle physique et sauvegarde sécurisée des clés d’autorité',
        software: 'Inventaire centralisé supervisant 100 % des dates d’expiration du SI',
      },
    ],
    setupLabels: {
      elements: 'Contenu & rôle',
      infra: 'Confiance & déploiement',
      software: 'Cycle de vie',
    },
    usages: [
      {
        id: 'https',
        icon: 'daily',
        label: 'Web HTTPS & API',
        headline: 'Empêcher l’écoute et l’usurpation de vos sites et portails',
        examples: [
          'Le cadenas du navigateur prouve que vous êtes bien sur votre vraie banque ou intranet',
          'Chiffrement des formulaires, mots de passe et jetons de session en transit',
          'Authentification mutuelle (mTLS) entre deux serveurs qui se vérifient chacun leur certificat',
        ],
        extras: 'Sans champ SAN valide, Chrome, Edge et Firefox affichent une erreur bloquante.',
      },
      {
        id: 'auth',
        icon: 'infra',
        label: 'Wi-Fi, VPN & Téléphonie',
        headline: 'Authentifier appareils et serveurs sans mot de passe vulnérable',
        examples: [
          'Un PC d’entreprise rejoint le Wi-Fi 802.1X automatiquement grâce à son certificat machine',
          'Expressway-E et CUCM sécurisent les appels SIP/TLS et MRA des télétravailleurs',
          'Le VPN vérifie un certificat poste en plus du compte utilisateur',
        ],
        extras: 'Un appareil personnel inconnu sans certificat valide reste bloqué hors du réseau interne.',
      },
      {
        id: 'sign',
        icon: 'work',
        label: 'Signature e-mails & documents',
        headline: 'Prouver l’auteur d’un contrat PDF, d’un e-mail ou d’un logiciel',
        examples: [
          'Signature électronique S/MIME garantissant qu’un ordre de virement vient bien du DAF',
          'Signature de code (Code Signing) prouvant qu’un logiciel/script n’a pas été piraté',
          'Horodatage prouvant la date exacte de signature même des années plus tard',
        ],
        extras: 'La moindre virgule modifiée après signature casse immédiatement le sceau mathématique.',
      },
      {
        id: 'auto',
        icon: 'edu',
        label: 'IoT & Industrie',
        headline: 'Identifier des milliers de capteurs et bornes de façon autonome',
        examples: [
          'Chaque capteur ou téléphone IP reçoit son propre certificat à l’usine ou au premier démarrage',
          'Révocation instantanée d’une caméra ou borne volée dans la CRL/OCSP',
          'Mises à jour logicielles vérifiées par signature avant installation sur l’appareil',
        ],
        extras: 'Évite les mots de passe identiques gravés en dur dans des milliers d’appareils.',
      },
    ],
    usagesExtraLabel: 'Garanties cryptographiques',
    advantages: [
      { lead: 'Preuve d’identité :', text: 'garantit que le serveur ou l’expéditeur est bien celui qu’il prétend être.' },
      { lead: 'Confidentialité :', text: 'rend les données illisibles sur les réseaux Wi-Fi publics et Internet.' },
      { lead: 'Intégrité :', text: 'détecte instantanément toute modification d’un fichier ou paquet signé.' },
      { lead: 'Échelle mondiale :', text: 'repose sur une hiérarchie de confiance reconnue par tous les navigateurs.' },
    ],
    limits: [
      { lead: 'Panne d’expiration :', text: 'un certificat expiré à 2 h du matin bloque d’un coup VPN, mail ou site web.' },
      { lead: 'Vol de clé privée :', text: 'si la clé privée fuite sans mot de passe ni révocation, l’usurpation devient possible.' },
      { lead: 'Erreurs de configuration :', text: 'oubli de certificat intermédiaire, mauvais SAN ou horloge déréglée.' },
      { lead: 'Complexité d’une CA interne :', text: 'une PKI mal administrée ou sans CRL accessible crée des blocages imprévisibles.' },
    ],
    goodPractices: [
      { id: 'priv', label: 'Ne jamais partager ni exposer une clé privée ; la protéger dans un magasin sécurisé' },
      { id: 'san', label: 'Toujours renseigner tous les noms DNS utilisés dans le champ SAN (plus seulement le CN)' },
      { id: 'alert', label: 'Superviser les dates d’expiration (alertes à J-30 / J-15) et automatiser le renouvellement' },
      { id: 'revoke', label: 'Révoquer immédiatement tout certificat dont le serveur ou poste a été compromis' },
    ],
  },

  wb: {
    moduleId: 'wb',
    title: 'Le système Windows dans ses grandes lignes',
    intro:
      'Microsoft Windows est le système d’exploitation majoritaire sur les postes de travail en entreprise (Windows 10/11) et très répandu côté serveurs (Windows Server) : il sert de chef d’orchestre entre le matériel, vos fichiers, la sécurité et vos logiciels métiers.',
    eras: [
      {
        id: 'dos',
        period: '1981 – 1994',
        eraLabel: 'MS-DOS & Windows 3.1',
        title: 'De la ligne de commande texte aux premières fenêtres graphiques',
        subtitle: 'Un seul utilisateur par PC, sans vraie isolation mémoire ni sécurité',
        summary:
          'MS-DOS lançait un programme à la fois en tapant des commandes. Windows 3.x ajoute la souris et les fenêtres mais reste fragile : un logiciel qui plante bloque tout le PC.',
        takeaway: 'Poses les bases de l’interface familière (fenêtres, icônes, menus) mais pas encore conçu pour l’entreprise.',
      },
      {
        id: 'nt',
        period: '1995 – 2008',
        eraLabel: 'Windows 95/XP & Noyau NT',
        title: 'L’interface Démarrer et la stabilité du noyau professionnel NT',
        subtitle: 'Multitâche réel, droits NTFS sur les fichiers et intégration Active Directory',
        summary:
          'Windows 95 popularise le bouton Démarrer, puis Windows 2000 et XP réunissent tout le monde sur le solide noyau NT : comptes utilisateurs séparés, permissions NTFS et prise réseau native.',
        takeaway: 'Windows XP reste célèbre pour avoir équipé les bureaux du monde entier pendant plus de 10 ans.',
      },
      {
        id: 'w710',
        period: '2009 – 2019',
        eraLabel: 'Windows 7, 10 & PowerShell',
        title: 'Automatisation en PowerShell, sécurité UAC et chiffrement BitLocker',
        subtitle: 'Windows devient administrable à grande échelle par script et mise à jour continue',
        summary:
          'Windows 7 puis Windows 10 introduisent le contrôle de compte utilisateur (UAC), PowerShell pour tout automatiser en ligne de commande et le chiffrement complet du disque (BitLocker).',
        takeaway: 'On sépare enfin l’usage quotidien (compte standard) des tâches d’administration (élévation).',
      },
      {
        id: 'w11',
        period: '2020 – Aujourd’hui',
        eraLabel: 'Windows 11, TPM & Intune',
        title: 'Sécurité matérielle obligatoire (TPM 2.0) et déploiement 100 % Cloud',
        subtitle: 'Un PC neuf livré chez un télétravailleur se configure seul via Autopilot',
        summary:
          'Windows 11 exige une puce de sécurité TPM 2.0, s’administre depuis Internet avec Intune/Autopilot sans même toucher le réseau local, et intègre Defender EDR + WSL pour exécuter Linux nativement.',
        takeaway: 'Le poste Windows moderne est chiffré, géré à distance et prêt pour le travail hybride.',
      },
    ],
    comparisonLabel: 'Comparer les deux éditions de Windows :',
    comparisons: [
      {
        id: 'client',
        label: 'Windows 10 / 11 Pro (Poste)',
        boldLead: 'Poste de travail utilisateur :',
        description:
          'optimisé pour l’interface graphique, les applis bureautiques, la mobilité, BitLocker et la jonction à un domaine Active Directory ou Entra ID.',
      },
      {
        id: 'server',
        label: 'Windows Server (Datacenter)',
        boldLead: 'Serveur d’infrastructure :',
        description:
          'conçu pour tourner 24 h/24 en salle serveur (sans écran si mode Core) et fournir Active Directory, DNS, DHCP, partages fichiers et virtualisation Hyper-V.',
      },
    ],
    setups: [
      {
        id: 'laptop',
        icon: 'personal',
        label: 'Poste de travail Windows 11',
        tagline: 'L’environnement quotidien du collaborateur au bureau ou à distance',
        scope: 'PC portables, stations fixes et tablettes professionnelles',
        elements: [
          'Système de fichiers NTFS gérant droits fins par utilisateur et compression',
          'Chiffrement complet du disque (BitLocker) lié à la puce TPM 2.0',
          'Antivirus et pare-feu Windows Defender intégrés nativement',
        ],
        infra: 'Compte utilisateur standard (jamais Administrateur local au quotidien)',
        software: 'Applications Win32/MSIX, navigateur et outils de gestion à distance',
      },
      {
        id: 'server',
        icon: 'office',
        label: 'Windows Server & Hyper-V',
        tagline: 'Héberger les services centraux et machines virtuelles de l’entreprise',
        scope: 'Baies internes ou machines virtuelles Cloud Azure/AWS',
        elements: [
          'Rôles AD DS, DNS, DHCP, Serveur de fichiers (SMB) et Serveur d’impression',
          'Hyperviseur Hyper-V faisant tourner plusieurs serveurs isolés sur un seul matériel',
          'Observateur d’événements centralisant journaux Système, Sécurité et Applications',
        ],
        infra: 'Redondance matérielle (RAID, double alimentation) et sauvegardes régulières',
        software: 'Administration avancée en PowerShell et Windows Admin Center',
      },
      {
        id: 'mdm',
        icon: 'enterprise',
        label: 'Parc géré (AD / Intune / VDI)',
        tagline: 'Déployer, sécuriser et dépanner des milliers de PC à distance',
        scope: 'Entreprises moyennes à grands groupes multi-sites',
        elements: [
          'Déploiement sans image manuelle via Windows Autopilot + Microsoft Intune',
          'Distribution automatique des correctifs Windows Update (WSUS / WUfB)',
          'Bureaux virtuels (AVD / Citrix) accessibles depuis n’importe quel poste léger',
        ],
        infra: 'Conformité vérifiée avant d’autoriser l’accès aux e-mails ou au VPN',
        software: 'Inventaire logiciel, télédistribution et effacement à distance en cas de vol',
      },
    ],
    setupLabels: {
      elements: 'Architecture système',
      infra: 'Sécurité & résilience',
      software: 'Exploitation & outils',
    },
    usages: [
      {
        id: 'office',
        icon: 'work',
        label: 'Bureautique & Métiers',
        headline: 'Exécuter le plus large catalogue mondial de logiciels professionnels',
        examples: [
          'Suite Office, logiciels de comptabilité, CAO/DAO, ERP et outils industriels',
          'Compatibilité étendue avec imprimantes, scanners, lecteurs de carte et accessoires USB',
          'Environnement familier réduisant le besoin de formation initiale des équipes',
        ],
        extras: 'Support long terme (LTSC / canaux Entreprise) garantissant la stabilité des applis.',
      },
      {
        id: 'admin',
        icon: 'infra',
        label: 'Administration & Dépannage',
        headline: 'Diagnostiquer rapidement réseau, services, disque et processus',
        examples: [
          'Gestionnaire des tâches et Moniteur de ressources pour repérer un processus bloquant',
          'Commandes réseau intégrées : ipconfig, ping, tracert, nslookup, Test-NetConnection',
          'Observateur d’événements pour comprendre la cause d’un crash ou d’un refus d’accès',
        ],
        extras: 'Scripts PowerShell automatisant inventaires, sauvegardes et créations de comptes.',
      },
      {
        id: 'dev',
        icon: 'daily',
        label: 'Développement & Hybridation',
        headline: 'Travailler aussi bien avec des outils Windows que Linux',
        examples: [
          'WSL 2 (Windows Subsystem for Linux) faisant tourner Ubuntu directement dans Windows',
          'Terminal moderne multi-onglets réunissant PowerShell, CMD et Bash Linux',
          'Conteneurs Docker Desktop pour tester les applications comme en production',
        ],
        extras: 'Permet aux équipes IT et développeurs d’utiliser un seul PC polyvalent.',
      },
      {
        id: 'edu',
        icon: 'edu',
        label: 'Salles publiques & Écoles',
        headline: 'Verrouiller les postes en libre-service contre les erreurs et virus',
        examples: [
          'Profils utilisateurs nettoyés automatiquement ou redirigés vers le serveur',
          'Blocage des logiciels non autorisés via AppLocker et désactivation des ports USB',
          'Mode Kiosque n’affichant qu’une seule application sur une borne d’accueil',
        ],
        extras: 'Clé de récupération BitLocker sauvegardée automatiquement dans AD/Entra ID.',
      },
    ],
    usagesExtraLabel: 'Réflexes support & sécurité',
    advantages: [
      { lead: 'Compatibilité immense :', text: 'quasi 100 % des logiciels métiers et périphériques existent sous Windows.' },
      { lead: 'Gestion d’entreprise :', text: 'AD, GPO, Intune et PowerShell offrent un contrôle très fin du parc.' },
      { lead: 'Prise en main immédiate :', text: 'interface connue de la majorité des collaborateurs dès le premier jour.' },
      { lead: 'Sécurité intégrée :', text: 'BitLocker, Defender et TPM forment un socle très solide s’ils sont activés.' },
    ],
    limits: [
      { lead: 'Cible fréquente :', text: 'sa popularité en fait la cible principale des rançongiciels et malwares.' },
      { lead: 'Mises à jour & redémarrages :', text: 'le Patch Tuesday mensuel impose des redémarrages planifiés.' },
      { lead: 'Coût des licences :', text: 'licences postes, serveurs et accès clients (CAL) à budgéter.' },
      { lead: 'Poids système :', text: 'plus gourmand en RAM et disque qu’un serveur Linux minimaliste.' },
    ],
    goodPractices: [
      { id: 'noadm', label: 'Ne jamais laisser l’utilisateur travailler au quotidien avec les droits Administrateur' },
      { id: 'bitlocker', label: 'Chiffrer tous les PC portables avec BitLocker et sauvegarder la clé dans AD/Intune' },
      { id: 'patch', label: 'Déployer les mises à jour de sécurité Windows tous les mois sans accumuler de retard' },
      { id: 'backup', label: 'Vérifier régulièrement le démarrage des sauvegardes et les alertes Windows Defender' },
    ],
  },

  lb: {
    moduleId: 'lb',
    title: 'Le système Linux dans ses grandes lignes',
    intro:
      'Linux est un système d’exploitation libre, ouvert, ultra-stable et modulaire : discret sur les PC de bureau, il fait tourner l’immense majorité des serveurs Web, du Cloud mondial, des téléphones Android, des box Internet et des conteneurs.',
    eras: [
      {
        id: 'unix',
        period: '1969 – 1990',
        eraLabel: 'Unix & Projet GNU',
        title: 'La philosophie Unix et les outils libres GNU',
        subtitle: '« Tout est fichier » et de petits outils combinables en ligne de commande',
        summary:
          'Dans les années 1970, Unix pose les bases des systèmes modernes (droits stricts, arborescence unique, multitâche). Richard Stallman lance ensuite GNU pour créer des logiciels entièrement libres.',
        takeaway: 'Linux reprend directement l’héritage robuste et clair d’Unix.',
      },
      {
        id: 'kernel',
        period: '1991 – 2003',
        eraLabel: 'Noyau Linux & Distributions',
        title: 'Linus Torvalds crée le noyau Linux et les distributions apparaissent',
        subtitle: 'Debian, Red Hat, Slackware : chacun assemble son système complet',
        summary:
          'En 1991, un étudiant finlandais partage le code source d’un noyau libre sur Internet. Des milliers de développeurs collaborent et créent des distributions prêtes à installer avec gestionnaire de paquets.',
        takeaway: 'Installer ou mettre à jour des centaines de logiciels devient une seule commande (`apt` / `dnf`).',
      },
      {
        id: 'web',
        period: '2004 – 2013',
        eraLabel: 'Serveurs Web, Ubuntu & Android',
        title: 'Linux conquiert les datacenters Web, les smartphones et le grand public',
        subtitle: 'Apache/Nginx + MySQL + PHP/Python propulsent le Web mondial',
        summary:
          'Ubuntu rend Linux accessible sur PC, Google bâtit Android sur le noyau Linux, et les géants du Web abandonnent les serveurs coûteux pour des grappes Linux rapides et gratuites.',
        takeaway: 'Plus de 90 % des serveurs publics sur Internet s’appuient désormais sur Linux.',
      },
      {
        id: 'cloud',
        period: '2014 – Aujourd’hui',
        eraLabel: 'Docker, Kubernetes & Cloud',
        title: 'Le socle universel des conteneurs, de l’IA et de l’embarqué',
        subtitle: 'Léger, automatisable par code et présent partout sans interface graphique',
        summary:
          'Docker et Kubernetes exploitent directement les fonctions d’isolation du noyau Linux (namespaces, cgroups). Des supercalculateurs d’IA aux objets IoT et pare-feux, Linux est devenu incontournable.',
        takeaway: 'Maîtriser les bases du terminal Linux ouvre les portes du réseau, de la cyber et du Cloud.',
      },
    ],
    comparisonLabel: 'Comprendre la notion de « Distribution » :',
    comparisons: [
      {
        id: 'deb',
        label: 'Famille Debian / Ubuntu',
        boldLead: 'Basées sur paquets .deb (`apt`) :',
        description:
          'très populaires sur serveurs Web, Cloud, labos et postes de travail (Ubuntu LTS, Debian stable). Commandes `apt update && apt upgrade`.',
      },
      {
        id: 'rhel',
        label: 'Famille Red Hat / Alma / Rocky',
        boldLead: 'Basées sur paquets .rpm (`dnf`) :',
        description:
          'très répandues dans les grandes entreprises et banques pour leur support long terme (10 ans) et leur sécurité SELinux renforcée.',
      },
    ],
    setups: [
      {
        id: 'cli',
        icon: 'personal',
        label: 'Poste Linux & Terminal Shell',
        tagline: 'Un poste fluide ou un accès à distance sécurisé en SSH',
        scope: 'Postes développeurs/admin, WSL sous Windows ou postes légers',
        elements: [
          'Interface graphique au choix (GNOME, KDE) ou terminal pur ultra-rapide (Bash/Zsh)',
          'Connexion distante chiffrée via SSH (port 22) authentifiée par clé publique/privée',
          'Séparation nette entre utilisateur normal et droit ponctuel `sudo` pour administrer',
        ],
        infra: 'Fonctionne même sur du matériel modeste avec 512 Mo à 2 Go de RAM en mode serveur',
        software: 'Arborescence unique `/` (`/etc` configs, `/var/log` journaux, `/home` utilisateurs)',
      },
      {
        id: 'srv',
        icon: 'office',
        label: 'Serveur Linux sans interface (Headless)',
        tagline: 'Zéro perte de ressources : géré 100 % par SSH et services systemd',
        scope: 'Serveurs Web, bases de données, proxy, DNS/DHCP et pare-feux',
        elements: [
          'Pilotage des services par `systemctl` (`status`, `restart`, `enable`)',
          'Gestion des droits sur chaque fichier (`chmod` / `chown` : propriétaire, groupe, autres)',
          'Pare-feu local (`ufw` / `nftables`) et protection anti-brute-force (`fail2ban`)',
        ],
        infra: 'Redémarre rarement : la plupart des mises à jour s’appliquent sans reboot complet',
        software: 'Dépôts officiels signés installant et mettant à jour tout le système en une commande',
      },
      {
        id: 'cont',
        icon: 'enterprise',
        label: 'Conteneurs, Cloud & Embarqué',
        tagline: 'Des micro-systèmes Linux isolés démarrant en moins d’une seconde',
        scope: 'Clusters Kubernetes, passerelles IoT, routeurs, supercalculateurs',
        elements: [
          'Conteneurs Docker / Podman partageant le noyau Linux tout en isolant chaque appli',
          'Images légères (Alpine, Debian Slim) déployées à l’identique du PC au Cloud',
          'Automatisation complète par scripts Bash, Ansible ou Terraform',
        ],
        infra: 'Fait tourner 100 % des 500 plus puissants supercalculateurs du monde',
        software: 'Code source ouvert auditable par toute la communauté sécurité mondiale',
      },
    ],
    setupLabels: {
      elements: 'Mécanismes fondamentaux',
      infra: 'Performance & portée',
      software: 'Administration & paquets',
    },
    usages: [
      {
        id: 'web',
        icon: 'work',
        label: 'Serveurs Web & Bases',
        headline: 'Propulser sites Internet, API et bases de données critiques',
        examples: [
          'Serveurs web Nginx/Apache et bases PostgreSQL, MariaDB ou Redis',
          'Infrastructure DNS (BIND), messagerie Postfix et serveurs de fichiers Samba/NFS',
          'Fonctionnement stable pendant des mois sans ralentissement ni redémarrage',
        ],
        extras: 'Journaux clairs dans `/var/log` et consultation directe via `journalctl`.',
      },
      {
        id: 'cloud',
        icon: 'infra',
        label: 'Cloud, DevOps & IA',
        headline: 'Automatiser le déploiement d’applications à grande échelle',
        examples: [
          'Conteneurs Docker et orchestrateur Kubernetes gérant des milliers de services',
          'Pipelines d’intégration continue et serveurs GPU d’entraînement d’IA',
          'Déploiement reproductible via Ansible sans jamais cliquer dans des assistants',
        ],
        extras: 'Tout se configure en fichiers texte propres faciles à versionner dans Git.',
      },
      {
        id: 'net',
        icon: 'daily',
        label: 'Réseaux & Cybersécurité',
        headline: 'Outiller les routeurs, sondes de détection et tests d’audit',
        examples: [
          'Box Internet, routeurs, NAS et pare-feux basés sur un noyau Linux embarqué',
          'Analyse réseau en direct avec `tcpdump`, `ss`, `ip addr`, `dig` et `curl`',
          'Distributions dédiées à l’audit de sécurité ou au dépannage sur clé USB Live',
        ],
        extras: 'Permet de réparer ou récupérer des données même quand un autre OS ne démarre plus.',
      },
      {
        id: 'edu',
        icon: 'edu',
        label: 'Éducation, Science & IoT',
        headline: 'Apprendre l’informatique en profondeur et programmer sur Raspberry Pi',
        examples: [
          'Nano-ordinateurs Raspberry Pi pilotant capteurs, domotique ou robots',
          'Travaux pratiques de systèmes, compilation C/Python et réseau sans coût de licence',
          'Redonner une seconde vie fluide à d’anciens ordinateurs grâce aux variantes légères',
        ],
        extras: 'Documentation intégrée accessible instantanément hors-ligne via la commande `man`.',
      },
    ],
    usagesExtraLabel: 'Outils natifs indispensables',
    advantages: [
      { lead: 'Gratuit & Open Source :', text: 'aucun coût de licence et transparence totale du code source.' },
      { lead: 'Ultra-léger & stable :', text: 'tient dans quelques mégaoctets et fonctionne des années sans dégradation.' },
      { lead: 'Sécurité par design :', text: 'droits stricts, isolation des processus et mises à jour rapides par dépôts.' },
      { lead: 'Automatisation reine :', text: 'tout est fichier texte et commande scriptable à l’infini.' },
    ],
    limits: [
      { lead: 'Courbe d’apprentissage :', text: 'le terminal et les commandes demandent un temps d’adaptation au début.' },
      { lead: 'Logiciels grand public :', text: 'quelques suites propriétaires (Adobe, macros Office) n’existent pas nativement.' },
      { lead: 'Variété des distributions :', text: 'les commandes ou chemins diffèrent légèrement entre Debian, RHEL et Alpine.' },
      { lead: 'Attention aux fautes :', text: 'en `root` ou `sudo`, une commande mal tapée s’exécute sans filet de sécurité.' },
    ],
    goodPractices: [
      { id: 'sudo', label: 'Ne jamais travailler en permanence sous `root` ; utiliser `sudo` au besoin' },
      { id: 'ssh', label: 'Remplacer le mot de passe SSH par des clés cryptographiques et bloquer root en SSH' },
      { id: 'chmod', label: 'Éviter le dangereux `chmod 777` et donner uniquement les droits stricts nécessaires' },
      { id: 'upd', label: 'Mettre à jour régulièrement les paquets via les dépôts officiels (`apt` / `dnf`)' },
    ],
  },

  cy0: {
    moduleId: 'cy0',
    title: 'La cybersécurité dans ses grandes lignes',
    intro:
      'La cybersécurité vise à protéger les données, les appareils et l’activité d’une organisation contre le vol, la falsification et le blocage malveillant, tout en garantissant la continuité du travail même en cas d’incident.',
    eras: [
      {
        id: 'virus',
        period: '1986 – 1999',
        eraLabel: 'Disquettes & Antivirus',
        title: 'Des premiers virus de disquettes à l’antivirus de base',
        subtitle: 'Des farces ou programmes isolés avant la généralisation d’Internet',
        summary:
          'Les premiers virus se propageaient lentement de PC en PC par disquette. La réponse était simple : installer un antivirus à signatures sur chaque machine.',
        takeaway: 'À l’époque, peu d’entreprises considéraient le piratage comme un risque vital.',
      },
      {
        id: 'worms',
        period: '2000 – 2012',
        eraLabel: 'Vers réseau & Pare-feux',
        title: 'Attaques automatisées par Internet et défense périmétrique',
        subtitle: 'On protège le bâtiment comme un château fort entouré d’un mur',
        summary:
          'Avec l’Internet permanent, des vers infectent des millions de machines en quelques heures. Les entreprises placent un pare-feu à la frontière entre le « dedans sûr » et « l’extérieur dangereux ».',
        takeaway: 'Limite du château fort : si un pirate entre par un mail ou une clé USB, tout l’intérieur est ouvert.',
      },
      {
        id: 'ransom',
        period: '2013 – 2019',
        eraLabel: 'Rançongiciels & RGPD',
        title: 'Industrialisation de la cybercriminalité et lois européennes',
        subtitle: 'Les pirates chiffrent des hôpitaux ou usines entiers contre rançon',
        summary:
          'La cybercriminalité devient une industrie organisée (Ransomware-as-a-Service). L’Europe adopte le RGPD (amendes lourdes en cas de fuite de données personnelles et notification sous 72 h).',
        takeaway: 'La cybersécurité passe de simple sujet informatique à risque financier et juridique majeur.',
      },
      {
        id: 'zerotrust',
        period: '2020 – Aujourd’hui',
        eraLabel: 'Zero Trust, EDR & NIS2',
        title: '« Ne jamais faire confiance, toujours vérifier » et résilience active',
        subtitle: 'MFA partout, surveillance comportementale EDR/SOC et sauvegardes immuables',
        summary:
          'Avec le télétravail et le Cloud, il n’y a plus de frontière fixe. Le modèle Zero Trust vérifie chaque identité et appareil en continu, tandis que les sauvegardes déconnectées assurent le redémarrage.',
        takeaway: 'La question n’est plus « si » une tentative aura lieu, mais à quelle vitesse on la détecte et on repart.',
      },
    ],
    comparisonLabel: 'Comprendre la règle d’or CIA + Continuité :',
    comparisons: [
      {
        id: 'cia',
        label: 'Les 3 piliers (CIA)',
        boldLead: 'Confidentialité, Intégrité, Disponibilité :',
        description:
          'garder les secrets privés (C), garantir que rien n’a été truqué en cachette (I) et maintenir les services utilisables 24 h/24 (D).',
      },
      {
        id: 'pca',
        label: 'Prévention vs Résilience (PCA/PRA)',
        boldLead: 'Prévenir ET savoir redémarrer :',
        description:
          'un pare-feu réduit les risques (prévention), mais le Plan de Continuité (PCA) et de Reprise (PRA) sauvent l’entreprise si une attaque passe.',
      },
    ],
    setups: [
      {
        id: 'user',
        icon: 'personal',
        label: 'Poste & Utilisateur protégé',
        tagline: 'La première ligne de défense au quotidien',
        scope: 'Chaque collaborateur au bureau ou en télétravail',
        elements: [
          'Mots de passe uniques longs gérés dans un coffre-fort + Double Authentification (MFA)',
          'Agent EDR surveillant les comportements suspects (bien plus puissant qu’un vieil antivirus)',
          'Chiffrement complet du disque en cas de perte ou vol de l’ordinateur dans le train',
        ],
        infra: 'Mises à jour système et navigateur appliquées dès leur sortie',
        software: 'Sensibilisation continue pour reconnaître les e-mails de phishing et faux appels',
      },
      {
        id: 'infra',
        icon: 'office',
        label: 'Réseau cloisonné & Sauvegardes 3-2-1',
        tagline: 'Empêcher un incident isolé de paralyser toute l’entreprise',
        scope: 'Serveurs internes, switchs, NAS et accès distants',
        elements: [
          'Segmentation réseau : si un PC d’accueil est infecté, il ne peut pas toucher les serveurs',
          'Sauvegarde 3-2-1 dont 1 copie hors-ligne ou immuable (impossible à chiffrer par un ransomware)',
          'Principe du moindre privilège : chacun n’a accès qu’à ce dont il a besoin',
        ],
        infra: 'Tests réguliers de restauration réelle des sauvegardes (une sauvegarde non testée ne vaut rien)',
        software: 'Comptes d’administration séparés des comptes bureautiques quotidiens',
      },
      {
        id: 'soc',
        icon: 'enterprise',
        label: 'Supervision SOC, SIEM & Gestion de crise',
        tagline: 'Détecter en quelques minutes et réagir selon un plan préparé',
        scope: 'Organisations matures, OIV et entités soumises à NIS2',
        elements: [
          'SIEM centralisant tous les journaux (pare-feu, AD, Cloud, postes) pour corréler les alertes',
          'Équipe SOC (interne ou externalisée) veillant 24 h/24 sur les comportements anormaux',
          'Annuaire de crise papier, numéro du CERT/ANSSI et procédures d’isolement d’urgence',
        ],
        infra: 'Exercices de crise annuels simulant une panne ou une cyberattaque réelle',
        software: 'Audit régulier (tests d’intrusion, scan de vulnérabilités) et suivi des failles CVE',
      },
    ],
    setupLabels: {
      elements: 'Défenses essentielles',
      infra: 'Hygiène et résilience',
      software: 'Culture et pilotage',
    },
    usages: [
      {
        id: 'biz',
        icon: 'work',
        label: 'Continuité d’activité',
        headline: 'Éviter des semaines d’arrêt complet de l’entreprise',
        examples: [
          'Pouvoir facturer, expédier et payer les salaires même après une tentative de ransomware',
          'Limiter la propagation grâce au cloisonnement rapide d’un poste compromis',
          'Préserver la confiance des clients et partenaires commerciaux',
        ],
        extras: 'Une cyberattaque non préparée met en péril la survie même d’une PME.',
      },
      {
        id: 'law',
        icon: 'infra',
        label: 'Conformité RGPD & NIS2',
        headline: 'Respecter la loi et éviter sanctions financières et poursuites',
        examples: [
          'Protéger données personnelles, fiches de paie, dossiers médicaux et secrets industriels',
          'Notifier la CNIL sous 72 heures en cas de fuite avérée de données personnelles',
          'Prouver aux grands clients lors des appels d’offres que la sécurité est maîtrisée',
        ],
        extras: 'Journalisation claire prouvant ce qui s’est passé et quelles données ont été touchées.',
      },
      {
        id: 'human',
        icon: 'daily',
        label: 'Protection des personnes',
        headline: 'Protéger aussi les dirigeants, soignants et citoyens au quotidien',
        examples: [
          'Bloquer les fraudes au président (faux ordre de virement urgent par mail/téléphone)',
          'Maintenir opérationnels hôpitaux, réseaux d’eau, transports et énergie',
          'Éviter le chantage à la publication de dossiers confidentiels',
        ],
        extras: 'Double vérification par un autre canal (contre-appel) avant tout virement sensible.',
      },
      {
        id: 'edu',
        icon: 'edu',
        label: 'Culture commune d’équipe',
        headline: 'Transformer chaque employé en réflexe d’alerte bienveillant',
        examples: [
          'Campagnes bienveillantes d’entraînement au phishing sans culpabiliser',
          'Procédure simple en 1 clic pour signaler un e-mail douteux au support IT',
          'Réflexes applicables aussi à la maison (mots de passe, mises à jour, sauvegardes)',
        ],
        extras: 'Un salarié qui ose prévenir immédiatement après un clic douteux sauve souvent l’entreprise.',
      },
    ],
    usagesExtraLabel: 'Réflexes humains',
    advantages: [
      { lead: 'Survie et sérénité :', text: 'réduit drastiquement l’impact financier et l’arrêt d’activité.' },
      { lead: 'Atout commercial :', text: 'rassure clients, assureurs et partenaires sur votre sérieux.' },
      { lead: 'Maîtrise du SI :', text: 'impose de savoir exactement quels serveurs, comptes et flux existent.' },
      { lead: 'Conformité légale :', text: 'répond aux exigences RGPD, NIS2 et assurances cyber.' },
    ],
    limits: [
      { lead: 'Risque zéro impossible :', text: 'on réduit les risques, on ne peut jamais garantir 100 % d’inviolabilité.' },
      { lead: 'Équilibre ergonomie :', text: 'des règles trop bloquantes poussent les utilisateurs à les contourner.' },
      { lead: 'Course permanente :', text: 'les méthodes d’attaque (IA, deepfakes, failles 0-day) évoluent sans cesse.' },
      { lead: 'Facteur humain :', text: 'la fatigue, l’urgence ou la précipitation restent des failles exploitées.' },
    ],
    goodPractices: [
      { id: 'mfa', label: 'Activer la double authentification (MFA) sur TOUS les accès externes et messageries' },
      { id: '321', label: 'Appliquer la règle de sauvegarde 3-2-1 avec au moins 1 copie hors-ligne/immuable testée' },
      { id: 'patch', label: 'Mettre à jour rapidement les équipements exposés (VPN, pare-feux, serveurs web)' },
      { id: 'least', label: 'Appliquer le moindre privilège et séparer strictement les comptes Admin' },
    ],
  },

  cyb: {
    moduleId: 'cyb',
    title: 'Menaces et défenses de cybersécurité dans leurs grandes lignes',
    intro:
      'Pour se défendre efficacement, il faut d’abord comprendre comment attaquent les cybercriminels (phishing, rançongiciels, vol de mots de passe, failles logicielles) et comment chaque brique de protection bloque une étape de l’attaque.',
    eras: [
      {
        id: 'malware',
        period: 'Étape 1 · Accès initial',
        eraLabel: 'Phishing & Failles',
        title: 'Comment l’attaquant entre : hameçonnage ou serveur mal patché',
        subtitle: '9 attaques sur 10 commencent par un piège humain ou une porte ouverte',
        summary:
          'L’attaquant envoie un faux mail urgent (facture, colis, réinitialisation M365) pour voler un mot de passe ou faire ouvrir une pièce jointe piégée, ou scanne Internet à la recherche d’un VPN non mis à jour.',
        takeaway: 'Bloquer l’accès initial par MFA et mises à jour coupe déjà l’immense majorité des attaques.',
      },
      {
        id: 'lateral',
        period: 'Étape 2 · Déplacement',
        eraLabel: 'Vol de droits & Mouvement latéral',
        title: 'Prendre pied et remonter jusqu’aux comptes administrateurs',
        subtitle: 'L’attaquant cherche silencieusement à atteindre Active Directory',
        summary:
          'Une fois sur un premier PC, le pirate ne chiffre pas tout de suite : il fouille la mémoire, teste des mots de passe réutilisés, tente de piéger un admin et se déplace d’ordinateur en ordinateur pendant plusieurs jours.',
        takeaway: 'Le cloisonnement réseau et l’absence de droits admin locaux stoppent sa progression.',
      },
      {
        id: 'impact',
        period: 'Étape 3 · Impact',
        eraLabel: 'Exfiltration & Rançongiciel',
        title: 'Vol discret des données puis chiffrement généralisé de nuit',
        subtitle: 'Double extorsion : « paie pour déchiffrer ET pour éviter la fuite »',
        summary:
          'Avant de lancer le ransomware le week-end, les groupes copient discrètement les bases clients et contrats, détruisent les sauvegardes connectées au réseau puis bloquent tous les serveurs.',
        takeaway: 'D’où l’obligation absolue d’avoir une copie de sauvegarde déconnectée/immuable.',
      },
      {
        id: 'defense',
        period: 'Défense en profondeur',
        eraLabel: 'Couches successives',
        title: 'Multiplier les barrières pour qu’aucune faille unique ne suffise',
        subtitle: 'Si une couche cède, la suivante détecte et bloque l’intrus',
        summary:
          'On empile filtres anti-phishing, MFA, EDR sur les postes, cloisonnement VLAN, moindre privilège AD, chiffrement TLS et sauvegardes hors-ligne : chaque brique freine et déclenche une alerte.',
        takeaway: 'La défense en profondeur ne mise jamais tout sur un seul logiciel miracle.',
      },
    ],
    comparisonLabel: 'Distinguer deux notions clés :',
    comparisons: [
      {
        id: 'threat',
        label: 'Vulnérabilité vs Exploit',
        boldLead: 'Faille logicielle (CVE) :',
        description:
          'erreur de programmation dans un logiciel ouvrant une brèche ; le correctif éditeur (patch) referme la brèche avant qu’un pirate ne l’exploite.',
      },
      {
        id: 'auth',
        label: 'Mot de passe seul vs MFA',
        boldLead: 'Authentification multifacteur (MFA) :',
        description:
          'associer quelque chose que l’on sait (mot de passe) + quelque chose que l’on possède (application, clé FIDO2) bloque 99 % des vols de comptes.',
      },
    ],
    setups: [
      {
        id: 'identity',
        icon: 'personal',
        label: 'Bouclier Identité & Messagerie',
        tagline: 'Arrêter l’hameçonnage et le vol de session dès la porte d’entrée',
        scope: 'Comptes utilisateurs, boîtes mail et accès nomades',
        elements: [
          'Coffre-fort de mots de passe (Bitwarden, KeePass, 1Password) : 1 mot de passe unique par site',
          'MFA résistante au phishing (clé FIDO2 / Windows Hello / validation chiffrée)',
          'Filtrage e-mail antispam + SPF/DKIM/DMARC bloquant les faux expéditeurs',
        ],
        infra: 'Suppression des vieux protocoles sans MFA et révocation rapide des sessions suspectes',
        software: 'Blocage de l’exécution de macros Office inconnues et scripts suspects',
      },
      {
        id: 'endpoint',
        icon: 'office',
        label: 'Bouclier Postes & Réseau (EDR + NGFW)',
        tagline: 'Repérer les comportements anormaux et limiter les déplacements',
        scope: 'PC, serveurs, pare-feux et switchs',
        elements: [
          'EDR (Endpoint Detection & Response) isolant automatiquement un PC qui tente de chiffrer en masse',
          'Pare-feu NGFW + filtrage DNS bloquant les communications vers les serveurs pirates (C2)',
          'Cloisonnement VLAN et pare-feu local empêchant deux PC de bureau de s’attaquer entre eux',
        ],
        infra: 'Scans réguliers des ports exposés sur Internet pour fermer tout service inutile (RDP 3389 !)',
        software: 'Politique de correctifs rapide (surtout sur failles critiques exposées)',
      },
      {
        id: 'recovery',
        icon: 'enterprise',
        label: 'Bouclier Reprise & Réponse à incident',
        tagline: 'Savoir contenir l’attaque et reconstruire proprement',
        scope: 'Sauvegardes, annuaire et équipe IT',
        elements: [
          'Sauvegardes immuables / hors-ligne isolées avec identifiants distincts d’Active Directory',
          'Fiche réflexe d’urgence : ne PAS éteindre le PC infecté brutalement (préserver la RAM), débrancher le câble réseau / couper le Wi-Fi',
          'Plan de reconstruction prioritaire (DC Active Directory puis services vitaux)',
        ],
        infra: 'Comptes d’administration sauvegardes strictement séparés du réseau quotidien',
        software: 'Revue des journaux d’audit pour comprendre comment l’intrus est entré avant de rouvrir',
      },
    ],
    setupLabels: {
      elements: 'Mesures techniques',
      infra: 'Hygiène réseau',
      software: 'Réponse & procédures',
    },
    usages: [
      {
        id: 'phish',
        icon: 'work',
        label: 'Déjouer le phishing',
        headline: 'Repérer les indices d’un message ou site frauduleux avant de cliquer',
        examples: [
          'Vérifier l’adresse réelle de l’expéditeur et le vrai nom de domaine du lien',
          'Se méfier de l’urgence artificielle (« Votre compte expire dans 2 heures ! »)',
          'Ne jamais ouvrir une archive `.zip`/`.iso` ou activer les macros d’un inconnu',
        ],
        extras: 'En cas de doute, contacter l’expéditeur via un numéro connu, jamais en répondant au mail.',
      },
      {
        id: 'pwd',
        icon: 'daily',
        label: 'Gérer ses identifiants',
        headline: 'Éviter que la fuite d’un forum ne compromette toute l’entreprise',
        examples: [
          'Ne jamais réutiliser son mot de passe professionnel sur des sites marchands',
          'Utiliser des phrases de passe longues (14+ caractères) générées par gestionnaire',
          'Activer la MFA sur messagerie, VPN, réseaux sociaux et consoles d’administration',
        ],
        extras: 'Si un mot de passe est tapé sur un faux site, le changer partout et prévenir l’IT.',
      },
      {
        id: 'remote',
        icon: 'infra',
        label: 'Sécuriser l’accès distant',
        headline: 'Ne jamais exposer de bureaux à distance nus sur Internet',
        examples: [
          'Toujours passer par un VPN + MFA avant d’utiliser RDP (3389) ou SSH',
          'Éviter les Wi-Fi publics ouverts sans VPN chiffré ni vérification HTTPS',
          'Verrouiller systématiquement sa session (`Win + L`) dès qu’on quitte son écran',
        ],
        extras: 'RDP exposé directement sur Internet est l’une des 3 principales portes d’entrée des ransomwares.',
      },
      {
        id: 'crisis',
        icon: 'edu',
        label: 'Réagir en cas d’alerte',
        headline: 'Les premiers gestes qui sauvent des données en cas de doute',
        examples: [
          'Déconnecter immédiatement le PC du réseau (câble + Wi-Fi) s’il se comporte étrangement',
          'Alerter tout de suite l’équipe IT/SSI sans honte ni délai',
          'Conserver les preuves et messages reçus pour l’enquête technique',
        ],
        extras: 'Ne jamais payer une rançon sans avis spécialisé : cela ne garantit ni les clés ni le silence.',
      },
    ],
    usagesExtraLabel: 'Réflexe d’enquêteur',
    advantages: [
      { lead: 'Blocage rapide :', text: 'MFA + correctifs + sauvegardes hors-ligne neutralisent l’essentiel du risque.' },
      { lead: 'Détection précoce :', text: 'l’EDR repère une attaque en cours avant le chiffrement massif.' },
      { lead: 'Dégâts contenus :', text: 'le cloisonnement limite l’incident à un seul poste ou petit secteur.' },
      { lead: 'Reprise assurée :', text: 'les sauvegardes immuables évitent de céder au chantage.' },
    ],
    limits: [
      { lead: 'Faille humaine :', text: 'l’ingénierie sociale joue sur la confiance, la peur ou l’autorité.' },
      { lead: 'Failles 0-day :', text: 'une faille toute neuve encore sans correctif exige de la surveillance et du cloisonnement.' },
      { lead: 'Faux positifs :', text: 'des outils mal réglés peuvent bloquer un outil légitime et agacer les équipes.' },
      { lead: 'Oubli de maintenance :', text: 'un vieux serveur oublié dans un coin suffit parfois à contourner les efforts.' },
    ],
    goodPractices: [
      { id: 'rdp', label: 'Interdire tout port RDP (3389) ou interface admin directement exposé sur Internet' },
      { id: 'vault', label: 'Utiliser un gestionnaire de mots de passe unique + MFA sur tous les comptes pro' },
      { id: 'iso', label: 'En cas d’infection suspectée, isoler du réseau sans éteindre et alerter immédiatement' },
      { id: 'off', label: 'Garder une sauvegarde récente déconnectée/immuable vérifiée par test de restauration' },
    ],
  },

  cb: {
    moduleId: 'cb',
    title: 'Le Cloud computing dans ses grandes lignes',
    intro:
      'Le Cloud computing consiste à louer à la demande de la puissance de calcul, du stockage ou des logiciels complets hébergés dans de gigantesques datacenters accessibles par Internet, en ne payant que ce que l’on consomme réellement.',
    eras: [
      {
        id: 'onprem',
        period: '1990 – 2005',
        eraLabel: 'Serveurs sur site (On-Premises)',
        title: 'Acheter ses propres serveurs physiques pour 5 ans',
        subtitle: 'Délais de livraison longs et machines sous-utilisées 90 % du temps',
        summary:
          'Pour lancer un site web ou un outil interne, il fallait commander des serveurs coûteux, attendre 6 semaines, climatiser une salle et dimensionner pour le pic maximal de l’année.',
        takeaway: 'Beaucoup d’investissement initial (CapEx) pour une souplesse très faible.',
      },
      {
        id: 'virt',
        period: '2006 – 2012',
        eraLabel: 'Virtualisation & IaaS (AWS)',
        title: 'Découper un serveur physique en machines virtuelles louées à l’heure',
        subtitle: 'L’arrivée d’Amazon Web Services (EC2, S3) lance le Cloud public moderne',
        summary:
          'Grâce à la virtualisation, les géants créent d’immenses usines informatiques où n’importe qui peut démarrer un serveur virtuel ou stocker des téraoctets en 30 secondes par carte bancaire.',
        takeaway: 'On passe de l’achat de matériel (CapEx) à la location souple à l’usage (OpEx).',
      },
      {
        id: 'paas-saas',
        period: '2013 – 2018',
        eraLabel: 'SaaS, PaaS & Multi-Cloud',
        title: 'Explosion des logiciels SaaS et des plateformes gérées',
        subtitle: 'Travailler sans jamais voir ni maintenir un seul serveur',
        summary:
          'Gmail, Microsoft 365, Salesforce et les bases de données managées déchargent les entreprises de la maintenance système, tandis qu’Azure et Google Cloud rejoignent AWS.',
        takeaway: 'L’informatique devient accessible aux petites équipes comme aux grands groupes mondiaux.',
      },
      {
        id: 'cloud-native',
        period: '2019 – Aujourd’hui',
        eraLabel: 'Conteneurs, Serverless & FinOps',
        title: 'Architectures élastiques, Cloud hybride et maîtrise des coûts',
        subtitle: 'Le code s’exécute à la milliseconde et s’adapte automatiquement à la charge',
        summary:
          'Kubernetes, le Serverless (paiement à la requête) et l’Infrastructure as Code (Terraform) automatisent tout le datacenter par code, accompagnés de la démarche FinOps pour éviter les factures surprises.',
        takeaway: 'Le Cloud n’est pas « magique » : c’est un vrai réseau et des vrais serveurs ailleurs, à sécuriser !',
      },
    ],
    comparisonLabel: 'Comparer les 3 grands modèles (Pizza as a Service) :',
    comparisons: [
      {
        id: 'iaas-paas',
        label: 'IaaS vs PaaS',
        boldLead: 'IaaS (Serveur nu) vs PaaS (Atelier prêt) :',
        description:
          'en IaaS tu loues une machine virtuelle et tu gères Windows/Linux et les mises à jour ; en PaaS tu déposes directement ton code ou ta base, le fournisseur gère l’OS.',
      },
      {
        id: 'saas',
        label: 'SaaS (Clé en main)',
        boldLead: 'SaaS (Software as a Service) :',
        description:
          'application 100 % prête dans le navigateur (Teams, Google Workspace, CRM). Tu gères uniquement tes utilisateurs, tes droits et tes données.',
      },
    ],
    setups: [
      {
        id: 'saas',
        icon: 'personal',
        label: 'SaaS : logiciel prêt à l’emploi',
        tagline: 'Ouvrir son navigateur et travailler immédiatement sans installation',
        scope: 'Messagerie, bureautique, visioconférence, comptabilité et RH',
        elements: [
          'Accès direct par navigateur HTTPS ou application mobile',
          'Mises à jour de sécurité et nouvelles fonctions transparentes pour l’utilisateur',
          'Connexion unifiée SSO (SAML/OIDC) liée à l’annuaire de l’entreprise',
        ],
        infra: 'Aucune infrastructure serveur ni sauvegarde matérielle à opérer en interne',
        software: 'Responsabilité client : configurer MFA, droits de partage et export de données',
      },
      {
        id: 'iaas',
        icon: 'office',
        label: 'IaaS & Réseau privé VPC',
        tagline: 'Votre propre datacenter virtuel cloisonné chez AWS, Azure ou GCP',
        scope: 'Serveurs Windows/Linux, applications métiers migrées, VPN',
        elements: [
          'Machines virtuelles (Compute) dimensionnées en CPU/RAM selon le besoin',
          'Réseau privé virtuel (VPC) avec sous-réseaux publics (accueil) et privés (bases)',
          'Stockage bloc (disque système), fichier partagé ou objet (Buckets S3 illimités)',
        ],
        infra: 'Réplication sur plusieurs zones physiques (Multi-AZ) contre les pannes de salle',
        software: 'Groupes de sécurité pare-feu et gestion stricte des droits IAM',
      },
      {
        id: 'native',
        icon: 'enterprise',
        label: 'Cloud Native, IaC & Hybride',
        tagline: 'Déployer des infrastructures entières par code entre interne et Cloud',
        scope: 'Plateformes à fort trafic, IA, Big Data et grands groupes',
        elements: [
          'Conteneurs Docker / Kubernetes et fonctions Serverless sans serveur à gérer',
          'Infrastructure as Code (Terraform) créant tout le VPC de manière reproductible',
          'Modèle Hybride reliant datacenter interne et Cloud public par VPN ou fibre dédiée',
        ],
        infra: 'Auto-scaling ajoutant ou retirant automatiquement des machines selon le trafic',
        software: 'Pilotage FinOps (étiquettes de coûts, extinction nocturne des environnements de test)',
      },
    ],
    setupLabels: {
      elements: 'Briques Cloud',
      infra: 'Disponibilité & réseau',
      software: 'Responsabilité & coûts',
    },
    usages: [
      {
        id: 'scale',
        icon: 'work',
        label: 'Absorber les pics d’activité',
        headline: 'Multiplier sa capacité en 2 minutes sans acheter de matériel',
        examples: [
          'Un site e-commerce passe de 2 à 20 serveurs pendant le Black Friday, puis redescend',
          'Lancer un environnement de test le matin et le détruire à 18 h pour ne payer que 9 h',
          'Héberger une appli mondiale au plus près des utilisateurs (Europe, Asie, Amérique)',
        ],
        extras: 'Élasticité impossible avec des serveurs physiques achetés pour 5 ans.',
      },
      {
        id: 'bak',
        icon: 'infra',
        label: 'Sauvegarde & PRA hors-site',
        headline: 'Protéger ses données critiques loin d’un incendie ou d’une inondation',
        examples: [
          'Stockage objet (buckets) avec verrouillage immuable anti-ransomware',
          'Plan de reprise d’activité (PRA) prêt à démarrer dans le Cloud si le siège tombe',
          'Archivage longue durée peu coûteux pour les dossiers réglementaires',
        ],
        extras: 'Toujours chiffrer les données sensibles et surveiller les coûts de sortie réseau (Egress).',
      },
      {
        id: 'collab',
        icon: 'daily',
        label: 'Travail nomade & SaaS',
        headline: 'Donner les mêmes outils partout avec un simple accès Internet',
        examples: [
          'Suites collaboratives (Workspace, Microsoft 365), CRM et gestion de tickets',
          'Échanges fluides avec clients et fournisseurs sans ouvrir son réseau local interne',
          'Authentification unique (SSO) sécurisée par MFA sur toutes les applis',
        ],
        extras: 'Attention au « Shadow IT » : des services Cloud payés par CB sans accord sécurité de la DSI.',
      },
      {
        id: 'ai',
        icon: 'edu',
        label: 'IA, Big Data & Recherche',
        headline: 'Accéder à des cartes GPU et capacités de calcul hors de portée en interne',
        examples: [
          'Louer ponctuellement de puissants serveurs GPU pour entraîner un modèle d’IA',
          'Analyser des millions de mesures IoT ou logs de sécurité en quelques minutes',
          'Environnements de formation temporaires créés en lot pour une promotion d’étudiants',
        ],
        extras: 'Arrêt automatique programmé le soir pour éviter de laisser tourner des GPU coûteux.',
      },
    ],
    usagesExtraLabel: 'Modèle de responsabilité partagée',
    advantages: [
      { lead: 'Agilité immédiate :', text: 'un serveur ou service démarre en secondes au lieu de plusieurs semaines.' },
      { lead: 'Élasticité :', text: 'la puissance suit la demande réelle à la hausse comme à la baisse.' },
      { lead: 'Résilience mondiale :', text: 'réplication facile entre datacenters et zones géographiques.' },
      { lead: 'Moins de maintenance :', text: 'fini de changer des disques durs ou de gérer la climatisation en salle.' },
    ],
    limits: [
      { lead: 'Dérive des coûts :', text: 'des machines ou stockages oubliés allumés font vite grimper la facture mensuelle.' },
      { lead: 'Erreur de configuration :', text: 'un bucket S3 laissé public ou une clé API dans Git expose immédiatement les données.' },
      { lead: 'Dépendance fournisseur :', text: 'migrer d’un Cloud à un autre (Vendor Lock-in) demande de l’anticipation.' },
      { lead: 'Souveraineté & latence :', text: 'vérifier où sont physiquement stockées les données (RGPD / Europe).' },
    ],
    goodPractices: [
      { id: 'iam', label: 'Appliquer le moindre privilège IAM + MFA et ne jamais utiliser le compte Root au quotidien' },
      { id: 'priv', label: 'Garder les buckets de stockage privés par défaut et placer les bases en sous-réseau privé' },
      { id: 'budget', label: 'Configurer des alertes de budget et éteindre les machines de test hors horaires' },
      { id: 'iac', label: 'Décrire l’infrastructure en code (IaC) pour pouvoir tout reconstruire sans erreur' },
    ],
  },

  dbb: {
    moduleId: 'dbb',
    title: 'Les bases de données dans leurs grandes lignes',
    intro:
      'Une base de données stocke, organise et sécurise des millions d’informations pour qu’elles restent cohérentes, rapides à interroger et récupérables après une panne — des SGBDR SQL (Oracle, PostgreSQL, MySQL, SQL Server) aux moteurs NoSQL (Redis, MongoDB).',
    eras: [
      {
        id: 'files',
        period: '1960 – 1970',
        eraLabel: 'Fichiers plats & modèles hiérarchiques',
        title: 'Des fichiers rigides pleins de doublons',
        subtitle: 'Chaque programme écrivait son propre format sur bande magnétique',
        summary:
          'Modifier une adresse obligeait à parcourir des dizaines de fichiers séparés, générant incohérences et lenteurs dès que plusieurs utilisateurs accédaient en même temps.',
        takeaway: 'Le besoin d’un moteur central partagé et cohérent devient vital.',
      },
      {
        id: 'relational',
        period: '1970 – 1995',
        eraLabel: 'Révolution relationnelle & SQL (Oracle, DB2, SQL Server)',
        title: 'Tables, clés étrangères et transactions ACID',
        subtitle: 'Edgar Codd invente le modèle relationnel et Oracle démocratise SQL en entreprise',
        summary:
          'Les données sont rangées en tables normalisées reliées par clés primaires/étrangères. Les propriétés ACID garantissent que banques, assurances et ERP ne perdent jamais une écriture.',
        takeaway: 'SQL reste encore aujourd’hui le langage universel de la donnée.',
      },
      {
        id: 'nosql',
        period: '2005 – 2015',
        eraLabel: 'Web massif, Open Source & NoSQL',
        title: 'PostgreSQL s’impose, MongoDB/Redis/Cassandra complètent SQL',
        subtitle: 'Caches mémoire, documents JSON et partitionnement mondial',
        summary:
          'Pour servir des millions d’internautes en quelques millisecondes, on associe souvent une base SQL robuste (PostgreSQL/Oracle) à un cache Redis ou un stockage document MongoDB.',
        takeaway: 'SQL et NoSQL ne s’opposent plus : on choisit le bon moteur pour chaque usage.',
      },
      {
        id: 'modern-db',
        period: '2016 – Aujourd’hui',
        eraLabel: 'Bases managées, PITR & Data Lakehouse',
        title: 'Haute disponibilité automatisée, JSONB et recherche vectorielle',
        subtitle: 'Réplication multi-zones, sauvegardes à la seconde et IA',
        summary:
          'Les moteurs modernes (PostgreSQL, Oracle 23ai, Cloud SQL) intègrent le chiffrement, le PITR, le JSON indexable et même des index vectoriels pour l’IA.',
        takeaway: 'Mesurer avec EXPLAIN et tester ses restaurations restent les réflexes n°1.',
      },
    ],
    comparisonLabel: 'Comparer les deux grandes familles :',
    comparisons: [
      {
        id: 'sql',
        label: 'SQL Relationnel',
        boldLead: 'PostgreSQL, Oracle, MySQL, SQL Server :',
        description:
          'schéma strict en tables, jointures puissantes et garanties ACID absolues. Idéal pour transactions, finances, commandes, ERP et annuaires.',
      },
      {
        id: 'nosql',
        label: 'NoSQL',
        boldLead: 'MongoDB, Redis, Cassandra, Neo4j :',
        description:
          'schéma souple ou stockage en mémoire ultra-rapide. Idéal pour caches (< 1 ms), sessions, catalogues évolutifs, logs massifs et graphes.',
      },
    ],
    setups: [
      {
        id: 'oltp',
        icon: 'office',
        label: 'OLTP · Transactions temps réel',
        tagline: 'Enregistrer clients, paiements et commandes sans jamais perdre de ligne',
        scope: 'Sites e-commerce, banques, ERP, billetteries',
        elements: [
          'Tables normalisées (3NF) avec clés primaires (PK) et étrangères (FK)',
          'Index B-Tree ciblés sur les colonnes filtrées et jointes',
          'Transactions ACID et contrôle de concurrence MVCC',
        ],
        infra: 'Primaire + réplica de secours (Data Guard / streaming replication)',
        software: 'Pool de connexions (PgBouncer) et requêtes paramétrées anti-SQLi',
      },
      {
        id: 'oracle-ent',
        icon: 'enterprise',
        label: 'Architecture Oracle Critique',
        tagline: 'Tenue en charge, PRA et continuité 24 h/24 pour systèmes sensibles',
        scope: 'Grands comptes, industrie, santé, finance',
        elements: [
          'Instance mémoire (SGA / PGA) + processus LGWR/DBWn',
          'Tablespaces regroupant les datafiles + Redo Logs persistants',
          'Procédures PL/SQL, partitions et index Bitmap pour le décisionnel',
        ],
        infra: 'Oracle RAC (cluster actif-actif) + Data Guard sur site distant',
        software: 'Sauvegardes à chaud et restauration à la seconde via RMAN',
      },
      {
        id: 'polyglot',
        icon: 'personal',
        label: 'Architecture polyglotte SQL + NoSQL',
        tagline: 'Combiner le meilleur de chaque moteur selon la nature des données',
        scope: 'Applications web modernes, plateformes IoT & IA',
        elements: [
          'PostgreSQL pour le cœur métier transactionnel et cohérent',
          'Redis en mémoire pour le cache chaud, les sessions et les compteurs',
          'MongoDB ou Elasticsearch pour documents flexibles et recherche plein texte',
        ],
        infra: 'Séparation stricte en sous-réseau privé sans IP publique directe',
        software: 'Sauvegardes 3-2-1 immuables et surveillance continue des requêtes lentes',
      },
    ],
    setupLabels: {
      elements: 'Briques techniques',
      infra: 'Disponibilité & PRA',
      software: 'Sécurité & exploitation',
    },
    usages: [
      {
        id: 'tx',
        icon: 'work',
        label: 'Transactions fiables (ACID)',
        headline: 'Exécuter un virement ou une réservation sans risque d’incohérence',
        examples: [
          'Débiter un compte et créditer l’autre dans une seule transaction atomique',
          'Empêcher deux clients de réserver le même dernier siège d’avion',
          'Conserver intacte une commande validée même en cas de coupure électrique',
        ],
        extras: 'Toujours vérifier la clause WHERE avant d’exécuter un UPDATE ou DELETE !',
      },
      {
        id: 'perf',
        icon: 'infra',
        label: 'Performance & optimisation',
        headline: 'Passer d’une requête de 12 secondes à 4 millisecondes',
        examples: [
          'Lancer EXPLAIN ANALYZE pour détecter un Seq Scan massif',
          'Créer un index B-Tree ou composite aligné sur le WHERE / ORDER BY',
          'Éliminer les boucles N+1 et les SELECT * gourmands en mémoire',
        ],
        extras: 'Ne jamais multiplier les index inutilement : ils ralentissent les écritures.',
      },
      {
        id: 'pra',
        icon: 'daily',
        label: 'Sauvegarde & reprise (PITR)',
        headline: 'Revenir 10 secondes avant une erreur humaine ou un incident',
        examples: [
          'Sauvegarde complète + archivage continu des journaux WAL / Redo Logs',
          'Restauration Point-In-Time (PITR) après un DROP ou UPDATE accidentel',
          'Exercice trimestriel de restauration sur un serveur isolé',
        ],
        extras: 'Définir clairement le RPO (perte max tolérée) et le RTO (temps max d’arrêt).',
      },
      {
        id: 'sec',
        icon: 'edu',
        label: 'Sécurité des données',
        headline: 'Protéger la base contre les injections SQL et fuites massives',
        examples: [
          'Requêtes paramétrées systématiques (Prepared Statements) contre SQLi',
          'Comptes applicatifs à moindre privilège (pas de sa/sys/postgres en prod)',
          'Chiffrement TLS en transit et sauvegardes chiffrées hors site',
        ],
        extras: 'Les ports 1433, 1521, 3306 et 5432 ne doivent jamais être exposés sur Internet.',
      },
    ],
    usagesExtraLabel: 'Réflexes DBA essentiels',
    advantages: [
      { lead: 'Cohérence stricte :', text: 'les contraintes PK/FK/CHECK empêchent les données corrompues d’entrer.' },
      { lead: 'Langage universel :', text: 'SQL est maîtrisé partout, de SQLite à Oracle en passant par PostgreSQL.' },
      { lead: 'Vitesse ciblée :', text: 'indexation B-Tree/GIN et cache mémoire répondent en quelques millisecondes.' },
      { lead: 'Résilience prouvée :', text: 'WAL, Redo Logs, réplicas et PITR protègent contre les pannes et erreurs.' },
    ],
    limits: [
      { lead: 'Requêtes mal écrites :', text: 'un SELECT * sans index ou un problème N+1 peut saturer tout le serveur.' },
      { lead: 'Injections SQL :', text: 'concaténer des saisies utilisateur dans une chaîne SQL ouvre la base aux pirates.' },
      { lead: 'Coûts de licences :', text: 'certaines éditions propriétaires (Oracle EE, SQL Server) exigent un dimensionnement fin.' },
      { lead: 'Sauvegardes oubliées :', text: 'une sauvegarde non testée peut être corrompue le jour de la panne.' },
    ],
    goodPractices: [
      { id: 'param', label: 'Utiliser exclusivement des requêtes paramétrées pour éliminer tout risque d’injection SQL' },
      { id: 'where', label: 'Toujours tester ses UPDATE/DELETE avec un SELECT ou dans une transaction BEGIN / ROLLBACK' },
      { id: 'explain', label: 'Analyser avec EXPLAIN avant d’ajouter un index et éviter SELECT * en production' },
      { id: 'pitr', label: 'Automatiser les sauvegardes hors-site/immuables et tester régulièrement la restauration PITR' },
    ],
  },
};
