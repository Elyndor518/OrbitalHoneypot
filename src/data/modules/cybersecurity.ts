import type { ModuleDef } from '../../types/quest';
import { dd, lab, lesson, pa, qcm, tf } from './helpers';

export const CYBERSECURITY_MODULES: ModuleDef[] = [
  {
    id: 'cy0',
    name: 'Cybersécurité : vue générale',
    ic: '🛡️',
    lv: [
      lesson(
        'Qu’est-ce que la cybersécurité ? (Triade CIA)',
        'La <b>cybersécurité</b> consiste tout simplement à protéger vos données, ordinateurs et réseaux contre les voleurs et les pannes malveillantes. Elle repose sur trois règles d’or faciles à retenir (la triade <b>CIA</b>) : la <b>Confidentialité</b> (un cadenas : seules les personnes autorisées peuvent lire), l’<b>Intégrité</b> (un sceau anti-triche : personne n’a modifié le document ni le montant d’un virement en cachette) et la <b>Disponibilité</b> (un groupe électrogène : le service reste utilisable quand on en a besoin).',
        'Dans un hôpital : le dossier patient est chiffré pour la vie privée (Confidentialité), garanti sans falsification (Intégrité) et accessible 24h/24 aux médecins (Disponibilité).',
        [
          ['Cybersécurité', 300, 35, 'c'],
          ['Confidentialité', 110, 130],
          ['Intégrité', 300, 140],
          ['Disponibilité', 490, 130],
        ],
        [
          [0, 1, 'Chiffrement / Droits'],
          [0, 2, 'Hachage / Signatures'],
          [0, 3, 'Redondance / PRA'],
        ],
        [
          qcm(
            'Que signifie le « I » dans la triade CIA en cybersécurité ?',
            ['Intégrité', 'Internet', 'Identité', 'Infrastructure'],
            0,
            'CIA = Confidentialité, Intégrité (données non altérées), Disponibilité (service opérationnel).'
          ),
          tf(
            'Empêcher un attaquant de modifier le montant d’un virement bancaire en transit relève principalement de l’intégrité.',
            true,
            'L’intégrité garantit que l’information n’a été ni truquée ni corrompue entre l’envoi et la réception.'
          ),
          dd(
            'Associe chaque pilier CIA à son exemple concret :',
            [
              ['Confidentialité', 'Chiffrer une base client pour éviter qu’un curieux la lise'],
              ['Intégrité', 'Vérifier la signature numérique d’un document'],
              ['Disponibilité', 'Résister à une attaque visant à bloquer un site web'],
              ['Traçabilité', 'Enregistrer dans un journal qui a fait quelle action'],
            ],
            'Les trois piliers CIA complétés par la traçabilité permettent de protéger et auditer un système.'
          ),
          qcm(
            'Quelle propriété empêche un émetteur de nier avoir envoyé un message ou signé un document ?',
            ['La non-répudiation', 'La latence', 'La fragmentation', 'La redondance'],
            0,
            'La signature cryptographique prouve l’identité de l’émetteur devant un tiers.'
          ),
        ]
      ),
      lesson(
        'Pourquoi est-ce si critique ? (Les enjeux)',
        'Une cyberattaque n’est pas qu’un souci technique : elle peut arrêter complètement une usine pendant des semaines (perte financière énorme), exposer des données clients et entraîner de lourdes amendes légales (règlement européen <b>RGPD</b> ou directive <b>NIS2</b>), abîmer durablement la confiance des clients, voire mettre des vies en danger dans un hôpital. Pour ne pas tout perdre, on prépare un <b>PCA</b> (continuer à travailler en mode secours) et un <b>PRA</b> (redémarrer l’informatique après sinistre).',
        'Après une attaque par rançongiciel, une PME reste bloquée 3 semaines et doit déclarer la fuite de données à la CNIL sous 72 heures.',
        [
          ['Cyberattaque', 70, 85, 'x'],
          ['Activité bloquée', 240, 35],
          ['Fuite RGPD / NIS2', 240, 135],
          ['Plan de continuité', 500, 85, 'c'],
        ],
        [
          [0, 1, 'Impact financier'],
          [0, 2, 'Impact légal'],
          [1, 3, 'PCA / PRA'],
        ],
        [
          qcm(
            'En Europe, quel règlement encadre la protection des données personnelles et sanctionne les fuites ?',
            ['RGPD', 'HTTP', 'BGP', 'IEEE 802.11'],
            0,
            'Le RGPD impose de notifier l’autorité (CNIL en France) sous 72 heures en cas de violation à risque.'
          ),
          tf(
            'La directive NIS2 renforce les obligations de cybersécurité des entités essentielles et importantes en Europe.',
            true,
            'NIS2 impose analyse de risques, gestion de crise, formation des dirigeants et déclaration rapide d’incidents.'
          ),
          qcm(
            'Que mesure le risque cyber en gestion des risques ?',
            [
              'La combinaison d’une menace, d’une vulnérabilité et de l’impact métier',
              'Uniquement la bande passante Internet',
              'Le nombre de switches dans un bâtiment',
              'La fréquence du processeur',
            ],
            0,
            'Un risque élevé apparaît quand une faille exploitable menace un actif vital pour l’activité.'
          ),
          qcm(
            'Que distingue un PRA d’un PCA ?',
            [
              'Le PRA redémarre l’informatique après sinistre ; le PCA maintient l’activité métier pendant la crise',
              'Le PRA concerne uniquement le Wi-Fi',
              'Le PCA supprime les sauvegardes',
              'Aucune différence, ce sont des protocoles réseau',
            ],
            0,
            'Plan de Reprise d’Activité (remise en route IT) vs Plan de Continuité d’Activité (organisation métier dégradée).'
          ),
        ]
      ),
      lesson(
        'Les briques de défense expliquées simplement',
        'Plutôt que de compter sur une seule serrure, on applique la <b>défense en profondeur</b> (comme un château fort avec douves, porte blindée, gardes et coffre-fort). Si un pirate franchit une barrière, la suivante l’arrête : à l’entrée le <b>pare-feu</b> et le <b>WAF</b> (bouclier web), sur les comptes la double vérification <b>MFA</b>, sur chaque PC un garde du corps moderne (<b>EDR</b>), au centre une tour de contrôle (<b>SOC / SIEM</b>), et tout au fond des <b>sauvegardes immuables</b> hors de portée.',
        'Si un employé clique sur un e-mail piégé, la MFA bloque le vol du mot de passe, l’EDR tue le virus sur le PC et le SOC reçoit l’alerte.',
        [
          ['Identité (IAM/MFA)', 90, 35],
          ['Réseau (Firewall/IPS)', 90, 135],
          ['SOC / SIEM', 320, 85, 'c'],
          ['Poste (EDR) & Backup', 530, 85],
        ],
        [
          [0, 2, 'Logs d’accès'],
          [1, 2, 'Alertes réseau'],
          [3, 2, 'Télémétrie EDR'],
        ],
        [
          dd(
            'Associe chaque technologie de défense à son rôle :',
            [
              ['WAF', 'Protège les sites et applications web contre les attaques'],
              ['EDR', 'Détecte et stoppe les comportements suspects sur les PC'],
              ['SIEM', 'Centralise et croise les journaux de sécurité pour alerter'],
              ['MFA', 'Exige au moins deux preuves différentes pour se connecter'],
            ],
            'Chaque technologie protège une couche précise de l’architecture.'
          ),
          tf(
            'Une sauvegarde immuable ne peut pas être chiffrée ou supprimée par un ransomware pendant sa période de rétention.',
            true,
            'Même si un attaquant prend le contrôle du réseau, il ne peut pas effacer ce filet de sécurité.'
          ),
          qcm(
            'Quel principe consiste à empiler plusieurs barrières de sécurité complémentaires ?',
            ['La défense en profondeur', 'Le tout-en-clair', 'Le mot de passe unique', 'L’ouverture totale DMZ'],
            0,
            'Aucune protection n’étant infaillible à 100 %, l’empilement retarde et bloque l’attaquant.'
          ),
          tf(
            'Un pare-feu seul suffit à protéger une entreprise contre un employé qui saisit son mot de passe sur un faux site.',
            false,
            'C’est pourquoi la sensibilisation, le filtrage DNS/mail et la MFA (surtout FIDO2) sont indispensables.'
          ),
        ]
      ),
    ],
  },
  {
    id: 'cyb',
    name: 'Cybersécurité : bases',
    ic: '🔐',
    lv: [
      lesson(
        'Les arnaques et virus expliqués simplement',
        'Les pirates cherchent souvent le chemin le plus facile : piéger l’humain ! Le <b>phishing</b> (hameçonnage) est un faux e-mail (ou <b>smishing</b> par SMS) qui imite votre banque, un livreur ou votre patron pour vous faire cliquer ou donner votre mot de passe. Côté programmes malveillants : le <b>ransomware</b> pose un cadenas sur tous vos fichiers et réclame une rançon ; le <b>cheval de Troie</b> se cache dans un faux logiciel gratuit ; un <b>DDoS</b> envoie des millions de faux visiteurs pour bloquer un site.',
        'Un mail « Facture impayée urgente » pousse un employé à ouvrir une fausse pièce jointe qui verrouille tout le serveur de fichiers.',
        [
          ['Phishing', 70, 85, 'x'],
          ['Poste piégé', 260, 85],
          ['Ransomware / Botnet', 500, 85, 'x'],
        ],
        [
          [0, 1, 'Clic utilisateur'],
          [1, 2, 'Exécution'],
        ],
        [
          qcm(
            'Quel type d’attaque utilise un message trompeur (banque, livraison, direction) pour voler des identifiants ?',
            ['Phishing (hameçonnage)', 'NAT', 'QoS', 'NTP'],
            0,
            'Le phishing joue sur l’urgence ou la peur pour empêcher la victime de vérifier l’adresse réelle.'
          ),
          tf(
            'Un ransomware chiffre les fichiers de la victime et réclame une rançon pour fournir la clé de déchiffrement.',
            true,
            'De nombreux groupes volent aussi les données avant de chiffrer afin de faire pression.'
          ),
          dd(
            'Associe chaque menace à sa définition simple :',
            [
              ['Spear-phishing', 'Hameçonnage personnalisé ciblant une personne précise'],
              ['Cheval de Troie', 'Programme piégé déguisé en outil légitime'],
              ['DDoS', 'Attaque noyant un serveur sous un trafic massif'],
              ['Keylogger', 'Espion qui enregistre tout ce que vous tapez au clavier'],
            ],
            'Reconnaître ces attaques permet d’adopter les bons réflexes au quotidien.'
          ),
          qcm(
            'En quoi consiste la « double extorsion » pratiquée par certains groupes de ransomware ?',
            [
              'Chiffrer les données ET menacer de publier les données volées si la victime ne paie pas',
              'Utiliser deux câbles Ethernet',
              'Demander deux mots de passe Windows',
              'Installer deux pare-feu',
            ],
            0,
            'Même avec de bonnes sauvegardes, la menace de fuite publique complique la gestion de crise.'
          ),
        ]
      ),
      lesson(
        'Mots de passe, MFA et droits limités expliqués simplement',
        'Règle n°1 : n’utilisez jamais le même mot de passe sur deux sites ! Servez-vous d’un <b>gestionnaire de mots de passe</b> pour créer des phrases longues et uniques. Règle n°2 : activez la <b>MFA</b> (double facteur : mot de passe + code sur application ou clé physique <b>FIDO2</b>, beaucoup plus sûre qu’un SMS). Règle n°3 : le <b>moindre privilège</b> — on ne donne pas le passe-partout général de l’immeuble à tout le monde, seulement la clé de son bureau. Côté serveur, les mots de passe sont stockés sous forme d’empreintes <b>hachées et salées</b>.',
        'Si un compte utilisateur standard sans droits admin clique sur un piège, le virus reste bloqué et ne peut pas toucher au système.',
        [
          ['Savoir (Mot de passe)', 90, 40],
          ['Possession (Clé FIDO2)', 90, 130],
          ['MFA + Moindre privilège', 350, 85, 'c'],
          ['Accès validé', 540, 85],
        ],
        [
          [0, 2, 'Facteur 1'],
          [1, 2, 'Facteur 2'],
          [2, 3, 'Droits minimaux'],
        ],
        [
          qcm(
            'À quoi sert le « sel » (salt) ajouté avant le hachage d’un mot de passe en base de données ?',
            [
              'Empêcher que deux mots de passe identiques produisent la même empreinte et bloquer les tables précalculées',
              'Accélérer la connexion Wi-Fi',
              'Supprimer la MFA',
              'Compresser les logs',
            ],
            0,
            'Chaque utilisateur reçoit une chaîne aléatoire unique avant hachage.'
          ),
          tf(
            'Donner les droits d’administrateur local à tous les employés respecte le principe du moindre privilège.',
            false,
            'Au contraire : chacun ne doit disposer que des droits strictement utiles à son travail.'
          ),
          qcm(
            'Quelle méthode MFA résiste le mieux aux faux sites de phishing en temps réel ?',
            ['Clé matérielle FIDO2 / WebAuthn', 'Mot de passe seul', 'Code par SMS', 'Question secrète'],
            0,
            'La clé FIDO2 vérifie cryptographiquement le vrai nom de domaine du site web.'
          ),
          tf(
            'Un attaquant peut plus facilement intercepter un code MFA par SMS (SIM swapping) qu’une clé matérielle FIDO2.',
            true,
            'Le SMS peut être détourné auprès de l’opérateur mobile ; la clé physique reste liée au bon site.'
          ),
        ]
      ),
      lesson(
        'Protéger le réseau et faire ses mises à jour',
        'Sur un réseau, on ne laisse pas toutes les portes ouvertes : un <b>pare-feu</b> vérifie qui entre et sort, une <b>DMZ</b> isole les sites web exposés à Internet dans un sas vitré, <b>HTTPS/TLS</b> et <b>SSH</b> chiffrent les échanges (comme parler dans un téléphone brouillé au lieu de crier dans la rue), et le <b>VPN</b> protège le télétravail. Enfin, installer rapidement les <b>mises à jour de sécurité</b> ferme les failles connues avant que des robots pirates ne les exploitent.',
        'Un site web placé en DMZ ne peut pas ouvrir de connexion directe vers le serveur de comptabilité interne.',
        [
          ['Internet', 70, 85],
          ['Pare-feu / DMZ', 290, 85, 'c'],
          ['LAN Interne', 530, 85],
        ],
        [
          [0, 1, 'HTTPS 443'],
          [1, 2, 'Flux filtrés'],
        ],
        [
          qcm(
            'Pourquoi place-t-on un serveur web public dans une DMZ ?',
            [
              'Pour l’isoler du réseau interne s’il venait à être piraté',
              'Pour supprimer le chiffrement TLS',
              'Pour éviter d’appliquer les mises à jour',
              'Pour attribuer des adresses MAC',
            ],
            0,
            'La DMZ forme un sas tampon strictement cloisonné par le pare-feu.'
          ),
          tf(
            'Appliquer régulièrement les mises à jour de sécurité réduit fortement le risque de piratage.',
            true,
            'La grande majorité des attaques exploitent de vieilles failles pour lesquelles un correctif existe déjà.'
          ),
          qcm(
            'Quels protocoles chiffrent les connexions web et l’administration en ligne de commande (au lieu de HTTP et Telnet) ?',
            ['HTTPS / SSH', 'FTP / SNMPv1', 'TFTP / Telnet', 'ARP'],
            0,
            'HTTPS (TLS) et SSH chiffrent les échanges et empêchent l’écoute en clair sur le réseau.'
          ),
          tf(
            'Il est prudent de désactiver les mises à jour automatiques de sécurité pour « éviter que le PC change ».',
            false,
            'Reporter indéfiniment les correctifs critiques laisse les portes ouvertes aux vers et rançongiciels.'
          ),
        ]
      ),
    ],
  },
  {
    id: 'cya',
    name: 'Cybersécurité : avancé',
    ic: '⚔️',
    lv: [
      lesson(
        'Architecture Zero Trust, IAM et PAM',
        'Le modèle <b>Zero Trust</b> (« ne jamais faire confiance, toujours vérifier ») abandonne l’idée qu’un poste sur le réseau interne est sûr par défaut. Chaque requête est vérifiée selon l’<b>identité</b>, l’<b>état de santé de l’appareil</b>, la <b>localisation</b> et le contexte (<b>micro-segmentation</b>). Les comptes à très forts privilèges sont protégés par un <b>bastion PAM</b> (Privileged Access Management) qui enregistre les sessions et attribue les droits juste-à-temps (<b>JIT</b>).',
        'Un admin doit intervenir sur un serveur critique : il passe par le bastion PAM avec MFA et obtient une élévation temporaire de 30 minutes.',
        [
          ['Utilisateur + Poste', 70, 85],
          ['Moteur Zero Trust', 290, 85, 'c'],
          ['Bastion PAM / Ressource', 530, 85],
        ],
        [
          [0, 1, 'MFA + Conformité'],
          [1, 2, 'Accès JIT limité'],
        ],
        [
          qcm(
            'Quel est le principe fondamental du modèle Zero Trust ?',
            [
              'Ne jamais faire confiance par défaut et vérifier chaque accès explicitement',
              'Faire confiance à tout appareil connecté en Ethernet',
              'Désactiver les pare-feu internes',
              'Partager un compte administrateur unique',
            ],
            0,
            'Zero Trust vérifie identité, contexte et santé du poste à chaque requête.'
          ),
          tf(
            'Un outil PAM (Privileged Access Management) permet l’accès juste-à-temps et l’enregistrement des sessions d’administration.',
            true,
            'Il évite d’exposer les mots de passe admin permanents en clair sur les postes.'
          ),
          qcm(
            'Que permet la micro-segmentation ?',
            [
              'Limiter les mouvements latéraux d’un attaquant entre serveurs d’un même réseau',
              'Supprimer les adresses IP',
              'Augmenter la portée Wi-Fi',
              'Remplacer les sauvegardes',
            ],
            0,
            'Même si un serveur tombe, il ne peut pas communiquer librement avec ses voisins.'
          ),
          tf(
            'Un accès juste-à-temps (JIT) supprime la nécessité de laisser des privilèges administrateurs actifs en permanence.',
            true,
            'Les droits sont élevés uniquement pour la durée d’intervention validée.'
          ),
        ]
      ),
      lesson(
        'SOC, SIEM, EDR/XDR et réponse à incident',
        'Un <b>SOC</b> (Security Operations Center) surveille le SI 24/7. Le <b>SIEM</b> collecte et corrèle les journaux (pare-feu, AD, cloud) tandis que l’<b>EDR/XDR</b> observe les processus sur les endpoints (et corrèle mail, identité, réseau). Lors d’une alerte confirmée, le SOC suit le cycle de réponse : <b>Préparation → Détection → Confinement</b> (isoler la machine) → <b>Éradication → Reprise → Retex</b>. Un <b>SOAR</b> automatise les actions répétitives.',
        'L’EDR détecte un PowerShell obfusqué : il isole automatiquement le poste du réseau pendant que l’analyste SOC enquête.',
        [
          ['Télémétrie EDR/Logs', 70, 85],
          ['SIEM / XDR', 290, 85, 'c'],
          ['Analyste SOC / SOAR', 520, 85],
        ],
        [
          [0, 1, 'Corrélation'],
          [1, 2, 'Confinement'],
        ],
        [
          pa(
            'Ordre des phases de réponse à incident :',
            ['Détection et qualification', 'Confinement (isolation)', 'Éradication de la menace', 'Reprise (restauration)', 'Retour d’expérience'],
            'On isole d’abord pour stopper l’hémorragie, avant de nettoyer et restaurer.'
          ),
          qcm(
            'Quel outil étend la détection de l’EDR en corrélant endpoints, réseau, messagerie et identités ?',
            ['XDR', 'TFTP', 'CDP', 'DHCP'],
            0,
            'XDR = Extended Detection and Response.'
          ),
          tf(
            'Isoler un poste compromis du réseau fait partie de la phase de confinement.',
            true,
            'Le confinement bloque la propagation latérale vers le reste du SI.'
          ),
          qcm(
            'Quel outil automatise les playbooks répétitifs du SOC (blocage IP, isolement de poste) ?',
            ['SOAR', 'DNS', 'DHCP', 'TFTP'],
            0,
            'SOAR = Security Orchestration, Automation and Response.'
          ),
        ]
      ),
      lesson(
        'Vulnérabilités (OWASP, CVE) et MITRE ATT&CK',
        'Chaque vulnérabilité logicielle publiée reçoit un identifiant <b>CVE</b> et un score de gravité <b>CVSS</b> (0 à 10). Côté applications web, le classement <b>OWASP Top 10</b> liste les failles majeures : <b>injection SQL (SQLi)</b>, <b>XSS</b>, contrôle d’accès défaillant, SSRF. Pour modéliser les tactiques des attaquants (accès initial, persistance, mouvement latéral, exfiltration), on utilise la matrice <b>MITRE ATT&CK</b>, testée en <b>Pentest</b> ou exercices <b>Red/Blue/Purple Team</b>.',
        'Une faille CVE critique (CVSS 9.8) sur un serveur exposé impose un patch immédiat ou un correctif virtuel sur le WAF.',
        [
          ['Red Team / Pentest', 80, 40, 'x'],
          ['MITRE ATT&CK / OWASP', 300, 85, 'c'],
          ['Blue Team / Patching', 530, 130],
        ],
        [
          [0, 1, 'Tactiques'],
          [1, 2, 'Détection & Correctif'],
        ],
        [
          dd(
            'Associe chaque référentiel de cybersécurité :',
            [
              ['CVE', 'Identifiant unique d’une vulnérabilité logicielle'],
              ['CVSS', 'Score de sévérité normalisé de 0 à 10'],
              ['OWASP Top 10', 'Référentiel des failles web les plus critiques'],
              ['MITRE ATT&CK', 'Base des tactiques et techniques des attaquants'],
            ],
            'Quatre référentiels incontournables en sécurité offensive et défensive.'
          ),
          qcm(
            'Comment se prémunit-on efficacement contre une injection SQL ?',
            [
              'Utiliser des requêtes préparées (paramétrées)',
              'Masquer le champ texte en CSS',
              'Passer le serveur en HTTP',
              'Désactiver les pare-feu',
            ],
            0,
            'Les requêtes paramétrées séparent strictement le code SQL des données utilisateur.'
          ),
          tf(
            'La Purple Team fait collaborer attaquants (Red Team) et défenseurs (Blue Team) pour améliorer la détection.',
            true,
            'Chaque technique testée permet d’ajuster immédiatement les règles SIEM/EDR.'
          ),
          qcm(
            'Dans le classement OWASP, que signifie une faille XSS (Cross-Site Scripting) ?',
            ['Injection d’un script malveillant exécuté dans le navigateur de la victime', 'Coupure d’un câble fibre', 'Chiffrement IPsec', 'Synchronisation horaire'],
            0,
            'On s’en protège par encodage des sorties et en-tête Content-Security-Policy (CSP).'
          ),
        ]
      ),
      lesson(
        'Cryptographie appliquée, TLS 1.3 et gestion des secrets (KMS / Vault)',
        'La sécurité moderne repose sur la séparation entre <b>chiffrement symétrique rapide</b> (AES-256-GCM, ChaCha20 pour les données), <b>asymétrique</b> (RSA/ECDSA/Ed25519 pour l’échange et la signature) et <b>fonctions de hachage</b> irréversibles (SHA-256 pour l’intégrité, <b>Argon2/bcrypt</b> salés pour stocker les mots de passe). Jamais de mots de passe ou clés API dans le code Git : on les centralise dans un <b>coffre de secrets (HashiCorp Vault / KMS)</b> avec rotation automatique.',
        'TLS 1.3 impose la confidentialité persistante (PFS) : même si la clé privée du serveur est volée plus tard, le trafic passé reste indéchiffrable.',
        [
          ['Données / Mots de passe', 65, 85],
          ['AES-256 / Argon2 + TLS 1.3', 295, 45, 'c'],
          ['Coffre KMS / Vault', 525, 85],
        ],
        [
          [0, 1, 'Chiffrement & Sel'],
          [1, 2, 'Rotation des clés'],
        ],
        [
          qcm('Pourquoi utilise-t-on un algorithme lent et salé comme Argon2 ou bcrypt plutôt que SHA-256 seul pour stocker les mots de passe ?', ['Un hachage rapide comme SHA-256 permet aux GPU d’essayer des milliards de combinaisons par seconde, alors qu’Argon2 freine le brute-force et le sel bloque les rainbow tables', 'SHA-256 est un chiffrement réversible', 'Argon2 supprime le besoin de HTTPS', 'bcrypt raccourcit les mots de passe à 4 caractères'], 0, 'Chaque mot de passe reçoit un sel aléatoire unique avant hachage coûteux en mémoire.'),
          tf('Grâce à la Confidentialité Persistante (Perfect Forward Secrecy) de TLS 1.3, le vol ultérieur de la clé privée d’un serveur ne permet pas de déchiffrer d’anciennes captures réseau.', true, 'Les clés de session éphémères (ECDHE) sont détruites dès la fin de la connexion.'),
          dd(
            'Associe chaque brique cryptographique à son usage :',
            [
              ['AES-256-GCM', 'Chiffrement symétrique rapide avec preuve d’intégrité'],
              ['Argon2id', 'Dérivation / hachage sécurisé pour les mots de passe'],
              ['TLS 1.3 (ECDHE)', 'Négociation sécurisée garantissant la confidentialité persistante'],
              ['KMS / Vault', 'Gère, chiffre et fait tourner clés API et secrets hors du code'],
            ],
            'Ne jamais coder ses propres algorithmes cryptographiques ni exposer ses clés dans Git.'
          ),
          qcm('Que faut-il faire immédiatement si une clé secrète AWS, Stripe ou GitHub est poussée par erreur dans un dépôt public ?', ['La révoquer et la régénérer immédiatement (puis nettoyer l’historique), car des robots scannent GitHub en quelques secondes', 'Supprimer juste la ligne dans le prochain commit sans révoquer la clé', 'Passer le dépôt en HTTP', 'Redémarrer son PC'], 0, 'Une clé même supprimée du dernier commit reste visible dans l’historique Git et déjà aspirée.'),
        ]
      ),
      lesson(
        'Threat Hunting, forensique et règles de détection (Sigma / YARA)',
        'Contrairement à la surveillance passive qui attend une alerte, le <b>Threat Hunting</b> cherche activement des traces d’intrusion discrète (<i>Living off the Land</i> via PowerShell, WMI, tâches planifiées inhabituelles). En <b>forensique (DFIR)</b>, on collecte d’abord les données volatiles (<b>mémoire RAM</b>, connexions réseau) avant les disques. Les analystes rédigent des détections standardisées : <b>YARA</b> identifie des malwares dans les fichiers, <b>Sigma</b> décrit des règles génériques de logs SIEM.',
        'Règle Sigma repérant tout document Word (winword.exe) lançant powershell.exe en processus enfant — signe classique de macro piégée.',
        [
          ['Collecte Volatile (RAM)', 65, 85],
          ['YARA (Fichiers) & Sigma (Logs)', 300, 85, 'c'],
          ['Chasse active (DFIR)', 530, 85],
        ],
        [
          [0, 1, 'Indicateurs IoC/TTPs'],
          [1, 2, 'Isolation & Remédiation'],
        ],
        [
          qcm('Quelle différence distingue principalement une règle YARA d’une règle Sigma ?', ['YARA scanne des fichiers ou la mémoire à la recherche de motifs malveillants, tandis que Sigma décrit des détections sur des journaux (logs SIEM)', 'YARA gère le Wi-Fi et Sigma gère les imprimantes', 'Sigma chiffre les disques durs', 'YARA remplace Active Directory'], 0, 'Les règles Sigma se convertissent facilement vers Splunk, Elastic, Sentinel ou QRadar.'),
          tf('En investigation numérique (forensique), on capture la mémoire RAM avant d’éteindre une machine suspecte afin de ne pas perdre clés de chiffrement et processus sans fichier.', true, 'On respecte l’ordre de volatilité : RAM et sockets réseau d’abord, disque dur ensuite.'),
          qcm('Que désigne la technique « Living off the Land » (LotL) utilisée par des attaquants avancés ?', ['Détourner des outils légitimes déjà présents sur l’OS (PowerShell, WMI, certutil, curl) pour passer inaperçu', 'Déployer des câbles sous-marins', 'Utiliser uniquement des disquettes', 'Désactiver tous les serveurs DNS'], 0, 'Un simple antivirus basé sur signatures de fichiers rate les commandes LotL : l’EDR surveille les comportements.'),
          pa(
            'Ordre de collecte forensique (ordre de volatilité) sur un serveur compromis :',
            [
              'Isoler le serveur du réseau (confinement) sans le débrancher électriquement',
              'Capturer l’image mémoire RAM et la liste des connexions réseau actives',
              'Collecter les journaux système et sécurité (avant rotation)',
              'Réaliser une image disque bit-à-bit pour analyse hors ligne',
            ],
            'Éteindre brutalement le serveur détruirait la RAM et les processus purement en mémoire.'
          ),
        ]
      ),
      lesson(
        'Sécurité Cloud Native, conteneurs et Supply Chain (SBOM)',
        'Dans le Cloud et Kubernetes, la sécurité devient continue (<b>DevSecOps</b>) : contrôle de posture <b>CSPM</b> pour repérer un bucket public ou un rôle trop large, analyse des images Docker avant déploiement (zéro CVE critique, exécution <b>non-root</b> et système de fichiers en lecture seule), <b>RBAC Kubernetes</b> strict, et suivi de la <b>Supply Chain logicielle</b> via inventaire des dépendances (<b>SBOM</b>) et signature d’artefacts.',
        'Un pipeline CI/CD bloque automatiquement le déploiement en production d’un conteneur contenant une faille critique ou tournant en root.',
        [
          ['Code & Dépendances (SBOM)', 65, 85],
          ['Scan CI/CD & Image non-root', 300, 45, 'c'],
          ['CSPM & K8s NetworkPolicy', 525, 85],
        ],
        [
          [0, 1, 'Pipeline DevSecOps'],
          [1, 2, 'Runtime protégé'],
        ],
        [
          qcm('Pourquoi interdit-on aux conteneurs de production de tourner sous l’utilisateur root (UID 0) dans Kubernetes ?', ['En cas de vulnérabilité d’évasion de conteneur, un processus root disposerait de privilèges bien plus dangereux sur l’hôte', 'Un conteneur root ne peut pas ouvrir de socket TCP', 'Kubernetes refuse tout langage autre que Python en non-root', 'Cela double le coût mémoire'], 0, 'Le SecurityContext force runAsNonRoot: true et supprime les privilèges Linux inutiles (capabilities).'),
          tf('Un SBOM (Software Bill of Materials) fournit la liste complète et vérifiable de toutes les bibliothèques tierces intégrées dans une application.', true, 'Lorsqu’une faille critique (comme Log4j) éclate, le SBOM indique en quelques secondes quelles applis sont touchées.'),
          qcm('À quoi sert un outil CSPM (Cloud Security Posture Management) ?', ['Détecter en continu les mauvaises configurations Cloud (buckets ouverts, ports SSH exposés, MFA manquante)', 'Augmenter le débit Wi-Fi d’une agence', 'Créer des boîtes Exchange', 'Remplacer le serveur NTP'], 0, 'Les erreurs de configuration constituent la première cause de fuite dans le Cloud.'),
          dd(
            'Associe chaque contrôle DevSecOps & Cloud Native :',
            [
              ['CSPM', 'Audite en continu les configurations à risque dans AWS/Azure/GCP'],
              ['SBOM', 'Inventaire exhaustif des dépendances logicielles embarquées'],
              ['NetworkPolicy K8s', 'Pare-feu interne isolant quels pods peuvent parler entre eux'],
              ['Secret Scanning', 'Bloque un commit Git contenant un mot de passe ou jeton'],
            ],
            'La sécurité moderne s’intègre dès le poste développeur et tout au long du runtime.'
          ),
        ]
      ),
    ],
  },
  {
    id: 'cyl',
    name: 'Labo Cybersécurité',
    ic: '🧪',
    lv: [
      lesson(
        'Durcissement réseau et pare-feu',
        'Étape 1/3 : tu sécurises les flux réseau et fermes les services non chiffrés sur un serveur exposé.',
        'Remplacer Telnet (23) par SSH (22), HTTPS sur 443, placer le serveur en DMZ.',
        [
          ['Internet', 70, 85],
          ['Pare-feu', 300, 85, 'c'],
          ['DMZ', 530, 85],
        ],
        [
          [0, 1, '443 uniquement'],
          [1, 2, 'Isolation'],
        ],
        [
          lab(
            'Durcissement réseau :',
            [
              ['Port SSH chiffré à ouvrir pour l’administration (nombre)', ['22'], 'port'],
              ['Port standard de HTTPS', ['443'], 'port'],
              ['Zone réseau tampon où placer un serveur web public', ['DMZ'], 'sigle'],
              ['Protocole non chiffré à désactiver (port 23)', ['Telnet', 'telnet'], 'protocole'],
            ],
            'SSH (22), HTTPS (443), serveur public en DMZ, et arrêt de Telnet.'
          ),
          tf(
            'Une règle de pare-feu en fin de liste doit bloquer tout trafic non explicitement autorisé (Deny All).',
            true,
            'C’est le principe de la liste blanche par défaut.'
          ),
          qcm(
            'Quel protocole chiffre l’administration en ligne de commande sur le port 22 ?',
            ['SSH', 'Telnet', 'HTTP', 'SNMPv1'],
            0,
            'SSH chiffre l’authentification et la session, contrairement à Telnet qui circule en clair.'
          ),
          tf(
            'Un serveur situé en DMZ doit pouvoir initier directement des connexions vers les contrôleurs de domaine internes sans filtrage.',
            false,
            'La DMZ est une zone exposée : tout flux vers le LAN interne doit être strictement bloqué ou filtré au minimum vital.'
          ),
        ]
      ),
      lesson(
        'Réponse à incident SOC',
        'Étape 2/3 : un poste signale un comportement suspect après ouverture d’une pièce jointe.',
        'Confinement via EDR, analyse des journaux SIEM, restauration sur sauvegarde 3-2-1 immuable.',
        [
          ['Poste alerté', 70, 85, 'x'],
          ['EDR / SIEM', 300, 85, 'c'],
          ['Backup 3-2-1', 530, 85],
        ],
        [
          [0, 1, 'Isolation'],
          [1, 2, 'Restauration'],
        ],
        [
          lab(
            'Réponse SOC :',
            [
              ['Outil agent sur le poste qui permet de l’isoler instantanément (sigle)', ['EDR'], 'sigle'],
              ['Système central de corrélation des logs (sigle)', ['SIEM'], 'sigle'],
              ['Sigle de l’authentification multifacteur', ['MFA'], 'sigle'],
              ['Règle de sauvegarde classique (3 copies, 2 supports, 1 hors site)', ['3-2-1', '321'], 'format x-y-z'],
            ],
            'EDR pour isoler le poste, SIEM pour corréler les traces, MFA sur les comptes, sauvegarde 3-2-1.'
          ),
          pa(
            'Séquence de réaction face à un ransomware détecté :',
            ['Isoler le poste infecté du réseau', 'Alerter le SOC / préserver les traces', 'Révoquer les jetons et mots de passe exposés', 'Restaurer depuis une sauvegarde immuable saine'],
            'On isole d’abord pour couper la propagation, puis on analyse et restaure sainement.'
          ),
          tf(
            'Il suffit de supprimer la tâche planifiée d’un poste compromis sans vérifier les journaux d’accès pour clore un incident.',
            false,
            'Il faut vérifier les mouvements latéraux, comptes compromis et mécanismes de persistance dans le SIEM.'
          ),
          qcm(
            'Que signifie le « 1 » dans la règle de sauvegarde 3-2-1 ?',
            ['Au moins 1 copie stockée hors site / hors ligne (air-gapped ou immuable)', '1 seul mot de passe partagé', '1 seule semaine de conservation', '1 unique disque USB laissé branché'],
            0,
            '3 copies des données, sur 2 supports différents, dont 1 copie hors site et protégée des ransomwares.'
          ),
        ]
      ),
      lesson(
        'Sécurité applicative et vulnérabilités',
        'Étape 3/3 : tu corriges une faille critique sur une application web exposée.',
        'Faille SQLi corrigée par requêtes paramétrées, score CVSS 9.8, mise en place WAF et CSP.',
        [
          ['Application web', 70, 85],
          ['WAF', 300, 85, 'c'],
          ['Base SQL', 530, 85],
        ],
        [
          [0, 1, 'Filtrage'],
          [1, 2, 'Requêtes préparées'],
        ],
        [
          lab(
            'Correctifs applicatifs :',
            [
              ['Pare-feu applicatif placé devant un site web (sigle)', ['WAF'], 'sigle'],
              ['Référentiel mondial des 10 failles web majeures (nom)', ['OWASP', 'OWASP Top 10'], 'sigle'],
              ['Sigle d’une vulnérabilité de script inter-site dans le navigateur', ['XSS'], 'sigle'],
              ['Sigle de l’identifiant officiel d’une vulnérabilité publique', ['CVE'], 'sigle'],
            ],
            'WAF devant l’application, OWASP comme guide, XSS pour les scripts injectés, CVE pour le suivi.'
          ),
          tf(
            'L’en-tête HTTP Content-Security-Policy (CSP) aide à limiter l’impact des failles XSS.',
            true,
            'CSP restreint les sources de scripts autorisées par le navigateur.'
          ),
          qcm(
            'Quel outil bloque provisoirement l’exploitation d’une faille web connue en attendant le correctif applicatif ?',
            ['Un WAF via du virtual patching', 'Un serveur DHCP', 'Un VLAN natif', 'Le protocole ARP'],
            0,
            'Le WAF filtre les requêtes malveillantes en amont du serveur web.'
          ),
          tf(
            'Une faille classée CVSS 9.8 représente une vulnérabilité critique nécessitant une action prioritaire.',
            true,
            'L’échelle CVSS va de 0 à 10 ; de 9.0 à 10.0 le niveau est Critique.'
          ),
        ]
      ),
    ],
  },
];
