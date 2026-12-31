export interface FutureTechSection {
  heading: string;
  body: string;
  concreteExample: string;
}

export interface FutureTechArticle {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  icon: string;
  readTime: string;
  accentHex: string;
  treeZoneLabel: string;
  summary: string;
  keyTakeaways: string[];
  sections: FutureTechSection[];
}

export const FUTURE_TECH_ARTICLES: FutureTechArticle[] = [
  {
    id: 'ai-agents',
    title: 'Intelligence Artificielle & Agents Autonomes',
    subtitle: 'Des modèles de langage aux systèmes capables d’agir et de raisonner',
    category: 'Intelligence Artificielle',
    icon: '🧠',
    readTime: '4 min',
    accentHex: '#38bdf8',
    treeZoneLabel: 'Creux des Racines · Base (0,2 m)',
    summary:
      'L’IA moderne ne se contente plus de répondre à une question : elle planifie plusieurs étapes, vérifie son travail, pilote des logiciels et fonctionne même directement sur téléphone sans connexion Internet.',
    keyTakeaways: [
      'Un LLM prédit des suites de mots grâce à des milliards de paramètres entraînés sur des textes et du code.',
      'Les agents autonomes combinent un modèle de raisonnement avec des outils (recherche, calcul, API, base de données).',
      'L’IA embarquée (Edge AI) permet de traiter la voix et l’image localement pour réduire la latence et protéger la vie privée.',
      'La fiabilité impose désormais des garde-fous : vérification factuelle (RAG), traçabilité et contrôle humain.',
    ],
    sections: [
      {
        heading: '1. Comment fonctionne une IA générative (version simple)',
        body: 'Imaginez un lecteur ultra-rapide qui aurait assimilé la structure de millions de livres, schémas réseau et manuels techniques. Lorsqu’on lui pose une question, le modèle transforme la phrase en jetons numériques (tokens) et calcule, étape par étape, la suite la plus pertinente selon le contexte. Les architectures dites "Transformers" utilisent un mécanisme appelé l’attention : chaque mot regarde tous les autres mots de la phrase pour comprendre les nuances, exactement comme un technicien lit un ticket d’incident complet avant de conclure.',
        concreteExample:
          'Exemple concret : au lieu de chercher un mot-clé exact comme « erreur 503 », une IA comprend que « le site affiche service indisponible après la mise à jour » désigne le même problème et propose de vérifier les logs du serveur web.',
      },
      {
        heading: '2. Des chatbots aux agents autonomes et multimodaux',
        body: 'La grande évolution actuelle est le passage de la conversation simple à l’action encadrée. Un agent IA reçoit un objectif, découpe la tâche en sous-étapes, appelle un outil (par exemple consulter une documentation ou analyser un graphique), observe le résultat et corrige sa démarche s’il détecte une anomalie. Parallèlement, la multimodalité permet à un même modèle de comprendre simultanément du texte, des images de schémas réseau, de l’audio et de la vidéo.',
        concreteExample:
          'Exemple concret : un assistant de supervision peut lire une alerte système, inspecter l’état des conteneurs sur le cluster, résumer la cause probable à l’administrateur et préparer la commande corrective en attente de validation humaine.',
      },
      {
        heading: '3. Défis majeurs : hallucinations, énergie et souveraineté',
        body: 'Une IA peut encore inventer une information avec assurance (hallucination) lorsqu’elle manque de données fiables. Pour corriger cela, les entreprises relient l’IA à leurs propres documents vérifiés via la technique du RAG (Retrieval-Augmented Generation). De plus, des modèles plus compacts et spécialisés (SLM) permettent désormais d’exécuter l’IA sur un simple PC portable ou serveur interne, limitant ainsi les fuites de données sensibles et la consommation électrique.',
        concreteExample:
          'Règle d’or : l’IA propose et accélère, mais l’humain reste responsable de la décision finale, surtout en cybersécurité, médecine ou infrastructure critique.',
      },
    ],
  },
  {
    id: 'quantum-computing',
    title: 'Ordinateurs Quantiques & Sécurité Post-Quantique',
    subtitle: 'Comprendre les qubits, la superposition et le renouvellement de la cryptographie',
    category: 'Calcul Quantique',
    icon: '⚛️',
    readTime: '5 min',
    accentHex: '#60a5fa',
    treeZoneLabel: 'Balcon Ouest · 2,5 m',
    summary:
      'L’ordinateur quantique ne remplace pas votre PC de bureau : il exploite les lois étranges de la physique subatomique pour résoudre en quelques minutes certains problèmes qui prendraient des millénaires aux supercalculateurs.',
    keyTakeaways: [
      'Un bit classique vaut 0 ou 1 ; un qubit peut exister dans une superposition pondérée de 0 et de 1.',
      'L’intrication relie plusieurs qubits de sorte que l’état de l’un renseigne instantanément sur les autres.',
      'Les ordinateurs quantiques excellent en chimie moléculaire, optimisation logistique et cryptanalyse.',
      'La cryptographie post-quantique (PQC) prépare déjà nos certificats et VPN contre les futurs déchiffrements.',
    ],
    sections: [
      {
        heading: '1. Du bit classique au qubit : la vraie différence',
        body: 'Dans un processeur classique, des milliards de transistors s’ouvrent et se ferment pour manipuler des 0 et des 1. Dans un ordinateur quantique, l’unité de base est le qubit (atome piégé, circuit supraconducteur refroidi près du zéro absolu à -273 °C, ou photon). Grâce à la superposition, un registre de qubits explore simultanément un espace immense de combinaisons mathématiques, et les interférences quantiques amplifient la bonne réponse tout en annulant les mauvaises.',
        concreteExample:
          'Analogie : pour trouver la sortie d’un labyrinthe géant, un ordinateur classique essaie les couloirs les uns après les autres ; un algorithme quantique crée une onde qui interfère pour révéler directement le chemin gagnant.',
      },
      {
        heading: '2. À quoi servira vraiment le calcul quantique ?',
        body: 'Inutile d’espérer faire tourner un jeu vidéo ou un tableur plus vite sur une machine quantique. En revanche, elle est taillée sur mesure pour simuler la nature elle-même : concevoir de nouveaux catalyseurs pour capter le CO₂, inventer des batteries à plus forte densité ou découvrir de nouveaux médicaments sans tester des millions de molécules en laboratoire. Elle optimise aussi les tournées logistiques ou la stabilité des réseaux électriques.',
        concreteExample:
          'Aujourd’hui, les systèmes restent sensibles au « bruit » thermique : il faut combiner de nombreux qubits physiques pour former un seul qubit logique corrigé d’erreurs.',
      },
      {
        heading: '3. Pourquoi parle-t-on déjà de cryptographie post-quantique ?',
        body: 'En 1994, le mathématicien Peter Shor a prouvé qu’un futur ordinateur quantique suffisamment puissant pourrait casser le chiffrement RSA et les courbes elliptiques qui protègent aujourd’hui nos connexions HTTPS, cartes bancaires et signatures PKI. Comme des attaquants peuvent enregistrer des données chiffrées dès maintenant pour les déchiffrer plus tard (« Harvest Now, Decrypt Later »), les standards PQC (normalisés par le NIST) remplacent déjà ces algorithmes par de nouvelles mathématiques résistantes au quantique.',
        concreteExample:
          'Exemple concret : Chrome, Signal et de grands fournisseurs Cloud déploient déjà des échanges de clés hybrides post-quantiques (comme ML-KEM) sans que l’utilisateur ait besoin d’acheter un matériel quantique.',
      },
    ],
  },
  {
    id: 'photonic-neuromorphic',
    title: 'Puces Photoniques & Calcul Neuromorphique',
    subtitle: 'Calculer avec la lumière et imiter les synapses du cerveau humain',
    category: 'Architecture Matérielle',
    icon: '💡',
    readTime: '4 min',
    accentHex: '#7dd3fc',
    treeZoneLabel: 'Fourche Nord-Est · 5,0 m',
    summary:
      'Les puces en silicium approchent de leurs limites thermiques et physiques. Pour continuer à progresser sans faire fondre la planète, les ingénieurs remplacent peu à peu l’électricité par des photons et copient l’architecture économe du cerveau.',
    keyTakeaways: [
      'Les processeurs photoniques transportent et multiplient les données par faisceaux laser plutôt que par électrons.',
      'La lumière génère beaucoup moins de chaleur et offre des débits faramineux entre puces.',
      'Le calcul neuromorphique ne traite l’information que lorsqu’un signal change, comme nos neurones.',
      'Ces architectures hybrides visent à diviser par 100 la consommation énergétique des tâches d’IA.',
    ],
    sections: [
      {
        heading: '1. La fin de la course classique au rétrécissement du silicium',
        body: 'Pendant 50 ans, la loi de Moore a permis de doubler le nombre de transistors tous les deux ans. Mais aujourd’hui, les pistes gravées sur nos puces ne mesurent plus que quelques atomes de large : les électrons commencent à s’échapper par effet tunnel et la moindre circulation électrique dégage une chaleur difficile à évacuer. Continuer uniquement avec du cuivre et du silicium coûte des milliards et consomme trop d’énergie.',
        concreteExample:
          'Le saviez-vous ? Dans un data center moderne, déplacer une donnée entre la mémoire vive et le processeur consomme parfois plus d’énergie que le calcul mathématique lui-même.',
      },
      {
        heading: '2. La photonique : calculer à la vitesse de la lumière',
        body: 'Les puces photoniques utilisent des guides d’ondes microscopiques sur silicium pour faire voyager des impulsions laser. Plusieurs couleurs (longueurs d’onde) peuvent circuler simultanément dans un même canal sans se gêner, tout en effectuant instantanément des multiplications matricielles — l’opération numéro un des réseaux de neurones artificiels — avec une latence quasi nulle.',
        concreteExample:
          'Application immédiate : les interconnexions optiques relient déjà les baies de serveurs et arrivent maintenant directement à l’intérieur des boîtiers de processeurs.',
      },
      {
        heading: '3. Le neuromorphique : l’intelligence sobre inspirée du vivant',
        body: 'Votre cerveau réalise des prouesses d’analyse visuelle et de langage avec seulement 20 watts — moins qu’une ampoule classique ! Son secret : la mémoire et le calcul sont fusionnés au niveau des synapses, et un neurone reste silencieux tant qu’il n’a rien de nouveau à signaler (réseaux à impulsions / SNN). Les puces neuromorphiques reproduisent cette sobriété pour la robotique autonome, les drones et les capteurs médicaux.',
        concreteExample:
          'Exemple concret : une caméra neuromorphique ne filme pas 60 images fixes par seconde ; chaque pixel n’envoie un signal que s’il détecte un mouvement, réduisant de 95 % le volume de données à analyser.',
      },
    ],
  },
  {
    id: 'quantum-network-6g',
    title: '6G, Internet Quantique & Constellations Spatiales',
    subtitle: 'Des télécommunications ultra-résilientes de la Terre à l’orbite basse',
    category: 'Réseaux du Futur',
    icon: '🛰️',
    readTime: '4 min',
    accentHex: '#38bdf8',
    treeZoneLabel: 'Branche Sud-Est · 7,5 m',
    summary:
      'Demain, le réseau ne sera plus un simple tuyau passif : les satellites laser, les ondes térahertz 6G et les liens d’intrication quantique formeront une toile mondiale impossible à espionner discrètement.',
    keyTakeaways: [
      'La 6G fusionnera couverture terrestre, capteurs radar intégrés et relais satellitaires directs sur smartphone.',
      'La QKD (distribution quantique de clés) détecte immédiatement toute tentative d’interception sur la fibre.',
      'Les liaisons optiques laser entre satellites forment une dorsale Internet directement dans l’espace.',
      'Les réseaux auto-cicatrisants utilisent l’IA pour détourner le trafic avant qu’une congestion n’apparaisse.',
    ],
    sections: [
      {
        heading: '1. La 6G : un réseau qui « sent » son environnement',
        body: 'Alors que la 5G a surtout augmenté les débits mobiles et abaissé la latence, la 6G explorera des fréquences plus hautes (sub-térahertz) capables à la fois de transmettre des données à des dizaines de gigabits par seconde et de cartographier l’espace en temps réel (JSAC : Joint Sensing and Communication). Un véhicule connecté ou un robot industriel pourra détecter un obstacle caché grâce aux réflexions des ondes radio.',
        concreteExample:
          'En outre, la séparation entre réseau mobile terrestre et satellites disparaît : votre appareil bascule automatiquement vers le ciel en pleine mer ou en zone blanche.',
      },
      {
        heading: '2. L’Internet quantique et l’inviolabilité physique',
        body: 'Comment être absolument sûr qu’un câble sous-marin n’a pas été mis sur écoute ? Avec la distribution quantique de clés (QKD), les clés secrètes sont encodées sur l’état quantique de photons individuels. Or, en physique quantique, observer un photon modifie irrémédiablement son état : si un espion tente d’écouter la ligne, le taux d’erreur explose aussitôt et la clé est rejetée avant d’avoir servi.',
        concreteExample:
          'Des réseaux pilotes QKD relient déjà des banques, des hôpitaux et des centres gouvernementaux sur plusieurs centaines de kilomètres grâce à des répéteurs quantiques et des satellites dédiés.',
      },
      {
        heading: '3. Des réseaux autonomes qui s’auto-réparent',
        body: 'Avec des milliards d’objets connectés, plus aucune équipe humaine ne peut configurer manuellement chaque routeur. Les réseaux du futur reposent sur des boucles fermées pilotées par l’intention (Intent-Based Networking) : l’administrateur exprime un objectif (« garantir moins de 10 ms pour la téléchirurgie ») et le réseau ajuste lui-même ses routes optiques, son routage BGP et ses pare-feux.',
        concreteExample:
          'Si une fibre est endommagée au fond d’un océan, le contrôleur bascule le trafic critique vers des liaisons laser satellitaires en quelques millisecondes.',
      },
    ],
  },
  {
    id: 'bci-digital-twins',
    title: 'Interfaces Cerveau-Machine & Jumeaux Numériques',
    subtitle: 'Quand le numérique prolonge nos sens et simule le monde réel en direct',
    category: 'Interaction & Simulation',
    icon: '🧬',
    readTime: '4 min',
    accentHex: '#93c5fd',
    treeZoneLabel: 'Voûte Nord-Ouest · 10,1 m',
    summary:
      'Entre la médecine réparatrice guidée par les ondes cérébrales et les répliques virtuelles temps réel d’usines ou d’organes humains, la frontière entre monde physique et simulation devient un outil d’aide vital.',
    keyTakeaways: [
      'Les interfaces cerveau-machine (BCI) traduisent les signaux neuronaux en commandes numériques pour redonner de l’autonomie.',
      'Des casques EEG haute précision progressent aussi sans aucune chirurgie grâce au filtrage par IA.',
      'Un jumeau numérique est la copie vivante d’un objet réel alimentée en continu par des capteurs IoT.',
      'Simuler une crise dans le jumeau virtuel permet de tester des décisions sans risque réel.',
    ],
    sections: [
      {
        heading: '1. Interfaces cerveau-machine (BCI) : restaurer avant d’augmenter',
        body: 'Lorsqu’une personne souffre de paralysie après un accident, son cerveau continue pourtant de produire des signaux électriques normaux lorsqu’elle imagine bouger la main ou prononcer un mot. Une interface cerveau-machine capte ces minuscules impulsions, les nettoie du bruit ambiant grâce à des algorithmes d’apprentissage automatique et les convertit en mouvement d’un bras robotisé, en curseur de souris ou en voix synthétisée.',
        concreteExample:
          'Avancée majeure : des patients atteints de troubles sévères de la parole ont déjà pu communiquer à plus de 60 mots par minute simplement en pensant les syllabes.',
      },
      {
        heading: '2. Des jumeaux numériques pour chaque système complexe',
        body: 'Un jumeau numérique n’est pas une simple maquette 3D statique : c’est un modèle physique et informatique connecté en direct aux capteurs d’une éolienne, d’un réseau d’eau potable, d’un cœur humain ou d’un datacenter entier. Dès qu’une pièce vibre anormalement ou qu’une température grimpe dans le monde réel, le jumeau le reflète immédiatement et prédit quand la panne surviendra.',
        concreteExample:
          'En aviation, chaque moteur d’avion possède son jumeau numérique qui calcule l’usure exacte des turbines après chaque vol selon la météo traversée.',
      },
      {
        heading: '3. L’ère de la neuro-éthique et de la protection des données intimes',
        body: 'À mesure que les capteurs lisent des signaux biométriques et neuronaux de plus en plus fins, une nouvelle discipline s’impose : les neurodroits. Garantir que les pensées ou émotions détectées par un casque restent chiffrées localement et n’appartiennent qu’à l’utilisateur devient un pilier de la cybersécurité de demain.',
        concreteExample:
          'Principe clé : vos données neuronales doivent rester sous votre contrôle souverain, au même titre que votre secret médical.',
      },
    ],
  },
  {
    id: 'green-future-compute',
    title: 'Data Centers Verts, Stockage ADN & Énergie Propre',
    subtitle: 'Réinventer l’empreinte écologique et physique du numérique mondial',
    category: 'Numérique Durable',
    icon: '🌿',
    readTime: '4 min',
    accentHex: '#bae6fd',
    treeZoneLabel: 'Cime de l’Arbre · 12,4 m',
    summary:
      'Stocker des milliards de gigaoctets et entraîner des modèles d’IA exige une révolution énergétique : refroidissement liquide en boucle fermée, réutilisation de la chaleur pour les villes et stockage moléculaire sur ADN synthétique.',
    keyTakeaways: [
      'Le refroidissement par immersion plonge les serveurs dans un liquide diélectrique non conducteur et récupère jusqu’à 90 % de la chaleur.',
      'La chaleur fatale des data centers chauffe déjà des piscines publiques, des serres et des quartiers d’habitation.',
      'Un seul gramme d’ADN synthétique peut théoriquement archiver plus de 200 pétaoctets pendant des millénaires.',
      'La sobriété logicielle (choisir le plus petit modèle suffisant) est aussi cruciale que l’énergie renouvelable.',
    ],
    sections: [
      {
        heading: '1. Comment refroidir des serveurs sans gaspiller d’eau ni d’électricité',
        body: 'Longtemps, les salles serveurs ont utilisé d’immenses climatiseurs soufflant de l’air froid — un procédé inefficace car l’air transporte mal la chaleur. Les centres de données de nouvelle génération utilisent le refroidissement liquide direct sur processeur ou l’immersion complète dans une huile synthétique diélectrique (qui ne conduit pas l’électricité). L’eau tiède qui en sort à 55 °C peut ensuite chauffer directement des bâtiments voisins sans pompe à chaleur énergivore.',
        concreteExample:
          'Exemple concret : plusieurs quartiers européens et piscines municipales sont déjà chauffés gratuitement l’hiver par la chaleur issue de serveurs de calcul voisins.',
      },
      {
        heading: '2. Le stockage sur ADN : les archives éternelles du futur',
        body: 'Nos disques durs magnétiques et bandes de sauvegarde doivent être recopiés tous les 5 à 10 ans avant de se dégrader, et les centres d’archives occupent des hectares entiers. Des chercheurs encodent donc des fichiers binaires (0 et 1) dans les quatre bases chimiques de l’ADN synthétique (A, T, C, G). Conservé à sec à l’abri de la lumière, cet ADN reste lisible pendant des milliers d’années dans un espace grand comme un dé à coudre.',
        concreteExample:
          'Une seule armoire d’archives sur ADN pourrait contenir l’ensemble des connaissances numériques actuelles de l’humanité, sans aucune consommation électrique au repos.',
      },
      {
        heading: '3. Vers une informatique sobre dès la conception (Green IT)',
        body: 'La meilleure énergie est celle qu’on ne consomme pas : quantifier les modèles d’IA (passer de nombres à 32 bits à 4 bits), compresser intelligemment les flux vidéo, recycler les métaux rares des serveurs et programmer les gros calculs batch aux heures où l’énergie solaire ou éolienne est abondante transforment le Cloud en allié de la transition énergétique.',
        concreteExample:
          'Bon réflexe d’ingénieur : ne jamais lancer un modèle géant quand une requête SQL, une règle métier ou un petit modèle spécialisé répond en 2 millisecondes.',
      },
    ],
  },
];

export const FUTURE_TECH_ARTICLES_BY_ID: Record<string, FutureTechArticle> =
  Object.fromEntries(FUTURE_TECH_ARTICLES.map((a) => [a.id, a]));
