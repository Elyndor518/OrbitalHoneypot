import type { ModuleDef } from '../../types/quest';
import { dd, lab, lesson, pa, qcm, tf } from './helpers';

export const NETWORK_MODULES: ModuleDef[] = [
  {
    id: 'net',
    name: 'Les réseaux',
    ic: '🌐',
    lv: [
      lesson(
        'LAN et WAN expliqués simplement',
        'Imaginez un <b>LAN</b> (réseau local) comme les couloirs à l’intérieur d’un même bâtiment : vos ordinateurs, imprimantes et téléphones s’y parlent très vite, par câble ou Wi-Fi. Le <b>WAN</b> (réseau étendu), c’est l’autoroute opérateur (fibre, MPLS, Internet) qui relie deux bâtiments situés dans des villes différentes. Un <b>MAN</b> couvre l’échelle d’une ville. Le <b>routeur de bordure</b> sert de porte d’entrée/sortie entre votre LAN et le WAN.',
        'Analogie : dans vos bureaux de Lyon vous circulez sur votre réseau interne (LAN) ; pour échanger avec l’agence de Paris, vous prenez l’autoroute opérateur (WAN).',
        [
          ['LAN Lyon', 70, 85],
          ['WAN opérateur', 300, 85, 'x'],
          ['LAN Paris', 530, 85],
        ],
        [
          [0, 1, 'Routeur'],
          [1, 2, 'Routeur'],
        ],
        [
          qcm('Quel réseau relie des sites géographiquement distants ?', ['WAN', 'LAN', 'WLAN', 'VLAN'], 0, 'Le WAN (Wide Area Network) relie des sites éloignés via les lignes d’un opérateur télécom.'),
          tf('Un LAN couvre typiquement un seul site.', true, 'Oui : maison, bureau, étage, immeuble ou campus d’entreprise.'),
          dd(
            'Associe chaque sigle à sa portée :',
            [
              ['LAN', 'Réseau local d’un même bâtiment ou site'],
              ['WAN', 'Réseau étendu reliant plusieurs villes ou pays'],
              ['MAN', 'Réseau à l’échelle d’une ville'],
              ['Ethernet', 'Technologie de câble filaire du LAN'],
            ],
            'La distance géographique et le recours à un opérateur distinguent principalement LAN, MAN et WAN.'
          ),
          qcm(
            'Quel type d’adresse IP est utilisé uniquement sur un réseau local sans routage direct sur Internet (RFC 1918) ?',
            ['Une adresse IP privée (ex. 10.0.0.0/8, 192.168.0.0/16)', 'Une adresse publique', 'Une adresse de boucle locale uniquement', 'Une adresse MAC'],
            0,
            'Les plages RFC 1918 (10.x, 172.16-31.x, 192.168.x) servent aux LAN internes et sont gratuites.'
          ),
        ]
      ),
      lesson(
        'Le Wi-Fi (WLAN) expliqué simplement',
        'Le <b>Wi-Fi</b> (norme IEEE 802.11) est simplement un réseau local sans fil (<b>WLAN</b>). Des bornes appelées <b>AP</b> diffusent un nom de réseau visible sur votre écran : le <b>SSID</b>. La fréquence <b>2,4 GHz</b> traverse bien les murs mais est encombrée (comme une route de campagne) ; le <b>5 GHz</b> et le <b>6 GHz</b> sont de larges autoroutes très rapides mais portent moins loin. En entreprise, un chef d’orchestre (<b>WLC</b>) pilote toutes les bornes via des tunnels <b>CAPWAP</b>, et <b>802.1X + RADIUS</b> vérifie votre identité personnelle.',
        'En entreprise : le Wi-Fi « CORP » vérifie votre compte salarié (via RADIUS), tandis que le Wi-Fi « INVITES » reste isolé à part.',
        [
          ['Portable', 60, 85],
          ['AP', 200, 85, 'x'],
          ['Switch PoE', 365, 85],
          ['WLC', 530, 85, 'c'],
        ],
        [
          [0, 1, 'Wi-Fi 5 GHz'],
          [1, 2, 'Câble + PoE'],
          [2, 3, 'CAPWAP'],
        ],
        [
          qcm('Quelle bande Wi-Fi offre la plus grande portée à travers les murs ?', ['2,4 GHz', '5 GHz', '6 GHz', '60 GHz'], 0, 'Plus la fréquence est basse, mieux l’onde traverse cloisons et murs.'),
          tf('Un SSID est tout simplement le nom public d’un réseau Wi-Fi.', true, 'C’est le nom affiché dans la liste des réseaux sur téléphone ou ordinateur.'),
          qcm('Quel mécanisme authentifie individuellement chaque employé sur le Wi-Fi d’entreprise ?', ['802.1X (avec serveur RADIUS)', 'DHCP', 'NTP', 'TFTP'], 0, 'Chacun utilise son propre compte ou certificat plutôt qu’un mot de passe partagé.'),
          tf('Un réseau Wi-Fi professionnel peut isoler les invités des serveurs internes grâce aux VLAN.', true, 'Chaque SSID est rattaché à un VLAN distinct afin de cloisonner les accès.'),
        ]
      ),
      lesson(
        'Adressage IP, masque et services essentiels',
        'Pour recevoir un colis, il faut une adresse postale ; sur un réseau, chaque appareil reçoit une adresse <b>IPv4</b> (ex. 10.1.1.10). Le <b>masque</b> (/24 = 255.255.255.0) indique la taille du quartier : un /24 donne <b>254 places</b> pour vos machines. La <b>passerelle</b> est la porte de sortie vers les autres quartiers ou Internet. Pour vous éviter de tout taper à la main, <b>DHCP</b> distribue automatiquement l’adresse IP, et <b>DNS</b> joue le rôle d’annuaire en traduisant « google.com » en adresse IP.',
        'Analogie postale : IP = rue + n° de maison ; Masque = taille du code postal ; Passerelle = gare de sortie ; DNS = annuaire téléphonique.',
        [
          ['PC 10.1.1.10', 70, 85],
          ['Passerelle .1', 300, 85, 'c'],
          ['Internet', 530, 85, 'x'],
        ],
        [
          [0, 1, '/24'],
          [1, 2, 'NAT'],
        ],
        [
          lab(
            'Sous-réseau 10.1.1.0/24 :',
            [
              ['Masque en notation décimale', ['255.255.255.0'], 'x.x.x.x'],
              ['Hôtes utilisables', ['254'], 'nombre'],
              ['Adresse de diffusion', ['10.1.1.255'], 'x.x.x.x'],
            ],
            '/24 → 255.255.255.0 ; 256 adresses moins l’adresse réseau (.0) et la diffusion (.255) = 254 machines.'
          ),
          qcm('Quel service attribue automatiquement une adresse IP à un appareil qui se branche ?', ['DHCP', 'NTP', 'TFTP', 'SNMP'], 0, 'DHCP fournit IP, masque, passerelle et adresse du serveur DNS sans saisie manuelle.'),
          qcm('Quel service traduit un nom facile à retenir (ex. site.fr) en adresse IP ?', ['DNS', 'DHCP', 'ARP', 'PoE'], 0, 'DNS (Domain Name System) est l’annuaire d’Internet et de l’entreprise.'),
          tf(
            'Une adresse IPv6 fait 128 bits contre 32 bits pour une adresse IPv4.',
            true,
            'IPv4 manquait d’adresses mondiales (~4 milliards) ; IPv6 résout durablement cette pénurie.'
          ),
        ]
      ),
    ],
  },
  {
    id: 'eq',
    name: 'Les équipements réseau',
    ic: '📡',
    lv: [
      lesson(
        'Switch et routeur : à quoi servent-ils ?',
        'Un <b>switch</b> (commutateur) est comme une multiprise réseau intelligente pour un même bureau : il relie vos PC, imprimantes et téléphones, lit l’étiquette matérielle de chaque appareil (son <b>adresse MAC</b>) et envoie les messages exactement sur la bonne prise. Un <b>routeur</b> est comme un agent de circulation au carrefour entre deux quartiers différents : il lit l’<b>adresse IP</b> et choisit le bon chemin dans sa table de routage pour rejoindre un autre réseau ou Internet.',
        'Un PC veut parler à un serveur dans un autre service : le switch l’amène jusqu’au routeur (la passerelle), qui le dirige vers le bon réseau.',
        [
          ['PC', 55, 85],
          ['Switch', 200, 85],
          ['Routeur', 370, 85, 'c'],
          ['Serveur', 540, 85],
        ],
        [
          [0, 1, 'Trame'],
          [1, 2, 'Paquet IP'],
          [2, 3, 'Autre réseau'],
        ],
        [
          dd(
            'Associe chaque équipement ou table à son rôle :',
            [
              ['Switch', 'Relie les appareils d’un même LAN selon la MAC'],
              ['Routeur', 'Relie des réseaux différents selon l’IP'],
              ['Table MAC', 'Indique sur quelle prise physique est chaque appareil'],
              ['Table de routage', 'Indique la route à suivre vers les autres réseaux'],
            ],
            'Retenez : Switch = même réseau (MAC, couche 2) ; Routeur = entre réseaux (IP, couche 3).'
          ),
          qcm('Sur quoi se base un switch classique (couche 2) pour orienter une trame ?', ['L’adresse MAC', 'L’adresse IP', 'Le nom du site web', 'Le SSID Wi-Fi'], 0, 'Le switch mémorise quelle adresse MAC se trouve derrière chaque port.'),
          tf('Un routeur sert à relier des sous-réseaux différents entre eux.', true, 'Sans routeur, deux réseaux IP distincts ne peuvent pas communiquer.'),
          tf(
            'Un switch de couche 3 peut à la fois commuter des trames et router entre différents VLAN internes.',
            true,
            'Il crée des interfaces SVI (VLAN) avec adresses IP pour assurer le routage inter-VLAN à haute vitesse.'
          ),
        ]
      ),
      lesson(
        'Pare-feu, DMZ et NAT expliqués simplement',
        'Le <b>pare-feu</b> (firewall) est le vigile à l’entrée du bâtiment : il vérifie chaque connexion entre l’extérieur non fiable (<b>Outside / Internet</b>), l’intérieur protégé (<b>Inside / LAN</b>) et une zone d’accueil vitrée appelée <b>DMZ</b> (pour les sites web publics). Le <b>NAT</b> joue le rôle de standard téléphonique : toute l’entreprise utilise des adresses privées dedans (10.x), mais le routeur les traduit sous une seule adresse IP publique en sortant sur Internet.',
        'Si un pirate compromet le site web placé en DMZ, le vigile (pare-feu) l’empêche d’entrer dans le réseau interne (LAN).',
        [
          ['Internet', 70, 40, 'x'],
          ['Pare-feu', 300, 85, 'c'],
          ['DMZ', 530, 40],
          ['LAN', 300, 140],
        ],
        [
          [0, 1, 'Outside'],
          [1, 2, 'DMZ'],
          [1, 3, 'Inside'],
        ],
        [
          qcm('Que fait le NAT à la sortie d’un réseau d’entreprise ?', ['Traduit les adresses IP privées en adresse IP publique', 'Chiffre les disques durs', 'Crée des câbles fibre', 'Mesure la température du switch'], 0, 'Grâce au NAT, des centaines de PC peuvent naviguer avec une seule IP publique opérateur.'),
          tf('Depuis la DMZ, l’accès libre vers tout le LAN interne est autorisé par défaut.', false, 'Jamais : la DMZ est un sas tampon isolé ; le pare-feu bloque les connexions de la DMZ vers le LAN.'),
          pa('Flux d’un PC interne vers un site web :', ['PC (10.1.1.10)', 'Switch', 'Routeur/pare-feu (NAT)', 'Internet'], 'Le PC traverse son switch local puis sort par le pare-feu qui applique le NAT.'),
          dd(
            'Associe chaque zone d’un pare-feu :',
            [
              ['Inside (LAN)', 'Réseau interne de confiance de l’entreprise'],
              ['DMZ', 'Zone tampon pour les serveurs accessibles depuis Internet'],
              ['Outside (WAN)', 'Réseau externe non fiable (Internet)'],
              ['Règle de filtrage', 'Autorise ou bloque un flux IP/port précis'],
            ],
            'Séparer les zones empêche qu’un serveur exposé devienne une porte d’entrée vers vos données internes.'
          ),
        ]
      ),
      lesson(
        'Câblage, fibre optique et PoE',
        'Pour relier les équipements, deux médias dominent : le <b>câble cuivre Ethernet</b> (Cat6), idéal jusqu’à <b>100 mètres</b> pour relier bureaux et prises murales, et la <b>fibre optique</b>, qui transporte des impulsions lumineuses sur plusieurs kilomètres à très haut débit (entre baies et bâtiments). Astuce géniale : le <b>PoE</b> (Power over Ethernet) envoie les données ET le courant électrique dans le même câble réseau, évitant une prise secteur pour chaque téléphone IP, borne Wi-Fi ou caméra.',
        'En haut d’un faux plafond, une borne Wi-Fi s’alimente directement via son câble Ethernet branché sur un switch PoE.',
        [
          ['Switch PoE', 300, 85, 'c'],
          ['Téléphone', 100, 35],
          ['AP', 100, 135],
          ['Caméra', 500, 35],
          ['Baie (fibre)', 500, 135, 'x'],
        ],
        [
          [0, 1, 'PoE'],
          [0, 2, 'PoE'],
          [0, 3, 'PoE'],
          [0, 4, 'Fibre'],
        ],
        [
          qcm('Quelle est la longueur maximale recommandée d’un câble cuivre Ethernet classique ?', ['100 m', '10 m', '1 km', '10 km'], 0, 'Au-delà de 100 m, le signal électrique s’affaiblit : on utilise alors de la fibre optique.'),
          tf('Le PoE permet d’alimenter un téléphone ou une borne Wi-Fi via le câble réseau.', true, 'Données et électricité passent ensemble sur les paires du câble Ethernet.'),
          dd(
            'Associe chaque élément physique à son usage :',
            [
              ['Fibre optique', 'Liaison longue distance et très haut débit'],
              ['Cuivre Cat6', 'Desserte des postes et prises (≤ 100 m)'],
              ['PoE', 'Alimentation électrique par le câble Ethernet'],
              ['Patch panel', 'Panneau de brassage ordonné dans l’armoire réseau'],
            ],
            'Un câblage propre en baie facilite grandement la maintenance au quotidien.'
          ),
          qcm('Pourquoi relie-t-on deux bâtiments distants de 400 m avec de la fibre optique plutôt que du cuivre ?', ['La fibre dépasse largement la limite de 100 m du cuivre et résiste aux perturbations électriques', 'Le cuivre ne fonctionne pas en extérieur même sur 2 m', 'La fibre alimente les PC en 220V', 'La fibre remplace le routeur'], 0, 'La lumière dans la fibre ignore les interférences électromagnétiques et porte sur des kilomètres.'),
        ]
      ),
    ],
  },
  {
    id: 'ra',
    name: 'Réseau avancé',
    ic: '☄️',
    lv: [
      lesson(
        'VLAN et trunk 802.1Q',
        'Un <b>VLAN</b> segmente un switch en réseaux logiques (voix, données, invités). Un lien <b>trunk</b> (<b>802.1Q</b>) transporte plusieurs VLAN grâce à une étiquette numérique (VLAN 1–4094). Le VLAN natif circule sans étiquette. Le routage inter-VLAN se fait sur un routeur (router-on-a-stick) ou un switch L3.',
        'VLAN 10 données, VLAN 20 voix : le téléphone est en VLAN 20, le PC branché derrière lui en VLAN 10.',
        [
          ['PC VLAN 10', 90, 35],
          ['Tél. VLAN 20', 90, 135],
          ['Switch', 300, 85, 'c'],
          ['Routeur', 510, 85],
        ],
        [
          [0, 2, 'Accès'],
          [1, 2, 'Accès'],
          [2, 3, 'Trunk 802.1Q'],
        ],
        [
          lab(
            'Complète les paramètres VLAN / Trunk :',
            [
              ['Mode du port vers le routeur (access/trunk)', ['trunk'], '…'],
              ['Norme d’encapsulation des VLAN', ['802.1Q'], '802.1…'],
              ['VLAN utilisables (nombre)', ['4094'], 'nombre'],
            ],
            'Trunk, norme IEEE 802.1Q, et 4094 VLAN exploitables (champ de 12 bits, 0 et 4095 réservés).'
          ),
          tf('Un lien trunk transporte plusieurs VLAN sur un seul câble physique.', true, 'Chaque trame porte un tag indiquant à quel VLAN elle appartient.'),
          qcm(
            'Pourquoi dédie-t-on souvent un VLAN Voix séparé du VLAN Données sur un même câble vers le téléphone IP ?',
            ['Pour appliquer une QoS prioritaire à la voix et isoler les flux', 'Pour économiser des adresses MAC', 'Pour désactiver DHCP', 'Pour augmenter la longueur du cuivre à 500 m'],
            0,
            'Le switch annonce le Voice VLAN via CDP/LLDP : téléphone en VLAN voix, PC raccordé derrière en VLAN données.'
          ),
          qcm(
            'Quelle interface virtuelle d’un switch L3 sert de passerelle pour un VLAN ?',
            ['SVI (interface Vlan X)', 'Loopback0', 'Null0', 'Console0'],
            0,
            'Une SVI (Switched Virtual Interface) porte l’IP de passerelle du VLAN.'
          ),
        ],
        'interface Gi1/0/1\n switchport mode access\n switchport access vlan 10\n switchport voice vlan 20\n!\ninterface Gi1/0/48\n switchport mode trunk\n switchport trunk allowed vlan 10,20'
      ),
      lesson(
        'Routage dynamique : OSPF et BGP',
        'Le routage <b>statique</b> est écrit à la main ; le routage <b>dynamique</b> s’adapte tout seul si un câble coupe. <b>OSPF</b> (protocole interne d’entreprise, métrique = coût lié au débit, cœur nommé <b>Area 0</b>) met à jour la carte interne ; <b>BGP</b> échange les routes sur Internet entre opérateurs et grandes entreprises (systèmes autonomes). La <i>distance administrative</i> départage la source la plus fiable.',
        'Lyon, Paris et NYC s’annoncent leurs réseaux en OSPF ; le routeur de bordure échange avec l’opérateur en BGP.',
        [
          ['R-Lyon', 70, 85, 'c'],
          ['R-Paris', 300, 35, 'c'],
          ['R-NYC', 300, 135, 'c'],
          ['Opérateur', 530, 85, 'x'],
        ],
        [
          [0, 1, 'OSPF'],
          [0, 2, 'OSPF'],
          [1, 3, 'BGP'],
        ],
        [
          qcm('Quel protocole échange les routes entre opérateurs sur Internet ?', ['BGP', 'OSPF', 'STP', 'DHCP'], 0, 'BGP est le protocole de routage mondial d’Internet entre systèmes autonomes (AS).'),
          tf('OSPF calcule ses meilleurs chemins à partir d’un coût inversement proportionnel à la bande passante.', true, 'Plus le lien est rapide, plus son coût est faible, donc plus il est préféré.'),
          dd(
            'Associe chaque terme de routage :',
            [
              ['OSPF', 'Routage interne à état de liens'],
              ['BGP', 'Routage externe entre systèmes autonomes'],
              ['Area 0', 'Zone cœur (backbone) obligatoire d’OSPF'],
              ['Distance administrative', 'Indice de confiance entre protocoles de routage'],
            ],
            'OSPF pilote l’intérieur du réseau ; BGP gère les interconnexions opérateurs.'
          ),
          qcm('En cas de coupure d’une liaison fibre entre deux sites OSPF, que se passe-t-il ?', ['Les routeurs recalculent automatiquement un chemin de contournement', 'Tout le réseau reste figé jusqu’à modification manuelle', 'Les adresses MAC sont effacées', 'Le VLAN devient natif'], 0, 'C’est tout l’avantage du routage dynamique sur le statique.'),
        ]
      ),
      lesson(
        'QoS, STP et VPN',
        'La <b>QoS</b> donne la priorité au temps réel (comme une file coupe-file pour la voix marquée <b>DSCP EF 46</b> et la vidéo <b>AF41</b>) afin de réduire délai et <b>gigue</b> (variation de délai). <b>STP</b> bloque certains liens redondants pour éviter qu’un paquet tourne en rond à l’infini (boucle L2). Enfin, un <b>VPN IPsec</b> crée un tunnel chiffré sécurisé à travers Internet.',
        'Appel SIP entre deux sites : voix prioritaire (DSCP EF 46) dans un tunnel VPN IPsec entre Lyon et Paris.',
        [
          ['Lyon', 70, 85, 'c'],
          ['Internet', 300, 85, 'x'],
          ['Paris', 530, 85, 'c'],
        ],
        [
          [0, 1, 'VPN IPsec'],
          [1, 2, 'VPN IPsec'],
        ],
        [
          qcm('Quel marquage DSCP est utilisé en priorité maximale pour la voix ?', ['EF (46)', 'BE (0)', 'AF11', 'CS0'], 0, 'EF (Expedited Forwarding, valeur 46) assure le passage prioritaire des paquets audio.'),
          tf('STP (Spanning Tree Protocol) bloque des liens redondants pour empêcher les boucles réseau.', true, 'Sans STP, une boucle provoquerait une tempête de broadcast paralysant tout le LAN.'),
          qcm('Quel paramètre mesure l’irrégularité (variation) du délai d’arrivée des paquets ?', ['La gigue (jitter)', 'Le MTU', 'Le TTL', 'Le masque'], 0, 'Une gigue élevée rend la voix robotique ou hachée.'),
          tf('Un tunnel VPN IPsec protège la confidentialité des données circulant sur Internet.', true, 'Les paquets d’entreprise sont chiffrés et authentifiés entre les passerelles.'),
        ]
      ),
      lesson(
        'NAT/PAT avancé et listes de contrôle d’accès (ACL)',
        'Les routeurs de bordure filtrent le trafic avec des <b>ACL</b> (listes standard sur IP source, ou étendues sur IP source/destination + protocole/port). Une ACL se lit de haut en bas et se termine par un <b>deny any implicite</b>. Côté traduction d’adresses, le <b>NAT statique</b> publie un serveur interne (1 pour 1), tandis que le <b>PAT (NAT Overload)</b> partage une seule IP publique entre des centaines de postes via leurs ports source.',
        'ACL étendue autorisant TCP 443 vers le serveur Web DMZ, puis bloquant tout accès direct vers le LAN RH.',
        [
          ['LAN 10.0.0.0/8', 70, 85],
          ['ACL + PAT', 300, 85, 'c'],
          ['Internet / DMZ', 530, 85, 'x'],
        ],
        [
          [0, 1, 'Filtrage & Translation'],
          [1, 2, 'IP publique unique'],
        ],
        [
          qcm('À quel emplacement recommande-t-on de placer une ACL étendue pour éviter de gaspiller de la bande passante ?', ['Le plus près possible de la source du trafic', 'Uniquement sur les postes utilisateurs', 'Sur le câble console', 'Après la destination finale'], 0, 'Bloquer tôt évite qu’un paquet interdit traverse inutilement tout le réseau.'),
          tf('En fin de liste d’une ACL Cisco, tout paquet qui ne correspond à aucune règle est autorisé par défaut.', false, 'Une ACL se termine toujours par un deny any implicite : sans permit explicite, tout est bloqué.'),
          dd(
            'Associe chaque mécanisme NAT ou ACL :',
            [
              ['PAT (Overload)', 'Partage une seule IP publique entre de nombreux clients via les ports'],
              ['NAT statique', 'Associe en permanence 1 IP privée à 1 IP publique (ex. serveur DMZ)'],
              ['ACL étendue', 'Filtre selon IP source, IP destination, protocole et port'],
              ['Wildcard mask', 'Masque inversé utilisé dans les ACL et OSPF (ex. 0.0.0.255)'],
            ],
            'Le wildcard 0.0.0.255 correspond à un /24 où les 24 premiers bits doivent correspondre.'
          ),
          qcm('Quelle différence distingue une ACL standard d’une ACL étendue ?', ['L’ACL standard ne filtre que l’IP source, tandis que l’ACL étendue filtre aussi destination, protocole et ports', 'L’ACL standard ne fonctionne qu’en Wi-Fi', 'L’ACL étendue chiffre les paquets', 'Aucune différence'], 0, 'C’est pourquoi on place une ACL standard près de la destination et une ACL étendue près de la source.'),
        ]
      ),
      lesson(
        'IPv6 en entreprise : adressage, SLAAC, NDP et dual-stack',
        '<b>IPv6</b> utilise des adresses de <b>128 bits</b> en hexadécimal (ex. <i>2001:db8:10::1/64</i>) pour pallier l’épuisement d’IPv4 et supprimer le besoin de NAT. Il s’appuie sur le protocole <b>NDP</b> (Neighbor Discovery Protocol, remplaçant ARP) et propose l’auto-configuration sans état <b>SLAAC</b> grâce aux messages Router Advertisement (RA) ou avec état via <b>DHCPv6</b>. La transition s’opère en mode <b>Dual-Stack</b> (IPv4 + IPv6 simultanés).',
        'Sous-réseau IPv6 type = préfixe /64 : les 64 premiers bits identifient le réseau, les 64 suivants l’interface.',
        [
          ['Poste Dual-Stack', 70, 85],
          ['NDP / SLAAC (RA)', 300, 45, 'c'],
          ['Routeur IPv6 /64', 525, 85],
        ],
        [
          [0, 1, 'ICMPv6 RA/RS'],
          [1, 2, 'Préfixe 2001:db8::/64'],
        ],
        [
          qcm('Quelle est la taille d’une adresse IPv6 et quel préfixe standard utilise un LAN IPv6 ?', ['128 bits et préfixe /64', '32 bits et préfixe /24', '64 bits et préfixe /16', '256 bits et préfixe /8'], 0, 'Un LAN IPv6 utilise presque toujours un /64 afin de permettre SLAAC.'),
          tf('En IPv6, le protocole NDP (via ICMPv6) remplace ARP pour résoudre l’adresse MAC d’un voisin sur le même lien.', true, 'Il gère aussi la détection de passerelle et de doublon d’adresse (DAD).'),
          qcm('Que signifie l’adresse IPv6 link-local commençant par fe80::/10 ?', ['Une adresse valable uniquement sur le segment réseau local (non routable sur Internet)', 'Une adresse publique Google', 'Une adresse multicast vidéo', 'Une boucle locale Loopback'], 0, 'Chaque interface IPv6 possède automatiquement une adresse fe80:: utilisée par NDP et le routage OSPF/BGP.'),
          dd(
            'Associe chaque concept IPv6 :',
            [
              ['::1', 'Adresse de bouclage (Loopback) équivalente à 127.0.0.1'],
              ['fe80::/10', 'Adresse link-local utilisée sur le lien local'],
              ['SLAAC', 'Auto-configuration d’adresse sans serveur DHCPv6 complet'],
              ['Dual-Stack', 'Coexistence simultanée d’IPv4 et IPv6 sur les équipements'],
            ],
            'Dual-Stack reste la méthode de migration la plus propre en entreprise.'
          ),
        ]
      ),
      lesson(
        'FHRP (HSRP/VRRP), NetFlow et dépannage L3 avancé',
        'Pour éviter qu’une panne du routeur passerelle isole tout un VLAN, les protocoles <b>FHRP</b> (<b>HSRP</b> Cisco ou <b>VRRP</b> standard) partagent une <b>IP virtuelle (VIP)</b> et une MAC virtuelle entre deux routeurs Actif/Secours. En exploitation, <b>NetFlow / IPFIX</b> exporte les statistiques de flux (qui parle à qui, sur quel port, quel volume), et le dépannage vérifie <b>MTU / fragmentation</b>, table de routage et routage asymétrique.',
        'Passerelle configurée sur les PC : 10.10.20.1 (VIP HSRP portée par R1, reprise en < 3 s par R2 en cas de coupure).',
        [
          ['VLAN Clients', 70, 85],
          ['VIP 10.10.20.1 (HSRP)', 290, 85, 'c'],
          ['R1 Actif / R2 Secours', 525, 45],
          ['Collecteur NetFlow', 525, 130],
        ],
        [
          [0, 1, 'Passerelle unique'],
          [1, 2, 'Hello & Preempt'],
          [2, 3, 'Export flux IPFIX'],
        ],
        [
          qcm('Quel est le rôle principal de HSRP ou VRRP sur un réseau d’entreprise ?', ['Offrir une passerelle par défaut redondante grâce à une adresse IP virtuelle partagée entre deux routeurs', 'Chiffrer les disques durs des serveurs', 'Remplacer le DNS interne', 'Attribuer les mots de passe Wi-Fi'], 0, 'Les postes gardent toujours la même passerelle (VIP) même si le routeur actif tombe.'),
          tf('Une mauvaise configuration de MTU sur un tunnel VPN peut laisser passer le ping court tout en bloquant le chargement des pages HTTPS.', true, 'Les gros paquets avec drapeau DF sont abandonnés si le PMTUD ICMP est bloqué.'),
          qcm('À quoi sert le protocole NetFlow (ou IPFIX) sur un cœur de réseau ?', ['Analyser quels hôtes, ports et applications consomment la bande passante', 'Bloquer les ports USB', 'Changer la fréquence du Wi-Fi', 'Installer Windows Server'], 0, 'NetFlow résume les métadonnées des flux IP pour la visibilité réseau et la détection d’anomalies.'),
          pa(
            'Diagnostiquer une lenteur ou coupure sur un lien tunnel VPN IPsec (problème de MTU) :',
            [
              'Vérifier la connectivité de base avec un petit ping',
              'Tester des paquets de grande taille sans fragmentation (ping -f -l 1472 ou -M do -s 1472)',
              'Ajuster le TCP MSS clamping sur l’interface du tunnel (ex. 1360 octets)',
              'Contrôler l’ouverture des flux HTTPS/applicatifs',
            ],
            'Réduire le TCP MSS force les paquets à tenir dans l’en-tête IPsec sans fragmentation.'
          ),
        ]
      ),
    ],
  },
  {
    id: 'rl',
    name: 'Labo réseau',
    ic: '🔬',
    lv: [
      lesson(
        'Plan d’adressage',
        'Étape 1/3 : tu dessines le plan d’adressage de l’entreprise dans 10.10.0.0/16 : un /24 par VLAN, la première adresse (.1) pour la passerelle.',
        'VLAN 20 (voix) → 10.10.20.0/24, passerelle 10.10.20.1, diffusion 10.10.20.255.',
        [
          ['10.10.10.0/24', 90, 35],
          ['10.10.20.0/24', 90, 135],
          ['Routeur', 300, 85, 'c'],
          ['Internet', 510, 85, 'x'],
        ],
        [
          [0, 2, 'VLAN 10'],
          [1, 2, 'VLAN 20'],
          [2, 3, 'NAT'],
        ],
        [
          lab(
            'Plan pour 10.10.20.0/24 :',
            [
              ['Masque d’un /24', ['255.255.255.0'], 'x.x.x.x'],
              ['Passerelle (première IP)', ['10.10.20.1'], 'x.x.x.x'],
              ['Adresse de diffusion', ['10.10.20.255'], 'x.x.x.x'],
              ['Hôtes utilisables', ['254'], 'nombre'],
            ],
            'Un /24 donne 254 adresses exploitables, passerelle .1, adresse de diffusion .255.'
          ),
          qcm('Combien d’hôtes utilisables dans un /26 ?', ['62', '64', '30', '126'], 0, '32 − 26 = 6 bits hôtes → 2^6 − 2 = 62 adresses utilisables.'),
          tf(
            'Les adresses réseau et de diffusion d’un sous-réseau IPv4 peuvent être attribuées à des postes utilisateurs.',
            false,
            'La première adresse identifie le sous-réseau et la dernière sert au broadcast.'
          ),
          dd(
            'Associe chaque masque CIDR au nombre d’hôtes utilisables :',
            [
              ['/24', '254 hôtes'],
              ['/25', '126 hôtes'],
              ['/26', '62 hôtes'],
              ['/30', '2 hôtes (lien point-à-point)'],
            ],
            'Formule : 2^(32 - masque) − 2.'
          ),
        ]
      ),
      lesson(
        'VLAN et trunk',
        'Étape 2/3 : tu configures le switch : ports d’accès par VLAN, puis le lien trunk vers le routeur.',
        'Poste en VLAN 10, téléphone en VLAN 20, trunk 10 et 20 vers le routeur.',
        [
          ['Poste', 70, 40],
          ['Téléphone', 70, 130],
          ['Switch', 300, 85, 'c'],
          ['Routeur', 520, 85],
        ],
        [
          [0, 2, 'VLAN 10'],
          [1, 2, 'VLAN 20'],
          [2, 3, 'Trunk'],
        ],
        [
          lab(
            'Commandes Cisco :',
            [
              ['Créer un trunk', ['switchport mode trunk'], 'switchport …'],
              ['Limiter le trunk aux VLAN 10 et 20', ['switchport trunk allowed vlan 10,20'], 'switchport trunk …'],
              ['Mettre un port dans le VLAN 10', ['switchport access vlan 10'], 'switchport …'],
            ],
            'mode trunk, allowed vlan, access vlan : les trois commandes clés de commutation.'
          ),
          pa(
            'Ordre de mise en place :',
            ['Créer les VLAN', 'Configurer les ports d’accès', 'Configurer le trunk', 'Configurer l’inter-VLAN', 'Tester avec un ping'],
            'On construit du niveau 2 vers le niveau 3, puis on valide par des tests.'
          ),
          qcm(
            'Quelle commande Cisco IOS vérifie la liste des VLAN existants et les ports qui leur sont affectés ?',
            ['show vlan brief', 'show ip route', 'show version', 'debug all'],
            0,
            'show vlan brief affiche chaque VLAN actif et ses ports d’accès.'
          ),
          tf(
            'Un port configuré uniquement en « switchport mode access » peut transporter simultanément 10 VLAN tagués vers un autre switch.',
            false,
            'Un lien inter-switches transportant plusieurs VLAN doit être en mode trunk (802.1Q).'
          ),
        ]
      ),
      lesson(
        'Routage et NAT',
        'Étape 3/3 : tu configures la sortie Internet : route par défaut, OSPF interne et NAT.',
        'Route par défaut vers l’opérateur 203.0.113.1, NAT sur l’interface Internet.',
        [
          ['LAN', 70, 85],
          ['Routeur', 300, 85, 'c'],
          ['Opérateur', 530, 85, 'x'],
        ],
        [
          [0, 1, 'ip nat inside'],
          [1, 2, 'ip nat outside'],
        ],
        [
          lab(
            'Commandes IOS :',
            [
              ['Route par défaut vers 203.0.113.1', ['ip route 0.0.0.0 0.0.0.0 203.0.113.1'], 'ip route …'],
              ['Activer OSPF (process 1)', ['router ospf 1'], 'router …'],
              ['Interface côté LAN du NAT', ['ip nat inside'], 'ip nat …'],
              ['Interface côté Internet du NAT', ['ip nat outside'], 'ip nat …'],
            ],
            'Route par défaut 0.0.0.0/0, process OSPF 1, puis inside/outside pour délimiter le NAT.'
          ),
          tf('Une route par défaut s’écrit 0.0.0.0 0.0.0.0.', true, 'Elle sert de route de dernier recours pour toutes les destinations Internet.'),
          qcm(
            'Quelle commande affiche la table de routage IP sur un routeur Cisco ?',
            ['show ip route', 'show mac address-table', 'show interfaces trunk', 'show running-config'],
            0,
            'show ip route indique les réseaux connus (connectés C, statiques S, OSPF O, BGP B).'
          ),
          qcm(
            'Quelle commande affiche les traductions NAT actives entre IP privées et publiques ?',
            ['show ip nat translations', 'show vlan brief', 'show spanning-tree', 'show cdp neighbors'],
            0,
            'show ip nat translations permet de vérifier que les paquets internes sont bien traduits vers l’IP publique.'
          ),
        ]
      ),
    ],
  },
  {
    id: 'lanb',
    name: 'LAN : bases',
    ic: '🔌',
    lv: [
      lesson(
        'Ethernet et commutation expliqués simplement',
        'Sur un réseau filaire (<b>Ethernet</b>), chaque carte réseau possède un numéro de série unique gravé en usine : son <b>adresse MAC</b> (comme la plaque d’immatriculation d’une voiture). Quand vous envoyez des données, elles voyagent dans de petites enveloppes appelées <b>trames</b>. Le <b>switch</b> joue le rôle de facteur : il note derrière quelle prise est branchée chaque plaque MAC (sa table MAC) et livre l’enveloppe au bon bureau — sinon il demande à tout le monde (inondation). En <b>full-duplex</b>, émission et réception circulent en même temps sans collision.',
        'PC A écrit à PC B : le switch lit la table MAC et voit « PC B = prise 5 », il envoie donc uniquement sur la prise 5.',
        [
          ['PC A', 70, 35],
          ['Switch', 300, 85, 'c'],
          ['PC B', 530, 35],
          ['Serveur', 530, 135],
        ],
        [
          [0, 1, 'Trame'],
          [1, 2, 'Port 5'],
          [1, 3, 'Port 9'],
        ],
        [
          qcm('Que fait un switch si la MAC de destination n’est pas encore dans sa table ?', ['Il envoie sur tous les ports sauf celui d’arrivée (inondation)', 'Il jette immédiatement la trame', 'Il redémarre', 'Il coupe le Wi-Fi'], 0, 'Une fois que le destinataire répond, le switch apprend sa prise et n’inonde plus.'),
          tf('Un switch apprend les adresses MAC en lisant l’adresse source des trames reçues.', true, 'Dès qu’un PC parle, le switch note « cette MAC est sur ce port ».'),
          dd(
            'Associe chaque notion simple du LAN :',
            [
              ['Trame', 'Enveloppe de données circulant sur le câble (niveau 2)'],
              ['Table MAC', 'Carnet associant adresse MAC et prise physique'],
              ['Full-duplex', 'Autoroute à deux sens : émission et réception simultanées'],
              ['Domaine de diffusion', 'Zone où un message général (broadcast) est entendu'],
            ],
            'Ces quatre briques expliquent comment vos données circulent dans un bureau.'
          ),
          qcm(
            'Sur combien de bits est codée une adresse MAC Ethernet ?',
            ['48 bits (6 octets en hexadécimal)', '32 bits', '128 bits', '16 bits'],
            0,
            'Exemple : 00:1A:2B:3C:4D:5E ; les 3 premiers octets identifient le fabricant (OUI).'
          ),
          tf(
            'La commande show mac address-table sur un switch permet de retrouver sur quel port physique est branchée une machine.',
            true,
            'Très utile pour savoir à quelle prise murale correspond un PC ou un téléphone IP.'
          ),
        ]
      ),
      lesson(
        'ARP, VLAN et DHCP expliqués simplement',
        'Pour joindre un voisin dont il connaît l’adresse IP, un PC crie dans le couloir : « Qui possède cette IP ? » — c’est le protocole <b>ARP</b>, qui récupère l’adresse MAC correspondante. Pour éviter que tous les services crient au même endroit, on pose des cloisons logiques sur le switch : les <b>VLAN</b> (ex. VLAN employés vs VLAN invités). Enfin, quand un PC s’allume sans IP, il lance l’échange <b>DHCP</b> en 4 mots (<b>DORA</b> : Discover, Offer, Request, Ack) pour recevoir automatiquement une adresse prête à l’emploi.',
        'Analogie : DHCP = obtenir sa clé de chambre à l’accueil (DORA) ; ARP = demander le numéro de porte dans le couloir ; VLAN = étages séparés par badge.',
        [
          ['PC', 70, 85],
          ['Switch', 300, 85, 'c'],
          ['DHCP', 530, 35],
          ['Passerelle', 530, 135],
        ],
        [
          [0, 1, 'VLAN 20'],
          [1, 2, 'DORA'],
          [1, 3, 'ARP'],
        ],
        [
          pa('Remets dans l’ordre les 4 étapes DHCP (DORA) :', ['Discover', 'Offer', 'Request', 'Ack'], 'Le client cherche (Discover), le serveur propose (Offer), le client choisit (Request), le serveur confirme (Ack).'),
          qcm('À quoi sert le protocole ARP sur un réseau local ?', ['Trouver l’adresse MAC à partir d’une adresse IP', 'Traduire un nom web en IP', 'Attribuer un mot de passe Wi-Fi', 'Mesurer le débit'], 0, 'ARP fait le lien entre la couche 3 (IP) et la couche 2 (adresse matérielle MAC).'),
          tf('Deux VLAN différents partagent le même domaine de diffusion.', false, 'Justement non : chaque VLAN forme un compartiment étanche séparé.'),
          dd(
            'Associe chaque étape DHCP (DORA) à son rôle :',
            [
              ['Discover', 'Le client cherche un serveur DHCP en diffusion'],
              ['Offer', 'Le serveur propose une adresse IP disponible'],
              ['Request', 'Le client accepte officiellement l’offre proposée'],
              ['Ack', 'Le serveur valide et attribue le bail IP'],
            ],
            'En moins d’une seconde, DORA donne IP, masque, passerelle et DNS.'
          ),
          qcm(
            'Quel mécanisme relaie les demandes DHCP d’un VLAN vers un serveur DHCP situé dans un autre sous-réseau ?',
            ['Un relais DHCP (ip helper-address)', 'Un câble croisé', 'Le protocole STP', 'Un serveur NTP'],
            0,
            'Les requêtes Discover étant bloquées par le routeur, ip helper-address les redirige vers le serveur central.'
          ),
        ]
      ),
      lesson(
        'Câbles, PoE, boucle réseau et premiers dépannages',
        'Au quotidien, la majorité des pannes LAN sont physiques ou simples : câble débranché, port éteint ou <b>boucle réseau</b> (quelqu’un a rebranché les deux bouts d’un câble sur deux prises murales, provoquant une tempête de trafic si STP n’est pas actif). Sur un switch, les voyants donnent un indice immédiat (vert = lien actif, orange/éteint = anomalie), et <b>PoE</b> permet d’alimenter téléphones et bornes sans prise électrique.',
        'Réflexe terrain : un PC affiche « Réseau non identifié / câble débranché » → vérifier la prise murale, le câble de brassage et le voyant du port sur le switch.',
        [
          ['Prise murale', 70, 85],
          ['Câble Cat6', 290, 85],
          ['Switch PoE', 520, 85, 'c'],
        ],
        [
          [0, 1, '≤ 100 m'],
          [1, 2, 'Lien + PoE'],
        ],
        [
          qcm('Que risque-t-il de se passer si un utilisateur relie deux prises murales ensemble avec un câble Ethernet sans protection STP ?', ['Une boucle réseau qui sature rapidement le LAN', 'Une augmentation de la vitesse Internet', 'La création automatique d’un VLAN', 'Le chiffrement des données'], 0, 'Les trames de broadcast tournent en boucle infinie jusqu’à saturer les switches.'),
          tf('Un port switch PoE peut fournir à la fois les données réseau et l’alimentation électrique d’un téléphone IP.', true, 'Cela évite d’installer un bloc secteur sous chaque bureau.'),
          qcm('Un ordinateur branché en Ethernet n’obtient pas d’IP (il affiche 169.254.x.x). Quelle est la cause la plus fréquente ?', ['Le serveur DHCP est injoignable ou le port est dans le mauvais VLAN', 'Le Wi-Fi 6 GHz est activé', 'L’adresse MAC a expiré', 'Le câble dépasse 2 mètres'], 0, '169.254.x.x (APIPA) signifie que le PC n’a reçu aucune réponse DHCP.'),
          pa('Ordre logique de dépannage d’un PC sans réseau filaire :', ['Vérifier le câble et le voyant du port réseau', 'Vérifier l’adresse IP obtenue (ipconfig)', 'Tester un ping vers la passerelle par défaut', 'Vérifier le VLAN et les logs sur le switch'], 'Toujours partir de la couche physique (câble/voyant) avant d’investiguer le routage.'),
        ]
      ),
    ],
  },
  {
    id: 'lana',
    name: 'LAN : avancé',
    ic: '🔌',
    lv: [
      lesson(
        'STP, EtherChannel et redondance',
        '<b>STP</b> bloque des liens redondants pour éviter les boucles : élection du <b>root bridge</b>, ports racine/désigné/bloqué, échange de <b>BPDU</b>. <b>RSTP</b> converge plus vite. <b>EtherChannel</b> (LACP) agrège des liens en un lien logique que STP voit comme un seul.',
        'Deux uplinks LACP vers le cœur : 2 × 10 Gb/s et redondance.',
        [
          ['Cœur 1', 120, 45, 'c'],
          ['Cœur 2', 480, 45, 'c'],
          ['Accès', 300, 135],
        ],
        [
          [0, 1, 'Interconnexion'],
          [2, 0, 'LACP'],
          [2, 1, 'LACP'],
        ],
        [
          qcm('Qui est élu au cœur de l’arbre STP ?', ['Le root bridge', 'Le routeur', 'Le DHCP', 'Le WLC'], 0, 'Le switch possédant le plus petit Bridge ID (priorité + MAC).'),
          tf('EtherChannel agrège plusieurs liens physiques en un lien logique.', true, 'On cumule débit et tolérance à la panne d’un câble sans blocage STP.'),
          dd(
            'Associe chaque brique de redondance L2 :',
            [
              ['BPDU', 'Message de contrôle échangé entre switches STP'],
              ['Root bridge', 'Switch racine au sommet de l’arbre STP'],
              ['RSTP', 'Spanning Tree à convergence rapide'],
              ['LACP', 'Protocole d’agrégation dynamique de liens'],
            ],
            'Les briques de la redondance niveau 2.'
          ),
          qcm(
            'Quelle fonction STP bascule immédiatement un port d’accès utilisateur en état Forwarding sans attendre 30 secondes ?',
            ['PortFast', 'Root Guard', 'DORA', 'NAT'],
            0,
            'PortFast s’active uniquement sur les ports reliés aux postes/téléphones, jamais vers un autre switch.'
          ),
          pa(
            'Élection du Root Bridge Spanning Tree :',
            ['Les switches échangent leurs Bridge ID par BPDU', 'Comparaison des priorités STP (par défaut 32768)', 'En cas d’égalité de priorité, la plus petite adresse MAC gagne', 'Le vainqueur devient Root Bridge'],
            'Plus le Bridge ID est petit, plus le switch est prioritaire pour devenir racine.'
          ),
        ]
      ),
      lesson(
        'Sécurité du LAN',
        'Protections d’accès : <b>port security</b> (limite les MAC par port), <b>802.1X</b> (authentification avant accès), <b>DHCP snooping</b>, <b>DAI</b> (contre l’ARP falsifié), <b>BPDU guard</b>, ports inutilisés coupés et VLAN dédié aux invités.',
        'Un PC inconnu branché en salle de réunion : 802.1X le place en VLAN invités.',
        [
          ['PC inconnu', 70, 85],
          ['Switch', 300, 85, 'c'],
          ['RADIUS', 530, 85, 'x'],
        ],
        [
          [0, 1, 'Port'],
          [1, 2, '802.1X'],
        ],
        [
          dd(
            'Associe chaque protection du LAN :',
            [
              ['Port security', 'Limite le nombre d’adresses MAC par port'],
              ['DHCP snooping', 'Bloque les faux serveurs DHCP sur ports clients'],
              ['DAI', 'Inspecte et bloque l’ARP falsifié (spoofing)'],
              ['802.1X', 'Authentifie poste ou utilisateur avant d’ouvrir le port'],
            ],
            'Chaque fonction protège une faiblesse précise du LAN.'
          ),
          qcm('Quelle fonction bloque un faux serveur DHCP ?', ['DHCP snooping', 'STP', 'NAT', 'PoE'], 0, 'Seuls les ports configurés comme trusted ont le droit de répondre.'),
          tf('Port security peut limiter le nombre de MAC par port.', true, 'On bloque ou coupe le port (err-disabled) en cas de dépassement.'),
          qcm(
            'Que déclenche BPDU Guard si quelqu’un branche par erreur un switch pirate sur un port utilisateur ?',
            ['Il place le port en état err-disabled (désactivé)', 'Il efface les VLAN', 'Il passe le switch en Root Bridge', 'Il active le Wi-Fi'],
            0,
            'BPDU Guard protège la topologie Spanning Tree contre les boucles accidentelles.'
          ),
          tf(
            'L’activation de DAI (Dynamic ARP Inspection) s’appuie sur la base de liaisons IP/MAC construite par DHCP Snooping.',
            true,
            'Sans DHCP Snooping actif, DAI ne dispose pas de sa table de confiance.'
          ),
        ]
      ),
      lesson(
        'Supervision L2, SNMP, Syslog et diagnostic de port',
        'Pour administrer un parc de switches à distance, on active <b>SSH</b> (jamais Telnet), la synchronisation horaire <b>NTP</b>, l’envoi des journaux vers un serveur <b>Syslog</b> (changements d’état de port, alertes BPDU Guard) et la supervision <b>SNMPv3</b> (compteurs d’erreurs CRC, charge CPU, consommation PoE). L’analyse de trafic ciblée passe par le <b>SPAN / Port Mirroring</b>.',
        'Un utilisateur signale des micro-coupures : SNMP révèle des erreurs CRC sur Gi1/0/14 dues à un cordon défectueux.',
        [
          ['Switch d’accès', 70, 85, 'c'],
          ['Syslog / SNMPv3', 310, 40],
          ['Collecteur SPAN', 520, 125],
        ],
        [
          [0, 1, 'Logs & Métriques'],
          [0, 2, 'Copie miroir SPAN'],
        ],
        [
          qcm('Quel protocole copie le trafic d’un port de switch vers une sonde d’analyse (Wireshark) ?', ['SPAN (Port Mirroring)', 'DHCP', 'TFTP', 'CDP'], 0, 'SPAN duplique les trames reçues/émises sur un port cible sans perturber le trafic.'),
          tf('SNMPv3 ajoute chiffrement et authentification par rapport à SNMPv1/v2c.', true, 'SNMPv1/v2c utilisent des chaînes de communauté en clair.'),
          qcm('Que signifient des compteurs croissants d’erreurs CRC / Input Errors sur un port switch ?', ['Un défaut physique de câble, connecteur ou module SFP', 'Une expiration du bail DHCP', 'Une attaque SAML', 'Une panne DNS'], 0, 'Les erreurs CRC indiquent des trames corrompues sur la liaison physique.'),
          dd(
            'Associe chaque outil d’administration LAN :',
            [
              ['Syslog', 'Centralise les événements et alertes du switch'],
              ['SNMPv3', 'Supervise compteurs de trafic, état des ports et PoE'],
              ['NTP', 'Synchronise l’horloge exacte pour corréler les logs'],
              ['LLDP / CDP', 'Découvre les équipements voisins directement connectés'],
            ],
            'Sans NTP, impossible de corréler précisément un incident entre switches et pare-feu.'
          ),
        ]
      ),
      lesson(
        'PoE / PoE++ et découverte LLDP-MED sur le LAN',
        'Les switches d’accès alimentent téléphones IP, bornes Wi-Fi 6/7 et caméras directement via le câble Ethernet grâce au <b>PoE</b> : <b>802.3af</b> (15,4 W), <b>802.3at PoE+</b> (30 W) et <b>802.3bt PoE++</b> (60 à 90 W). Le protocole standard <b>LLDP-MED</b> négocie automatiquement entre le switch et le périphérique la puissance exacte nécessaire, le VLAN Voix et la QoS, tout en surveillant le <b>budget PoE global</b> du châssis.',
        'Un switch 48 ports avec alimentation 740 W négocie 25 W par borne Wi-Fi via LLDP-MED sans gaspiller le budget.',
        [
          ['Switch PoE++', 70, 85, 'c'],
          ['LLDP-MED', 290, 45],
          ['Borne Wi-Fi / Tél. IP', 525, 85],
        ],
        [
          [0, 1, 'Négociation watts + VLAN'],
          [1, 2, 'Jusqu’à 90 W'],
        ],
        [
          qcm('Quelle norme PoE fournit jusqu’à 60–90 W par port pour des bornes haute densité ou mini-switches ?', ['IEEE 802.3bt (PoE++)', 'IEEE 802.1Q', 'IEEE 802.3af', 'IEEE 802.11ax'], 0, '802.3af = 15,4 W, 802.3at = 30 W, 802.3bt = 60/90 W.'),
          tf('LLDP (et LLDP-MED) permet au téléphone IP ou à l’AP de découvrir automatiquement son Voice VLAN et sa classe de puissance PoE.', true, 'LLDP est le standard ouvert équivalent à CDP de Cisco.'),
          qcm('Que se passe-t-il si l’on branche plus de bornes PoE+ que le budget d’alimentation total du switch ?', ['Les derniers ports branchés ne sont pas alimentés (PoE denied) ou un port peu prioritaire est coupé', 'Le switch double la tension sur le cuivre', 'Les VLAN sont supprimés', 'La vitesse passe à 100 Gb/s'], 0, 'D’où l’importance de dimensionner le budget PoE et de définir des priorités par port (critical/high/low).'),
          dd(
            'Associe chaque norme ou fonction PoE :',
            [
              ['802.3af (PoE)', 'Jusqu’à 15,4 W (téléphones simples, capteurs)'],
              ['802.3at (PoE+)', 'Jusqu’à 30 W (bornes Wi-Fi 6, caméras PTZ)'],
              ['802.3bt (PoE++)', '60 à 90 W (écrans, bornes multi-radios, mini-switches)'],
              ['LLDP-MED', 'Annonce Voice VLAN et besoin électrique précis'],
            ],
            'Toujours vérifier la marge du budget PoE avant d’ajouter de nouvelles bornes.'
          ),
        ]
      ),
      lesson(
        'Topologies campus : 3-Tiers, Collapsed Core et Spine-Leaf (VXLAN)',
        'Les grands campus séparent historiquement <b>Accès</b> (ports utilisateurs), <b>Distribution</b> (routage inter-VLAN, ACL) et <b>Cœur</b> (commutation très haut débit) ; les sites moyens fusionnent Distribution+Cœur en <b>Collapsed Core</b>. Dans les datacenters modernes, on déploie une fabrique <b>Spine-Leaf</b> où chaque switch Leaf est relié à tous les Spines en ECMP (latence constante), souvent accompagnée d’un réseau virtuel <b>VXLAN</b> pour étendre des VLAN sur L3.',
        'Datacenter Spine-Leaf : 2 sauts maximum entre n’importe quels serveurs, sans aucun blocage Spanning Tree !',
        [
          ['Spines (L3 ECMP)', 300, 35, 'c'],
          ['Leaf 1 (Serveurs)', 110, 125],
          ['Leaf 2 (Stockage)', 300, 125],
          ['Leaf 3 (VXLAN)', 490, 125],
        ],
        [
          [0, 1, 'L3 100G'],
          [0, 2, 'L3 100G'],
          [0, 3, 'L3 100G'],
        ],
        [
          qcm('Quel avantage majeur offre une architecture datacenter Spine-Leaf par rapport au Spanning Tree classique ?', ['Tous les liens sont actifs en routage L3 ECMP avec une latence prévisible sans ports bloqués', 'Elle n’utilise que des câbles coaxiaux', 'Elle interdit IPv4 et IPv6', 'Elle limite tous les serveurs à 10 Mb/s'], 0, 'Le trafic est réparti sur tous les liens montants vers les Spines.'),
          tf('En architecture Collapsed Core, les couches Cœur et Distribution sont regroupées sur les mêmes switches centraux.', true, 'Idéal pour les campus de taille petite à moyenne.'),
          qcm('À quoi sert VXLAN dans un datacenter moderne ?', ['Encapsuler des trames Ethernet L2 dans des paquets UDP/IP L3 afin d’étendre des segments sur une fabrique routée', 'Compresser les disques NVMe', 'Remplacer le DNS externe', 'Désactiver les certificats TLS'], 0, 'VXLAN offre jusqu’à 16 millions d’identifiants VNI (contre 4094 en 802.1Q).'),
          dd(
            'Associe chaque couche ou rôle d’architecture LAN :',
            [
              ['Couche Accès', 'Raccorde postes, téléphones PoE et bornes Wi-Fi'],
              ['Couche Distribution', 'Agrège l’accès, porte les SVI, ACL et redondance FHRP'],
              ['Spine (Fabrique)', 'Interconnecte tous les switches Leaf à très haut débit'],
              ['VXLAN', 'Overlay L2 sur réseau sous-jacent L3 sans boucle STP'],
            ],
            'L’architecture évolue des hiérarchies campus vers les fabriques Spine-Leaf.'
          ),
        ]
      ),
      lesson(
        'QoS L2 (802.1p), Storm Control et Multicast IGMP Snooping',
        'Au niveau 2, le champ <b>CoS 802.1p</b> (3 bits dans l’en-tête VLAN 802.1Q) classe les trames en 8 priorités (ex. CoS 5 pour la voix) sur les files d’attente matérielles des switches. Pour protéger le LAN contre une tempête de broadcast/multicast, on active <b>Storm Control</b> (plafond de trafic diffusé par port). Enfin, <b>IGMP Snooping</b> écoute les abonnements multicast afin d’envoyer les flux vidéo/TV uniquement aux ports intéressés.',
        'Sans IGMP Snooping, une diffusion TV multicast inonde tous les ports du switch comme du broadcast !',
        [
          ['Flux Multicast / Voix', 70, 85],
          ['Switch (CoS 802.1p + IGMP)', 300, 85, 'c'],
          ['Récepteur abonné', 525, 45],
          ['Port non abonné (épargné)', 525, 130, 'x'],
        ],
        [
          [0, 1, 'File CoS 5 / IGMP'],
          [1, 2, 'Transmis'],
          [1, 3, 'Filtré'],
        ],
        [
          qcm('Quel mécanisme évite qu’un flux vidéo multicast n’inonde tous les ports d’un VLAN sur un switch ?', ['IGMP Snooping', 'DHCP Relay', 'PortFast', 'NAT Overload'], 0, 'Le switch lit les messages IGMP Join/Leave et n’envoie le multicast qu’aux ports demandeurs.'),
          tf('Le marquage CoS (802.1p) est transporté uniquement à l’intérieur de l’en-tête VLAN 802.1Q (trames taguées/trunk).', true, 'Sur un lien sans tag 802.1Q, la priorité L2 disparaît : on s’appuie alors sur le DSCP L3 du paquet IP.'),
          qcm('À quoi sert la fonction Storm Control sur un switch d’accès ?', ['Limiter les rafales excessives de broadcast, multicast ou unknown unicast pouvant paralyser le LAN', 'Augmenter la puissance PoE à 200 W', 'Générer des adresses MAC aléatoires', 'Accélérer les téléchargements HTTP'], 0, 'Si un seuil configuré (ex. 20 % du port) est dépassé, le trafic excédentaire est filtré ou le port coupé.'),
          tf('Sur un switch, la mise en confiance (trust) DSCP/CoS ne doit être accordée qu’aux téléphones IP et uplinks vérifiés, pas aux PC ordinaires.', true, 'Sinon un logiciel malveillant ou utilisateur pourrait marquer tout son trafic en priorité maximale !'),
        ]
      ),
    ],
  },
  {
    id: 'wfb',
    name: 'Wi-Fi : bases',
    ic: '📶',
    lv: [
      lesson(
        'Normes et bandes Wi-Fi expliquées simplement',
        'Le Wi-Fi (norme <b>802.11</b>) utilise des ondes radio, un peu comme des stations de radio. Deux grandes routes coexistent : le <b>2,4 GHz</b> (porte loin à travers les murs, mais embouteillé — seuls <b>3 canaux : 1, 6 et 11</b> ne se chevauchent pas), le <b>5 GHz</b> (plus rapide, idéal pour le bureau) et le <b>6 GHz</b> (<b>Wi-Fi 6E/7</b>, tout neuf et très dégagé). Le <b>SSID</b> est le nom du réseau que vous sélectionnez ; le <b>BSSID</b> est l’identifiant technique d’une borne précise.',
        'Analogie : 2,4 GHz = route de campagne qui va partout ; 5/6 GHz = autoroute multi-voies très rapide à courte distance.',
        [
          ['AP', 300, 85, 'c'],
          ['Client 2,4', 80, 35],
          ['Client 5', 80, 135],
          ['Client 6E', 520, 85],
        ],
        [
          [1, 0, '2,4 GHz'],
          [2, 0, '5 GHz'],
          [3, 0, '6 GHz'],
        ],
        [
          qcm('Quels canaux 2,4 GHz ne se recouvrent pas et doivent être privilégiés ?', ['1, 6 et 11', '1, 2 et 3', '4, 5 et 6', 'Tous'], 0, 'Utiliser d’autres canaux (ex. 3 ou 8) crée des interférences avec les voisins des deux côtés.'),
          dd(
            'Associe chaque bande ou norme Wi-Fi :',
            [
              ['802.11ax', 'Wi-Fi 6'],
              ['2,4 GHz', 'Meilleure portée à travers les murs, mais encombrée'],
              ['5 GHz', 'Plus de débit et davantage de canaux'],
              ['6 GHz', 'Wi-Fi 6E, bande récente très peu perturbée'],
            ],
            'Le Wi-Fi moderne combine souvent 2,4, 5 et 6 GHz sur la même borne.'
          ),
          tf('Un SSID est le nom d’un réseau Wi-Fi visible par l’utilisateur.', true, 'Plusieurs bornes peuvent diffuser le même SSID dans tout un immeuble.'),
          qcm(
            'Quelle norme commerciale correspond à IEEE 802.11ac ?',
            ['Wi-Fi 5', 'Wi-Fi 4', 'Wi-Fi 6E', 'Wi-Fi 7'],
            0,
            '802.11n = Wi-Fi 4, 802.11ac = Wi-Fi 5, 802.11ax = Wi-Fi 6/6E, 802.11be = Wi-Fi 7.'
          ),
          tf(
            'La bande des 5 GHz traverse mieux les murs épais en béton que la bande des 2,4 GHz.',
            false,
            'Plus la fréquence est élevée, plus l’atténuation à travers les obstacles est forte.'
          ),
        ]
      ),
      lesson(
        'Bornes (AP), contrôleur et roaming expliqués simplement',
        'À la maison, votre box fait tout toute seule. En entreprise, on installe des dizaines d’antennes (<b>AP</b>) pilotées par un chef d’orchestre appelé <b>WLC</b> via un tunnel <b>CAPWAP</b>, afin qu’elles collaborent au lieu de se gêner. Quand vous marchez dans le couloir en appel visio, votre téléphone passe discrètement d’une borne à la suivante sans couper la conversation : c’est le <b>roaming</b> (accéléré par <b>802.11r/k/v</b>). Les bornes s’alimentent simplement par le câble Ethernet (<b>PoE</b>).',
        'Marie traverse trois étages en réunion vidéo : son PC saute d’AP en AP sans aucune coupure.',
        [
          ['Portable', 60, 85],
          ['AP', 215, 85],
          ['WLC', 385, 35, 'c'],
          ['Switch PoE', 540, 85],
        ],
        [
          [0, 1, 'Wi-Fi'],
          [1, 2, 'CAPWAP'],
          [1, 3, 'PoE'],
        ],
        [
          qcm('Quel protocole relie un AP léger à son contrôleur central WLC ?', ['CAPWAP', 'TFTP', 'OSPF', 'STP'], 0, 'Le tunnel CAPWAP transporte la configuration, la supervision et parfois le trafic utilisateur.'),
          tf('Le roaming permet de changer de borne Wi-Fi en marchant sans perdre la connexion.', true, 'Les standards 802.11r/k/v accélèrent cette transition en quelques millisecondes.'),
          pa('Étapes de connexion d’un appareil au Wi-Fi :', ['Balayage des SSID', 'Authentification', 'Association à la borne', 'Obtention d’IP (DHCP)'], 'On négocie d’abord le lien radio (authentification + association) avant de demander une IP.'),
          dd(
            'Associe chaque standard d’optimisation du roaming Wi-Fi :',
            [
              ['802.11r', 'Transition rapide des clés de sécurité (Fast BSS Transition)'],
              ['802.11k', 'Informe l’appareil de la liste des bornes voisines'],
              ['802.11v', 'Aide l’appareil à basculer vers une meilleure borne'],
              ['CAPWAP', 'Tunnel de gestion entre AP et WLC'],
            ],
            'Le trio k/v/r évite les micro-coupures lors des déplacements en appel voix/visio.'
          ),
          qcm(
            'Quelle norme d’alimentation PoE fournit jusqu’à 30 W par port (utile pour les AP Wi-Fi 6 récents) ?',
            ['802.3at (PoE+)', '802.1Q', '802.1X', '802.3u'],
            0,
            '802.3af = 15,4 W (PoE), 802.3at = 30 W (PoE+), 802.3bt = 60–90 W (UPOE).'
          ),
        ]
      ),
      lesson(
        'Bonnes pratiques Wi-Fi pour tous et sécurité de base',
        'Pour éviter les mauvaises surprises en Wi-Fi : ne vous connectez jamais à un Wi-Fi public inconnu sans <b>VPN</b>, vérifiez le nom exact du réseau (un pirate peut créer un faux réseau nommé « Free_WiFi_Aeroport »), privilégiez le chiffrement <b>WPA2 ou WPA3</b> (bannir WEP, vieux et cassable en quelques minutes) et désactivez la connexion automatique aux réseaux ouverts. Au bureau, si le signal est très faible (1 barre), rapprochez-vous ou passez sur câble Ethernet pour une visio critique.',
        'Dans un café, activer son VPN ou le partage 4G/5G du téléphone évite qu’un voisin espionne le trafic sur un Wi-Fi public.',
        [
          ['Utilisateur', 70, 85],
          ['Wi-Fi WPA3 / VPN', 300, 85, 'c'],
          ['Internet sûr', 530, 85],
        ],
        [
          [0, 1, 'Chiffrement'],
          [1, 2, 'Protection'],
        ],
        [
          qcm('Quel chiffrement Wi-Fi minimum faut-il utiliser aujourd’hui ?', ['WPA2 ou WPA3', 'WEP', 'Réseau ouvert sans mot de passe', 'Filtrage MAC seul'], 0, 'WEP est totalement cassé ; WPA3 offre la meilleure protection moderne.'),
          tf('Cacher le SSID (nom du réseau) suffit à empêcher un pirate de détecter un réseau Wi-Fi.', false, 'Les appareils continuent d’émettre le nom du réseau en clair lorsqu’ils le cherchent.'),
          qcm('Que faut-il faire avant d’utiliser un Wi-Fi gratuit d’hôtel ou de gare pour travailler ?', ['Activer le VPN d’entreprise ou utiliser le partage de connexion 4G/5G', 'Désactiver son pare-feu', 'Partager ses fichiers en public', 'Utiliser uniquement HTTP sans S'], 0, 'Un VPN chiffre tout le trafic entre votre poste et l’entreprise.'),
          tf('Le filtrage par adresse MAC peut être contourné car un pirate peut usurper (spoofer) une adresse MAC.', true, 'Il ne remplace jamais une véritable authentification chiffrée WPA2/WPA3 ou 802.1X.'),
        ]
      ),
    ],
  },
  {
    id: 'wfa',
    name: 'Wi-Fi : avancé',
    ic: '📶',
    lv: [
      lesson(
        'Conception RF et site survey',
        'Qualité radio : <b>RSSI</b> (viser environ −67 dBm minimum pour la voix) et <b>SNR</b> (rapport signal/bruit ≥ 25 dB). On recouvre les cellules de <b>15 à 20 %</b> pour le roaming, on évite les interférences co-canal en planifiant les canaux, on ajuste la largeur (20/40/80 MHz) et la puissance. Un <b>site survey</b> (prédictif puis actif sur site) valide l’implantation.',
        'Avant d’équiper un entrepôt métallique, un site survey mesure les réflexions et valide l’emplacement exact des bornes.',
        [
          ['Survey', 70, 85],
          ['AP', 300, 85, 'c'],
          ['Cellules', 530, 85, 'x'],
        ],
        [
          [0, 1, 'Implantation'],
          [1, 2, '15–20 %'],
        ],
        [
          qcm('Quel niveau RSSI minimal vise-t-on généralement pour la voix sur Wi-Fi ?', ['Environ −67 dBm', '−95 dBm', '0 dBm', '−120 dBm'], 0, 'En dessous de −70 dBm, la perte de paquets dégrade rapidement les appels.'),
          tf('Des canaux plus larges (80 MHz) augmentent le débit théorique mais réduisent le nombre de canaux distincts disponibles.', true, 'En environnement dense, on privilégie souvent 20 ou 40 MHz en 5 GHz pour limiter le co-canal.'),
          dd(
            'Associe chaque indicateur RF :',
            [
              ['RSSI', 'Puissance du signal reçu en dBm'],
              ['SNR', 'Écart entre le signal utile et le bruit de fond'],
              ['Site survey', 'Étude de couverture et d’implantation radio'],
              ['Co-canal', 'Contention entre bornes voisines utilisant le même canal'],
            ],
            'Les quatre notions clés de l’ingénierie radio.'
          ),
          qcm(
            'Quel taux de recouvrement entre cellules Wi-Fi est recommandé pour permettre un roaming fluide ?',
            ['15 à 20 %', '0 % (aucun contact)', '95 %', '100 % sur le même canal'],
            0,
            '15–20 % assure la continuité sans provoquer de chevauchement excessif ni d’effet ping-pong.'
          ),
          tf(
            'En entreprise dense, augmenter la puissance d’émission des bornes au maximum améliore toujours la qualité globale.',
            false,
            'Une puissance excessive crée des interférences co-canal et empêche le client de basculer vers un AP plus proche (sticky client).'
          ),
        ]
      ),
      lesson(
        'Sécurité Wi-Fi d’entreprise',
        '<b>WPA3</b> renforce la sécurité (protocole SAE résistant aux attaques hors ligne et chiffrement renforcé) ; en entreprise, on déploie <b>802.1X</b> avec <b>EAP</b> (PEAP ou <b>EAP-TLS</b> par certificat) relié à un serveur <b>RADIUS</b>. On ajoute l’isolation des invités (Client Isolation + VLAN dédié), <b>PMF (802.11w)</b> et la détection des bornes pirates (<b>rogue AP</b>).',
        'SSID CORP authentifié en EAP-TLS par certificat machine/utilisateur ; SSID INVITES isolé avec portail captif.',
        [
          ['Client', 70, 85],
          ['AP', 300, 85, 'c'],
          ['RADIUS', 530, 85, 'x'],
        ],
        [
          [0, 1, 'EAP'],
          [1, 2, 'RADIUS'],
        ],
        [
          qcm('Quel mode d’authentification est recommandé pour le Wi-Fi interne d’entreprise ?', ['802.1X avec serveur RADIUS', 'Clé partagée identique pour tous', 'Réseau ouvert', 'WEP'], 0, 'Chaque utilisateur ou poste possède une identité propre révocable à tout moment.'),
          tf('WEP est toujours acceptable pour des bornes anciennes en entreprise.', false, 'WEP se casse en quelques secondes et doit être totalement éradiqué.'),
          qcm('Qu’est-ce qu’un rogue AP ?', ['Un point d’accès non autorisé branché sur le réseau', 'Un AP en panne', 'Un contrôleur WLC', 'Un câble PoE'], 0, 'Un employé ou attaquant qui branche un routeur Wi-Fi personnel ouvre une brèche majeure.'),
          dd(
            'Associe chaque mécanisme de sécurité Wi-Fi :',
            [
              ['WPA3-Personal (SAE)', 'Remplace PSK pour protéger contre le crack hors ligne'],
              ['WPA3-Enterprise', 'Chiffrement renforcé couplé à 802.1X'],
              ['EAP-TLS', 'Authentification mutuelle forte par certificats'],
              ['PMF (802.11w)', 'Protège les trames de gestion contre la désauthentification forcée'],
            ],
            'L’entreprise combine 802.1X, certificats et PMF.'
          ),
          pa(
            'Authentification d’un poste en Wi-Fi 802.1X :',
            ['Le poste demande l’accès à la borne (AP)', 'L’AP relaye les identifiants/certificat au RADIUS', 'Le serveur RADIUS valide auprès de l’AD/PKI', 'L’AP ouvre le port et place le poste dans son VLAN'],
            'Le contrôleur/AP joue le rôle d’Authenticator entre le poste (Supplicant) et le RADIUS.'
          ),
        ]
      ),
      lesson(
        'Wi-Fi 6/6E/7, QoS radio (WMM) et dépannage',
        'Le <b>Wi-Fi 6 (802.11ax)</b> et <b>Wi-Fi 7 (802.11be)</b> optimisent la haute densité (amphis, openspaces) grâce à l’<b>OFDMA</b> (découpage fin d’un canal pour servir plusieurs clients simultanément) et au <b>MU-MIMO</b>. Pour la voix/visio, <b>WMM (Wi-Fi Multimedia)</b> traduit les marques DSCP IP en 4 files radio prioritaires (Voice, Video, Best Effort, Background). Côté diagnostic, on distingue les interférences <i>Wi-Fi</i> (co-canal) des interférences <i>non-Wi-Fi</i> (micro-ondes, Bluetooth, radars DFS) via un analyseur de spectre.',
        'Un appel Teams coupe régulièrement à 12h30 dans une cafétéria en 2,4 GHz → les fours micro-ondes saturent la bande ; bascule sur 5/6 GHz.',
        [
          ['Clients denses', 70, 85],
          ['AP Wi-Fi 6/7 (OFDMA + WMM)', 300, 85, 'c'],
          ['Analyseur RF', 530, 85],
        ],
        [
          [0, 1, 'File Voice WMM'],
          [1, 2, 'Spectre & DFS'],
        ],
        [
          qcm('Quelle technologie du Wi-Fi 6 partage simultanément un canal en petites unités (RU) entre plusieurs appareils ?', ['OFDMA', 'WEP', 'Token Ring', 'Telnet'], 0, 'OFDMA réduit drastiquement la latence lorsque des dizaines d’appareils parlent en même temps.'),
          tf('Les canaux 5 GHz soumis au DFS peuvent changer automatiquement de canal si un radar météo ou militaire est détecté.', true, 'Les bornes doivent libérer la fréquence radar pendant une durée réglementaire.'),
          qcm('Quel mécanisme donne la priorité aux paquets voix et vidéo sur l’interface radio Wi-Fi ?', ['WMM (Wi-Fi Multimedia)', 'ARP', 'NAT', 'SMTP'], 0, 'WMM applique 4 catégories d’accès (AC_VO, AC_VI, AC_BE, AC_BK) côté ondes radio.'),
          tf('Un micro-ondes ou un détecteur de mouvement peut perturber le Wi-Fi même s’il n’apparaît pas comme un SSID Wi-Fi.', true, 'Ce sont des interférences non-802.11 visibles uniquement avec un analyseur de spectre RF.'),
        ]
      ),
      lesson(
        'Modes de déploiement : Centralisé, FlexConnect et Cloud-Managed',
        'En entreprise multi-sites, un AP peut fonctionner en mode <b>Local (centralisé)</b> où tout le trafic remonte au WLC du datacenter via CAPWAP, en mode <b>FlexConnect (local switching)</b> sur les agences (le trafic local et DIA sort directement au switch de l’agence tandis que le contrôle reste centralisé, même si le WAN coupe !), ou via une architecture <b>Cloud-Managed</b> sans contrôleur matériel interne.',
        'Une agence distante utilise FlexConnect : si la fibre WAN coupe, le Wi-Fi local continue de joindre l’imprimante et le secours 4G.',
        [
          ['AP Agence (FlexConnect)', 75, 85, 'c'],
          ['LAN Agence (Trafic local)', 300, 130],
          ['WLC / Cloud (Contrôle)', 525, 45],
        ],
        [
          [0, 1, 'Commutation locale'],
          [0, 2, 'Contrôle CAPWAP/HTTPS'],
        ],
        [
          qcm('Quel mode d’AP permet à une agence distante de commuter localement le trafic utilisateur tout en restant gérée par un WLC central ?', ['FlexConnect (Local Switching)', 'Mode Sniffer', 'Mode Bridge Ad-hoc', 'WEP Open'], 0, 'FlexConnect évite de faire remonter tout le trafic Wi-Fi local jusqu’au siège via le WAN.'),
          tf('En mode FlexConnect Standalone (lorsque le tunnel WAN vers le WLC est coupé), les clients déjà connectés sur l’agence continuent de fonctionner localement.', true, 'Les VLAN locaux restent opérationnels pendant la panne WAN.'),
          qcm('Dans quel mode une borne Wi-Fi dédiée n’accepte aucun client et écoute en continu toutes les fréquences pour détecter attaques et bornes pirates ?', ['Mode Monitor (ou WIPS dédié)', 'Mode FlexConnect', 'Mode Répéteur', 'Mode Client'], 0, 'Les radios en mode Monitor scannent tous les canaux sans être contraintes à un seul canal de service.'),
          dd(
            'Associe chaque mode d’exploitation d’une borne Wi-Fi :',
            [
              ['Local Mode', 'Trafic utilisateur encapsulé en CAPWAP jusqu’au WLC'],
              ['FlexConnect', 'Trafic commuté sur place en agence, gestion centralisée'],
              ['Monitor Mode', 'Balayage RF permanent pour WIDS/WIPS et rogue AP'],
              ['Mesh', 'Liaison sans fil entre bornes là où aucun câble Ethernet n’arrive'],
            ],
            'Le choix du mode dépend de la topologie WAN et des besoins de sécurité.'
          ),
        ]
      ),
      lesson(
        'Wi-Fi 6E / Wi-Fi 7 (6 GHz) et roaming rapide 802.11r/k/v',
        'La bande des <b>6 GHz</b> (Wi-Fi 6E / Wi-Fi 7) ajoute plus de 1 GHz de spectre neuf en Europe/monde sans aucune borne héritée lente ni micro-ondes, et impose <b>WPA3</b> + <b>PMF</b> obligatoires. Pour maintenir des appels fluides en déplacement, le trio <b>802.11k</b> (liste des AP voisins), <b>802.11v</b> (orientation vers un meilleur AP) et <b>802.11r</b> (renégociation rapide des clés en ~20 ms) supprime les coupures.',
        'En 6 GHz, pas de clients 802.11b/g pour ralentir l’airtime ; 802.11r valide l’authentification en une poignée de millisecondes.',
        [
          ['Client Mobile', 70, 85],
          ['AP1 (6 GHz / WPA3)', 290, 45, 'c'],
          ['AP2 (802.11r/k/v)', 290, 130, 'c'],
          ['Voix sans coupure', 525, 85],
        ],
        [
          [0, 1, '802.11k/v'],
          [1, 2, 'Transition < 50 ms'],
          [2, 3, 'Continuité audio'],
        ],
        [
          qcm('Quel protocole de sécurité est obligatoire pour utiliser la nouvelle bande Wi-Fi 6 GHz ?', ['WPA3 (avec PMF activé)', 'WEP 64 bits', 'WPA1 TKIP', 'Réseau ouvert sans chiffrement'], 0, 'Aucun ancien protocole WEP/WPA/WPA2 n’est autorisé sur la bande 6 GHz.'),
          tf('En Wi-Fi, c’est le client (smartphone, PC) qui prend la décision finale de changer d’AP lors du roaming, aidé par les indices 802.11k/v.', true, 'L’infrastructure peut guider (11k/v) ou refuser de mauvais taux, mais le roaming reste initié par le client.'),
          dd(
            'Associe chaque caractéristique du Wi-Fi moderne :',
            [
              ['802.11r', 'Fast BSS Transition : échange réduit des clés au roaming'],
              ['6 GHz (Wi-Fi 6E)', 'Spectre propre sans appareils anciens ni canaux DFS'],
              ['Wi-Fi 7 (MLO)', 'Multi-Link Operation : agrège plusieurs bandes (ex. 5 + 6 GHz) à la fois'],
              ['Target Wake Time (TWT)', 'Planifie le réveil des objets IoT pour économiser leur batterie'],
            ],
            'Wi-Fi 6E/7 améliore à la fois débit, latence temps réel et autonomie IoT.'
          ),
          qcm('Quel avantage apporte le mécanisme Target Wake Time (TWT) du Wi-Fi 6 ?', ['Économiser la batterie des capteurs et smartphones en planifiant leurs fenêtres d’émission', 'Doubler le nombre de câbles Ethernet', 'Supprimer le serveur DHCP', 'Désactiver les certificats 802.1X'], 0, 'L’appareil reste en veille profonde jusqu’à son créneau négocié avec la borne.'),
        ]
      ),
      lesson(
        'Détection WIDS/WIPS, attaque Evil Twin et diagnostic radio',
        'Un <b>WIDS/WIPS</b> détecte et neutralise les menaces radio : <b>Rogue AP</b> (borne branchée sur votre réseau filaire), <b>Evil Twin</b> (fausse borne imitant votre SSID pour piéger les utilisateurs) et attaques de désauthentification (contrecarrées par <b>PMF 802.11w</b>). En dépannage avancé, on vérifie le taux de <b>retransmissions (< 10 %)</b>, l’utilisation canal (<b>Channel Utilization</b>) et les captures de trames 802.11 (management/control/data).',
        'L’utilisateur voit « Déconnexion Wi-Fi aléatoire » en boucle → PMF bloque des trames deauth forgées et un test révèle un canal à 85 % de saturation.',
        [
          ['Sonde WIPS', 70, 85],
          ['Détection Evil Twin / Co-canal', 300, 85, 'c'],
          ['Contre-mesure & PMF', 530, 85],
        ],
        [
          [0, 1, 'Audit RF & trames 802.11'],
          [1, 2, 'Alerte & Isolation'],
        ],
        [
          qcm('Qu’est-ce qu’une attaque « Evil Twin » en Wi-Fi ?', ['Un pirate diffuse le même nom SSID qu’un réseau légitime afin d’attirer les clients et intercepter leur trafic', 'Un câble PoE inversé', 'Une mise à jour du firmware WLC', 'Une panne électrique du switch'], 0, 'Seule une authentification par certificat serveur (ex. EAP-TLS) protège fiable contre les faux AP.'),
          tf('Un taux élevé d’utilisation du canal (Channel Utilization > 70 %) et de retransmissions provoque latence et coupures audio même avec un bon RSSI.', true, 'Le problème vient alors de la congestion de l’airtime (trop d’émetteurs ou canal trop large), pas de la distance !'),
          qcm('Comment vérifie-t-on si une borne suspecte détectée dans l’immeuble est physiquement branchée sur notre propre réseau interne (Rogue AP) ?', ['En corrélant l’adresse MAC radio (BSSID) avec les tables MAC / ports des switches LAN (RLDP / WIPS)', 'En éteignant tous les serveurs AD', 'En changeant la couleur des câbles', 'En activant WEP'], 0, 'Un AP voisin dans l’immeuble d’en face est un « Neighbor », pas un Rogue branché sur votre LAN.'),
          pa(
            'Diagnostiquer des micro-coupures VoIP récurrentes en open-space :',
            [
              'Mesurer RSSI (≥ −67 dBm), SNR (≥ 25 dB) et Channel Utilization',
              'Vérifier les canaux (co-canal) et activer WMM / QoS sur le SSID',
              'Vérifier l’activation de 802.11r/k/v pour le roaming entre bornes',
              'Capturer ou inspecter les journaux d’association / retransmissions côté WLC',
            ],
            'On distingue toujours un manque de signal d’une saturation du canal ou d’un défaut de roaming.'
          ),
        ]
      ),
    ],
  },
  {
    id: 'wnb',
    name: 'WAN : bases',
    ic: '🌐',
    lv: [
      lesson(
        'Technologies WAN expliquées simplement',
        'Un <b>WAN</b> est le réseau grande distance qui relie vos bureaux situés dans différentes villes. Vous pouvez louer à un opérateur une autoroute privée dédiée (<b>MPLS</b> ou fibre noire), ou utiliser des accès <b>Internet fibre</b> grand public reliés par un tunnel chiffré (<b>VPN</b>, comme un fourgon blindé circulant sur l’autoroute publique), souvent doublés d’une carte <b>4G/5G de secours</b> si une pelleteuse coupe la fibre. On évalue un lien selon son débit, sa <b>latence</b> (temps d’aller-retour) et son <b>SLA</b> (garantie de disponibilité).',
        'Siège : fibre dédiée MPLS 1 Gb/s ; agences : fibre Internet + tunnel VPN sécurisé + modem 5G prêt à prendre le relais.',
        [
          ['Siège', 70, 85, 'c'],
          ['Opérateur', 300, 85, 'x'],
          ['Agence', 530, 85],
        ],
        [
          [0, 1, 'MPLS'],
          [1, 2, 'Fibre + VPN'],
        ],
        [
          dd(
            'Associe chaque solution WAN à son principe :',
            [
              ['MPLS', 'Réseau privé opérateur dédié et garanti'],
              ['VPN Internet', 'Tunnel chiffré passant par Internet public'],
              ['SLA', 'Engagement contractuel de qualité et disponibilité'],
              ['4G / 5G', 'Lien mobile de secours en cas de coupure fibre'],
            ],
            'On combine souvent plusieurs liens pour éviter toute coupure d’activité.'
          ),
          qcm('Quel critère mesure le temps de trajet aller-retour d’un paquet sur le WAN ?', ['La latence', 'Le débit', 'Le MTU', 'Le SSID'], 0, 'Exprimée en millisecondes (ms) ; au-delà de 150 ms aller simple, la voix devient inconfortable.'),
          tf('Un lien MPLS classique passe par l’Internet public accessible à tout le monde.', false, 'Non : il reste isolé sur le cœur de réseau privé de l’opérateur.'),
          qcm(
            'Quel indicateur mesure le taux de disponibilité garanti par un opérateur (ex. 99,95 %) et le délai maximal de réparation ?',
            ['Le SLA (Service Level Agreement)', 'Le TTL', 'Le MSS', 'Le BSSID'],
            0,
            'Le SLA formalise débit, latence, disponibilité et GTR (Garantie de Temps de Rétablissement).'
          ),
          pa(
            'Choix d’une connectivité WAN multi-sites :',
            ['Évaluer le besoin de débit et criticité temps réel', 'Dimensionner le lien nominal (fibre dédiée / MPLS)', 'Prévoir un lien de secours diversifié (autre opérateur / 5G)', 'Configurer bascule automatique et supervision'],
            'Diversifier les opérateurs et médiums physiques évite qu’un même incident coupe nominal et secours.'
          ),
        ]
      ),
      lesson(
        'Routage et NAT en bordure expliqués simplement',
        'À la sortie du bâtiment, le <b>routeur de bordure</b> a deux tâches simples : savoir où envoyer tout trafic destiné à l’extérieur grâce à une <b>route par défaut</b> (« si tu ne connais pas la destination, envoie vers l’opérateur »), et cacher les adresses internes privées derrière une adresse publique unique grâce au <b>NAT</b> (comme un standard téléphonique avec un seul numéro officiel affiché à l’extérieur). S’il y a deux lignes, la deuxième peut attendre en réserve en tant que <b>route flottante</b>.',
        'Route par défaut vers la box opérateur 203.0.113.1 ; si elle coupe, la route flottante 4G prend le relais automatiquement.',
        [
          ['LAN', 70, 85],
          ['Routeur', 300, 85, 'c'],
          ['Opérateur', 530, 85, 'x'],
        ],
        [
          [0, 1, 'Passerelle'],
          [1, 2, 'BGP / défaut'],
        ],
        [
          qcm('Quelle commande crée une route par défaut vers 203.0.113.1 ?', ['ip route 0.0.0.0 0.0.0.0 203.0.113.1', 'ip nat inside', 'router ospf 1', 'show vlan'], 0, '0.0.0.0 0.0.0.0 englobe toutes les adresses IP possibles d’Internet.'),
          tf('Une route flottante n’est utilisée que si la route principale disparaît.', true, 'On lui donne une distance administrative plus élevée pour qu’elle reste en attente tant que le lien principal vit.'),
          qcm('Quel protocole échange les routes publiques avec un opérateur Internet ?', ['BGP', 'STP', 'DHCP', 'ARP'], 0, 'BGP relie votre système autonome (AS) à celui des opérateurs.'),
          dd(
            'Associe chaque notion de bordure WAN :',
            [
              ['Route par défaut (0.0.0.0/0)', 'Envoie tout trafic inconnu vers l’opérateur'],
              ['Route flottante', 'Secours avec distance administrative plus élevée'],
              ['NAT / PAT', 'Traduit plusieurs IP privées vers une IP publique'],
              ['AS (Autonomous System)', 'Numéro identifiant un réseau en BGP'],
            ],
            'La bordure contrôle les sorties Internet et la redondance WAN.'
          ),
          tf(
            'La fonction NAT/PAT masque les adresses privées internes derrière l’adresse IP publique du routeur.',
            true,
            'Elle économise les adresses IPv4 publiques grâce aux numéros de ports.'
          ),
        ]
      ),
      lesson(
        'Tester une panne WAN : ping, traceroute et bascule de secours',
        'Quand « Internet est coupé » dans une agence, deux outils simples permettent d’identifier où le chemin bloque : <b>ping</b> vérifie si un équipement répond et mesure la latence/perte de paquets ; <b>traceroute</b> (ou <i>tracert</i> sous Windows) affiche chaque routeur traversé étape par étape jusqu’à la destination. Si les paquets s’arrêtent au premier routeur interne, le problème est local ; s’ils bloquent après la sortie, la panne vient de l’opérateur WAN ou du lien distant.',
        'Un employé n’accède plus au siège : ping vers sa passerelle OK (0 ms), traceroute s’arrête à la sortie fibre → incident côté opérateur, bascule sur la 4G.',
        [
          ['Poste client', 70, 85],
          ['Routeur agence', 290, 85, 'c'],
          ['Sauts opérateur / Siège', 520, 85, 'x'],
        ],
        [
          [0, 1, 'ping passerelle'],
          [1, 2, 'traceroute'],
        ],
        [
          qcm('Quel outil affiche étape par étape tous les routeurs traversés jusqu’à une destination ?', ['traceroute (tracert)', 'ipconfig /flushdns', 'nslookup', 'dhcp'], 0, 'Traceroute révèle exactement à quel saut réseau le trafic s’interrompt ou ralentit.'),
          tf('Un ping qui échoue vers Internet alors que le ping vers la passerelle locale réussit montre que le réseau interne fonctionne jusqu’au routeur.', true, 'On isole ainsi la panne entre la sortie WAN, le DNS ou le lien opérateur.'),
          qcm('Lors d’une coupure du lien fibre principal, quel test confirme que la bascule 4G/5G fonctionne ?', ['Vérifier que la route de secours est active et que ping/navigation passent avec une IP publique mobile', 'Redémarrer toutes les imprimantes', 'Supprimer le masque /24', 'Désactiver les VLAN'], 0, 'Un test régulier de bascule (failover test) évite de découvrir le jour de la panne que la carte SIM de secours est expirée.'),
          pa('Démarche structurée devant une panne d’accès Internet d’agence :', ['Tester le ping vers la passerelle locale', 'Tester le ping vers une IP publique (ex. 1.1.1.1)', 'Tester la résolution DNS (ex. nslookup)', 'Lancer traceroute et vérifier le basculement de secours'], 'Tester une IP directe puis un nom DNS permet de ne pas confondre coupure réseau et panne DNS.'),
        ]
      ),
    ],
  },
  {
    id: 'wna',
    name: 'WAN : avancé',
    ic: '🌐',
    lv: [
      lesson(
        'SD-WAN et overlay',
        'Le <b>SD-WAN</b> sépare le plan de contrôle (orchestrateur central) du plan de données : les boîtiers choisissent dynamiquement le meilleur chemin (MPLS, fibre Internet, 5G) selon la qualité mesurée par application (latence, perte, gigue). Il construit un réseau virtuel chiffré (<b>overlay</b> IPsec) au-dessus des liens physiques (<b>underlay</b>) et autorise la sortie Internet locale directe (<b>DIA</b>).',
        'La visio Teams passe par le lien le plus stable ; la navigation SaaS sort en DIA local sans revenir encombrer le siège.',
        [
          ['Orchestrateur', 300, 35, 'c'],
          ['Agence A', 100, 125],
          ['Agence B', 500, 125],
          ['Cloud', 300, 140, 'x'],
        ],
        [
          [0, 1, 'Politiques'],
          [0, 2, 'Politiques'],
          [1, 3, 'DIA'],
        ],
        [
          qcm('Que choisit dynamiquement un SD-WAN ?', ['Le meilleur chemin réseau par application', 'Le SSID Wi-Fi', 'Le VLAN voix du switch', 'Les droits NTFS'], 0, 'L’Application-Aware Routing sélectionne le lien selon latence, perte et gigue en temps réel.'),
          tf('DIA (Direct Internet Access) permet à une agence de sortir directement vers Internet et le SaaS.', true, 'On évite de saturer les liens WAN centraux en rapatriant tout le trafic web au siège.'),
          dd(
            'Associe chaque brique SD-WAN :',
            [
              ['Orchestrateur', 'Plan de contrôle et de politiques centralisé'],
              ['Overlay', 'Réseau virtuel chiffré reliant les sites'],
              ['DIA', 'Sortie Internet directe depuis l’agence'],
              ['Underlay', 'Liens physiques opérateurs (MPLS, fibre, 5G)'],
            ],
            'Contrôle centralisé, tunnels overlay, DIA et transport physique underlay.'
          ),
          qcm(
            'Comment un routeur SD-WAN sélectionne-t-il le lien idéal pour Teams ou la voix ?',
            ['Il mesure en temps réel latence, gigue et perte de paquets sur chaque lien et bascule si le seuil est dépassé', 'Il choisit toujours la 4G au hasard', 'Il coupe les tunnels IPsec', 'Il désactive le routage'],
            0,
            'L’Application-Aware Routing garantit le respect des SLA applicatifs.'
          ),
          tf(
            'Le déploiement Zero-Touch Provisioning (ZTP) permet à une nouvelle agence d’être configurée automatiquement dès le branchement du boîtier SD-WAN.',
            true,
            'Le boîtier contacte l’orchestrateur et télécharge ses politiques sans intervention CLI sur site.'
          ),
        ]
      ),
      lesson(
        'IPsec, QoS et haute disponibilité WAN',
        '<b>IPsec</b> : <b>IKEv2</b> négocie les clés (phases 1 et 2), puis <b>ESP</b> chiffre les paquets ; modes tunnel ou transport. <b>QoS</b> : marquage DSCP, files prioritaires (LLQ) pour la voix/vidéo, et <b>shaping</b> sur le lien WAN pour ne pas dépasser le débit contractuel. Haute disponibilité : double routeur (<b>HSRP/VRRP</b>), double opérateur en BGP, et détection de coupure rapide par <b>BFD</b>.',
        'Tunnel IPsec Lyon–Paris avec priorité voix DSCP EF et détection BFD basculant en moins d’une seconde.',
        [
          ['Lyon', 70, 85, 'c'],
          ['Internet', 300, 85, 'x'],
          ['Paris', 530, 85, 'c'],
        ],
        [
          [0, 1, 'IPsec'],
          [1, 2, 'IPsec'],
        ],
        [
          qcm('Quel protocole négocie les clés d’un tunnel IPsec ?', ['IKE / IKEv2', 'ARP', 'DHCP', 'LACP'], 0, 'Internet Key Exchange authentifie les pairs et établit les clés de session ESP.'),
          tf('Le shaping lisse les pics de trafic sortant pour respecter le débit contracté auprès de l’opérateur.', true, 'Il évite les destructions brutales de paquets (policing) côté opérateur.'),
          qcm('Quel protocole assure la redondance d’une passerelle par défaut entre deux routeurs ?', ['HSRP (ou VRRP)', 'STP', 'DNS', 'NTP'], 0, 'Les deux routeurs partagent une IP virtuelle ; le secours reprend la main instantanément en cas de panne.'),
          dd(
            'Associe chaque mécanisme WAN avancé :',
            [
              ['IKEv2', 'Négocie les clés et paramètres du tunnel IPsec'],
              ['ESP', 'Chiffre et authentifie les paquets IPsec'],
              ['BFD', 'Détecte une coupure de lien en quelques millisecondes'],
              ['Traffic Shaping', 'Lisse le débit sortant pour éviter les rejets opérateur'],
            ],
            'Sécurité du tunnel, détection rapide et maîtrise de la bande passante.'
          ),
          pa(
            'Établissement d’un tunnel IPsec site-à-site :',
            ['Négociation IKE Phase 1 (authentification des pairs)', 'Négociation IKE Phase 2 (clés ESP et réseaux chiffrés)', 'Chiffrement et encapsulation des données (ESP)', 'Surveillance de vie (DPD / BFD)'],
            'Les deux phases IKE préparent le canal chiffré ESP.'
          ),
        ]
      ),
      lesson(
        'Architecture SASE, optimisation WAN et surveillance SLA',
        'Avec les utilisateurs nomades et le Cloud (SaaS), le modèle <b>SASE</b> (Secure Access Service Edge) fusionne le <b>SD-WAN</b> et la sécurité dans le Cloud (<b>SSE</b> : ZTNA, SWG proxy web, CASB, FWaaS) au plus près de l’utilisateur (PoP cloud). Pour les liens contraints ou intercontinentaux, l’<b>optimisation WAN</b> applique compression, mise en cache et correction d’erreurs (FEC). Côté exploitation, des sondes synthétiques (<b>IP SLA</b>) vérifient en continu la conformité aux engagements opérateurs.',
        'Un télétravailleur à New York passe par le PoP SASE le plus proche en ZTNA/SWG au lieu de traverser l’Atlantique jusqu’au siège.',
        [
          ['Agence / Nomade', 70, 85],
          ['SASE (SD-WAN + SSE)', 300, 85, 'c'],
          ['SaaS & Data Center', 530, 85],
        ],
        [
          [0, 1, 'ZTNA / IPsec'],
          [1, 2, 'Inspection cloud'],
        ],
        [
          qcm('Que réunit une architecture SASE moderne ?', ['Connectivité SD-WAN et fonctions de sécurité Cloud (SSE : ZTNA, SWG, CASB, FWaaS)', 'Uniquement des hubs Ethernet 10 Mb/s', 'Des modems RTC analogiques', 'Un serveur TFTP local'], 0, 'SASE rapproche réseau et sécurité au plus près des utilisateurs et applications SaaS.'),
          tf('Le ZTNA (Zero Trust Network Access) remplace avantageusement le VPN traditionnel en n’ouvrant l’accès qu’application par application après vérification.', true, 'L’utilisateur n’obtient jamais un accès large à tout le réseau interne.'),
          qcm('À quoi sert la technique FEC (Forward Error Correction) sur un lien SD-WAN dégradé ?', ['Reconstruire des paquets perdus (notamment voix/vidéo) grâce à une redondance envoyée dans le flux', 'Bloquer les ports SSH', 'Changer l’adresse MAC du routeur', 'Supprimer le chiffrement'], 0, 'Très efficace sur liens 4G/5G ou Internet sujets à de brèves pertes de paquets.'),
          dd(
            'Associe chaque brique SSE / SASE :',
            [
              ['SWG (Secure Web Gateway)', 'Filtre la navigation web et bloque les sites malveillants'],
              ['CASB', 'Contrôle l’usage et les fuites de données vers les applications SaaS'],
              ['ZTNA', 'Accès granulaire aux applications internes selon identité et conformité'],
              ['IP SLA', 'Sonde mesurant latence, gigue et perte de bout en bout'],
            ],
            'SASE adapte la sécurité WAN à un monde distribué entre agences, télétravail et Cloud.'
          ),
        ]
      ),
      lesson(
        'BGP multi-homing : AS-Path, Local Preference et MED',
        'Lorsqu’une entreprise se raccorde à deux opérateurs en <b>BGP (eBGP)</b>, elle pilote la sortie et l’entrée de son trafic via les attributs BGP : <b>Local Preference</b> (plus élevé = préféré pour sortir de notre AS), <b>AS-Path Prepend</b> (rallonger artificiellement son numéro d’AS pour rendre une route moins attractive depuis Internet) et <b>MED</b> (suggérer le point d’entrée à un même opérateur). On protège la session avec des filtres de préfixes et <b>RPKI</b> contre le détournement BGP.',
        'Trafic sortant favorisé sur Opérateur A via Local Preference 200 ; lien B rendu secondaire en entrée via AS-Path Prepend.',
        [
          ['AS Entreprise', 75, 85, 'c'],
          ['FAI Principal (LP 200)', 330, 40],
          ['FAI Secours (Prepend)', 330, 130],
          ['Internet BGP', 540, 85, 'x'],
        ],
        [
          [0, 1, 'Trafic préféré'],
          [0, 2, 'Backup asymétrique'],
          [1, 3, 'RPKI / eBGP'],
          [2, 3, 'eBGP'],
        ],
        [
          qcm('Quel attribut BGP sert couramment à choisir l’opérateur préféré pour le trafic SORTANT d’un réseau d’entreprise ?', ['Local Preference (plus la valeur est élevée, plus le chemin est préféré)', 'TTL', 'CoS 802.1p', 'MTU'], 0, 'Local Preference se propage dans tout votre AS interne (iBGP) pour privilégier une sortie.'),
          tf('La technique d’AS-Path Prepending consiste à répéter son propre numéro d’AS pour influencer le trafic ENTRANTE depuis Internet vers le lien principal.', true, 'Comme BGP préfère l’AS-Path le plus court, la liaison avec préfixe rallongé sert de secours.'),
          qcm('Contre quelle menace protège RPKI (Resource Public Key Infrastructure) en routage BGP ?', ['L’annonce frauduleuse ou accidentelle de préfixes IP n’appartenant pas à l’émetteur (BGP hijacking)', 'Les virus sur clé USB', 'Les pannes de ventilateur', 'Les erreurs de mot de passe Wi-Fi'], 0, 'Les ROA signées cryptographiquement prouvent quel AS a le droit d’annoncer quel bloc IP.'),
          dd(
            'Associe chaque mécanisme BGP multi-opérateurs :',
            [
              ['Local Preference', 'Influence le chemin de sortie au sein de votre propre AS'],
              ['AS-Path Prepend', 'Allonge le chemin annoncé pour décourager un lien entrant'],
              ['Prefix-List', 'Filtre strictement les réseaux reçus/annoncés (anti-fuite)'],
              ['RPKI ROA', 'Valide cryptographiquement l’origine légitime d’un préfixe IP'],
            ],
            'Filtrer ses annonces BGP empêche de devenir involontairement un relais pour tout Internet.'
          ),
        ]
      ),
      lesson(
        'MPLS L3VPN, VRF et segmentation WAN bout en bout',
        'Dans un réseau d’opérateur ou un grand WAN d’entreprise, <b>MPLS</b> achemine les paquets à l’aide d’étiquettes (labels) très rapides. Combiné aux <b>VRF (Virtual Routing and Forwarding)</b>, un même routeur ou lien WAN transporte plusieurs tables de routage totalement étanches (ex. VRF Production, VRF Invités, VRF OT industrielle). En <b>SD-WAN</b>, cette isolation devient la <b>segmentation par VPN/VRF de bout en bout</b>.',
        'Sur un même boîtier SD-WAN d’usine, la VRF Bureautique et la VRF Automates industriels ne se voient jamais sans pare-feu central.',
        [
          ['VRF Prod / VRF IoT', 75, 85],
          ['Routeurs PE / SD-WAN (Labels MPLS)', 310, 85, 'c'],
          ['Agences segmentées', 535, 85],
        ],
        [
          [0, 1, 'Tables isolées'],
          [1, 2, 'Tunnels étanches'],
        ],
        [
          qcm('À quoi sert une VRF (Virtual Routing and Forwarding) sur un routeur WAN ?', ['Créer plusieurs tables de routage indépendantes et isolées sur un même équipement physique', 'Doubler le débit d’un port cuivre', 'Remplacer le câble fibre optique', 'Désactiver IPv4'], 0, 'C’est l’équivalent L3 du concept de VLAN au niveau 2.'),
          tf('Dans un réseau MPLS L3VPN, les routeurs intermédiaires du cœur opérateur (routeurs P) commutent grâce à des labels sans connaître les routes privées des clients.', true, 'Seuls les routeurs de bordure PE (Provider Edge) gèrent les VRF clients.'),
          qcm('Quel avantage concret apporte la segmentation VRF de bout en bout en SD-WAN ?', ['Empêcher qu’un équipement compromis (ex. caméra ou borne invité) n’atteigne le réseau financier sur le WAN', 'Supprimer l’authentification MFA', 'Augmenter la latence de 200 ms', 'Remplacer les certificats PKI'], 0, 'Chaque segment garde son propre routage et ne traverse un pare-feu central que si autorisé.'),
          dd(
            'Associe chaque brique MPLS / Segmentation WAN :',
            [
              ['Routeur CE', 'Équipement situé chez le client, raccordé à l’opérateur'],
              ['Routeur PE', 'Routeur de bordure opérateur portant les VRF clients'],
              ['Label MPLS', 'Étiquette courte commutée rapidement dans le cœur'],
              ['VRF', 'Instance de routage virtuelle isolant un domaine métier'],
            ],
            'CE ↔ PE parlent BGP/OSPF par VRF ; le cœur MPLS transporte les labels.'
          ),
        ]
      ),
      lesson(
        'Télétravail sécurisé (VPN SSL/WireGuard, ZTNA) et tolérance aux pannes',
        'Pour relier les télétravailleurs et partenaires, deux modèles coexistent : le <b>VPN d’accès distant</b> (IPsec, TLS/SSL ou <b>WireGuard</b> moderne et très léger), souvent configuré en <b>Split Tunneling</b> (seuls les flux internes passent par le tunnel, le SaaS sort directement) ou <b>Full Tunnel</b> (tout passe par l’entreprise/SSE), et le <b>ZTNA</b> sans exposition de ports en entrée grâce aux connecteurs sortants. Des liens hétérogènes (fibre + Starlink/5G) garantissent la continuité.',
        'Remplacer un concentrateur VPN exposé sur Internet par un agent ZTNA élimine la surface d’attaque publique des boîtiers VPN.',
        [
          ['Télétravailleur', 70, 85],
          ['Connecteur ZTNA / WireGuard', 300, 85, 'c'],
          ['App Interne (port fermé dehors)', 530, 85],
        ],
        [
          [0, 1, 'MFA + Santé poste'],
          [1, 2, 'Connexion sortante'],
        ],
        [
          qcm('Quelle différence oppose le Split Tunneling au Full Tunneling sur un VPN d’accès distant ?', ['En Split Tunneling, seul le trafic vers l’entreprise emprunte le VPN ; en Full Tunnel, tout le trafic Internet passe par le siège', 'Split Tunneling coupe Internet', 'Full Tunneling désactive le chiffrement', 'Aucune différence'], 0, 'Le Split Tunneling soulage la bande passante du siège pour Teams/Zoom/SaaS, à condition qu’un filtrage SSE (SWG/EDR) protège le poste.'),
          tf('Un connecteur ZTNA initie une connexion sortante chiffrée vers le cloud SASE, ce qui évite d’ouvrir des ports entrants sur le pare-feu du datacenter.', true, 'Les serveurs internes deviennent totalement invisibles depuis les scanners Internet.'),
          qcm('Pourquoi l’algorithme/protocole VPN WireGuard gagne-t-il en popularité face aux anciens VPN IPsec/SSL monolithiques ?', ['Code très compact et auditable, cryptographie moderne rapide (ChaCha20) et reconnexion quasi instantanée en mobilité', 'Il fonctionne sans aucune clé cryptographique', 'Il autorise l’accès anonyme sans chiffrement', 'Il exige Flash Player'], 0, 'WireGuard gère très bien le passage du Wi-Fi à la 5G sur ordinateur portable.'),
          pa(
            'Démarche lors de l’ouverture d’une agence isolée sans fibre disponible dans les délais :',
            [
              'Déployer un routeur SD-WAN avec lien satellite LEO / 5G Pro en underlay provisoire',
              'Activer la priorité QoS et le FEC sur les appels voix/visio',
              'Restreindre le Split Tunneling ou DIA pour économiser la bande passante',
              'Basculer vers la fibre optique dès sa livraison sans changer les IP internes',
            ],
            'L’overlay SD-WAN reste identique : seul le support physique dessous évolue.'
          ),
        ]
      ),
    ],
  },
];
