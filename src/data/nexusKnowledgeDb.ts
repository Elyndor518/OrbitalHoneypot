import { GLOSSARY } from './glossary';
import { FUTURE_TECH_ARTICLES } from './futureTechArticles';
import { QUESTIONS_DB } from './questionsDb';

export type NexusDomain =
  | 'reseaux'
  | 'cyber'
  | 'cloud'
  | 'systemes'
  | 'dev'
  | 'data'
  | 'materiel';

export interface NexusIllustrationStep {
  label: string;
  detail: string;
  accent?: 'cyan' | 'violet' | 'amber' | 'emerald';
}

export interface NexusIllustration {
  title: string;
  kind: 'flow' | 'layers' | 'comparison';
  steps: NexusIllustrationStep[];
  takeaway: string;
}

export interface NexusKnowledgeEntry {
  id: string;
  domain: NexusDomain;
  title: string;
  keywords: string[];
  answer: string;
  illustration: NexusIllustration;
  followUps: string[];
}

export interface NexusSearchResult {
  answer: string;
  illustration: NexusIllustration | null;
  sourceLabel: string;
  domain: NexusDomain | 'restricted' | 'general';
  isRestrictedTopic: boolean;
  restrictedKind?: 'ia' | 'quantique' | 'both';
  followUps: string[];
  matchedTitle?: string;
}

export const NEXUS_DOMAIN_LABELS: Record<NexusDomain | 'all', { label: string; emoji: string }> = {
  all: { label: 'Tous', emoji: '✨' },
  reseaux: { label: 'Réseaux', emoji: '🌐' },
  cyber: { label: 'Cyber', emoji: '🛡️' },
  cloud: { label: 'Cloud & DevOps', emoji: '☁️' },
  systemes: { label: 'Systèmes & AD', emoji: '🖥️' },
  dev: { label: 'Dev & API', emoji: '💻' },
  data: { label: 'Bases de données', emoji: '🗄️' },
  materiel: { label: 'Matériel', emoji: '⚙️' },
};

