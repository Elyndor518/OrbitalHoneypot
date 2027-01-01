import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Compass,
  Cpu,
  Rocket,
  Sparkles,
  X,
} from 'lucide-react';
import { useQuest } from '../../context/QuestContext';
import {
  attachStudioEnvironment,
  createThreeRenderer,
  detectSoftwareWebGL,
  scheduleSoftwareFrame,
} from '../../utils/threeHelpers';
import { AgentBottomBar } from './AgentBottomBar';
import { TouchDPad } from '../common/TouchDPad';
import { SceneFullscreenButton } from '../common/SceneFullscreenButton';
import {
  build360HorizonMountainRing,
  createCelestialSphereTexture,
  createFull360Starfield,
  createGlowSprite,
  createPlanetarySkyDome360,
} from './scenes/planetRealism';

export type DesertPlanetKind = 'tataouine' | 'arakis';

interface DesertTechSection {
  heading: string;
  body: string;
  concreteExample: string;
}

interface DesertLoreItem {
  id: string;
  icon: string;
  title: string;
  subtitle: string;
  category: string;
  readTime: string;
  technologies: string[];
  summary: string;
  keyTakeaways: string[];
  sections: DesertTechSection[];
  x: number;
  z: number;
}

const DESERT_WORLD_CONFIG: Record<
  DesertPlanetKind,
  {
    title: string;
    subtitle: string;
    pingMsg: string;
    skyTop: string;
    skyMid: string;
    skyHorizon: string;
    fogColor: number;
    sandBase: string;
    sandHighlight: string;
    sandShadow: string;
    accentHex: string;
    loreItems: DesertLoreItem[];
  }
> = {
  tataouine: {
    title: '🏜️ Solis-II · Désert aux Deux Soleils',
    subtitle:
      'Explorez l’avant-poste sous les soleils jumeaux, observez l’aéroglisseur et étudiez les architectures informatiques déployées en milieu isolé.',
    pingMsg:
      '☀️ Atterrissage sur Solis-II ! Explore les dômes, l’aéroglisseur et les 3 bornes informatiques (IoT LoRaWAN, Computer Vision / SLAM, Réseaux DTN).',
    skyTop: '#0b2247',
    skyMid: '#9a5328',
    skyHorizon: '#f4a242',
    fogColor: 0x9b5a2c,
    sandBase: '#cca064',
    sandHighlight: '#f3cb8f',
    sandShadow: '#8c5a2c',
    accentHex: '#fbbf24',
    loreItems: [
      {
        id: 'iot-edge',
        icon: '📡',
        title: 'IoT Industriel, LoRaWAN & Edge Computing',
        subtitle: 'Collecter et traiter des milliers de mesures autonomes sans infrastructure fibre ni Cloud permanent',
        category: 'Réseaux IoT & Edge',
        readTime: '4 min',
        technologies: ['LoRaWAN', 'MQTT', 'Edge Gateway', 'AES-128', 'Microcontrôleurs'],
        summary:
          'Les stations isolées pilotent des centaines de capteurs autonomes sur batterie grâce aux réseaux basse consommation longue portée (LPWAN) et au calcul local en périphérie (Edge Computing).',
        keyTakeaways: [
          'LoRaWAN privilégie la portée (10 à 15 km) et l’autonomie (plusieurs années sur pile) plutôt que le haut débit vidéo.',
          'Le protocole MQTT fonctionne par publication/abonnement léger, idéal pour remonter des états de capteurs.',
          'L’Edge Computing traite et filtre les données sur une passerelle locale avant de n’envoyer que les alertes utiles.',
          'Chaque trame IoT est chiffrée (AES-128) et authentifiée par clés uniques AppKey / NwkSKey.',
        ],
        sections: [
          {
            heading: '1. Réseaux LPWAN & LoRaWAN : porter loin avec quelques milliwatts',
            body: 'Un capteur thermique ou hygrométrique planté en plein désert ne peut pas utiliser le Wi-Fi (portée 50 m) ni la 5G (trop énergivore). Les réseaux LPWAN comme LoRaWAN modulent le signal radio par étalement de spectre (Chirp Spread Spectrum), ce qui permet au signal de traverser interférences et relief sur plus de 10 kilomètres tout en gardant un microcontrôleur en veille profonde 99 % du temps.',
            concreteExample:
              'Exemple concret : une sonde relève température et pression toutes les 10 minutes, envoie une trame de 24 octets via LoRaWAN vers la passerelle du dôme principal, puis retourne instantanément en sommeil (< 5 µA).',
          },
          {
            heading: '2. Passerelles Edge & protocole MQTT',
            body: 'Plutôt que d’envoyer chaque seconde des millions de mesures brutes vers un datacenter lointain, la passerelle Edge du poste exécute un broker MQTT et des conteneurs légers (Docker / K3s). Elle agrège les moyennes, détecte immédiatement un seuil critique (surchauffe ou cuve vide) et pilote les actionneurs sur place en moins de 10 millisecondes.',
            concreteExample:
              'Exemple concret : le topic MQTT station/condenseur-2/alerte déclenche automatiquement la vanne de secours même si la liaison satellite vers le siège est coupée.',
          },
          {
            heading: '3. Sécurité IoT : chiffrement matériel et anti-rejeu',
            body: 'Les objets connectés exposés en terrain ouvert risquent l’usurpation ou l’écoute radio. LoRaWAN sépare le chiffrement réseau (NwkSKey, vérifiant l’authenticité de l’émetteur avec un compteur de trames anti-rejeu) du chiffrement applicatif de bout en bout (AppSKey), souvent stocké dans un élément sécurisé matériel (Secure Element).',
            concreteExample:
              'Règle de sécurité : un attaquant qui rejoue une vieille trame radio interceptée voit son paquet rejeté car le compteur de séquence Frame Counter n’est plus valide.',
          },
        ],
        x: -7.5,
        z: -5.5,
      },
      {
        id: 'vision-slam',
        icon: '👁️',
        title: 'Computer Vision, Lidar 3D & SLAM Embarqué',
        subtitle: 'Cartographier le relief en temps réel et naviguer sans signal GPS grâce aux capteurs optiques',
        category: 'IA & Systèmes Embarqués',
        readTime: '4 min',
        technologies: ['Lidar 3D', 'Algorithme SLAM', 'Filtre de Kalman', 'GPU Embarqué', 'ROS 2'],
        summary:
          'Pour guider un aéroglisseur sans GPS au milieu des dunes changeantes, les calculateurs embarqués fusionnent nuages de points Lidar, vision par ordinateur et capteurs inertiels en temps réel.',
        keyTakeaways: [
          'Un Lidar émet des impulsions laser et mesure le temps de retour (Time-of-Flight) pour bâtir un nuage de points 3D.',
          'L’algorithme SLAM construit la carte de l’environnement tout en calculant la position exacte du véhicule dedans.',
          'Le filtre de Kalman fusionne accéléromètres/gyroscopes (IMU), odométrie et vision pour corriger la dérive.',
          'Les middleware robotiques comme ROS 2 orchestrent capteurs, GPU embarqués et commandes motrices.',
        ],
        sections: [
          {
            heading: '1. Acquisition Lidar 3D et segmentation du terrain',
            body: 'En émettant plusieurs centaines de milliers de rayons laser par seconde, le capteur Lidar produit un nuage de points (x, y, z, réflectivité) insensible aux ombres portées ou à l’obscurité nocturne. Un pipeline de vision embarqué filtre le bruit (grains de sable en suspension) puis segmente la pente des dunes pour tracer une trajectoire praticable.',
            concreteExample:
              'Exemple concret : une carte de coût locale (Costmap 2D/3D) classe chaque mètre carré devant le véhicule entre sol plat navigable et cassure de dune dangereuse.',
          },
          {
            heading: '2. SLAM et fusion multi-capteurs par filtre de Kalman',
            body: 'En l’absence de GPS (ou sous brouillage), aucun capteur seul n’est parfait : la centrale inertielle (IMU) dérive au bout de quelques secondes et la caméra souffre des reflets. L’algorithme SLAM (Simultaneous Localization and Mapping) recale les amers géométriques détectés entre deux images tandis qu’un filtre de Kalman étendu (EKF) fusionne toutes les mesures avec leur incertitude mathématique.',
            concreteExample:
              'Exemple concret : si la poussière aveugle temporairement la caméra frontale pendant 2 secondes, le modèle inertiel + radar maintient le cap sans écart.',
          },
          {
            heading: '3. Accélération matérielle et bus ROS 2',
            body: 'Les calculs de matrices de rotation, de correspondance ICP (Iterative Closest Point) et de réseaux neuronaux de détection d’obstacles tournent sur des SoC embarqués dotés de GPU/NPU (type Jetson). Le bus logiciel ROS 2 transporte ces messages via DDS avec priorité temps réel vers les moteurs de sustentation.',
            concreteExample:
              'Astuce d’architecture : isoler le nœud d’évitement d’urgence sur un cœur CPU dédié pour garantir une latence de freinage inférieure à 5 ms.',
          },
        ],
        x: 7.5,
        z: -3.5,
      },
      {
        id: 'dtn-crypto',
        icon: '🔐',
        title: 'Réseaux Tolérants aux Pannes (DTN) & Chiffrement',
        subtitle: 'Garantir l’intégrité des échanges interplanétaires malgré coupures, latences extrêmes et interférences',
        category: 'Réseaux & Cybersécurité',
        readTime: '4 min',
        technologies: ['Bundle Protocol (DTN)', 'Store & Forward', 'Codes FEC', 'TLS 1.3 / AEAD', 'QoS'],
        summary:
          'Lorsque la liaison satellite est coupée par une tempête ou une occultation orbitale, l’architecture DTN (Delay-Tolerant Networking) garantit qu’aucune donnée critique n’est perdue.',
        keyTakeaways: [
          'TCP classique échoue dès que la latence dépasse quelques secondes ou que les coupures s’enchaînent.',
          'DTN (RFC 9171, Bundle Protocol) encapsule les messages en « bundles » stockés sur disque à chaque relais.',
          'Les codes correcteurs d’erreurs (FEC : Reed-Solomon / LDPC) réparent les paquets abîmés sans retransmission.',
          'Le chiffrement AEAD (AES-GCM / ChaCha20-Poly1305) assure à la fois confidentialité et détection de falsification.',
        ],
        sections: [
          {
            heading: '1. Pourquoi TCP/IP s’effondre et comment DTN le remplace',
            body: 'Sur Internet classique, TCP exige un aller-retour permanent d’acquittements (ACK) et réduit drastiquement son débit au moindre paquet perdu. Dans l’espace ou sur un lien désertique intermittent, un signal peut mettre plusieurs minutes ou couper 30 minutes durant une tempête. Le protocole DTN (utilisé notamment par la NASA) fonctionne en « Store-and-Forward » : chaque routeur garde le bundle chiffré en stockage non volatil jusqu’à l’ouverture de la prochaine fenêtre de contact.',
            concreteExample:
              'Exemple concret : le relais du dôme conserve les journaux techniques pendant 4 heures de coupure solaire, puis transfère automatiquement toute la file dès que le satellite réapparaît.',
          },
          {
            heading: '2. Codes correcteurs d’erreurs (FEC) face au bruit radio',
            body: 'Quand un relais se trouve à l’autre bout d’un lien radio perturbé, demander le renvoi d’un paquet perdu coûte trop cher en temps. Avec le Forward Error Correction (FEC), l’émetteur ajoute des bits de parité mathématiques : même si 15 % des octets sont corrompus par les radiations solaires, le récepteur reconstruit mathématiquement le message intact à la volée.',
            concreteExample:
              'Application réelle : les communications spatiales, la 5G et le streaming SD-WAN critique utilisent déjà le FEC pour absorber les micro-coupures.',
          },
          {
            heading: '3. Chiffrement authentifié de bout en bout (AEAD)',
            body: 'Stocker des données sur des relais intermédiaires impose qu’aucun nœud de transit ne puisse lire ou altérer le contenu. Chaque bundle est donc scellé par un chiffrement authentifié (AEAD) générant un tag cryptographique (MAC) : un seul bit modifié sur le disque d’un relais fait échouer immédiatement la vérification à l’arrivée.',
            concreteExample:
              'Bonne pratique : associer clés de session éphémères (ECDH) et certificats X.509 signés par la PKI centrale de la flotte.',
          },
        ],
        x: 0,
        z: -11.5,
      },
    ],
  },
  arakis: {
    title: '🪱 Kharūn · Planète des Sables & de l’Épice',
    subtitle:
      'Explorez le bastion du Bouclier, observez les vers géants surgissant des dunes et approfondissez les technologies informatiques critiques déployées sur le terrain.',
    pingMsg:
      '🪱 Bienvenue sur Kharūn ! Admire les vers des sables surgissant des dunes et ouvre les 3 modules informatiques complets (RTOS, Edge AI & Jumeaux Numériques, Big Data & Deep Learning).',
    skyTop: '#1c0804',
    skyMid: '#7c2b10',
    skyHorizon: '#ee7b2b',
    fogColor: 0x7a3415,
    sandBase: '#be692d',
    sandHighlight: '#f7b96a',
    sandShadow: '#642c0e',
    accentHex: '#fb923c',
    loreItems: [
      {
        id: 'rtos-telemetry',
        icon: '⚙️',
        title: 'Systèmes Temps Réel (RTOS) & Télémétrie',
        subtitle: 'Garantir des temps de réponse déterministes au cœur des équipements critiques de survie',
        category: 'Systèmes & Embarqué',
        readTime: '5 min',
        technologies: ['FreeRTOS / Zephyr', 'Ordonnancement Préemptif', 'Bus CAN FD / SPI', 'Watchdog Matériel', 'Redondance Active-Passive'],
        summary:
          'Dans un environnement extrême, un retard logiciel de quelques centaines de millisecondes peut être fatal : un système d’exploitation temps réel (RTOS) garantit que chaque tâche vitale s’exécute dans un délai strictement borné.',
        keyTakeaways: [
          'Un RTOS ne cherche pas à être « rapide en moyenne », mais strictement déterministe (pire latence garantie).',
          'L’ordonnanceur préemptif interrompt immédiatement une tâche secondaire lorsqu’une alarme prioritaire survient.',
          'Le chien de garde matériel (Watchdog Timer) réinitialise le microcontrôleur en quelques ms s’il ne répond plus.',
          'Les bus industriels déterministes (CAN FD, SPI) intègrent contrôle CRC et arbitrage par priorité matérielle.',
        ],
        sections: [
          {
            heading: '1. Temps réel dur vs OS classique : le secret du déterminisme',
            body: 'Sur un PC bureautique (Windows, macOS, Linux standard), le système peut geler 50 ms le temps de compresser la mémoire ou d’écrire un journal disque. Dans un système embarqué de régulation de pression ou d’oxygène, c’est inacceptable. Un RTOS comme FreeRTOS ou Zephyr attribue une priorité stricte à chaque thread : dès qu’une interruption matérielle signale une baisse de pression, la tâche de régulation préempte tout le reste en quelques microsecondes.',
            concreteExample:
              'Piège classique évité : l’« inversion de priorité » est bloquée par un protocole d’héritage de priorité sur les mutex afin qu’une tâche lente de télémétrie ne retienne jamais une alarme critique.',
          },
          {
            heading: '2. Bus terrain déterministes (CAN FD, SPI) & intégrité CRC',
            body: 'Les microcontrôleurs de la combinaison et du bastion dialoguent avec des dizaines de capteurs via des bus robustes aux interférences électromagnétiques des tempêtes de sable. Sur un bus CAN FD, les trames les plus urgentes gagnent l’arbitrage électrique bit par bit sans collision destructrice, et chaque message porte un code CRC pour rejeter immédiatement toute trame parasitée.',
            concreteExample:
              'Exemple concret : le capteur de fuite du circuit fermé utilise l’identifiant CAN le plus bas (priorité maximale) pour devancer instantanément les relevés de confort thermique.',
          },
          {
            heading: '3. Watchdogs matériels & redondance active-passive',
            body: 'Même le meilleur code C/Rust embarqué peut subir un rayon cosmique inversant un bit en RAM ou un blocage matériel imprévu. Un Watchdog Timer indépendant exige que le programme principal lui envoie un signal de vie (« kick ») toutes les 50 ms ; au moindre silence, le watchdog déclenche un reset matériel propre et bascule sur le contrôleur de secours (failover actif-passif).',
            concreteExample:
              'En avionique et spatial, on double ou triple (TMR : Triple Modular Redundancy) les calculateurs critiques pour voter majoritairement le bon résultat.',
          },
        ],
        x: -7.5,
        z: -5.5,
      },
      {
        id: 'edge-ai-twin',
        icon: '🤖',
        title: 'Edge AI, Régulation PID/MPC & Jumeaux Numériques',
        subtitle: 'Stabiliser le vol en tempête par IA locale et anticiper les pannes mécaniques par simulation continue',
        category: 'IA & Simulation IT',
        readTime: '5 min',
        technologies: ['Boucle PID / MPC', 'TinyML / ONNX Runtime', 'Quantization INT8', 'Digital Twin', 'Maintenance Prédictive'],
        summary:
          'Piloter quatre ailes battantes face à des rafales imprévisibles combine boucles d’asservissement ultra-rapides, modèles neuronaux exécutés localement (Edge AI) et jumeau numérique temps réel.',
        keyTakeaways: [
          'Un contrôleur PID corrige l’erreur d’inclinaison grâce à trois actions : Proportionnelle, Intégrale et Dérivée.',
          'La commande prédictive (MPC) optimise simultanément plusieurs axes en anticipant les contraintes physiques.',
          'La quantization (passer de float32 à INT8) rend l’IA exécutable sur un petit processeur embarqué à < 2 ms.',
          'Le Jumeau Numérique compare en continu l’appareil réel à son modèle physique virtuel pour prédire l’usure.',
        ],
        sections: [
          {
            heading: '1. Asservissement PID et Commande Prédictive (MPC) à 500 Hz',
            body: 'Maintenir un appareil stable pendant qu’une bourrasque frappe l’aile gauche exige 500 corrections par seconde. La boucle PID mesure l’écart entre l’angle désiré et l’angle réel (gyroscope), calcule une réponse immédiate (P), corrige la dérive persistante (I) et amortit les oscillations (D). Pour coordonner les quatre ailes articulées ensemble, un modèle MPC (Model Predictive Control) résout un problème d’optimisation sur les 100 ms à venir.',
            concreteExample:
              'Exemple concret : quand une rafale soulève le nez de l’ornithoptère, le MPC réduit simultanément l’incidence des ailes avant tout en augmentant la poussée arrière pour annuler le tangage.',
          },
          {
            heading: '2. Edge AI & Quantization : l’intelligence artificielle sans Cloud',
            body: 'Impossible d’interroger un serveur Cloud situé à 150 ms de latence lorsqu’un vortex de sable frappe l’appareil ! On déploie donc un réseau neuronal compact directement sur le NPU embarqué via ONNX Runtime ou TensorFlow Lite. Grâce à la quantization INT8 (poids compressés sur 8 bits au lieu de 32), le modèle consomme 4 fois moins de mémoire et infère en moins de 1,5 milliseconde.',
            concreteExample:
              'Usage terrain : entraîné sur des milliers d’heures de simulation de tempêtes, le modèle Edge AI identifie un cisaillement de vent avant même que les capteurs inertiels atteignent leur seuil critique.',
          },
          {
            heading: '3. Jumeau Numérique (Digital Twin) & Maintenance Prédictive',
            body: 'Sur la plateforme de maintenance à côté de l’appareil, un jumeau numérique réplique en 3D l’état mécanique réel de chaque articulation. Alimenté par les vibrations des roulements et les températures d’actionneurs, il calcule l’usure cumulée due au sable abrasif et prévoit exactement quel vérin doit être remplacé avant qu’il ne casse en plein vol.',
            concreteExample:
              'Bénéfice IT/Industriel : on passe de la maintenance curative (« réparer après la panne ») à la maintenance prédictive (« intervenir au moment optimal avec zéro arrêt surprise »).',
          },
        ],
        x: 7.5,
        z: -4.0,
      },
      {
        id: 'timeseries-ml',
        icon: '📊',
        title: 'Big Data, Séries Temporelles & Deep Learning',
        subtitle: 'Analyser en continu des millions de vibrations souterraines pour détecter l’approche des vers géants',
        category: 'Data Engineering & IA',
        readTime: '5 min',
        technologies: ['Apache Kafka', 'TimescaleDB / InfluxDB', 'Transformée FFT', 'CNN / Auto-Encodeur', 'Grafana Alerting'],
        summary:
          'Cartographier le sous-sol de Kharūn en temps réel impose d’ingérer des millions de relevés acoustiques par seconde via des pipelines Big Data, des bases temporelles dédiées et des modèles Deep Learning.',
        keyTakeaways: [
          'Apache Kafka agit comme un tampon distribué ultra-rapide absorbant les flux de milliers de géophones sans perte.',
          'Les bases de séries temporelles (TimescaleDB, InfluxDB) compressent et requêtent efficacement les données horodatées.',
          'La Transformée de Fourier Rapide (FFT) convertit un signal temporel brut en spectre de fréquences lisible.',
          'Un modèle Deep Learning (CNN / Auto-encodeur) isole la signature sismique d’un ver au milieu du bruit du vent.',
        ],
        sections: [
          {
            heading: '1. Ingestion temps réel distribuée avec Apache Kafka',
            body: 'Un réseau de 500 géophones échantillonnés à 2 kHz génère 1 million de mesures par seconde. Une base relationnelle classique serait saturée à l’écriture. L’architecture place donc Apache Kafka en façade : chaque zone du désert écrit dans des partitions dédiées (append-only log sur disque séquentiel), garantissant une haute disponibilité et permettant à plusieurs consommateurs (stockage, alerte, IA) de lire le même flux simultanément.',
            concreteExample:
              'Exemple concret : même si le moteur d’analyse IA redémarre pendant 30 secondes, Kafka conserve les événements dans son topic et permet de rattraper le retard sans aucune donnée perdue.',
          },
          {
            heading: '2. Bases de Séries Temporelles (TimescaleDB / InfluxDB)',
            body: 'Les données sismiques sont purement temporelles (« quel capteur, à quelle microseconde, quelle amplitude »). Les bases spécialisées comme InfluxDB ou TimescaleDB (extension PostgreSQL par hypertables) partitionnent automatiquement par tranches horaires, appliquent une compression colonnaire (Delta-of-Delta / Gorilla) divisant le stockage par 10, et calculent des agrégats en millisecondes.',
            concreteExample:
              'Requête typique : calculer la moyenne glissante sur 5 secondes et le pic d’énergie de chaque secteur sur les dernières 24 heures pour tracer la carte de chaleur sur Grafana.',
          },
          {
            heading: '3. Traitement du signal (FFT) & Détection par Deep Learning',
            body: 'À l’état brut, le bruit du vent sur les dunes ressemble à un tremblement. On découpe donc le signal par fenêtres de 2 secondes et on applique une Transformée de Fourier Rapide (FFT) pour produire un spectrogramme fréquentiel. Un réseau de neurones convolutifs (CNN) ou un auto-encodeur repère instantanément les basses fréquences périodiques (8–22 Hz) caractéristiques d’un ver des sables et triangule sa trajectoire.',
            concreteExample:
              'Parallèle terrestre : ces mêmes pipelines FFT + séries temporelles + ML détectent les séismes précoces, les fuites d’oléoducs et les défauts vibratoires des éoliennes.',
          },
        ],
        x: 0,
        z: -11.5,
      },
    ],
  },
};

