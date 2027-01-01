import type { ModuleDef } from '../../types/quest';
import { dd, lab, lesson, pa, qcm, tf } from './helpers';

export const CISCO_MODULES: ModuleDef[] = [
  {
    id: 'wc',
    name: 'Visio : bases',
    ic: '🎥',
    lv: [
      lesson(
        'Comprendre la visioconférence dans son ensemble',
        '<b>À quoi sert la visioconférence ?</b> Elle sert à réunir des personnes ou des salles éloignées en temps réel pour <b>se voir, dialoguer, prendre des décisions rapides et partager des présentations ou des écrans</b> sans perdre de temps ni de budget en déplacements (réunions d’équipe, télétravail, support client, formation, télémédecine).<br><br>Pas besoin d’être ingénieur pour comprendre comment elle fonctionne : imagine simplement une conversation vidéo entre une salle à Paris et Camille en télétravail. Tout système vidéo suit <b>5 étapes très simples</b> :<ol><li><b>Capter la salle</b> : une caméra filme, des micros prennent la voix et un traitement audio supprime l’écho.</li><li><b>Compresser pour voyager vite</b> : une vidéo brute saturerait Internet, donc un <i>codec</i> (comme H.264 pour l’image et Opus pour la voix) la rétrécit en temps réel.</li><li><b>Appeler et se mettre d’accord</b> : la <i>signalisation</i> (SIP ou WebRTC dans le navigateur) fait sonner le correspondant et négocie la qualité.</li><li><b>Réunir plusieurs personnes</b> : un <i>pont</i> central (MCU classique ou SFU moderne) relie tout le monde et réserve un second canal pour le partage d’écran.</li><li><b>Franchir les sécurités réseau</b> : des relais (STUN/TURN/ICE ou une passerelle en DMZ) aident l’appel à traverser les pare-feux sans couper.</li></ol>',
        'Tu lances un appel vidéo vers une collègue à l’extérieur : les micros isolent ta voix, le codec réduit le poids de la vidéo, la signalisation connecte vos deux appareils et le relais de bordure laisse passer l’image à travers le pare-feu de l’entreprise.',
        [],
        [],
        [
          qcm(
            'Quelle différence distingue un pont MCU classique d’un routeur média SFU moderne en visioconférence ?',
            [
              'Le MCU décode et recombine toutes les vidéos en une mosaïque unique, alors que le SFU transfère directement les flux de chacun sans ré-encodage lourd',
              'Le MCU sert uniquement au Wi-Fi et le SFU uniquement au câble Ethernet',
              'Le SFU supprime l’image vidéo pour ne garder que du texte',
              'Aucune différence, ce sont deux synonymes exacts',
            ],
            0,
            'Le SFU (Selective Forwarding Unit, utilisé par Webex, Teams, Zoom, WebRTC) demande beaucoup moins de CPU serveur et adapte la qualité à chaque participant (simulcast / SVC).'
          ),
          tf(
            'En visioconférence, le codec sert uniquement à chiffrer les mots de passe des utilisateurs.',
            false,
            'Codec = Codeur-Décodeur : il compresse et décompresse l’audio (Opus/G.722) et la vidéo (H.264/H.265/AV1) en temps réel.'
          ),
          dd(
            'Associe chaque brique universelle de la visioconférence à son rôle :',
            [
              ['SIP / H.323 / WebRTC', 'Signalisation : appeler, négocier les capacités et raccrocher'],
              ['RTP / SRTP', 'Transport continu des paquets audio et vidéo en direct'],
              ['BFCP / H.239', 'Flux secondaire dédié au partage d’écran ou de diapositives'],
              ['ICE / STUN / TURN', 'Mécanismes pour franchir les pare-feux et le NAT'],
            ],
            'Ces briques sont communes à tous les constructeurs et plateformes cloud.'
          ),
          pa(
            'Cycle universel d’une session visioconférence entre deux sites :',
            [
              'Capture caméra et microphones dans la salle',
              'Encodage audio/vidéo par le codec',
              'Signalisation d’appel et négociation SDP',
              'Établissement média SRTP à travers NAT / pare-feu',
            ],
            'La signalisation précède toujours l’ouverture des flux média SRTP.'
          ),
        ],
        undefined,
        { chapter: '1. Vue d’ensemble & Constructeurs', interactiveDiagram: 'visio-universal' }
      ),
      lesson(
        'Modes de fonctionnement des constructeurs : Cisco, Polycom, Lifesize…',
        'Si les protocoles de base sont communs, chaque grand constructeur organise sa plateforme différemment. <b>Cisco</b> propose une approche hybride complète : contrôle d’appel interne (<b>CUCM</b>) ou cloud (<b>Webex</b>), traversée par couple <b>Expressway-C / -E</b>, ponts <b>CMS</b> et terminaux <i>RoomOS</i>. <b>Poly / Polycom (HP)</b> mise sur une forte interopérabilité <b>SIP + H.323</b> : serveur d’appel <b>DMA</b>, passerelle DMZ <b>RPAD</b>, pont <b>RMX</b> et systèmes <i>Poly Studio / G7500</i> capables de passer en mode natif Teams/Zoom. <b>Lifesize</b> a popularisé l’approche <b>Cloud-first</b> : les terminaux <i>Icon</i> se connectent directement au cloud Lifesize en TLS/SIP sans serveur Call Manager local, avec enregistrement automatique. Enfin, <b>Logitech & Yealink</b> dominent avec des barres tout-en-un <i>Android/Windows</i> pilotées directement par le cloud <b>Microsoft Teams Rooms</b> ou <b>Zoom Rooms</b>.',
        'Une salle Poly G7500 peut passer par un serveur DMA/RPAD en SIP/H.323 ou basculer en mode natif Microsoft Teams ; une salle Lifesize Icon s’appaire directement au Cloud Lifesize.',
        [
          ['Cisco (CUCM + Exp)', 90, 40, 'c'],
          ['Polycom (DMA + RPAD)', 300, 40],
          ['Lifesize (Icon + Cloud)', 510, 40, 'x'],
          ['Yealink / Logitech (MTR)', 300, 135],
        ],
        [
          [0, 1, 'Interop SIP'],
          [1, 2, 'Standard H.264'],
          [0, 3, 'Passerelle Cloud'],
        ],
        [
          dd(
            'Associe chaque constructeur à son modèle d’architecture typique :',
            [
              ['Cisco', 'CUCM (contrôle) + Expressway-C/E (DMZ) + terminaux RoomOS / Webex'],
              ['Poly / Polycom', 'DMA (call control) + RPAD (DMZ) + RMX (MCU) en SIP et H.323'],
              ['Lifesize', 'Terminaux Icon appairés directement au Cloud Lifesize sans serveur local'],
              ['Logitech / Yealink', 'Barres tout-en-un exécutant directement Teams Rooms ou Zoom Rooms'],
            ],
            'Chaque constructeur répond à un besoin : contrôle interne strict, interopérabilité H.323/SIP ou simplicité 100 % cloud.'
          ),
          qcm(
            'Dans une infrastructure Poly / Polycom classique sur site, quel couple joue un rôle équivalent à CUCM + Expressway-E ?',
            [
              'Poly DMA (contrôle d’appel) et Poly RPAD (bordure DMZ)',
              'TFTP et DHCP option 150',
              'Active Directory et DNS seul',
              'Un simple switch niveau 2',
            ],
            0,
            'Chez Polycom/Poly, DMA gère le routage d’appels SIP/H.323, RMX fait office de MCU multi-points et RPAD sécurise la traversée DMZ.'
          ),
          tf(
            'L’approche Lifesize Cloud-first permet de connecter des terminaux de salle (Icon) via Internet sans installer de serveur de contrôle d’appel local dans l’entreprise.',
            true,
            'Le terminal s’enregistre de façon chiffrée directement sur le service cloud Lifesize (ou via passerelle cloud).'
          ),
          qcm(
            'Quel est le principal avantage des barres de visio modernes Logitech Rally Bar ou Yealink MeetingBar en entreprise M365 ?',
            [
              'Elles embarquent nativement l’application Microsoft Teams Rooms ou Zoom Rooms sans infrastructure de call-control sur site',
              'Elles ne nécessitent ni réseau IP ni caméra',
              'Elles fonctionnent uniquement avec le protocole POP3',
              'Elles imposent d’installer un serveur CUCM local',
            ],
            0,
            'Ces appliances tout-en-un simplifient le déploiement : un câble réseau, un écran HDMI et un compte ressource cloud suffisent.'
          ),
        ],
        undefined,
        { chapter: '1. Vue d’ensemble & Constructeurs', interactiveDiagram: 'visio-vendors' }
      ),
      lesson(
        'Architecture Cisco interactive : Endpoint, CUCM, Expressway & CMS',
        'Dans une architecture vidéo <b>Cisco</b>, chaque boîtier a un rôle précis : l’<b>Endpoint</b> (Room Kit + tablette Room Navigator) filme et sonorise la salle ; le <b>CUCM</b> joue le rôle de standard central qui enregistre les salles et autorise les appels ; l’<b>Active Directory</b> fournit la liste des utilisateurs ; le <b>CMS</b> (Cisco Meeting Server) crée les salons de réunion à plusieurs ; et le duo <b>Expressway-C / Expressway-E</b> joue le rôle de double sas sécurisé entre le réseau interne et Internet. Clique sur chaque équipement ci-dessous pour lire son fonctionnement détaillé et manipuler son interface.',
        'Clique sur un boîtier du schéma (Room Kit, CUCM, CMS, Active Directory, Expressway-C ou -E) pour voir comment il fonctionne étape par étape et tester son écran de gestion.',
        [
          ['Endpoint', 60, 40],
          ['CUCM', 300, 40, 'c'],
          ['Expressway-C', 300, 130],
          ['Expressway-E', 480, 130],
          ['Internet', 540, 40, 'x'],
        ],
        [
          [0, 1, 'SIP'],
          [1, 2, 'Trunk SIP'],
          [2, 3, 'Traversée'],
          [3, 4, 'B2B'],
        ],
        [
          qcm(
            'Au cœur de l’architecture Cisco sur site, quel serveur enregistre les salles (SIP REGISTER) et arbitre les droits d’appel ?',
            ['CUCM (Cisco Unified Communications Manager)', 'Expressway-E seul', 'Un switch PoE', 'Le contrôleur tactile Touch 10'],
            0,
            'CUCM est le moteur de contrôle d’appel interne : il maintient l’état Registered de chaque salle et applique CSS/Partitions.'
          ),
          tf(
            'Expressway-E se place en DMZ (zone tampon côté Internet), tandis qu’Expressway-C reste protégé à l’intérieur du réseau privé (LAN).',
            true,
            'Expressway-C initie une traversée sortante sécurisée (port 7001) vers Expressway-E : aucun port entrant non sollicité n’atteint le LAN.'
          ),
          pa(
            'Remets dans l’ordre le chemin d’un appel salle Cisco → partenaire externe :',
            ['Endpoint (Room Kit)', 'CUCM', 'Expressway-C', 'Expressway-E', 'Partenaire Internet'],
            'Le contrôle d’appel est interne (CUCM) ; les gardes-frontières (C puis E) sécurisent ensuite la sortie vers Internet.'
          ),
          qcm(
            'Dans l’architecture Cisco, quel composant joue le rôle de pont multi-participants (salles virtuelles Spaces, mixage SIP + WebRTC) ?',
            ['CMS (Cisco Meeting Server)', 'TFTP', 'DHCP', 'CDP'],
            0,
            'CMS héberge les ponts de conférence (Spaces) et assure l’interopérabilité entre endpoints SIP et participants navigateur WebRTC.'
          ),
        ],
        undefined,
        { chapter: '2. Bases des salles & Enregistrement', interactiveDiagram: 'cisco-arch', defaultNode: 'endpoint' }
      ),
      lesson(
        'Systèmes de salle Cisco (Room Kit, Board, Desk, Navigator)',
        'Un endpoint de salle Cisco regroupe <b>codec</b>, <b>caméra</b> (suivi automatique de l’orateur), <b>micros</b> et <b>écrans</b>, piloté par une tablette PoE (<i>Touch 10</i> ou <i>Room Navigator</i>). Les gammes : <b>Room Kit</b> (salle de réunion), <b>Board</b> (tableau tactile collaboratif), <b>Desk</b> (bureau individuel). Ils parlent SIP nativement sous <i>RoomOS</i> et partagent l’écran via <b>BFCP</b>.',
        'Salle « Lumière » : un Room Kit Pro + deux écrans HDMI + un Room Navigator PoE sur la table.',
        [
          ['Codec', 300, 85, 'c'],
          ['Caméra', 90, 35],
          ['Micros', 90, 135],
          ['Écrans', 510, 35],
          ['Room Navigator', 510, 135],
        ],
        [
          [0, 1, 'HDMI/USB'],
          [0, 2, 'Audio'],
          [0, 3, 'HDMI'],
          [0, 4, 'PoE'],
        ],
        [
          dd(
            'Associe le matériel Cisco à son usage :',
            [
              ['Room Kit', 'Salle de réunion (codec + caméra + écrans)'],
              ['Board', 'Tableau tactile collaboratif tout-en-un'],
              ['Desk', 'Poste vidéo individuel de bureau'],
              ['Touch 10 / Room Navigator', 'Contrôleur tactile PoE posé sur la table'],
            ],
            'Le codec est le cerveau réseau ; le Touch 10 / Navigator n’est qu’une télécommande IP.'
          ),
          qcm(
            'Quel protocole de signalisation utilisent les endpoints Cisco modernes ?',
            ['SCCP uniquement', 'SIP', 'H.320', 'POP3'],
            1,
            'SIP (avec H.264/H.265 pour la vidéo et BFCP pour le partage) est le standard actuel.'
          ),
          tf(
            'Un Room Kit peut s’enregistrer sur un CUCM tout comme un téléphone IP.',
            true,
            'Oui : il obtient un DN et appelle via CUCM grâce au provisioning.'
          ),
        ],
        undefined,
        { chapter: '2. Bases des salles & Enregistrement', interactiveDiagram: 'cisco-arch', defaultNode: 'endpoint' }
      ),
      lesson(
        'Enregistrement dans CUCM',
        'Dans CUCM on crée un <b>Device</b> (modèle Room Kit, adresse MAC, <b>Device Pool</b>, <b>DN</b> dans une partition). Sur l’endpoint : <i>Provisioning → External Manager = IP du CUCM</i>, mode CUCM. L’endpoint télécharge sa configuration XML depuis le <b>TFTP</b> puis envoie un <b>SIP REGISTER</b>.',
        'Salle « Paris-Lumière » → DN 8001 dans la partition PT_INTERNE ; l’écran web du Room Kit affiche « Registered ».',
        [
          ['Endpoint', 70, 85],
          ['TFTP', 300, 30],
          ['CUCM', 300, 140, 'c'],
        ],
        [
          [0, 1, '1 · Config'],
          [0, 2, '2 · REGISTER'],
        ],
        [
          qcm(
            'Quel paramètre indique à l’endpoint Cisco où trouver le serveur CUCM ?',
            ['External Manager', 'VLAN ID', 'NTP', 'Hostname'],
            0,
            'External Manager (provisioning) = adresse du CUCM/TFTP.'
          ),
          tf(
            'Un DN doit être placé dans une partition pour contrôler qui peut le joindre.',
            true,
            'Une partition (ou <None>) héberge le DN ; elle sert ensuite au filtrage par CSS.'
          ),
          pa(
            'Ordre d’enregistrement d’une salle vidéo sur CUCM :',
            ['Saisie de l’adresse CUCM (External Manager)', 'Téléchargement de la config TFTP', 'Envoi du SIP REGISTER', 'État Registered'],
            'Sans la configuration téléchargée, l’endpoint ne connaît pas son numéro ni son cluster.'
          ),
        ],
        'Endpoint > Provisioning > Mode : CUCM\nExternal Manager : 10.10.1.10',
        { chapter: '2. Bases des salles & Enregistrement', interactiveDiagram: 'cisco-arch', defaultNode: 'cucm' }
      ),
    ],
  },
  {
    id: 'wca',
    name: 'Visio : avancé',
    ic: '🌋',
    lv: [
      lesson(
        'Routage vidéo CUCM (CSS, Partitions, Regions & CAC)',
        'Un appel vidéo = <b>SIP + SDP</b> : les deux côtés négocient codecs et débit. CUCM décide si l’appel est <b>autorisé</b> (<b>CSS</b> de l’appelant → <b>Partition</b> du DN appelé) et quelle bande passante ou quel codec maximum est permis grâce aux <b>Locations</b> (contrôle d’admission CAC inter-sites) et <b>Regions</b> (plafond vidéo en kbps).',
        '8001 appelle 8002 : le CSS de 8001 contient la partition PT_INTERNE de 8002 → appel autorisé en 4096 kbps sur le LAN, bridé à 768 kbps sur le WAN.',
        [
          ['Salle A', 60, 85],
          ['CUCM (CSS/Regions)', 300, 85, 'c'],
          ['Salle B', 540, 85],
        ],
        [
          [0, 1, 'INVITE + SDP'],
          [1, 2, 'Location / Region OK'],
        ],
        [
          dd(
            'Associe le concept CUCM à son rôle :',
            [
              ['Partition', 'Étiquette où « vit » le numéro (DN ou Route Pattern)'],
              ['CSS', 'Liste des partitions joignables par l’appelant'],
              ['Location', 'Contrôle de bande passante inter-sites (CAC)'],
              ['Region', 'Codec et débit vidéo maximum autorisés'],
            ],
            'Partition = étiquette ; CSS = trousseau de clés d’accès ; Location = budget bande passante inter-sites.'
          ),
          qcm(
            'Qui décide quelles destinations un endpoint peut joindre dans CUCM ?',
            ['Le CSS', 'Le Device Pool seul', 'Le câble HDMI', 'L’Expressway-E'],
            0,
            'Le Calling Search Space (CSS) énumère les partitions autorisées.'
          ),
          tf(
            'Une Region limite le codec et le débit vidéo utilisés entre deux groupes d’appareils.',
            true,
            'Ex. : 4 Mbps en LAN et 768 kbps sur un lien WAN contraint.'
          ),
        ],
        undefined,
        { chapter: '1. Routage & Traversée DMZ', interactiveDiagram: 'cisco-arch', defaultNode: 'cucm' }
      ),
      lesson(
        'Expressway-C et -E : traversée DMZ, zones & Search Rules',
        '<b>Expressway-C</b> (LAN) ouvre une connexion de <b>traversée</b> sortante (port 7001) vers <b>Expressway-E</b> (DMZ) : aucun port entrant vers le LAN ! Les <b>zones</b> décrivent les voisins (<i>Neighbor</i> vers CUCM, <i>Traversal</i> entre C et E, <i>DNS</i> vers Internet). Les <b>Search Rules</b> (évaluées par priorité croissante) choisissent la zone cible selon l’alias appelé.',
        'Appel vers bob@partner.com : Search Rule priorité 50 sur C → zone Traversal → E → zone DNS → partenaire.',
        [
          ['CUCM', 55, 85, 'c'],
          ['Expressway-C', 215, 85],
          ['Expressway-E', 385, 85],
          ['Internet', 545, 85, 'x'],
        ],
        [
          [0, 1, 'Zone Neighbor'],
          [1, 2, 'Zone Traversal 7001'],
          [2, 3, 'Zone DNS'],
        ],
        [
          qcm(
            'Qui initie la connexion de traversée entre les deux Expressway ?',
            ['Expressway-E', 'Expressway-C', 'Le partenaire', 'CUCM'],
            1,
            'C (LAN) ouvre la connexion sortante vers E (DMZ) : le pare-feu interne n’autorise aucune connexion entrante.'
          ),
          tf(
            'Les Search Rules sont évaluées de la valeur numérique de priorité la plus basse vers la plus haute.',
            true,
            'La priorité 10 passe avant la priorité 50 ; la première règle qui correspond (en mode Stop) gagne.'
          ),
          pa(
            'Appel salle Cisco → bob@partner.com :',
            ['Salle → CUCM', 'CUCM → Expressway-C', 'Search Rule → zone Traversal', 'Expressway-E → zone DNS', 'Partenaire'],
            'Chaque saut respecte le sens des zones configurées.'
          ),
        ],
        undefined,
        { chapter: '1. Routage & Traversée DMZ', interactiveDiagram: 'cisco-arch', defaultNode: 'expc' }
      ),
      lesson(
        'MRA (Mobile & Remote Access), ICE, STUN/TURN & NAT',
        'Avec <b>MRA</b>, les télétravailleurs (Webex/Jabber ou Room Kit à domicile) s’enregistrent sur le CUCM interne sans VPN ! Le terminal découvre <b>Expressway-E</b> grâce à l’enregistrement DNS externe <code>_collab-edge._tls.&lt;domaine&gt;</code>. Pour que l’audio et la vidéo franchissent les box Internet et pare-feux NAT sans coupure au bout de 30 secondes, <b>ICE</b> (avec <b>STUN</b> et <b>TURN</b>) trouve et relaie le chemin média SRTP.',
        'Camille lance Jabber depuis chez elle : DNS SRV _collab-edge._tls.corp.com → Expressway-E → Expressway-C → CUCM, et TURN relaie les flux SRTP.',
        [
          ['Télétravailleur', 60, 85],
          ['DNS _collab-edge', 205, 35],
          ['Expressway-E (TURN)', 355, 85, 'c'],
          ['Exp-C → CUCM', 540, 85],
        ],
        [
          [0, 1, 'SRV TLS'],
          [0, 2, 'MRA + ICE/TURN'],
          [2, 3, 'Traversée LAN'],
        ],
        [
          qcm(
            'Que permet l’enregistrement DNS public _collab-edge._tls.<domaine> ?',
            [
              'Aux clients distants MRA de découvrir automatiquement Expressway-E sans VPN',
              'De distribuer les adresses IP DHCP sur le LAN',
              'De synchroniser l’heure NTP des switchs',
              'De chiffrer les disques BitLocker',
            ],
            0,
            '_collab-edge._tls est l’enregistrement SRV standard de découverte Mobile and Remote Access.'
          ),
          qcm(
            'Quel protocole résout la traversée NAT des flux audio/vidéo (SRTP) en testant connexions directes et relais TURN ?',
            ['ICE (Interactive Connectivity Establishment)', 'TFTP', 'CDP', 'OSPF'],
            0,
            'ICE s’appuie sur STUN (adresse publique) et TURN (relais média) pour garantir une vidéo bidirectionnelle.'
          ),
          tf(
            'Un appel externe dont l’audio coupe au bout de 30 secondes indique souvent un blocage du flux média RTP/ICE ou un NAT mal configuré sur Expressway-E.',
            true,
            'La signalisation SIP passe, mais faute d’ACK média ou de paquets RTP bidirectionnels, la session est libérée.'
          ),
        ],
        undefined,
        { chapter: '1. Routage & Traversée DMZ', interactiveDiagram: 'cisco-arch', defaultNode: 'expe' }
      ),
      lesson(
        'Certificats Expressway (SAN, mTLS) & Intégration LDAPS',
        'Les échanges SIP/TLS reposent sur des certificats X.509 signés par une <b>CA</b> avec le FQDN (et le domaine pour <b>MRA</b>) dans le champ <b>SAN</b> : C et E doivent se faire confiance mutuellement (<b>mTLS</b>). Côté utilisateurs, <b>LDAP</b> synchronise CUCM avec <b>Active Directory</b> en <b>LDAPS (port 636)</b> : compte <i>bind</i>, <i>Search Base</i>, mappage <i>sAMAccountName</i> et rattachement à la salle via <i>Owner User ID</i>.',
        'exp-e.corp.com porte un certificat public (SAN = exp-e.corp.com + corp.com) ; AD ad1.corp.local synchronise 250 comptes via LDAPS 636.',
        [
          ['Active Directory', 70, 85],
          ['CUCM', 235, 85, 'c'],
          ['Expressway-C', 395, 85],
          ['Expressway-E / CA', 540, 85, 'x'],
        ],
        [
          [0, 1, 'LDAPS 636'],
          [1, 2, 'SIP TLS'],
          [2, 3, 'mTLS + SAN'],
        ],
        [
          qcm(
            'Quel champ du certificat doit contenir le FQDN de l’Expressway (et le domaine MRA) ?',
            ['SAN (Subject Alternative Name)', 'Serial Number', 'Issuer', 'Key Usage'],
            0,
            'Le SAN est vérifié par les serveurs et clients modernes ; le seul CN ne suffit plus.'
          ),
          qcm(
            'Quel port utilise LDAPS pour synchroniser de façon chiffrée CUCM et Active Directory ?',
            ['389', '636', '5061', '8443'],
            1,
            '389 = LDAP en clair ; 636 = LDAP chiffré sur TLS.'
          ),
          tf(
            'Avec LDAP Authentication activé, CUCM vérifie directement le mot de passe dans Active Directory au lieu de le stocker en local.',
            true,
            'Les mots de passe restent dans l’AD ; un compte bind lit l’annuaire et AD valide chaque connexion.'
          ),
          dd(
            'Associe chaque paramètre sécurité / annuaire :',
            [
              ['SAN', 'Liste des FQDN/domaines couverts par le certificat TLS'],
              ['Search Base', 'OU de départ où CUCM cherche les utilisateurs AD'],
              ['sAMAccountName', 'Identifiant AD mappé sur User ID'],
              ['Bind account', 'Compte de service en lecture seule interrogeant AD'],
            ],
            'Certificats valides + LDAPS garantissent une chaîne de confiance sans faille.'
          ),
        ],
        undefined,
        { chapter: '2. Sécurité, Ponts & Qualité', interactiveDiagram: 'cisco-arch', defaultNode: 'ad' }
      ),
      lesson(
        'Ponts multi-participants : CMS (Spaces, CallBridge) vs SFU & WebRTC',
        'Pour réunir plus de deux participants, on utilise un pont de conférence : chez Cisco, le <b>CMS (Cisco Meeting Server)</b> fournit des salles virtuelles permanentes (<b>Spaces</b>) via le service <b>CallBridge</b> et le portail navigateur <b>WebBridge (WebRTC)</b>. Contrairement aux anciens <b>MCU</b> qui recalculaient une image mosaïque lourde en CPU, les ponts modernes s’appuient sur le routage <b>SFU</b> ou le <b>Simulcast</b> pour servir chaque participant à son débit optimal.',
        'Une réunion à 12 : 4 salles Room Kit en SIP via CUCM + 8 télétravailleurs en WebRTC depuis leur navigateur rejoignent le même Space CMS.',
        [
          ['Salles SIP (CUCM)', 60, 45],
          ['Navigateurs WebRTC', 60, 130],
          ['CMS CallBridge / WebBridge', 330, 85, 'c'],
          ['Space Virtuel', 540, 85],
        ],
        [
          [0, 2, 'SIP Trunk'],
          [1, 2, 'HTTPS / WebRTC'],
          [2, 3, 'Mixage & Partage'],
        ],
        [
          qcm(
            'Dans Cisco Meeting Server (CMS), quel service assure le contrôle d’appel et le traitement média des réunions ?',
            ['CallBridge', 'TFTP Server', 'DHCP Relay', 'Sync Agent'],
            0,
            'CallBridge orchestre les conférences (Spaces) et s’appaire avec CUCM et WebBridge.'
          ),
          tf(
            'Un Space CMS est une salle virtuelle permanente joignable aussi bien en SIP depuis un Room Kit que en WebRTC depuis un navigateur.',
            true,
            'C’est l’un des grands atouts d’un pont d’entreprise : unifier terminaux matériels et navigateurs.'
          ),
          qcm(
            'Pourquoi le Simulcast / SVC dans un SFU améliore-t-il l’expérience des réunions multi-sites ?',
            [
              'Chaque participant reçoit une résolution adaptée à sa bande passante sans ralentir les autres',
              'Il force tout le monde en noir et blanc',
              'Il désactive l’audio dès qu’on partage l’écran',
              'Il impose de couper le pare-feu',
            ],
            0,
            'Un collègue en 4G reçoit du 360p fluide pendant que la salle fibre reçoit du 1080p net.'
          ),
        ],
        undefined,
        { chapter: '2. Sécurité, Ponts & Qualité', interactiveDiagram: 'cisco-arch', defaultNode: 'cms' }
      ),
      lesson(
        'Interopérabilité B2B (SIP/H.323, BFCP vs H.239) & QoS vidéo',
        'En appel B2B entre constructeurs (Cisco, Polycom, Lifesize…), il faut souvent faire dialoguer <b>SIP</b> et parfois d’anciens parcs <b>H.323</b> (Expressway ou Poly DMA assurent l’interworking) ainsi que le partage d’écran (<b>BFCP</b> en SIP, <b>H.239</b> en H.323). Enfin, la vidéo est sensible aux pertes et à la gigue : on applique la <b>QoS</b> en marquant la voix en <b>DSCP EF (46)</b> et la vidéo interactive en <b>DSCP AF41 (34)</b>.',
        'Sur le WAN, un téléchargement saturant la ligne ne saccade pas la visio si les routeurs priorisent DSCP EF (voix) et AF41 (vidéo).',
        [
          ['Cisco / Poly SIP', 65, 45],
          ['Ancien H.323', 65, 130],
          ['Passerelle Interworking + QoS', 310, 85, 'c'],
          ['Partenaire B2B', 540, 85, 'x'],
        ],
        [
          [0, 2, 'BFCP · AF41'],
          [1, 2, 'H.239 · Interop'],
          [2, 3, 'H.264 / SRTP'],
        ],
        [
          dd(
            'Associe chaque protocole d’interopérabilité ou marquage QoS :',
            [
              ['BFCP', 'Contrôle du partage de contenu/écran en SIP'],
              ['H.239', 'Équivalent du double flux présentation en H.323'],
              ['DSCP EF (46)', 'Priorité maximale réservée aux paquets voix RTP'],
              ['DSCP AF41 (34)', 'Priorité dédiée aux flux vidéo interactifs'],
            ],
            'Séparer voix, vidéo et partage de données garantit une réunion lisible même sur un lien chargé.'
          ),
          qcm(
            'Sur un réseau surchargé, quel symptôme indique une absence de QoS pour la visioconférence ?',
            [
              'Image figée/pixelisée et voix hachée dès qu’un gros transfert de fichiers démarre',
              'L’écran HDMI change de langue tout seul',
              'Les câbles Ethernet changent de couleur',
              'L’heure NTP avance de 12 heures',
            ],
            0,
            'Sans files d’attente prioritaires (DSCP EF/AF41), les paquets temps réel subissent gigue et pertes derrière le trafic data.'
          ),
          tf(
            'Expressway permet de convertir (interworking) un appel SIP en H.323 (et BFCP en H.239) pour appeler d’anciens terminaux partenaires.',
            true,
            'La fonction interworking préserve la compatibilité avec les parcs historiques Polycom/Lifesize.'
          ),
        ],
        undefined,
        { chapter: '2. Sécurité, Ponts & Qualité', interactiveDiagram: 'visio-vendors' }
      ),
    ],
  },
  {
    id: 'tel',
    name: 'Téléphonie : bases',
    ic: '☎️',
    lv: [
      lesson(
        'Comprendre la téléphonie sur IP (ToIP) dans son ensemble',
        '<b>À quoi sert la téléphonie IP (ToIP) ?</b> Autrefois, chaque bureau avait une prise téléphonique séparée reliée à un vieil autocommutateur (PABX). En <b>ToIP</b>, la voix voyage comme des paquets de données classiques sur le même câble réseau que les ordinateurs ! Un serveur central appelé <b>IPBX</b> ou <b>CUCM</b> (Cisco Unified Communications Manager) joue le rôle de standard automatique : il enregistre les téléphones, sait qui possède quel numéro interne et établit les appels. Deux protocoles se partagent le travail : <b>SIP</b> (qui compose, fait sonner et raccroche) et <b>RTP</b> (qui transporte votre voix en direct). Enfin, pour joindre les numéros fixes et mobiles externes (le réseau téléphonique public PSTN), une passerelle frontière appelée <b>CUBE</b> relie l’entreprise à l’opérateur télécom.',
        'Tu appelles un collègue : ton téléphone IP parle en SIP avec le serveur CUCM pour faire sonner son poste, puis vos voix circulent directement entre vos deux téléphones via RTP.',
        [
          ['Téléphone IP A', 65, 85],
          ['CUCM (Standard IP)', 300, 35, 'c'],
          ['Téléphone IP B', 535, 85],
          ['CUBE → Opérateur', 300, 145, 'x'],
        ],
        [
          [0, 1, 'SIP (sonnerie)'],
          [1, 2, 'SIP (mise en relation)'],
          [0, 2, 'RTP (voix en direct)'],
          [1, 3, 'Appels externes'],
        ],
        [
          qcm(
            'Dans un appel téléphonique sur IP, quels sont les deux rôles bien séparés joués par les protocoles SIP et RTP ?',
            [
              'SIP compose, fait sonner et raccroche l’appel ; RTP transporte réellement la voix en direct',
              'SIP transporte l’électricité et RTP affiche l’écran tactile',
              'SIP sert uniquement au Wi-Fi et RTP aux imprimantes',
              'Ils font exactement la même chose',
            ],
            0,
            'SIP est la signalisation (comme composer le numéro et décrocher), tandis que RTP est le tuyau audio qui transporte votre conversation.'
          ),
          tf(
            'En téléphonie sur IP (ToIP), les téléphones de bureau se branchent directement sur le réseau informatique Ethernet (souvent alimentés en PoE par le switch).',
            true,
            'Un seul câble réseau suffit même parfois pour alimenter le téléphone en PoE et relier le PC derrière lui.'
          ),
          dd(
            'Associe chaque brique de base de la téléphonie d’entreprise à son rôle simple :',
            [
              ['CUCM (IPBX)', 'Serveur central qui enregistre les téléphones et gère les numéros'],
              ['SIP', 'Signalisation : composer, sonner, décrocher, raccrocher'],
              ['RTP', 'Transport en continu de la voix numérisée'],
              ['CUBE / Opérateur', 'Passerelle vers les numéros externes fixes et mobiles (PSTN)'],
            ],
            'Ces 4 notions résument toute l’architecture d’un système téléphonique IP.'
          ),
        ]
      ),
      lesson(
        'Éléments d’un cluster CUCM & carrefour multi-sites SME',
        'Dans une entreprise, plusieurs serveurs travaillent ensemble au sein d’un <b>cluster CUCM</b> : le <b>Publisher</b> détient la base de données maître (seul serveur où l’on écrit la configuration), les <b>Subscribers</b> reçoivent une copie en lecture seule et traitent les appels du quotidien, le <b>TFTP</b> distribue les fichiers de configuration et firmwares, et <b>IM&P</b> gère la présence (« En appel / Disponible »). Quand une société possède plusieurs pays (Lyon, Paris, New York), on relie chaque cluster local à un carrefour central appelé <b>SME</b> (Session Management Edition) afin d’éviter un plat de spaghettis de liaisons.',
        'Si le Publisher redémarre pour maintenance, les appels continuent normalement grâce aux Subscribers ; et pour appeler New York depuis Lyon, l’appel passe par le carrefour SME.',
        [
          ['Publisher', 300, 30, 'c'],
          ['Subscriber 1', 100, 110],
          ['Subscriber 2', 300, 140],
          ['TFTP', 500, 110],
          ['SME (Multi-sites)', 540, 30, 'x'],
        ],
        [
          [0, 1, 'Réplication'],
          [0, 2, 'Réplication'],
          [0, 3, 'Réplication'],
          [0, 4, 'Trunk inter-sites'],
        ],
        [
          dd(
            'Associe chaque serveur du cluster à son rôle :',
            [
              ['Publisher', 'Base de données maître en écriture'],
              ['Subscriber', 'Traitement quotidien des appels des téléphones'],
              ['TFTP', 'Distribue fichiers de config XML et firmwares'],
              ['SME', 'Hub central reliant plusieurs clusters de sites/pays'],
            ],
            'Séparer écriture (Publisher) et traitement d’appels (Subscribers) assure la haute disponibilité.'
          ),
          qcm(
            'Que devient le service d’appels si le Publisher est momentanément coupé ?',
            ['Tout s’arrête instantanément', 'Les appels continuent via les Subscribers', 'Les téléphones perdent leurs numéros', 'Le réseau Ethernet coupe'],
            1,
            'La base est répliquée sur les Subscribers : les appels continuent, on ne peut simplement plus modifier la configuration.'
          ),
          tf(
            'Avec un SME, chaque cluster régional n’a besoin que d’un lien (trunk) vers le SME au lieu d’être relié à tous les autres pays.',
            true,
            'On remplace un maillage complexe entre N sites par une architecture en étoile claire et évolutive.'
          ),
          pa(
            'Chemin d’un appel Lyon → New York via SME :',
            ['Téléphone Lyon', 'CUCM Lyon', 'SME', 'CUCM New York', 'Téléphone NYC'],
            'Le trafic passe du cluster local au carrefour SME avant de rejoindre le cluster destinataire.'
          ),
        ]
      ),
      lesson(
        'Démarrage d’un téléphone IP (VLAN Voix, DHCP option 150, TFTP)',
        'Quand tu branches un téléphone IP neuf sur une prise murale : 1) Il découvre son <b>VLAN Voix</b> grâce aux protocoles <b>CDP</b> ou <b>LLDP-MED</b> envoyés par le switch. 2) Il demande une adresse IP au serveur <b>DHCP</b>, qui lui donne aussi l’<b>option 150</b> (adresse IP du serveur TFTP). 3) Il télécharge son fichier de configuration <code>SEP&lt;MAC&gt;.cnf.xml</code> et son firmware depuis le <b>TFTP</b>. 4) Il s’enregistre (<i>Registration</i>) auprès de son serveur CUCM.',
        'Un poste SEP001122334455 démarre : VLAN Voix 20, IP 10.20.1.57, option 150 = 10.1.1.20, téléchargement du XML puis affichage du numéro sur l’écran.',
        [
          ['Téléphone', 60, 85],
          ['Switch (VLAN Voix)', 200, 30],
          ['DHCP (Opt 150)', 200, 140],
          ['TFTP', 385, 85],
          ['CUCM', 540, 85, 'c'],
        ],
        [
          [0, 1, '1 · CDP/LLDP'],
          [0, 2, '2 · IP + Opt 150'],
          [0, 3, '3 · Config XML'],
          [0, 4, '4 · Register'],
        ],
        [
          pa(
            'Remets dans l’ordre les 4 étapes de démarrage d’un téléphone IP :',
            ['Découverte du VLAN voix (CDP/LLDP)', 'DHCP (IP + option 150)', 'TFTP : config XML et firmware', 'Enregistrement auprès du CUCM'],
            'Sans option 150, le téléphone obtient une IP mais ignore où télécharger sa configuration.'
          ),
          qcm(
            'Que contient l’option DHCP 150 utilisée par les téléphones IP Cisco ?',
            ['La passerelle par défaut', 'L’adresse IP du ou des serveurs TFTP', 'Le mot de passe utilisateur', 'Le nom du VLAN'],
            1,
            'Option 150 = adresse(s) IP du serveur TFTP.'
          ),
          tf(
            'Le téléphone télécharge directement son fichier SEP<MAC>.cnf.xml depuis le serveur TFTP (et non depuis le serveur DHCP).',
            true,
            'Le DHCP ne fait qu’indiquer l’adresse IP du TFTP via l’option 150.'
          ),
        ],
        'ip dhcp pool VOIX\n network 10.20.1.0 255.255.255.0\n default-router 10.20.1.1\n option 150 ip 10.1.1.20'
      ),
      lesson(
        'Configurer les téléphones dans CUCM (Device, Pool, DN, Partition)',
        'Dans l’interface web du CUCM, chaque poste physique est un <b>Device</b> identifié par son modèle et son adresse <b>MAC</b>. On lui attache un <b>Device Pool</b> (qui regroupe région, fuseau horaire, serveur CUCM), un <b>Phone Button Template</b> (disposition des touches de ligne/raccourcis) et un ou plusieurs <b>DN (Directory Number)</b> rangés dans une <b>Partition</b>. Pour les bureaux flexibles (hot-desking), un <b>Device Profile</b> permet à l’utilisateur de se connecter avec son profil sur n’importe quel poste (<i>Extension Mobility</i>).',
        'Phone SEP001122334455 → Device Pool PARIS → Ligne 1 = DN 2001 dans la partition PT_INTERNE.',
        [
          ['Device (MAC)', 300, 85, 'c'],
          ['Device Pool', 110, 35],
          ['Button Template', 110, 135],
          ['DN 2001', 500, 35],
          ['Partition', 500, 135],
        ],
        [
          [0, 1, 'Paramètres site'],
          [0, 2, 'Touches'],
          [0, 3, 'Ligne 1'],
          [3, 4, 'Appartient'],
        ],
        [
          dd(
            'Associe chaque objet CUCM à sa fonction :',
            [
              ['Device Pool', 'Regroupe paramètres communs d’un site (CUCM Group, Region, Date/Time)'],
              ['DN (Directory Number)', 'Numéro de téléphone attribué à une ligne'],
              ['Phone Button Template', 'Disposition des touches physiques/programmables du poste'],
              ['Device Profile', 'Profil personnel chargé via Extension Mobility'],
            ],
            'Les modèles et pools évitent de configurer chaque téléphone de zéro.'
          ),
          qcm(
            'Où définit-on le numéro interne (ex. 2001) attribué à un téléphone dans CUCM ?',
            ['Dans l’option DHCP 150', 'Dans le Directory Number (DN) associé à la ligne', 'Dans le câble Ethernet', 'Dans le switch PoE'],
            1,
            'Le DN porte le numéro et sa partition.'
          ),
          tf(
            'Un même DN peut être configuré sur plusieurs téléphones à la fois pour créer une ligne partagée (Shared Line).',
            true,
            'Pratique pour un secrétariat ou un accueil : plusieurs postes sonnent simultanément.'
          ),
        ]
      ),
      lesson(
        'Premiers appels & SIP Trunk (INVITE, 180, 200 OK, ACK)',
        'Pour relier un cluster CUCM à un autre système (un SME, un autre IPBX ou un SBC CUBE), on crée un <b>SIP Trunk</b> : c’est une liaison logique sur le réseau IP utilisant le port <b>5060</b> (en clair TCP/UDP) ou <b>5061</b> (chiffré TLS). Lorsqu’un appel démarre, la conversation de signalisation suit une séquence précise : <b>INVITE</b> (demande d’appel) → <b>100 Trying</b> → <b>180 Ringing</b> (ça sonne !) → <b>200 OK</b> (décroché !) → <b>ACK</b> (confirmation finale), puis la voix passe en RTP.',
        'CUCM Lyon envoie un SIP INVITE vers 10.9.9.9:5060 ; dès le 200 OK + ACK, la voix circule entre les deux postes.',
        [
          ['CUCM A', 75, 85, 'c'],
          ['SIP Trunk (5060/5061)', 300, 85],
          ['CUCM B / SME', 525, 85, 'c'],
        ],
        [
          [0, 1, 'INVITE / 180 / 200 OK / ACK'],
          [1, 2, 'Puis flux audio RTP'],
        ],
        [
          qcm(
            'Quel port utilise SIP chiffré sur TLS ?',
            ['5060', '5061', '443', '69'],
            1,
            '5060 = SIP en clair (TCP/UDP) ; 5061 = SIP chiffré sur TLS.'
          ),
          tf(
            'Un SIP Trunk nécessite de tirer un câble physique téléphonique dédié entre deux bâtiments.',
            false,
            'C’est une liaison purement logique circulant sur le réseau IP.'
          ),
          pa(
            'Remets dans l’ordre l’établissement d’un appel SIP :',
            ['INVITE', '100 Trying', '180 Ringing', '200 OK', 'ACK'],
            'Le 200 OK annonce que le correspondant a décroché ; l’ACK ouvre la conversation.'
          ),
        ]
      ),
    ],
  },
  {
    id: 'tela',
    name: 'Téléphonie : avancé',
    ic: '📞',
    lv: [
      lesson(
        'Routage CUCM avancé : CSS, Partitions, Route Patterns & E.164',
        'Dans CUCM, le contrôle des appels repose sur le couple <b>Partition</b> (étiquette où vit un numéro ou un motif) et <b>CSS (Calling Search Space)</b> (trousseau de partitions qu’un appelant a le droit de joindre). Quand un numéro externe est composé, la chaîne suit : <b>CSS → Route Pattern → Route List → Route Group → SIP Trunk</b>. En entreprise internationale, on normalise tous les numéros au format universel <b>E.164</b> (ex. <code>+33140001122</code>, pattern <code>\\+1.!</code>) afin d’éviter tout conflit entre sites.',
        'Lyon compose +1 212… : le pattern \\+1.! → Route List → Route Group → trunk vers le SME → cluster NYC.',
        [
          ['Téléphone', 55, 40],
          ['CSS', 190, 40],
          ['Route Pattern', 325, 40],
          ['Route List', 460, 40],
          ['Route Group', 460, 130],
          ['Trunk SME', 325, 130, 'c'],
        ],
        [
          [0, 1, ''],
          [1, 2, ''],
          [2, 3, ''],
          [3, 4, ''],
          [4, 5, ''],
        ],
        [
          pa(
            'Chaîne complète de routage d’un appel sortant dans CUCM :',
            ['CSS', 'Route Pattern', 'Route List', 'Route Group', 'Trunk SIP'],
            'La Route List permet de basculer automatiquement sur un second Route Group en cas de panne.'
          ),
          dd(
            'Associe chaque maillon du plan de numérotation :',
            [
              ['Partition', 'Étiquette logique protégeant un DN ou Route Pattern'],
              ['CSS', 'Liste des partitions accessibles par l’appelant'],
              ['Route Pattern', 'Modèle de numéro reconnu (ex. \\+33.!)'],
              ['Route List', 'Liste ordonnée de Route Groups offrant une redondance'],
            ],
            'Partition = cible ; CSS = droit d’accès de l’appelant.'
          ),
          qcm(
            'Dans un Route Pattern CUCM, que signifie le joker « ! » ?',
            ['Un seul chiffre exactement', 'Une suite d’au moins un chiffre de longueur quelconque', 'Une pause de 2 secondes', 'Un caractère interdit'],
            1,
            'X représente un chiffre unique ; ! correspond à un nombre quelconque de chiffres.'
          ),
          tf(
            'Normaliser les numéros au format E.164 (+ indicatif pays) sur le SME supprime les conflits si deux pays utilisent les mêmes extensions internes.',
            true,
            'E.164 garantit un plan de numérotation mondial sans ambiguïté.'
          ),
        ]
      ),
      lesson(
        'Cisco CUBE (SBC) : rôle frontière, transcodage & media flow',
        'Le <b>CUBE</b> (<i>Cisco Unified Border Element</i>, sur routeur IOS-XE) est le <b>SBC (Session Border Controller)</b> qui sépare le cœur interne (CUCM) de l’opérateur télécom (ITSP). Il assure 4 missions critiques : <b>Topology Hiding</b> (cacher les adresses IP privées internes), <b>Normalisation SIP</b> (réécrire les en-têtes SIP incompatibles), <b>Transcodage</b> (convertir G.711 ↔ G.729) et <b>Contrôle média</b> via <code>media flow-through</code> (les paquets audio RTP transitent par le CUBE au lieu de partir directement).',
        'Un appel entrant de l’opérateur arrive sur l’interface externe du CUBE, qui masque les IP internes et le transmet au CUCM.',
        [
          ['CUCM (LAN)', 65, 85, 'c'],
          ['CUBE (SBC IOS-XE)', 300, 85, 'c'],
          ['Opérateur SIP (ITSP)', 535, 85, 'x'],
        ],
        [
          [0, 1, 'SIP interne (G.711)'],
          [1, 2, 'SIP externe (Topology Hiding)'],
        ],
        [
          qcm(
            'Que signifie CUBE dans l’écosystème Cisco ToIP ?',
            ['Cisco Unified Border Element', 'Call Unit Basic Engine', 'Cluster Unified Backup', 'Cisco Universal Bridge'],
            0,
            'Le CUBE est le Session Border Controller (SBC) exécuté sur routeurs IOS-XE.'
          ),
          tf(
            'En mode « media flow-through », les flux audio RTP traversent le CUBE, ce qui permet le transcodage et le masquage des IP internes.',
            true,
            'En media flow-around, le RTP tente d’aller en direct, ce qui empêche le masquage complet côté opérateur.'
          ),
          dd(
            'Associe chaque fonction du SBC CUBE à sa description :',
            [
              ['Topology hiding', 'Masquer les adresses IP du cluster CUCM interne'],
              ['Normalisation SIP', 'Adapter ou réécrire les en-têtes SIP entre CUCM et opérateur'],
              ['Transcodage', 'Convertir les flux audio entre deux codecs différents (ex. G.711/G.729)'],
              ['Sécurité frontière', 'Filtrer les appels autorisés et limiter les sessions'],
            ],
            'Un SBC est indispensable entre un réseau d’entreprise privé et un opérateur SIP public.'
          ),
        ],
        'voice service voip\n mode border-element\n allow-connections sip to sip\n sip\n  bind control source-interface Gi0/0/0\n  bind media source-interface Gi0/0/0'
      ),
      lesson(
        'Appels externes & Dial-Peers IOS-XE (404 vs 488)',
        'Sur le CUBE, chaque appel traverse deux segments configurés par des <b>dial-peers VoIP</b> : un <b>dial-peer entrant</b> (sélectionné via <code>incoming called-number</code> ou <code>answer-address</code>) et un <b>dial-peer sortant</b> (sélectionné via <code>destination-pattern</code> + <code>session target ipv4:…</code>). Si aucun dial-peer ne correspond, le CUBE rejette l’appel (<b>404 Not Found</b>) ; si aucun codec ou profil média commun n’est trouvé dans l’offre SDP, il répond <b>488 Not Acceptable Here</b>.',
        'Appel sortant 9 + 04 78… : CUCM → CUBE (dial-peer 100 entrant → dial-peer 200 sortant) → Opérateur.',
        [
          ['CUCM', 60, 85, 'c'],
          ['CUBE (dp 100 in → dp 200 out)', 300, 85, 'c'],
          ['Opérateur', 540, 85, 'x'],
        ],
        [
          [0, 1, 'dial-peer 100 in'],
          [1, 2, 'dial-peer 200 out'],
        ],
        [
          pa(
            'Traversée d’un appel sortant vers l’opérateur :',
            ['Composition du numéro', 'Route Pattern CUCM', 'Trunk vers CUBE', 'Dial-peer entrant', 'Dial-peer sortant', 'Opérateur'],
            'Le CUBE choisit toujours un dial-peer pour l’entrée puis un autre pour la sortie.'
          ),
          qcm(
            'Quelle commande sélectionne le dial-peer entrant sur un CUBE ?',
            ['destination-pattern', 'incoming called-number', 'session target ipv4:…', 'dtmf-relay'],
            1,
            'incoming called-number (ou answer-address / uri) sélectionne la patte entrante.'
          ),
          qcm(
            'Que signifie le code d’erreur SIP « 488 Not Acceptable Here » lors d’un appel ?',
            ['Échec de négociation SDP (codec ou profil média incompatible)', 'Téléphone éteint', 'TFTP introuvable', 'Mot de passe AD expiré'],
            0,
            '404 = route absente ; 488 = désaccord média/codec SDP ; 486 = occupé.'
          ),
        ],
        'dial-peer voice 100 voip\n session protocol sipv2\n incoming called-number 9T\n!\ndial-peer voice 200 voip\n destination-pattern 9T\n session target ipv4:203.0.113.10\n codec g711alaw'
      ),
      lesson(
        'Certificats CUCM / CUBE, Trustpoints, ITL/CTL & SIP TLS',
        'CUCM gère des certificats distincts selon les usages : <b>CallManager</b> (signalisation SIP/SCCP TLS), <b>tomcat</b> (interface web admin/TFTP HTTPS), <b>ipsec</b> et <b>TVS</b>. Pour chiffrer un trunk SIP en <b>TLS (port 5061)</b> vers un CUBE, chacun doit approuver la CA de l’autre : côté IOS-XE, on crée un <b>trustpoint</b> (<code>crypto pki trustpoint</code>), on authentifie la CA et on enrôle le certificat. Les téléphones, eux, valident le cluster grâce à la liste <b>ITL</b> (et <b>CTL</b> en mode sécurisé).',
        'Après renouvellement du certificat CallManager, une commande utils itl reset régénère la confiance des postes IP.',
        [
          ['Autorité CA', 300, 30, 'x'],
          ['CUCM (CallManager / ITL)', 110, 125, 'c'],
          ['CUBE (Trustpoint)', 490, 125, 'c'],
        ],
        [
          [0, 1, 'Certificat'],
          [0, 2, 'Certificat'],
          [1, 2, 'SIP TLS 5061 + SRTP'],
        ],
        [
          qcm(
            'Quel certificat CUCM sécurise la signalisation SIP/SCCP TLS avec les téléphones et trunks ?',
            ['CallManager', 'tomcat', 'ipsec', 'TVS'],
            0,
            'CallManager = signalisation et enregistrement sécurisé ; tomcat = portail web.'
          ),
          tf(
            'Si les certificats sont changés sans mettre à jour la confiance ITL ou sans service TVS joignable, les téléphones peuvent refuser leur nouvelle config.',
            true,
            'L’ITL protège les téléphones contre l’usurpation de serveur TFTP/CUCM.'
          ),
          pa(
            'Ordre de mise en place TLS côté CUBE :',
            ['Créer le trustpoint', 'Authentifier la CA', 'Générer la CSR et importer le certificat signé', 'Activer TLS dans sip-ua'],
            'Il faut d’abord faire confiance à la CA avant d’importer le certificat signé.'
          ),
        ],
        'crypto pki trustpoint CUBE-TP\n subject-name cn=cube1.corp.com\n!\ncrypto pki authenticate CUBE-TP\ncrypto pki enroll CUBE-TP\ncrypto pki import CUBE-TP certificate\n!\nsip-ua\n transport tcp tls\n crypto signaling default trustpoint CUBE-TP'
      ),
      lesson(
        'Intégration LDAPS (636) & IM&P (XMPP 5222, Sync Agent)',
        'CUCM se synchronise avec <b>Active Directory</b> via <b>LDAPS (port 636)</b> : on déclare un compte de service <i>bind</i>, la <i>Search Base</i> (ex. <code>ou=Users,dc=corp,dc=local</code>), l’attribut <i>sAMAccountName</i> et <i>LDAP Authentication</i> pour que l’AD valide les mots de passe. Côté collaboration, le cluster <b>IM&P</b> (Instant Messaging & Presence) ajoute messagerie et statut d’appel : les clients Jabber parlent <b>XMPP (5222)</b> avec l’IM&P tandis que le service <b>Sync Agent</b> copie les utilisateurs depuis CUCM et que le <b>trunk SIP de présence</b> remonte l’état des lignes.',
        'Marie passe un appel sur son téléphone fixe : CUCM prévient l’IM&P via le trunk de présence et ses collègues voient aussitôt « En appel » dans Jabber.',
        [
          ['Active Directory', 60, 85],
          ['CUCM', 225, 85, 'c'],
          ['IM&P (Sync Agent / XCP)', 390, 85, 'c'],
          ['Client Jabber', 545, 85],
        ],
        [
          [0, 1, 'LDAPS 636'],
          [1, 2, 'Sync Agent + Trunk SIP'],
          [2, 3, 'XMPP 5222'],
        ],
        [
          qcm(
            'Quel service copie automatiquement les utilisateurs importés dans CUCM vers le cluster IM&P ?',
            ['Sync Agent', 'TFTP Server', 'DHCP Relay', 'CUBE'],
            0,
            'Sync Agent synchronise la base utilisateurs vers IM&P, puis Presence Engine et XCP Router gèrent statut et messages.'
          ),
          qcm(
            'Quel port utilise Jabber pour communiquer en XMPP avec le serveur IM&P ?',
            ['5222', '636', '123', '69'],
            0,
            '5222 = XMPP client ; 636 = LDAPS vers l’Active Directory.'
          ),
          tf(
            'L’IM&P remplace CUCM pour router les appels vocaux des téléphones fixes.',
            false,
            'Faux : IM&P gère présence et messagerie instantanée ; CUCM reste le moteur d’appels.'
          ),
          dd(
            'Associe chaque paramètre annuaire / présence :',
            [
              ['LDAPS 636', 'Synchronisation chiffrée entre CUCM et Active Directory'],
              ['Search Base', 'OU racine de recherche des comptes utilisateurs AD'],
              ['Presence Engine', 'Service IM&P calculant l’état Disponible / En appel'],
              ['UC Service Profile', 'Profil assignant annuaire, messagerie et présence à l’utilisateur'],
            ],
            'L’intégration AD + IM&P unifie comptes, mots de passe et statut temps réel.'
          ),
        ]
      ),
      lesson(
        'Survie SRST, Locations/CAC, QoS Voix (DSCP EF) & Direct Routing',
        'Sur un site distant relié par un lien WAN, que se passe-t-il si la fibre opérateur coupe ? Grâce à <b>SRST (Survivable Remote Site Telephony)</b>, le routeur local prend automatiquement le relais comme mini-IPBX de secours pour garder les appels internes et vers le PSTN local ! En fonctionnement normal, les <b>Locations (CAC)</b> limitent le nombre d’appels simultanés sur le WAN, et la <b>QoS</b> marque les paquets audio en <b>DSCP EF (46)</b> pour qu’ils passent toujours avant le trafic bureautique. Enfin, les architectures modernes raccordent aussi le SBC (CUBE ou AudioCodes) en <b>Direct Routing</b> vers Microsoft Teams.',
        'La fibre WAN de l’agence de Nantes tombe : en quelques secondes, les téléphones basculent sur le routeur local en mode SRST et les appels d’urgence continuent.',
        [
          ['Téléphones Site Distant', 70, 85],
          ['Routeur Local (SRST + QoS EF)', 300, 85, 'c'],
          ['WAN (CAC Location)', 470, 40],
          ['CUCM Central / SBC Teams', 540, 125, 'x'],
        ],
        [
          [0, 1, 'Secours SRST si WAN coupé'],
          [1, 2, 'DSCP EF (46)'],
          [2, 3, 'Vers CUCM / Cloud'],
        ],
        [
          qcm(
            'À quoi sert la fonctionnalité SRST sur un site distant ?',
            [
              'Permettre au routeur local de prendre le relais des téléphones si le WAN vers le CUCM central tombe',
              'Distribuer les fonds d’écran Windows',
              'Remplacer les certificats PKI',
              'Supprimer le besoin de VLAN voix',
            ],
            0,
            'SRST (Survivable Remote Site Telephony) maintient la continuité téléphonique locale en cas de coupure WAN.'
          ),
          qcm(
            'Quelle valeur DSCP est la norme pour marquer en priorité absolue les paquets audio RTP (voix) ?',
            ['EF (46)', 'BE (0)', 'CS1 (8)', 'AF11 (10)'],
            0,
            'DSCP EF (Expedited Forwarding, valeur 46) garantit une latence minimale et zéro perte pour la voix.'
          ),
          tf(
            'Les Locations CUCM servent au contrôle d’admission d’appel (CAC) afin de ne pas saturer un lien WAN avec trop d’appels simultanés.',
            true,
            'Chaque appel déduit son budget de bande passante de la Location du site.'
          ),
        ]
      ),
    ],
  },
  {
    id: 'tell',
    name: 'Labo Téléphonie',
    ic: '🧪',
    lv: [
      lesson(
        'Labo 1/4 : Provisioning DHCP (option 150) & TFTP d’un poste IP',
        'Étape 1/4 du labo ToIP : avant qu’un téléphone IP puisse s’enregistrer sur CUCM, il doit obtenir son <b>VLAN Voix</b>, son bail <b>DHCP</b> avec l’<b>option 150</b> (IP du TFTP) et télécharger son fichier XML <code>SEP&lt;MAC&gt;.cnf.xml</code>.',
        'Pool VOIX 10.20.1.0/24 pointant vers le TFTP 10.1.1.20 pour le téléphone SEP001122334455.',
        [
          ['Switch PoE', 70, 85],
          ['DHCP Server', 250, 40],
          ['TFTP Server', 250, 130],
          ['Téléphone IP', 490, 85, 'c'],
        ],
        [
          [0, 3, 'VLAN Voix'],
          [1, 3, 'IP + Opt 150'],
          [2, 3, 'SEP<MAC>.cnf.xml'],
        ],
        [
          lab(
            'Complète les paramètres de provisioning d’un téléphone IP Cisco :',
            [
              ['Option DHCP indiquant l’adresse IP du serveur TFTP', ['150', 'option 150'], 'numéro d’option'],
              ['Protocole utilisé par le switch pour annoncer le VLAN voix Cisco', ['CDP', 'LLDP', 'CDP/LLDP'], 'CDP / LLDP'],
              ['Extension des fichiers de configuration téléphonique sur TFTP', ['.cnf.xml', 'cnf.xml', 'XML'], '.cnf.xml'],
            ],
            'CDP/LLDP donne le VLAN voix, DHCP option 150 fournit l’IP TFTP, et le poste télécharge SEP<MAC>.cnf.xml.'
          ),
          qcm(
            'Que se passe-t-il si l’option 150 manque dans la configuration DHCP du VLAN Voix ?',
            [
              'Le téléphone obtient une IP mais reste bloqué sans savoir où récupérer sa configuration TFTP',
              'Le téléphone passe automatiquement en fibre optique',
              'Le routeur CUBE se réinitialise',
              'Active Directory supprime le compte utilisateur',
            ],
            0,
            'Sans option 150 (ou ITL préchargée), le téléphone ne trouve aucun serveur TFTP.'
          ),
        ],
        'ip dhcp pool VOIX\n network 10.20.1.0 255.255.255.0\n default-router 10.20.1.1\n option 150 ip 10.1.1.20',
        { practiceLab: { track: 'toip', labIdx: 0 } }
      ),
      lesson(
        'Labo 2/4 : Routage CUCM & SIP Trunk (Partition, CSS, Route Pattern)',
        'Étape 2/4 : tu configures le routage des appels dans CUCM. Un téléphone ne peut appeler un numéro ou un <b>Route Pattern</b> que si son <b>CSS</b> inclut la <b>Partition</b> cible, qui oriente ensuite vers une <b>Route List</b> puis un <b>SIP Trunk</b>.',
        'Créer PT_SORTANT, l’inclure dans CSS_EMPLOYE et router 0[1-9]XXXXXXXX vers TRUNK_CUBE sur port 5060/5061.',
        [
          ['Téléphone (CSS)', 65, 85],
          ['Route Pattern (Partition)', 290, 85, 'c'],
          ['SIP Trunk → CUBE', 525, 85, 'x'],
        ],
        [
          [0, 1, 'CSS autorise Partition'],
          [1, 2, 'RL → RG → Trunk'],
        ],
        [
          lab(
            'Complète les objets CUCM à configurer pour un appel sortant :',
            [
              ['Objet assigné à l’appelant listant les partitions joignables', ['CSS', 'Calling Search Space'], 'acronyme'],
              ['Objet contenant le masque de numéro composé (ex. \\+33.!)', ['Route Pattern'], 'Route …'],
              ['Port par défaut d’un SIP Trunk chiffré sur TLS', ['5061'], 'nombre'],
            ],
            'CSS autorise les Partitions ; Route Pattern pointe vers Route List/Group/Trunk ; SIP TLS utilise 5061.'
          ),
          tf(
            'Si un téléphone a pour CSS <None>, il ne peut joindre que les numéros placés dans la partition <None>.',
            true,
            'Tout numéro placé dans une partition nommée (ex. PT_INTERNE) restera inaccessible.'
          ),
        ],
        undefined,
        { practiceLab: { track: 'toip', labIdx: 1 } }
      ),
      lesson(
        'Labo 3/4 : Configuration CLI d’un CUBE (border-element & dial-peers)',
        'Étape 3/4 : passe côté routeur IOS-XE ! Tu actives le mode <b>border-element</b> sous <code>voice service voip</code> puis tu écris la paire de <b>dial-peers VoIP</b> (un entrant depuis CUCM, un sortant vers l’opérateur ITSP).',
        'Activer allow-connections sip to sip, matcher incoming called-number 9T et cibler 203.0.113.10.',
        [
          ['CUCM', 70, 85, 'c'],
          ['CUBE IOS-XE', 300, 85, 'c'],
          ['ITSP 203.0.113.10', 530, 85, 'x'],
        ],
        [
          [0, 1, 'dial-peer 100 in'],
          [1, 2, 'dial-peer 200 out'],
        ],
        [
          lab(
            'Saisis les mots-clés CLI IOS-XE du CUBE :',
            [
              ['Sous-commande activant le mode SBC sous voice service voip', ['mode border-element'], 'mode …'],
              ['Commande du dial-peer entrant filtrant le numéro appelé', ['incoming called-number'], 'incoming …'],
              ['Commande du dial-peer sortant désignant l’IP opérateur (session …)', ['session target', 'session target ipv4:'], 'session …'],
            ],
            'mode border-element active le SBC ; incoming called-number matche l’entrée ; session target envoie vers l’ITSP.'
          ),
          qcm(
            'Quelle commande CLI affiche les appels actifs et les statistiques en direct sur un CUBE ?',
            ['show call active voice compact', 'ipconfig /all', 'lsmod', 'chmod 755'],
            0,
            'show call active voice compact (et debug ccsip messages) permet de vérifier les appels en direct.'
          ),
        ],
        'voice service voip\n mode border-element\n allow-connections sip to sip\n!\ndial-peer voice 200 voip\n destination-pattern 9T\n session target ipv4:203.0.113.10\n codec g711alaw',
        { practiceLab: { track: 'toip', labIdx: 2 } }
      ),
      lesson(
        'Labo 4/4 : Trustpoint TLS, LDAPS 636 & santé du cluster CUCM',
        'Étape 4/4 : tu sécurises l’infrastructure et vérifies la bonne santé du cluster. Tu configures le <b>trustpoint</b> sur le CUBE pour SIP TLS, branches l’annuaire AD en <b>LDAPS (636)</b> et contrôles la réplication de la base CUCM.',
        'Importer la CA dans CUBE-TP, mapper sAMAccountName via LDAPS 636 et lancer utils dbreplication runtimestate.',
        [
          ['AD (LDAPS 636)', 70, 85],
          ['CUCM Cluster', 300, 85, 'c'],
          ['CUBE (Trustpoint TLS)', 530, 85, 'x'],
        ],
        [
          [0, 1, 'sAMAccountName'],
          [1, 2, 'SIP TLS 5061'],
        ],
        [
          lab(
            'Finalise la sécurisation et le contrôle du cluster ToIP :',
            [
              ['Port LDAPS chiffré entre CUCM et Active Directory', ['636'], 'nombre'],
              ['Attribut AD mappé par défaut sur le User ID CUCM', ['sAMAccountName'], 'attribut AD'],
              ['Commande CLI vérifiant la réplication entre Publisher et Subscribers', ['utils dbreplication runtimestate', 'utils dbreplication status'], 'utils dbreplication …'],
            ],
            'LDAPS 636 + sAMAccountName assurent la synchro AD ; utils dbreplication runtimestate vérifie le cluster.'
          ),
          pa(
            'Vérifications finales avant mise en production téléphonique :',
            ['Tester la réplication Publisher ↔ Subscribers', 'Valider l’import LDAPS et l’authentification AD', 'Vérifier l’état Registered des postes et SIP OPTIONS du trunk', 'Tester un appel interne puis un appel externe via CUBE'],
            'Une mise en production réussie valide toujours le socle avant les appels externes.'
          ),
        ],
        undefined,
        { practiceLab: { track: 'toip', labIdx: 3 } }
      ),
    ],
  },
  {
    id: 'lab',
    name: 'Chantier Visio',
    ic: '🏗️',
    lv: [
      lesson(
        'Fondations : DNS et NTP',
        'Étape 1/4 de ton chantier. Avant d’installer : <b>DNS</b> (enregistrements A et PTR par serveur, SRV pour SIP), <b>NTP</b> synchronisé (sinon les certificats sont rejetés), plan d’adressage et <b>VLAN</b>.',
        'cucm-pub.corp.local → 10.1.1.10 (A) ; _sips._tcp.corp.com → exp-e.corp.com:5061 (SRV).',
        [
          ['DNS', 110, 40],
          ['NTP', 110, 130],
          ['CUCM', 300, 85, 'c'],
          ['Expressway', 490, 85],
        ],
        [
          [0, 2, 'A / PTR'],
          [1, 2, 'Heure'],
          [2, 3, 'Réseau'],
        ],
        [
          lab(
            'Configure les prérequis :',
            [
              ['Enregistrement DNS nom → IPv4', ['A'], 'type'],
              ['Enregistrement qui localise le service SIP d’un domaine', ['SRV'], 'type'],
              ['Port UDP de NTP', ['123'], 'nombre'],
            ],
            'A pour nom → IPv4, SRV pour le service SIP, NTP sur UDP 123.'
          ),
          qcm(
            'Pourquoi NTP est-il critique pour les certificats ?',
            ['La validité est comparée à l’heure', 'Il chiffre le SIP', 'Il attribue les IP', 'Il fournit le firmware'],
            0,
            'Un serveur mal à l’heure juge les certificats expirés ou pas encore valides.'
          ),
          tf(
            'Le contrôle de résolution inverse DNS (PTR) évite certains blocages et erreurs de certificats.',
            true,
            'Les serveurs CUCM et Expressway vérifient fréquemment la résolution directe et inverse.'
          ),
        ],
        undefined,
        { practiceLab: { track: 'visio', labIdx: 0 } }
      ),
      lesson(
        'Installer CUCM et brancher l’AD',
        'Étape 2/4. Installe le <b>Publisher</b> puis les <b>Subscribers</b> (même version), vérifie la réplication, puis active la synchro <b>LDAP</b> et importe les utilisateurs.',
        'Publisher 10.1.1.10, Subscriber 10.1.1.11, import LDAP de 250 comptes.',
        [
          ['Publisher', 300, 30, 'c'],
          ['Subscriber', 110, 120],
          ['AD', 490, 120],
        ],
        [
          [0, 1, 'Réplication'],
          [0, 2, 'LDAPS 636'],
        ],
        [
          lab(
            'Intègre l’annuaire :',
            [
              ['Port LDAPS', ['636'], 'nombre'],
              ['Search Base de corp.local', ['dc=corp,dc=local'], 'dc=…,dc=…'],
              ['Attribut mappé sur User ID', ['sAMAccountName'], 'attribut AD'],
              ['Serveur à installer en premier', ['Publisher'], 'rôle'],
            ],
            'Publisher d’abord, puis LDAPS 636, search base dc=corp,dc=local, UserID = sAMAccountName.'
          ),
          qcm(
            'Quelle commande CLI vérifie la réplication de la base ?',
            ['utils dbreplication status', 'show version', 'file list', 'utils ntp status'],
            0,
            'utils dbreplication status donne l’état de la réplication entre nœuds.'
          ),
          tf(
            'Dans un cluster CUCM, les modifications d’annuaire et de configuration s’effectuent prioritairement sur le Publisher.',
            true,
            'Le Publisher détient la base maître en lecture-écriture.'
          ),
        ],
        undefined,
        { practiceLab: { track: 'visio', labIdx: 1 } }
      ),
      lesson(
        'Déployer Expressway-C et -E',
        'Étape 3/4. Déploie le E en <b>DMZ</b> et le C en LAN. Crée la <b>traversée</b> (client côté C, serveur côté E), la zone vers CUCM et les <b>Search Rules</b>, puis charge les certificats.',
        'C : zone Traversal client vers E:7001 ; E : zone Traversal server ; zone Neighbor vers CUCM.',
        [
          ['CUCM', 60, 85, 'c'],
          ['Expressway-C', 215, 85],
          ['Expressway-E', 385, 85],
          ['Internet', 545, 85, 'x'],
        ],
        [
          [0, 1, 'Neighbor'],
          [1, 2, 'Traversal'],
          [2, 3, 'DNS'],
        ],
        [
          lab(
            'Configure les zones :',
            [
              ['Type de zone sur le C vers le E', ['Traversal client'], 'Traversal …'],
              ['Type de zone sur le E', ['Traversal server'], 'Traversal …'],
              ['Port de traversée par défaut', ['7001'], 'nombre'],
              ['Port SIP TLS', ['5061'], 'nombre'],
            ],
            'Client sur le C, serveur sur le E, port 7001 ; SIP TLS en 5061.'
          ),
          pa(
            'Appel sortant vers un partenaire :',
            ['Salle', 'CUCM', 'Expressway-C', 'Expressway-E', 'Partenaire'],
            'Chaque saut respecte le sens des zones.'
          ),
          tf(
            'Le pare-feu entre Expressway-C et Expressway-E n’a pas besoin d’ouvrir le port 7001 entrant vers le LAN.',
            true,
            'C’est Expressway-C (LAN) qui initie la connexion de traversée sortante vers le E (DMZ) sur 7001.'
          ),
        ],
        undefined,
        { practiceLab: { track: 'visio', labIdx: 2 } }
      ),
      lesson(
        'Enregistrer les salles et tester',
        'Étape 4/4. Crée les <b>Devices</b> dans CUCM, associe l’Owner User venu de l’AD, provisionne les endpoints, puis teste : appel interne, appel B2B, appel <b>MRA</b> hors site.',
        'Room Kit « Paris-Lumière » : DN 8001, Owner = marie@corp.local, External Manager = 10.1.1.10.',
        [
          ['Endpoint', 70, 85],
          ['CUCM', 300, 85, 'c'],
          ['Annuaire AD', 530, 85],
        ],
        [
          [0, 1, 'REGISTER'],
          [1, 2, 'Owner User'],
        ],
        [
          lab(
            'Enregistre une salle :',
            [
              ['Paramètre de l’endpoint pour l’adresse CUCM', ['External Manager'], '…'],
              ['Mode de provisioning', ['CUCM'], '…'],
              ['Champ CUCM qui lie l’endpoint à l’utilisateur AD', ['Owner User ID', 'Owner User'], 'Owner …'],
            ],
            'External Manager, mode CUCM et Owner User ID relient la salle à CUCM et à l’annuaire.'
          ),
          pa(
            'Tests dans l’ordre :',
            ['Endpoint Registered', 'Appel interne', 'Appel B2B via le E', 'Appel MRA hors site'],
            'On valide du plus proche au plus lointain.'
          ),
          qcm(
            'Quel enregistrement DNS permet aux équipements en télétravail de découvrir automatiquement Expressway-E pour MRA ?',
            ['_collab-edge._tls', '_ldap._tcp', '_kerberos._udp', 'TXT SPF'],
            0,
            '_collab-edge._tls.<domaine> oriente les terminaux MRA vers Expressway-E.'
          ),
        ],
        undefined,
        { practiceLab: { track: 'visio', labIdx: 3 } }
      ),
    ],
  },
  {
    id: 'inc',
    name: 'Salle des incidents',
    ic: '🚨',
    lv: [
      lesson(
        'Incidents Webconférence',
        'Méthode de l’administrateur : <b>symptôme → hypothèse → vérification → correction</b>. Chaque question est un vrai cas d’astreinte, avec sa solution détaillée.',
        'Toujours contrôler d’abord l’heure (NTP), le DNS et la validité des certificats.',
        [
          ['Symptôme', 60, 85],
          ['Hypothèse', 215, 85],
          ['Vérification', 385, 85, 'c'],
          ['Solution', 540, 85, 'x'],
        ],
        [
          [0, 1, ''],
          [1, 2, ''],
          [2, 3, ''],
        ],
        [
          qcm(
            '🚨 Appels externes : audio coupé après ~30 s, un seul sens. Cause la plus probable ?',
            ['Ports média ou NAT mal configurés sur l’Expressway-E', 'Option DHCP 150 absente', 'Publisher arrêté', 'Mauvais DN'],
            0,
            'Solution : ouvrir les ports RTP/ICE sur le pare-feu, vérifier le NAT statique (IP publique) de l’Expressway-E, activer ICE. Le SIP passe mais pas le média.'
          ),
          qcm(
            '🚨 La zone de traversée C→E passe en « Failed : TLS verification ». Que faire ?',
            ['Corriger le certificat (SAN/CA) et recharger la chaîne de confiance', 'Redémarrer le DHCP', 'Changer le codec', 'Supprimer la partition'],
            0,
            'Solution : vérifier l’expiration, que le SAN contient le FQDN, et que chaque Expressway a la CA de l’autre dans sa liste de confiance.'
          ),
          qcm(
            '🚨 Une salle est « Unregistered » après un changement de VLAN. Premier réflexe ?',
            ['Vérifier IP, DNS, External Manager et la joignabilité du CUCM', 'Réinstaller le Publisher', 'Changer le certificat tomcat', 'Vider les partitions'],
            0,
            'Solution : contrôler l’adressage, le ping vers CUCM, External Manager et l’état du Device.'
          ),
          qcm(
            '🚨 Les nouveaux employés n’apparaissent plus après la synchro LDAP. Cause probable ?',
            ['Compte de liaison (bind) expiré ou verrouillé', 'Codec incompatible', 'TFTP saturé', 'Route List vide'],
            0,
            'Solution : débloquer ou renouveler le mot de passe du compte de service, tester LDAPS, vérifier le filtre, relancer une synchro complète.'
          ),
          pa(
            'Appel B2B en échec : ordre de diagnostic :',
            ['Vérifier DNS SRV et NTP', 'Consulter la Search History', 'Contrôler zones et certificats', 'Capturer les logs SIP'],
            'Du plus simple au plus profond : infrastructure, routage, sécurité, traces.'
          ),
        ]
      ),
      lesson(
        'Incidents Téléphonie',
        'Même méthode côté téléphonie : on isole le maillon (téléphone, cluster, trunk, CUBE, annuaire) puis on corrige. Cas réels d’astreinte avec solutions.',
        'Un incident sur 3 vient d’un certificat expiré ou d’un DNS/NTP incohérent.',
        [
          ['Téléphone', 60, 85],
          ['CUCM', 215, 85, 'c'],
          ['CUBE', 385, 85, 'c'],
          ['Opérateur', 540, 85, 'x'],
        ],
        [
          [0, 1, ''],
          [1, 2, ''],
          [2, 3, ''],
        ],
        [
          qcm(
            '🚨 Un téléphone reste sur « Registering ». Cause probable ?',
            ['TFTP injoignable (option 150 erronée) ou ITL invalide', 'Mauvaise Route List', 'Codec G.729', 'CUBE hors service'],
            0,
            'Solution : vérifier l’option 150, le ping du TFTP, la présence de SEP<MAC>.cnf.xml et l’état de l’ITL.'
          ),
          qcm(
            '🚨 Appels sortants en tonalité occupée ; debug : « no matching dial-peer ». Solution ?',
            ['Créer ou corriger le dial-peer sortant (destination-pattern)', 'Changer le DN', 'Vider le cache DHCP', 'Redémarrer IM&P'],
            0,
            'Solution : ajouter un dial-peer sortant avec destination-pattern et session target vers l’opérateur, puis tester (debug voip ccapi inout).'
          ),
          qcm(
            '🚨 Trunk SIP vers le SME « Out of Service ». Que vérifier ?',
            ['SIP OPTIONS ping, IP/port, profil de sécurité et certificats TLS', 'L’option DHCP 150', 'Le Phone Button Template', 'La région des téléphones'],
            0,
            'Solution : vérifier que le SME répond aux OPTIONS, que 5060/5061 est ouvert et que les certificats CallManager sont réciproquement approuvés.'
          ),
          qcm(
            '🚨 Après remplacement du certificat CallManager, des téléphones ne font plus confiance au cluster. Solution ?',
            ['Mettre à jour l’ITL (utils itl reset) et redémarrer les services concernés', 'Changer le DN', 'Réduire la bande passante', 'Créer une partition'],
            0,
            'Solution : les téléphones valident le cluster via l’ITL ; la régénérer (utils itl reset localkey) puis redémarrer TFTP et CallManager.'
          ),
          qcm(
            '🚨 Les utilisateurs ne peuvent pas se connecter avec leur mot de passe AD. Cause ?',
            ['LDAP Authentication non activée ou compte local', 'Dial-peer manquant', 'Option 150', 'Région trop basse'],
            0,
            'Solution : activer LDAP Authentication, vérifier que l’utilisateur vient de l’AD (non local) et tester la connexion LDAPS.'
          ),
        ]
      ),
      lesson(
        'Incidents transverses : MRA, Qualité Audio & Cluster',
        'Niveau 3/3 : incidents mixtes mêlant télétravail (<b>MRA</b>), qualité média/QoS et santé interne du cluster CUCM (réplication, certificats et présence IM&P).',
        'Voix hachée sur le WAN : vérifier le marquage DSCP EF (46) et la perte de paquets RTP.',
        [
          ['Télétravail MRA', 60, 85],
          ['Expressway-E/C', 225, 85],
          ['CUCM Cluster', 395, 85, 'c'],
          ['IM&P / QoS', 545, 85],
        ],
        [
          [0, 1, 'DNS SRV _collab-edge'],
          [1, 2, 'MRA / TLS'],
          [2, 3, 'Réplication / SIP'],
        ],
        [
          qcm(
            '🚨 En télétravail sans VPN, Jabber affiche « Impossible de trouver vos services ». Quel enregistrement DNS public faut-il contrôler en premier ?',
            ['_collab-edge._tls.<domaine>', 'MX', 'PTR interne 10.0.0.1', 'Option DHCP 150'],
            0,
            'Solution : MRA repose sur la découverte DNS externe _collab-edge._tls.<domaine> pointant vers le FQDN de l’Expressway-E.'
          ),
          qcm(
            '🚨 Les utilisateurs voient des appels hachés ou robotiques dès qu’un collègue lance un gros téléchargement. Quelle cause réseau privilégier ?',
            ['Absence de QoS (marquage DSCP EF / files prioritaires) pour les paquets RTP', 'Certificat tomcat expiré', 'Compte bind AD bloqué', 'Bouton Hold cassé'],
            0,
            'Solution : marquer la voix en DSCP EF (46) et configurer des files prioritaires sur switches et routeurs WAN afin que la voix passe avant les transferts de fichiers.'
          ),
          qcm(
            '🚨 Les modifications de numéros créées sur le Publisher n’apparaissent pas sur le Subscriber. Quelle commande CLI contrôle la base ?',
            ['utils dbreplication runtimestate', 'ipconfig /flushdns', 'chmod 750', 'ping 127.0.0.1'],
            0,
            'Solution : utils dbreplication runtimestate vérifie que tous les nœuds sont synchronisés (état 2). Sinon, vérifier DNS/NTP puis réparer la réplication.'
          ),
          tf(
            '🚨 Si un utilisateur Jabber passe ses appels mais ne voit plus le statut « En ligne / En appel » de ses collègues, le problème se situe côté IM&P / trunk de présence plutôt que côté CUBE opérateur.',
            true,
            'Exact : CUCM route les appels, tandis qu’IM&P (via XMPP et le trunk SIP de présence) calcule et diffuse la présence.'
          ),
          pa(
            '🚨 Résoudre une panne générale d’appels MRA depuis l’extérieur :',
            ['Tester la résolution DNS _collab-edge._tls', 'Vérifier la validité et le SAN du certificat Expressway-E', 'Contrôler la zone de traversée C ↔ E (port 7001)', 'Vérifier les services CUCM et l’état des Subscribers'],
            'On remonte toujours la chaîne du client externe jusqu’au cœur CUCM.'
          ),
        ]
      ),
    ],
  },
];