// Normalize accents, punctuation and case for resilient French offline search
function normalizeText(raw: string): string {
  return raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s+./-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const QUANTUM_PATTERN =
  /\b(quantiques?|quantum|qubits?|qbits?|supraconducteurs?|transmons?|fluxonium|rydberg|bloch|shor|grover|qaoa|vqe|qldpc|majorana|qkd|bb84|e91|ml-?kem|ml-?dsa|slh-?dsa|kyber|dilithium|sphincs\+?|hqc|fn-?dsa|falcon|post-?quantiques?|pqc|qccd|cryostats?|cryogenie|millikelvins?|qiskit|cirq|pennylane|openqasm|cnsa\s*2\.0|decoherence|intrication|superposition)\b|ions?\s+pieges?|atomes?\s+neutres?|ordinateur\s+quantique|calculateur\s+quantique|informatique\s+quantique/;

const AI_PATTERN =
  /\b(ia|ai|llms?|chatgpt|gpt-?[345o]?|claude|gemini|llama|mistral|deepseek|transformers?|rag|graphrag|mcp|lora|qlora|midjourney|sora|embeddings?|quantization|fp8|int4|moe|rlhf|dpo|tokenization|multimodal\w*|slm|pytorch|tensorflow|huggingface|openai|anthropic|langchain|langgraph|ollama|vllm|copilot|npu|tpu|pgvector|pinecone|milvus|chromadb|qdrant)\b|intelligence\s+artificielle|machine\s+learning|deep\s+learning|apprentissage\s+(automatique|profond|par\s+renforcement)|model\s+context\s+protocol|fine[- ]?tun\w*|reseau(?:x)?\s+de\s+neurones?|neural\s+net\w*|stable\s+diffusion|agents?\s+ia|agentique|multi-?agents?|prompt\s+(engineering|injection|systeme)|bases?\s+vectorielles?|mixture\s+of\s+experts|chain[- ]of[- ]thought|reinforcement\s+learning|hallucination\w*\s+ia|ethique\s+(de\s+l\s*)?ia|alignement\s+ia|inference\s+ia/;

export function detectRestrictedTopic(raw: string): 'ia' | 'quantique' | 'both' | null {
  const n = normalizeText(raw);
  const isQ = QUANTUM_PATTERN.test(n);
  const isAi = AI_PATTERN.test(n);
  if (isQ && isAi) return 'both';
  if (isQ) return 'quantique';
  if (isAi) return 'ia';
  return null;
}

export function isAiOrQuantumQuestion(raw: string): boolean {
  return detectRestrictedTopic(raw) !== null;
}

function buildRestrictedResult(kind: 'ia' | 'quantique' | 'both'): NexusSearchResult {
  const subject =
    kind === 'both'
      ? "l'intelligence artificielle et l'informatique quantique"
      : kind === 'quantique'
        ? "l'informatique quantique et la cryptographie post-quantique"
        : "l'intelligence artificielle";

  return {
    answer:
      `Accès restreint sur NEXUS-9 : je ne traite pas les questions portant sur **${subject}**.\n\nMon périmètre couvre toute l'informatique classique et moderne : **réseaux, télécoms, cybersécurité, Cloud/DevOps, systèmes Linux/Windows/Active Directory, PKI classique, développement, API, bases de données et matériel**.\n\nPour obtenir une réponse complète et schématisée sur **${subject}**, utilise le lien ci-dessous vers le **Cœur Quantique de Titan** (drone-relais **AETHER**).`,
    illustration: {
      title: 'Routage vers le Cœur Quantique de Titan',
      kind: 'comparison',
      steps: [
        {
          label: 'NEXUS-9 (Station)',
          detail: 'Réseaux, Cyber, Cloud, DevOps, Linux, AD, PKI classique, Dev, SQL/NoSQL & Matériel.',
          accent: 'cyan',
        },
        {
          label: 'Cœur Quantique (Titan)',
          detail: 'Intelligence artificielle, LLM, RAG, MCP, qubits, algorithmes quantiques & PQC.',
          accent: 'amber',
        },
      ],
      takeaway: 'Chaque console a sa spécialité : clique sur Titan pour explorer l’IA et le quantique.',
    },
    sourceLabel: 'NEXUS-9 · Redirection Titan',
    domain: 'restricted',
    isRestrictedTopic: true,
    restrictedKind: kind,
    followUps: [
      'Quelle différence entre Docker et Kubernetes ?',
      'Explique le modèle OSI et TCP/IP',
      'Qu’est-ce que le modèle Zero Trust ?',
    ],
  };
}

// Comprehensive verified offline IT encyclopedia (ZERO AI / ZERO Quantum — works 100% offline!)
export const NEXUS_KNOWLEDGE_DB: NexusKnowledgeEntry[] = [
  // ── 1. RÉSEAUX & TÉLÉCOMS ──────────────────────────────────────────────
  {
    id: 'net-osi-tcpip',
    domain: 'reseaux',
    title: 'Modèle OSI (7 couches) et TCP/IP',
    keywords: ['osi', 'tcp/ip', 'tcpip', 'couche', 'couches', 'encapsulation', 'trame', 'paquet', 'segment', 'physique', 'liaison', 'transport', 'application'],
    answer:
      'Le modèle **OSI** découpe une communication réseau en **7 couches** pour isoler chaque rôle technique et faciliter le dépannage. Le modèle **TCP/IP** (utilisé sur Internet) les regroupe en **4 couches** pratiques.\n\n- **Couche 1 – Physique** : bits, câbles cuivre RJ45, fibre optique, ondes radio Wi-Fi.\n- **Couche 2 – Liaison** : adresses **MAC**, trames Ethernet, switches, VLAN (802.1Q), ARP.\n- **Couche 3 – Réseau** : adresses **IP**, paquets, routeurs, IPv4/IPv6, ICMP, OSPF, BGP.\n- **Couche 4 – Transport** : ports **TCP** (fiable, accusés de réception) ou **UDP** (rapide, sans état).\n- **Couches 5 à 7 – Session / Présentation / Application** : TLS, HTTP/HTTPS, DNS, SSH, SMTP, SIP.\n\n**Astuce de dépannage** : remonte toujours du bas vers le haut — câble/lien → IP/masque/passerelle → DNS → port TCP/UDP → application.',
    illustration: {
      title: 'Encapsulation OSI de bout en bout',
      kind: 'layers',
      steps: [
        { label: '7-5 · Application', detail: 'Données HTTP, DNS, SSH, SMTP, SIP prêtes à transiter.', accent: 'cyan' },
        { label: '4 · Transport', detail: 'Segments TCP/UDP avec ports source et destination.', accent: 'violet' },
        { label: '3 · Réseau', detail: 'Paquets IP routés d’un sous-réseau à l’autre.', accent: 'amber' },
        { label: '2-1 · Liaison & Physique', detail: 'Trames MAC Ethernet/Wi-Fi transformées en signaux.', accent: 'emerald' },
      ],
      takeaway: 'À chaque descente de couche, un en-tête est ajouté (encapsulation) ; à l’arrivée, il est retiré.',
    },
    followUps: [
      'Quelle différence entre TCP et UDP ?',
      'Comment calculer un sous-réseau IPv4 / CIDR ?',
      'Comment fonctionne le DNS ?',
    ],
  },
  {
    id: 'net-tcp-udp-ports',
    domain: 'reseaux',
    title: 'TCP vs UDP et ports essentiels',
    keywords: ['tcp', 'udp', 'port', 'ports', 'handshake', 'syn', 'ack', 'fin', 'mtu', 'mss', 'quic', 'fenetre', 'flux'],
    answer:
      '**TCP** et **UDP** assurent le transport des données (couche 4) via des numéros de **ports** (0 à 65535).\n\n- **TCP (fiable, orienté connexion)** : établit d’abord une poignée de main en 3 étapes (**SYN → SYN-ACK → ACK**), numérote les octets, réémet les pertes et régule le débit. Idéal pour Web, SSH, bases de données et e-mails.\n- **UDP (rapide, sans connexion)** : envoie directement les datagrammes sans confirmation. Parfait pour la voix/vidéo (**RTP**), le **DNS**, le **DHCP**, le **NTP** et **QUIC/HTTP/3**.\n\n**Ports incontournables** : `22` SSH · `25` SMTP · `53` DNS · `67/68` DHCP · `80` HTTP · `88` Kerberos · `123` NTP · `389/636` LDAP/LDAPS · `443` HTTPS · `445` SMB · `587` SMTP soumission · `3306` MySQL · `3389` RDP · `5060/5061` SIP/TLS · `5432` PostgreSQL.',
    illustration: {
      title: 'Comparatif TCP vs UDP',
      kind: 'comparison',
      steps: [
        { label: 'TCP (Fiable)', detail: '3-way handshake, ordre garanti, reprise sur perte (HTTPS, SSH, SQL).', accent: 'cyan' },
        { label: 'UDP (Temps réel)', detail: 'Envoi immédiat, faible latence, zéro overhead (DNS, VoIP, QUIC).', accent: 'emerald' },
      ],
      takeaway: 'Choisis TCP quand aucun octet ne doit être perdu, et UDP quand la latence prime.',
    },
    followUps: [
      'Comment fonctionnent HTTP/2, HTTP/3 et QUIC ?',
      'Quels sont les états d’un pare-feu stateful ?',
      'Comment fonctionne SIP et la VoIP ?',
    ],
  },
  {
    id: 'net-ipv4-ipv6-cidr',
    domain: 'reseaux',
    title: 'IPv4, IPv6, CIDR & calcul de sous-réseaux',
    keywords: ['ipv4', 'ipv6', 'cidr', 'vlsm', 'sous-reseau', 'subnet', 'masque', 'netmask', '/24', '/27', '/16', 'rfc1918', 'arp', 'ndp', 'slaac'],
    answer:
      'Une adresse **IPv4** comporte **32 bits** (ex. `192.168.10.25/24`) ; une adresse **IPv6** comporte **128 bits** (ex. `2001:db8::1/64`) pour éliminer la pénurie d’adresses.\n\n- **Adresses privées IPv4 (RFC 1918)** : `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`.\n- **Calcul CIDR rapide** : nombre d’hôtes utilisables = `2^(32 - prefixe) - 2` (on retire réseau et broadcast).\n  - `/24` → `254` hôtes (masque `255.255.255.0`)\n  - `/25` → `126` hôtes · `/26` → `62` · `/27` → `30` · `/28` → `14` · `/30` → `2` (lien point-à-point).\n- **IPv6** : plus de broadcast ni d’ARP, remplacés par **multicast** et **NDP** (ICMPv6). Configuration automatique via **SLAAC** ou **DHCPv6**.',
    illustration: {
      title: 'Échelle rapide CIDR IPv4',
      kind: 'comparison',
      steps: [
        { label: '/24 (255.255.255.0)', detail: '256 adresses totales · 254 hôtes utilisables (LAN standard).', accent: 'cyan' },
        { label: '/26 (255.255.255.192)', detail: '64 adresses · 62 hôtes (petit VLAN étage/DMZ).', accent: 'violet' },
        { label: '/28 (255.255.255.240)', detail: '16 adresses · 14 hôtes (segment serveurs/interco).', accent: 'amber' },
        { label: '/30 ou /31', detail: 'Liaison point-à-point entre deux routeurs (2 IP).', accent: 'emerald' },
      ],
      takeaway: 'En IPv6, la quasi-totalité des sous-réseaux locaux utilisent simplement un préfixe /64.',
    },
    followUps: [
      'Explique le NAT, le PAT et le CGNAT',
      'Quelle différence entre DHCP et SLAAC ?',
      'Comment fonctionne le routage OSPF et BGP ?',
    ],
  },
  {
    id: 'net-dns-dhcp',
    domain: 'reseaux',
    title: 'DNS, DNSSEC et DHCP (processus DORA)',
    keywords: ['dns', 'dnssec', 'dhcp', 'dora', 'mx', 'cname', 'srv', 'ptr', 'txt', 'spf', 'dkim', 'dmarc', 'doh', 'dot', 'ttl', 'zone', 'resolveur', 'nslookup', 'dig'],
    answer:
      '**DHCP** et **DNS** sont les deux piliers invisibles qui rendent un réseau utilisable dès le branchement d’un poste.\n\n- **DHCP (cycle DORA sur UDP 67/68)** : **D**iscover (broadcast client) → **O**ffer (proposition IP) → **R**equest (choix client) → **A**cknowledge (bail + masque + passerelle + DNS + options comme `150` en VoIP).\n- **DNS (UDP/TCP 53)** : traduit un nom de domaine en adresse IP. Chaîne hiérarchique : résolveur récursif → serveurs racine `.` → TLD (`.fr`, `.com`) → serveur autoritaire.\n- **Enregistrements essentiels** : `A` (IPv4), `AAAA` (IPv6), `CNAME` (alias), `MX` (messagerie), `TXT` (vérification, SPF/DKIM/DMARC), `SRV` (service + port), `PTR` (résolution inverse).\n- **Sécurité** : **DNSSEC** signe les réponses contre l’empoisonnement de cache ; **DoH/DoT** chiffrent les requêtes entre client et résolveur.',
    illustration: {
      title: 'Cycle DHCP (DORA) → Résolution DNS',
      kind: 'flow',
      steps: [
        { label: 'Discover / Offer', detail: 'Le client demande une IP ; le serveur DHCP propose un bail.', accent: 'cyan' },
        { label: 'Request / Ack', detail: 'Confirmation finale : IP, passerelle, DNS et durée du bail.', accent: 'violet' },
        { label: 'Requête DNS', detail: 'Le résolveur interroge Racine → TLD → Serveur autoritaire.', accent: 'amber' },
        { label: 'Mise en cache (TTL)', detail: 'La réponse (et signature DNSSEC) est mémorisée localement.', accent: 'emerald' },
      ],
      takeaway: 'Près de la moitié des « pannes Internet » sont en réalité un bail DHCP expiré ou un DNS injoignable.',
    },
    followUps: [
      'Explique SPF, DKIM et DMARC pour la messagerie',
      'Qu’est-ce que le DHCP Snooping sur un switch ?',
      'Comment fonctionne HTTPS et TLS 1.3 ?',
    ],
  },
  {
    id: 'net-http-tls',
    domain: 'reseaux',
    title: 'HTTP/1.1, HTTP/2, HTTP/3 (QUIC) & TLS 1.3',
    keywords: ['http', 'https', 'http2', 'http3', 'quic', 'tls', 'tls1.3', 'ssl', 'handshake', 'sni', 'hsts', 'alpn', '443', 'statut', '200', '404', '502', '503'],
    answer:
      'Le protocole **HTTP** transporte le Web et la majorité des API modernes, protégé par **TLS 1.3** dans **HTTPS**.\n\n- **Évolution HTTP** :\n  - **HTTP/1.1** : texte clair, une requête par connexion (blocage tête de file).\n  - **HTTP/2** : binaire, **multiplexage** de plusieurs flux sur une seule connexion TCP + compression d’en-têtes (HPACK).\n  - **HTTP/3** : remplace TCP par **QUIC sur UDP** → connexion ultra-rapide (1-RTT / 0-RTT), fin du blocage inter-flux et continuité de session en passant du Wi-Fi à la 5G.\n- **TLS 1.3** : supprime les vieux chiffrements faibles (RC4, SHA-1, RSA statique), chiffre la quasi-totalité du handshake et impose **Forward Secrecy (ECDHE)** en **1 seul aller-retour (1-RTT)**.\n- **Codes HTTP clés** : `200` OK · `201` Créé · `301/302` Redirection · `401` Non authentifié · `403` Interdit · `404` Introuvable · `429` Trop de requêtes · `500` Erreur serveur · `502` Bad Gateway · `504` Timeout.',
    illustration: {
      title: 'Accélération HTTP/3 + TLS 1.3',
      kind: 'comparison',
      steps: [
        { label: 'HTTP/1.1 + TLS 1.2', detail: 'Plusieurs connexions TCP + 2-RTT TLS avant le premier octet.', accent: 'amber' },
        { label: 'HTTP/3 (QUIC) + TLS 1.3', detail: 'UDP multiplexé chiffré nativement en 1-RTT, migration Wi-Fi ↔ 5G.', accent: 'emerald' },
      ],
      takeaway: 'En HTTPS, la confidentialité est assurée par le chiffrement symétrique (AES-GCM ou ChaCha20) négocié pendant le handshake.',
    },
    followUps: [
      'Quelle différence entre 401 Unauthorized et 403 Forbidden ?',
      'Comment fonctionne un certificat X.509 et une PKI ?',
      'Explique REST, GraphQL, gRPC et WebSockets',
    ],
  },
  {
    id: 'net-vlan-stp-lacp',
    domain: 'reseaux',
    title: 'Commutation LAN : VLAN (802.1Q), STP, LACP & 802.1X',
    keywords: ['vlan', '802.1q', 'trunk', 'access', 'stp', 'rstp', 'lacp', 'etherchannel', 'port-channel', 'switch', 'mac', '802.1x', 'radius', 'poe', 'dhcp snooping', 'dai', 'arp'],
    answer:
      'La commutation Ethernet (couche 2) structure le réseau local autour de quatre mécanismes clés :\n\n- **VLAN (IEEE 802.1Q)** : découpe un même switch physique en plusieurs domaines de diffusion isolés (ex. Users, Voix, Serveurs, IoT, Invités). Un port **access** appartient à un seul VLAN ; un lien **trunk** transporte plusieurs VLAN grâce à une étiquette 4 octets (sauf le **VLAN natif**).\n- **STP / RSTP (Spanning Tree)** : détecte les liens redondants et bloque temporairement un port pour éviter les **boucles de niveau 2** et les tempêtes de broadcast.\n- **LACP (EtherChannel / Port-Channel)** : agrège plusieurs câbles physiques entre deux équipements pour cumuler la bande passante et assurer la bascule instantanée.\n- **Sécurité LAN** : **802.1X + RADIUS** (authentification par port), **DHCP Snooping** (bloque les faux serveurs DHCP), **DAI** (bloque l’ARP spoofing) et **Port Security**.',
    illustration: {
      title: 'Architecture switch d’entreprise',
      kind: 'layers',
      steps: [
        { label: 'Ports d’accès + 802.1X', detail: 'VLAN dédié + PoE + contrôle RADIUS + DHCP Snooping.', accent: 'cyan' },
        { label: 'Agrégation LACP', detail: 'Cumul de liens physiques et haute disponibilité.', accent: 'violet' },
        { label: 'Protection RSTP', detail: 'Casse les boucles L2 en bloquant les chemins redondants.', accent: 'amber' },
        { label: 'Trunks 802.1Q vers L3', detail: 'Routage inter-VLAN via SVI / pare-feu de segmentation.', accent: 'emerald' },
      ],
      takeaway: 'Un switch sans segmentation VLAN ni DHCP Snooping laisse n’importe quel poste branché attaquer tout le LAN.',
    },
    followUps: [
      'Comment fonctionne le routage OSPF et BGP ?',
      'Qu’est-ce que le Wi-Fi 7 et le WPA3 ?',
      'Qu’est-ce que le modèle Zero Trust ?',
    ],
  },
  {
    id: 'net-routing-bgp-ospf',
    domain: 'reseaux',
    title: 'Routage dynamique : OSPF, BGP, NAT & SD-WAN',
    keywords: ['routage', 'routeur', 'ospf', 'bgp', 'eigrp', 'rip', 'as', 'asn', 'nat', 'pat', 'cgnat', 'sd-wan', 'sdwan', 'mpls', 'hsrp', 'vrrp', 'ecmp', 'ttl', 'route'],
    answer:
      'Le routage dynamique permet aux routeurs de découvrir les chemins disponibles et de contourner automatiquement une panne :\n\n- **OSPF (IGP interne)** : protocole à état de liens basé sur l’algorithme de **Dijkstra (SPF)**, découpage en **aires** (`Area 0` backbone). Converge en moins d’une seconde au sein d’une entreprise.\n- **BGP (EGP externe)** : le protocole qui colle **Internet** entre systèmes autonomes (**AS**). Choisit les routes selon des politiques d’attributs (AS-Path, Local Pref, MED).\n- **HSRP / VRRP** : redondance de la passerelle par défaut entre deux routeurs.\n- **NAT / PAT** : traduit des IP privées internes en IP publique unique (en réécrivant les ports pour PAT). **CGNAT** est utilisé par les opérateurs pour partager une IPv4 entre plusieurs abonnés.\n- **SD-WAN** : pilote dynamiquement plusieurs liens (fibre, MPLS, 5G) selon la latence, la gigue et la perte de paquets par application.',
    illustration: {
      title: 'Du LAN interne à Internet',
      kind: 'flow',
      steps: [
        { label: 'Passerelle VRRP/HSRP', detail: 'Haute disponibilité dès la sortie du VLAN.', accent: 'cyan' },
        { label: 'OSPF (Interne / IGP)', detail: 'Plus court chemin calculé par état de liens.', accent: 'violet' },
        { label: 'SD-WAN & NAT/PAT', detail: 'Sélection qualité applicative + traduction IP publique.', accent: 'amber' },
        { label: 'BGP (Opérateurs / EGP)', detail: 'Échange mondial de préfixes entre systèmes autonomes.', accent: 'emerald' },
      ],
      takeaway: 'OSPF cherche le chemin le plus rapide à l’intérieur ; BGP applique des règles politiques entre organisations.',
    },
    followUps: [
      'Quelle différence entre VPN IPsec et WireGuard ?',
      'Comment fonctionnent le modèle OSI et TCP/IP ?',
      'Comment dépanner un flux réseau de bout en bout ?',
    ],
  },
  {
    id: 'net-vpn-wifi-voip',
    domain: 'reseaux',
    title: 'VPN (WireGuard, IPsec), Wi-Fi 6E/7 & VoIP (SIP/RTP)',
    keywords: ['vpn', 'wireguard', 'ipsec', 'ikev2', 'openvpn', 'wifi', 'wi-fi', 'wifi6', 'wifi7', 'wpa3', 'mlo', 'capwap', 'wlc', 'sip', 'rtp', 'srtp', 'sdp', 'qos', 'dscp', 'voip', 'sbc', 'ice', 'stun', 'turn'],
    answer:
      'Trois technologies réseau clés relient les utilisateurs distants, mobiles et collaboratifs :\n\n- **VPN** :\n  - **WireGuard** : ultra-léger (~4 000 lignes), rapide, clés simples, idéal nomade ou site-à-site moderne.\n  - **IPsec (IKEv2)** : standard historique des interconnexions d’entreprise et pare-feux (phases IKE + ESP).\n  - **OpenVPN / SSL** : traverse facilement les réseaux publics via TCP/UDP `443`.\n- **Wi-Fi 6/6E/7 & WPA3** : bande **2,4 GHz** (portée, canaux `1, 6, 11`), **5 GHz** (débit) et **6 GHz** (canaux jusqu’à **320 MHz**, peu saturée). **Wi-Fi 7** ajoute le **MLO** (agrégation simultanée de plusieurs bandes). **WPA3 (SAE)** remplace WPA2 contre les attaques par dictionnaire.\n- **VoIP & Visio** : **SIP** (`5060/5061 TLS`) gère la signalisation ; **SDP** négocie les codecs (`G.711`, `Opus`, `H.264`) ; **RTP/SRTP** transporte la voix/vidéo. **QoS** priorise l’audio en **DSCP EF (46)** et la vidéo en **AF41 (34)**.',
    illustration: {
      title: 'Accès sécurisé & flux temps réel',
      kind: 'comparison',
      steps: [
        { label: 'WireGuard vs IPsec', detail: 'WireGuard pour la vitesse/simplicité ; IPsec pour les passerelles d’entreprise.', accent: 'cyan' },
        { label: 'Wi-Fi 7 + WPA3', detail: 'Multi-Link (MLO) sur 5/6 GHz + protection SAE anti-dictionnaire.', accent: 'violet' },
        { label: 'SIP + SRTP + QoS', detail: 'Signalisation séparée du média, marquage DSCP EF (46) prioritaire.', accent: 'emerald' },
      ],
      takeaway: 'Évite toujours l’inspection SSL/TLS sur les flux RTP/SRTP temps réel : cela dégrade la gigue et la voix.',
    },
    followUps: [
      'Quelle différence entre VLAN, VPN et ZTNA ?',
      'Comment fonctionne Cisco Expressway / MRA ?',
      'Quelles sont les bonnes pratiques QoS ?',
    ],
  },
  {
    id: 'net-firewall-lb',
    domain: 'reseaux',
    title: 'Pare-feu Stateful, NGFW, WAF, Reverse Proxy & Load Balancer',
    keywords: ['pare-feu', 'firewall', 'ngfw', 'stateful', 'dmz', 'waf', 'reverse proxy', 'nginx', 'haproxy', 'traefik', 'load balancer', 'equilibrage', 'cdn', 'cloudflare', 'l4', 'l7', 'anycast'],
    answer:
      'Pour exposer une application web ou segmenter un datacenter, on combine plusieurs filtres et répartiteurs :\n\n- **Pare-feu Stateful / NGFW** : maintient une table d’états des connexions autorisées. Un **NGFW** ajoute l’inspection applicative (couche 7), IPS/IDS et filtrage URL.\n- **DMZ (zone démilitarisée)** : sous-réseau tampon isolant les serveurs exposés à Internet du LAN interne.\n- **Reverse Proxy (Nginx, HAProxy, Traefik)** : point d’entrée unique qui termine TLS, compresse, met en cache et masque l’IP réelle des serveurs applicatifs.\n- **Load Balancer (L4 vs L7)** : **L4** répartit très vite par IP/port ; **L7** route finement selon l’URL, l’en-tête Host ou les cookies.\n- **WAF & CDN** : le **WAF** bloque injections SQL, XSS et bots devant les applications ; le **CDN** rapproche les fichiers statiques des utilisateurs via **Anycast**.',
    illustration: {
      title: 'Chaîne d’entrée web haute sécurité',
      kind: 'flow',
      steps: [
        { label: 'CDN / Anti-DDoS', detail: 'Cache mondial Anycast et absorption des pics de trafic.', accent: 'cyan' },
        { label: 'WAF / NGFW', detail: 'Filtrage HTTP (OWASP) et blocage des signatures malveillantes.', accent: 'amber' },
        { label: 'Reverse Proxy / LB', detail: 'Terminaison TLS 1.3 + répartition de charge L7.', accent: 'violet' },
        { label: 'Backends privés', detail: 'Serveurs applicatifs isolés sans IP publique directe.', accent: 'emerald' },
      ],
      takeaway: 'Aucune base de données ni interface d’administration ne doit être exposée directement sur Internet.',
    },
    followUps: [
      'Quelles sont les failles OWASP Top 10 ?',
      'Explique le modèle Zero Trust et ZTNA',
      'Comment fonctionne HTTP/3 et TLS 1.3 ?',
    ],
  },

  // ── 2. CYBERSÉCURITÉ ───────────────────────────────────────────────────
  {
    id: 'cyber-zero-trust',
    domain: 'cyber',
    title: 'Zero Trust, ZTNA, SOC, SIEM, EDR/XDR & SOAR',
    keywords: ['zero trust', 'ztna', 'soc', 'siem', 'edr', 'xdr', 'soar', 'ndr', 'micro-segmentation', 'moindre privilege', 'rbac', 'jit', 'pam', 'bastion'],
    answer:
      'Le modèle **Zero Trust** remplace la vieille logique « château fort » (confiance au LAN interne) par *« ne jamais faire confiance par défaut, toujours vérifier »*.\n\n- **5 piliers Zero Trust** : identité forte (**MFA/FIDO2**), conformité du poste (**EDR/MDM**), accès par application (**ZTNA** plutôt que VPN complet), **moindre privilège** (**RBAC/JIT/PAM**) et **micro-segmentation**.\n- **Écosystème SOC** :\n  - **EDR** : surveillance comportementale et isolation d’un poste/serveur compromis.\n  - **XDR** : étend la détection au cloud, aux identités et à la messagerie.\n  - **SIEM** : centralise et corrèle tous les journaux pour lever des alertes fiables.\n  - **SOAR** : automatise les playbooks de confinement (ex. révoquer un jeton, bloquer une IP).',
    illustration: {
      title: 'Architecture Zero Trust & SOC',
      kind: 'layers',
      steps: [
        { label: 'Identité & PAM', detail: 'MFA résistant au phishing + comptes admin juste-à-temps.', accent: 'cyan' },
        { label: 'Poste & EDR', detail: 'Chiffrement disque, correctifs OS et télémétrie temps réel.', accent: 'violet' },
        { label: 'Accès ZTNA', detail: 'Ouverture vers une seule application vérifiée, jamais tout le LAN.', accent: 'emerald' },
        { label: 'SOC (SIEM + SOAR)', detail: 'Corrélation centrale et réponse automatisée aux alertes.', accent: 'amber' },
      ],
      takeaway: 'En cybersécurité moderne, l’identité vérifiée en continu est le véritable périmètre.',
    },
    followUps: [
      'Comment se protéger efficacement contre les ransomwares ?',
      'Explique MFA, FIDO2 et Passkeys',
      'Comment structurer une réponse à incident ?',
    ],
  },
  {
    id: 'cyber-owasp',
    domain: 'cyber',
    title: 'OWASP Top 10 : SQLi, XSS, CSRF, SSRF & IDOR/BOLA',
    keywords: ['owasp', 'sqli', 'injection sql', 'xss', 'csrf', 'ssrf', 'idor', 'bola', 'rce', 'xxe', 'path traversal', 'faille web', 'securite api', 'vulnerabilite'],
    answer:
      'Le référentiel **OWASP Top 10** liste les vulnérabilités applicatives les plus critiques rencontrées sur le Web et les API :\n\n- **Contrôle d’accès cassé (IDOR / BOLA)** : changer `/facture/102` en `/facture/103` et accéder aux données d’un autre client. *Parade* : vérifier systématiquement côté serveur que l’utilisateur possède la ressource.\n- **Injection SQL (SQLi)** : injecter du SQL dans un champ texte. *Parade* : **requêtes préparées / paramétrées** et ORM.\n- **XSS (Cross-Site Scripting)** : exécuter du JavaScript malveillant dans le navigateur d’une victime. *Parade* : échappement contextuel, éviter `innerHTML` brut et en-tête **CSP**.\n- **CSRF** : forcer une action authentifiée à l’insu de l’utilisateur. *Parade* : cookies `SameSite=Lax/Strict` + jeton anti-CSRF.\n- **SSRF** : forcer le serveur à interroger une ressource interne (ex. metadata cloud `169.254.169.254`). *Parade* : liste blanche d’URL et blocage des plages privées.',
    illustration: {
      title: 'Défenses essentielles par faille OWASP',
      kind: 'comparison',
      steps: [
        { label: 'SQLi', detail: 'Requêtes paramétrées + compte BDD à moindre privilège.', accent: 'cyan' },
        { label: 'XSS / CSRF', detail: 'Échappement auto + CSP + cookies HttpOnly/SameSite.', accent: 'violet' },
        { label: 'IDOR / BOLA', detail: 'Contrôle d’autorisation objet par objet côté serveur.', accent: 'amber' },
        { label: 'SSRF', detail: 'Liste blanche stricte + désactivation IMDSv1.', accent: 'emerald' },
      ],
      takeaway: 'Ne fais jamais confiance aux données venant du client : valide côté serveur et applique le moindre privilège.',
    },
    followUps: [
      'Comment sécuriser JWT, cookies HttpOnly, CORS et CSP ?',
      'Quel rôle joue un WAF devant une API ?',
      'Explique le cycle d’un pentest et MITRE ATT&CK',
    ],
  },
  {
    id: 'cyber-ransomware-backup',
    domain: 'cyber',
    title: 'Ransomware, règle de sauvegarde 3-2-1-1-0 & PRA/PCA',
    keywords: ['ransomware', 'rancongiciel', 'sauvegarde', 'backup', '3-2-1', '3-2-1-1-0', 'worm', 'immuable', 'air-gap', 'pra', 'pca', 'rto', 'rpo', 'restauration', 'veeam'],
    answer:
      'La défense ultime contre un **ransomware** repose sur l’isolation des sauvegardes et des tests réguliers de restauration :\n\n- **Règle 3-2-1-1-0** :\n  - **3** copies de vos données\n  - **2** supports/technologies différents\n  - **1** copie hors site\n  - **1** copie **immuable (WORM)** ou **hors ligne (air-gapped)** impossible à chiffrer même avec des droits admin\n  - **0** erreur vérifiée lors de tests automatisés de restauration.\n- **Indicateurs PRA / PCA** :\n  - **RPO (Recovery Point Objective)** : perte maximale de données tolérée (ex. 15 min).\n  - **RTO (Recovery Time Objective)** : durée maximale d’interruption tolérée avant reprise (ex. 2 h).\n- **Ne jamais payer la rançon** : cela ne garantit pas la clé de déchiffrement et finance le groupe criminel.',
    illustration: {
      title: 'Stratégie anti-ransomware 3-2-1-1-0',
      kind: 'flow',
      steps: [
        { label: '3 copies / 2 supports', detail: 'Production + stockage secondaire distinct.', accent: 'cyan' },
        { label: '1 hors site', detail: 'Protection contre incendie, vol ou panne datacenter.', accent: 'violet' },
        { label: '1 immuable / air-gap', detail: 'Verrouillage WORM indéchiffrable même en cas de compromission AD.', accent: 'amber' },
        { label: '0 erreur testée', detail: 'Restaurations à blanc régulières validant RTO & RPO.', accent: 'emerald' },
      ],
      takeaway: 'Une sauvegarde jamais testée en restauration n’est pas une sauvegarde, c’est un pari.',
    },
    followUps: [
      'Quelle différence entre RTO et RPO ?',
      'Quelles sont les phases de réponse à incident ?',
      'Comment protéger la messagerie avec SPF, DKIM et DMARC ?',
    ],
  },
  {
    id: 'cyber-mfa-phishing-email',
    domain: 'cyber',
    title: 'MFA, FIDO2/Passkeys, Phishing & SPF/DKIM/DMARC',
    keywords: ['mfa', '2fa', 'totp', 'fido2', 'webauthn', 'passkey', 'passkeys', 'phishing', 'hameconnage', 'aitm', 'spf', 'dkim', 'dmarc', 'bimi', 'mta-sts', 'sms'],
    answer:
      'L’hameçonnage (**phishing**) reste le vecteur d’entrée numéro un en entreprise. On le bloque simultanément côté **identité** et côté **messagerie** :\n\n- **Hiérarchie MFA** :\n  - Faible : code SMS (vulnérable au SIM-swapping et aux faux portails).\n  - Bon : application TOTP / push avec *number matching*.\n  - **Résistant au phishing (recommandé)** : **FIDO2 / WebAuthn / Passkeys** qui lient cryptographiquement la réponse au vrai nom de domaine (bloque les proxys AiTM).\n- **Triade de sécurité e-mail** :\n  - **SPF (TXT)** : liste les adresses IP/serveurs autorisés à envoyer pour votre domaine.\n  - **DKIM (TXT)** : ajoute une signature cryptographique prouvant l’intégrité du message.\n  - **DMARC (`_dmarc`)** : exige l’alignement SPF/DKIM et fixe la politique (`none` → `quarantine` → `reject`) avec rapports quotidiens.',
    illustration: {
      title: 'Défense contre le phishing & l’usurpation',
      kind: 'layers',
      steps: [
        { label: 'SPF', detail: 'Vérifie que l’IP expéditrice est autorisée par le domaine.', accent: 'cyan' },
        { label: 'DKIM', detail: 'Vérifie la signature cryptographique de l’e-mail.', accent: 'violet' },
        { label: 'DMARC p=reject', detail: 'Rejette les faux expéditeurs et remonte des rapports.', accent: 'amber' },
        { label: 'FIDO2 / Passkeys', detail: 'Bloque les faux portails même si l’utilisateur clique.', accent: 'emerald' },
      ],
      takeaway: 'Déploie DMARC progressivement (none → quarantine → reject) tout en généralisant les Passkeys/FIDO2.',
    },
    followUps: [
      'Explique OAuth2, OpenID Connect et SAML 2.0',
      'Qu’est-ce que le modèle Zero Trust ?',
      'Comment sécuriser Exchange et Microsoft 365 ?',
    ],
  },
  {
    id: 'cyber-classic-crypto',
    domain: 'cyber',
    title: 'Cryptographie classique : AES, RSA, ECC, SHA-256 & Argon2',
    keywords: ['cryptographie', 'chiffrement', 'aes', 'aes-256', 'gcm', 'chacha20', 'rsa', 'ecc', 'ecdsa', 'ed25519', 'ecdhe', 'sha-256', 'sha256', 'hachage', 'hash', 'bcrypt', 'argon2', 'sel', 'salt', 'hmac', 'symetrique', 'asymetrique'],
    answer:
      'La cryptographie moderne combine trois briques complémentaires (ne jamais inventer son propre algorithme !) :\n\n- **Chiffrement symétrique** (une seule clé partagée, ultra-rapide pour les données massives) : **AES-256-GCM** et **ChaCha20-Poly1305** (chiffrement authentifié).\n- **Chiffrement asymétrique & signatures** (paire clé publique / clé privée) : **RSA-2048/4096**, **ECC (ECDSA, Ed25519, ECDHE)** — servent à échanger une clé de session ou signer des certificats/fichiers.\n- **Fonctions de hachage** (empreinte irréversible à taille fixe) : **SHA-256 / SHA-3** pour l’intégrité ; **HMAC** pour authentifier un message avec clé.\n- **Mots de passe** : jamais en clair ni en MD5/SHA-256 brut ! Utilise **Argon2id** (ou **bcrypt/scrypt**) avec un **sel unique aléatoire** par utilisateur.',
    illustration: {
      title: 'Choisir la bonne brique cryptographique',
      kind: 'comparison',
      steps: [
        { label: 'Données massives', detail: 'AES-256-GCM ou ChaCha20-Poly1305 (symétrique rapide).', accent: 'cyan' },
        { label: 'Identité & échanges', detail: 'RSA / ECDHE / Ed25519 (asymétrique, clés publiques).', accent: 'violet' },
        { label: 'Intégrité fichier', detail: 'SHA-256 / SHA-3 / HMAC (empreinte vérifiable).', accent: 'amber' },
        { label: 'Mots de passe', detail: 'Argon2id + sel aléatoire (résistant au cassage GPU).', accent: 'emerald' },
      ],
      takeaway: 'On chiffre les données en symétrique (AES-GCM) et on protège l’échange de clé avec l’asymétrique.',
    },
    followUps: [
      'Comment fonctionne une PKI et un certificat X.509 ?',
      'Explique TLS 1.3 et HTTPS',
      'Quelles différences entre encodage, chiffrement et hachage ?',
    ],
  },
  {
    id: 'cyber-ir-pentest-gov',
    domain: 'cyber',
    title: 'Réponse à incident, Pentest, MITRE ATT&CK, CVSS & ISO 27001 / NIS2',
    keywords: ['incident', 'ir', 'forensique', 'pentest', 'red team', 'blue team', 'purple team', 'mitre', 'att&ck', 'cve', 'cvss', 'patch', 'iso 27001', 'nis2', 'rgpd', 'cnil', 'anssi', 'cis', 'gouvernance', 'grc'],
    answer:
      'La sécurité opérationnelle et réglementaire s’appuie sur des méthodes éprouvées :\n\n- **Cycle de réponse à incident** : 1) Préparation → 2) Détection & triage → 3) **Confinement** (isoler sans éteindre brutalement pour garder la RAM forensique) → 4) Éradication → 5) Restauration saine → 6) Retour d’expérience (*post-mortem*).\n- **Tests offensifs** : **Red Team** (simulation réelle), **Blue Team** (défense/SOC), **Purple Team** (coopération continue) guidés par la matrice **MITRE ATT&CK**.\n- **Vulnérabilités** : identifiant unique **CVE**, gravité **CVSS** (0 à 10) complétée par le contexte d’exposition réelle (KEV/EPSS).\n- **Conformité** : **RGPD** (notification **CNIL sous 72 h** en cas de violation à risque), **ISO 27001** (SMSI), **NIS2** (exigences cyber européennes étendues) et guides **ANSSI / CIS Controls**.',
    illustration: {
      title: 'Cycle de réponse à incident (PICERL)',
      kind: 'flow',
      steps: [
        { label: 'Détection & Triage', detail: 'Qualifier la portée, préserver les preuves (RAM/logs).', accent: 'cyan' },
        { label: 'Confinement', detail: 'Isoler les hôtes/comptes compromis pour stopper la propagation.', accent: 'amber' },
        { label: 'Éradication', detail: 'Supprimer la persistance, corriger la faille CVE, réinitialiser les clés.', accent: 'violet' },
        { label: 'Reprise & Bilan', detail: 'Restaurer sur base saine, notifier (72h RGPD) et durcir.', accent: 'emerald' },
      ],
      takeaway: 'Coupe la propagation d’abord, mais garde les journaux et la mémoire pour comprendre comment l’attaquant est entré.',
    },
    followUps: [
      'Explique la sauvegarde immuable 3-2-1-1-0',
      'Quelles sont les failles OWASP Top 10 ?',
      'Qu’est-ce que le Zero Trust ?',
    ],
  },

  // ── 3. CLOUD & DEVOPS ──────────────────────────────────────────────────
  {
    id: 'cloud-models-providers',
    domain: 'cloud',
    title: 'Cloud : IaaS / PaaS / SaaS, AWS / Azure / GCP & responsabilité partagée',
    keywords: ['cloud', 'iaas', 'paas', 'saas', 'aws', 'azure', 'gcp', 'google cloud', 'vpc', 'region', 'az', 'responsabilite partagee', 'hybride', 'multicloud', 'finops', 'serverless', 'lambda'],
    answer:
      'Le cloud public (**AWS**, **Azure**, **GCP**) propose trois grands niveaux d’abstraction :\n\n- **IaaS** (VM, disques, réseaux VPC/VNet) : tu gères OS, correctifs, middleware et application (ex. EC2, Azure VM, Compute Engine).\n- **PaaS / Serverless** (plateformes managées, conteneurs managés, fonctions Lambda/Cloud Run) : le fournisseur gère l’OS et le scaling ; tu ne livres que ton code.\n- **SaaS** (Microsoft 365, Google Workspace, Salesforce) : tu gères principalement **tes données, tes identités et tes droits d’accès**.\n- **Responsabilité partagée** : le cloud sécurise *DU* cloud (datacenters, matériel, hyperviseur) ; **tu** sécurises ce qui est *DANS* le cloud (MFA, chiffrement, IAM, buckets non publics).\n- **FinOps** : étiquetage (tags), arrêt des environnements hors horaires, instances réservées et autoscaling.',
    illustration: {
      title: 'Partage de responsabilité Cloud',
      kind: 'comparison',
      steps: [
        { label: 'IaaS', detail: 'Client : OS + Patchs + App + Data · Cloud : Physique + Hyperviseur.', accent: 'amber' },
        { label: 'PaaS / Serverless', detail: 'Client : Code + Config + Data · Cloud : OS + Runtime + Scaling.', accent: 'violet' },
        { label: 'SaaS', detail: 'Client : Identités (MFA) + Droits + Data · Cloud : Tout le reste.', accent: 'emerald' },
      ],
      takeaway: 'En IaaS comme en SaaS, la protection des comptes administrateurs et des données reste toujours TA responsabilité.',
    },
    followUps: [
      'Quelle différence entre Docker et Kubernetes ?',
      'Explique Terraform, l’IaC et GitOps',
      'Qu’est-ce que l’observabilité (SLI/SLO/SLA) ?',
    ],
  },
  {
    id: 'cloud-docker-k8s',
    domain: 'cloud',
    title: 'Docker vs Kubernetes (Pods, Deployments, Services & Ingress)',
    keywords: ['docker', 'conteneur', 'conteneurs', 'container', 'image', 'dockerfile', 'compose', 'kubernetes', 'k8s', 'pod', 'deployment', 'service', 'ingress', 'helm', 'hpa', 'namespace', 'etcd', 'kubelet'],
    answer:
      '**Docker** et **Kubernetes** sont complémentaires — l’un construit et lance des conteneurs, l’autre les orchestre à grande échelle.\n\n- **Docker** : emballe une application et ses dépendances dans une image légère (partage le noyau Linux de l’hôte via *namespaces* et *cgroups*). Bonnes pratiques : images minimales (`alpine`/`distroless`), **multi-stage build**, exécution en utilisateur **non-root**.\n- **Kubernetes (K8s)** : orchestre un cluster de nœuds :\n  - **Control Plane** : `API Server`, `etcd` (état), `Scheduler`, `Controller Manager`.\n  - **Worker Node** : `kubelet`, `kube-proxy`, runtime `containerd`.\n  - **Objets clés** : **Pod** (plus petite unité), **Deployment** (réplicas & mises à jour sans coupure), **Service** (IP interne stable), **Ingress** (routage HTTP/TLS externe), **HPA** (autoscaling) et **Secret/ConfigMap**.',
    illustration: {
      title: 'Architecture simplifiée Kubernetes',
      kind: 'layers',
      steps: [
        { label: 'Control Plane', detail: 'API Server, Scheduler, Controllers et base d’état etcd.', accent: 'cyan' },
        { label: 'Ingress / Service', detail: 'Routage externe TLS et IP virtuelle stable vers les pods.', accent: 'violet' },
        { label: 'Deployment & HPA', detail: 'Gère le nombre de copies, rolling updates et auto-healing.', accent: 'amber' },
        { label: 'Pods (Conteneurs)', detail: 'Images Docker isolées tournant sur les Worker Nodes.', accent: 'emerald' },
      ],
      takeaway: 'Docker crée la brique ; Kubernetes gère la ville entière (redémarrages, charge, déploiements sans coupure).',
    },
    followUps: [
      'Explique CI/CD, GitOps et Terraform (IaC)',
      'Quelle différence entre VM et conteneur ?',
      'Comment sécuriser un cluster Kubernetes ?',
    ],
  },
  {
    id: 'cloud-iac-cicd-obs',
    domain: 'cloud',
    title: 'IaC (Terraform/Ansible), CI/CD, GitOps & Observabilité (SRE)',
    keywords: ['iac', 'terraform', 'opentofu', 'ansible', 'cicd', 'ci/cd', 'pipeline', 'github actions', 'gitlab ci', 'gitops', 'argocd', 'observabilite', 'prometheus', 'grafana', 'opentelemetry', 'elk', 'loki', 'sre', 'sli', 'slo', 'sla'],
    answer:
      'L’ingénierie plateforme moderne repose sur l’automatisation reproductible et la visibilité continue :\n\n- **IaC (Infrastructure as Code)** :\n  - **Terraform / OpenTofu** (déclaratif, fichier d’état `tfstate`) crée VPC, VM, clusters et DNS.\n  - **Ansible** (sans agent via SSH) configure les systèmes et déploie les services.\n- **CI/CD & GitOps** : la **CI** compile, teste et scanne automatiquement chaque Pull Request ; la **CD** déploie (canary, blue/green). En **GitOps (ArgoCD/Flux)**, le dépôt Git est la source unique de vérité synchronisée en continu.\n- **Observabilité (3 piliers)** : **Métriques** (Prometheus/Grafana), **Logs structurés** (Loki/ELK) et **Traces distribuées** (OpenTelemetry/Jaeger).\n- **SRE** : **SLI** (mesure réelle), **SLO** (objectif interne, ex. 99,9 %), **SLA** (contrat client avec pénalités).',
    illustration: {
      title: 'Chaîne DevOps & GitOps moderne',
      kind: 'flow',
      steps: [
        { label: 'Git + CI', detail: 'Tests, lint, scan sécurité SAST/dépendances et build image.', accent: 'cyan' },
        { label: 'Terraform / Ansible', detail: 'Infrastructure cloud déclarative et configuration reproductible.', accent: 'violet' },
        { label: 'CD / GitOps', detail: 'ArgoCD synchronise automatiquement (blue/green, canary).', accent: 'amber' },
        { label: 'Observabilité', detail: 'Métriques + Logs + Traces pilotant les SLO.', accent: 'emerald' },
      ],
      takeaway: 'Si une infrastructure n’est pas dans Git, elle dérivera inévitablement au fil des interventions manuelles.',
    },
    followUps: [
      'Explique les workflows Git (merge, rebase, PR)',
      'Quelle différence entre microservices et monolithe ?',
      'Explique Kafka, RabbitMQ et event-driven',
    ],
  },

  // ── 4. SYSTÈMES, IDENTITÉS & STOCKAGE ───────────────────────────────────
  {
    id: 'sys-linux-core',
    domain: 'systemes',
    title: 'Administration Linux : arborescence, POSIX, systemd, SSH & dépannage',
    keywords: ['linux', 'ubuntu', 'debian', 'rhel', 'centos', 'bash', 'shell', 'chmod', 'chown', 'posix', 'systemd', 'systemctl', 'journalctl', 'ssh', 'cron', 'grep', 'awk', 'sed', 'ps', 'top', 'htop', 'df', 'du', 'lvm', 'nftables', 'iptables', 'sudo', 'root'],
    answer:
      'Linux administre la majorité des serveurs, conteneurs et équipements réseau :\n\n- **Arborescence clé** : `/etc` (configs), `/var/log` (journaux), `/home` (utilisateurs), `/usr/bin` (programmes), `/tmp` (temporaire), `/proc` & `/sys` (informations noyau virtuelles).\n- **Permissions POSIX (`r=4, w=2, x=1`)** : `chmod 750` donne `rwx` au propriétaire, `r-x` au groupe, rien aux autres. `chown user:group` change le propriétaire.\n- **Services & Logs** : `systemctl status|restart|enable <svc>` et `journalctl -u <svc> -f`.\n- **Commandes réflexes de diagnostic** : `ss -tulpn` (ports ouverts), `ip a` / `ip r`, `df -h` (disques pleins), `free -h` (RAM), `htop` / `ps aux`, `dmesg -T`, `grep -rn`, `curl -v`, `dig`.\n- **Durcissement SSH** : désactiver `PermitRootLogin`, imposer les clés **Ed25519**, pare-feu `nftables`/`ufw` et `fail2ban`.',
    illustration: {
      title: 'Méthode de dépannage serveur Linux',
      kind: 'flow',
      steps: [
        { label: 'Ressources', detail: 'uptime, free -h, df -h (détecte saturation CPU/RAM/disque).', accent: 'cyan' },
        { label: 'Service', detail: 'systemctl status + journalctl -xeu <service>.', accent: 'violet' },
        { label: 'Réseau & Ports', detail: 'ip a, ip r, ss -tulpn, dig et curl -v.', accent: 'amber' },
        { label: 'Droits & Logs', detail: 'ls -la, chmod/chown, SELinux/AppArmor et /var/log.', accent: 'emerald' },
      ],
      takeaway: 'En production Linux, un disque plein à 100 % ou un fichier de logs géant explique très souvent un crash subit.',
    },
    followUps: [
      'Quelle différence entre VMware, KVM et Proxmox ?',
      'Explique RAID, SAN, NAS, NVMe et ZFS',
      'Comment joindre un serveur Linux à Active Directory ?',
    ],
  },
  {
    id: 'sys-windows-ad',
    domain: 'systemes',
    title: 'Windows Server, Active Directory, Kerberos, GPO & PowerShell',
    keywords: ['windows', 'windows server', 'active directory', 'ad', 'ad ds', 'kerberos', 'tgt', 'ntlm', 'ldap', 'ldaps', 'gpo', 'fsmo', 'pdc', 'kcc', 'ou', 'foret', 'domaine', 'powershell', 'sfc', 'dism', 'ntfs', 'bitlocker', 'eventvwr', 'gpupdate', 'laps'],
    answer:
      '**Active Directory (AD DS)** centralise comptes, ordinateurs, stratégies et authentification en environnement Microsoft :\n\n- **Structure logique** : **Forêt** (frontière de sécurité et schéma) → **Domaine** → **Unités d’organisation (OU)** (délégation & **GPO**). Les **Sites** représentent la topologie réseau physique.\n- **Authentification Kerberos (`88`)** : basé sur des tickets (**TGT → TGS**), bien plus sûr que **NTLM**. Attention : exige une synchronisation horaire **NTP** stricte (< **5 min** d’écart !).\n- **5 rôles FSMO** : *Forêt* (Schema Master, Domain Naming Master) ; *Domaine* (PDC Emulator = source de temps, RID Master, Infrastructure Master).\n- **Maintenance & Durcissement** : `gpupdate /force`, `gpresult /r`, `dcdiag`, `repadmin /replsummary`, `sfc /scannow`, `DISM`, **BitLocker + TPM**, **LAPS** (mots de passe admin locaux uniques) et **LDAPS (636)**.',
    illustration: {
      title: 'Ouverture de session Active Directory',
      kind: 'flow',
      steps: [
        { label: 'Découverte DNS SRV', detail: 'Le poste localise un contrôleur de domaine (DC) via DNS.', accent: 'cyan' },
        { label: 'Ticket TGT (Kerberos)', detail: 'Le KDC vérifie les identifiants et émet un TGT chiffré.', accent: 'violet' },
        { label: 'Ticket de service', detail: 'Accès aux partages SMB, Exchange ou intranets sans renvoyer le mot de passe.', accent: 'amber' },
        { label: 'Application des GPO', detail: 'Stratégies LSDOU (Local → Site → Domaine → OU).', accent: 'emerald' },
      ],
      takeaway: 'En Active Directory, le DNS et l’heure NTP (PDC Emulator) sont absolument vitales pour Kerberos.',
    },
    followUps: [
      'Explique Entra ID, OAuth2, OIDC et SAML 2.0',
      'Comment fonctionne une PKI (X.509, Root CA, OCSP) ?',
      'Comment sécuriser Exchange et les e-mails ?',
    ],
  },
  {
    id: 'sys-iam-oauth-oidc-saml',
    domain: 'systemes',
    title: 'Identités Cloud : Entra ID, SSO, SAML 2.0, OAuth 2.0 & OIDC',
    keywords: ['entra', 'entra id', 'azure ad', 'sso', 'saml', 'oauth', 'oauth2', 'oidc', 'openid', 'scim', 'conditional access', 'intune', 'mdm', 'mam', 'pkce', 'idp', 'sp'],
    answer:
      'L’identité moderne unifie les applications SaaS, mobiles et cloud autour de protocoles standards :\n\n- **SAML 2.0** (XML) : grand classique du **SSO d’entreprise**. L’IdP (Entra ID, Okta, Keycloak) authentifie l’utilisateur et transmet une *assertion signée* au fournisseur de service (SP).\n- **OAuth 2.0** (JSON / HTTPS) : protocole d’**autorisation** déléguée par jetons (*Access Token*). Utilise toujours le flux *Authorization Code + **PKCE*** pour les applications web/mobiles.\n- **OpenID Connect (OIDC)** : couche d’**authentification** bâtie par-dessus OAuth 2.0 qui ajoute l’**ID Token (JWT)**.\n- **SCIM** : provisionne et désactive automatiquement les comptes dans les applications SaaS.\n- **Conditional Access & Intune (MDM)** : exige un poste conforme + MFA fort selon le risque, la localisation et l’application.',
    illustration: {
      title: 'SAML vs OAuth 2.0 vs OIDC',
      kind: 'comparison',
      steps: [
        { label: 'SAML 2.0', detail: 'SSO web d’entreprise via assertions XML signées (IdP → SP).', accent: 'cyan' },
        { label: 'OAuth 2.0 (+ PKCE)', detail: 'Délégation d’autorisations API via Access Tokens.', accent: 'violet' },
        { label: 'OpenID Connect', detail: 'Authentification moderne ajoutant un ID Token JWT.', accent: 'emerald' },
      ],
      takeaway: 'Retiens : OAuth 2.0 = que peux-tu faire ? · OIDC = qui es-tu ? · SCIM = création/suppression automatique des comptes.',
    },
    followUps: [
      'Explique JWT, cookies HttpOnly, CORS et CSP',
      'Explique MFA, FIDO2 et Passkeys',
      'Comment fonctionne Active Directory et Kerberos ?',
    ],
  },
  {
    id: 'sys-pki-x509',
    domain: 'systemes',
    title: 'PKI classique : certificats X.509, CA, CSR, CRL, OCSP & mTLS',
    keywords: ['pki', 'x509', 'x.509', 'certificat', 'certificats', 'ca', 'root ca', 'sub ca', 'csr', 'crl', 'ocsp', 'cdp', 'aia', 'san', 'mtls', 'acme', 'lets encrypt', 'letsencrypt', 'hsm', 'pem', 'pfx'],
    answer:
      'Une **PKI (Infrastructure à Clés Publiques)** permet de vérifier l’identité d’un serveur, d’un poste ou d’un utilisateur grâce à la confiance hiérarchique :\n\n- **Chaîne de confiance** : **Root CA** (souvent hors ligne pour protection maximale) → **Sub/Issuing CA** → **Certificat feuille** (contient clé publique + identité dans le champ **SAN**, *Subject Alternative Name*).\n- **Règle d’or CSR** : la **clé privée** ne quitte **jamais** le serveur qui la génère ; seule la **CSR** (clé publique + demande) est transmise à la CA.\n- **Révocation** : **CRL** (liste publiée périodiquement via CDP) ou **OCSP / OCSP Stapling** (statut en temps réel).\n- **Usages avancés** : **mTLS** (client et serveur s’authentifient mutuellement) et **ACME (Let’s Encrypt)** qui automatise le renouvellement de certificats courts.',
    illustration: {
      title: 'Cycle de vie d’un certificat X.509',
      kind: 'flow',
      steps: [
        { label: 'Clés + CSR', detail: 'La clé privée reste secrète ; on envoie la CSR publique.', accent: 'cyan' },
        { label: 'Signature CA', detail: 'La Sub CA signe le certificat avec son champ SAN exact.', accent: 'violet' },
        { label: 'Installation & Chaîne', detail: 'Déploiement + intermédiaire (format PEM ou PFX protégé).', accent: 'amber' },
        { label: 'Révocation / Rotation', detail: 'Vérification CRL/OCSP et renouvellement auto via ACME.', accent: 'emerald' },
      ],
      takeaway: 'Automatise le renouvellement (ACME) : les certificats expirés restent une cause majeure de pannes critiques.',
    },
    followUps: [
      'Explique TLS 1.3 et HTTPS',
      'Explique AES, RSA, ECC et SHA-256',
      'Comment protéger une clé privée avec un HSM ou TPM ?',
    ],
  },
  {
    id: 'sys-virtualisation-storage',
    domain: 'systemes',
    title: 'Virtualisation (VMware, KVM, Proxmox) & Stockage (RAID, SAN, NAS, ZFS)',
    keywords: ['virtualisation', 'hyperviseur', 'vmware', 'esxi', 'vsphere', 'hyper-v', 'proxmox', 'kvm', 'qemu', 'vm', 'snapshot', 'raid', 'raid0', 'raid1', 'raid5', 'raid6', 'raid10', 'san', 'nas', 'iscsi', 'nfs', 'smb', 'zfs', 's3', 'objet'],
    answer:
      'Les datacenters virtualisent calcul et stockage pour optimiser la résilience et le coût :\n\n- **Hyperviseurs de type 1 (bare-metal)** : **VMware ESXi**, **Hyper-V**, **KVM / Proxmox** tournent directement sur le matériel et isolent des VM complètes (chacune avec son propre noyau OS, contrairement aux conteneurs).\n- **Attention aux snapshots** : un snapshot n’est **pas** une sauvegarde ! Il sert juste à revenir en arrière quelques heures avant une mise à jour.\n- **Types de stockage** : **Bloc / SAN** (Fibre Channel, iSCSI — très rapide pour VM/BDD), **Fichier / NAS** (SMB, NFS), **Objet** (S3 — massif, scalable, idéal archives/immuabilité).\n- **Niveaux RAID** : **RAID 0** (rapide, 0 tolérance), **RAID 1** (miroir, -50 %), **RAID 5** (1 disque perdu, reconstruction risquée sur gros disques), **RAID 6** (2 disques perdus), **RAID 10** (vitesse + sécurité). **ZFS** ajoute checksums anti-corruption et réplication native.',
    illustration: {
      title: 'Comparer Bloc, Fichier & Objet',
      kind: 'comparison',
      steps: [
        { label: 'Bloc (SAN / iSCSI)', detail: 'Disques virtuels très faible latence pour VM & bases SQL.', accent: 'cyan' },
        { label: 'Fichier (NAS / SMB / NFS)', detail: 'Arborescence partagée entre utilisateurs ou serveurs.', accent: 'violet' },
        { label: 'Objet (S3)', detail: 'Buckets HTTP massifs, métadonnées et mode immuable WORM.', accent: 'emerald' },
      ],
      takeaway: 'Le RAID protège contre une panne disque — jamais contre une suppression humaine ou un ransomware !',
    },
    followUps: [
      'Quelle différence entre VM et conteneur Docker ?',
      'Explique la sauvegarde 3-2-1-1-0',
      'Explique NVMe, SSD et datacenter Tier I-IV',
    ],
  },
  {
    id: 'sys-collab-m365-gws',
    domain: 'systemes',
    title: 'Microsoft 365 (Exchange, Teams, SharePoint) & Google Workspace',
    keywords: ['microsoft 365', 'm365', 'o365', 'office', 'exchange', 'dag', 'autodiscover', 'mapi', 'teams', 'direct routing', 'sharepoint', 'onedrive', 'purview', 'google workspace', 'gws', 'gmail', 'drive', 'gcds', 'vault', 'dlp'],
    answer:
      'Les suites collaboratives gèrent messagerie, fichiers, visioconférence et gouvernance :\n\n- **Exchange** : bases haute disponibilité (**DAG**), **Autodiscover** (auto-config Outlook), **MAPI/HTTP** et hygiène **SPF/DKIM/DMARC**.\n- **Microsoft Teams** : fichiers d’un canal standard stockés dans **SharePoint** ; fichiers d’un chat 1-à-1 dans **OneDrive**. **Direct Routing** relie Teams Phone à un opérateur PSTN via un **SBC**. Flux média sur **UDP 3478–3481** (sans proxy SSL !).\n- **Google Workspace** : **Drives partagés** appartenant à l’organisation (pas à un employé), **GCDS** (synchro AD → Google), **SSO SAML**, **Google Vault** (conservation légale / eDiscovery) et règles **DLP**.\n- **Conformité** : rétention, classification de sensibilité et DLP empêchent la fuite de données (CB, contrats, mots de passe).',
    illustration: {
      title: 'Stockage & Flux collaboratifs',
      kind: 'comparison',
      steps: [
        { label: 'Teams Canaux / Chats', detail: 'Canaux → SharePoint · Chats privés → OneDrive de l’émetteur.', accent: 'cyan' },
        { label: 'Google Workspace', detail: 'Drives partagés d’équipe + synchro GCDS + Vault légal.', accent: 'violet' },
        { label: 'Gouvernance DLP', detail: 'Blocage automatique des fuites de données sensibles.', accent: 'emerald' },
      ],
      takeaway: 'Pour la qualité audio/vidéo (Teams, Meet, Webex), fais toujours contourner le proxy et le déchiffrement SSL.',
    },
    followUps: [
      'Explique SPF, DKIM et DMARC',
      'Explique SAML 2.0, OAuth2 et SCIM',
      'Comment fonctionne SIP et la VoIP ?',
    ],
  },

  // ── 5. DÉVELOPPEMENT, API & ARCHITECTURE ───────────────────────────────
  {
    id: 'dev-git-workflows',
    domain: 'dev',
    title: 'Git : commits, branches, merge vs rebase, cherry-pick & conflits',
    keywords: ['git', 'github', 'gitlab', 'commit', 'branch', 'branche', 'merge', 'rebase', 'cherry-pick', 'stash', 'reset', 'revert', 'pull request', 'pr', 'conflit', 'tag', 'semver'],
    answer:
      '**Git** est un gestionnaire de versions distribué basé sur un graphe de commits immuables :\n\n- **Commandes du quotidien** : `git status`, `git switch -c feat/...`, `git add -p`, `git commit`, `git fetch`, `git pull --rebase`, `git stash`.\n- **Merge vs Rebase** :\n  - **`merge`** préserve l’historique exact (crée un commit de fusion).\n  - **`rebase`** réapplique tes commits au sommet d’une branche cible pour un historique linéaire propre. **Règle d’or** : ne rebase **jamais** une branche partagée (`main`).\n- **Corriger une erreur** : `git revert` annule proprement en créant un nouveau commit (sûr en équipe) ; `git reset --hard` réécrit l’historique local (à manier avec précaution).\n- **Versionnement sémantique (SemVer)** : `MAJEUR.MINEUR.PATCH` (ex. `2.4.1`).',
    illustration: {
      title: 'Cycle Git en équipe',
      kind: 'flow',
      steps: [
        { label: 'Branche dédiée', detail: 'git switch -c feat/login depuis main à jour.', accent: 'cyan' },
        { label: 'Commits atomiques', detail: 'Petits changements cohérents avec messages clairs.', accent: 'violet' },
        { label: 'Pull Request & CI', detail: 'Revue de code par les pairs + tests automatiques.', accent: 'amber' },
        { label: 'Merge & Tag SemVer', detail: 'Intégration sur main et déploiement reproductible.', accent: 'emerald' },
      ],
      takeaway: 'En équipe, préfère toujours git revert à git push --force sur les branches principales.',
    },
    followUps: [
      'Explique CI/CD, GitOps et les tests automatisés',
      'Explique REST, GraphQL, gRPC et WebSockets',
      'Explique les principes SOLID et Clean Architecture',
    ],
  },
  {
    id: 'dev-api-styles',
    domain: 'dev',
    title: 'API modernes : REST, GraphQL, gRPC, WebSockets & SSE',
    keywords: ['api', 'rest', 'restful', 'graphql', 'grpc', 'protobuf', 'websocket', 'websockets', 'sse', 'webhook', 'openapi', 'swagger', 'json', 'crud', 'idempotence', 'pagination', 'rate limit'],
    answer:
      'Choisir le bon style d’API dépend du besoin client, de la latence et du format des échanges :\n\n- **REST (HTTP + JSON)** : le plus universel, ressources nommées (`/users/42`), verbes **GET / POST / PUT / PATCH / DELETE**, documenté via **OpenAPI/Swagger**. `GET`, `PUT` et `DELETE` doivent être **idempotents**.\n- **GraphQL** : un seul endpoint où le client demande **exactement les champs voulus** (évite l’*over-fetching*). Attention aux requêtes imbriquées coûteuses (`N+1`).\n- **gRPC (HTTP/2 + Protobuf binaire)** : typage fort, ultra-performant et bidirectionnel — idéal entre **microservices internes**.\n- **Temps réel** : **WebSockets** (bidirectionnel persistant, chat/jeux) · **SSE** (*Server-Sent Events*, flux serveur→client simple sur HTTP) · **Webhooks** (notifications serveur→serveur via POST).',
    illustration: {
      title: 'Choisir son protocole d’API',
      kind: 'comparison',
      steps: [
        { label: 'REST / OpenAPI', detail: 'Simple, cache HTTP natif, idéal API publiques & CRUD.', accent: 'cyan' },
        { label: 'GraphQL', detail: 'Requêtes flexibles côté UI web/mobile complexe.', accent: 'violet' },
        { label: 'gRPC (Protobuf)', detail: 'Très rapide et typé entre microservices internes.', accent: 'amber' },
        { label: 'WebSockets / SSE', detail: 'Mises à jour temps réel sans polling répétitif.', accent: 'emerald' },
      ],
      takeaway: 'Applique toujours pagination, timeouts, rate-limiting et versionnement (/v1/) dès le départ.',
    },
    followUps: [
      'Comment sécuriser une API (OWASP, JWT, CORS) ?',
      'Explique HTTP/2, HTTP/3 et les codes de statut',
      'Explique microservices, Kafka et RabbitMQ',
    ],
  },
  {
    id: 'dev-arch-solid',
    domain: 'dev',
    title: 'Architecture logicielle : SOLID, Clean Architecture, Monolithe & Microservices',
    keywords: ['solid', 'dry', 'kiss', 'yagni', 'clean architecture', 'hexagonale', 'mvc', 'design pattern', 'singleton', 'factory', 'observer', 'monolithe', 'microservices', 'kafka', 'rabbitmq', 'event-driven', 'cqrs', 'ddd'],
    answer:
      'Une bonne architecture permet de faire évoluer le code rapidement sans tout casser :\n\n- **Principes SOLID** : **S**ingle Responsibility · **O**pen/Closed · **L**iskov Substitution · **I**nterface Segregation · **D**ependency Inversion.\n- **Architecture Hexagonale / Clean** : isole la **logique métier** au centre, indépendante de la base de données, du framework web ou des API externes (grâce aux ports & adaptateurs).\n- **Monolithe modulaire vs Microservices** : démarre presque toujours par un **monolithe modulaire** (simple à tester/déployer). Ne passe aux **microservices** que lorsque plusieurs équipes doivent déployer et scaler indépendamment.\n- **Asynchrone (Event-Driven)** : **RabbitMQ** (file de tâches) et **Apache Kafka** (journal d’événements haute volumétrie) découplent les services.',
    illustration: {
      title: 'Couches d’une architecture hexagonale',
      kind: 'layers',
      steps: [
        { label: 'Domaine métier', detail: 'Règles pures sans dépendance vers HTTP ni SQL.', accent: 'emerald' },
        { label: 'Cas d’usage / Ports', detail: 'Interfaces décrivant ce que l’application sait faire.', accent: 'cyan' },
        { label: 'Adaptateurs', detail: 'Contrôleurs REST, dépôts PostgreSQL, consommateurs Kafka.', accent: 'violet' },
      ],
      takeaway: 'Évite la sur-ingénierie (YAGNI/KISS) : un monolithe bien découpé bat un microservices chaotique.',
    },
    followUps: [
      'Explique REST, GraphQL, gRPC et WebSockets',
      'Explique les tests unitaires, d’intégration et E2E',
      'Quelle différence entre SQL et NoSQL ?',
    ],
  },
  {
    id: 'dev-languages-web',
    domain: 'dev',
    title: 'Langages (TypeScript, Python, Go, Rust, Java) & Web sécurisé (JWT, CORS, CSP)',
    keywords: ['javascript', 'typescript', 'python', 'rust', 'go', 'golang', 'java', 'c#', 'csharp', 'react', 'html', 'css', 'jwt', 'cors', 'csp', 'cookie', 'httponly', 'samesite', 'event loop', 'async', 'await', 'core web vitals', 'accessibilite'],
    answer:
      'Chaque langage moderne excelle dans un domaine précis, avec un socle commun côté sécurité Web :\n\n- **Langages clés** : **TypeScript/JS** (web full-stack, event loop asynchrone), **Python** (scripting, data, automatisation), **Go** (cloud/CLI/réseau concurrent très rapide), **Rust** (sécurité mémoire sans garbage collector, systèmes), **Java / C#** (grands systèmes d’entreprise).\n- **Sécurité navigateur** :\n  - **Cookies `HttpOnly` + `Secure` + `SameSite`** : protègent les sessions contre le vol via XSS/CSRF.\n  - **JWT** : jeton signé (pas chiffré par défaut !) — garde-le court (5–15 min) + *Refresh Token* révocable.\n  - **CORS** : règle navigateur autorisant quelles origines lisent une API (ne remplace pas l’authentification !).\n  - **CSP** (*Content Security Policy*) : restreint les sources de scripts autorisées contre le XSS.',
    illustration: {
      title: 'Défenses navigateur modernes',
      kind: 'layers',
      steps: [
        { label: 'Cookies sécurisés', detail: 'HttpOnly (anti-JS), Secure (HTTPS), SameSite (anti-CSRF).', accent: 'cyan' },
        { label: 'JWT court', detail: 'Expiration courte + rotation de refresh token côté serveur.', accent: 'violet' },
        { label: 'CORS strict', detail: 'Liste d’origines exactes (jamais * avec credentials).', accent: 'amber' },
        { label: 'En-tête CSP', detail: 'Bloque l’exécution de scripts inline ou externes inconnus.', accent: 'emerald' },
      ],
      takeaway: 'Un JWT signé en HS256/RS256 est lisible par n’importe qui (Base64) : ne mets jamais de secret dedans.',
    },
    followUps: [
      'Explique les failles OWASP (XSS, CSRF, SQLi, IDOR)',
      'Explique les tests unitaires, d’intégration et E2E',
      'Explique OAuth 2.0 et OpenID Connect',
    ],
  },
  {
    id: 'dev-testing',
    domain: 'dev',
    title: 'Qualité logicielle : pyramide des tests, TDD, intégration & E2E',
    keywords: ['test', 'tests', 'unitaire', 'integration', 'e2e', 'tdd', 'bdd', 'mock', 'stub', 'coverage', 'couverture', 'playwright', 'cypress', 'jest', 'vitest', 'pytest', 'charge', 'k6'],
    answer:
      'La **pyramide des tests** équilibre vitesse d’exécution, fiabilité et coût de maintenance :\n\n- **Base – Tests unitaires (nombreux, rapides)** : isolent une fonction ou règle métier avec *Vitest / Jest / pytest*. S’exécutent en quelques millisecondes.\n- **Milieu – Tests d’intégration** : vérifient l’interaction réelle avec la base de données (ex. *Testcontainers*), les API ou les files de messages.\n- **Sommet – Tests End-to-End (E2E)** : simulent un vrai parcours utilisateur dans un navigateur (*Playwright / Cypress*).\n- **Tests de charge** : valident la tenue sous pics de trafic (*k6*, *Locust*).\n- **TDD (Test-Driven Development)** : cycle court **Rouge** (test échoue) → **Vert** (code minimal qui passe) → **Refactor** (nettoyage).',
    illustration: {
      title: 'Pyramide des tests automatisés',
      kind: 'layers',
      steps: [
        { label: 'E2E (Playwright)', detail: 'Peu nombreux, lents, valident les parcours critiques.', accent: 'amber' },
        { label: 'Intégration', detail: 'Vérifient API + BDD + services externes réels.', accent: 'violet' },
        { label: 'Unitaires (Base)', detail: 'Très rapides, ciblés sur la logique métier pure.', accent: 'emerald' },
      ],
      takeaway: 'Une bonne couverture (70–85 % sur le métier critique) protège les refactorings sans ralentir la CI.',
    },
    followUps: [
      'Explique CI/CD, GitOps et Terraform',
      'Explique Git (merge, rebase, revert)',
      'Explique SOLID et Clean Architecture',
    ],
  },

  // ── 6. BASES DE DONNÉES & DATA ─────────────────────────────────────────
  {
    id: 'data-sql-acid',
    domain: 'data',
    title: 'Bases SQL relationnelles : ACID, normalisation, index B-Tree & jointures',
    keywords: ['sql', 'postgresql', 'postgres', 'mysql', 'mariadb', 'sql server', 'oracle', 'sqlite', 'acid', 'transaction', 'index', 'b-tree', 'jointure', 'join', 'normalisation', 'cle primaire', 'cle etrangere', 'explain', 'n+1', 'deadlock'],
    answer:
      'Les SGBD relationnels (**PostgreSQL, MySQL, MariaDB, SQL Server, Oracle**) garantissent la cohérence stricte des données critiques :\n\n- **Propriétés ACID** : **A**tomicité (tout ou rien), **C**ohérence (contraintes respectées), **I**solation (transactions concurrentes propres), **D**urabilité (validé = écrit sur disque/WAL).\n- **Jointures clés** : `INNER JOIN` (correspondances des deux côtés), `LEFT JOIN` (tout à gauche + correspondances éventuelles), `FULL OUTER JOIN`.\n- **Performance & Index** : un index **B-Tree** accélère les recherches `WHERE/JOIN/ORDER BY` en `O(log n)` mais ralentit légèrement les écritures. Utilise **`EXPLAIN ANALYZE`** pour repérer les *Seq Scan* coûteux et le problème **`N+1`**.\n- **Normalisation** (1NF → 3NF) évite les doublons ; on dénormalise ponctuellement seulement pour des lectures massives.',
    illustration: {
      title: 'Optimiser une requête SQL lente',
      kind: 'flow',
      steps: [
        { label: 'Mesurer (EXPLAIN)', detail: 'Repérer Seq Scan, tris disque et jointures coûteuses.', accent: 'cyan' },
        { label: 'Indexer utilement', detail: 'Index B-Tree / composite aligné sur WHERE + ORDER BY.', accent: 'violet' },
        { label: 'Limiter le volume', detail: 'Colonnes ciblées (pas SELECT *), pagination par curseur.', accent: 'amber' },
        { label: 'Pool & Cache', detail: 'Pool de connexions (PgBouncer) + cache Redis si stable.', accent: 'emerald' },
      ],
      takeaway: 'Évite SELECT * et vérifie toujours le plan EXPLAIN ANALYZE avant d’ajouter des index au hasard.',
    },
    followUps: [
      'Quelle différence entre SQL et NoSQL (MongoDB, Redis, Neo4j) ?',
      'Explique réplication, sharding et théorème CAP',
      'Explique ETL, ELT, Data Warehouse et Lakehouse',
    ],
  },
  {
    id: 'data-nosql-cap',
    domain: 'data',
    title: 'NoSQL (MongoDB, Redis, Cassandra, Neo4j), réplication, sharding & CAP',
    keywords: ['nosql', 'mongodb', 'redis', 'cassandra', 'dynamodb', 'elasticsearch', 'neo4j', 'graphe', 'cle-valeur', 'document', 'colonne', 'cap', 'replication', 'sharding', 'partitionnement', 'pitr', 'cache', 'ttl'],
    answer:
      'Les bases **NoSQL** sacrifient parfois la rigidité relationnelle pour la vitesse, la flexibilité de schéma ou l’échelle horizontale :\n\n- **4 grandes familles** :\n  - **Document** (*MongoDB*) : objets JSON flexibles, idéal catalogues ou contenus.\n  - **Clé-Valeur en mémoire** (*Redis, Valkey*) : latence < 1 ms pour caches, sessions, verrous et compteurs.\n  - **Colonnes larges** (*Cassandra, ScyllaDB*) : écritures massives multi-régions (logs, IoT).\n  - **Graphe** (*Neo4j*) : relations profondes (réseaux sociaux, fraude, dépendances).\n- **Théorème CAP** : face à une coupure réseau (**P**), un système distribué choisit entre **C**ohérence stricte (donnée à jour ou erreur) et **D**isponibilité (**A**, répond toujours quitte à retarder la synchro).\n- **Mise à l’échelle** : **réplication** (copies de lecture/secours) vs **sharding** (découper les données entre plusieurs serveurs). **PITR** permet de restaurer à la seconde exacte.',
    illustration: {
      title: 'Choisir entre SQL et NoSQL',
      kind: 'comparison',
      steps: [
        { label: 'Relationnel (PostgreSQL)', detail: 'Transactions ACID, finances, ERP, relations structurées.', accent: 'cyan' },
        { label: 'Document (MongoDB)', detail: 'Schéma évolutif, agrégats JSON imbriqués.', accent: 'violet' },
        { label: 'Clé-Valeur (Redis)', detail: 'Cache ultra-rapide, sessions, files temps réel.', accent: 'amber' },
        { label: 'Graphe / Colonnes', detail: 'Liens complexes (Neo4j) ou très gros débit (Cassandra).', accent: 'emerald' },
      ],
      takeaway: 'En cas de doute, commence par PostgreSQL (qui gère aussi JSONB et recherche texte) et ajoute Redis pour le cache.',
    },
    followUps: [
      'Explique ACID, index B-Tree et EXPLAIN en SQL',
      'Explique ETL, ELT, Data Warehouse et Lakehouse',
      'Comment sauvegarder une base avec PITR ?',
    ],
  },
  {
    id: 'data-etl-warehouse',
    domain: 'data',
    title: 'Data Engineering : ETL vs ELT, Data Warehouse, Data Lake & Lakehouse',
    keywords: ['etl', 'elt', 'data warehouse', 'entrepot', 'data lake', 'lakehouse', 'oltp', 'olap', 'bi', 'dbt', 'airflow', 'parquet', 'iceberg', 'snowflake', 'bigquery', 'spark'],
    answer:
      'On sépare toujours les bases transactionnelles de production (**OLTP**) des plateformes d’analyse décisionnelle (**OLAP**) :\n\n- **ETL vs ELT** : **ETL** transforme les données *avant* chargement ; **ELT** charge d’abord brut dans le cloud puis transforme avec SQL/**dbt**.\n- **Data Warehouse** (*BigQuery, Snowflake, Redshift*) : données structurées, optimisées en **colonnes** pour des agrégations très rapides (BI/reporting).\n- **Data Lake** : stockage objet brut massif (S3/GCS) économique, parfois peu gouverné (*data swamp*).\n- **Lakehouse** (*Apache Iceberg / Delta Lake + Parquet*) : réunit le faible coût du Data Lake et la fiabilité ACID/time-travel du Warehouse.',
    illustration: {
      title: 'Pipeline Data moderne (ELT)',
      kind: 'flow',
      steps: [
        { label: 'Sources OLTP', detail: 'Bases applicatives, API SaaS, événements Kafka.', accent: 'cyan' },
        { label: 'Ingestion brute', detail: 'Chargement automatisé (Airflow/Fivetran) au format Parquet.', accent: 'violet' },
        { label: 'Transformation (dbt)', detail: 'Nettoyage, tests qualité et modèles métiers SQL.', accent: 'amber' },
        { label: 'BI & Tableaux de bord', detail: 'Requêtes analytiques OLAP ultra-rapides.', accent: 'emerald' },
      ],
      takeaway: 'Ne branche jamais un outil de BI lourd directement sur ta base de production OLTP.',
    },
    followUps: [
      'Quelle différence entre SQL et NoSQL ?',
      'Explique Kafka et l’architecture event-driven',
      'Explique la sauvegarde et la règle 3-2-1-1-0',
    ],
  },

  // ── 7. MATÉRIEL & DATACENTER ───────────────────────────────────────────
  {
    id: 'hw-cpu-ram-nvme',
    domain: 'materiel',
    title: 'Architecture matérielle : CPU (x86/ARM/RISC-V), RAM ECC, NVMe & Datacenter',
    keywords: ['cpu', 'processeur', 'x86', 'arm', 'risc-v', 'cache', 'l1', 'l2', 'l3', 'ram', 'ddr5', 'ecc', 'ssd', 'nvme', 'pcie', 'smart', 'gpu', 'datacenter', 'tier', 'pue', 'ups', 'onduleur', 'ipmi', 'idrac', 'ilo', 'kvm'],
    answer:
      'Les performances réelles d’un serveur dépendent de l’équilibre entre calcul, mémoire, stockage et alimentation :\n\n- **CPU** : **x86_64** (compatibilité universelle serveurs/PC) vs **ARM** (excellente efficacité énergétique cloud/mobile) vs **RISC-V** (jeu d’instructions ouvert). La hiérarchie **Cache L1 → L2 → L3 → RAM → NVMe** évite d’attendre les accès lents.\n- **RAM ECC** : mémoire à correction d’erreurs indispensable sur les serveurs pour éviter la corruption silencieuse de bits.\n- **Stockage NVMe (PCIe)** : remplace SATA avec des débits multi-Go/s et des files parallèles massives (surveille l’usure **SMART / TBW**).\n- **Datacenter & Gestion** : **Tier I à IV** (redondance électrique/climatisation jusqu’à 99,995 %), **PUE** (efficacité énergétique proche de `1.1–1.2`), onduleurs **UPS**, gestion hors bande **IPMI / iDRAC / iLO** (redémarrer un serveur même éteint).',
    illustration: {
      title: 'Hiérarchie mémoire & latences',
      kind: 'layers',
      steps: [
        { label: 'Cache CPU (L1/L2/L3)', detail: 'Ultra-rapide (~1 à 15 ns), quelques Ko à quelques Mo.', accent: 'emerald' },
        { label: 'RAM DDR5 ECC', detail: 'Rapide (~60–100 ns), correction d’erreurs serveur.', accent: 'cyan' },
        { label: 'SSD NVMe (PCIe)', detail: 'Persistant rapide (~20–100 µs), débits multi-Go/s.', accent: 'violet' },
        { label: 'HDD / Stockage archive', detail: 'Très haute capacité à faible coût (~5–10 ms).', accent: 'amber' },
      ],
      takeaway: 'En administration serveur, un réseau IPMI/iDRAC isolé dans un VLAN d’admin dédié est indispensable.',
    },
    followUps: [
      'Explique RAID 0/1/5/6/10 et ZFS',
      'Explique la virtualisation (VMware, KVM, Proxmox)',
      'Comment diagnostiquer un serveur Linux saturé ?',
    ],
  },
];

const STOP_WORDS = new Set([
  'le', 'la', 'les', 'un', 'une', 'des', 'du', 'de', 'd', 'l', 'et', 'ou', 'en', 'au', 'aux',
  'a', 'est', 'sont', 'pour', 'par', 'sur', 'dans', 'avec', 'sans', 'plus', 'moins', 'que', 'qui',
  'quoi', 'quel', 'quelle', 'quels', 'quelles', 'comment', 'pourquoi', 'quand', 'ce', 'cette',
  'ces', 'mon', 'ma', 'mes', 'ton', 'ta', 'tes', 'son', 'sa', 'ses', 'nous', 'vous', 'ils',
  'elles', 'je', 'tu', 'il', 'elle', 'on', 'se', 'ne', 'pas', 'me', 'te', 'explique', 'moi',
  'peux', 'peut', 'fais', 'fait', 'faire', 'cest', 'quest', 'difference', 'entre', 'tout', 'tous',
  'toutes', 'aussi', 'bien', 'tres', 'comme', 'vers', 'chez', 'etre', 'avoir', 'mais', 'donc',
  'car', 'ni', 'si', 'y', 'donne', 'parle', 'dis', 'savoir', 'marche', 'fonctionne', 'fonctionnent',
  'utiliser', 'sert', 'quoi',
]);

function tokenize(raw: string): string[] {
  const clean = normalizeText(raw);
  return clean
    .split(/[\s]+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
}

function mapTechToNexusDomain(tech: string): NexusDomain {
  const t = normalizeText(tech);
  if (/(cyber|sec|owasp|soc|siem|rgpd|crypto|waf|edr|mfa)/.test(t)) return 'cyber';
  if (/(cloud|cld|docker|k8s|ctn|devops|terraform|aws|azure|gcp|ci\/cd)/.test(t)) return 'cloud';
  if (/(ad|active|exc|pki|win|lin|gws|tms|workspace|teams|ldap|kerberos|powershell)/.test(t)) return 'systemes';
  if (/(sql|nosql|mongo|redis|postgres|mysql|data|etl|olap)/.test(t)) return 'data';
  if (/(git|api|rest|graphql|grpc|js|ts|python|rust|solid|test|dev)/.test(t)) return 'dev';
  if (/(cpu|ram|ssd|nvme|raid|hardware|gpu|datacenter|ipmi)/.test(t)) return 'materiel';
  return 'reseaux';
}

// Pre-filter shared local databases so NEXUS-9 NEVER leaks AI or quantum entries offline!
const FILTERED_GLOSSARY = Object.entries(GLOSSARY).filter(
  ([term, def]) => !isAiOrQuantumQuestion(term) && !isAiOrQuantumQuestion(def.slice(0, 120))
);

const FILTERED_QUESTIONS = QUESTIONS_DB.filter(
  (item) =>
    Boolean(item.e) &&
    !isAiOrQuantumQuestion(item.q) &&
    !isAiOrQuantumQuestion(item.tags ?? '')
);

const FILTERED_ARTICLES = FUTURE_TECH_ARTICLES.filter(
  (art) => !isAiOrQuantumQuestion(`${art.title} ${art.category}`)
);

export function queryNexusKnowledgeBase(
  rawQuestion: string,
  domainFilter: NexusDomain | 'all' = 'all'
): NexusSearchResult {
  const trimmed = rawQuestion.trim();

  // 1. Strict gate: NEVER answer AI or quantum questions on NEXUS-9!
  const restricted = detectRestrictedTopic(trimmed);
  if (restricted) {
    return buildRestrictedResult(restricted);
  }

  const normQ = normalizeText(trimmed);
  const tokens = tokenize(trimmed);

  // Friendly greeting / scope reminder
  if (/^(bonjour|salut|hello|coucou|bonsoir|hey|yo)\b/.test(normQ) && tokens.length <= 2) {
    return {
      answer:
        `Bonjour ! Je suis **NEXUS-9**, la console de la salle des serveurs d’OrbitalHoneypot. Ma base embarquée (**${NEXUS_DB_STATS.encyclopediaEntries} fiches + ${NEXUS_DB_STATS.qcmQuestions}+ QCM + ${NEXUS_DB_STATS.glossaryTerms} définitions**) fonctionne **même 100 % sans internet**.\n\nPose-moi tes questions sur :\n- **Réseaux & Télécoms** : OSI, TCP/UDP, IPv4/IPv6/CIDR, DNS/DHCP, HTTP/3/TLS 1.3, VLAN/STP/LACP, OSPF/BGP, Wi-Fi 7, VPN, VoIP/SIP\n- **Cybersécurité** : Zero Trust, OWASP Top 10, Ransomware/3-2-1-1-0, FIDO2/DMARC, crypto classique (AES/RSA/Argon2), réponse à incident\n- **Cloud, DevOps & Systèmes** : AWS/Azure/GCP, Docker/Kubernetes, Terraform/CI-CD/GitOps, Linux, Active Directory, Entra ID/OAuth2/OIDC, PKI, M365/Workspace\n- **Dev, Data & Matériel** : Git, REST/GraphQL/gRPC, SOLID, JS/TS/Python/Rust, tests, SQL/ACID, NoSQL, ETL/Lakehouse, CPU/RAM/NVMe\n\n*(Les sujets liés à l’**IA** et à l’**informatique quantique** sont automatiquement redirigés vers le Cœur Quantique de **Titan**.)*`,
      illustration: null,
      sourceLabel: 'Base locale embarquée · NEXUS-9',
      domain: 'general',
      isRestrictedTopic: false,
      followUps: [
        'Quelle différence entre Docker et Kubernetes ?',
        'Explique le modèle OSI et TCP/IP',
        'Qu’est-ce que le modèle Zero Trust ?',
      ],
    };
  }

  // 2. Score curated encyclopedic entries (highest accuracy + rich diagram)
  let bestEntry: NexusKnowledgeEntry | null = null;
  let bestScore = 0;

  for (const entry of NEXUS_KNOWLEDGE_DB) {
    if (domainFilter !== 'all' && entry.domain !== domainFilter) continue;
    let score = 0;
    const normTitle = normalizeText(entry.title);
    const normBody = normalizeText(entry.answer);

    if (normQ.length >= 4 && normTitle.includes(normQ)) score += 28;
    for (const kw of entry.keywords) {
      const nkw = normalizeText(kw);
      if (nkw.length >= 2 && normQ.includes(nkw)) {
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
      sourceLabel: `Base locale · ${NEXUS_DOMAIN_LABELS[bestEntry.domain].label}`,
      domain: bestEntry.domain,
      isRestrictedTopic: false,
      matchedTitle: bestEntry.title,
      followUps: bestEntry.followUps,
    };
  }

  // 3. Search filtered GLOSSARY (exact IT definitions)
  const glossaryHits: Array<{ term: string; def: string; score: number }> = [];
  for (const [term, def] of FILTERED_GLOSSARY) {
    const nt = normalizeText(term);
    const nd = normalizeText(def);
    let score = 0;
    if (nt.length >= 2 && normQ.includes(nt)) score += 16;
    for (const tok of tokens) {
      if (nt === tok) score += 13;
      else if (nt.includes(tok) && tok.length >= 3) score += 5;
      else if (nd.includes(tok) && tok.length >= 4) score += 1.5;
    }
    if (score >= 5) glossaryHits.push({ term, def, score });
  }
  glossaryHits.sort((a, b) => b.score - a.score);

  // 4. Search filtered FUTURE_TECH_ARTICLES (non-AI, non-quantum)
  let bestArticleScore = 0;
  let bestArticleText = '';
  let bestArticleTitle = '';
  for (const art of FILTERED_ARTICLES) {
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

  // 5. Search filtered QUESTIONS_DB (hundreds of verified IT Q&A cards)
  const qdbHits: Array<{ q: string; a: string; e: string; tech: string; score: number }> = [];
  for (const item of FILTERED_QUESTIONS) {
    if (!item.e) continue;
    const mappedDom = mapTechToNexusDomain(item.tech);
    if (domainFilter !== 'all' && mappedDom !== domainFilter) continue;
    const nq = normalizeText(item.q);
    const hay = normalizeText(`${item.q} ${item.e} ${item.tech} ${item.tags ?? ''}`);
    let score = 0;
    for (const tok of tokens) {
      if (nq.includes(tok)) score += 4.5;
      else if (hay.includes(tok)) score += 1.6;
    }
    if (score >= 5) {
      let answerLabel = '';
      if ('o' in item && 'a' in item && Array.isArray(item.o) && typeof item.a === 'number') {
        answerLabel = item.o[item.a] ?? '';
      } else if ('a' in item && typeof item.a === 'boolean') {
        answerLabel = item.a ? 'Vrai' : 'Faux';
      } else if ('p' in item && Array.isArray(item.p)) {
        answerLabel = item.p.map(([k, v]) => `${k} → ${v}`).join(' · ');
      } else if ('s' in item && Array.isArray(item.s)) {
        answerLabel = item.s.join(' → ');
      }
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
        takeaway: 'Extrait du glossaire informatique local embarqué (100 % hors-ligne).',
      },
      sourceLabel: 'Glossaire local · NEXUS-9',
      domain: mapTechToNexusDomain(top[0].term),
      isRestrictedTopic: false,
      matchedTitle: top[0].term,
      followUps: [
        'Explique le modèle OSI et TCP/IP',
        'Qu’est-ce que le modèle Zero Trust ?',
        'Quelle différence entre Docker et Kubernetes ?',
      ],
    };
  }

  if (bestArticleScore >= 6 && bestArticleScore >= (qdbHits[0]?.score ?? 0)) {
    return {
      answer: bestArticleText,
      illustration: null,
      sourceLabel: 'Encyclopédie IT locale · NEXUS-9',
      domain: mapTechToNexusDomain(bestArticleTitle),
      isRestrictedTopic: false,
      matchedTitle: bestArticleTitle,
      followUps: [
        'Explique le Zero Trust et ZTNA',
        'Comment fonctionnent Active Directory et Kerberos ?',
        'Explique REST, GraphQL, gRPC et WebSockets',
      ],
    };
  }

  if (qdbHits.length > 0) {
    const top = qdbHits.slice(0, 3);
    const lines = top.map(
      (hit) =>
        `**${hit.tech.toUpperCase()}** — *${hit.q}*${hit.a ? `\n- Réponse : **${hit.a}**` : ''}\n- ${hit.e}`
    );
    return {
      answer: lines.join('\n\n'),
      illustration: {
        title: `Base technique · ${top[0].tech.toUpperCase()}`,
        kind: 'flow',
        steps: top.slice(0, 3).map((hit, idx) => ({
          label: hit.q.slice(0, 46),
          detail: hit.e.slice(0, 140),
          accent: (['cyan', 'emerald', 'violet'] as const)[idx % 3],
        })),
        takeaway: `Extrait vérifié de la base locale (${FILTERED_QUESTIONS.length}+ fiches IT hors-ligne).`,
      },
      sourceLabel: `Base QCM locale · ${top[0].tech.toUpperCase()}`,
      domain: mapTechToNexusDomain(top[0].tech),
      isRestrictedTopic: false,
      matchedTitle: top[0].tech,
      followUps: [
        'Explique le modèle OSI et TCP/IP',
        'Explique la sauvegarde 3-2-1-1-0',
        'Quelle différence entre SQL et NoSQL ?',
      ],
    };
  }

  // Helpful guided offline fallback listing concrete IT domains
  return {
    answer:
      `Je n’ai pas trouvé de fiche exacte pour « ${trimmed.slice(0, 80)} » dans la base locale, mais je peux te répondre immédiatement hors-ligne sur **${NEXUS_DB_STATS.encyclopediaEntries} fiches détaillées + ${NEXUS_DB_STATS.qcmQuestions}+ QCM techniques + ${NEXUS_DB_STATS.glossaryTerms} définitions**.\n\nEssaie un mot-clé précis comme :\n- **Réseaux** : *OSI, TCP/UDP, IPv6/CIDR, DNS, DHCP, HTTP/3, TLS 1.3, VLAN, STP, LACP, OSPF, BGP, Wi-Fi 7, VPN, SIP/VoIP*\n- **Cyber** : *Zero Trust, OWASP, SQLi, XSS, ransomware, 3-2-1-1-0, FIDO2, SPF/DKIM/DMARC, AES/RSA/Argon2, ISO 27001/NIS2*\n- **Cloud / DevOps** : *AWS/Azure/GCP, Docker, Kubernetes, Terraform, Ansible, CI/CD, GitOps, Prometheus, SLO*\n- **Systèmes / Dev / Data / Matériel** : *Linux, Active Directory, Kerberos, Entra ID/OAuth2/OIDC, PKI, RAID/ZFS, Git, REST/GraphQL/gRPC, SQL/ACID, NoSQL, CPU/NVMe*\n\n*(Pour l’**IA** ou le **quantique**, utilise la console du drone-relais sur **Titan**.)*`,
    illustration: null,
    sourceLabel: 'Base locale embarquée · NEXUS-9',
    domain: 'general',
    isRestrictedTopic: false,
    followUps: [
      'Quelle différence entre Docker et Kubernetes ?',
      'Explique le modèle OSI et TCP/IP',
      'Explique OWASP Top 10 (SQLi, XSS, IDOR)',
    ],
  };
}

export function getNexusTopicSuggestions(domain: NexusDomain | 'all' = 'all'): NexusKnowledgeEntry[] {
  const list =
    domain === 'all'
      ? NEXUS_KNOWLEDGE_DB
      : NEXUS_KNOWLEDGE_DB.filter((e) => e.domain === domain);
  return list.slice(0, 8);
}

export const NEXUS_DB_STATS = {
  encyclopediaEntries: NEXUS_KNOWLEDGE_DB.length,
  glossaryTerms: FILTERED_GLOSSARY.length,
  techArticles: FILTERED_ARTICLES.length,
  qcmQuestions: FILTERED_QUESTIONS.length,
};
