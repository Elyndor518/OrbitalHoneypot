export interface ProtocolSectionBlock {
  heading: string;
  body: string;
  bullets?: string[];
  code?: string;
}

export interface ProtocolBookDef {
  id: string;
  title: string;
  subtitle: string;
  layerTag: string;
  ports: string[];
  coverHex: string;
  spineAccentHex: string;
  summary: string;
  overview: ProtocolSectionBlock[];
  mechanics: ProtocolSectionBlock[];
  specsAndCli: ProtocolSectionBlock[];
  securityAndDebug: ProtocolSectionBlock[];
  packetAndWireshark: ProtocolSectionBlock[];
}

export const PARIS_PROTOCOL_BOOKS: ProtocolBookDef[] = [
  {
    id: 'tcp-ip',
    title: 'TCP/IP : Les Fondations d’Internet',
    subtitle: 'Suite complète IPv4/IPv6, TCP, UDP, encapsulation et contrôle de flux',
    layerTag: 'Couches 3 & 4 (Réseau & Transport)',
    ports: ['IP Proto 6 (TCP)', 'IP Proto 17 (UDP)', 'Port 0–65535'],
    coverHex: '#7f1d1d',
    spineAccentHex: '#fbbf24',
    summary:
      'Le grimoire central des réseaux modernes : comment chaque octet est découpé, numéroté, acheminé d’un continent à l’autre puis réassemblé sans erreur.',
    overview: [
      {
        heading: 'Pourquoi TCP/IP existe-t-il ?',
        body: 'Conçu dans les années 1970 (Vint Cerf & Bob Kahn), TCP/IP permet à des réseaux hétérogènes (fibre, Wi-Fi, 5G, satellite) de s’interconnecter sans point central. Il sépare l’adressage/routage (IP, couche 3) de la fiabilité et du multiplexage applicatif (TCP/UDP, couche 4).',
        bullets: [
          'Modèle TCP/IP (4 couches) : Accès réseau → Internet (IP) → Transport (TCP/UDP) → Application (HTTP, DNS, SSH…).',
          'IP s’occupe du trajet entre machines (adresses IP source et destination) sur un mode « Best Effort » sans garantie de livraison.',
          'TCP ajoute la fiabilité (accusés de réception, ordre, retransmission), tandis qu’UDP privilégie la vitesse brute sans état.',
        ],
      },
      {
        heading: 'Encapsulation de bout en bout',
        body: 'Lorsqu’une application envoie une donnée, chaque couche ajoute son propre en-tête (encapsulation) à la descente, puis le retire à la réception (désencapsulation).',
        code: `Données Applicatives (ex: GET /index.html HTTP/1.1)
  └─ + En-tête TCP [Port Src: 52410 | Port Dst: 443 | SEQ | ACK | Flags]  -> Segment
       └─ + En-tête IP [IP Src: 192.168.1.42 | IP Dst: 93.184.216.34 | TTL] -> Paquet
            └─ + En-tête Ethernet [MAC Src | MAC Dst | FCS]                -> Trame`,
      },
    ],
    mechanics: [
      {
        heading: 'L’établissement de session TCP (Three-Way Handshake)',
        body: 'Avant d’échanger le moindre octet utile, client et serveur TCP synchronisent leurs numéros de séquence initiaux (ISN) en trois messages.',
        code: `Client                              Serveur (ex: Port 443)
  | --- [SYN]      Seq=1000 ----------> |  1. Je veux ouvrir une connexion
  | <-- [SYN, ACK] Seq=5000, Ack=1001 - |  2. D'accord, je suis prêt aussi
  | --- [ACK]      Seq=1001, Ack=5001 ->|  3. Synchronisation confirmée !
  | <====== Données chiffrées TLS =====>|`,
      },
      {
        heading: 'Contrôle de flux, fenêtre glissante et congestion',
        body: 'TCP ne se contente pas d’accuser réception : il ajuste le débit pour ne pas saturer ni le récepteur (Window Size), ni les routeurs intermédiaires (algorithmes Cubic / BBR).',
        bullets: [
          'Drapeaux essentiels : SYN (ouverture), ACK (accusé), PSH (transmettre vite à l’app), FIN (fermeture propre en 4 temps), RST (coupure brutale / port fermé).',
          'Si un segment manque, le récepteur renvoie des ACK dupliqués (Fast Retransmit) ou l’émetteur retransmet après expiration du RTO.',
          'UDP (8 octets d’en-tête seulement contre 20+ pour TCP) n’a ni handshake ni retransmission : idéal pour DNS, VoIP (RTP), Visio, NTP et QUIC.',
        ],
      },
    ],
    specsAndCli: [
      {
        heading: 'Adressage IPv4, CIDR et plages privées (RFC 1918)',
        body: 'Une adresse IPv4 comporte 32 bits (4 octets). Le masque CIDR (/24 = 255.255.255.0) sépare la partie Réseau de la partie Hôte. IPv6 étend l’adressage à 128 bits.',
        bullets: [
          'Plages privées IPv4 non routables sur Internet : 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16.',
          'Loopback : 127.0.0.1 (IPv4) / ::1 (IPv6) · APIPA (échec DHCP) : 169.254.0.0/16.',
          'Ports : 0–1023 (Bien connus), 1024–49151 (Enregistrés), 49152–65535 (Éphémères clients).',
        ],
      },
      {
        heading: 'Commandes de terrain indispensables',
        body: 'Inspecter les sockets actifs, les routes et capturer les échanges TCP en direct :',
        code: `# Linux : sockets TCP/UDP en écoute et processus liés
ss -tulpn

# Windows PowerShell : test de port TCP sans Telnet
Test-NetConnection -ComputerName 10.10.20.5 -Port 443

# Capture brute du Three-Way Handshake sur port 443
tcpdump -nn -i eth0 'tcp port 443 and (tcp[tcpflags] & tcp-syn != 0)'`,
      },
    ],
    securityAndDebug: [
      {
        heading: 'Pièges classiques et attaques sur TCP/IP',
        body: 'Une grande partie des pannes réseau et vulnérabilités historiques viennent d’une mauvaise compréhension des états TCP ou du NAT.',
        bullets: [
          'SYN Flood (DDoS) : saturer la table de connexions semi-ouvertes (SYN-RECEIVED) → atténué par les SYN Cookies.',
          'Time-Wait Exhaustion : trop de connexions courtes créent des milliers de sockets en état TIME_WAIT (2×MSL) → utiliser le keep-alive / pooling.',
          'MTU & Fragmentation : un tunnel VPN/GRE réduit la MTU utile (ex. 1400 octets) ; si ICMP « Fragmentation Needed » est bloqué (PMTU Blackhole), les pages web chargent à moitié et figent.',
        ],
      },
    ],
    packetAndWireshark: [
      {
        heading: 'Anatomie complète d’un paquet IPv4 (En-tête 20 octets, RFC 791)',
        body: 'Chaque datagramme IPv4 commence par un en-tête de 20 octets minimum (5 mots de 32 bits) qui permet aux routeurs d’acheminer le paquet jusqu’à sa destination finale sans lire les données applicatives :',
        code: ` 0                   1                   2                   3
 0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6 7 8 9 0 1
+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+
|Version|  IHL  |   DSCP    |ECN|         Total Length          |  (Octets 0–3 : 0x45 = IPv4 + 20o)
+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+
|         Identification        |Flags|     Fragment Offset     |  (DF=Don't Fragment, MF=More Frag)
+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+
|  Time to Live |    Protocol   |        Header Checksum        |  (TTL ex. 64 | Proto: 6=TCP, 17=UDP, 1=ICMP)
+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+
|                       Source IP Address                       |  (ex. 192.168.1.42 = C0 A8 01 2A)
+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+
|                    Destination IP Address                     |  (ex. 93.184.216.34 = 5D B8 D8 22)
+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+`,
        bullets: [
          'Version (4 bits) + IHL (4 bits) : 0x45 signifie IPv4 (4) avec un en-tête de 5 × 4 = 20 octets.',
          'TTL (Time To Live, 8 bits) : décrémenté de 1 par chaque routeur traversé ; à 0 le paquet est détruit (anti-boucle) et un ICMP Time Exceeded est renvoyé.',
          'Protocol (8 bits) : indique quel en-tête suit IPv4 → 1 = ICMP, 6 = TCP, 17 = UDP, 47 = GRE, 50 = ESP (IPsec), 89 = OSPF.',
          'Flags (DF / MF) & Fragment Offset : si DF=1 et que le paquet dépasse la MTU d’un lien, le routeur le rejette et envoie ICMP « Fragmentation Needed ».',
        ],
      },
      {
        heading: 'Anatomie de l’en-tête TCP (20 octets + Options)',
        body: 'Juste après les 20 octets IPv4 vient le segment TCP (Protocol = 6), qui gère ports, ordre des octets et fiabilité :',
        code: `+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+
|          Source Port          |       Destination Port        |  (ex. 52410 -> 443 HTTPS)
+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+
|                        Sequence Number                        |  (Position du 1er octet dans le flux)
+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+
|                    Acknowledgment Number                      |  (Prochain octet attendu par le pair)
+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+
|Offset |  Res  |C|E|U|A|P|R|S|F|          Window Size          |  (Flags: CWR ECE URG ACK PSH RST SYN FIN)
+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+
|           Checksum            |         Urgent Pointer        |
+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+
|     Options : MSS=1460, SACK Permitted, Window Scale, TS      |
+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+`,
      },
      {
        heading: 'Lire et disséquer un paquet TCP/IP dans Wireshark (3 volets)',
        body: 'Dans Wireshark, chaque trame capturée se lit de haut en bas : Liste des paquets (No, Time, Src, Dst, Protocol, Info), Arbre de décodage par couche (Frame → Ethernet II → IPv4 → TCP → App), puis Vidage Hexadécimal en bas :',
        code: `[Volet 1 - Packet List]
No.  Time      Source         Destination     Proto  Len  Info
14   0.000000  192.168.1.42   93.184.216.34   TCP    74   52410 → 443 [SYN] Seq=0 Win=64240 Len=0 MSS=1460
15   0.018421  93.184.216.34  192.168.1.42    TCP    74   443 → 52410 [SYN, ACK] Seq=0 Ack=1 Win=65160 MSS=1460
16   0.018495  192.168.1.42   93.184.216.34   TCP    66   52410 → 443 [ACK] Seq=1 Ack=1 Win=64240

[Volet 2 - Packet Details (Paquet #14)]
▾ Frame 14: 74 bytes on wire (592 bits)
▾ Ethernet II, Src: Dell_a1:22:33, Dst: Cisco_ff:00:01, Type: IPv4 (0x0800)
▾ Internet Protocol Version 4, Src: 192.168.1.42, Dst: 93.184.216.34
    0100 .... = Version: 4 | .... 0101 = Header Length: 20 bytes (5)
    Total Length: 60 | Flags: 0x02 (Don't Fragment) | Time to Live: 64 | Protocol: TCP (6)
▾ Transmission Control Protocol, Src Port: 52410, Dst Port: 443, Seq: 0, Len: 0
    [Stream index: 0]  Flags: 0x002 (SYN)  [SEQ/ACK analysis: iRTT = 0.0184 s]

[Volet 3 - Hexadécimal (début IP à l'octet 14 après Ethernet)]
0000  00 1c 73 ff 00 01 d4 be d9 a1 22 33 08 00 [45] 00   (08 00 = IPv4 | 45 = IPv4, 20 octets)
0010  00 3c 7a 1b 40 00 [40] [06] b2 91 c0 a8 01 2a 5d b8 (40 = TTL 64 | 06 = TCP | c0 a8 01 2a = 192.168.1.42)`,
      },
      {
        heading: 'Filtres Wireshark essentiels pour diagnostiquer TCP/IP',
        body: 'Ne confondez pas filtres de capture (BPF avant capture) et filtres d’affichage Wireshark (dans la barre en haut) :',
        bullets: [
          'ip.addr == 192.168.1.42 && tcp.port == 443 : isoler tout le trafic vers une cible sur le port 443.',
          'tcp.stream eq 0 (ou clic droit → Follow → TCP Stream) : reconstituer toute une conversation de bout en bout.',
          'tcp.flags.syn == 1 && tcp.flags.ack == 0 : repérer toutes les nouvelles tentatives de connexion.',
          'tcp.analysis.retransmission || tcp.analysis.duplicate_ack : détecter immédiatement pertes de paquets et congestion.',
          'tcp.flags.reset == 1 : repérer les ports fermés ou pare-feux qui coupent brutalement la session.',
        ],
      },
    ],
  },
  {
    id: 'dns',
    title: 'DNS : L’Annuaire Planétaire',
    subtitle: 'Résolution hiérarchique, enregistrements RR, DNSSEC et DoH/DoT',
    layerTag: 'Couche 7 (Application) · UDP/TCP 53',
    ports: ['UDP 53 (Requêtes)', 'TCP 53 (Zone / >512o)', 'TCP 853 (DoT)', 'TCP 443 (DoH)'],
    coverHex: '#1e3a8a',
    spineAccentHex: '#60a5fa',
    summary:
      'Sans DNS, il faudrait retenir 142.250.74.206 ou 2a00:1450:4007:80e::200e pour ouvrir un site, un serveur de messagerie ou un contrôleur Active Directory.',
    overview: [
      {
        heading: 'Le principe : une base distribuée en arbre inversé',
        body: 'Le Domain Name System traduit les noms lisibles (FQDN comme intranet.entreprise.fr.) en adresses IP et publie des métadonnées critiques (serveurs mail MX, services SRV, preuves SPF/DKIM). Aucune machine ne stocke tout Internet : l’autorité est déléguée niveau par niveau.',
        bullets: [
          'Racine (.) : 13 grappes mondiales (A à M) répliquées en Anycast sur des centaines de sites.',
          'TLD (Top-Level Domain) : .fr, .com, .org, .gouv.fr gérés par des registres (AFNIC, Verisign…).',
          'Domaine autoritaire : vos propres serveurs DNS (ou Registrar/Cloudflare/Route53) qui détiennent la vérité de votre zone.',
        ],
      },
      {
        heading: 'Résolveur récursif vs Serveur autoritaire',
        body: 'Votre poste ne parcourt pas Internet lui-même : il interroge un résolveur récursif (celui de l’entreprise, de la box ou 1.1.1.1 / 9.9.9.9) qui fait tout le travail de recherche puis garde le résultat en cache pendant la durée du TTL.',
      },
    ],
    mechanics: [
      {
        heading: 'Chaîne complète d’une résolution à froid (cache vide)',
        body: 'Exemple de résolution pour « wiki.entreprise.fr » :',
        code: `1. Poste client  --[Récursif]--> Résolveur DNS local : "IP de wiki.entreprise.fr ?"
2. Résolveur     --[Itératif]--> Serveur Racine (.)  : "Demande aux serveurs .fr"
3. Résolveur     --[Itératif]--> Serveur TLD (.fr)   : "Demande à ns1.entreprise.fr"
4. Résolveur     --[Itératif]--> ns1.entreprise.fr   : "Voici : A = 198.51.100.24 (TTL 300s)"
5. Résolveur     --[Réponse]---> Poste client        : "198.51.100.24" (mis en cache 300s)`,
      },
      {
        heading: 'Pourquoi TCP 53 est-il parfois indispensable ?',
        body: 'UDP 53 est ultra-rapide pour les réponses courtes. Dès qu’une réponse dépasse 512 octets (ou le buffer EDNS0, souvent 1232 octets avec DNSSEC) le bit TC (Truncated) demande au client de basculer immédiatement sur TCP 53. Les transferts de zone (AXFR/IXFR) utilisent aussi TCP 53.',
      },
    ],
    specsAndCli: [
      {
        heading: 'Les enregistrements DNS essentiels à maîtriser',
        body: 'Chaque ligne de zone DNS possède un type précis :',
        bullets: [
          'A / AAAA : associe un nom à une adresse IPv4 (A) ou IPv6 (AAAA).',
          'CNAME : alias d’un nom vers un autre nom (interdit à la racine d’une zone).',
          'MX : désigne les serveurs de messagerie entrants avec une priorité numérique.',
          'TXT : texte libre utilisé pour SPF, DKIM, DMARC et validation de propriété Cloud.',
          'SRV : localise un service précis avec port et poids (_ldap._tcp, _sip._tls…).',
          'PTR : résolution inverse (IP → nom), cruciale pour la réputation SMTP.',
          'CAA : restreint quelles autorités de certification publiques ont le droit d’émettre vos certificats TLS.',
        ],
      },
      {
        heading: 'Outils de diagnostic DNS',
        body: 'Toujours vérifier la résolution directe, le serveur interrogé et la trace complète :',
        code: `# Suivre toute la délégation depuis les serveurs racines
dig +trace wiki.entreprise.fr

# Interroger un enregistrement TXT ou MX précis sur Cloudflare
dig @1.1.1.1 entreprise.fr MX +short

# Windows PowerShell : résoudre via un serveur interne précis
Resolve-DnsName -Name dc01.corp.local -Type SRV -Server 10.0.1.10`,
      },
    ],
    securityAndDebug: [
      {
        heading: 'Sécurité DNS, DNSSEC et piégeage',
        body: 'Le DNS historique circule en clair et sans signature cryptographique, d’où trois protections clés :',
        bullets: [
          'DNSSEC : signe les enregistrements (RRSIG, DNSKEY, DS) pour prouver l’authenticité de la réponse et bloquer le Cache Poisoning.',
          'DoT (DNS over TLS, 853) et DoH (DNS over HTTPS, 443) : chiffrent les requêtes entre le client et le résolveur contre l’écoute locale.',
          'Split-Brain DNS & TTL : baisser le TTL à 60 s 24h avant une migration web évite de laisser les clients bloqués sur l’ancienne IP.',
        ],
      },
    ],
    packetAndWireshark: [
      {
        heading: 'Structure d’un message DNS (En-tête 12 octets + Questions + Réponses)',
        body: 'Requêtes et réponses DNS partagent le même format binaire compact transporté dans UDP 53 (ou TCP 53) :',
        code: `+---------------------------------------------------------------+
|  Transaction ID (16 bits)    |  Flags: QR|Opcode|AA|TC|RD|RA|RCODE |
+---------------------------------------------------------------+
|  Questions (QDCOUNT)         |  Answer RRs (ANCOUNT)          |
|  Authority RRs (NSCOUNT)     |  Additional RRs (ARCOUNT)      |
+---------------------------------------------------------------+
|  Question  : QNAME ("wiki.entreprise.fr") | QTYPE=A | QCLASS=IN |
|  Answer    : NAME (pointeur 0xc00c) | TTL=300s | RDATA=198.51.100.24 |`,
      },
      {
        heading: 'Analyser une panne DNS dans Wireshark',
        body: 'Vérifiez le couple Requête / Réponse grâce au champ Transaction ID et au RCODE :',
        code: `# Filtres Wireshark indispensables
dns                                 # Tout le trafic DNS (UDP/TCP 53)
dns.qry.name contains "entreprise"  # Chercher un domaine précis
dns.flags.rcode != 0                # Repérer NXDOMAIN (3 = inexistant) ou SERVFAIL (2)
dns.time > 0.25                     # Isoler les résolutions lentes (> 250 ms)

# Lecture rapide dans Packet Details (Wireshark) :
# - Flags 0x8180 -> Response, Recursion Desired, Recursion Available, No Error (0)
# - Flags 0x8183 -> RCODE 3 (NXDOMAIN : le nom n'existe pas dans la zone)
# - Flag TC = 1  -> Réponse tronquée en UDP : surveillez le basculement TCP 53 juste après !`,
      },
    ],
  },
  {
    id: 'http-tls',
    title: 'HTTP, HTTPS & TLS 1.3',
    subtitle: 'Du texte Web clair à TLS 1.3, HTTP/2, HTTP/3 (QUIC) et certificats',
    layerTag: 'Couches 6 & 7 · TCP 80/443 & UDP 443',
    ports: ['TCP 80 (HTTP)', 'TCP 443 (HTTPS)', 'UDP 443 (HTTP/3 QUIC)'],
    coverHex: '#065f46',
    spineAccentHex: '#34d399',
    summary:
      'Le protocole universel du Web, des API REST et de la quasi-totalité des services Cloud modernes, blindé par TLS 1.3.',
    overview: [
      {
        heading: 'Architecture Requête / Réponse sans état (Stateless)',
        body: 'HTTP repose sur un modèle client-serveur où chaque requête contient tout le contexte nécessaire (Méthode, URL, En-têtes, Corps optionnel). Les cookies ou jetons Bearer JWT maintiennent la session applicative.',
        bullets: [
          'Méthodes clés : GET (lecture idempotente), POST (création/action), PUT (remplacement complet), PATCH (modif partielle), DELETE (suppression), OPTIONS (pré-vol CORS).',
          'Familles de statuts : 2xx Succès (200 OK, 201 Created, 204 No Content), 3xx Redirection (301/302/308), 4xx Erreur Client (400, 401 Non Auth, 403 Interdit, 404 Absent, 429 Trop de requêtes), 5xx Erreur Serveur (500, 502 Bad Gateway, 503 Surchargé, 504 Timeout).',
        ],
      },
      {
        heading: 'Évolution HTTP/1.1 → HTTP/2 → HTTP/3',
        body: 'HTTP/1.1 ouvre plusieurs connexions TCP parallèles (tête de file bloquante). HTTP/2 multiplexe des dizaines de requêtes binaires dans une seule connexion TCP. HTTP/3 remplace TCP par QUIC sur UDP 443 pour supprimer le blocage TCP en cas de perte de paquet mobile et fusionner le handshake transport + TLS en 1 aller-retour.',
      },
    ],
    mechanics: [
      {
        heading: 'Le Handshake TLS 1.3 (1-RTT) en détail',
        body: 'HTTPS encapsule HTTP dans TLS. TLS 1.3 a supprimé les algorithmes faibles (RC4, 3DES, RSA statique sans PFS) et impose le Perfect Forward Secrecy (ECDHE).',
        code: `Client                                        Serveur (HTTPS 443)
  | --- ClientHello (SNI, Suites TLS 1.3, clé éphémère ECDHE) ---> |
  | <-- ServerHello + Clé ECDHE + Certificat X.509 + Finished ---  |  (1 RTT !)
  | --- Finished + Requête HTTP chiffrée ----------------------->  |
  | <== Réponse HTTP 200 OK chiffrée ===========================>  |`,
      },
      {
        heading: 'SNI, ALPN et Chaîne X.509',
        body: 'Grâce au SNI (Server Name Indication) envoyé en clair au début du ClientHello, un même serveur Nginx ou Reverse Proxy sur une IP unique sait quel certificat TLS présenter pour chaque nom de domaine hébergé.',
      },
    ],
    specsAndCli: [
      {
        heading: 'En-têtes de sécurité web incontournables',
        body: 'Les en-têtes HTTP renvoyés par le serveur protègent le navigateur contre l’interception et les injections :',
        bullets: [
          'Strict-Transport-Security (HSTS) : interdit au navigateur tout repli vers HTTP en clair.',
          'Content-Security-Policy (CSP) : restreint d’où peuvent venir scripts et frames (anti-XSS).',
          'Set-Cookie: HttpOnly; Secure; SameSite=Lax : protège les jetons de session contre JavaScript et CSRF.',
        ],
      },
      {
        heading: 'Inspecter HTTPS et TLS en ligne de commande',
        body: 'Diagnostiquer certificats, chaîne intermédiaire et réponses HTTP :',
        code: `# Voir les en-têtes HTTP complets et codes de redirection
curl -ILv https://exemple.fr

# Tester le handshake TLS 1.3 et inspecter toute la chaîne de certificats
openssl s_client -connect exemple.fr:443 -servername exemple.fr -showcerts`,
      },
    ],
    securityAndDebug: [
      {
        heading: 'Erreurs fréquentes en production HTTPS',
        body: 'Trois causes expliquent 90 % des pannes TLS/HTTP :',
        bullets: [
          'Chaîne incomplète : le serveur n’envoie pas le certificat intermédiaire → curl échoue même si un navigateur avec cache y arrive parfois.',
          'SAN manquant ou horloge système fausse : le nom de domaine doit figurer dans Subject Alternative Name (CN seul obsolète).',
          '502 / 504 derrière un Reverse Proxy : le proxy (Nginx/Traefik/ALB) est sain, mais le service applicatif amont ne répond plus ou dépasse le timeout.',
        ],
      },
    ],
    packetAndWireshark: [
      {
        heading: 'Ce qu’on voit vraiment dans Wireshark pour HTTPS (TLS 1.3)',
        body: 'Contrairement à HTTP en clair (port 80) où chaque URL et mot de passe est lisible, HTTPS chiffre la charge utile dès la fin du handshake TLS. Toutefois, les métadonnées initiales restent visibles en clair :',
        code: `No.  Protocol  Info
41   TLSv1.3   Client Hello (SNI=api.entreprise.fr, ALPN=h2, Cipher Suites...)
42   TLSv1.3   Server Hello, Change Cipher Spec, Application Data (Certificat + Finished)
43   TLSv1.3   Application Data  (requête et réponse HTTP chiffrées !)`,
        bullets: [
          'tls.handshake.type == 1 : afficher uniquement les ClientHello pour lire le nom de domaine visé (SNI) et les versions TLS proposées.',
          'tls.alert_message : isoler les rejets immédiats (certificat expiré, CA inconnue, version refusée).',
          'Astuce pro : en définissant la variable SSLKEYLOGFILE sur votre poste de test et dans Wireshark (Edit → Preferences → Protocols → TLS), vous déchiffrez vos propres sessions HTTP/2 et HTTP/3 !',
        ],
      },
    ],
  },
  {
    id: 'dhcp-arp',
    title: 'DHCP & ARP : Naissance sur le LAN',
    subtitle: 'Processus DORA, options, relais DHCP, résolution MAC et défenses L2',
    layerTag: 'Couches 2 & 3 (LAN Ethernet / Wi-Fi)',
    ports: ['UDP 67 (Serveur DHCP)', 'UDP 68 (Client DHCP)', 'EtherType 0x0806 (ARP)'],
    coverHex: '#0f766e',
    spineAccentHex: '#2dd4bf',
    summary:
      'Les deux protocoles silencieux qui s’exécutent dès qu’un câble RJ45 se branche ou qu’un smartphone rejoint le Wi-Fi.',
    overview: [
      {
        heading: 'DHCP : configurer un poste sans intervention manuelle',
        body: 'Dynamic Host Configuration Protocol attribue dynamiquement pour une durée limitée (le bail / Lease) l’adresse IP, le masque, la passerelle par défaut (Option 3), les serveurs DNS (Option 6) et des options spécialisées comme l’Option 150 (TFTP pour téléphones IP).',
      },
      {
        heading: 'ARP : traduire l’IP connue en adresse MAC physique',
        body: 'Sur un même segment Ethernet/VLAN, les switchs livrent les trames grâce aux adresses MAC de 48 bits, pas aux adresses IP. ARP (Address Resolution Protocol) demande à tout le VLAN en Broadcast (FF:FF:FF:FF:FF:FF) : « Qui possède 192.168.10.1 ? Réponds avec ta MAC ! ». En IPv6, NDP (ICMPv6) remplace ARP.',
      },
    ],
    mechanics: [
      {
        heading: 'Les 4 temps du DHCP : DORA',
        body: 'Comme le client n’a pas encore d’IP au départ, les échanges initiaux passent par diffusion (Broadcast) sur le VLAN :',
        code: `Client (0.0.0.0)                         Serveur DHCP (UDP 67)
  | --- [D] DHCPDISCOVER (Broadcast) ---------> |  "Y a-t-il un serveur DHCP ?"
  | <-- [O] DHCPOFFER (IP proposée + bail) ---- |  "Je te propose 10.20.1.54"
  | --- [R] DHCPREQUEST (Broadcast) ----------> |  "J'accepte 10.20.1.54 !"
  | <-- [A] DHCPACK (Confirmation + options) -- |  "Confirmé pour 8 jours"`,
      },
      {
        heading: 'Relais DHCP (ip helper-address) entre VLANs',
        body: 'Les Broadcasts DHCP ne traversent pas les routeurs ! Si le serveur DHCP central est dans un VLAN Serveurs, on configure un relais DHCP sur la passerelle de chaque VLAN client pour transformer le Broadcast UDP 67 en Unicast dirigé vers le serveur DHCP.',
      },
    ],
    specsAndCli: [
      {
        heading: 'Renouvellement de bail et Gratuitous ARP',
        body: 'Le client DHCP n’attend pas l’expiration finale de son bail :',
        bullets: [
          'À 50 % du bail (T1) : le client demande le renouvellement en Unicast directement au serveur DHCP d’origine.',
          'À 87,5 % du bail (T2) : s’il n’a pas répondu, le client rediffuse un DHCPREQUEST en Broadcast à tout serveur disponible.',
          'Gratuitous ARP : avant d’utiliser son IP, le poste sonde le réseau (« Qui a mon IP ? ») pour détecter tout conflit d’adresse IP.',
        ],
      },
      {
        heading: 'Commandes d’inspection DHCP & ARP',
        body: 'Vérifier les baux et la table ARP sur poste et routeur :',
        code: `# Windows : renouveler un bail DHCP et inspecter toutes les options
ipconfig /release && ipconfig /renew
ipconfig /all

# Linux / Windows : consulter le cache ARP local (IP <-> MAC)
ip neigh show   # Linux
arp -a          # Windows`,
      },
    ],
    securityAndDebug: [
      {
        heading: 'Attaques Rogue DHCP / ARP Spoofing et parades Switch',
        body: 'Sans protection sur les switchs d’accès, n’importe quel poste peut se faire passer pour le serveur DHCP ou la passerelle :',
        bullets: [
          'DHCP Snooping : marque seuls les ports reliés au vrai serveur DHCP comme « Trusted » et bloque toute réponse DHCPOFFER provenant d’un port utilisateur.',
          'DAI (Dynamic ARP Inspection) : s’appuie sur la table construite par DHCP Snooping pour rejeter les fausses réponses ARP (Man-in-the-Middle).',
          'Si un PC prend une IP en 169.254.x.x (APIPA), vérifiez VLAN du port switch, ip helper-address et épuisement de l’étendue DHCP.',
        ],
      },
    ],
    packetAndWireshark: [
      {
        heading: 'Disséquer DORA et ARP dans Wireshark',
        body: 'Attention au piège classique dans Wireshark : pour filtrer DHCPv4, le filtre historique est « bootp » ou « dhcp » :',
        code: `# Filtres Wireshark LAN (Couche 2 / 3)
dhcp || bootp                  # Voir tout le cycle Discover -> Offer -> Request -> Ack
arp                            # Isoler requêtes Broadcast & réponses Unicast
arp.duplicate-address-detected # Alerte immédiate sur conflit d'IP sur le LAN !

# Lecture dans Packet Details d'un DHCPOFFER :
# ▸ Dynamic Host Configuration Protocol (Offer)
#     Your (client) IP address: 10.20.1.54
#     Option: (53) DHCP Message Type (Offer)
#     Option: (1) Subnet Mask: 255.255.255.0
#     Option: (3) Router: 10.20.1.254        <- Passerelle par défaut
#     Option: (6) Domain Name Server: 10.0.1.10
#     Option: (51) IP Address Lease Time: 691200s (8 days)`,
      },
    ],
  },
  {
    id: 'ssh-sftp',
    title: 'SSH, SCP & SFTP : L’Accès Chiffré',
    subtitle: 'Port 22, cryptographie Ed25519, tunnels, Jump Host et durcissement',
    layerTag: 'Couche 7 (Administration & Transfert) · TCP 22',
    ports: ['TCP 22 (SSH / SFTP / SCP)'],
    coverHex: '#312e81',
    spineAccentHex: '#a5b4fc',
    summary:
      'Le remplaçant universel de Telnet et FTP pour piloter serveurs Linux, équipements réseau et orchestrer des tunnels sécurisés.',
    overview: [
      {
        heading: 'Trois services dans un seul canal chiffré',
        body: 'Secure Shell (SSHv2) chiffre intégralement les frappes clavier, mots de passe, sorties terminal et transferts de fichiers contre l’écoute et l’altération sur le réseau.',
        bullets: [
          'Shell distant interactif et exécution de commandes automatisées (Ansible, scripts CI/CD).',
          'SFTP (SSH File Transfer Protocol) : transfert interactif fiable et reprise sur erreur via le même port TCP 22.',
          'Port Forwarding (Tunnels) : encapsuler en toute sécurité une console web ou base de données interne à travers un rebond SSH.',
        ],
      },
    ],
    mechanics: [
      {
        heading: 'Établissement d’une session SSHv2 par clé publique',
        body: 'Lors de la connexion, le serveur prouve d’abord son identité (empreinte enregistrée dans ~/.ssh/known_hosts), puis le client prouve qu’il détient la clé privée correspondant à ~/.ssh/authorized_keys sur le serveur.',
        code: `Client (~/.ssh/id_ed25519)             Serveur (~/.ssh/authorized_keys)
  | --- Échange version + KEX (Curve25519) ------------------------> |
  | <-- Clé hôte du serveur (vérifiée via known_hosts) ------------- |
  | <========= Canal symétrique chiffré établi (ChaCha20/AES) =====> |
  | --- Preuve signée avec clé privée du client -------------------> |
  | <-- Accès Shell ou SFTP accordé sans mot de passe ! ------------ |`,
      },
      {
        heading: 'Les 3 types de tunnels SSH',
        body: 'Un administrateur averti sait utiliser SSH comme pont réseau temporaire chiffré :',
        bullets: [
          'Tunnel Local (-L 8080:10.0.0.5:80) : écoute sur votre PC port 8080 et redirige vers un serveur interne via le bastion.',
          'Tunnel Distant (-R 9000:localhost:3000) : expose un service local sur un port du serveur distant.',
          'Proxy SOCKS dynamique (-D 1080) : route tout le trafic d’un navigateur à travers le serveur SSH.',
        ],
      },
    ],
    specsAndCli: [
      {
        heading: 'Génération de clé moderne et rebond Bastion (-J)',
        body: 'Privilégiez toujours Ed25519 (rapide, sûr, court) plutôt que les anciennes clés RSA 1024/2048 :',
        code: `# Générer une paire de clés Ed25519 protégée par passphrase
ssh-keygen -t ed25519 -C "admin@entreprise.fr"

# Se connecter à un serveur privé en rebondissant sur un bastion
ssh -J bastion@pub.entreprise.fr admin@10.20.0.15

# Copier un dossier de logs via SFTP / SCP
scp -r admin@10.20.0.15:/var/log/nginx ./logs_backup/`,
      },
    ],
    securityAndDebug: [
      {
        heading: 'Durcissement /etc/ssh/sshd_config en production',
        body: 'Tout serveur SSH exposé subit des milliers de tentatives automatisées par jour :',
        bullets: [
          'PasswordAuthentication no + PubkeyAuthentication yes : neutralise la quasi-totalité des attaques par dictionnaire.',
          'PermitRootLogin no : oblige à passer par un utilisateur nommé puis sudo pour la traçabilité.',
          'Permissions strictes : ~/.ssh en 700 et clé privée en 600 (chmod 600 ~/.ssh/id_ed25519), sinon SSH refuse la clé.',
          'Fail2ban / CrowdSec ou accès restreint derrière VPN/Bastion MFA pour fermer la surface d’attaque.',
        ],
      },
    ],
    packetAndWireshark: [
      {
        heading: 'Observer l’échange de clés SSHv2 dans Wireshark',
        body: 'Le début d’une connexion SSH sur TCP 22 reste lisible en clair pour négocier version, algorithmes et échange de clés Diffie-Hellman (KEXINIT), avant de basculer totalement en paquets chiffrés :',
        code: `# Filtre Wireshark
tcp.port == 22 || ssh

# Séquence observable dans Packet List :
1. TCP SYN / SYN-ACK / ACK (Port 22)
2. SSHv2  Server: Protocol (SSH-2.0-OpenSSH_9.6)
3. SSHv2  Client: Key Exchange Init (algos: curve25519-sha256, ssh-ed25519, chacha20-poly1305)
4. SSHv2  Diffie-Hellman Key Exchange Init / Reply
5. SSHv2  New Keys -> À partir d'ici, toutes les commandes et données SFTP sont opaques !`,
      },
    ],
  },
  {
    id: 'sip-rtp',
    title: 'SIP, SDP & RTP : Voix et Visio Temps Réel',
    subtitle: 'Signalisation SIP, négociation SDP, média SRTP, RTCP et traversée NAT',
    layerTag: 'Couche 7 (Signalisation) + Média UDP temps réel',
    ports: ['TCP/UDP 5060 (SIP)', 'TCP 5061 (SIP TLS)', 'UDP 16384–32767 (RTP/SRTP)'],
    coverHex: '#9a3412',
    spineAccentHex: '#fb923c',
    summary:
      'Le duo fondamental de la téléphonie IP (CUCM, Asterisk, SBC) et de la visioconférence d’entreprise : séparer le contrôle d’appel du flux audio/vidéo.',
    overview: [
      {
        heading: 'Séparation stricte : Plan de contrôle vs Plan média',
        body: 'SIP (Session Initiation Protocol) négocie, établit, met en attente ou termine un appel — un peu comme le chef d’orchestre. Une fois l’appel accepté, la voix et la vidéo ne passent plus par le serveur IPBX/CUCM (sauf transcodage/SBC), mais directement en RTP/SRTP entre terminaux ou pont média !',
        bullets: [
          'SIP (TCP 5061 chiffré TLS recommandé) : méthodes REGISTER, INVITE, ACK, BYE, CANCEL, OPTIONS.',
          'SDP (Session Description Protocol) : bloc texte transporté DANS les messages SIP pour annoncer IP, ports UDP d’écoute et codecs (G.711, G.722, Opus, H.264).',
          'RTP / SRTP : paquets UDP horodatés transportant les échantillons audio toutes les 20 ms.',
        ],
      },
    ],
    mechanics: [
      {
        heading: 'Déroulé complet d’un appel SIP réussi',
        body: 'Observez comment Alice appelle Bob via un IPBX / CUCM et où démarre réellement l’audio :',
        code: `Téléphone Alice          IPBX / CUCM           Téléphone Bob
  | --- INVITE (SDP Alice) ---> | --- INVITE (SDP Alice) ---> |
  | <-- 100 Trying ------------ | <-- 180 Ringing ----------- | (Ça sonne)
  | <-- 180 Ringing ----------- | <-- 200 OK (SDP Bob) ------ | (Bob décroche)
  | <-- 200 OK (SDP Bob) ------ |                             |
  | --- ACK ------------------> | --- ACK ------------------> |
  | <=============== Flux Audio/Vidéo SRTP direct ===========>| (UDP direct !)
  | --- BYE ------------------> | --- BYE ------------------> | (Raccrochage)`,
      },
      {
        heading: 'RTCP, gigue (jitter) et traversée NAT (ICE/STUN/TURN)',
        body: 'RTCP accompagne RTP sur le port impair suivant (ex. RTP 16384, RTCP 16385) pour remonter gigue, latence et perte de paquets. Côté pare-feu/NAT, les en-têtes SIP/SDP contiennent des adresses IP internes : le SBC (CUBE/Expressway) ou ICE/STUN/TURN réécrivent et relaient proprement ces flux.',
      },
    ],
    specsAndCli: [
      {
        heading: 'Codes de réponse SIP inspirés de HTTP',
        body: 'Faciles à lire dans une trace Wireshark ou un debug SBC :',
        bullets: [
          '1xx Provisoires : 100 Trying, 180 Ringing, 183 Session Progress (tonalité opérateur).',
          '2xx Succès : 200 OK · 3xx Redirection : 302 Moved Temporarily (renvoi d’appel).',
          '4xx Erreurs client : 401/407 Auth requise, 403 Forbidden, 404 Numéro inconnu, 486 Occupé, 488 Codec incompatible.',
          '5xx / 6xx : 503 Service Unavailable (trunk saturé), 603 Decline.',
        ],
      },
      {
        heading: 'Marquage QoS recommandé sur le réseau',
        body: 'Sans QoS, un gros téléchargement suffit à hacher les voix :',
        code: `Voix RTP        -> DSCP EF (46)  -> File prioritaire stricte (LLQ)
Vidéo Visio     -> DSCP AF41 (34)-> Bande passante garantie
Signalisation   -> DSCP CS3 (24) -> Priorité dédiée au contrôle SIP`,
      },
    ],
    securityAndDebug: [
      {
        heading: 'Pannes célèbres en ToIP / Visio et comment les isoler',
        body: 'La majorité des incidents SIP se diagnostiquent en lisant le couple INVITE / 200 OK :',
        bullets: [
          'Audio unidirectionnel (One-Way Audio) : la signalisation TCP 5060/5061 passe, mais un pare-feu bloque la plage UDP RTP dans un sens ou un routeur applique du SIP ALG bogué (à désactiver !).',
          'Appel qui coupe exactement après 30–32 secondes : le message ACK final n’a jamais atteint l’appelé (souvent mauvais en-tête Contact/Route derrière un NAT).',
          'Échec d’appel 488 Not Acceptable Here : aucun codec commun entre appelant et appelé (ex. G.729 vs G.711 seul).',
        ],
      },
    ],
    packetAndWireshark: [
      {
        heading: 'Anatomie RTP & Analyse d’appels VoIP dans Wireshark',
        body: 'Wireshark possède un module graphique complet dédié à la téléphonie (menu Telephony → VoIP Calls → Flow Sequence) capable de tracer automatiquement le graphe SIP et même de réécouter un flux audio G.711 non chiffré :',
        code: `# Filtres Wireshark VoIP
sip || rtp || rtcp                     # Signalisation + flux média
sip.Status-Code >= 400                 # Isoler uniquement les échecs d'appel (403, 404, 486, 488...)
rtcp.ssrc.fraction > 5                 # Repérer les pertes de paquets remontées par RTCP

# En-tête RTP (12 octets devant chaque tranche de 20 ms d'audio) :
# - Payload Type (PT) : 0 = PCMU (G.711u), 8 = PCMA (G.711a), 9 = G.722, 111 = Opus
# - Sequence Number   : permet de détecter instantanément les paquets perdus ou désordonnés
# - Timestamp + SSRC  : identifie la source audio et calcule la gigue (Jitter ms) !`,
      },
    ],
  },
  {
    id: 'routing-bgp-ospf',
    title: 'OSPF & BGP : Les Autoroutes du Routage',
    subtitle: 'Routage dynamique IGP/EGP, aires OSPF, systèmes autonomes BGP et métriques',
    layerTag: 'Couche 3 (Routage Inter-réseaux)',
    ports: ['IP Proto 89 (OSPF)', 'TCP 179 (BGP)'],
    coverHex: '#3f6212',
    spineAccentHex: '#a3e635',
    summary:
      'Comment les routeurs apprennent dynamiquement le meilleur chemin au sein d’une entreprise (OSPF) et entre opérateurs sur Internet (BGP).',
    overview: [
      {
        heading: 'IGP interne vs EGP externe',
        body: 'On distingue deux mondes complémentaires : un IGP (Interior Gateway Protocol) comme OSPF distribue les routes rapides à l’intérieur d’une même organisation, tandis que BGP (Border Gateway Protocol) relie des organisations indépendantes (Systèmes Autonomes / AS) sur Internet ou un cœur MPLS.',
        bullets: [
          'Routage statique : simple pour 1–2 sorties (« ip route 0.0.0.0/0 10.0.0.1 »), mais ne contourne pas automatiquement une panne complexe.',
          'OSPF : protocole à état de liens qui connaît la carte complète et calcule le chemin le plus court (algorithme de Dijkstra / SPF).',
          'BGP : protocole à vecteur de chemins qui privilégie les politiques d’affaires (AS-PATH, accords de peering/transit).',
        ],
      },
    ],
    mechanics: [
      {
        heading: 'Fonctionnement d’OSPF par Aires et Hello',
        body: 'Les routeurs OSPF s’annoncent via Hello (multicast 224.0.0.5) pour former des adjacences (état FULL), échangent des LSA et bâtissent la même base topologique (LSDB) dans chaque aire.',
        code: `          [ Routeur Bord ABR ] ---- Area 0 (Backbone obligatoire) ---- [ ABR 2 ]
                 |                                                      |
            Area 10 (Siège)                                        Area 20 (Usine)
      Coût lien = BandePassanteRef / Débit (Fibre 10G plus prioritaire que 1G)`,
      },
      {
        heading: 'Logique de sélection BGP (Port TCP 179)',
        body: 'Contrairement à OSPF qui choisit uniquement la bande passante, BGP choisit la meilleure route selon une hiérarchie stricte d’attributs : Weight (Cisco) → LOCAL_PREF le plus haut (sortie préférée) → AS_PATH le plus court (moins d’opérateurs traversés) → MED le plus bas.',
      },
    ],
    specsAndCli: [
      {
        heading: 'Distance Administrative (AD) : qui gagne en cas de conflit ?',
        body: 'Si un routeur apprend le même préfixe par plusieurs sources, il retient d’abord la plus fiable (AD la plus petite), puis affine par le masque le plus long (Longest Prefix Match) :',
        bullets: [
          'Connecté directement : AD 0 · Route statique : AD 1',
          'eBGP (externe) : AD 20 · OSPF : AD 110 · RIP : AD 120 · iBGP (interne) : AD 200.',
        ],
      },
      {
        heading: 'Commandes d’inspection routeur',
        body: 'Vérifier les voisins et les routes élues :',
        code: `# Cisco IOS / FRR Linux
show ip route
show ip ospf neighbor
show ip bgp summary`,
      },
    ],
    securityAndDebug: [
      {
        heading: 'Sécurité des routes : RPKI et authentification',
        body: 'Le routage conditionne la disponibilité et l’intégrité d’Internet :',
        bullets: [
          'BGP Hijacking : sans filtrage de préfixes ni RPKI (ROA), un opérateur mal configuré peut annoncer les IP d’un tiers et détourner son trafic mondial.',
          'BGP Graceful Restart & BFD (Bidirectional Forwarding Detection) : détectent une coupure fibre en quelques millisecondes plutôt qu’après 90–180 s de hold timer BGP.',
          'En OSPF, authentifier les échanges Hello/LSA évite qu’un équipement non autorisé n’injecte de fausses routes dans le LAN.',
        ],
      },
    ],
    packetAndWireshark: [
      {
        heading: 'Inspecter les battements OSPF et mises à jour BGP dans Wireshark',
        body: 'OSPF circule directement sur IP (Protocol 89) souvent vers les adresses multicast 224.0.0.5 / 224.0.0.6, tandis que BGP utilise des sessions TCP fiables sur le port 179 :',
        code: `# Filtres Wireshark Routage
ospf                                   # Hello, DBD, LSR, LSU (LSA), LSAck
bgp                                    # OPEN, UPDATE (annonces/retraits NLRI), KEEPALIVE, NOTIFICATION
bgp.type == 2                          # Uniquement les BGP UPDATE (changements de routes !)

# À vérifier en cas de blocage d'adjacence OSPF dans Wireshark (OSPF Hello) :
# - Network Mask, Hello Interval (10s), Dead Interval (40s) et Area ID doivent être IDENTIQUES !
# - Dans BGP OPEN : vérifiez AS Number, Hold Time et BGP Identifier (Router-ID).`,
      },
    ],
  },
  {
    id: 'mail-smtp-dmarc',
    title: 'SMTP, IMAP & Anti-Usurpation Mail',
    subtitle: 'Acheminement SMTP, soumission 587, IMAP 993, SPF, DKIM, DMARC & MTA-STS',
    layerTag: 'Couche 7 (Messagerie) · TCP 25/465/587/993',
    ports: ['TCP 25 (Relais MTA)', 'TCP 587 (STARTTLS)', 'TCP 465 (SMTPS)', 'TCP 993 (IMAPS)'],
    coverHex: '#831843',
    spineAccentHex: '#f472b6',
    summary:
      'Tout comprendre sur la circulation des e-mails d’un client Outlook/Gmail jusqu’à la boîte destinataire et comment prouver qu’un message n’est pas un phishing.',
    overview: [
      {
        heading: 'Envoyer (SMTP) vs Consulter (IMAP / MAPI)',
        body: 'SMTP ne sert qu’à pousser un message vers un serveur. Pour lire, trier et synchroniser les dossiers sur PC et mobile, on utilise MAPI/HTTP (Outlook/Exchange), les API HTTPS Webmail ou IMAPS (port 993). POP3 (port 110/995) est obsolète.',
        bullets: [
          'Port 25 : relais serveur-à-serveur (MX vers MX), souvent avec chiffrement opportuniste STARTTLS.',
          'Port 587 (Submission) ou 465 : soumission authentifiée des clients ou applications avec TLS obligatoire.',
        ],
      },
    ],
    mechanics: [
      {
        heading: 'Trajet complet et triple bouclier SPF / DKIM / DMARC',
        body: 'Lorsqu’entrepriseA.fr écrit à clientB.com, le serveur destinataire vérifie l’enregistrement MX puis contrôle l’authenticité de l’émetteur :',
        code: `1. Serveur A cherche MX de clientB.com -> connexion TCP 25 + STARTTLS
2. Serveur B vérifie :
   - SPF   : l'IP émettrice figure-t-elle dans le TXT SPF d'entrepriseA.fr ?
   - DKIM  : la signature cryptographique de l'en-tête/corps est-elle valide ?
   - DMARC : le domaine du From visible est-il aligné avec SPF ou DKIM ?
3. Si p=reject et échec total -> rejet immédiat SMTP 550 !`,
      },
    ],
    specsAndCli: [
      {
        heading: 'Exemples d’enregistrements DNS de délivrabilité',
        body: 'Ces 3 TXT protègent votre marque contre l’usurpation :',
        code: `SPF   : @       TXT "v=spf1 include:spf.protection.outlook.com -all"
DKIM  : sel._domainkey TXT "v=DKIM1; k=rsa; p=MIIBIjANBgkq..."
DMARC : _dmarc  TXT "v=DMARC1; p=reject; rua=mailto:dmarc@entreprise.fr; pct=100"`,
      },
      {
        heading: 'MTA-STS et Reverse DNS (PTR)',
        body: 'MTA-STS force les serveurs émetteurs à valider le certificat TLS du serveur destinataire sans possibilité de rétrogradation en clair. Le Reverse DNS (PTR) doit correspondre au nom EHLO de votre IP publique.',
      },
    ],
    securityAndDebug: [
      {
        heading: 'Sécurité messagerie et diagnostic des rejets',
        body: 'Les erreurs SMTP courantes parlent d’elles-mêmes :',
        bullets: [
          'Open Relay : un serveur SMTP mal configuré acceptant de relayer pour n’importe qui est blacklisté en quelques heures (RBL).',
          'Basic Auth POP/IMAP : à désactiver absolument au profit d’OAuth 2.0 + MFA pour bloquer le Password Spraying.',
          'Erreur 550 5.7.1 : rejet sécurité/SPF/DMARC ou adresse bloquée ; erreur 4xx : file temporaire (réessai automatique pendant 24–48h).',
        ],
      },
    ],
    packetAndWireshark: [
      {
        heading: 'Lire une transaction SMTP dans Wireshark (avant STARTTLS)',
        body: 'Lors d’un relais sur le port 25, les commandes initiales EHLO et l’annonce STARTTLS sont visibles, puis le flux passe sous TLS (port 587/465 ou après STARTTLS) :',
        code: `# Filtres Wireshark Messagerie
smtp || imaps                          # Trafic SMTP (25/587) et IMAP sécurisé (993)
smtp.response.code >= 500              # Isoler les rejets durs SMTP (550 SPF/DMARC, 554 spam...)

# Séquence SMTP observable avant passage TLS :
S: 220 mx.clientB.com ESMTP Postfix
C: EHLO mail.entrepriseA.fr
S: 250-STARTTLS | 250-SIZE 35651584
C: STARTTLS
S: 220 2.0.0 Ready to start TLS  --> Passage immédiat en TLSv1.3 chiffré !`,
      },
    ],
  },
  {
    id: 'ldap-kerberos',
    title: 'LDAP, Kerberos & Identité Moderne',
    subtitle: 'Annuaire DIT, LDAPS 636, tickets TGT/TGS, OIDC/SAML et sécurité AD',
    layerTag: 'Couche 7 (Identité & SSO) · TCP 88/389/636/443',
    ports: ['TCP/UDP 88 (Kerberos)', 'TCP 389 (LDAP)', 'TCP 636 (LDAPS)', 'TCP 3268/3269 (GC)'],
    coverHex: '#0c4a6e',
    spineAccentHex: '#38bdf8',
    summary:
      'Le cœur de l’authentification en entreprise : comment Active Directory structure les objets en arbre LDAP et délivre des preuves d’identité sans envoyer le mot de passe à chaque serveur.',
    overview: [
      {
        heading: 'LDAP pour chercher dans l’annuaire, Kerberos pour prouver qui vous êtes',
        body: 'LDAP (Lightweight Directory Access Protocol) lit et met à jour l’annuaire hiérarchique (utilisateurs, groupes, postes, GPO). Kerberos, lui, est un protocole d’authentification mutuelle à base de tickets chiffrés horodatés.',
        bullets: [
          'Distinguished Name (DN) : chemin complet d’un objet, ex. CN=Alice,OU=IT,DC=corp,DC=fr.',
          'Catalogue Global (3268 / 3269 TLS) : index multi-domaines en lecture seule pour retrouver rapidement n’importe quel objet dans une forêt.',
        ],
      },
    ],
    mechanics: [
      {
        heading: 'Cinématique des tickets Kerberos (KDC → TGT → TGS)',
        body: 'Votre mot de passe ne voyage jamais sur le réseau vers les serveurs de fichiers ou d’applications :',
        code: `Poste Alice                 KDC (Contrôleur AD :88)        Serveur Fichiers (SMB :445)
  | --- AS-REQ (Identité + heure chiffrée par clé Alice) --> |
  | <-- AS-REP [TGT chiffré par krbtgt + clé session] ------ |
  | --- TGS-REQ (TGT + SPN "cifs/srv01") ------------------> |
  | <-- TGS-REP [Ticket Service TGS] ----------------------- |
  | --- AP-REQ (Présentation du TGS seul) -------------------> | Accès accordé !`,
      },
      {
        heading: 'Vers le Cloud : SAML 2.0 et OpenID Connect (OIDC)',
        body: 'Sur Internet et les applications SaaS (Google Workspace, Microsoft 365), SAML (XML) et OIDC (JSON/JWT sur HTTPS 443) remplacent Kerberos pour le SSO fédéré et s’intègrent nativement au MFA FIDO2.',
      },
    ],
    specsAndCli: [
      {
        heading: 'Exigences vitales et outils d’annuaire',
        body: 'Kerberos impose deux prérequis absolus :',
        bullets: [
          'DNS fonctionnel avec enregistrements SRV (_kerberos._tcp, _ldap._tcp) pour trouver le KDC.',
          'Synchronisation horaire NTP < 5 minutes entre postes et contrôleurs de domaine (sinon erreur KRB_AP_ERR_SKEW).',
        ],
        code: `# Visualiser ses tickets Kerberos actifs sous Windows
klist

# Purger les tickets pour appliquer immédiatement un nouveau groupe AD
klist purge

# Requête LDAPS chiffrée depuis Linux
ldapsearch -H ldaps://dc01.corp.fr:636 -D "CN=svc,DC=corp,DC=fr" -W -b "DC=corp,DC=fr" "(sAMAccountName=alice)"`,
      },
    ],
    securityAndDebug: [
      {
        heading: 'Hardening LDAP/Kerberos contre les attaques modernes',
        body: 'Les attaquants ciblent en priorité l’annuaire :',
        bullets: [
          'Bannir LDAP simple (389) pour les connexions applicatives : exiger LDAPS (636) + LDAP Signing + Channel Binding.',
          'Désactiver NTLMv1 et restreindre NTLM au profit de Kerberos ; placer les admins dans « Protected Users ».',
          'Utiliser des comptes gMSA pour les services dotés de SPN afin de bloquer le Kerberoasting par mots de passe faibles.',
        ],
      },
    ],
    packetAndWireshark: [
      {
        heading: 'Disséquer Kerberos (Port 88) & LDAP dans Wireshark',
        body: 'Wireshark décode nativement les échanges ASN.1 Kerberos et permet de diagnostiquer en quelques secondes un mauvais SPN ou une dérive d’horloge :',
        code: `# Filtres Wireshark Active Directory
kerberos || ldap                       # Demandes TGT/TGS + recherches annuaire
kerberos.error_code                    # Afficher toutes les erreurs Kerberos (ex. SKEW, PREAUTH_FAILED)
ldap.resultCode != 0                   # Repérer les erreurs d'annuaire (49 = Invalid Credentials)

# Dans Kerberos KRB-ERROR :
# - KRB5KDC_ERR_PREAUTH_REQUIRED (25) : normal au 1er paquet avant envoi du timestamp chiffré
# - KRB5KRB_AP_ERR_SKEW (37)          : décalage horaire NTP > 5 min entre client et AD !
# - KRB5KDC_ERR_S_PRINCIPAL_UNKNOWN (7): SPN introuvable ou mal enregistré dans l'AD`,
      },
    ],
  },
  {
    id: 'icmp-snmp-ntp',
    title: 'ICMP, SNMP & NTP : Diagnostic, Supervision & Temps',
    subtitle: 'Ping/Traceroute, supervision SNMPv3 MIB/OID et synchronisation horaire NTP',
    layerTag: 'Contrôle, Exploitation & Infrastructure',
    ports: ['IP Proto 1 (ICMP)', 'UDP 161/162 (SNMP)', 'UDP 123 (NTP)'],
    coverHex: '#581c87',
    spineAccentHex: '#c084fc',
    summary:
      'Les trois protocoles de la boîte à outils d’exploitation : mesurer le réseau (ICMP), surveiller l’état de santé (SNMP) et garder toutes les horloges à la milliseconde près (NTP).',
    overview: [
      {
        heading: 'Le trio invisible qui maintient la production en vie',
        body: 'Sans ICMP, impossible de diagnostiquer une perte de route ou une MTU trop grande. Sans SNMP, un switch saturé ou une alimentation en panne reste silencieux. Sans NTP, journaux SIEM, certificats TLS et tickets Kerberos se désynchronisent.',
      },
    ],
    mechanics: [
      {
        heading: 'Comment fonctionnent Ping et Traceroute grâce à ICMP',
        body: 'ICMP (Internet Control Message Protocol) transporte des messages de contrôle IP : Echo Request (Type 8) / Echo Reply (Type 0) pour `ping`. Pour `traceroute`, la source envoie des sondes avec TTL=1, puis TTL=2, TTL=3… Chaque routeur décrémente le TTL et renvoie « Time Exceeded » (Type 11) lorsqu’il atteint 0, révélant ainsi chaque saut !',
        code: `Sonde TTL=1 --> [Routeur 1] -- ICMP Time Exceeded (10.0.0.1) --> Source
Sonde TTL=2 -----------------> [Routeur 2] -- ICMP Time Exceeded --> Source
Sonde TTL=3 ----------------------------------> [Cible] -- Reply! -> Source`,
      },
      {
        heading: 'SNMP (Interrogation vs Alertes) & Strates NTP',
        body: 'En SNMP, le superviseur interroge périodiquement des compteurs OID d’une MIB (UDP 161), tandis que l’équipement pousse immédiatement des alertes SNMP Trap/Inform (UDP 162) lors d’une panne. En NTP (UDP 123), les serveurs de Strate 1 reçoivent l’heure atomique/GPS et distribuent vers les Strates 2, 3… internes.',
      },
    ],
    specsAndCli: [
      {
        heading: 'SNMPv2c vs SNMPv3 : ne jamais déployer SNMPv2c en clair sur WAN',
        body: 'SNMPv2c utilise une simple chaîne « communauté » (ex. public) en clair sur le réseau. SNMPv3 apporte authentification SHA-256 et chiffrement AES-128 (authPriv).',
        code: `# Ping sans fragmentation pour tester la vraie MTU sur un tunnel (Linux)
ping -M do -s 1472 10.10.0.1

# Vérifier l'état de synchronisation NTP (chrony / w32tm)
chronyc tracking
w32tm /query /status`,
      },
    ],
    securityAndDebug: [
      {
        heading: 'Erreurs courantes d’exploitation',
        body: 'Trois réflexes qui évitent des heures d’enquête :',
        bullets: [
          'Ne bloquez jamais TOUT ICMP aveuglément sur un pare-feu : bloquer ICMP Type 3 Code 4 (Fragmentation Needed) casse le Path MTU Discovery.',
          'Des logs décalés d’une heure entre pare-feu et serveurs rendent la corrélation SIEM quasi impossible : imposez les mêmes serveurs NTP redondants partout (UTC recommandé dans les logs).',
          'Désactivez l’écriture SNMP (RW) sauf besoin absolu et passez en SNMPv3 authPriv avec ACL restreinte au serveur de supervision.',
        ],
      },
    ],
    packetAndWireshark: [
      {
        heading: 'Structure ICMP, OID SNMP et horodatage NTP dans Wireshark',
        body: 'Ces trois protocoles légers se lisent directement dans Wireshark sans chiffrement complexe (sauf SNMPv3 authPriv) :',
        code: `# Filtres Wireshark Infrastructure
icmp || icmpv6                         # Ping, Time Exceeded (traceroute), Fragmentation Needed
snmp || ntp                            # Requêtes/Traps SNMP et synchronisation horaire

# Lecture rapide des codes ICMP vitaux :
# - Type 8 / Code 0 : Echo Request (ping) | Type 0 / Code 0 : Echo Reply
# - Type 3 / Code 4 : Destination Unreachable - Fragmentation Needed (affiche Next-Hop MTU !)
# - Type 11 / Code 0: Time Exceeded (TTL tombé à 0 -> révèle un saut traceroute ou une boucle)`,
      },
    ],
  },
];