const HAND_CURSOR = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'><path fill='%23ffffff' stroke='%230f172a' stroke-width='2' stroke-linejoin='round' d='M12 4a2 2 0 0 1 4 0v9h1a2 2 0 0 1 4 0v1h1a2 2 0 0 1 4 0v8c0 4.4-3.6 8-8 8h-3c-3.5 0-6.2-2-7.8-5.1L4.6 19a2 2 0 0 1 3.4-2.1L10 19.5V4a2 2 0 0 1 2 0Z'/></svg>") 10 2, pointer`;

function desertHeightAt(x: number, z: number, planet: DesertPlanetKind): number {
  const dist = Math.hypot(x, z);
  if (dist <= 16.2) {
    return Math.sin(x * 0.25) * Math.cos(z * 0.25) * 0.08;
  }
  const blend = THREE.MathUtils.smoothstep(dist, 16.2, 36);
  // Multi-scale wind-carved asymmetrical barchan & star dune ridges
  const warp = Math.sin(x * 0.028 - z * 0.022) * 1.4;
  const ridgeA = 1 - Math.abs(Math.sin(x * 0.052 + z * 0.031 + warp));
  const ridgeB = 1 - Math.abs(Math.cos(z * 0.046 - x * 0.026 + Math.sin(x * 0.03) * 0.7));
  const broadSwell = Math.sin(x * 0.018 + z * 0.015) * Math.cos(z * 0.021) * 3.8;
  const amp = planet === 'arakis' ? 10.6 : 7.0;
  // Slightly keep central viewing corridor open ahead of bastion
  const corridor = planet === 'arakis' && z < -20 && Math.abs(x) < 28 ? 0.85 : 1.0;
  const baseH =
    blend *
    corridor *
    (Math.pow(ridgeA, 1.55) * amp + Math.pow(ridgeB, 1.25) * (amp * 0.45) + broadSwell + 1.2);
  // Smooth outer 360° canyon massif / shield-wall rise beyond playable & landmark zones
  const ang = Math.atan2(z, x);
  const outerRim =
    THREE.MathUtils.smoothstep(dist, 72, 200) *
    ((planet === 'arakis' ? 23 : 19) + Math.sin(ang * 5 + 0.7) * 6.5 + Math.cos(ang * 9 - 0.4) * 3.8);
  return baseH + outerRim;
}

function createDesertSandMaps(
  base: string,
  highlight: string,
  shadow: string,
  isArrakis: boolean,
  maxAnisotropy: number
): { albedo: THREE.CanvasTexture; normal: THREE.CanvasTexture } {
  const size = 512;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const actx = albedoCanvas.getContext('2d')!;
  actx.fillStyle = base;
  actx.fillRect(0, 0, size, size);

  const hBuf = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const phase = (y * 0.19 + Math.sin(x * 0.036 + y * 0.016) * 1.55) % (Math.PI * 2);
      const ripple = Math.sin(phase) + 0.38 * Math.sin(phase * 2);
      const grain = (((x * 73 + y * 139) % 17) / 17 - 0.5) * 0.36;
      hBuf[y * size + x] = ripple + grain;
    }
  }

  for (let y = 0; y < size; y += 6) {
    actx.strokeStyle = y % 12 === 0 ? highlight : shadow;
    actx.globalAlpha = isArrakis ? 0.28 : 0.24;
    actx.lineWidth = 3.2;
    actx.beginPath();
    for (let x = 0; x <= size; x += 12) {
      const py = y + Math.sin(x * 0.036 + y * 0.016) * 4.5;
      if (x === 0) actx.moveTo(x, py);
      else actx.lineTo(x, py);
    }
    actx.stroke();
  }
  actx.globalAlpha = 1;

  for (let i = 0; i < 4800; i++) {
    const x = (i * 73) % size;
    const y = (i * 139) % size;
    if (isArrakis && i % 11 === 0) {
      // Subtle iridescent cinnamon-violet spice mineral flecks in Arrakis sand
      actx.fillStyle = 'rgba(196, 95, 25, 0.34)';
    } else {
      actx.fillStyle = i % 3 === 0 ? 'rgba(255,248,220,0.18)' : 'rgba(67,20,7,0.16)';
    }
    actx.fillRect(x, y, 2, 2);
  }

  const normCanvas = document.createElement('canvas');
  normCanvas.width = size;
  normCanvas.height = size;
  const nctx = normCanvas.getContext('2d')!;
  const img = nctx.createImageData(size, size);
  const strength = 2.25;
  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const dx = (hBuf[y * size + xp] - hBuf[y * size + xm]) * strength;
      const dy = (hBuf[yp * size + x] - hBuf[ym * size + x]) * strength;
      const nx = -dx;
      const ny = -dy;
      const nz = 1.0;
      const invLen = 1 / Math.hypot(nx, ny, nz);
      const off = (y * size + x) * 4;
      img.data[off] = Math.round((nx * invLen * 0.5 + 0.5) * 255);
      img.data[off + 1] = Math.round((ny * invLen * 0.5 + 0.5) * 255);
      img.data[off + 2] = Math.round((nz * invLen * 0.5 + 0.5) * 255);
      img.data[off + 3] = 255;
    }
  }
  nctx.putImageData(img, 0, 0);

  const albedo = new THREE.CanvasTexture(albedoCanvas);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.wrapS = albedo.wrapT = THREE.RepeatWrapping;
  albedo.repeat.set(48, 48);
  albedo.anisotropy = maxAnisotropy;

  const normal = new THREE.CanvasTexture(normCanvas);
  normal.wrapS = normal.wrapT = THREE.RepeatWrapping;
  normal.repeat.set(48, 48);
  normal.anisotropy = maxAnisotropy;

  return { albedo, normal };
}

function createSandstoneStrataMaps(
  isArrakis: boolean,
  maxAnisotropy: number
): { albedo: THREE.CanvasTexture; normal: THREE.CanvasTexture } {
  const size = 512;
  const aCan = document.createElement('canvas');
  aCan.width = size;
  aCan.height = size;
  const actx = aCan.getContext('2d')!;

  actx.fillStyle = isArrakis ? '#4f2210' : '#d8ba92';
  actx.fillRect(0, 0, size, size);

  const hBuf = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    // Realistic desert sedimentary strata + cross-bedding inclination waves
    const strata =
      Math.sin(y * 0.085) * 0.45 +
      Math.sin(y * 0.24 + 1.1) * 0.28 +
      Math.cos(y * 0.52) * 0.14;
    for (let x = 0; x < size; x++) {
      const cross = Math.sin(x * 0.045 + y * 0.03) * 0.18;
      const pit = (((x * 37 + y * 97) % 23) / 23 - 0.5) * 0.44;
      hBuf[y * size + x] = strata + cross + pit;
    }
  }

  for (let y = 0; y < size; y += 7) {
    const bandMod = (y * 13) % 29;
    actx.fillStyle =
      bandMod < 9
        ? isArrakis
          ? 'rgba(32,12,6,0.58)'
          : 'rgba(122,82,42,0.34)'
        : bandMod < 19
          ? isArrakis
            ? 'rgba(205,102,48,0.28)'
            : 'rgba(255,244,224,0.28)'
          : isArrakis
            ? 'rgba(138,54,24,0.36)'
            : 'rgba(168,118,68,0.26)';
    actx.fillRect(0, y, size, 4 + (y % 5));
  }

  // Vertical wind-eroded yardang flutes & desert varnish streaks weeping down cliff strata
  for (let i = 0; i < 48; i++) {
    const vx = (i * 61 + 17) % size;
    const vw = 2 + (i % 5) * 1.4;
    const vh = 90 + (i % 7) * 52;
    const vy = (i * 83) % Math.max(1, size - 60);
    actx.fillStyle = isArrakis ? 'rgba(24,9,4,0.28)' : 'rgba(92,58,28,0.18)';
    actx.fillRect(vx, vy, vw, vh);
  }

  for (let i = 0; i < 64; i++) {
    const cx = (i * 97 + 13) % size;
    const cy = (i * 59 + 21) % size;
    actx.strokeStyle = isArrakis ? 'rgba(20,7,3,0.62)' : 'rgba(104,68,34,0.34)';
    actx.lineWidth = 1.6 + (i % 3) * 0.7;
    actx.beginPath();
    actx.moveTo(cx, cy);
    actx.lineTo(cx + 18 - (i % 15), cy + 20 + (i % 11));
    actx.stroke();
  }

  const nCan = document.createElement('canvas');
  nCan.width = size;
  nCan.height = size;
  const nctx = nCan.getContext('2d')!;
  const img = nctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const dx = (hBuf[y * size + xp] - hBuf[y * size + xm]) * 1.9;
      const dy = (hBuf[yp * size + x] - hBuf[ym * size + x]) * 2.3;
      const nx = -dx;
      const ny = -dy;
      const nz = 1.0;
      const inv = 1 / Math.hypot(nx, ny, nz);
      const off = (y * size + x) * 4;
      img.data[off] = Math.round((nx * inv * 0.5 + 0.5) * 255);
      img.data[off + 1] = Math.round((ny * inv * 0.5 + 0.5) * 255);
      img.data[off + 2] = Math.round((nz * inv * 0.5 + 0.5) * 255);
      img.data[off + 3] = 255;
    }
  }
  nctx.putImageData(img, 0, 0);

  const albedo = new THREE.CanvasTexture(aCan);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.wrapS = albedo.wrapT = THREE.RepeatWrapping;
  albedo.repeat.set(3, 3);
  albedo.anisotropy = maxAnisotropy;

  const normal = new THREE.CanvasTexture(nCan);
  normal.wrapS = normal.wrapT = THREE.RepeatWrapping;
  normal.repeat.set(3, 3);
  normal.anisotropy = maxAnisotropy;

  return { albedo, normal };
}

function createSolarDiscTexture(coreHex: string, limbHex: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 18, 128, 128, 126);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.55, coreHex);
  grad.addColorStop(0.92, limbHex);
  grad.addColorStop(1, limbHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSunCoronaTexture(glowHex: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 128);
  grad.addColorStop(0, 'rgba(255,255,255,0.94)');
  grad.addColorStop(0.28, glowHex);
  grad.addColorStop(0.65, 'rgba(251,146,60,0.2)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGroundContactShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, 'rgba(28, 12, 4, 0.65)');
  g.addColorStop(0.55, 'rgba(28, 12, 4, 0.25)');
  g.addColorStop(1, 'rgba(28, 12, 4, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFootprintDecalTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 128, 256);

  // Subtle sunlit sand rim pushed outward around the boot print
  ctx.fillStyle = 'rgba(247, 214, 158, 0.36)';
  ctx.beginPath();
  ctx.ellipse(64, 86, 40, 62, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(64, 186, 33, 40, 0, 0, Math.PI * 2);
  ctx.fill();

  // Deep shadow inside forefoot & heel depression
  const soleGrad = ctx.createRadialGradient(64, 86, 6, 64, 86, 48);
  soleGrad.addColorStop(0, 'rgba(66, 34, 11, 0.86)');
  soleGrad.addColorStop(0.7, 'rgba(92, 50, 18, 0.72)');
  soleGrad.addColorStop(1, 'rgba(120, 68, 26, 0)');
  ctx.fillStyle = soleGrad;
  ctx.beginPath();
  ctx.ellipse(64, 86, 32, 54, 0, 0, Math.PI * 2);
  ctx.fill();

  const heelGrad = ctx.createRadialGradient(64, 186, 4, 64, 186, 34);
  heelGrad.addColorStop(0, 'rgba(66, 34, 11, 0.88)');
  heelGrad.addColorStop(0.72, 'rgba(92, 50, 18, 0.72)');
  heelGrad.addColorStop(1, 'rgba(120, 68, 26, 0)');
  ctx.fillStyle = heelGrad;
  ctx.beginPath();
  ctx.ellipse(64, 186, 26, 33, 0, 0, Math.PI * 2);
  ctx.fill();

  // Boot tread ribs
  ctx.fillStyle = 'rgba(46, 21, 5, 0.45)';
  for (let y = 54; y <= 116; y += 16) {
    ctx.fillRect(42, y, 44, 5);
  }
  for (let y = 172; y <= 198; y += 13) {
    ctx.fillRect(46, y, 36, 5);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSandwormArmorMaps(
  maxAnisotropy: number
): { albedo: THREE.CanvasTexture; normal: THREE.CanvasTexture } {
  const size = 512;
  const aCan = document.createElement('canvas');
  aCan.width = size;
  aCan.height = size;
  const actx = aCan.getContext('2d')!;

  actx.fillStyle = '#4e2713';
  actx.fillRect(0, 0, size, size);

  const hBuf = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    const ringPhase = (y / size) * 4;
    const ringFrac = ringPhase - Math.floor(ringPhase);
    const plateH = ringFrac < 0.82 ? ringFrac / 0.82 : 1.0 - (ringFrac - 0.82) / 0.18;
    for (let x = 0; x < size; x++) {
      const uAng = (x / size) * Math.PI * 2;
      const crease = Math.sin(uAng * 18 + Math.sin(y * 0.08) * 1.6) * 0.22;
      const scute = Math.sin(uAng * 36 + Math.floor(ringPhase) * 1.3) * 0.12;
      const pit = (((x * 61 + y * 131) % 29) / 29 - 0.5) * 0.26;
      hBuf[y * size + x] = plateH * 1.15 + crease + scute + pit;
    }
  }

  for (let r = 0; r < 4; r++) {
    const y0 = (r / 4) * size;
    const h = size / 4;
    const grad = actx.createLinearGradient(0, y0, 0, y0 + h);
    grad.addColorStop(0, '#261006');
    grad.addColorStop(0.14, '#8d5630');
    grad.addColorStop(0.35, '#6b361a');
    grad.addColorStop(0.78, '#a05a2d');
    grad.addColorStop(0.94, '#5a2b14');
    grad.addColorStop(1, '#261006');
    actx.fillStyle = grad;
    actx.fillRect(0, y0, size, h);
  }

  for (let i = 0; i < 64; i++) {
    const x = (i * 53 + 7) % size;
    actx.strokeStyle = i % 3 === 0 ? 'rgba(24, 9, 3, 0.44)' : 'rgba(214, 148, 86, 0.24)';
    actx.lineWidth = 1.6 + (i % 3);
    actx.beginPath();
    actx.moveTo(x, 0);
    actx.bezierCurveTo(x + 8, size * 0.33, x - 8, size * 0.66, x, size);
    actx.stroke();
  }

  for (let i = 0; i < 2400; i++) {
    const px = (i * 79 + 17) % size;
    const py = (i * 149 + 29) % size;
    actx.fillStyle = i % 3 === 0 ? 'rgba(234, 179, 114, 0.2)' : 'rgba(24, 9, 3, 0.26)';
    actx.fillRect(px, py, 2 + (i % 2), 2);
  }

  const nCan = document.createElement('canvas');
  nCan.width = size;
  nCan.height = size;
  const nctx = nCan.getContext('2d')!;
  const img = nctx.createImageData(size, size);
  const strength = 2.7;
  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const dx = (hBuf[y * size + xp] - hBuf[y * size + xm]) * strength;
      const dy = (hBuf[yp * size + x] - hBuf[ym * size + x]) * strength;
      const nx = -dx;
      const ny = -dy;
      const nz = 1.0;
      const inv = 1 / Math.hypot(nx, ny, nz);
      const off = (y * size + x) * 4;
      img.data[off] = Math.round((nx * inv * 0.5 + 0.5) * 255);
      img.data[off + 1] = Math.round((ny * inv * 0.5 + 0.5) * 255);
      img.data[off + 2] = Math.round((nz * inv * 0.5 + 0.5) * 255);
      img.data[off + 3] = 255;
    }
  }
  nctx.putImageData(img, 0, 0);

  const albedo = new THREE.CanvasTexture(aCan);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.wrapS = albedo.wrapT = THREE.RepeatWrapping;
  albedo.anisotropy = maxAnisotropy;

  const normal = new THREE.CanvasTexture(nCan);
  normal.wrapS = normal.wrapT = THREE.RepeatWrapping;
  normal.anisotropy = maxAnisotropy;

  return { albedo, normal };
}

function createCurvedFangGeometry(length: number, baseRadius: number): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, length * 0.42, length * 0.08),
    new THREE.Vector3(0, length * 0.78, length * 0.28),
    new THREE.Vector3(0, length, length * 0.56),
  ]);
  const geo = new THREE.TubeGeometry(curve, 10, baseRadius, 7, false);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const vy = pos.getY(i);
    const t = THREE.MathUtils.clamp(vy / length, 0, 1);
    const center = curve.getPointAt(t);
    const taper = Math.pow(1 - t, 0.85);
    pos.setXYZ(
      i,
      center.x + (pos.getX(i) - center.x) * taper,
      center.y + (pos.getY(i) - center.y) * taper,
      center.z + (pos.getZ(i) - center.z) * taper
    );
  }
  geo.computeVertexNormals();
  return geo;
}

