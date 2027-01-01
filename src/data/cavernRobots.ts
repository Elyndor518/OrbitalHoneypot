import type { TechDomain } from '../types/quest';
import { GLOSSARY, lookupGlossaryTerm, normalizeText } from './glossary';
import { QUESTIONS_DB, TECH_DOMAINS } from './questionsDb';

export interface ParachutePackDef {
  id: 'aero_pro' | 'rust_reserve' | 'moth_vintage' | 'patchwork_proto';
  name: string;
  canopyHex: string;
  accentHex: string;
  isViable: boolean;
  wearStyle: 'rusted' | 'moth' | 'mint' | 'patched';
  crashLine: string;
}

export const PARACHUTE_PACKS: ParachutePackDef[] = [
  {
    id: 'rust_reserve',
    name: 'Parachute #1',
    canopyHex: '#854d0e',
    accentHex: '#b45309',
    isViable: false,
    wearStyle: 'rusted',
    crashLine:
      '💥 CLAC ! Une boucle corrodée du Parachute #1 vient de céder dans les nuages ! Chute vertigineuse vers -232 m → retour sur la corniche...',
  },
  {
    id: 'moth_vintage',
    name: 'Parachute #2',
    canopyHex: '#a16207',
    accentHex: '#d97706',
    isViable: false,
    wearStyle: 'moth',
    crashLine:
      '💥 FFFFRRRT ! L’air passe à travers les déchirures du Parachute #2 ! Plongeon dans la mer de nuages → retour sur la corniche !',
  },
  {
    id: 'aero_pro',
    name: 'Parachute #3',
    canopyHex: '#0284c7',
    accentHex: '#e2e8f0',
    isViable: true,
    wearStyle: 'mint',
    crashLine: '',
  },
  {
    id: 'patchwork_proto',
    name: 'Parachute #4',
    canopyHex: '#64748b',
    accentHex: '#94a3b8',
    isViable: false,
    wearStyle: 'patched',
    crashLine:
      '💥 SCRRRATCH ! L’adhésif du Parachute #4 s’est décollé au milieu des nuages ! Chute libre vers -232 m → retour sur la corniche !',
  },
];

export interface PortLockDef {
  code: string;
  protocolLabel: string;
  engraving: string;
  hint: string;
}

export interface ParisPortLocks {
  vault: PortLockDef;
  chest: PortLockDef;
  hell: PortLockDef;
}

const VAULT_PORT_POOL: PortLockDef[] = [
  {
    code: '8022',
    protocolLabel: 'HTTP (80) + SSH (22)',
    engraving: 'Code à 4 chiffres = Port HTTP (2 chiffres) suivi du Port SSH (2 chiffres)',
    hint: 'Port web non chiffré HTTP = 80 · Port administration distante SSH = 22 → assemble les deux !',
  },
  {
    code: '2122',
    protocolLabel: 'FTP Contrôle (21) + SSH (22)',
    engraving: 'Code à 4 chiffres = Port FTP Contrôle (2 chiffres) suivi du Port SSH (2 chiffres)',
    hint: 'FTP écoute en commande sur le port 21, suivi juste après par SSH sur le port 22.',
  },
  {
    code: '2553',
    protocolLabel: 'SMTP (25) + DNS (53)',
    engraving: 'Code à 4 chiffres = Port SMTP (2 chiffres) suivi du Port DNS (2 chiffres)',
    hint: 'Courrier SMTP = 25 · Résolution de noms DNS = 53 → accole les quatre chiffres !',
  },
  {
    code: '2269',
    protocolLabel: 'SSH (22) + TFTP (69)',
    engraving: 'Code à 4 chiffres = Port SSH (2 chiffres) suivi du Port TFTP ToIP (2 chiffres)',
    hint: 'SSH utilise le port 22, et les téléphones Cisco téléchargent leur config TFTP sur le port 69.',
  },
  {
    code: '5380',
    protocolLabel: 'DNS (53) + HTTP (80)',
    engraving: 'Code à 4 chiffres = Port DNS (2 chiffres) suivi du Port HTTP (2 chiffres)',
    hint: 'Annuaire DNS = 53 · Serveur web HTTP = 80.',
  },
  {
    code: '0443',
    protocolLabel: 'HTTPS (443)',
    engraving: 'Code à 4 chiffres = « 0 » suivi du port TCP standard du Web chiffré HTTPS',
    hint: 'HTTPS écoute sur le port 443 : complète avec un 0 devant pour former 4 chiffres.',
  },
];