function createSculptedRockGeometry(baseRadius: number, height: number, seed: number): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(baseRadius * 0.44, baseRadius, height, 14, 10);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const ang = Math.atan2(vz, vx);
    const hNorm = (vy + height * 0.5) / height;
    const terrace = 1 + 0.14 * Math.sin(hNorm * Math.PI * 7 + seed);
    const crag = 1 + 0.24 * Math.sin(ang * 3 + seed * 1.7) + 0.14 * Math.cos(ang * 5 - hNorm * 4);
    pos.setXYZ(i, vx * terrace * crag, vy, vz * terrace * crag);
  }
  geo.computeVertexNormals();
  return geo;
}

function createAgedBoneTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#ddd0b8');
  grad.addColorStop(0.2, '#f7f2e7');
  grad.addColorStop(0.8, '#f5efe2');
  grad.addColorStop(1, '#d8c8ad');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle porous bone grain and weathered hairline fissures
  for (let i = 0; i < 650; i++) {
    const x = (i * 53 + 11) % 256;
    const y = (i * 97 + 19) % 256;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(92, 68, 42, 0.12)' : 'rgba(255, 252, 245, 0.25)';
    ctx.fillRect(x, y, 2, 1 + (i % 3));
  }
  for (let i = 0; i < 18; i++) {
    const sx = (i * 41 + 7) % 256;
    const sy = (i * 73 + 13) % 256;
    ctx.strokeStyle = 'rgba(84, 58, 34, 0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + ((i % 5) - 2) * 5, sy + 14 + (i % 16));
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createAnatomicalBoneGeometry(
  length: number,
  shaftRadius: number,
  knobRadius: number
): THREE.BufferGeometry {
  const half = length * 0.5;
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.001, -half),
    new THREE.Vector2(knobRadius * 0.86, -half + length * 0.03),
    new THREE.Vector2(knobRadius, -half + length * 0.08),
    new THREE.Vector2(shaftRadius * 1.18, -half + length * 0.17),
    new THREE.Vector2(shaftRadius * 0.94, -half + length * 0.36),
    new THREE.Vector2(shaftRadius * 0.9, 0),
    new THREE.Vector2(shaftRadius * 0.96, half - length * 0.34),
    new THREE.Vector2(shaftRadius * 1.22, half - length * 0.16),
    new THREE.Vector2(knobRadius * 1.04, half - length * 0.07),
    new THREE.Vector2(knobRadius * 0.82, half - length * 0.025),
    new THREE.Vector2(0.001, half),
  ];
  const geo = new THREE.LatheGeometry(pts, 12);
  geo.computeVertexNormals();
  return geo;
}

function createSculptedSkullGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.15, 24, 18);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    // Elongate cranial vault backward and narrow temples
    if (z < 0) z *= 1.22;
    x *= 0.86;
    if (y > 0) y *= 1.06;

    // Brow ridge above eye sockets
    if (z > 0.08 && y > 0.015 && y < 0.065 && Math.abs(x) < 0.095) {
      z += 0.022;
    }
    // Zygomatic cheekbones
    if (z > 0.04 && y < 0.0 && y > -0.065 && Math.abs(x) > 0.055) {
      x *= 1.12;
      z += 0.018;
    }
    // Recessed eye orbits
    if (z > 0.07 && y > -0.035 && y < 0.025 && Math.abs(x) > 0.024 && Math.abs(x) < 0.082) {
      z -= 0.036;
    }
    // Protruding maxilla (upper jaw)
    if (z > 0.06 && y < -0.045) {
      x *= 0.72;
      z += 0.028;
      y -= 0.022;
    }
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function createLorePlaqueTexture(
  icon: string,
  category: string,
  title: string,
  accent: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 280;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 512, 280);
  grad.addColorStop(0, '#1c120b');
  grad.addColorStop(1, '#2b1b10');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 280);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 7;
  ctx.strokeRect(10, 10, 492, 260);

  ctx.fillStyle = accent;
  ctx.font = 'bold 21px system-ui, sans-serif';
  ctx.fillText(`${icon}  ${category.toUpperCase()}`, 28, 52);

  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 30px system-ui, sans-serif';
  const words = title.split(' ');
  const lines: string[] = [];
  let cur = '';
  words.forEach((w) => {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > 446) {
      lines.push(cur);
      cur = w;
    } else {
      cur = test;
    }
  });
  if (cur) lines.push(cur);
  lines.slice(0, 2).forEach((l, i) => ctx.fillText(l, 28, 110 + i * 42));

  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('✋ Cliquer pour ouvrir le cours IT →', 28, 240);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const _raycaster = new THREE.Raycaster();
const _ndc = new THREE.Vector2();
const _forward = new THREE.Vector3();
const _wormPos = new THREE.Vector3();
const _wormNext = new THREE.Vector3();
const _wormTan = new THREE.Vector3();
const _wormRight = new THREE.Vector3();
const _wormUp = new THREE.Vector3();
const _wormWorldUp = new THREE.Vector3(0, 1, 0);
const _wormFallbackUp = new THREE.Vector3(1, 0, 0);
const _wormBasis = new THREE.Matrix4();
const _breachPt = new THREE.Vector3();
const _wormDummy = new THREE.Object3D();
const _wormRollQuat = new THREE.Quaternion();
const _wormRollAxis = new THREE.Vector3(0, 0, 1);

interface WormTrackSpec {
  centerX: number;
  centerZ: number;
  baseRadius: number;
  radialAmp: number;
  orbitSpeed: number;
  breachFreq: number;
  breachHeight: number;
  phase: number;
  spacing: number;
  bodyScale: number;
}

const ARRAKIS_WORM_TRACKS: WormTrackSpec[] = [
  {
    // Colossal Leviathan breaching right in the open dune valley ahead-left of player
    centerX: -18,
    centerZ: -38,
    baseRadius: 24,
    radialAmp: 5.5,
    orbitSpeed: 0.21,
    breachFreq: 1.05,
    breachHeight: 12.2,
    phase: -0.35,
    spacing: 0.095,
    bodyScale: 1.24,
  },
  {
    // Second huge sandworm breaching across the open eastern dune ridge ahead-right
    centerX: 28,
    centerZ: -36,
    baseRadius: 22,
    radialAmp: 4.5,
    orbitSpeed: -0.24,
    breachFreq: 1.15,
    breachHeight: 9.4,
    phase: 2.3,
    spacing: 0.09,
    bodyScale: 0.88,
  },
];

function getWormTrackPoint(track: WormTrackSpec, s: number, elapsed: number, out: THREE.Vector3) {
  const u = elapsed * track.orbitSpeed - s * track.spacing + track.phase;
  const rad = track.baseRadius + Math.sin(u * 1.9) * track.radialAmp;
  const wx = track.centerX + Math.cos(u) * rad;
  const wz = track.centerZ + Math.sin(u) * rad;
  const duneY = desertHeightAt(wx, wz, 'arakis');
  const wave = Math.sin(u * 4.4 * track.breachFreq) + 0.36 * Math.sin(u * 8.8 * track.breachFreq);
  const wy = duneY + wave * (track.breachHeight * 0.72) - 0.5;
  out.set(wx, wy, wz);
}

export function DesertPlanet3D({ planet }: { planet: DesertPlanetKind }) {
  const { navigatePlanet, playSound, sayPing, openGlossary, setView } = useQuest();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const cfg = DESERT_WORLD_CONFIG[planet];

  const [activeLore, setActiveLore] = useState<DesertLoreItem | null>(null);
  const [readIds, setReadIds] = useState<string[]>([]);
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);
  const [bottleStage, setBottleStage] = useState<'found' | 'taken' | 'uncorked' | 'reading' | null>(null);
  const [bottleTaken, setBottleTaken] = useState(false);
  const [dockOpen, setDockOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 640 : false
  );

  const actionsRef = useRef({ navigatePlanet, playSound, sayPing });
  actionsRef.current = { navigatePlanet, playSound, sayPing };

  const openModule = (item: DesertLoreItem) => {
    setActiveLore(item);
    setReadIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]));
  };

  const navRef = useRef({
    posX: 0,
    posZ: 12,
    yaw: 0,
    pitch: 0.08,
    dragging: false,
    lastX: 0,
    lastY: 0,
    keys: new Set<string>(),
    stepPhase: 0,
  });

  const holdKey = (code: string, active: boolean) => {
    if (active) navRef.current.keys.add(code);
    else navRef.current.keys.delete(code);
  };

  useEffect(() => {
    actionsRef.current.sayPing(cfg.pingMsg);
  }, [cfg.pingMsg]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const renderer = createThreeRenderer(container, isSoftwareGl);
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(cfg.fogColor);
    scene.fog = new THREE.FogExp2(cfg.fogColor, planet === 'arakis' ? 0.0023 : 0.0021);
    const envTex = attachStudioEnvironment(renderer, scene);

    const camera = new THREE.PerspectiveCamera(
      60,
      (container.clientWidth || 800) / (container.clientHeight || 500),
      0.1,
      1050
    );
    camera.rotation.order = 'YXZ';
    camera.position.set(0, 2.08, 12);

    const disposables: { dispose: () => void }[] = [envTex];
    const track = <T extends { dispose(): void }>(d: T): T => {
      disposables.push(d);
      return d;
    };
    const interactiveTargets: THREE.Object3D[] = [];

    // Warm Desert Lighting Rig
    const hemi = new THREE.HemisphereLight(
      planet === 'tataouine' ? 0xfef3c7 : 0xfdba74,
      planet === 'tataouine' ? 0x92400e : 0x3b1305,
      1.12
    );
    scene.add(hemi);

    const sunKey = new THREE.DirectionalLight(planet === 'tataouine' ? 0xfff3d6 : 0xffd7b0, 2.5);
    sunKey.position.set(planet === 'tataouine' ? -26 : 28, 28, -56);
    if (!isSoftwareGl) {
      sunKey.castShadow = true;
      sunKey.shadow.mapSize.set(2048, 2048);
      sunKey.shadow.camera.left = -46;
      sunKey.shadow.camera.right = 46;
      sunKey.shadow.camera.top = 46;
      sunKey.shadow.camera.bottom = -46;
      sunKey.shadow.bias = -0.0005;
      sunKey.shadow.normalBias = 0.025;
    }
    scene.add(sunKey);

    const bounceFill = new THREE.DirectionalLight(0xf59e0b, 0.52);
    bounceFill.position.set(-24, 8, 28);
    scene.add(bounceFill);

    // 1. Full 360° Atmospheric Desert Sky Dome & High-Altitude Starfield
    createPlanetarySkyDome360(scene, track, {
      zenith: cfg.skyTop,
      midSky: cfg.skyMid,
      horizon: cfg.skyHorizon,
      groundBounce: planet === 'arakis' ? '#5c240c' : '#78421a',
      cloudColor: planet === 'arakis' ? '253, 186, 116' : '254, 240, 138',
      cloudAlpha: planet === 'arakis' ? 0.24 : 0.18,
      milkyWayAlpha: planet === 'arakis' ? 0.16 : 0.12,
      sunAzimuthRad: planet === 'arakis' ? 0.48 : 0.72,
      sunElevation: 0.26,
      sunGlowColor: planet === 'arakis' ? 'rgba(251, 146, 60, 0.38)' : 'rgba(253, 224, 71, 0.34)',
      maxAnisotropy: maxAniso,
    });
    createFull360Starfield(scene, track, isSoftwareGl ? 650 : 1250, 0xfff7ed, 0xfde68a);

    // 2. High-Resolution 440m 360° Sculpted Sand Dune Terrain + Aeolian Normal Map
    const sandMaps = createDesertSandMaps(
      cfg.sandBase,
      cfg.sandHighlight,
      cfg.sandShadow,
      planet === 'arakis',
      maxAniso
    );
    const groundSegs = isSoftwareGl ? 104 : 140;
    const groundGeo = new THREE.PlaneGeometry(440, 440, groundSegs, groundSegs);
    groundGeo.rotateX(-Math.PI / 2);
    const pos = groundGeo.attributes.position as THREE.BufferAttribute;
    const vColors = new Float32Array(pos.count * 3);
    const tmpColor = new THREE.Color();
    const crestColor = new THREE.Color(planet === 'arakis' ? 0xffd194 : 0xffe4b5);
    const midColor = new THREE.Color(planet === 'arakis' ? 0xd98042 : 0xdfb87e);
    const troughColor = new THREE.Color(planet === 'arakis' ? 0x733214 : 0x996535);
    const spiceVeinColor = new THREE.Color(0x8c2f18);

    for (let i = 0; i < pos.count; i++) {
      const gx = pos.getX(i);
      const gz = pos.getZ(i);
      const gy = desertHeightAt(gx, gz, planet);
      pos.setY(i, gy);

      const hFactor = THREE.MathUtils.clamp(gy / (planet === 'arakis' ? 16.5 : 12.5), 0, 1);
      if (hFactor > 0.55) {
        tmpColor.lerpColors(midColor, crestColor, (hFactor - 0.55) / 0.45);
      } else {
        tmpColor.lerpColors(troughColor, midColor, hFactor / 0.55);
      }
      if (planet === 'arakis' && hFactor < 0.25 && Math.sin(gx * 0.14 + gz * 0.11) > 0.55) {
        tmpColor.lerp(spiceVeinColor, 0.35);
      }
      vColors[i * 3] = tmpColor.r;
      vColors[i * 3 + 1] = tmpColor.g;
      vColors[i * 3 + 2] = tmpColor.b;
    }
    groundGeo.setAttribute('color', new THREE.BufferAttribute(vColors, 3));
    groundGeo.computeVertexNormals();

    const sandMat = new THREE.MeshStandardMaterial({
      map: sandMaps.albedo,
      normalMap: sandMaps.normal,
      normalScale: new THREE.Vector2(0.95, 0.95),
      vertexColors: true,
      roughness: 0.88,
      metalness: 0.03,
    });
    const ground = new THREE.Mesh(groundGeo, sandMat);
    ground.receiveShadow = true;
    scene.add(ground);
    disposables.push(sandMaps.albedo, sandMaps.normal, groundGeo, sandMat);

    // Contact shadow decal material
    const shadowTex = createGroundContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(1, 1);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    disposables.push(shadowTex, shadowGeo, shadowMat);

    // Sandstone & Rock PBR Materials with Normal Maps
    const stoneMaps = createSandstoneStrataMaps(planet === 'arakis', maxAniso);
    const sandstoneMat = new THREE.MeshStandardMaterial({
      map: stoneMaps.albedo,
      normalMap: stoneMaps.normal,
      normalScale: new THREE.Vector2(0.95, 0.95),
      roughness: 0.88,
      metalness: 0.06,
    });
    const basaltMat = new THREE.MeshStandardMaterial({
      color: 0x3b2419,
      normalMap: stoneMaps.normal,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughness: 0.78,
      metalness: 0.18,
    });
    const metalMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      roughness: 0.34,
      metalness: 0.82,
    });
    const copperMat = new THREE.MeshStandardMaterial({
      color: 0xb45309,
      roughness: 0.28,
      metalness: 0.86,
    });
    const accentGlowMat = new THREE.MeshStandardMaterial({
      color: cfg.accentHex,
      emissive: cfg.accentHex,
      emissiveIntensity: 1.1,
      roughness: 0.25,
    });
    disposables.push(
      stoneMaps.albedo,
      stoneMaps.normal,
      sandstoneMat,
      basaltMat,
      metalMat,
      copperMat,
      accentGlowMat
    );

    // Scattered Desert Boulders & Distant Shield-Wall Canyon Mesas via InstancedMesh
    const boulderGeo = createSculptedRockGeometry(0.95, 1.15, 3.2);
    const boulderCount = 96;
    const boulders = new THREE.InstancedMesh(boulderGeo, sandstoneMat, boulderCount);
    boulders.castShadow = true;
    boulders.receiveShadow = true;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < boulderCount; i++) {
      const a = (i / boulderCount) * Math.PI * 2 + (i % 5) * 0.19;
      const dist = 15 + (i % 9) * 5.6;
      const bx = Math.cos(a) * dist + Math.sin(i * 4.1) * 2.2;
      const bz = Math.sin(a) * dist - 4 + Math.cos(i * 3.7) * 2.2;
      // Keep the mountain clearing around the Tataouine skeleton unobstructed
      const sc =
        planet === 'tataouine' && Math.hypot(bx - 33.9, bz + 36.2) < 5.2
          ? 0
          : 0.45 + (i % 5) * 0.36;
      dummy.position.set(bx, desertHeightAt(bx, bz, planet) + sc * 0.15, bz);
      dummy.rotation.set((i % 3) * 0.2, i * 0.9, ((i + 1) % 3) * 0.15);
      dummy.scale.set(sc * 1.3, sc * 0.72, sc);
      dummy.updateMatrix();
      boulders.setMatrixAt(i, dummy.matrix);
    }
    boulders.computeBoundingSphere();
    scene.add(boulders);
    disposables.push(boulderGeo);

    // 360° Two-Tier Sculpted Sandstone Shield-Wall & Stratified Canyon Mesa Horizons
    build360HorizonMountainRing({
      scene,
      track,
      heightAt: (x, z) => desertHeightAt(x, z, planet),
      baseColor: planet === 'arakis' ? 0x6b2f16 : 0xb47b45,
      roughness: 0.9,
      metalness: 0.06,
      normalMap: stoneMaps.normal,
      seed: planet === 'arakis' ? 8.4 : 3.6,
      innerCount: 30,
      outerCount: 36,
      innerRadius: 84,
      outerRadius: 146,
      heightScale: planet === 'arakis' ? 1.32 : 1.12,
      flatTopRatio: 0.42,
      strataPalette:
        planet === 'arakis'
          ? { base: 0x3b190b, mid: 0x8f4320, crest: 0xd9945a, bands: 14.0 }
          : { base: 0x6b4322, mid: 0xb47b45, crest: 0xe6c396, bands: 12.0 },
    });

    interface SandwormRuntime {
      track: WormTrackSpec;
      segs: THREE.Group[];
      segScales: number[];
      jawFlaps: THREE.Mesh[];
      plumePoints: THREE.Points;
      plumePositions: Float32Array;
      craterRing: THREE.Mesh;
      outerCraterRing: THREE.Mesh;
      debrisInst: THREE.InstancedMesh;
      debrisCount: number;
    }

    let skiffGroup: THREE.Group | null = null;
    let skiffShadow: THREE.Mesh | null = null;
    let skeletonBottleGroup: THREE.Group | null = null;
    let bottleHitMesh: THREE.Mesh | null = null;
    let bottleBeaconRing: THREE.Mesh | null = null;
    const vaporatorRotors: THREE.Group[] = [];
    const sandworms: SandwormRuntime[] = [];
    const orniWings: THREE.Mesh[] = [];
    let digitalTwinHolo: THREE.Mesh | null = null;
    let seismicRing: THREE.Mesh | null = null;

    navRef.current.posX = 0;
    navRef.current.posZ = 12;
    navRef.current.yaw = 0;
    navRef.current.pitch = 0.08;

    if (planet === 'tataouine') {
      const sun1Disc = createSolarDiscTexture('#fef08a', '#f59e0b');
      const sun1Corona = createSunCoronaTexture('rgba(253, 224, 71, 0.72)');
      const sun1Geo = new THREE.SphereGeometry(9.6, 32, 24);
      const sun1Mat = new THREE.MeshBasicMaterial({ map: sun1Disc, fog: false });
      const sun1 = new THREE.Mesh(sun1Geo, sun1Mat);
      sun1.position.set(-36, 42, -186);
      scene.add(sun1);

      const halo1Mat = new THREE.SpriteMaterial({
        map: sun1Corona,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      });
      const halo1 = new THREE.Sprite(halo1Mat);
      halo1.position.copy(sun1.position);
      halo1.scale.set(56, 56, 1);
      scene.add(halo1);

      const sun2Disc = createSolarDiscTexture('#fdba74', '#ea580c');
      const sun2Corona = createSunCoronaTexture('rgba(249, 115, 22, 0.75)');
      const sun2Geo = new THREE.SphereGeometry(6.4, 28, 22);
      const sun2Mat = new THREE.MeshBasicMaterial({ map: sun2Disc, fog: false });
      const sun2 = new THREE.Mesh(sun2Geo, sun2Mat);
      sun2.position.set(-9, 27, -190);
      scene.add(sun2);

      const halo2Mat = new THREE.SpriteMaterial({
        map: sun2Corona,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      });
      const halo2 = new THREE.Sprite(halo2Mat);
      halo2.position.copy(sun2.position);
      halo2.scale.set(38, 38, 1);
      scene.add(halo2);

      // 360° opposite sky companions: cratered Ghomrassen moon & distant ringed ochre giant
      const tatMoonTex = createCelestialSphereTexture('charon', track, maxAniso);
      const tatMoon = new THREE.Mesh(
        track(new THREE.SphereGeometry(7.5, 24, 18)),
        track(new THREE.MeshStandardMaterial({ map: tatMoonTex, roughness: 0.9, fog: false }))
      );
      tatMoon.position.set(145, 58, 138);
      scene.add(tatMoon);
      const tatMoonGlow = createGlowSprite(
        track,
        'rgba(254, 240, 138, 0.28)',
        'rgba(253, 224, 71, 0.1)',
        30,
        145,
        58,
        138
      );
      scene.add(tatMoonGlow);

      const tatGasTex = createCelestialSphereTexture('saturn', track, maxAniso);
      const tatGas = new THREE.Mesh(
        track(new THREE.SphereGeometry(11.5, 26, 20)),
        track(new THREE.MeshStandardMaterial({ map: tatGasTex, roughness: 0.85, fog: false }))
      );
      tatGas.position.set(-158, 54, 112);
      tatGas.rotation.z = 0.26;
      scene.add(tatGas);

      disposables.push(sun1Disc, sun1Corona, sun1Geo, sun1Mat, halo1Mat, sun2Disc, sun2Corona, sun2Geo, sun2Mat, halo2Mat);

      const plinthGeo = new THREE.CylinderGeometry(5.6, 6.2, 0.45, 28);
      const baseWallGeo = new THREE.CylinderGeometry(4.4, 4.75, 1.85, 28);
      const domeGeo = new THREE.SphereGeometry(4.38, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.52);
      const smallWallGeo = new THREE.CylinderGeometry(2.5, 2.75, 1.3, 22);
      const smallDomeGeo = new THREE.SphereGeometry(2.48, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.52);
      const slitMat = new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.5,
        roughness: 0.2,
      });

      const archShape = new THREE.Shape();
      archShape.moveTo(-1.4, 0);
      archShape.lineTo(-1.4, 1.7);
      archShape.absarc(0, 1.7, 1.4, Math.PI, 0, true);
      archShape.lineTo(1.4, 0);
      archShape.lineTo(0.85, 0);
      archShape.lineTo(0.85, 1.55);
      archShape.absarc(0, 1.55, 0.85, 0, Math.PI, false);
      archShape.lineTo(-0.85, 0);
      archShape.closePath();
      const archGeo = new THREE.ExtrudeGeometry(archShape, {
        depth: 1.35,
        bevelEnabled: true,
        bevelThickness: 0.08,
        bevelSize: 0.08,
        bevelSegments: 2,
      });
      const hatchGeo = new THREE.BoxGeometry(1.65, 2.25, 0.25);
      const dishGeo = new THREE.CylinderGeometry(0.85, 0.15, 0.45, 16);
      const pipeGeo = new THREE.CylinderGeometry(0.16, 0.18, 2.2, 10);
      disposables.push(plinthGeo, baseWallGeo, domeGeo, smallWallGeo, smallDomeGeo, slitMat, archGeo, hatchGeo, dishGeo, pipeGeo);

      const homestead = new THREE.Group();
      homestead.position.set(0, 0, -15.8);
      const plinth = new THREE.Mesh(plinthGeo, sandstoneMat);
      plinth.position.y = 0.2;
      plinth.receiveShadow = true;
      const baseWall = new THREE.Mesh(baseWallGeo, sandstoneMat);
      baseWall.position.y = 1.1;
      baseWall.castShadow = true;
      baseWall.receiveShadow = true;
      const dome = new THREE.Mesh(domeGeo, sandstoneMat);
      dome.position.y = 1.95;
      dome.castShadow = true;
      const archway = new THREE.Mesh(archGeo, sandstoneMat);
      archway.position.set(0, 0.2, 3.8);
      archway.castShadow = true;
      const hatch = new THREE.Mesh(hatchGeo, metalMat);
      hatch.position.set(0, 1.35, 4.18);
      const roofVent = new THREE.Mesh(pipeGeo, copperMat);
      roofVent.position.set(1.6, 5.4, -0.5);
      const dish = new THREE.Mesh(dishGeo, metalMat);
      dish.position.set(-1.7, 5.6, -0.2);
      dish.rotation.set(0.65, 0.3, 0);
      homestead.add(plinth, baseWall, dome, archway, hatch, roofVent, dish);

      for (let w = 0; w < 5; w++) {
        const wa = -0.9 + w * 0.45;
        if (Math.abs(wa) < 0.3) continue;
        const slit = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.28, 0.12), slitMat);
        slit.position.set(Math.sin(wa) * 4.48, 1.35, Math.cos(wa) * 4.48);
        slit.rotation.y = wa;
        homestead.add(slit);
        disposables.push(slit.geometry);
      }
      scene.add(homestead);

      [-10.8, 10.8].forEach((ox, idx) => {
        const sg = new THREE.Group();
        sg.position.set(ox, 0, -13.6);
        const sw = new THREE.Mesh(smallWallGeo, sandstoneMat);
        sw.position.y = 0.65;
        sw.castShadow = true;
        const sd = new THREE.Mesh(smallDomeGeo, sandstoneMat);
        sd.position.y = 1.25;
        sd.castShadow = true;
        const sHatch = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.5, 0.3), metalMat);
        sHatch.position.set(idx === 0 ? 0.5 : -0.5, 0.75, 2.45);
        disposables.push(sHatch.geometry);
        sg.add(sw, sd, sHatch);
        scene.add(sg);
      });

      const padGeo = new THREE.CylinderGeometry(1.15, 1.35, 0.3, 12);
      const cisternGeo = new THREE.CylinderGeometry(0.62, 0.68, 1.65, 14);
      const mastGeo = new THREE.CylinderGeometry(0.18, 0.3, 6.8, 12);
      const coilGeo = new THREE.TorusGeometry(0.42, 0.06, 8, 18);
      coilGeo.rotateX(Math.PI / 2);
      const vaneGeo = new THREE.BoxGeometry(1.65, 0.1, 0.26);
      disposables.push(padGeo, cisternGeo, mastGeo, coilGeo, vaneGeo);

      [
        [-10.4, -4.2],
        [10.8, -6.2],
        [-13.2, 3.0],
      ].forEach(([vx, vz]) => {
        const vg = new THREE.Group();
        vg.position.set(vx, desertHeightAt(vx, vz, planet), vz);

        const pad = new THREE.Mesh(padGeo, sandstoneMat);
        pad.position.y = 0.15;
        const cistern = new THREE.Mesh(cisternGeo, metalMat);
        cistern.position.y = 1.05;
        cistern.castShadow = true;
        const mast = new THREE.Mesh(mastGeo, metalMat);
        mast.position.y = 4.2;
        mast.castShadow = true;
        vg.add(pad, cistern, mast);

        for (let c = 0; c < 4; c++) {
          const coil = new THREE.Mesh(coilGeo, copperMat);
          coil.position.y = 2.6 + c * 0.45;
          vg.add(coil);
        }

        const rotor = new THREE.Group();
        rotor.position.y = 7.45;
        const v1 = new THREE.Mesh(vaneGeo, accentGlowMat);
        const v2 = new THREE.Mesh(vaneGeo, metalMat);
        v2.rotation.y = Math.PI / 2;
        rotor.add(v1, v2);
        vg.add(rotor);
        vaporatorRotors.push(rotor);
        scene.add(vg);
      });

      const skiff = new THREE.Group();
      skiff.position.set(8.4, 0.85, -0.4);
      skiff.rotation.y = -0.52;

      const skiffShape = new THREE.Shape();
      skiffShape.moveTo(-1.05, 1.9);
      skiffShape.lineTo(1.05, 1.9);
      skiffShape.quadraticCurveTo(1.25, 0.2, 0.95, -1.7);
      skiffShape.quadraticCurveTo(0, -2.55, -0.95, -1.7);
      skiffShape.quadraticCurveTo(-1.25, 0.2, -1.05, 1.9);
      const hullGeo = new THREE.ExtrudeGeometry(skiffShape, {
        depth: 0.46,
        bevelEnabled: true,
        bevelThickness: 0.12,
        bevelSize: 0.14,
        bevelSegments: 3,
      });
      hullGeo.rotateX(Math.PI / 2);

      const hullMat = new THREE.MeshPhysicalMaterial({
        color: 0xb45309,
        roughness: 0.36,
        metalness: 0.35,
        clearcoat: 0.45,
        clearcoatRoughness: 0.35,
      });
      const trimMat = new THREE.MeshStandardMaterial({ color: 0xf1d5aa, roughness: 0.5, metalness: 0.15 });
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        roughness: 0.08,
        metalness: 0.15,
        transparent: true,
        opacity: isSoftwareGl ? 0.55 : 0.65,
        clearcoat: 1.0,
      });
      const nacGeo = new THREE.CylinderGeometry(0.28, 0.34, 1.85, 14);
      nacGeo.rotateX(Math.PI / 2);
      const intakeGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.1, 12);
      intakeGeo.rotateX(Math.PI / 2);
      const shieldGeo = new THREE.CylinderGeometry(1.05, 1.12, 0.48, 16, 1, true, -Math.PI * 0.38, Math.PI * 0.76);
      const seatGeo = new THREE.BoxGeometry(0.55, 0.48, 0.5);
      disposables.push(hullGeo, hullMat, trimMat, glassMat, nacGeo, intakeGeo, shieldGeo, seatGeo);

      const hull = new THREE.Mesh(hullGeo, hullMat);
      hull.position.y = 0.24;
      hull.castShadow = true;
      skiff.add(hull);

      const cowl = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.18, 1.4), trimMat);
      cowl.position.set(0, 0.3, -1.25);
      disposables.push(cowl.geometry);
      skiff.add(cowl);

      [-0.45, 0.45].forEach((sx) => {
        const seat = new THREE.Mesh(seatGeo, sandstoneMat);
        seat.position.set(sx, 0.38, 0.45);
        skiff.add(seat);
      });

      const shield = new THREE.Mesh(shieldGeo, glassMat);
      shield.position.set(0, 0.52, -0.35);
      shield.rotation.x = -0.4;
      skiff.add(shield);

      [-1.38, 1.38].forEach((nx) => {
        const nac = new THREE.Mesh(nacGeo, metalMat);
        nac.position.set(nx, 0.18, 1.05);
        nac.castShadow = true;
        const glow = new THREE.Mesh(intakeGeo, accentGlowMat);
        glow.position.set(nx, 0.18, 1.98);
        skiff.add(nac, glow);
      });

      scene.add(skiff);
      skiffGroup = skiff;

      skiffShadow = new THREE.Mesh(shadowGeo, shadowMat);
      skiffShadow.position.set(8.4, 0.03, -0.4);
      skiffShadow.scale.set(3.8, 1, 5.4);
      scene.add(skiffShadow);

      // Tataouine Mountain Range Pass (Northeast) + Sand Footprint Trail + Skeleton Holding Corked Bottle
      const mountainSpecs = [
        { x: 24, z: -42, r: 9.2, h: 18.5, seed: 1.4 },
        { x: 31, z: -49, r: 11.4, h: 25.5, seed: 2.8 },
        { x: 43, z: -47, r: 10.8, h: 23.0, seed: 4.1 },
        { x: 48, z: -36, r: 9.8, h: 19.5, seed: 5.3 },
        { x: 45, z: -25, r: 7.4, h: 13.5, seed: 6.7 },
        { x: 18, z: -34, r: 6.6, h: 12.2, seed: 3.3 },
        // Mountain shoulder rising directly behind the skeleton so his back leans against the cliff face
        { x: 37.7, z: -39.9, r: 5.5, h: 13.5, seed: 7.2 },
      ];
      mountainSpecs.forEach((mk) => {
        const mGeo = createSculptedRockGeometry(mk.r, mk.h, mk.seed);
        disposables.push(mGeo);
        const mMesh = new THREE.Mesh(mGeo, sandstoneMat);
        const baseH = desertHeightAt(mk.x, mk.z, 'tataouine');
        mMesh.position.set(mk.x, baseH + mk.h * 0.42, mk.z);
        mMesh.castShadow = true;
        mMesh.receiveShadow = true;
        scene.add(mMesh);
      });

      // Footprint trail winding from the outpost into the mountain pass
      const trailCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(3.4, 0, 5.4),
        new THREE.Vector3(7.4, 0, -2.5),
        new THREE.Vector3(12.8, 0, -10.5),
        new THREE.Vector3(19.2, 0, -18.8),
        new THREE.Vector3(25.4, 0, -26.8),
        new THREE.Vector3(30.4, 0, -32.6),
        new THREE.Vector3(32.8, 0, -35.0),
      ]);
      const footTex = createFootprintDecalTexture();
      const footGeo = new THREE.PlaneGeometry(0.36, 0.66);
      footGeo.rotateX(-Math.PI / 2);
      const footMat = new THREE.MeshBasicMaterial({
        map: footTex,
        transparent: true,
        opacity: 0.94,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      });
      disposables.push(footTex, footGeo, footMat);

      const stepCount = 54;
      const footprintsMesh = new THREE.InstancedMesh(footGeo, footMat, stepCount);
      const fpDummy = new THREE.Object3D();
      const fpUp = new THREE.Vector3();
      const fpTan = new THREE.Vector3();
      const fpRight = new THREE.Vector3();
      const fpBasis = new THREE.Matrix4();

      for (let i = 0; i < stepCount; i++) {
        const t = i / (stepCount - 1);
        const pt = trailCurve.getPointAt(t);
        const tan = trailCurve.getTangentAt(t);
        const side = i % 2 === 0 ? -0.22 : 0.22;
        const fx = pt.x - tan.z * side;
        const fz = pt.z + tan.x * side;
        const fy = desertHeightAt(fx, fz, 'tataouine') + 0.045;

        const hx = (desertHeightAt(fx + 0.35, fz, 'tataouine') - desertHeightAt(fx - 0.35, fz, 'tataouine')) / 0.7;
        const hz = (desertHeightAt(fx, fz + 0.35, 'tataouine') - desertHeightAt(fx, fz - 0.35, 'tataouine')) / 0.7;
        fpUp.set(-hx, 1, -hz).normalize();
        fpRight.crossVectors(fpUp, new THREE.Vector3(tan.x, 0, tan.z).normalize()).normalize();
        fpTan.crossVectors(fpRight, fpUp).normalize();
        fpBasis.makeBasis(fpRight, fpUp, fpTan);

        fpDummy.position.set(fx, fy, fz);
        fpDummy.quaternion.setFromRotationMatrix(fpBasis);
        fpDummy.scale.set(i % 2 === 0 ? -1 : 1, 1, 1);
        fpDummy.updateMatrix();
        footprintsMesh.setMatrixAt(i, fpDummy.matrix);
      }
      footprintsMesh.computeBoundingSphere();
      scene.add(footprintsMesh);

      // Upright Anatomically Faithful Human Skeleton (based on reference anatomy) leaning against a dark basalt crag
      const skelX = 33.9;
      const skelZ = -36.2;
      const skelY = desertHeightAt(skelX, skelZ, 'tataouine');
      const skeletonGroup = new THREE.Group();
      skeletonGroup.position.set(skelX, skelY, skelZ);
      skeletonGroup.rotation.y = Math.atan2(-0.72, 0.7);
      skeletonGroup.scale.setScalar(1.36);
      scene.add(skeletonGroup);

      const boneTex = createAgedBoneTexture(maxAniso);
      const boneMat = new THREE.MeshStandardMaterial({
        map: boneTex,
        color: 0xf4f0e8,
        emissive: 0x453e34,
        emissiveIntensity: 0.28,
        roughness: 0.42,
        metalness: 0.06,
      });
      const discMat = new THREE.MeshStandardMaterial({
        color: 0x786d5f,
        roughness: 0.85,
      });
      const boneDarkMat = new THREE.MeshStandardMaterial({
        color: 0x160e09,
        roughness: 0.95,
      });
      const toothMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0x453e34,
        emissiveIntensity: 0.22,
        roughness: 0.28,
      });
      const bottleGlassMat = new THREE.MeshPhysicalMaterial({
        color: 0x34d399,
        emissive: 0x059669,
        emissiveIntensity: 0.48,
        roughness: 0.08,
        metalness: 0.1,
        transparent: true,
        opacity: 0.78,
        clearcoat: 1.0,
      });
      const corkMat = new THREE.MeshStandardMaterial({
        color: 0x92400e,
        roughness: 0.85,
      });
      const scrollPaperMat = new THREE.MeshStandardMaterial({
        color: 0xfef3c7,
        emissive: 0xb45309,
        emissiveIntensity: 0.28,
        roughness: 0.78,
      });
      const beaconRingGeo = new THREE.RingGeometry(0.28, 0.38, 24);
      beaconRingGeo.rotateX(-Math.PI / 2);
      const beaconRingMat = new THREE.MeshBasicMaterial({
        color: 0xfbbf24,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
      });

      // Sternum (manubrium + body + xiphoid)
      const sternumShape = new THREE.Shape();
      sternumShape.moveTo(-0.028, 0.12);
      sternumShape.lineTo(0.028, 0.12);
      sternumShape.lineTo(0.02, 0.065);
      sternumShape.lineTo(0.017, -0.075);
      sternumShape.lineTo(0, -0.115);
      sternumShape.lineTo(-0.017, -0.075);
      sternumShape.lineTo(-0.02, 0.065);
      sternumShape.closePath();
      const sternumGeo = new THREE.ExtrudeGeometry(sternumShape, {
        depth: 0.016,
        bevelEnabled: true,
        bevelThickness: 0.005,
        bevelSize: 0.005,
        bevelSegments: 2,
      });

      // Scapula (triangular shoulder blade)
      const scapulaShape = new THREE.Shape();
      scapulaShape.moveTo(0, 0);
      scapulaShape.lineTo(0.11, 0.02);
      scapulaShape.lineTo(0.095, -0.14);
      scapulaShape.lineTo(0.015, -0.17);
      scapulaShape.closePath();
      const scapulaGeo = new THREE.ExtrudeGeometry(scapulaShape, {
        depth: 0.014,
        bevelEnabled: true,
        bevelThickness: 0.005,
        bevelSize: 0.005,
        bevelSegments: 2,
      });

      // Iliac wing (bowl pelvis wing)
      const iliacShape = new THREE.Shape();
      iliacShape.moveTo(0.02, -0.02);
      iliacShape.quadraticCurveTo(0.12, -0.04, 0.165, 0.05);
      iliacShape.quadraticCurveTo(0.175, 0.15, 0.085, 0.165);
      iliacShape.quadraticCurveTo(0.02, 0.14, 0.01, 0.04);
      iliacShape.closePath();
      const iliacGeo = new THREE.ExtrudeGeometry(iliacShape, {
        depth: 0.028,
        bevelEnabled: true,
        bevelThickness: 0.01,
        bevelSize: 0.01,
        bevelSegments: 2,
      });

      const pubicArchCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.095, 0.01, 0.01),
        new THREE.Vector3(0.09, -0.085, 0.025),
        new THREE.Vector3(0.032, -0.085, 0.038),
        new THREE.Vector3(0.005, -0.045, 0.045),
      ]);
      const pubicArchGeo = new THREE.TubeGeometry(pubicArchCurve, 12, 0.014, 7, false);

      const sacrumGeo = new THREE.ConeGeometry(0.056, 0.145, 6);
      sacrumGeo.rotateX(Math.PI);

      const lumbarVertGeo = new THREE.CylinderGeometry(0.034, 0.036, 0.032, 12);
      const discGeo = new THREE.CylinderGeometry(0.031, 0.031, 0.01, 10);
      const cervVertGeo = new THREE.CylinderGeometry(0.024, 0.026, 0.022, 10);
      const transverseWingGeo = new THREE.BoxGeometry(0.095, 0.011, 0.014);

      const skullGeo = createSculptedSkullGeometry();
      const mandibleCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.072, 0.045, -0.025),
        new THREE.Vector3(-0.068, -0.022, 0.005),
        new THREE.Vector3(-0.052, -0.052, 0.058),
        new THREE.Vector3(0, -0.062, 0.098),
        new THREE.Vector3(0.052, -0.052, 0.058),
        new THREE.Vector3(0.068, -0.022, 0.005),
        new THREE.Vector3(0.072, 0.045, -0.025),
      ]);
      const mandibleGeo = new THREE.TubeGeometry(mandibleCurve, 18, 0.016, 8, false);
      const eyeSocketGeo = new THREE.SphereGeometry(0.027, 10, 10);
      const noseHollowGeo = new THREE.ConeGeometry(0.018, 0.044, 4);
      const nasalSeptumGeo = new THREE.BoxGeometry(0.004, 0.032, 0.014);
      const toothGeo = new THREE.BoxGeometry(0.012, 0.014, 0.011);

      const femurGeo = createAnatomicalBoneGeometry(0.44, 0.021, 0.041);
      const femNeckGeo = createAnatomicalBoneGeometry(0.078, 0.015, 0.023);
      const hipBallGeo = new THREE.SphereGeometry(0.027, 10, 10);
      const tibiaGeo = createAnatomicalBoneGeometry(0.41, 0.02, 0.038);
      const fibulaGeo = createAnatomicalBoneGeometry(0.39, 0.01, 0.018);
      const patellaGeo = new THREE.SphereGeometry(0.027, 10, 10);

      const humerusGeo = createAnatomicalBoneGeometry(0.33, 0.017, 0.032);
      const radiusGeo = createAnatomicalBoneGeometry(0.28, 0.012, 0.021);
      const ulnaGeo = createAnatomicalBoneGeometry(0.29, 0.011, 0.021);
      const carpalGeo = new THREE.BoxGeometry(0.046, 0.024, 0.022);
      const metacarpalGeo = createAnatomicalBoneGeometry(0.055, 0.0055, 0.009);
      const phalanxGeo = createAnatomicalBoneGeometry(0.044, 0.0045, 0.0075);

      const tarsalGeo = new THREE.BoxGeometry(0.058, 0.036, 0.075);
      const metatarsalGeo = createAnatomicalBoneGeometry(0.078, 0.0065, 0.011);
      const toeGeo = createAnatomicalBoneGeometry(0.036, 0.005, 0.008);

      const clavicleCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.022, 0, 0.088),
        new THREE.Vector3(0.095, 0.016, 0.085),
        new THREE.Vector3(0.165, 0.006, 0.022),
        new THREE.Vector3(0.215, 0.016, 0.002),
      ]);
      const clavicleGeo = new THREE.TubeGeometry(clavicleCurve, 12, 0.011, 8, false);

      // 10 anatomically proportioned rib curves (1-7 true ribs joining sternum, 8-9 costal arch, 10 floating)
      const ribGeos: THREE.BufferGeometry[] = [];
      for (let r = 0; r < 10; r++) {
        const t = r / 9;
        const w = 0.115 + Math.sin(Math.pow(t, 0.65) * Math.PI * 0.92) * 0.082;
        const d = 0.088 + Math.sin(t * Math.PI * 0.85) * 0.045;
        if (r < 7) {
          const ribCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0.018, 0.015, -0.038),
            new THREE.Vector3(w * 0.82, 0.006, -0.02),
            new THREE.Vector3(w, -0.015, d * 0.45),
            new THREE.Vector3(w * 0.72, -0.035, d * 0.96),
            new THREE.Vector3(0.022, -0.02 + r * 0.002, 0.096),
          ]);
          ribGeos.push(new THREE.TubeGeometry(ribCurve, 14, 0.009, 6, false));
        } else if (r < 9) {
          const ribCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0.018, 0.012, -0.038),
            new THREE.Vector3(w * 0.85, 0.0, -0.01),
            new THREE.Vector3(w * 0.94, -0.026, d * 0.55),
            new THREE.Vector3(w * 0.48, -0.018, d * 0.95),
          ]);
          ribGeos.push(new THREE.TubeGeometry(ribCurve, 12, 0.0085, 6, false));
        } else {
          const ribCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0.018, 0.01, -0.038),
            new THREE.Vector3(w * 0.68, -0.012, -0.005),
            new THREE.Vector3(w * 0.78, -0.032, 0.032),
          ]);
          ribGeos.push(new THREE.TubeGeometry(ribCurve, 10, 0.008, 6, false));
        }
      }

      const bottleBodyGeo = new THREE.CylinderGeometry(0.078, 0.084, 0.26, 18);
      const bottleNeckGeo = new THREE.CylinderGeometry(0.03, 0.052, 0.1, 14);
      const bottleLipGeo = new THREE.TorusGeometry(0.034, 0.009, 8, 16);
      const corkGeo = new THREE.CylinderGeometry(0.026, 0.022, 0.055, 12);
      const scrollGeo = new THREE.CylinderGeometry(0.026, 0.026, 0.18, 12);
      const scrollBandGeo = new THREE.TorusGeometry(0.028, 0.005, 6, 12);
      const bottleHitGeo = new THREE.BoxGeometry(1.85, 2.4, 1.85);

      disposables.push(
        boneTex,
        boneMat,
        discMat,
        boneDarkMat,
        toothMat,
        bottleGlassMat,
        corkMat,
        scrollPaperMat,
        beaconRingGeo,
        beaconRingMat,
        sternumGeo,
        scapulaGeo,
        iliacGeo,
        pubicArchGeo,
        sacrumGeo,
        lumbarVertGeo,
        discGeo,
        cervVertGeo,
        transverseWingGeo,
        skullGeo,
        mandibleGeo,
        eyeSocketGeo,
        noseHollowGeo,
        nasalSeptumGeo,
        toothGeo,
        femurGeo,
        femNeckGeo,
        hipBallGeo,
        tibiaGeo,
        fibulaGeo,
        patellaGeo,
        humerusGeo,
        radiusGeo,
        ulnaGeo,
        carpalGeo,
        metacarpalGeo,
        phalanxGeo,
        tarsalGeo,
        metatarsalGeo,
        toeGeo,
        clavicleGeo,
        ...ribGeos,
        bottleBodyGeo,
        bottleNeckGeo,
        bottleLipGeo,
        corkGeo,
        scrollGeo,
        scrollBandGeo,
        bottleHitGeo
      );

      const skelShadow = new THREE.Mesh(shadowGeo, shadowMat);
      skelShadow.position.set(0.04, 0.03, 0.12);
      skelShadow.scale.set(1.25, 1, 1.35);
      skeletonGroup.add(skelShadow);

      const skelLight = new THREE.PointLight(0xfff4dc, 3.2, 13, 1.35);
      skelLight.position.set(-0.55, 2.25, 1.9);
      skeletonGroup.add(skelLight);

      // Lean slightly back so shoulder blades & pelvis rest partially against the mountain face behind
      const bodyRig = new THREE.Group();
      bodyRig.position.set(0, 0, -0.18);
      bodyRig.rotation.x = -0.16;
      skeletonGroup.add(bodyRig);

      // Legs: Feet (Tarsals + 5 Fanned Metatarsals/Toes), Paired Tibia + Fibula, Patella Kneecap, Angled Femur + Hip Ball
      [-1, 1].forEach((side) => {
        // Foot planted on the sand
        const tarsal = new THREE.Mesh(tarsalGeo, boneMat);
        tarsal.position.set(side * 0.095, 0.038, 0.015);
        tarsal.castShadow = true;
        bodyRig.add(tarsal);

        for (let t = 0; t < 5; t++) {
          const spread = (t - 2) * 0.015 * side;
          const yaw = (t - 2) * 0.06 * side;
          const mt = new THREE.Mesh(metatarsalGeo, boneMat);
          mt.position.set(side * 0.095 + spread, 0.025, 0.085);
          mt.rotation.set(Math.PI * 0.46, yaw, 0);
          mt.castShadow = true;
          bodyRig.add(mt);

          const toe = new THREE.Mesh(toeGeo, boneMat);
          toe.position.set(side * 0.095 + spread * 1.35, 0.016, 0.14);
          toe.rotation.set(Math.PI * 0.49, yaw, 0);
          bodyRig.add(toe);
        }

        // Paired Tibia (inner thick shinbone) + Fibula (outer slender bone)
        const tibia = new THREE.Mesh(tibiaGeo, boneMat);
        tibia.position.set(side * 0.096, 0.28, 0);
        tibia.rotation.z = side * -0.025;
        tibia.castShadow = true;
        bodyRig.add(tibia);

        const fibula = new THREE.Mesh(fibulaGeo, boneMat);
        fibula.position.set(side * 0.132, 0.275, -0.012);
        fibula.rotation.z = side * -0.015;
        fibula.castShadow = true;
        bodyRig.add(fibula);

        // Kneecap (Patella)
        const patella = new THREE.Mesh(patellaGeo, boneMat);
        patella.position.set(side * 0.104, 0.505, 0.034);
        patella.scale.set(0.95, 1.05, 0.65);
        bodyRig.add(patella);

        // Femur angling outward from knee to hip + femoral neck & ball into pelvis socket
        const femur = new THREE.Mesh(femurGeo, boneMat);
        femur.position.set(side * 0.134, 0.74, 0);
        femur.rotation.z = side * -0.115;
        femur.castShadow = true;
        bodyRig.add(femur);

        const femNeck = new THREE.Mesh(femNeckGeo, boneMat);
        femNeck.position.set(side * 0.134, 0.955, 0.005);
        femNeck.rotation.z = side * 0.85;
        bodyRig.add(femNeck);

        const hipBall = new THREE.Mesh(hipBallGeo, boneMat);
        hipBall.position.set(side * 0.105, 0.972, 0.008);
        bodyRig.add(hipBall);
      });

      // Bowl Pelvis (Sacrum + Flared Iliac Wings + Pubic Arch & Ischial Loops)
      const pelvisGroup = new THREE.Group();
      pelvisGroup.position.set(0, 1.01, -0.01);
      const sacrum = new THREE.Mesh(sacrumGeo, boneMat);
      sacrum.position.set(0, 0.03, -0.032);
      sacrum.scale.set(1.05, 1, 0.6);
      sacrum.castShadow = true;
      pelvisGroup.add(sacrum);

      [-1, 1].forEach((side) => {
        const ilium = new THREE.Mesh(iliacGeo, boneMat);
        ilium.position.set(side * 0.018, -0.01, -0.02);
        ilium.rotation.set(0.28, side * -0.52, side * -0.12);
        ilium.scale.x = side;
        ilium.castShadow = true;
        pelvisGroup.add(ilium);

        const pArch = new THREE.Mesh(pubicArchGeo, boneMat);
        pArch.position.set(0, -0.02, 0);
        pArch.scale.x = side;
        pArch.castShadow = true;
        pelvisGroup.add(pArch);
      });
      bodyRig.add(pelvisGroup);

      // Lumbar Spine (5 vertebrae + dark intervertebral discs + transverse wings)
      for (let v = 0; v < 5; v++) {
        const vy = 1.13 + v * 0.044;
        const lv = new THREE.Mesh(lumbarVertGeo, boneMat);
        lv.position.set(0, vy, -0.032);
        lv.castShadow = true;
        bodyRig.add(lv);

        const disc = new THREE.Mesh(discGeo, discMat);
        disc.position.set(0, vy + 0.022, -0.032);
        bodyRig.add(disc);

        const wing = new THREE.Mesh(transverseWingGeo, boneMat);
        wing.position.set(0, vy, -0.044);
        bodyRig.add(wing);
      }

      // Thoracic Spine + Scapulae + 10-Pair Ribcage + Dagger Sternum + S-Clavicles
      for (let v = 0; v < 9; v++) {
        const ty = 1.35 + v * 0.036;
        const tv = new THREE.Mesh(lumbarVertGeo, boneMat);
        tv.scale.set(0.84, 0.85, 0.84);
        tv.position.set(0, ty, -0.038);
        bodyRig.add(tv);
      }

      [-1, 1].forEach((side) => {
        const scap = new THREE.Mesh(scapulaGeo, boneMat);
        scap.position.set(side * 0.045, 1.66, -0.072);
        scap.rotation.y = side * -0.22;
        scap.scale.x = side;
        scap.castShadow = true;
        bodyRig.add(scap);

        const clav = new THREE.Mesh(clavicleGeo, boneMat);
        clav.position.set(0, 1.675, 0);
        clav.scale.x = side;
        clav.castShadow = true;
        bodyRig.add(clav);
      });

      ribGeos.forEach((rGeo, idx) => {
        const ry = 1.66 - idx * 0.033;
        [-1, 1].forEach((side) => {
          const rib = new THREE.Mesh(rGeo, boneMat);
          rib.position.set(0, ry, 0);
          rib.scale.x = side;
          rib.castShadow = true;
          bodyRig.add(rib);
        });
      });

      const sternum = new THREE.Mesh(sternumGeo, boneMat);
      sternum.position.set(0, 1.56, 0.092);
      sternum.rotation.x = 0.08;
      sternum.castShadow = true;
      bodyRig.add(sternum);

      // Cervical Spine (6 Neck Vertebrae with Transverse Processes)
      for (let c = 0; c < 6; c++) {
        const cy = 1.7 + c * 0.028;
        const cv = new THREE.Mesh(cervVertGeo, boneMat);
        cv.position.set(0, cy, -0.015);
        bodyRig.add(cv);

        const cWing = new THREE.Mesh(transverseWingGeo, boneMat);
        cWing.scale.set(0.75, 0.85, 0.85);
        cWing.position.set(0, cy, -0.02);
        bodyRig.add(cWing);
      }

      // Detailed Skull (Cranium, Cheekbones, Eye Orbits, Nasal Septum, Upper & Lower Teeth, Jaw)
      const skull = new THREE.Group();
      skull.position.set(0, 1.98, 0.015);
      skull.rotation.set(0.06, -0.08, 0);

      const cranium = new THREE.Mesh(skullGeo, boneMat);
      cranium.castShadow = true;
      skull.add(cranium);

      [-0.046, 0.046].forEach((ex) => {
        const eye = new THREE.Mesh(eyeSocketGeo, boneDarkMat);
        eye.position.set(ex, -0.005, 0.115);
        eye.scale.set(1.02, 0.92, 0.86);
        skull.add(eye);
      });

      const noseHollow = new THREE.Mesh(noseHollowGeo, boneDarkMat);
      noseHollow.position.set(0, -0.048, 0.132);
      noseHollow.rotation.x = -0.35;
      skull.add(noseHollow);

      const septum = new THREE.Mesh(nasalSeptumGeo, boneMat);
      septum.position.set(0, -0.048, 0.145);
      skull.add(septum);

      for (let t = -3; t <= 3; t++) {
        const uTooth = new THREE.Mesh(toothGeo, toothMat);
        uTooth.position.set(t * 0.0135, -0.093, 0.138 - Math.abs(t) * 0.0055);
        skull.add(uTooth);
      }

      const mandibleGroup = new THREE.Group();
      mandibleGroup.position.set(0, -0.072, 0.022);
      mandibleGroup.rotation.x = 0.09;
      const mandible = new THREE.Mesh(mandibleGeo, boneMat);
      mandible.castShadow = true;
      mandibleGroup.add(mandible);
      for (let t = -3; t <= 3; t++) {
        const lTooth = new THREE.Mesh(toothGeo, toothMat);
        lTooth.position.set(t * 0.013, -0.036, 0.112 - Math.abs(t) * 0.0055);
        mandibleGroup.add(lTooth);
      }
      skull.add(mandibleGroup);
      bodyRig.add(skull);

      // Left Arm (Humerus + Paired Radius/Ulna + Carpal Wrist + 5 Splayed Fingers matching reference image)
      const leftShoulder = new THREE.Group();
      leftShoulder.position.set(-0.225, 1.65, 0);
      leftShoulder.rotation.z = -0.08;
      bodyRig.add(leftShoulder);

      const lHumerus = new THREE.Mesh(humerusGeo, boneMat);
      lHumerus.position.set(0, -0.165, 0);
      lHumerus.castShadow = true;
      leftShoulder.add(lHumerus);

      const leftElbow = new THREE.Group();
      leftElbow.position.set(0, -0.33, 0);
      leftElbow.rotation.z = -0.18;
      leftShoulder.add(leftElbow);

      const lRadius = new THREE.Mesh(radiusGeo, boneMat);
      lRadius.position.set(-0.014, -0.14, 0.006);
      lRadius.castShadow = true;
      leftElbow.add(lRadius);

      const lUlna = new THREE.Mesh(ulnaGeo, boneMat);
      lUlna.position.set(0.015, -0.145, -0.006);
      lUlna.castShadow = true;
      leftElbow.add(lUlna);

      const lCarpal = new THREE.Mesh(carpalGeo, boneMat);
      lCarpal.position.set(0, -0.295, 0);
      leftElbow.add(lCarpal);

      for (let f = 0; f < 5; f++) {
        const angle = f === 0 ? -0.45 : (f - 2.4) * 0.12;
        const lenScale = f === 0 ? 0.72 : f === 2 ? 1.05 : f === 4 ? 0.8 : 0.94;
        const fg = new THREE.Group();
        fg.position.set(-0.02 + f * 0.01, -0.31, 0);
        fg.rotation.z = angle;

        const mc = new THREE.Mesh(metacarpalGeo, boneMat);
        mc.position.y = -0.028 * lenScale;
        mc.scale.y = lenScale;
        fg.add(mc);

        const p1 = new THREE.Mesh(phalanxGeo, boneMat);
        p1.position.y = -0.076 * lenScale;
        p1.scale.y = lenScale;
        fg.add(p1);

        const p2 = new THREE.Mesh(phalanxGeo, boneMat);
        p2.position.y = -0.114 * lenScale;
        p2.scale.set(0.85, lenScale * 0.75, 0.85);
        fg.add(p2);

        leftElbow.add(fg);
      }

      // Right Arm (Humerus + Paired Radius/Ulna + Carpal Wrist + 5 Splayed Fingers resting naturally beside body)
      const rightShoulder = new THREE.Group();
      rightShoulder.position.set(0.225, 1.65, 0);
      rightShoulder.rotation.set(0.04, 0, 0.09);
      bodyRig.add(rightShoulder);

      const rHumerus = new THREE.Mesh(humerusGeo, boneMat);
      rHumerus.position.set(0, -0.165, 0);
      rHumerus.castShadow = true;
      rightShoulder.add(rHumerus);

      const rightElbow = new THREE.Group();
      rightElbow.position.set(0, -0.33, 0);
      rightElbow.rotation.set(-0.14, 0, 0.16);
      rightShoulder.add(rightElbow);

      const rRadius = new THREE.Mesh(radiusGeo, boneMat);
      rRadius.position.set(-0.014, -0.14, 0.006);
      rRadius.castShadow = true;
      rightElbow.add(rRadius);

      const rUlna = new THREE.Mesh(ulnaGeo, boneMat);
      rUlna.position.set(0.015, -0.145, -0.006);
      rUlna.castShadow = true;
      rightElbow.add(rUlna);

      const rCarpal = new THREE.Mesh(carpalGeo, boneMat);
      rCarpal.position.set(0, -0.295, 0);
      rightElbow.add(rCarpal);

      for (let f = 0; f < 5; f++) {
        const angle = f === 0 ? 0.45 : (2.4 - f) * 0.12;
        const lenScale = f === 0 ? 0.72 : f === 2 ? 1.05 : f === 4 ? 0.8 : 0.94;
        const fg = new THREE.Group();
        fg.position.set(0.02 - f * 0.01, -0.31, 0);
        fg.rotation.z = angle;

        const mc = new THREE.Mesh(metacarpalGeo, boneMat);
        mc.position.y = -0.028 * lenScale;
        mc.scale.y = lenScale;
        fg.add(mc);

        const p1 = new THREE.Mesh(phalanxGeo, boneMat);
        p1.position.y = -0.076 * lenScale;
        p1.scale.y = lenScale;
        fg.add(p1);

        const p2 = new THREE.Mesh(phalanxGeo, boneMat);
        p2.position.y = -0.114 * lenScale;
        p2.scale.set(0.85, lenScale * 0.75, 0.85);
        fg.add(p2);

        rightElbow.add(fg);
      }

      // Corked Emerald Glass Bottle with Rolled Letter Inside resting on the sand beside the skeleton
      const skelRotY = skeletonGroup.rotation.y;
      const bottleLocalX = 0.44;
      const bottleLocalZ = 0.36;
      const bottleWorldX = skelX + (bottleLocalX * Math.cos(skelRotY) + bottleLocalZ * Math.sin(skelRotY)) * 1.36;
      const bottleWorldZ = skelZ + (-bottleLocalX * Math.sin(skelRotY) + bottleLocalZ * Math.cos(skelRotY)) * 1.36;
      const bottleGroundLocalY = (desertHeightAt(bottleWorldX, bottleWorldZ, planet) - skelY) / 1.36;

      const bottleShadow = new THREE.Mesh(shadowGeo, shadowMat);
      bottleShadow.position.set(bottleLocalX, bottleGroundLocalY + 0.015, bottleLocalZ);
      bottleShadow.scale.set(0.32, 1, 0.24);
      skeletonGroup.add(bottleShadow);

      skeletonBottleGroup = new THREE.Group();
      skeletonBottleGroup.position.set(bottleLocalX, bottleGroundLocalY + 0.072, bottleLocalZ);
      skeletonBottleGroup.rotation.set(Math.PI * 0.46, 0.42, -0.32);
      skeletonBottleGroup.scale.setScalar(1.28);

      const bBody = new THREE.Mesh(bottleBodyGeo, bottleGlassMat);
      bBody.castShadow = true;
      const bNeck = new THREE.Mesh(bottleNeckGeo, bottleGlassMat);
      bNeck.position.y = 0.18;
      const bLip = new THREE.Mesh(bottleLipGeo, bottleGlassMat);
      bLip.rotation.x = Math.PI / 2;
      bLip.position.y = 0.23;
      const bCork = new THREE.Mesh(corkGeo, corkMat);
      bCork.position.y = 0.245;
      const bScroll = new THREE.Mesh(scrollGeo, scrollPaperMat);
      bScroll.position.y = -0.01;
      bScroll.rotation.z = 0.08;
      const bBand = new THREE.Mesh(scrollBandGeo, corkMat);
      bBand.rotation.x = Math.PI / 2;
      skeletonBottleGroup.add(bBody, bNeck, bLip, bCork, bScroll, bBand);
      skeletonGroup.add(skeletonBottleGroup);

      bottleBeaconRing = new THREE.Mesh(beaconRingGeo, beaconRingMat);
      bottleBeaconRing.position.set(bottleLocalX, bottleGroundLocalY + 0.032, bottleLocalZ);
      skeletonGroup.add(bottleBeaconRing);

      const bottleHitMat = new THREE.MeshBasicMaterial({ visible: false });
      disposables.push(bottleHitMat);
      bottleHitMesh = new THREE.Mesh(bottleHitGeo, bottleHitMat);
      bottleHitMesh.position.set(bottleLocalX, bottleGroundLocalY + 0.35, bottleLocalZ);
      bottleHitMesh.userData = {
        kind: 'bottle',
        label: '🍾 Bouteille posée au sol · Prendre',
      };
      skeletonGroup.add(bottleHitMesh);
      interactiveTargets.push(bottleHitMesh);
    } else {
      // ARRAKIS: Blazing Canopus Sun + Dual Textured Moons + 360° Southern Crescent Moon + Shield-Wall Fortress
      const sunDisc = createSolarDiscTexture('#fef08a', '#ea580c');
      const sunCorona = createSunCoronaTexture('rgba(234, 88, 12, 0.84)');
      const sunGeo = new THREE.SphereGeometry(10.8, 32, 24);
      const sunMat = new THREE.MeshBasicMaterial({ map: sunDisc, fog: false });
      const sun = new THREE.Mesh(sunGeo, sunMat);
      sun.position.set(38, 38, -188);
      scene.add(sun);

      const haloMat = new THREE.SpriteMaterial({
        map: sunCorona,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      });
      const halo = new THREE.Sprite(haloMat);
      halo.position.copy(sun.position);
      halo.scale.set(68, 68, 1);
      scene.add(halo);

      // Dual Desert Moons (Krelln & Arvon) high in the northern Arrakis sky + southern dusk companion
      const m1Tex = createCelestialSphereTexture('titan', track, maxAniso);
      const m2Tex = createCelestialSphereTexture('phobos', track, maxAniso);
      const m3Tex = createCelestialSphereTexture('io', track, maxAniso);
      const m1Geo = new THREE.SphereGeometry(6.8, 24, 18);
      const m2Geo = new THREE.SphereGeometry(4.0, 22, 16);
      const m3Geo = new THREE.SphereGeometry(5.6, 22, 16);
      const m1Mat = new THREE.MeshStandardMaterial({ map: m1Tex, roughness: 0.88, fog: false });
      const m2Mat = new THREE.MeshStandardMaterial({ map: m2Tex, roughness: 0.92, fog: false });
      const m3Mat = new THREE.MeshStandardMaterial({ map: m3Tex, roughness: 0.88, fog: false });
      const moon1 = new THREE.Mesh(m1Geo, m1Mat);
      moon1.position.set(-76, 66, -172);
      const moon2 = new THREE.Mesh(m2Geo, m2Mat);
      moon2.position.set(-46, 52, -182);
      const moon3 = new THREE.Mesh(m3Geo, m3Mat);
      moon3.position.set(142, 56, 134);
      scene.add(moon1, moon2, moon3);

      const m1Glow = createGlowSprite(
        track,
        'rgba(251, 146, 60, 0.34)',
        'rgba(234, 88, 12, 0.12)',
        28,
        -76,
        66,
        -172
      );
      scene.add(m1Glow);

      disposables.push(sunDisc, sunCorona, sunGeo, sunMat, haloMat, m1Geo, m2Geo, m3Geo, m1Mat, m2Mat, m3Mat);

      // Shield-Wall Fortress Crags & Battered Basalt Research Bastion
      [
        { x: -14.5, z: -20.5, r: 6.8, h: 16.5, seed: 1.1 },
        { x: 0, z: -24.5, r: 9.2, h: 22.0, seed: 2.7 },
        { x: 14.5, z: -19.5, r: 6.4, h: 15.0, seed: 4.3 },
        { x: -26, z: -28, r: 10.2, h: 23.0, seed: 5.5 },
        { x: 27, z: -26, r: 9.5, h: 19.5, seed: 6.9 },
      ].forEach((rk) => {
        const cragGeo = createSculptedRockGeometry(rk.r, rk.h, rk.seed);
        disposables.push(cragGeo);
        const crag = new THREE.Mesh(cragGeo, sandstoneMat);
        crag.position.set(rk.x, rk.h * 0.44, rk.z);
        crag.castShadow = true;
        crag.receiveShadow = true;
        scene.add(crag);
      });

      // Armored Shield-Wall Research Bastion embedded into the cliff base
      const bastion = new THREE.Group();
      bastion.position.set(0, 0, -17.6);
      const bWallGeo = new THREE.CylinderGeometry(5.8, 7.2, 4.2, 6);
      const bGateShape = new THREE.Shape();
      bGateShape.moveTo(-1.6, 0);
      bGateShape.lineTo(-1.3, 2.5);
      bGateShape.lineTo(1.3, 2.5);
      bGateShape.lineTo(1.6, 0);
      bGateShape.lineTo(0.95, 0);
      bGateShape.lineTo(0.8, 1.9);
      bGateShape.lineTo(-0.8, 1.9);
      bGateShape.lineTo(-0.95, 0);
      bGateShape.closePath();
      const bGateGeo = new THREE.ExtrudeGeometry(bGateShape, { depth: 1.4, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.1 });
      const bDoorGeo = new THREE.BoxGeometry(1.8, 2.0, 0.25);
      const bSlitGeo = new THREE.BoxGeometry(1.1, 0.26, 0.15);
      const bSlitMat = new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xf97316,
        emissiveIntensity: 1.4,
      });
      const bDishGeo = new THREE.CylinderGeometry(1.1, 0.2, 0.55, 16);
      disposables.push(bWallGeo, bGateGeo, bDoorGeo, bSlitGeo, bSlitMat, bDishGeo);

      const bWall = new THREE.Mesh(bWallGeo, basaltMat);
      bWall.position.y = 2.0;
      bWall.scale.set(1.45, 1, 0.85);
      bWall.castShadow = true;
      bWall.receiveShadow = true;
      const bGate = new THREE.Mesh(bGateGeo, basaltMat);
      bGate.position.set(0, 0.05, 4.1);
      const bDoor = new THREE.Mesh(bDoorGeo, metalMat);
      bDoor.position.set(0, 1.0, 4.4);
      const bDish = new THREE.Mesh(bDishGeo, metalMat);
      bDish.position.set(-2.6, 4.6, 1.2);
      bDish.rotation.set(0.55, 0.4, 0);
      bastion.add(bWall, bGate, bDoor, bDish);

      [-3.4, 3.4].forEach((sx) => {
        const slit = new THREE.Mesh(bSlitGeo, bSlitMat);
        slit.position.set(sx, 2.8, 4.15);
        bastion.add(slit);
      });
      scene.add(bastion);

      // Slatted Atmospheric Wind-Trap Condensers with rotating turbines
      const trapBaseGeo = new THREE.CylinderGeometry(1.15, 1.55, 2.2, 10);
      const trapShaftGeo = new THREE.CylinderGeometry(0.55, 0.95, 7.6, 10);
      const trapCowlGeo = new THREE.CylinderGeometry(0.85, 0.85, 1.6, 8);
      const trapRotorGeo = new THREE.BoxGeometry(1.9, 0.12, 0.28);
      disposables.push(trapBaseGeo, trapShaftGeo, trapCowlGeo, trapRotorGeo);

      [-7.2, 7.2].forEach((wx) => {
        const wg = new THREE.Group();
        wg.position.set(wx, 0, -15.4);
        const wb = new THREE.Mesh(trapBaseGeo, basaltMat);
        wb.position.y = 1.1;
        const ws = new THREE.Mesh(trapShaftGeo, metalMat);
        ws.position.y = 5.4;
        ws.castShadow = true;
        const wc = new THREE.Mesh(trapCowlGeo, copperMat);
        wc.position.y = 9.4;
        const rot = new THREE.Group();
        rot.position.y = 10.35;
        const r1 = new THREE.Mesh(trapRotorGeo, accentGlowMat);
        const r2 = new THREE.Mesh(trapRotorGeo, metalMat);
        r2.rotation.y = Math.PI / 2;
        rot.add(r1, r2);
        vaporatorRotors.push(rot);
        wg.add(wb, ws, wc, rot);
        scene.add(wg);
      });

      // IT Prop 1 (beside Stele 1: RTOS & Télémétrie) — Armored Telemetry Pylon & Redundant Bus Rig
      const rtosRig = new THREE.Group();
      rtosRig.position.set(-10.4, 0, -5.2);
      const rBaseGeo = new THREE.CylinderGeometry(0.85, 1.05, 0.4, 8);
      const rRackGeo = new THREE.BoxGeometry(1.1, 2.1, 0.85);
      const rFinGeo = new THREE.BoxGeometry(1.28, 0.08, 0.95);
      const rLedGeo = new THREE.SphereGeometry(0.11, 8, 8);
      const rLedMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
      disposables.push(rBaseGeo, rRackGeo, rFinGeo, rLedGeo, rLedMat);
      const rBase = new THREE.Mesh(rBaseGeo, basaltMat);
      rBase.position.y = 0.2;
      const rRack = new THREE.Mesh(rRackGeo, metalMat);
      rRack.position.y = 1.35;
      rRack.castShadow = true;
      rtosRig.add(rBase, rRack);
      for (let f = 0; f < 5; f++) {
        const fin = new THREE.Mesh(rFinGeo, copperMat);
        fin.position.y = 0.75 + f * 0.34;
        rtosRig.add(fin);
      }
      const rLed = new THREE.Mesh(rLedGeo, rLedMat);
      rLed.position.set(0.32, 2.2, 0.45);
      rtosRig.add(rLed);
      scene.add(rtosRig);

      // IT Prop 2 (beside Stele 2: Edge AI & Jumeaux Numériques) — High-Detail Ornithopter + Landing Pad + Digital Twin Holo
      const padBaseGeo = new THREE.CylinderGeometry(4.4, 4.9, 0.24, 8);
      const padRingGeo = new THREE.RingGeometry(3.4, 3.8, 8);
      padRingGeo.rotateX(-Math.PI / 2);
      const holoGeo = new THREE.IcosahedronGeometry(0.68, 1);
      const holoMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true });
      disposables.push(padBaseGeo, padRingGeo, holoGeo, holoMat);

      const padGroup = new THREE.Group();
      padGroup.position.set(9.4, 0.08, -0.2);
      const pBase = new THREE.Mesh(padBaseGeo, basaltMat);
      pBase.receiveShadow = true;
      const pRing = new THREE.Mesh(padRingGeo, accentGlowMat);
      pRing.position.y = 0.14;
      padGroup.add(pBase, pRing);
      scene.add(padGroup);

      // Digital Twin Hologram rotating beside the Ornithopter pad
      digitalTwinHolo = new THREE.Mesh(holoGeo, holoMat);
      digitalTwinHolo.position.set(6.4, 1.55, -2.1);
      scene.add(digitalTwinHolo);

      const orniGroup = new THREE.Group();
      orniGroup.position.set(9.4, 1.18, -0.2);
      orniGroup.rotation.y = -0.68;

      const orniProfile = [
        new THREE.Vector2(0.0, -2.7),
        new THREE.Vector2(0.22, -1.7),
        new THREE.Vector2(0.48, -0.4),
        new THREE.Vector2(0.75, 0.65),
        new THREE.Vector2(0.64, 1.5),
        new THREE.Vector2(0.24, 2.15),
        new THREE.Vector2(0.0, 2.38),
      ];
      const orniBodyGeo = new THREE.LatheGeometry(orniProfile, 16);
      orniBodyGeo.rotateX(Math.PI / 2);

      const canopyGeo = new THREE.SphereGeometry(0.64, 14, 10);
      canopyGeo.scale(0.86, 0.72, 1.68);
      const canopyMat = new THREE.MeshPhysicalMaterial({
        color: 0x0c4a6e,
        emissive: 0x0284c7,
        emissiveIntensity: 0.22,
        roughness: 0.08,
        metalness: 0.35,
        clearcoat: 1.0,
      });

      const wingShape = new THREE.Shape();
      wingShape.moveTo(0, 0);
      wingShape.quadraticCurveTo(2.1, 0.52, 4.3, 0.16);
      wingShape.lineTo(4.45, -0.06);
      wingShape.quadraticCurveTo(2.1, -0.36, 0, -0.2);
      wingShape.closePath();
      const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.045, bevelEnabled: false });
      wingGeo.rotateX(Math.PI / 2);

      const wingMat = new THREE.MeshPhysicalMaterial({
        color: 0x94a3b8,
        metalness: 0.72,
        roughness: 0.22,
        clearcoat: 0.65,
      });
      const skidGeo = new THREE.CylinderGeometry(0.055, 0.055, 2.7, 8);
      skidGeo.rotateX(Math.PI / 2);
      const strutGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.9, 8);
      const lidarPodGeo = new THREE.CylinderGeometry(0.2, 0.24, 0.32, 12);
      disposables.push(orniBodyGeo, canopyGeo, canopyMat, wingGeo, wingMat, skidGeo, strutGeo, lidarPodGeo);

      const oBody = new THREE.Mesh(orniBodyGeo, metalMat);
      oBody.castShadow = true;
      orniGroup.add(oBody);

      const canopy = new THREE.Mesh(canopyGeo, canopyMat);
      canopy.position.set(0, 0.4, 0.95);
      orniGroup.add(canopy);

      const lidarPod = new THREE.Mesh(lidarPodGeo, copperMat);
      lidarPod.position.set(0, -0.58, 1.2);
      orniGroup.add(lidarPod);

      [-0.68, 0.68].forEach((lx) => {
        const skid = new THREE.Mesh(skidGeo, copperMat);
        skid.position.set(lx, -0.92, 0.15);
        const s1 = new THREE.Mesh(strutGeo, metalMat);
        s1.position.set(lx * 0.72, -0.5, 0.75);
        s1.rotation.z = lx > 0 ? -0.35 : 0.35;
        const s2 = new THREE.Mesh(strutGeo, metalMat);
        s2.position.set(lx * 0.72, -0.5, -0.55);
        s2.rotation.z = lx > 0 ? -0.35 : 0.35;
        orniGroup.add(skid, s1, s2);
      });

      [
        { x: -0.46, z: 0.36, side: 1, mirror: -1 },
        { x: 0.46, z: 0.36, side: -1, mirror: 1 },
        { x: -0.42, z: -0.36, side: 1, mirror: -1 },
        { x: 0.42, z: -0.36, side: -1, mirror: 1 },
      ].forEach((wCfg) => {
        const wing = new THREE.Mesh(wingGeo, wingMat);
        wing.position.set(wCfg.x, 0.35, wCfg.z);
        wing.scale.x = wCfg.mirror;
        wing.userData.side = wCfg.side;
        orniGroup.add(wing);
        orniWings.push(wing);
      });
      scene.add(orniGroup);

      const orniShadow = new THREE.Mesh(shadowGeo, shadowMat);
      orniShadow.position.set(9.4, 0.22, -0.2);
      orniShadow.scale.set(4.5, 1, 5.2);
      scene.add(orniShadow);

      // IT Prop 3 (beside Stele 3: Big Data & Séries Temporelles) — Seismic Geophone Probe + Acoustic Pulse Ring
      const geoProbe = new THREE.Group();
      geoProbe.position.set(-2.8, 0, -11.5);
      const probeSpikeGeo = new THREE.ConeGeometry(0.18, 1.4, 8);
      probeSpikeGeo.rotateX(Math.PI);
      const probeHeadGeo = new THREE.CylinderGeometry(0.32, 0.22, 0.7, 10);
      const waveRingGeo = new THREE.RingGeometry(0.8, 1.02, 28);
      waveRingGeo.rotateX(-Math.PI / 2);
      const waveRingMat = new THREE.MeshBasicMaterial({
        color: 0xfb923c,
        transparent: true,
        opacity: 0.65,
        side: THREE.DoubleSide,
      });
      disposables.push(probeSpikeGeo, probeHeadGeo, waveRingGeo, waveRingMat);

      const spike = new THREE.Mesh(probeSpikeGeo, copperMat);
      spike.position.y = 0.4;
      const head = new THREE.Mesh(probeHeadGeo, metalMat);
      head.position.y = 1.2;
      geoProbe.add(spike, head);
      scene.add(geoProbe);

      seismicRing = new THREE.Mesh(waveRingGeo, waveRingMat);
      seismicRing.position.set(-2.8, 0.08, -11.5);
      scene.add(seismicRing);

      // Dual Colossal Anatomical Sandworms (Beveled Chitin Armor + Leather Bellows + Swept Dorsal Spines + 3-Ring Fang Maw)
      const wormMaps = createSandwormArmorMaps(maxAniso);
      const segProfile = [
        new THREE.Vector2(1.55, -1.78),
        new THREE.Vector2(2.08, -1.25),
        new THREE.Vector2(2.48, -0.35),
        new THREE.Vector2(2.68, 0.45),
        new THREE.Vector2(2.62, 1.05),
        new THREE.Vector2(2.38, 1.48),
        new THREE.Vector2(1.92, 1.78),
      ];
      const wormSegGeo = new THREE.LatheGeometry(segProfile, 30);
      wormSegGeo.rotateX(Math.PI / 2);

      const bellowsGeo = new THREE.TorusGeometry(2.12, 0.36, 10, 28);
      const bellowsMat = new THREE.MeshStandardMaterial({
        color: 0x261209,
        normalMap: wormMaps.normal,
        normalScale: new THREE.Vector2(1.1, 1.1),
        roughness: 0.92,
        metalness: 0.06,
      });

      // Swept-back aerodynamic dorsal fin spine (instead of a boxy fin)
      const dorsalFinShape = new THREE.Shape();
      dorsalFinShape.moveTo(-1.35, 0);
      dorsalFinShape.quadraticCurveTo(-0.4, 0.55, 0.85, 0.72);
      dorsalFinShape.quadraticCurveTo(1.15, 0.28, 1.25, 0);
      dorsalFinShape.closePath();
      const keelGeo = new THREE.ExtrudeGeometry(dorsalFinShape, {
        depth: 0.22,
        bevelEnabled: true,
        bevelThickness: 0.08,
        bevelSize: 0.08,
        bevelSegments: 2,
      });
      keelGeo.center();
      keelGeo.rotateY(Math.PI / 2);
      const keelMat = new THREE.MeshStandardMaterial({
        color: 0x3b1a0b,
        normalMap: wormMaps.normal,
        normalScale: new THREE.Vector2(1.0, 1.0),
        roughness: 0.52,
        metalness: 0.28,
      });

      const lateralScuteGeo = new THREE.ConeGeometry(0.28, 0.95, 6);
      lateralScuteGeo.rotateX(-Math.PI / 2.2);

      const wormMat = new THREE.MeshStandardMaterial({
        map: wormMaps.albedo,
        normalMap: wormMaps.normal,
        normalScale: new THREE.Vector2(1.55, 1.55),
        roughness: 0.62,
        metalness: 0.18,
      });

      const gulletProfile = [
        new THREE.Vector2(0.22, -2.5),
        new THREE.Vector2(0.75, -1.5),
        new THREE.Vector2(1.48, -0.15),
        new THREE.Vector2(1.94, 0.92),
        new THREE.Vector2(2.26, 1.48),
      ];
      const gulletGeo = new THREE.LatheGeometry(gulletProfile, 26);
      gulletGeo.rotateX(Math.PI / 2);
      const gulletMat = new THREE.MeshStandardMaterial({
        color: 0x180503,
        emissive: 0x9a3412,
        emissiveIntensity: 0.45,
        roughness: 0.86,
        side: THREE.DoubleSide,
      });
      const furnaceCoreGeo = new THREE.CircleGeometry(0.58, 18);
      const furnaceCoreMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });

      const flapShape = new THREE.Shape();
      flapShape.moveTo(-1.28, 0);
      flapShape.quadraticCurveTo(-1.12, 1.65, 0, 2.22);
      flapShape.quadraticCurveTo(1.12, 1.65, 1.28, 0);
      flapShape.quadraticCurveTo(0, -0.4, -1.28, 0);
      const flapGeo = new THREE.ExtrudeGeometry(flapShape, {
        depth: 0.34,
        bevelEnabled: true,
        bevelThickness: 0.12,
        bevelSize: 0.12,
        bevelSegments: 2,
      });

      const outerFangGeo = createCurvedFangGeometry(1.48, 0.115);
      const midFangGeo = createCurvedFangGeometry(1.02, 0.082);
      const innerFangGeo = createCurvedFangGeometry(0.68, 0.048);
      const toothMat = new THREE.MeshPhysicalMaterial({
        color: 0xfef9e7,
        roughness: 0.12,
        metalness: 0.05,
        clearcoat: 1.0,
        clearcoatRoughness: 0.1,
        sheen: 0.5,
      });

      const craterGeo = new THREE.TorusGeometry(3.15, 0.9, 10, 26);
      craterGeo.rotateX(Math.PI / 2);
      const outerCraterGeo = new THREE.TorusGeometry(4.8, 0.48, 8, 28);
      outerCraterGeo.rotateX(Math.PI / 2);
      const craterMat = new THREE.MeshStandardMaterial({
        map: sandMaps.albedo,
        normalMap: sandMaps.normal,
        roughness: 0.94,
        color: 0xd98a4a,
      });
      const debrisGeo = new THREE.DodecahedronGeometry(0.42, 0);
      const debrisMat = new THREE.MeshStandardMaterial({
        color: 0xb86d35,
        roughness: 0.92,
      });

      disposables.push(
        wormMaps.albedo,
        wormMaps.normal,
        wormSegGeo,
        bellowsGeo,
        bellowsMat,
        keelGeo,
        keelMat,
        lateralScuteGeo,
        wormMat,
        gulletGeo,
        gulletMat,
        furnaceCoreGeo,
        furnaceCoreMat,
        flapGeo,
        outerFangGeo,
        midFangGeo,
        innerFangGeo,
        toothMat,
        craterGeo,
        outerCraterGeo,
        craterMat,
        debrisGeo,
        debrisMat
      );

      ARRAKIS_WORM_TRACKS.forEach((track, wIdx) => {
        const segCount = wIdx === 0 ? 40 : 30;
        const segs: THREE.Group[] = [];
        const segScales: number[] = [];
        const jawFlaps: THREE.Mesh[] = [];

        for (let i = 0; i < segCount; i++) {
          const sg = new THREE.Group();
          const taper = 1.0 - Math.pow(i / segCount, 1.5) * 0.74;
          const sc = track.bodyScale * taper;
          segScales.push(sc);

          const seg = new THREE.Mesh(wormSegGeo, wormMat);
          seg.scale.set(sc, sc * 0.96, sc * 1.15);
          seg.castShadow = true;
          seg.receiveShadow = true;
          sg.add(seg);

          if (i > 0) {
            const bellows = new THREE.Mesh(bellowsGeo, bellowsMat);
            bellows.position.z = 1.48 * sc;
            bellows.scale.setScalar(sc * 0.94);
            sg.add(bellows);
          }

          if (i > 0 && i < segCount - 2) {
            const keel = new THREE.Mesh(keelGeo, keelMat);
            keel.position.set(0, 2.52 * sc, -0.1 * sc);
            keel.scale.setScalar(sc * 0.92);
            keel.castShadow = true;
            sg.add(keel);

            [-1, 1].forEach((side) => {
              const scute = new THREE.Mesh(lateralScuteGeo, keelMat);
              scute.position.set(side * 2.38 * sc, 0.25 * sc, -0.2 * sc);
              scute.rotation.z = side * -0.45;
              scute.scale.setScalar(sc * 0.85);
              sg.add(scute);
            });
          }

          if (i === 0) {
            const gullet = new THREE.Mesh(gulletGeo, gulletMat);
            gullet.scale.setScalar(sc);
            sg.add(gullet);

            const core = new THREE.Mesh(furnaceCoreGeo, furnaceCoreMat);
            core.position.z = -1.95 * sc;
            core.scale.setScalar(sc);
            sg.add(core);

            for (let f = 0; f < 3; f++) {
              const fa = (f / 3) * Math.PI * 2 + Math.PI / 6;
              const flapPivot = new THREE.Group();
              flapPivot.position.set(Math.cos(fa) * 2.02 * sc, Math.sin(fa) * 2.02 * sc, 1.24 * sc);
              flapPivot.rotation.z = fa - Math.PI / 2;
              const flap = new THREE.Mesh(flapGeo, wormMat);
              flap.scale.setScalar(sc * 0.95);
              flap.rotation.x = 0.62;
              flap.castShadow = true;
              flapPivot.add(flap);
              sg.add(flapPivot);
              jawFlaps.push(flap);
            }

            // Ring 1: 28 Large Sweeping Outer Crysknife Fangs
            for (let t = 0; t < 28; t++) {
              const ta = (t / 28) * Math.PI * 2;
              const fangHolder = new THREE.Group();
              fangHolder.position.set(Math.cos(ta) * 2.04 * sc, Math.sin(ta) * 2.04 * sc, 1.32 * sc);
              fangHolder.rotation.z = ta + Math.PI / 2;
              const fang = new THREE.Mesh(outerFangGeo, toothMat);
              fang.scale.setScalar(sc * (0.86 + (t % 2) * 0.18));
              fang.rotation.x = -0.34;
              fangHolder.add(fang);
              sg.add(fangHolder);
            }

            // Ring 2: 22 Staggered Grasping Mid-Fangs
            for (let t = 0; t < 22; t++) {
              const ta = ((t + 0.5) / 22) * Math.PI * 2;
              const fangHolder = new THREE.Group();
              fangHolder.position.set(Math.cos(ta) * 1.62 * sc, Math.sin(ta) * 1.62 * sc, 0.84 * sc);
              fangHolder.rotation.z = ta + Math.PI / 2;
              const fang = new THREE.Mesh(midFangGeo, toothMat);
              fang.scale.setScalar(sc * 0.94);
              fang.rotation.x = -0.28;
              fangHolder.add(fang);
              sg.add(fangHolder);
            }

            // Ring 3: 32 Fine Inner Throat Baleen Needles
            for (let t = 0; t < 32; t++) {
              const ta = ((t + 0.25) / 32) * Math.PI * 2;
              const fangHolder = new THREE.Group();
              fangHolder.position.set(Math.cos(ta) * 1.18 * sc, Math.sin(ta) * 1.18 * sc, 0.22 * sc);
              fangHolder.rotation.z = ta + Math.PI / 2;
              const fang = new THREE.Mesh(innerFangGeo, toothMat);
              fang.scale.setScalar(sc);
              fang.rotation.x = -0.22;
              fangHolder.add(fang);
              sg.add(fangHolder);
            }
          }
          scene.add(sg);
          segs.push(sg);
        }

        const pCount = wIdx === 0 ? 220 : 140;
        const plumePositions = new Float32Array(pCount * 3);
        const plumeGeo = new THREE.BufferGeometry();
        plumeGeo.setAttribute('position', new THREE.BufferAttribute(plumePositions, 3));
        const plumeMat = new THREE.PointsMaterial({
          size: wIdx === 0 ? 1.45 : 1.05,
          color: 0xf59e0b,
          transparent: true,
          opacity: 0.68,
          depthWrite: false,
        });
        const plumePoints = new THREE.Points(plumeGeo, plumeMat);
        plumePoints.frustumCulled = false;
        scene.add(plumePoints);

        const craterRing = new THREE.Mesh(craterGeo, craterMat);
        craterRing.scale.setScalar(track.bodyScale);
        craterRing.receiveShadow = true;
        scene.add(craterRing);

        const outerCraterRing = new THREE.Mesh(outerCraterGeo, craterMat);
        outerCraterRing.scale.setScalar(track.bodyScale);
        outerCraterRing.receiveShadow = true;
        scene.add(outerCraterRing);

        const debrisCount = wIdx === 0 ? 44 : 28;
        const debrisInst = new THREE.InstancedMesh(debrisGeo, debrisMat, debrisCount);
        debrisInst.frustumCulled = false;
        scene.add(debrisInst);

        disposables.push(plumeGeo, plumeMat);
        sandworms.push({
          track,
          segs,
          segScales,
          jawFlaps,
          plumePoints,
          plumePositions,
          craterRing,
          outerCraterRing,
          debrisInst,
          debrisCount,
        });
      });
    }

    // 3. Drifting Desert Dust & Fast Wind-Blown Sand Particles
    const dustCount = 360;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = ((i * 73) % 100) - 50;
      dustPos[i * 3 + 1] = 0.22 + ((i * 19) % 16);
      dustPos[i * 3 + 2] = ((i * 97) % 100) - 50;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      size: 0.3,
      color: planet === 'arakis' ? 0xfdba74 : 0xfef3c7,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
    });
    scene.add(new THREE.Points(dustGeo, dustMat));
    disposables.push(dustGeo, dustMat);

    // 4. Three Interactive IT Modules Steles
    const pedGeo = new THREE.CylinderGeometry(0.45, 0.72, 1.05, 10);
    const frameGeo = new THREE.BoxGeometry(2.25, 1.32, 0.14);
    const faceGeo = new THREE.PlaneGeometry(2.08, 1.16);
    const hitGeo = new THREE.BoxGeometry(2.6, 3.0, 2.0);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    disposables.push(pedGeo, frameGeo, faceGeo, hitGeo, hitMat);

    cfg.loreItems.forEach((item) => {
      const g = new THREE.Group();
      const gy = desertHeightAt(item.x, item.z, planet);
      g.position.set(item.x, gy, item.z);
      g.lookAt(0, gy, 8);
      scene.add(g);

      const ped = new THREE.Mesh(pedGeo, sandstoneMat);
      ped.position.y = 0.52;
      ped.castShadow = true;
      g.add(ped);

      const frame = new THREE.Mesh(frameGeo, accentGlowMat);
      frame.position.y = 1.75;
      g.add(frame);

      const tex = createLorePlaqueTexture(item.icon, item.category, item.title, cfg.accentHex);
      const fMat = new THREE.MeshBasicMaterial({ map: tex });
      disposables.push(tex, fMat);

      const face = new THREE.Mesh(faceGeo, fMat);
      face.position.set(0, 1.75, 0.08);
      g.add(face);

      const hit = new THREE.Mesh(hitGeo, hitMat);
      hit.position.y = 1.5;
      hit.userData = { kind: 'lore', lore: item, label: `${item.icon} ${item.title}` };
      g.add(hit);
      interactiveTargets.push(hit);
    });

    // 5. Return Portal Gate to Titan Stargate behind spawn (z = 17.5)
    const portalGroup = new THREE.Group();
    portalGroup.position.set(0, 0, 17.5);
    scene.add(portalGroup);

    const archRingGeo = new THREE.TorusGeometry(2.2, 0.28, 14, 36);
    const discGeo = new THREE.CircleGeometry(1.96, 36);
    const discMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
    });
    const portalHitGeo = new THREE.BoxGeometry(4.6, 5.0, 1.8);
    disposables.push(archRingGeo, discGeo, discMat, portalHitGeo);

    const pArch = new THREE.Mesh(archRingGeo, metalMat);
    pArch.position.y = 2.3;
    portalGroup.add(pArch);

    const pDisc = new THREE.Mesh(discGeo, discMat);
    pDisc.position.y = 2.3;
    portalGroup.add(pDisc);

    const pHit = new THREE.Mesh(portalHitGeo, hitMat);
    pHit.position.y = 2.3;
    pHit.userData = { kind: 'returnGate', label: '🌀 Retour · Salle Stargate Titan' };
    portalGroup.add(pHit);
    interactiveTargets.push(pHit);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 500;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      navRef.current.keys.add(e.code);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      navRef.current.keys.delete(e.code);
    };
    const onWindowBlur = () => {
      navRef.current.keys.clear();
      navRef.current.dragging = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);

    let lastHover = 0;
    let downPos = { x: 0, y: 0 };

    const pickTarget = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_ndc, camera);
      const hits = _raycaster.intersectObjects(interactiveTargets, false);
      return (hits[0]?.object.userData as
        | { kind: 'lore'; lore: DesertLoreItem; label: string }
        | { kind: 'returnGate'; label: string }
        | { kind: 'bottle'; label: string }
        | undefined) ?? null;
    };

    let activeLookPointerId: number | null = null;

    const onPointerDown = (e: PointerEvent) => {
      if (activeLookPointerId !== null) return;
      activeLookPointerId = e.pointerId;
      downPos = { x: e.clientX, y: e.clientY };
      navRef.current.dragging = true;
      navRef.current.lastX = e.clientX;
      navRef.current.lastY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      const c = navRef.current;
      if (c.dragging && e.pointerId === activeLookPointerId) {
        const dx = e.clientX - c.lastX;
        const dy = e.clientY - c.lastY;
        c.lastX = e.clientX;
        c.lastY = e.clientY;
        const sens = e.pointerType === 'touch' ? 1.25 : 1;
        c.yaw -= dx * 0.004 * sens;
        c.pitch = Math.max(-0.5, Math.min(0.55, c.pitch - dy * 0.003 * sens));
      }
      if (e.pointerType !== 'touch') {
        const now = performance.now();
        if (now - lastHover > 60) {
          lastHover = now;
          const hit = pickTarget(e.clientX, e.clientY);
          setHoveredLabel(hit ? hit.label : null);
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerId !== activeLookPointerId) return;
      activeLookPointerId = null;
      navRef.current.dragging = false;
      const tapThreshold = e.pointerType === 'touch' ? 16 : 12;
      if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) < tapThreshold) {
        const hit = pickTarget(e.clientX, e.clientY);
        if (hit?.kind === 'lore') {
          actionsRef.current.playSound('ok');
          window.dispatchEvent(new CustomEvent('desert-open-lore', { detail: hit.lore.id }));
        } else if (hit?.kind === 'bottle') {
          actionsRef.current.playSound('ok');
          window.dispatchEvent(new CustomEvent('desert-open-bottle'));
        } else if (hit?.kind === 'returnGate') {
          actionsRef.current.playSound('launch');
          actionsRef.current.navigatePlanet('titan');
        }
      }
    };

    const onPointerCancel = (e: PointerEvent) => {
      if (activeLookPointerId === null || e.pointerId === activeLookPointerId) {
        activeLookPointerId = null;
        onWindowBlur();
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);

    let frameId = 0;
    const timerRef = { current: 0 };
    let prev = performance.now();
    let elapsed = 0;
    let disposed = false;

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      elapsed += dt;

      const c = navRef.current;
      let moving = false;
      if (c.keys.has('ArrowLeft') || c.keys.has('KeyQ')) c.yaw += 1.55 * dt;
      if (c.keys.has('ArrowRight') || c.keys.has('KeyD')) c.yaw -= 1.55 * dt;

      const speed = (planet === 'tataouine' ? 7.6 : 6.2) * dt;
      _forward.set(-Math.sin(c.yaw), 0, -Math.cos(c.yaw));
      if (c.keys.has('ArrowUp') || c.keys.has('KeyW') || c.keys.has('KeyZ')) {
        c.posX += _forward.x * speed;
        c.posZ += _forward.z * speed;
        moving = true;
      }
      if (c.keys.has('ArrowDown') || c.keys.has('KeyS')) {
        c.posX -= _forward.x * speed;
        c.posZ -= _forward.z * speed;
        moving = true;
      }
      if (planet === 'tataouine') {
        c.posX = THREE.MathUtils.clamp(c.posX, -22, 42);
        c.posZ = THREE.MathUtils.clamp(c.posZ, -41, 17);
      } else {
        c.posX = THREE.MathUtils.clamp(c.posX, -15, 15);
        c.posZ = THREE.MathUtils.clamp(c.posZ, -13, 16);
      }
      if (moving) c.stepPhase += dt * 8.5;

      const groundY = desertHeightAt(c.posX, c.posZ, planet);
      camera.position.set(
        c.posX,
        groundY + 2.08 + Math.sin(c.stepPhase) * (moving ? 0.032 : 0),
        c.posZ
      );
      camera.rotation.set(c.pitch, c.yaw, 0);

      if (bottleBeaconRing && skeletonBottleGroup) {
        const pulse = 1 + Math.sin(elapsed * 3.2) * 0.22;
        bottleBeaconRing.scale.set(pulse, pulse, 1);
      }

      if (skiffGroup) {
        const hoverOffset = Math.sin(elapsed * 2.1) * 0.1;
        skiffGroup.position.y = 0.82 + hoverOffset;
        skiffGroup.rotation.z = Math.sin(elapsed * 1.4) * 0.025;
        if (skiffShadow) {
          const s = 1 - hoverOffset * 0.35;
          skiffShadow.scale.set(3.8 * s, 1, 5.4 * s);
        }
      }
      vaporatorRotors.forEach((r, idx) => {
        r.rotation.y = elapsed * (2.6 + idx * 0.45);
      });
      orniWings.forEach((w, idx) => {
        const side = Number(w.userData.side || 1);
        w.rotation.z = side * (0.05 + Math.sin(elapsed * 9.5 + idx * 0.8) * 0.11);
      });
      if (digitalTwinHolo) {
        digitalTwinHolo.rotation.y = elapsed * 0.9;
        digitalTwinHolo.rotation.x = Math.sin(elapsed * 1.2) * 0.25;
      }
      if (seismicRing) {
        const pulse = (elapsed * 0.8) % 1;
        const sc = 1 + pulse * 2.8;
        seismicRing.scale.set(sc, sc, 1);
        (seismicRing.material as THREE.MeshBasicMaterial).opacity = (1 - pulse) * 0.65;
      }

      if (sandworms.length > 0) {
        sandworms.forEach((sw, wIdx) => {
          let breachSampleIndex = 0;
          let bestAbsDiff = 999;
          let sCum = 0;
          const segCount = sw.segs.length;

          for (let i = 0; i < segCount; i++) {
            const taper = 1.0 - Math.pow(i / segCount, 1.5) * 0.74;
            getWormTrackPoint(sw.track, sCum, elapsed, _wormPos);
            getWormTrackPoint(sw.track, sCum - sw.track.spacing * taper * 0.45, elapsed, _wormNext);

            _wormTan.subVectors(_wormNext, _wormPos);
            if (_wormTan.lengthSq() < 1e-6) _wormTan.set(0, 0, 1);
            else _wormTan.normalize();

            const refUp = Math.abs(_wormTan.y) > 0.94 ? _wormFallbackUp : _wormWorldUp;
            _wormRight.crossVectors(refUp, _wormTan).normalize();
            _wormUp.crossVectors(_wormTan, _wormRight).normalize();
            _wormBasis.makeBasis(_wormRight, _wormUp, _wormTan);

            sw.segs[i].position.copy(_wormPos);
            sw.segs[i].quaternion.setFromRotationMatrix(_wormBasis);
            const roll = Math.sin(elapsed * 2.1 - i * 0.28 + wIdx) * 0.08;
            _wormRollQuat.setFromAxisAngle(_wormRollAxis, roll);
            sw.segs[i].quaternion.multiply(_wormRollQuat);

            // Subtle peristaltic muscle contraction wave along the segmented rings
            const breath = 1 + Math.sin(elapsed * 3.1 - i * 0.42 + wIdx * 1.4) * 0.032;
            sw.segs[i].scale.set(breath, breath, 1);

            const duneH = desertHeightAt(_wormPos.x, _wormPos.z, 'arakis');
            const diff = Math.abs(_wormPos.y - duneH);
            if (diff < bestAbsDiff) {
              bestAbsDiff = diff;
              breachSampleIndex = i;
              _breachPt.set(_wormPos.x, duneH, _wormPos.z);
            }
            sCum += sw.track.spacing * taper;
          }

          const jawOpen = 0.56 + Math.sin(elapsed * 2.4 + wIdx * 1.3) * 0.16;
          sw.jawFlaps.forEach((flap) => {
            flap.rotation.x = jawOpen;
          });

          const isSubmergedSpray = breachSampleIndex === 0 && bestAbsDiff > 5.0;
          if (bestAbsDiff < 6.4) {
            sw.craterRing.visible = true;
            sw.craterRing.position.set(_breachPt.x, _breachPt.y + 0.08, _breachPt.z);
            const pulse = 0.92 + Math.sin(elapsed * 6.5 + wIdx) * 0.09;
            sw.craterRing.scale.set(
              sw.track.bodyScale * pulse,
              sw.track.bodyScale * 0.78,
              sw.track.bodyScale * pulse
            );

            sw.outerCraterRing.visible = true;
            sw.outerCraterRing.position.set(_breachPt.x, _breachPt.y + 0.03, _breachPt.z);
            const outerPulse = 1.0 + ((elapsed * 0.75 + wIdx * 0.35) % 0.4);
            sw.outerCraterRing.scale.set(
              sw.track.bodyScale * outerPulse,
              sw.track.bodyScale * 0.45,
              sw.track.bodyScale * outerPulse
            );
          } else {
            sw.craterRing.visible = false;
            sw.outerCraterRing.visible = false;
          }

          sw.plumePoints.visible = !isSubmergedSpray;
          sw.debrisInst.visible = !isSubmergedSpray;
          if (!isSubmergedSpray) {
            const pCount = sw.plumePositions.length / 3;
            for (let i = 0; i < pCount; i++) {
              const ph = (elapsed * 1.65 + i * 0.11 + wIdx * 0.4) % 1;
              const ang = i * 2.39996 + elapsed * 0.8;
              const r = (1.8 + ph * 6.4) * sw.track.bodyScale;
              sw.plumePositions[i * 3] = _breachPt.x + Math.cos(ang) * r;
              sw.plumePositions[i * 3 + 1] = _breachPt.y + Math.sin(ph * Math.PI) * 7.4 * sw.track.bodyScale;
              sw.plumePositions[i * 3 + 2] = _breachPt.z + Math.sin(ang) * r;
            }
            (sw.plumePoints.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;

            for (let d = 0; d < sw.debrisCount; d++) {
              const ph = (elapsed * 1.25 + d * 0.17 + wIdx * 0.5) % 1;
              const ang = d * 2.39996 + elapsed * 0.45;
              const r = (1.5 + ph * 5.2) * sw.track.bodyScale;
              _wormDummy.position.set(
                _breachPt.x + Math.cos(ang) * r,
                _breachPt.y + Math.sin(ph * Math.PI) * 5.6 * sw.track.bodyScale,
                _breachPt.z + Math.sin(ang) * r
              );
              _wormDummy.rotation.set(elapsed * 3.2 + d, elapsed * 2.1 + d, d);
              _wormDummy.scale.setScalar((0.55 + (d % 4) * 0.25) * (1 - ph * 0.55));
              _wormDummy.updateMatrix();
              sw.debrisInst.setMatrixAt(d, _wormDummy.matrix);
            }
            sw.debrisInst.instanceMatrix.needsUpdate = true;
          }
        });
      }

      const dAttr = dustGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < dustCount; i++) {
        let dx = dAttr.getX(i) + (2.5 + (i % 4) * 0.5) * dt;
        if (dx > 50) dx = -50;
        dAttr.setX(i, dx);
      }
      dAttr.needsUpdate = true;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        scheduleSoftwareFrame(renderer, tick, timerRef);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    const onHideSkeletonBottle = () => {
      if (skeletonBottleGroup) skeletonBottleGroup.visible = false;
      if (bottleBeaconRing) bottleBeaconRing.visible = false;
      if (bottleHitMesh) bottleHitMesh.visible = false;
    };
    window.addEventListener('desert-bottle-taken', onHideSkeletonBottle);

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(timerRef.current);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onWindowBlur);
      window.removeEventListener('desert-bottle-taken', onHideSkeletonBottle);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [cfg, planet]);

  useEffect(() => {
    setBottleStage(null);
    setBottleTaken(false);
  }, [planet]);

  useEffect(() => {
    const onOpenEvt = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      const found = cfg.loreItems.find((item) => item.id === id);
      if (found) {
        setActiveLore(found);
        setReadIds((prev) => (prev.includes(found.id) ? prev : [...prev, found.id]));
      }
    };
    const onOpenBottle = () => {
      setBottleStage((prev) => prev ?? (bottleTaken ? 'reading' : 'found'));
    };
    window.addEventListener('desert-open-lore', onOpenEvt);
    window.addEventListener('desert-open-bottle', onOpenBottle);
    return () => {
      window.removeEventListener('desert-open-lore', onOpenEvt);
      window.removeEventListener('desert-open-bottle', onOpenBottle);
    };
  }, [cfg.loreItems, bottleTaken]);

  const borderStyle = useMemo(
    () => (planet === 'tataouine' ? 'border-amber-700/75' : 'border-orange-700/75'),
    [planet]
  );

  const activeIndex = useMemo(
    () => (activeLore ? cfg.loreItems.findIndex((i) => i.id === activeLore.id) : -1),
    [activeLore, cfg.loreItems]
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-extrabold text-white">{cfg.title}</h1>
          <p className="mt-1 text-sm text-slate-300">{cfg.subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openGlossary}
            className="rounded-lg border border-teal-700/60 bg-[#0b2228] px-3.5 py-2 text-sm font-medium text-teal-200 hover:bg-teal-900/50 cursor-pointer"
          >
            📖 Glossaire
          </button>
          <button
            type="button"
            onClick={() => setView({ type: 'scores' })}
            className="rounded-lg border border-teal-700/60 bg-[#0b2228] px-3.5 py-2 text-sm font-medium text-amber-200 hover:bg-teal-900/50 cursor-pointer"
          >
            🏆 Scores
          </button>
          <button
            type="button"
            onClick={() => navigatePlanet('solar')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-teal-500/50 bg-[#0b2228] px-3.5 py-2 text-sm font-bold text-teal-100 hover:bg-teal-900/60 cursor-pointer"
          >
            🌌 Système solaire
          </button>
          <button
            type="button"
            onClick={() => navigatePlanet('titan')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-teal-700/60 bg-[#0b2228] px-3.5 py-2 text-sm font-medium text-teal-100 hover:bg-teal-900/50 cursor-pointer"
          >
            <Sparkles className="h-4 w-4 text-teal-300" />
            Retour Stargate
          </button>
          <button
            type="button"
            onClick={() => navigatePlanet('station')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-teal-700/60 bg-[#0b2228] px-4 py-2 text-sm font-medium text-teal-100 hover:bg-teal-900/50 cursor-pointer"
          >
            <Rocket className="h-4 w-4 text-teal-300" />
            Station
          </button>
        </div>
      </div>

      <div
        ref={viewportRef}
        className={`relative game-viewport w-full overflow-hidden rounded-xl border-2 ${borderStyle} bg-[#2a1509] shadow-2xl touch-none select-none`}
      >
        <SceneFullscreenButton targetRef={viewportRef} accent="amber" />
        <div
          ref={mountRef}
          style={hoveredLabel ? { cursor: HAND_CURSOR } : undefined}
          className={`h-full w-full touch-none ${hoveredLabel ? '' : 'cursor-grab active:cursor-grabbing'}`}
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-teal-200/60"
        />

        <div className="pointer-events-none absolute left-3 top-3 sm:left-4 sm:top-4 max-w-[calc(100%-68px)] sm:max-w-md rounded-lg border border-teal-500/45 bg-[#07161b]/92 px-3 py-2 sm:px-3.5 sm:py-2.5 text-xs text-teal-50">
          <div className="flex items-center gap-2 font-bold text-teal-300">
            <Compass className="h-3.5 w-3.5 shrink-0" />
            <span>
              {planet === 'tataouine'
                ? 'Secteur Solis-II · Soleils Jumeaux'
                : 'Secteur Kharūn · Océan de Dunes'}
            </span>
          </div>
          <div className="mt-1 text-teal-100/80">
            Déplacement : Z/Q/S/D, Flèches ou pad tactile · Modules consultés : {readIds.length}/{cfg.loreItems.length}
          </div>
          {planet === 'tataouine' && (
            <div className="mt-1 text-amber-200/90">
              {bottleTaken ? (
                <button
                  type="button"
                  onClick={() => setBottleStage('reading')}
                  className="pointer-events-auto underline decoration-amber-400/70 hover:text-white cursor-pointer"
                >
                  📜 Relire la lettre trouvée dans les montagnes
                </button>
              ) : (
                '👣 Des traces de pas partent dans le sable vers les montagnes…'
              )}
            </div>
          )}
          {hoveredLabel && <div className="mt-1.5 font-semibold text-amber-200">✋ {hoveredLabel}</div>}
        </div>

        {!bottleStage && !activeLore && <TouchDPad onHold={holdKey} accent="amber" />}

        {/* Collapsible quick-access module dock */}
        <div className="absolute bottom-3 left-1/2 z-20 flex w-[min(780px,95%)] -translate-x-1/2 flex-col items-center">
          <button
            type="button"
            onClick={() => setDockOpen((o) => !o)}
            className="mb-1 inline-flex items-center gap-1.5 rounded-t-lg border border-b-0 border-teal-700/70 bg-[#07161b]/95 px-3.5 py-1.5 text-[11px] font-semibold text-teal-200 hover:text-white cursor-pointer"
          >
            {dockOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
            {dockOpen
              ? 'Masquer les bornes'
              : `Bornes IT (${readIds.length}/${cfg.loreItems.length})`}
          </button>

          {dockOpen && (
            <div className="flex w-full max-h-[40dvh] overflow-y-auto flex-wrap items-center justify-center gap-2 rounded-xl border border-teal-700/70 bg-[#07161b]/95 px-3 py-2 text-xs shadow-2xl">
              {cfg.loreItems.map((item) => {
                const done = readIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      playSound('ok');
                      openModule(item);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-medium transition-colors cursor-pointer ${
                      done
                        ? 'border-emerald-500/50 bg-emerald-950/60 text-emerald-200 hover:bg-emerald-900/70'
                        : 'border-teal-700/70 bg-[#0b2228] text-teal-100 hover:bg-teal-900/50'
                    }`}
                  >
                    <span>{item.icon}</span>
                    <span>{item.category}</span>
                    {done && <span className="text-emerald-400">✓</span>}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {bottleStage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="tataouine-bottle-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-4"
        >
          <div className="flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-amber-500/50 bg-[#140d07] text-amber-50 shadow-2xl">
            <div className="flex items-center justify-between border-b border-amber-800/70 bg-[#22150b] px-4 py-3.5 sm:px-5 sm:py-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  Vestige des montagnes de Solis-II
                </div>
                <h2 id="tataouine-bottle-title" className="mt-0.5 font-display text-lg font-extrabold text-white">
                  {bottleStage === 'found' && '💀 Squelette & Bouteille scellée'}
                  {bottleStage === 'taken' && '🍾 Bouteille récupérée'}
                  {bottleStage === 'uncorked' && '🍾 Bouteille débouchée'}
                  {bottleStage === 'reading' && '📜 Lettre retrouvée à l’intérieur'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setBottleStage(null)}
                aria-label="Fermer"
                className="rounded-lg border border-amber-700/60 bg-[#140d07] p-2 text-amber-200 hover:bg-amber-900/50 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5 text-sm">
              {bottleStage === 'found' && (
                <>
                  <div className="flex flex-col items-center rounded-xl border border-amber-700/45 bg-[#1d1209] p-5 text-center">
                    <div className="text-5xl">🍾</div>
                    <p className="mt-3 leading-relaxed text-amber-100/90">
                      Au bout des traces de pas dans les montagnes, un squelette humain repose appuyé contre la
                      roche, avec une vieille bouteille de verre posée au sol à ses pieds et fermée par un bouchon de
                      liège. On distingue un parchemin roulé à l’intérieur.
                    </p>
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setBottleStage(null)}
                      className="rounded-lg border border-amber-700/60 bg-[#22150b] px-4 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-900/40 cursor-pointer"
                    >
                      Laisser
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playSound('ok');
                        setBottleTaken(true);
                        setBottleStage('taken');
                        window.dispatchEvent(new CustomEvent('desert-bottle-taken'));
                      }}
                      className="rounded-lg bg-amber-600 px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-amber-500 cursor-pointer"
                    >
                      ✋ Prendre la bouteille
                    </button>
                  </div>
                </>
              )}

              {bottleStage === 'taken' && (
                <>
                  <div className="flex flex-col items-center rounded-xl border border-amber-700/45 bg-[#1d1209] p-5 text-center">
                    <div className="text-5xl">🍾</div>
                    <p className="mt-3 leading-relaxed text-amber-100/90">
                      Vous tenez la bouteille poussiéreuse entre vos mains. Le bouchon de liège bloque encore le goulot.
                    </p>
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        playSound('launch');
                        setBottleStage('uncorked');
                      }}
                      className="rounded-lg bg-amber-600 px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-amber-500 cursor-pointer"
                    >
                      🪵 Déboucher la bouteille
                    </button>
                  </div>
                </>
              )}

              {bottleStage === 'uncorked' && (
                <>
                  <div className="flex flex-col items-center rounded-xl border border-amber-700/45 bg-[#1d1209] p-5 text-center">
                    <div className="flex items-center gap-3 text-4xl">
                      <span>🍾</span>
                      <span className="text-xl text-amber-400">→</span>
                      <span>📜</span>
                    </div>
                    <p className="mt-3 leading-relaxed text-amber-100/90">
                      Le bouchon saute dans un souffle sec. Vous extrayez délicatement la lettre roulée à l’intérieur.
                    </p>
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        playSound('ok');
                        setBottleStage('reading');
                      }}
                      className="rounded-lg bg-teal-600 px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-teal-500 cursor-pointer"
                    >
                      📜 Lire la lettre
                    </button>
                  </div>
                </>
              )}

              {bottleStage === 'reading' && (
                <>
                  <div className="rounded-xl border-2 border-amber-400/50 bg-[#f6e7c1] p-6 font-serif text-[#2b1a0c] shadow-inner">
                    <div className="mb-2 text-xs font-sans font-bold uppercase tracking-widest text-amber-900/70">
                      Journal manuscrit · Message en bouteille
                    </div>
                    <p className="text-base leading-relaxed italic">
                      « année 3336 .... je me suis perdu. J&apos;ai voulu upgrader un CUCM Cisco en release V15 SU5.
                      Je ne sais pas ce qui c&apos;est passé. Je crois que ca c&apos;est compliqué et que les IM&amp;P ce sont
                      soulevés .... »
                    </p>
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setBottleStage(null)}
                      className="rounded-lg bg-teal-600 px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-teal-500 cursor-pointer"
                    >
                      Refermer la lettre
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {activeLore && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="desert-lore-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-4"
        >
          <div className="flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-teal-500/45 bg-[#07161b] text-teal-50 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-teal-800/80 bg-[#0b2228] px-4 py-3.5 sm:px-6 sm:py-4">
              <div>
                <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-teal-300">
                  <span>
                    {activeLore.icon} {activeLore.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-teal-200/80">
                    <Clock className="h-3.5 w-3.5" />
                    {activeLore.readTime}
                  </span>
                </div>
                <h2 id="desert-lore-title" className="mt-1 font-display text-lg sm:text-2xl font-extrabold text-white">
                  {activeLore.title}
                </h2>
                <p className="mt-0.5 text-xs sm:text-sm text-teal-100/80">{activeLore.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveLore(null)}
                aria-label="Fermer le module"
                className="rounded-lg border border-teal-700/70 bg-[#07161b] p-2 text-teal-200 hover:bg-teal-900/50 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-5 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-300">
                  <Cpu className="h-3.5 w-3.5" />
                  Technologies :
                </span>
                {activeLore.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border border-teal-500/35 bg-[#0b2228] px-2.5 py-0.5 font-mono text-xs text-teal-200"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <p className="rounded-xl border border-teal-500/35 bg-[#0b2228] p-4 leading-relaxed text-teal-50">
                {activeLore.summary}
              </p>

              <div className="rounded-xl border border-teal-800/75 bg-[#0b2228] p-4">
                <div className="mb-2 font-display text-sm font-bold text-teal-200">
                  Points clés à retenir
                </div>
                <ul className="space-y-1.5 text-teal-50/90">
                  {activeLore.keyTakeaways.map((pt, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="font-bold text-teal-400">•</span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2 font-display text-base font-bold text-teal-200">
                  <BookOpen className="h-4 w-4 text-teal-300" />
                  <span>Approfondissement Technique</span>
                </div>
                {activeLore.sections.map((sec, idx) => (
                  <div
                    key={idx}
                    className="space-y-2.5 rounded-xl border border-teal-800/75 bg-[#0b2228] p-4"
                  >
                    <h3 className="font-display text-base font-bold text-white">{sec.heading}</h3>
                    <p className="leading-relaxed text-teal-50/90">{sec.body}</p>
                    <div className="rounded-lg border border-teal-500/35 bg-[#07161b] px-3.5 py-2.5 text-xs sm:text-sm text-teal-100">
                      {sec.concreteExample}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-teal-800/80 bg-[#0b2228] px-6 py-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={activeIndex <= 0}
                  onClick={() => {
                    const prev = cfg.loreItems[activeIndex - 1];
                    if (prev) openModule(prev);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-teal-700/60 bg-[#07161b] px-3 py-1.5 text-xs font-semibold text-teal-100 hover:bg-teal-900/50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Module précédent
                </button>
                <button
                  type="button"
                  disabled={activeIndex < 0 || activeIndex >= cfg.loreItems.length - 1}
                  onClick={() => {
                    const next = cfg.loreItems[activeIndex + 1];
                    if (next) openModule(next);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-teal-700/60 bg-[#07161b] px-3 py-1.5 text-xs font-semibold text-teal-100 hover:bg-teal-900/50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  Module suivant
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => setActiveLore(null)}
                className="rounded-lg bg-teal-600 px-4 py-1.5 text-xs sm:text-sm font-bold text-white hover:bg-teal-500 cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      <AgentBottomBar />
    </div>
  );
}