const CHEST_PORT_POOL: PortLockDef[] = [
  {
    code: '3389',
    protocolLabel: 'RDP (Bureau à distance Windows)',
    engraving: 'SERRURE PORT IT · Bureau à distance Windows (RDP)',
    hint: 'Le protocole RDP (Remote Desktop Protocol) de Windows écoute par défaut sur TCP 3389.',
  },
  {
    code: '3306',
    protocolLabel: 'MySQL / MariaDB',
    engraving: 'SERRURE PORT IT · Base de données relationnelle MySQL',
    hint: 'Le démon MySQL / MariaDB écoute historiquement sur le port TCP 3306.',
  },
  {
    code: '1812',
    protocolLabel: 'RADIUS Authentification',
    engraving: 'SERRURE PORT IT · Authentification réseau RADIUS (UDP)',
    hint: 'Le serveur RADIUS reçoit les requêtes d’authentification sur UDP 1812.',
  },
  {
    code: '5432',
    protocolLabel: 'PostgreSQL',
    engraving: 'SERRURE PORT IT · Serveur SQL PostgreSQL',
    hint: 'PostgreSQL utilise le port TCP mémorable 5432 par défaut.',
  },
  {
    code: '6379',
    protocolLabel: 'Redis In-Memory Store',
    engraving: 'SERRURE PORT IT · Cache mémoire rapide Redis',
    hint: 'Redis écoute sur le port TCP 6379.',
  },
  {
    code: '0636',
    protocolLabel: 'LDAPS (Active Directory TLS)',
    engraving: 'SERRURE PORT IT · « 0 » + port LDAPS chiffré TLS de l’annuaire AD',
    hint: 'LDAP clair = 389 ; LDAPS chiffré TLS = 636 (précédé de 0 sur ce cadenas à 4 chiffres).',
  },
];

const HELL_PORT_POOL: PortLockDef[] = [
  {
    code: '5060',
    protocolLabel: 'SIP non chiffré (ToIP / Visio)',
    engraving: 'PORT DAMNÉ · Signalisation SIP en clair (sans TLS)',
    hint: 'En VoIP/Visio, SIP chiffré TLS utilise 5061, mais le SIP en clair tourne sur le port infernal 5060 !',
  },
  {
    code: '5061',
    protocolLabel: 'SIP sur TLS',
    engraving: 'PORT SCÉLÉRAT · Signalisation SIP chiffrée par TLS',
    hint: 'Port TCP standard de SIP over TLS entre CUCM, CUBE et Expressway : 5061.',
  },
  {
    code: '2375',
    protocolLabel: 'Docker Daemon API non chiffré',
    engraving: 'PORT INTERDIT · API TCP du démon Docker SANS TLS (faille fatale !)',
    hint: 'Exposer l’API Docker en clair donne un accès root immédiat sur l’hôte : port TCP 2375 !',
  },
  {
    code: '2376',
    protocolLabel: 'Docker Daemon API TLS',
    engraving: 'PORT CONTENEUR · API TCP du démon Docker sécurisée TLS',
    hint: 'Version chiffrée mTLS de l’API Docker Daemon : port TCP 2376.',
  },
  {
    code: '6443',
    protocolLabel: 'Kubernetes API Server',
    engraving: 'PORT ORCHESTRATEUR · Serveur API HTTPS d’un cluster Kubernetes',
    hint: 'kubectl communique avec le kube-apiserver sur le port HTTPS 6443.',
  },
  {
    code: '8443',
    protocolLabel: 'Expressway MRA / HTTPS alternatif',
    engraving: 'PORT EDGE · Signalisation MRA Cisco Expressway & HTTPS alternatif',
    hint: 'MRA via Expressway-E et nombre de consoles web admin tournent sur TCP 8443.',
  },
];

export function generateParisPortLocks(): ParisPortLocks {
  const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
  const vault = pick(VAULT_PORT_POOL);
  const chestPool = CHEST_PORT_POOL.filter((c) => c.code !== vault.code);
  const chest = pick(chestPool);
  const hellPool = HELL_PORT_POOL.filter((h) => h.code !== vault.code && h.code !== chest.code);
  const hell = pick(hellPool);
  return { vault, chest, hell };
}

export interface CavernRobotDef {
  id: string;
  name: string;
  title: string;
  role: 'citizen' | 'gardener' | 'engineer';
  chocoVariant: 'milk' | 'dark' | 'caramel';
  marshmallowTint: 'cream' | 'pink' | 'mint';
  specialty: TechDomain;
  cx: number;
  cz: number;
  rx: number;
  rz: number;
  speed: number;
  stationary: boolean;
  greeting: string;
  catchphrase: string;
}

export const CAVERN_ROBOTS: CavernRobotDef[] = [
  {
    id: 'atlas',
    name: 'CHOCO-ATLAS',
    title: 'Ourson Gardien de l’Atterrissage',
    role: 'engineer',
    chocoVariant: 'dark',
    marshmallowTint: 'cream',
    specialty: 'net',
    cx: 77.5,
    cz: 78.5,
    rx: 0,
    rz: 0,
    speed: 0,
    stationary: true,
    greeting:
      '« Bienvenue à -232 m ! Joli posé de parachute — même ma guimauve au ventre n’a pas tremblé d’un millimètre. »',
    catchphrase: 'Mon cœur est en chocolat noir 70 %, mais ma table de routage reste fondant au caramel !',
  },
  {
    id: 'flora',
    name: 'GUIMAUVE-7',
    title: 'Oursonne Botaniste Lumineuse',
    role: 'gardener',
    chocoVariant: 'milk',
    marshmallowTint: 'pink',
    specialty: 'gws',
    cx: 68.5,
    cz: 92.0,
    rx: 2.2,
    rz: 4.0,
    speed: 0.45,
    stationary: false,
    greeting:
      '« Coucou ! J’arrose nos fougères fluo entre deux bouchées de truffe tout en synchronisant mon Drive partagé ! »',
    catchphrase: 'Les plantes adorent quand je partage les agendas en guimauve rose sur Workspace.',
  },
  {
    id: 'nemo',
    name: 'CACAO-NEMO',
    title: 'Ourson Philosophe du Chocolat',
    role: 'citizen',
    chocoVariant: 'dark',
    marshmallowTint: 'cream',
    specialty: 'lin',
    cx: 79.0,
    cz: 96.0,
    rx: 3.8,
    rz: 6.0,
    speed: 0.55,
    stationary: false,
    greeting:
      '« Pose donc ta torche sur le socle de la place : ici à -232 m il fait juste assez frais pour ne pas faire fondre nos oreilles ! »',
    catchphrase: 'J’ai compilé mon propre noyau Linux goût noisette. Zéro bug, 100 % croustillant !',
  },
  {
    id: 'cisco_bot',
    name: 'PRALIN-CISCO',
    title: 'Ourson Architecte Voix & Cacao',
    role: 'engineer',
    chocoVariant: 'caramel',
    marshmallowTint: 'cream',
    specialty: 'tel',
    cx: 85.0,
    cz: 107.0,
    rx: 0,
    rz: 0,
    speed: 0,
    stationary: true,
    greeting:
      '« Chut ! J’écoute le cluster CUCM de la cité. Si un téléphone SIP fait fondre son codec, je l’enrobe de praliné ! »',
    catchphrase: 'Un SIP Trunk bien configuré, c’est plus doux qu’une guimauve grillée.',
  },
  {
    id: 'ping_404',
    name: 'PING-CHAMALLOW',
    title: 'Ourson Coursier des Paquets',
    role: 'citizen',
    chocoVariant: 'milk',
    marshmallowTint: 'pink',
    specialty: 'wan',
    cx: 74.0,
    cz: 118.0,
    rx: 3.5,
    rz: 5.5,
    speed: 0.48,
    stationary: false,
    greeting:
      '« Ne t’inquiète pas si je rebondis partout : c’est l’effet guimauve ! Et grâce à SD-WAN je ne perds jamais mes bonbons ! »',
    catchphrase: 'Même quand le tunnel IPsec fait un détour, je garde une trace de cacao derrière moi.',
  },
  {
    id: 'chloro_8',
    name: 'MENTHE-CHOCO',
    title: 'Ourson Jardinier Fibre & Cacao',
    role: 'gardener',
    chocoVariant: 'dark',
    marshmallowTint: 'mint',
    specialty: 'lan',
    cx: 84.0,
    cz: 122.0,
    rx: 2.4,
    rz: 3.5,
    speed: 0.4,
    stationary: false,
    greeting:
      '« Je taille les lianes et les boucles Spanning Tree à la cisaille : un VLAN mal taggué gâche les massifs ! »',
    catchphrase: 'Mon conseil de nounours : toujours activer BPDU Guard avant de planter des switchs !',
  },
  {
    id: 'lyra',
    name: 'NOISETTINE',
    title: 'Oursonne Poétesse du Pont',
    role: 'citizen',
    chocoVariant: 'milk',
    marshmallowTint: 'cream',
    specialty: 'wc',
    cx: 77.5,
    cz: 144.0,
    rx: 4.0,
    rz: 9.0,
    speed: 0.52,
    stationary: false,
    greeting:
      '« Tout là-haut, depuis la corniche, on ne voit que les nuages et nos plus hautes tours… bienvenue dans le secret de -232 m ! »',
    catchphrase: '“Tu m’entends ? Ton museau est coupé !” — Mon gag préféré en réunion visio.',
  },
  {
    id: 'volt',
    name: 'CARAMEL-VOLT',
    title: 'Ourson Ingénieur Conteneurs & Cloud',
    role: 'engineer',
    chocoVariant: 'caramel',
    marshmallowTint: 'cream',
    specialty: 'ctn',
    cx: 73.5,
    cz: 158.0,
    rx: 0,
    rz: 0,
    speed: 0,
    stationary: true,
    greeting:
      '« As-tu visité notre Labo Conteneurs sur le côté ouest de la place ? On y compare Linux, Windows et Pluton ! »',
    catchphrase: 'Un conteneur Docker bien isolé, c’est comme une boîte de chocolats : léger, portable et identique partout !',
  },
  {
    id: 'cookie_11',
    name: 'COOKIE-FONDU',
    title: 'Ourson Gourmet Collaboratif',
    role: 'citizen',
    chocoVariant: 'milk',
    marshmallowTint: 'cream',
    specialty: 'tms',
    cx: 81.5,
    cz: 168.0,
    rx: 3.2,
    rz: 8.5,
    speed: 0.56,
    stationary: false,
    greeting:
      '« Un cookie HTTP ou un ourson guimauve ? Promis, mes canaux Teams sentent le chocolat chaud toute l’année ! »',
    catchphrase: 'J’ai créé un canal privé pour cacher mes tablettes de chocolat… mais tout le monde a déjà trouvé SharePoint.',
  },
  {
    id: 'mousse_2',
    name: 'MOUSSE-CACAO',
    title: 'Ourson Soigneur Wi-Fi & Arbres',
    role: 'gardener',
    chocoVariant: 'milk',
    marshmallowTint: 'pink',
    specialty: 'wifi',
    cx: 72.5,
    cz: 184.0,
    rx: 2.6,
    rz: 6.0,
    speed: 0.44,
    stationary: false,
    greeting:
      '« Mes arbres bioluminescents rayonnent sur les canaux 1, 6 et 11 : zéro interférence dans le sucre glace ! »',
    catchphrase: 'Si ton Wi-Fi rame, ne secoue pas ta tasse de chocolat — vérifie plutôt ton SNR !',
  },
  {
    id: 'kerber_os',
    name: 'KERBER-OURSON',
    title: 'Ourson Contrôleur des Tickets',
    role: 'citizen',
    chocoVariant: 'dark',
    marshmallowTint: 'cream',
    specialty: 'ad',
    cx: 79.5,
    cz: 192.0,
    rx: 3.6,
    rz: 7.0,
    speed: 0.5,
    stationary: false,
    greeting:
      '« Halte-là ! Ticket Kerberos valide et synchro NTP à moins de 5 minutes avant de goûter aux truffes ! »',
    catchphrase: 'Sans ticket TGT, même le plus mignon des oursons reste bloqué devant le contrôleur de domaine.',
  },
  {
    id: 'bgp_ben',
    name: 'BGP-TRUFFON',
    title: 'Ourson Aiguilleur Inter-Réseaux',
    role: 'engineer',
    chocoVariant: 'dark',
    marshmallowTint: 'mint',
    specialty: 'net',
    cx: 65.5,
    cz: 82.0,
    rx: 2.0,
    rz: 3.5,
    speed: 0.42,
    stationary: false,
    greeting:
      '« J’annonce mes routes TCP 179 entre deux carreaux de chocolat noir ! Même Pluton connaît mon AS-Path ! »',
    catchphrase: 'Attention au couloir maudit côté Est… j’y ai vu des squelettes de nounours !',
  },
  {
    id: 'sprout_99',
    name: 'CHOCO-CYBER',
    title: 'Ourson Gardien Zero Trust',
    role: 'gardener',
    chocoVariant: 'caramel',
    marshmallowTint: 'cream',
    specialty: 'sec',
    cx: 88.5,
    cz: 86.0,
    rx: 1.8,
    rz: 4.5,
    speed: 0.38,
    stationary: false,
    greeting:
      '« Ici même mon panier à friandises exige un MFA matériel FIDO2 ! Et surtout, n’ouvre pas n’importe quel port côté Est… »',
    catchphrase: 'Un mot de passe “chocolat123”, c’est la meilleure façon de te faire croquer par un pirate.',
  },
  {
    id: 'certif_509',
    name: 'CERTIF-GANACHE',
    title: 'Oursonne Notaire Cryptographique',
    role: 'citizen',
    chocoVariant: 'milk',
    marshmallowTint: 'pink',
    specialty: 'pki',
    cx: 67.0,
    cz: 106.0,
    rx: 2.2,
    rz: 5.5,
    speed: 0.5,
    stationary: false,
    greeting:
      '« Montre-moi ton certificat X.509 et ton champ SAN avant que je partage ma guimauve à la framboise ! »',
    catchphrase: 'Mon pire cauchemar ? Un certificat expiré un vendredi soir à 17 h 59… juste avant le goûter.',
  },
  {
    id: 'mail_man',
    name: 'SMTP-MALLOW',
    title: 'Ourson Facteur Anti-Spam',
    role: 'citizen',
    chocoVariant: 'caramel',
    marshmallowTint: 'cream',
    specialty: 'exc',
    cx: 87.5,
    cz: 118.0,
    rx: 2.0,
    rz: 5.0,
    speed: 0.46,
    stationary: false,
    greeting:
      '« SPF vert, DKIM fondant, DMARC sur reject : aucun faux colis de bonbons empoisonnés ne passe ici ! »',
    catchphrase: 'Dans Exchange, un DAG bien répliqué vaut mieux qu’une boîte de chocolats écrasée.',
  },
  {
    id: 'tux_bot',
    name: 'DOCKER-TEDDY',
    title: 'Ourson DevOps Conteneurs',
    role: 'engineer',
    chocoVariant: 'dark',
    marshmallowTint: 'mint',
    specialty: 'ctn',
    cx: 76.0,
    cz: 132.0,
    rx: 3.2,
    rz: 5.5,
    speed: 0.42,
    stationary: false,
    greeting:
      '« Un pavillon juste à l’ouest t’ouvre notre Labo Conteneurs Linux & Windows, et en face tu peux même repartir vers la Bibliothèque ! »',
    catchphrase: 'Linux isole ses conteneurs avec namespaces + cgroups ; Windows ajoute WSL 2 et Hyper-V. C’est tout beau !',
  },
  {
    id: 'patch_22',
    name: 'SPECULOOS-22',
    title: 'Ourson Chirurgien Windows',
    role: 'engineer',
    chocoVariant: 'caramel',
    marshmallowTint: 'cream',
    specialty: 'win',
    cx: 83.0,
    cz: 150.0,
    rx: 2.2,
    rz: 8.0,
    speed: 0.48,
    stationary: false,
    greeting:
      '« J’applique les correctifs Windows sans faire fondre mon glaçage au speculoos ! Une question sur NTFS ou BitLocker ? »',
    catchphrase: 'Quand DISM et sfc /scannow passent au vert, même un ourson en chocolat verse une larme de caramel.',
  },
  {
    id: 'vlan_150',
    name: 'TRUFFIN-150',
    title: 'Ourson Sentinelle du Grand Pont',
    role: 'citizen',
    chocoVariant: 'milk',
    marshmallowTint: 'pink',
    specialty: 'cld',
    cx: 78.0,
    cz: 199.0,
    rx: 3.6,
    rz: 3.0,
    speed: 0.54,
    stationary: false,
    greeting:
      '« Bravo d’avoir traversé jusqu’au bout du boulevard à -232 m ! Pose-moi n’importe quelle colle IT ou Cloud ! »',
    catchphrase: 'Le premier qui oublie son tag 802.1Q finit au régime sans guimauve !',
  },
];

const ROLE_INTROS: Record<CavernRobotDef['role'], string[]> = {
  engineer: [
    'Je pose ma tasse de cacao chaud deux secondes : mes oreilles en chocolat frétillent de plaisir !',
    'J’ai sorti mon câble console en sucre d’orge — voici le topo technique clair et fondant :',
    'Diagnostic d’ourson terminé en un clin d’œil :',
  ],
  gardener: [
    'Je pose mon arrosoir entre deux fougères bioluminescentes pour te répondre !',
    'Même la tête pleine de guimauve moelleuse, j’ai la réponse exacte :',
    'Mes moustaches cacaotées captent parfaitement ce sujet :',
  ],
  citizen: [
    'Excellente question pour se réchauffer à -232 mètres sous Paris !',
    'Attends, je consulte ma mémoire en praliné (promesse, elle n’a pas fondu) :',
    'Entre oursons en chocolat & guimauve, c’est notre sujet favori au goûter :',
  ],
};

const DOMAIN_HUMOR_SNIPPETS: Record<TechDomain, { joke: string; fact: string }> = {
  wc: {
    joke: 'En visioconférence, 80 % de la bande passante sert à transmettre des humains qui demandent « Vous voyez mon écran ? ».',
    fact: 'Expressway-C (LAN) initie la traversée sortante vers Expressway-E (DMZ), BFCP gère le partage de présentation, et ICE/STUN/TURN fraie un chemin média à travers les NAT.',
  },
  tel: {
    joke: 'Un téléphone Cisco sans Option 150 DHCP est comme un ourson sans guimauve : il fixe son écran vide en silence existentiel.',
    fact: 'CUCM pilote l’enregistrement SIP (5060/5061 TLS) des endpoints (SEP+MAC), les CSS/Partitions contrôlent qui peut appeler quoi, et CUBE sécurise la bordure SIP vers l’opérateur.',
  },
  net: {
    joke: 'Sans DNS, on devrait retenir `142.250.74.78` de mémoire pour commander du chocolat en ligne. Vive le DNS !',
    fact: 'Un routeur interconnecte des sous-réseaux IP (couche 3), un switch commute les trames MAC dans le LAN (couche 2), DHCP attribue les IP (DORA) et NAT traduit adresses privées/publiques.',
  },
  gws: {
    joke: 'Google Drive partagé évite le grand drame moderne : « Pierre est parti en vacances et toute la recette du praliné est bloquée dans son compte ! ».',
    fact: 'Google Workspace centralise Gmail (MX), Drive partagés, Agenda et Meet (WebRTC) via la console admin, avec synchronisation AD via GCDS, SSO SAML, DLP et Vault pour l’archivage légal.',
  },
  tms: {
    joke: 'Dans Teams, les fichiers de discussion vont dans OneDrive et ceux des canaux dans SharePoint… histoire de garder nos stagiaires bien réveillés !',
    fact: 'Microsoft Teams s’administre depuis le Teams Admin Center (TAC), relie la téléphonie via Direct Routing (SBC certifié) ou Operator Connect, et surveille la qualité audio/vidéo dans CQD.',
  },
  ad: {
    joke: 'Si ton horloge dérive de plus de 5 minutes en Active Directory, Kerberos boude comme un ourson privé de dessert et refuse tous les tickets TGT !',
    fact: 'Active Directory s’appuie sur les contrôleurs de domaine (DC), les OU et GPO, Kerberos (port 88), les 5 rôles FSMO, le Catalogue Global (3268/3269) et LAPS pour la rotation des mots de passe admin locaux.',
  },
  exc: {
    joke: 'Configurer Exchange sans SPF/DKIM/DMARC, c’est laisser n’importe quel farceur envoyer des e-mails signés « Envoie tout ton stock de chocolat tout de suite ».',
    fact: 'Exchange assure la haute disponibilité des bases via un DAG, expose les clients via MAPI/HTTPS, OWA et Autodiscover, et protège la réputation du domaine avec SPF, DKIM et DMARC.',
  },
  pki: {
    joke: 'Le mystère de la PKI : tout le monde adore les chaînes de confiance… jusqu’au jour où quelqu’un oublie de renouveler le certificat racine un dimanche matin.',
    fact: 'Une PKI délivre des certificats X.509 signés par une CA (Root/SubCA), vérifie les noms DNS dans le SAN, publie les révocations via CRL ou OCSP en temps réel, et permet l’authentification mutuelle mTLS.',
  },
  win: {
    joke: 'Sous Windows, le réflexe sacré face à un fichier système grognon reste le duo « DISM /RestoreHealth » puis « sfc /scannow » — plus efficace qu’une bouchée de caramel.',
    fact: 'Windows combine NTFS, le Registre (HKLM/HKCU), PowerShell (cmdlets Verbe-Nom), BitLocker lié à la puce TPM, Windows LAPS et le déploiement cloud Autopilot + Intune.',
  },
  lin: {
    joke: 'La grande différence sous Linux : personne ne te demande « Êtes-vous sûr ? » quand tu tapes une commande en `root`. Le système te fait confiance… parfois à tes dépens !',
    fact: 'Linux repose sur le noyau (Kernel), l’arborescence unifiée (/etc, /var, /home), les droits octaux rwx (chmod/chown), systemd/systemctl/journalctl, SSH (port 22) et le confinement SELinux.',
  },
  lan: {
    joke: 'Si tu branches un câble réseau entre deux prises murales par curiosité, tu viens d’inventer une tempête de broadcast — heureusement Spanning Tree et BPDU Guard veillent !',
    fact: 'Le LAN repose sur Ethernet, ARP (IP → MAC), le découpage en VLAN (tag 802.1Q sur les trunks), l’agrégation de liens LACP (802.3ad) et les défenses DHCP Snooping + DAI.',
  },
  wifi: {
    joke: 'Sur la bande 2,4 GHz, seuls les canaux 1, 6 et 11 ne se marchent pas sur les pieds… comme trois oursons poliement espacés sur un banc !',
    fact: 'Le Wi-Fi (IEEE 802.11) relie les bornes (AP) au contrôleur WLC via CAPWAP, s’appuie sur un bon RSSI/SNR lors du site survey, le roaming 802.11r/k/v et la sécurité WPA3 ou 802.1X EAP-TLS.',
  },
  wan: {
    joke: 'Avec le SD-WAN, si la fibre opérateur tousse, le routeur bascule sur le lien de secours en quelques millisecondes… plus vite que moi pour attraper une guimauve au vol !',
    fact: 'Le WAN relie les sites distants via MPLS, tunnels IPsec (IKE/ESP) ou SD-WAN orchestré (overlay/underlay, DIA direct vers le SaaS, BFD rapide et routage BGP/OSPF).',
  },
  sec: {
    joke: 'En cybersécurité, le modèle Zero Trust veut dire : « Je t’aime bien, mais montre quand même ton badge, ton museau et ton jeton FIDO2 toutes les heures ».',
    fact: 'La cybersécurité s’appuie sur la triade CIA (Confidentialité, Intégrité, Disponibilité), le MFA/FIDO2, les agents EDR/XDR corrélés dans le SIEM/SOC, le bastion PAM, le WAF et les cadres RGPD/NIS2/MITRE ATT&CK.',
  },
  cld: {
    joke: 'Attention avec le Cloud et la facture FinOps : oublier une grosse VM GPU allumée tout le week-end coûte plus cher qu’une usine entière de guimauve !',
    fact: 'Le Cloud distingue IaaS, PaaS et SaaS, isole les réseaux virtuels dans un VPC, orchestre les conteneurs avec Kubernetes, automatise l’infra en code avec Terraform (IaC) et sécurise la résilience en Multi-AZ.',
  },
  ctn: {
    joke: 'Une VM, c’est transporter toute la pâtisserie pour livrer un éclair ; un conteneur, c’est livrer l’éclair dans une boîte hermétique en 50 millisecondes !',
    fact: 'Sous Linux, les conteneurs isolent les processus via Namespaces + cgroups + OverlayFS en partageant le noyau hôte. Sous Windows, on choisit entre Process Isolation, Hyper-V Isolation (micro-noyau dédié) ou des conteneurs Linux via WSL 2 + Docker Desktop.',
  },
  db: {
    joke: 'Faire un UPDATE sans clause WHERE en production, c’est comme offrir toute la boîte de chocolats à toute la ville alors que tu voulais juste en donner un à ton voisin !',
    fact: 'Les SGBDR (PostgreSQL 5432, Oracle 1521, MySQL 3306, SQL Server 1433) garantissent ACID via WAL/Redo Logs et MVCC, s’optimisent avec des index B-Tree/GIN et EXPLAIN ANALYZE, et se complètent souvent par NoSQL (Redis, MongoDB) et des sauvegardes PITR.',
  },
};

function pickDeterministic<T>(items: T[], seedStr: string): T {
  let h = 0;
  for (let i = 0; i < seedStr.length; i++) {
    h = (h * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  return items[h % items.length];
}

export function buildHumorousRobotReply(
  robot: CavernRobotDef,
  options: { domain?: TechDomain; customQuestion?: string }
): { topicLabel: string; reply: string } {
  const intro = pickDeterministic(
    ROLE_INTROS[robot.role],
    `${robot.id}:${options.domain ?? ''}:${options.customQuestion ?? ''}`
  );

  const rawQ = options.customQuestion?.trim() ?? '';

  if (rawQ) {
    // 1. Glossary exact/partial lookup
    const { term } = lookupGlossaryTerm(rawQ);
    if (term && GLOSSARY[term]) {
      const domainHint = inferDomainFromText(rawQ);
      const humor = DOMAIN_HUMOR_SNIPPETS[domainHint ?? robot.specialty];
      return {
        topicLabel: `Question · ${term}`,
        reply: `${intro} Tu veux parler de **${term}** ? ${GLOSSARY[term]} — Petite confidence d’ourson : ${humor.joke}`,
      };
    }

    // 2. Search QUESTIONS_DB for relevant explanation
    const normQ = normalizeText(rawQ);
    const words = normQ.split(/\s+/).filter((w) => w.length >= 3);
    let bestQ: (typeof QUESTIONS_DB)[number] | null = null;
    let bestScore = 0;
    for (const item of QUESTIONS_DB) {
      const hay = normalizeText(`${item.q} ${item.e} ${item.tags ?? ''}`);
      let score = 0;
      for (const w of words) {
        if (hay.includes(w)) score++;
      }
      if (score > bestScore) {
        bestScore = score;
        bestQ = item;
      }
    }
    if (bestQ && bestScore > 0) {
      const dom = TECH_DOMAINS.find((d) => d.id === bestQ.tech);
      const humor = DOMAIN_HUMOR_SNIPPETS[bestQ.tech];
      return {
        topicLabel: `${dom?.label ?? bestQ.tech.toUpperCase()}`,
        reply: `${intro} ${bestQ.e} Et pour la blague du jour : ${humor.joke}`,
      };
    }

    // 3. Domain keyword detection fallback
    const inferred = inferDomainFromText(rawQ) ?? options.domain ?? robot.specialty;
    const domMeta = TECH_DOMAINS.find((d) => d.id === inferred);
    const snippet = DOMAIN_HUMOR_SNIPPETS[inferred];
    return {
      topicLabel: domMeta?.label ?? 'Technique IT',
      reply: `${intro} Mon cerveau en chocolat a mouliné « ${rawQ} » à toute vitesse ! Voici l’essentiel côté **${domMeta?.label ?? 'IT'}** : ${snippet.fact} ${snippet.joke}`,
    };
  }

  const dom = options.domain ?? robot.specialty;
  const domMeta = TECH_DOMAINS.find((d) => d.id === dom);
  const snippet = DOMAIN_HUMOR_SNIPPETS[dom];
  const domainQuestions = QUESTIONS_DB.filter((q) => q.tech === dom && q.e);
  const extraTip =
    domainQuestions.length > 0
      ? pickDeterministic(domainQuestions, `${robot.id}:${dom}`).e
      : '';

  const specBonus =
    dom === robot.specialty
      ? ` (Fun fact : c’est ma spécialité favorite — ${robot.catchphrase})`
      : '';

  return {
    topicLabel: domMeta?.label ?? dom.toUpperCase(),
    reply: `${intro} ${snippet.joke} Côté concret en **${domMeta?.label ?? dom}** : ${snippet.fact}${
      extraTip ? ` Astuce d’enquêteur : ${extraTip}` : ''
    }${specBonus}`,
  };
}

function inferDomainFromText(text: string): TechDomain | null {
  const n = normalizeText(text);
  const checks: [TechDomain, string[]][] = [
    ['ctn', ['conteneur', 'docker', 'container', 'namespace', 'cgroup', 'wsl', 'hyper-v', 'podman', 'dockerfile', 'overlayfs', 'nano server']],
    ['wc', ['visio', 'expressway', 'bfcp', 'mra', 'ice', 'turn', 'stun', 'webex', 'meet', 'polycom']],
    ['tel', ['telephon', 'toip', 'cucm', 'sip', 'cube', 'rtp', 'option 150', 'tftp', 'srst', 'voix']],
    ['tms', ['teams', 'sharepoint', 'onedrive', 'direct routing', 'cqd', 'purview']],
    ['gws', ['google', 'workspace', 'gmail', 'drive', 'gcds', 'vault', 'agenda']],
    ['ad', ['active directory', 'kerberos', 'gpo', 'fsmo', 'laps', 'domaine', 'ou ', 'ldap']],
    ['exc', ['exchange', 'dag', 'spf', 'dkim', 'dmarc', 'autodiscover', 'outlook', 'smtp', 'mail']],
    ['pki', ['pki', 'certificat', 'x509', 'x.509', 'ocsp', 'crl', 'san', 'tls', 'mtls', 'ca ']],
    ['win', ['windows', 'powershell', 'ntfs', 'registre', 'bitlocker', 'tpm', 'winget', 'dism', 'sfc']],
    ['lin', ['linux', 'kernel', 'noyau', 'systemd', 'systemctl', 'journalctl', 'chmod', 'ssh', 'bash', 'sudo']],
    ['lan', ['lan', 'switch', 'vlan', 'stp', 'spanning', 'lacp', 'arp', '802.1q', 'mac']],
    ['wifi', ['wifi', 'wi-fi', 'ssid', 'capwap', 'wlc', 'rssi', 'snr', 'wpa3', 'roaming', '802.11']],
    ['wan', ['wan', 'sd-wan', 'sdwan', 'mpls', 'ipsec', 'vpn', 'bfd', 'dia', 'bgp']],
    ['sec', ['cyber', 'securit', 'zero trust', 'phishing', 'ransomware', 'siem', 'soc', 'edr', 'owasp', 'rgpd', 'pare-feu', 'firewall']],
    ['cld', ['cloud', 'iaas', 'paas', 'saas', 'kubernetes', 'k8s', 'terraform', 'iac', 'vpc', 'finops', 'serverless']],
    ['net', ['reseau', 'dns', 'dhcp', 'ip', 'routeur', 'nat', 'ospf', 'tcp', 'udp']],
  ];
  for (const [dom, kws] of checks) {
    if (kws.some((kw) => n.includes(kw))) return dom;
  }
  return null;
}
