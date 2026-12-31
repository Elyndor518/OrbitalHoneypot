import type { ModuleDef } from '../../types/quest';
import { dd, lab, lesson, pa, qcm, tf } from './helpers';

export const WORKSPACE_MODULES: ModuleDef[] = [
  {
    id: 'gb',
    name: 'Google Workspace : bases',
    ic: '🔴',
    lv: [
      lesson(
        'Google Workspace expliqué simplement',
        'Imaginez un bureau complet rangé directement dans votre navigateur web, sans rien avoir à installer : c’est <b>Google Workspace</b>. Avec un seul compte professionnel (rattaché au <b>nom de domaine</b> de votre entreprise, par ex. @corp.com), vous accédez à <b>Gmail</b> (les e-mails), <b>Google Drive</b> (votre classeur de fichiers en ligne), <b>Google Agenda</b> (le planning), <b>Google Meet</b> (la visioconférence), ainsi que Docs, Sheets et Slides. L’équipe informatique gère les comptes depuis la <b>Console d’administration</b>.',
        'Marie (@corp.com) consulte ses e-mails, bloque une réunion dans Agenda avec un lien Meet et modifie un document partagé directement sur le navigateur.',
        [
          ['Workspace', 300, 85, 'c'],
          ['Gmail', 100, 35],
          ['Drive', 100, 135],
          ['Agenda', 500, 35],
          ['Meet', 500, 135],
        ],
        [
          [0, 1, ''],
          [0, 2, ''],
          [0, 3, ''],
          [0, 4, ''],
        ],
        [
          qcm('Où l’administrateur gère-t-il les comptes et réglages d’une entreprise sous Google Workspace ?', ['Console d’administration', 'Google Drive', 'Gmail', 'Google Keep'], 0, 'La Console d’administration (admin.google.com) centralise utilisateurs, droits et sécurité.'),
          tf('Google Workspace s’utilise directement dans un navigateur web, sans logiciel lourd obligatoire.', true, 'Toutes les applications sont accessibles en ligne sur PC, Mac ou mobile.'),
          dd(
            'Associe chaque outil Google à son usage simple :',
            [
              ['Gmail', 'Messagerie électronique professionnelle'],
              ['Drive', 'Espace de stockage et partage de fichiers'],
              ['Agenda', 'Calendriers et planification de réunions'],
              ['Meet', 'Appels vidéo et partage d’écran'],
            ],
            'Chaque outil couvre un besoin quotidien du travail collaboratif.'
          ),
          qcm(
            'Quel outil de Google Workspace sert à discuter en instantané et créer des salons d’équipe ?',
            ['Google Chat', 'Google Forms', 'Google Sites', 'Google Vault'],
            0,
            'Google Chat permet les messages directs rapides et les espaces de travail par projet.'
          ),
        ]
      ),
      lesson(
        'Google Meet expliqué simplement',
        '<b>Google Meet</b> est la salle de réunion vidéo intégrée à votre navigateur grâce à la technologie <b>WebRTC</b> : il suffit de cliquer sur un lien (ex. abc-defg-hij) créé automatiquement dans <b>Agenda</b> pour se voir et partager son écran, sans installer de programme. On peut activer les sous-titres en direct, diviser les participants en <b>salles de sous-groupes</b> et enregistrer la réunion directement dans <b>Google Drive</b>. Les salles physiques peuvent aussi intégrer du matériel Meet ou rejoindre des systèmes SIP/H.323 via passerelle.',
        'En créant un événement dans Agenda, un lien Meet unique est généré ; si la séance est enregistrée, la vidéo arrive seule dans Drive.',
        [
          ['Participant', 70, 35],
          ['Participant', 70, 135],
          ['Meet', 300, 85, 'c'],
          ['Salle équipée', 520, 85],
        ],
        [
          [0, 2, 'WebRTC'],
          [1, 2, 'WebRTC'],
          [2, 3, 'Visio'],
        ],
        [
          qcm('Quelle technologie web permet à Google Meet de fonctionner directement dans le navigateur sans plug-in ?', ['WebRTC', 'H.320', 'Flash', 'TFTP'], 0, 'WebRTC gère audio, vidéo et partage d’écran en natif dans les navigateurs modernes.'),
          tf('Un enregistrement d’une réunion Google Meet est sauvegardé dans Google Drive.', true, 'Il est placé automatiquement dans le dossier « Meet Recordings » du Drive de l’organisateur.'),
          qcm('D’où crée-t-on le plus simplement un lien Meet planifié à l’avance ?', ['Google Agenda', 'Google Sheets', 'Chrome Web Store', 'Gmail Settings'], 0, 'Chaque invitation Agenda propose le bouton « Ajouter une visioconférence Google Meet ».'),
          tf(
            'Google Meet permet de répartir les participants en salles de sous-groupes pendant une session.',
            true,
            'Les breakout rooms facilitent les ateliers en petits groupes avant de revenir en plénière.'
          ),
        ]
      ),
      lesson(
        'Drive, partage et Agenda expliqués simplement',
        '<b>Google Drive</b> remplace les clés USB et les pièces jointes envoyées dix fois par mail : un même document vit à un seul endroit, et on choisit qui peut simplement lire (<b>Lecteur</b>), annoter (<b>Commentateur</b>) ou modifier (<b>Éditeur</b>). Astuce essentielle : un <b>Drive partagé</b> appartient à l’équipe entière — même si un collègue quitte l’entreprise, les documents restent intacts ! Côté <b>Agenda</b>, on invite collègues et salles de réunion pour trouver un créneau commun d’un coup d’œil.',
        'Analogie : « Mon Drive » = votre tiroir personnel ; « Drive partagé » = l’armoire commune du service qui reste même si quelqu’un déménage.',
        [
          ['Marie', 70, 85],
          ['Drive', 300, 35, 'c'],
          ['Agenda', 300, 135],
          ['Équipe', 530, 85],
        ],
        [
          [0, 1, 'Partage'],
          [0, 2, 'Invitation'],
          [1, 3, 'Éditeur'],
        ],
        [
          dd(
            'Associe chaque niveau de droit ou espace Drive :',
            [
              ['Lecteur', 'Consulte le fichier sans pouvoir le changer'],
              ['Commentateur', 'Lit et laisse des suggestions en marge'],
              ['Éditeur', 'Modifie le contenu et gère le partage'],
              ['Drive partagé', 'Espace collectif appartenant à l’équipe'],
            ],
            'Toujours accorder le rôle minimum nécessaire pour limiter les erreurs de suppression.'
          ),
          tf('Un Drive partagé appartient à l’équipe entière, et non à un seul utilisateur.', true, 'Ainsi, le départ d’un salarié ne supprime pas les fichiers du projet.'),
          qcm('Comment réserver une salle physique en même temps qu’une invitation dans Google Agenda ?', ['Ajouter la ressource « salle » à l’événement', 'Partager un document Docs', 'Créer une étiquette Gmail', 'Activer WebRTC'], 0, 'Agenda vérifie instantanément si la salle est libre au créneau demandé.'),
          tf('Plusieurs collègues peuvent écrire en même temps dans un même Google Doc sans écraser le travail des autres.', true, 'La co-édition en temps réel conserve l’historique de toutes les modifications.'),
        ]
      ),
    ],
  },
  {
    id: 'ga',
    name: 'Google Workspace : avancé',
    ic: '🪐',
    lv: [
      lesson(
        'Console d’administration et OU',
        'La <b>Console d’administration</b> organise les comptes en <b>OU</b> (unités d’organisation) : chaque OU hérite des paramètres de son parent (services activés, partage Drive externe, enregistrement Meet…). Les <b>groupes</b> servent autant aux listes de diffusion qu’aux permissions Drive ou politiques d’accès. On délègue via des rôles d’admin ciblés et on contrôle toute modification dans les <b>journaux d’audit</b>.',
        'OU /Paris/Commerciaux : partage externe Drive restreint ; groupe commerciaux@corp.com utilisé pour les droits.',
        [
          ['corp.com', 300, 35, 'c'],
          ['OU Paris', 130, 120],
          ['OU Lyon', 300, 140],
          ['OU NYC', 470, 120],
        ],
        [
          [0, 1, 'Hérite'],
          [0, 2, 'Hérite'],
          [0, 3, 'Hérite'],
        ],
        [
          qcm('Quel objet applique des paramètres hérités à un ensemble d’utilisateurs ?', ['Unité d’organisation (OU)', 'Drive partagé', 'Étiquette Gmail', 'Salle'], 0, 'Les OU forment un arbre hiérarchique : toute sous-OU hérite des réglages du niveau supérieur.'),
          tf('Les groupes Google ne servent qu’à envoyer des e-mails groupés.', false, 'Ils servent aussi à attribuer des accès Drive, Agenda et des exceptions de règles dans la Console.'),
          qcm('Où consulte-t-on qui a modifié un paramètre sensible de sécurité ?', ['Journaux d’audit (Audit Logs)', 'Google Keep', 'Google Sites', 'Gmail Labels'], 0, 'Les journaux d’audit tracent les actions admin, connexions et partages Drive.'),
          dd(
            'Associe chaque rôle ou structure d’administration :',
            [
              ['Super Administrateur', 'Tous les droits sur l’ensemble du domaine'],
              ['Administrateur délégué', 'Droits ciblés sur une OU ou un service précis'],
              ['OU racine', 'Paramètres par défaut hérités par tout le domaine'],
              ['Groupe de sécurité', 'Contrôle d’accès et ciblage de règles'],
            ],
            'La délégation par rôle évite d’utiliser le compte Super Admin pour le support quotidien.'
          ),
        ]
      ),
      lesson(
        'SSO, SAML et synchronisation d’annuaire',
        'Avec le <b>SSO</b> (Single Sign-On), l’utilisateur se connecte via le fournisseur d’identité de l’entreprise (<b>IdP</b> : AD FS, Entra ID, Okta) en <b>SAML 2.0</b> ; Google joue le rôle de fournisseur de service (<b>SP</b>). <b>GCDS</b> synchronise comptes et groupes depuis Active Directory/LDAP vers Workspace en sens unique. La validation en deux étapes (<b>2SV / MFA</b>) blinde l’accès.',
        'Marie se connecte à Gmail : Google la redirige vers l’IdP d’entreprise (SAML) ; GCDS crée ses groupes depuis l’AD chaque nuit.',
        [
          ['AD', 60, 35],
          ['GCDS', 300, 35, 'c'],
          ['Workspace', 540, 35],
          ['IdP', 300, 135, 'x'],
        ],
        [
          [0, 1, 'LDAP'],
          [1, 2, 'Sync'],
          [2, 3, 'SAML'],
        ],
        [
          qcm('Quel outil synchronise l’Active Directory interne vers Google Workspace ?', ['GCDS', 'TFTP', 'CUCM', 'STP'], 0, 'Google Cloud Directory Sync lit l’AD en LDAP/LDAPS et pousse les changements vers Google.'),
          tf('Avec SAML, Google joue le rôle de fournisseur de service (SP).', true, 'L’IdP authentifie l’utilisateur et signe une assertion SAML à laquelle Google fait confiance.'),
          qcm('Quel protocole standard sert le plus souvent au SSO web entre l’IdP et Google ?', ['SAML 2.0', 'DHCP', 'SIP', 'RTP'], 0, 'SAML 2.0 échange des jetons XML signés via le navigateur.'),
          pa(
            'Cinématique de connexion SSO avec SAML :',
            ['L’utilisateur accède à Google Workspace', 'Google redirige vers le fournisseur d’identité (IdP)', 'L’utilisateur s’authentifie auprès de l’IdP (+ MFA)', 'L’IdP renvoie un jeton SAML signé à Google', 'Google ouvre la session'],
            'Le mot de passe d’entreprise n’est jamais saisi sur les serveurs Google.'
          ),
        ]
      ),
      lesson(
        'Sécurité : DLP, Vault et MDM',
        'La <b>DLP</b> (Data Loss Prevention) scanne Gmail et Drive pour bloquer ou alerter si un utilisateur tente de sortir des données sensibles (numéros de carte bancaire, IBAN, secrets). <b>Google Vault</b> gère l’archivage, la recherche eDiscovery et la conservation légale (Legal Hold) même si un utilisateur supprime ses données. Le <b>MDM</b> contrôle la conformité et le verrouillage des smartphones et PC.',
        'Règle DLP : un e-mail contenant un fichier d’IBAN vers l’extérieur est bloqué avant d’atteindre le destinataire.',
        [
          ['Utilisateur', 70, 85],
          ['Règle DLP', 300, 85, 'c'],
          ['Externe', 530, 85, 'x'],
        ],
        [
          [0, 1, 'Envoi'],
          [1, 2, 'Bloqué ?'],
        ],
        [
          dd(
            'Associe chaque pilier sécurité Workspace :',
            [
              ['DLP', 'Empêche la fuite de données sensibles hors du domaine'],
              ['Vault', 'Conservation légale et recherche eDiscovery'],
              ['MDM', 'Gestion et effacement à distance des appareils'],
              ['2SV', 'Validation en deux étapes contre le vol de mot de passe'],
            ],
            'Prévention de fuite, conformité juridique, maîtrise des terminaux et authentification forte.'
          ),
          tf('Google Vault sert à conserver et rechercher des données pour des obligations légales ou litiges.', true, 'Les données sous conservation légale ne peuvent pas être purgées définitivement par l’utilisateur.'),
          tf('Grâce au MDM intégré, un administrateur peut effacer les données professionnelles d’un téléphone volé sans toucher aux photos personnelles.', true, 'La séparation profil pro / profil perso (Android Enterprise, iOS MDM) protège la confidentialité.'),
        ]
      ),
      lesson(
        'Authentification mail Workspace : SPF, DKIM, DMARC et MTA-STS',
        'Pour protéger le domaine contre l’usurpation (spoofing) et assurer la délivrabilité Gmail, l’administrateur publie dans le DNS trois piliers : <b>SPF</b> (IP/serveurs Google autorisés via <i>include:_spf.google.com</i>), <b>DKIM</b> (clé publique générée dans la Console Admin pour signer cryptographiquement chaque envoi) et <b>DMARC</b> (politique <i>quarantine/reject</i>). On ajoute <b>MTA-STS</b> pour forcer le chiffrement TLS entre serveurs SMTP.',
        'Console Admin → Gmail → Authentifier les e-mails : activer DKIM 2048 bits puis passer DMARC de p=none à p=quarantine puis p=reject.',
        [
          ['Gmail Sortant', 65, 85, 'c'],
          ['DNS (SPF + DKIM + DMARC)', 300, 45],
          ['MTA-STS (TLS forcé)', 300, 130],
          ['Destinataire sûr', 535, 85],
        ],
        [
          [0, 1, 'Signature 2048 bits'],
          [0, 2, 'Transport chiffré'],
          [1, 3, 'Domaine vérifié'],
        ],
        [
          qcm('Quel enregistrement SPF inclut officiellement les serveurs d’envoi de Google Workspace ?', ['include:_spf.google.com', 'include:all-servers.local', 'mx:localhost', 'tls:forced'], 0, 'Sans cette directive, les mails envoyés depuis Gmail risquent d’être rejetés comme spam.'),
          tf('Générer la clé DKIM dans la Console Google Workspace ne suffit pas : il faut aussi publier l’enregistrement TXT DNS puis cliquer sur « Démarrer l’authentification ».', true, 'Google vérifie la présence de la clé publique dans le DNS avant de commencer à signer.'),
          qcm('Quel protocole empêche un attaquant sur le réseau de forcer une connexion SMTP non chiffrée entre deux fournisseurs de messagerie ?', ['MTA-STS', 'DHCPv6', 'ICMP', 'ARP'], 0, 'MTA-STS (avec TLS-RPT) garantit un chiffrement TLS authentifié des échanges SMTP.'),
          pa(
            'Déploiement sûr de l’authentification mail sur un domaine Workspace :',
            [
              'Publier SPF avec include:_spf.google.com',
              'Générer et publier la clé DKIM 2048 bits dans le DNS puis l’activer',
              'Publier DMARC en mode surveillance (p=none) avec adresse de rapport RUA',
              'Passer progressivement DMARC à p=quarantine puis p=reject',
            ],
            'Commencer par p=none permet de repérer un outil tiers (CRM, facturation) oublié avant de bloquer.'
          ),
        ]
      ),
      lesson(
        'Sécurité Context-Aware Access, clés FIDO2 et Security Center',
        'Au-delà du mot de passe + SMS, Workspace Enterprise offre <b>Context-Aware Access</b> (accès conditionnel selon pays, adresse IP d’entreprise, OS à jour et disque chiffré), les <b>clés de sécurité matérielles (FIDO2/WebAuthn)</b> insensibles au hameçonnage, et le <b>Security Investigation Tool</b> permettant de repérer et purger en masse un e-mail de phishing déjà livré dans 500 boîtes.',
        'Règle Context-Aware : interdire l’accès à Google Drive depuis un pays bloqué ou un PC Windows non chiffré.',
        [
          ['Connexion + Clé FIDO2', 70, 85],
          ['Context-Aware Access', 300, 85, 'c'],
          ['Investigation Tool (SOC)', 530, 85],
        ],
        [
          [0, 1, 'IP + Santé OS'],
          [1, 2, 'Purge Phishing'],
        ],
        [
          qcm('Pourquoi une clé de sécurité FIDO2/WebAuthn résiste-t-elle au phishing contrairement à un code SMS à 6 chiffres ?', ['Elle vérifie cryptographiquement l’origine exacte du site (domaine) avant de répondre au défi', 'Elle désactive HTTPS', 'Elle envoie le mot de passe en clair', 'Elle fonctionne uniquement sans batterie'], 0, 'Même si un utilisateur clique sur un faux site parfait, la clé FIDO2 refuse d’authentifier ce faux domaine.'),
          tf('Context-Aware Access peut autoriser Gmail tout en bloquant l’accès à Drive si l’appareil n’est pas géré ou conforme.', true, 'On ajuste l’accès par application et par niveau de risque.'),
          qcm('Quel outil intégré à la Console Workspace permet à l’équipe sécurité de supprimer un e-mail malveillant déjà reçu par plusieurs collaborateurs ?', ['Security Investigation Tool (Outil d’investigation)', 'Google Slides', 'Google Classroom', 'Google Forms'], 0, 'Il cherche les messages par expéditeur/sujet et permet une suppression ou mise en quarantaine globale.'),
          dd(
            'Associe chaque dispositif avancé de sécurité Workspace :',
            [
              ['Clé FIDO2', 'Authentification forte résistante au hameçonnage'],
              ['Context-Aware Access', 'Conditionne l’accès à la conformité du poste et à l’IP/zone'],
              ['OAuth App Control', 'Restreint les applications tierces autorisées à lire Drive/Gmail'],
              ['Investigation Tool', 'Chasse et remédiation des incidents sur les boîtes et fichiers'],
            ],
            'Contrôler les autorisations OAuth évite qu’une application tierce douteuse aspire les données.'
          ),
        ]
      ),
      lesson(
        'Drives partagés avancés, migration de données et automatisation (GAM)',
        'Contrairement à « Mon Drive » (lié à un compte qui peut partir), un <b>Drive partagé</b> appartient à l’organisation : ses rôles fins (<i>Gestionnaire, Gestionnaire de contenu, Contributeur, Lecteur</i>) évitent les pertes au départ d’un salarié. Pour les migrations depuis Exchange/IMAP, Workspace propose le service de migration et <b>Google Workspace Migrate</b>. Côté automatisation en lot, l’outil open-source <b>GAM</b> exploite les API Admin SDK.',
        'Au départ de Paul, aucun document du Drive partagé Finance n’est perdu car les fichiers appartiennent au domaine, pas à Paul.',
        [
          ['Ancien serveur / IMAP', 65, 85],
          ['Workspace Migrate / API', 280, 45, 'c'],
          ['Drives Partagés (Rôles)', 525, 85],
          ['CLI GAM / Admin SDK', 280, 135],
        ],
        [
          [0, 1, 'Migration lots'],
          [1, 2, 'Propriété d’entreprise'],
          [3, 2, 'Scripts d’admin'],
        ],
        [
          qcm('Pourquoi privilégie-t-on les Drives partagés plutôt que des dossiers dans « Mon Drive » pour les équipes ?', ['Les fichiers appartiennent à l’entreprise et restent intacts si le créateur quitte la société', 'Ils sont limités à 10 Mo', 'Ils sont automatiquement publics sur Internet', 'Ils désactivent Google Docs'], 0, 'Les Drive partagés évitent la disparition de dossiers orphelins lors des départs.'),
          tf('Dans un Drive partagé, le rôle « Contributeur » permet d’ajouter et modifier des fichiers mais pas de les supprimer définitivement ni de déplacer des dossiers.', true, 'Seuls Gestionnaire et Gestionnaire de contenu peuvent supprimer/déplacer ; cela évite les suppressions accidentelles.'),
          qcm('À quoi sert l’outil en ligne de commande GAM utilisé par les administrateurs Google Workspace ?', ['Automatiser la gestion en masse (comptes, groupes, permissions Drive, signatures) via les API Google', 'Configurer des switches Cisco en Telnet', 'Installer Linux sur un serveur', 'Dessiner des plans 3D'], 0, 'GAM traduit de simples commandes terminal en appels Admin SDK fiables et rapides.'),
          dd(
            'Associe chaque rôle d’un Drive partagé :',
            [
              ['Gestionnaire (Manager)', 'Gère les membres, paramètres du Drive et fichiers'],
              ['Gestionnaire de contenu', 'Ajoute, modifie, déplace et supprime des fichiers'],
              ['Contributeur', 'Ajoute et modifie des fichiers sans pouvoir les supprimer'],
              ['Commentateur / Lecteur', 'Consulte ou commente sans modifier les fichiers'],
            ],
            'Limiter les Gestionnaires à 2 personnes évite les réorganisations sauvages.'
          ),
        ]
      ),
    ],
  },
  {
    id: 'gl',
    name: 'Labo Workspace',
    ic: '🧪',
    lv: [
      lesson(
        'Domaine et messagerie',
        'Étape 1/3 : tu crées ton domaine Workspace : preuve de propriété par DNS, routage de la messagerie, puis gestion dans la Console.',
        'Domaine corp.com : un enregistrement TXT prouve la propriété, des MX dirigent le courrier vers Google.',
        [
          ['DNS', 70, 85],
          ['corp.com', 300, 85, 'c'],
          ['Gmail', 530, 85],
        ],
        [
          [0, 1, 'TXT / MX'],
          [1, 2, 'Mail'],
        ],
        [
          lab(
            'Configure le domaine :',
            [
              ['Enregistrement DNS qui prouve la propriété du domaine', ['TXT'], 'type'],
              ['Enregistrement DNS qui reçoit les mails', ['MX'], 'type'],
              ['Adresse de la Console d’administration', ['admin.google.com'], 'adresse'],
            ],
            'TXT pour prouver la propriété du domaine, MX pour recevoir les e-mails sur Gmail, console sur admin.google.com.'
          ),
          qcm('Que désigne un enregistrement DNS de type MX ?', ['Le serveur de messagerie chargé de recevoir les e-mails du domaine', 'L’IP d’un téléphone', 'Le VLAN voix', 'Le port SIP'], 0, 'MX = Mail eXchanger.'),
          tf(
            'Il est recommandé de publier les enregistrements SPF, DKIM et DMARC dans le DNS dès l’activation de Gmail.',
            true,
            'Cela protège contre l’usurpation d’adresse et évite que les mails légitimes finissent en spam.'
          ),
          dd(
            'Associe chaque enregistrement DNS Workspace :',
            [
              ['TXT (vérification)', 'Prouve que tu possèdes le domaine'],
              ['MX', 'Achemine les mails entrants vers Google'],
              ['TXT (SPF)', 'Liste les serveurs autorisés à émettre'],
              ['CNAME', 'Alias vers un nom de service'],
            ],
            'La configuration DNS conditionne validation, sécurité et délivrabilité.'
          ),
        ]
      ),
      lesson(
        'Annuaire et SSO',
        'Étape 2/3 : tu synchronises l’annuaire AD vers Google et tu actives l’authentification unique SSO.',
        'GCDS lit l’AD en LDAPS (636) ; l’IdP AD FS authentifie les utilisateurs en SAML.',
        [
          ['AD', 70, 85],
          ['GCDS', 300, 85, 'c'],
          ['Google', 530, 85],
        ],
        [
          [0, 1, 'LDAPS 636'],
          [1, 2, 'Sync'],
        ],
        [
          lab(
            'Intègre l’annuaire :',
            [
              ['Outil de synchronisation AD → Google', ['GCDS', 'Google Cloud Directory Sync'], 'sigle'],
              ['Protocole du SSO', ['SAML'], 'protocole'],
              ['Port LDAPS', ['636'], 'nombre'],
              ['Rôle de Google dans SAML (IdP ou SP)', ['SP'], 'IdP / SP'],
            ],
            'GCDS en LDAPS sur le port 636, authentification SAML où Google agit en tant que SP.'
          ),
          pa(
            'Ordre de mise en place d’un domaine Workspace :',
            ['Vérifier le domaine (TXT)', 'Configurer les MX', 'Créer OU et groupes', 'Synchroniser avec GCDS', 'Activer le SSO SAML'],
            'On prouve d’abord le domaine, puis on branche courrier, structure d’annuaire et SSO.'
          ),
          tf(
            'GCDS modifie les comptes dans l’Active Directory interne à partir des changements effectués dans Google Workspace.',
            false,
            'La synchronisation GCDS est strictement unidirectionnelle : de l’AD/LDAP vers Google Workspace.'
          ),
          qcm(
            'Pourquoi utilise-t-on LDAPS (636) plutôt que LDAP (389) entre GCDS et Active Directory ?',
            ['Pour chiffrer par TLS la lecture des attributs et comptes de l’annuaire', 'Pour doubler le débit Internet', 'Pour éviter les enregistrements MX', 'Pour activer Meet'],
            0,
            'LDAP sur 389 circule en clair ; LDAPS sécurise le flux d’annuaire.'
          ),
        ]
      ),
      lesson(
        'Meet, Drive et sécurité',
        'Étape 3/3 : tu règles les usages : stockage des enregistrements Meet, partage Drive et protection forte des comptes.',
        'Enregistrements Meet dans Drive, rôle Éditeur pour l’équipe sur un Drive partagé, validation 2SV obligatoire.',
        [
          ['Meet', 70, 85],
          ['Drive', 300, 85, 'c'],
          ['Équipe', 530, 85],
        ],
        [
          [0, 1, 'Enregistrement'],
          [1, 2, 'Éditeur'],
        ],
        [
          lab(
            'Règle les usages :',
            [
              ['Sigle de la validation en deux étapes', ['2SV'], 'sigle'],
              ['Où est stocké l’enregistrement Meet', ['Drive', 'Google Drive'], 'service'],
              ['Rôle Drive qui permet de modifier', ['Éditeur', 'Editeur'], 'rôle'],
              ['Espace Drive appartenant à l’équipe', ['Drive partagé', 'Shared drive'], 'type'],
            ],
            '2SV obligatoire, enregistrements rangés sur Drive, rôle Éditeur, et Drive partagé appartenant au projet.'
          ),
          tf('La DLP peut bloquer l’envoi de données sensibles hors du domaine.', true, 'Les règles empêchent les fuites accidentelles ou volontaires par Gmail ou Drive.'),
          qcm(
            'Quel outil permet aux juristes de rechercher et placer sous conservation légale des mails ou fichiers Drive ?',
            ['Google Vault', 'Google Chat', 'Google Keep', 'Google Forms'],
            0,
            'Vault protège les données contre la suppression même si l’utilisateur vide sa corbeille.'
          ),
          tf(
            'Limiter le partage Drive « À toute personne disposant du lien » sur une OU sensible réduit les risques d’exposition publique.',
            true,
            'On réserve généralement les liens publics aux services communication ou marketing.'
          ),
        ]
      ),
    ],
  },
  {
    id: 'tb',
    name: 'Microsoft Teams : bases',
    ic: '💬',
    lv: [
      lesson(
        'Équipes et canaux expliqués simplement',
        'Imaginez un immeuble numérique où chaque projet dispose de son étage et de ses salles de discussion thématiques au lieu de perdre l’information dans des milliers d’e-mails : c’est <b>Microsoft Teams</b>. On y travaille dans des <b>Équipes</b> (ex. Équipe Projet Alpha) découpées en <b>Canaux</b> par sujet : <b>Standard</b> (tout le monde voit), <b>Privé</b> (réservé à quelques membres, ex. budget) ou <b>Partagé</b> (avec des partenaires). On retrouve aussi le <b>Chat</b> direct pour les questions rapides.',
        'L’équipe « Infrastructure » réunit les canaux Général, Réseau et Visio : chacun retrouve l’historique d’un sujet sans fouiller sa boîte Outlook.',
        [
          ['Microsoft 365', 300, 35, 'c'],
          ['Équipe Teams', 300, 95],
          ['Canal Standard', 130, 145],
          ['Canal Privé', 470, 145],
        ],
        [
          [0, 1, 'Groupe M365'],
          [1, 2, 'Ouvert à tous'],
          [1, 3, 'Restreint'],
        ],
        [
          qcm(
            'Sur quel objet Microsoft 365 s’appuie chaque équipe Teams pour gérer ses membres et droits ?',
            ['Un Groupe Microsoft 365 (dans Entra ID)', 'Un serveur TFTP', 'Un cluster CUCM', 'Un routeur CUBE'],
            0,
            'Créer une équipe Teams crée automatiquement un Groupe Microsoft 365, un site SharePoint et une boîte partagée.'
          ),
          tf(
            'Un canal privé permet de limiter l’accès à un sous-ensemble des membres d’une équipe.',
            true,
            'Seuls les membres ajoutés au canal privé voient ses discussions et son espace de fichiers isolé.'
          ),
          dd(
            'Associe chaque espace Teams à son usage :',
            [
              ['Chat 1-à-1', 'Discussion rapide directe hors équipe'],
              ['Canal Standard', 'Discussions et fichiers visibles par toute l’équipe'],
              ['Canal Privé', 'Espace restreint à certains membres seulement'],
              ['Canal Partagé', 'Collaboration avec une autre équipe ou entreprise'],
            ],
            'Bien choisir entre Chat et Canal évite d’éparpiller les décisions de projet.'
          ),
          qcm(
            'Quel canal existe automatiquement dans toute nouvelle équipe Teams et ne peut pas être supprimé ?',
            ['Général', 'Administration', 'Urgence', 'Archives'],
            0,
            'Chaque équipe démarre toujours avec un canal Général dédié aux annonces principales.'
          ),
        ]
      ),
      lesson(
        'Réunions Teams expliquées simplement',
        'Les réunions <b>Teams</b> permettent de se voir en vidéo, partager son écran, griffonner sur un tableau blanc ou répartir les participants en sous-groupes, que vous soyez sur votre PC, votre navigateur ou dans une salle équipée d’un écran <b>Microsoft Teams Rooms (MTR)</b>. Pour les personnes sans Internet en déplacement, l’option <b>Audio Conferencing</b> ajoute un numéro de téléphone classique sur l’invitation. Les flux temps réel sont chiffrés et l’enregistrement part sur OneDrive/SharePoint.',
        'Une invitation envoyée depuis Outlook génère un lien Teams et un numéro audio : chacun rejoint en un clic selon son appareil.',
        [
          ['Client Teams', 70, 45],
          ['Salle MTR', 70, 130],
          ['Cloud Teams', 300, 85, 'c'],
          ['Enregistrement', 530, 85],
        ],
        [
          [0, 2, 'SRTP / TLS'],
          [1, 2, 'MTR'],
          [2, 3, 'SharePoint / OneDrive'],
        ],
        [
          qcm(
            'Quel sigle désigne les systèmes matériels de salle certifiés pour Microsoft Teams ?',
            ['MTR (Microsoft Teams Rooms)', 'CUCM', 'WLC', 'GCDS'],
            0,
            'MTR équipe les salles de réunion avec console tactile, caméra et barre audio certifiées Teams.'
          ),
          tf(
            'L’Audio Conferencing permet de rejoindre une réunion Teams par téléphone classique (PSTN).',
            true,
            'Un numéro local et un code de conférence permettent d’appeler depuis n’importe quel téléphone.'
          ),
          qcm(
            'Où sont stockés les enregistrements des réunions Teams modernes ?',
            ['OneDrive ou SharePoint', 'Serveur TFTP', 'Google Vault', 'Base locale CUCM'],
            0,
            'Réunion de chat/Outlook → OneDrive de l’organisateur ; réunion lancée dans un canal → SharePoint du canal.'
          ),
          pa(
            'Déroulement logique d’une réunion Teams planifiée :',
            ['Créer l’invitation dans Outlook ou Teams', 'Régler les options de salle d’attente', 'Démarrer la réunion et activer le partage', 'Enregistrer la session vers OneDrive / SharePoint'],
            'Configurer la salle d’attente évite que des invités externes entrent avant l’animateur.'
          ),
        ]
      ),
      lesson(
        'Où vont les fichiers : SharePoint vs OneDrive expliqués simplement',
        'Beaucoup de débutants se demandent où disparaissent les fichiers envoyés dans Teams. La règle est très simple : si vous déposez un fichier dans un <b>canal d’équipe</b>, il va dans le site <b>SharePoint</b> collectif de l’équipe (le classeur partagé par tout le service). Si vous envoyez un fichier dans un <b>chat privé</b>, il est rangé dans votre propre espace <b>OneDrive</b> (votre tiroir personnel) avec partage automatique aux personnes de la discussion.',
        'Analogie : SharePoint = armoire du projet ; OneDrive = votre casier personnel. Dans les deux cas, tout le monde peut co-éditer Word/Excel en direct.',
        [
          ['Teams', 80, 85],
          ['SharePoint', 320, 40, 'c'],
          ['OneDrive', 320, 135],
          ['Co-édition Office', 530, 85],
        ],
        [
          [0, 1, 'Fichiers de canal'],
          [0, 2, 'Fichiers de chat'],
          [1, 3, 'Temps réel'],
        ],
        [
          qcm(
            'Où est stocké un fichier déposé dans un canal standard Teams ?',
            ['Dans le site SharePoint de l’équipe', 'Dans le OneDrive personnel', 'Dans Exchange uniquement', 'Sur le disque local C:'],
            0,
            'Chaque équipe possède une bibliothèque SharePoint pour sauvegarder et versionner ses documents.'
          ),
          tf(
            'Plusieurs utilisateurs peuvent modifier simultanément le même document Word ou Excel directement dans Teams.',
            true,
            'La co-édition temps réel évite d’envoyer des copies « v2_final_def » par mail.'
          ),
          qcm(
            'Quel service héberge un document partagé dans une conversation privée Teams ?',
            ['OneDrive', 'SharePoint du canal', 'Active Directory', 'RADIUS'],
            0,
            'Le OneDrive de l’expéditeur héberge le fichier et donne les droits de lecture/édition aux participants du chat.'
          ),
          tf(
            'Un canal privé possède son propre site SharePoint isolé afin que les membres non autorisés de l’équipe ne puissent pas voir ses fichiers.',
            true,
            'L’isolation s’applique aussi bien aux messages qu’aux documents.'
          ),
        ]
      ),
    ],
  },
  {
    id: 'ta',
    name: 'Microsoft Teams : avancé',
    ic: '🏢',
    lv: [
      lesson(
        'Teams Admin Center et stratégies',
        'Le <b>Teams Admin Center (TAC)</b> centralise la gouvernance : création de <b>stratégies (Policies)</b> de messagerie, de réunion, d’applications et d’appel assignées aux utilisateurs ou groupes. On gère aussi l’accès invité (Guest Access) et la fédération externe avec d’autres entreprises.',
        'La stratégie de réunion « Externe restreint » empêche les invités anonymes de contourner la salle d’attente.',
        [
          ['Teams Admin Center', 300, 35, 'c'],
          ['Meeting Policy', 110, 130],
          ['Messaging Policy', 300, 130],
          ['App Policy', 490, 130],
        ],
        [
          [0, 1, 'Salle d’attente'],
          [0, 2, 'Suppression/Édition'],
          [0, 3, 'Connecteurs'],
        ],
        [
          qcm(
            'Quelle interface permet de configurer les stratégies de réunion et d’appel Teams ?',
            ['Teams Admin Center (TAC)', 'Console WSUS', 'PuTTY', 'Expressway-E'],
            0,
            'Le TAC (admin.teams.microsoft.com) pilote toutes les politiques et licences Teams.'
          ),
          tf(
            'L’accès externe (fédération) permet de discuter et appeler des collègues d’une autre entreprise sur Teams sans quitter son tenant.',
            true,
            'À la différence de l’accès invité (Guest) qui ajoute l’externe à l’intérieur d’une équipe.'
          ),
          qcm(
            'Quel outil permet de diagnostiquer les problèmes de qualité audio/vidéo des appels Teams ?',
            ['Call Quality Dashboard (CQD) / Call Analytics', 'ipconfig', 'certutil', 'crontab'],
            0,
            'CQD et Call Analytics analysent perte de paquets, gigue, latence et qualité du micro.'
          ),
          dd(
            'Associe chaque stratégie Teams :',
            [
              ['Meeting Policy', 'Contrôle salle d’attente, partage et enregistrement'],
              ['Messaging Policy', 'Autorise modification/suppression et GIF dans les chats'],
              ['Calling Policy', 'Gère renvoi, messagerie vocale et appel privé'],
              ['App Permission Policy', 'Filtre les applications tierces autorisées'],
            ],
            'Chaque famille de stratégies s’assigne globalement ou par groupes ciblés.'
          ),
        ]
      ),
      lesson(
        'Teams Phone : Direct Routing et Operator Connect',
        '<b>Teams Phone</b> transforme Teams en autocommutateur cloud (PBX). Pour relier Teams au réseau téléphonique public (PSTN), trois options existent : <b>Calling Plans</b> (numéros Microsoft), <b>Operator Connect</b> (opérateur partenaire intégré au TAC) et <b>Direct Routing</b> (connexion vers un <b>SBC</b> certifié comme Cisco CUBE ou AudioCodes).',
        'Une entreprise qui garde ses trunks opérateur déploie un SBC certifié en Direct Routing relié à Teams Phone.',
        [
          ['Teams Phone', 80, 85, 'c'],
          ['SBC (Direct Routing)', 300, 85],
          ['Opérateur PSTN', 530, 85],
        ],
        [
          [0, 1, 'SIP TLS (mTLS)'],
          [1, 2, 'Trunk SIP'],
        ],
        [
          qcm(
            'Quel équipement relie Teams Phone à un trunk opérateur existant en mode Direct Routing ?',
            ['Un SBC (Session Border Controller) certifié', 'Un serveur TFTP', 'Un contrôleur Wi-Fi', 'Un proxy HTTP'],
            0,
            'Le SBC échange du SIP sur TLS mutuel (mTLS) avec les passerelles Microsoft.'
          ),
          dd(
            'Associe chaque brique Teams Phone :',
            [
              ['Calling Plan', 'Microsoft fournit directement les numéros et minutes'],
              ['Operator Connect', 'Opérateur tiers géré directement depuis le TAC'],
              ['Direct Routing', 'Connexion vers votre propre SBC et trunk opérateur'],
              ['Auto Attendant', 'Standard automatique vocal interactif (SVI)'],
            ],
            'Trois modèles de raccordement PSTN et le standard automatique Teams Phone.'
          ),
          tf(
            'Direct Routing exige un certificat TLS public signé par une autorité reconnue sur le SBC.',
            true,
            'Microsoft vérifie le certificat (SAN correspondant au FQDN du SBC) lors du handshake mTLS.'
          ),
          qcm(
            'Quel élément Teams Phone distribue les appels entrants vers un groupe d’agents selon des règles de file ?',
            ['Call Queue (File d’appels)', 'OneDrive', 'SharePoint List', 'GCDS'],
            0,
            'L’Auto Attendant oriente l’appelant vers une Call Queue ou un utilisateur.'
          ),
        ]
      ),
      lesson(
        'Sécurité, Entra ID, conformité et QoS',
        'L’accès à Teams est protégé par <b>Microsoft Entra ID</b> (ex-Azure AD) avec MFA et accès conditionnel. <b>Microsoft Purview</b> applique la <b>DLP</b>, la rétention et l’eDiscovery sur les chats et fichiers. Côté réseau, la <b>QoS</b> priorise les ports UDP 3478–3481 (STUN/TURN/média) avec marquage DSCP (EF 46 audio, AF41 vidéo).',
        'Règle QoS GPO/Intune : marquer l’audio Teams en DSCP 46 sur les ports UDP dédiés pour garantir une voix fluide.',
        [
          ['Entra ID (MFA)', 80, 85],
          ['Teams + QoS', 300, 85, 'c'],
          ['Purview (DLP / Vault)', 530, 85],
        ],
        [
          [0, 1, 'Accès conditionnel'],
          [1, 2, 'Conformité'],
        ],
        [
          qcm(
            'Quels ports UDP servent principalement au transport média/STUN de Microsoft Teams ?',
            ['UDP 3478–3481', 'TCP 22', 'UDP 69', 'TCP 445'],
            0,
            'Teams utilise UDP 3478–3481 vers les relais média Microsoft 365.'
          ),
          tf(
            'Microsoft Purview permet d’appliquer des règles DLP et de conservation légale sur les conversations Teams.',
            true,
            'Purview couvre Teams, Exchange, SharePoint et OneDrive.'
          ),
          qcm(
            'Quel service gère l’authentification, le SSO et l’accès conditionnel de Teams ?',
            ['Microsoft Entra ID', 'DNS public', 'CUCM Publisher', 'Sysprep'],
            0,
            'Microsoft Entra ID est le fournisseur d’identité central de Microsoft 365.'
          ),
          tf(
            'L’accès conditionnel peut exiger qu’un poste soit conforme dans Intune avant de l’autoriser à télécharger des fichiers Teams.',
            true,
            'On bloque ainsi les appareils personnels non sécurisés ou non chiffrés.'
          ),
        ]
      ),
      lesson(
        'Microsoft Teams Rooms (MTR) et équipements de salle certifiés',
        'Pour équiper des salles de réunion sans câbles ni PC bricolés, on déploie des systèmes <b>Microsoft Teams Rooms (MTR)</b> sur Windows ou Android : console tactile sur table, caméra grand-angle à cadrage automatique (IntelliFrame), barre sonore et partage sans fil. Chaque salle possède un <b>compte de ressource Exchange/Entra</b> dédié permettant la réservation dans Outlook et l’entrée en réunion en un seul clic (<b>One-Touch Join</b>).',
        'Salle Jupiter équipée d’un kit MTR : l’invité réserve la salle dans Outlook et lance la visio d’un toucher sur la tablette de table.',
        [
          ['Compte Ressource M365', 65, 85],
          ['Boîtier MTR (Pro)', 300, 85, 'c'],
          ['Portail Pro Management', 530, 85],
        ],
        [
          [0, 1, 'One-Touch Join'],
          [1, 2, 'Supervision & MAJ'],
        ],
        [
          qcm('Quel type de compte crée-t-on dans Microsoft 365 pour connecter un équipement Microsoft Teams Rooms ?', ['Un compte de ressource (boîte de salle) doté d’une licence Teams Rooms', 'Un compte Super Admin global partagé', 'Un compte invité Gmail', 'Un groupe de sécurité vide'], 0, 'Ce compte porte l’agenda de la salle et permet le One-Touch Join sans saisir d’identifiant personnel.'),
          tf('Une licence Teams Rooms Pro inclut la supervision à distance de la santé des caméras, micros et mises à jour dans le portail dédié.', true, 'Les équipes IT repèrent immédiatement un micro débranché avant le début du comité de direction.'),
          qcm('Que permet la fonction Proximity Join sur Teams face à une salle MTR ?', ['Rejoindre et projeter dans la salle via Bluetooth depuis son PC portable en évitant l’écho audio', 'Déconnecter tout le Wi-Fi du bâtiment', 'Supprimer le partage SharePoint', 'Ouvrir un port TCP 23'], 0, 'Teams coupe automatiquement le micro/haut-parleur du PC pour n’utiliser que ceux de la salle.'),
          dd(
            'Associe chaque brique d’une salle Teams Rooms :',
            [
              ['Boîte de ressource', 'Identité dédiée gérant le calendrier de la salle'],
              ['Console tactile', 'Interface sur table pour démarrer, couper le micro ou inviter'],
              ['HDMI / Cast', 'Partage instantané de l’écran du PC portable en salle'],
              ['Teams Rooms Pro Portal', 'Supervision distante des périphériques audio/vidéo'],
            ],
            'Les périphériques certifiés garantissent annulation d’écho et mises à jour homogènes.'
          ),
        ]
      ),
      lesson(
        'Gouvernance des équipes, cycle de vie, Webinaires et Town Halls',
        'Sans gouvernance, des centaines d’équipes Teams abandonnées s’accumulent. On déploie donc des <b>politiques d’expiration</b> (renouvellement automatique tous les 6 ou 12 mois), des <b>règles de nommage</b> (préfixe département) et des <b>revues d’accès</b>. Pour les grands événements jusqu’à 10 000+ participants, Teams remplace l’ancien Live Events par les <b>Webinaires</b> (inscription) et <b>Town Halls</b>.',
        'Politique d’expiration à 365 jours : un groupe inactif sans réponse du propriétaire est archivé puis nettoyé proprement.',
        [
          ['Création encadrée (Préfixe)', 70, 85],
          ['Revue d’accès & Expiration', 300, 45, 'c'],
          ['SharePoint sous-jacent', 300, 130],
          ['Town Hall / Webinaire', 530, 85],
        ],
        [
          [0, 1, 'Cycle de vie'],
          [1, 2, 'Archivage'],
          [0, 3, 'Diffusion large'],
        ],
        [
          qcm('Quel mécanisme Microsoft 365 demande périodiquement aux propriétaires d’équipes de confirmer si leurs invités externes doivent garder l’accès ?', ['Les revues d’accès (Access Reviews dans Entra ID Governance)', 'Le serveur DHCP', 'Le gestionnaire de tâches Windows', 'La corbeille DNS'], 0, 'Les revues d’accès automatisent le nettoyage des comptes externes devenus inutiles.'),
          tf('Lorsqu’une équipe Teams est créée, un site SharePoint et un groupe Microsoft 365 sont automatiquement provisionnés en arrière-plan.', true, 'Les fichiers des canaux vivent dans la bibliothèque de documents du site SharePoint associé.'),
          qcm('Quel format Teams convient le mieux à une présentation direction générale devant 5 000 collaborateurs avec modération des questions ?', ['Town Hall (Assemblée générale) ou Webinaire modéré', 'Une conversation de groupe de 5 000 personnes avec micros ouverts', 'Un canal privé', 'Un e-mail avec pièce jointe vidéo de 2 Go'], 0, 'Town Hall gère la régie de scène, les rôles de présentateurs et les questions/réponses modérées.'),
          dd(
            'Associe chaque règle de gouvernance Teams :',
            [
              ['Expiration de groupe', 'Archive ou supprime les équipes inactives non renouvelées'],
              ['Politique de nommage', 'Ajoute préfixe/suffixe et bloque les mots interdits'],
              ['Canal privé / partagé', 'Isole des discussions confidentielles ou inter-entreprises'],
              ['Site SharePoint lié', 'Stocke les fichiers et permissions documentaires de l’équipe'],
            ],
            'La gouvernance évite le désordre (« Teams sprawl ») et les fuites de documents.'
          ),
        ]
      ),
      lesson(
        'Optimisation réseau Teams : Transport Relays, ICE/TURN et eCDN',
        'Pour obtenir une latence faible, Teams évite de renvoyer le trafic vers le datacenter central : les flux UDP doivent joindre directement les <b>relais média Microsoft (52.112.0.0/14)</b> sans passer par un proxy web inspectant le SSL ! Pendant un appel, le protocole <b>ICE</b> choisit le chemin le plus direct (pair-à-pair, STUN ou TURN en secours). Pour les Town Halls massifs sur site, un <b>eCDN</b> évite de saturer le lien Internet.',
        'Contourner le proxy HTTP pour les plages média UDP 3478–3481 divise par 3 la gigue et supprime les coupures d’image.',
        [
          ['Client Teams', 65, 85],
          ['Bypass Proxy / SD-WAN DIA', 270, 85, 'c'],
          ['Relais Microsoft (ICE/TURN)', 525, 45],
          ['eCDN (Cache vidéo local)', 525, 130],
        ],
        [
          [0, 1, 'UDP 3478–3481 + DSCP'],
          [1, 2, 'Sortie locale directe'],
          [1, 3, 'Diffusion interne'],
        ],
        [
          qcm('Pourquoi faut-il contourner le proxy HTTP d’entreprise (SSL Inspection) pour les flux média audio/vidéo de Teams ?', ['L’inspection TLS sur proxy ajoute de la latence, force souvent du TCP lent et provoque hachures audio et gel vidéo', 'Le proxy supprime les adresses MAC', 'Teams ne supporte pas le câble Ethernet', 'Le proxy bloque la caméra USB'], 0, 'Microsoft recommande le routage direct DIA (Optimize) vers les relais média 365.'),
          tf('Sur un réseau d’entreprise, une solution eCDN permet à 1 000 employés dans un même bâtiment de regarder un Town Hall sans télécharger 1 000 flux vidéo complets sur le lien Internet.', true, 'Le flux est relayé ou mis en cache localement (peer-assisted ou serveurs locaux) dans le LAN.'),
          qcm('Quel outil Microsoft diagnostique en temps réel l’itinéraire réseau, la gigue et la perte de paquets vers les relais Teams depuis un poste ou site ?', ['Microsoft 365 Network Connectivity Test / CQD', 'Paint 3D', 'Regedit', 'Diskpart'], 0, 'Il vérifie si les ports UDP sont ouverts et si le trafic sort près du PoP utilisateur.'),
          pa(
            'Résoudre une mauvaise qualité audio Teams généralisée sur tout un étage :',
            [
              'Vérifier dans Call Analytics / CQD la perte de paquets et la gigue',
              'Contrôler si les flux UDP 3478–3481 contournent bien le proxy web (DIA)',
              'Activer les marques QoS DSCP (EF 46 audio / AF41 vidéo) et WMM en Wi-Fi',
              'Vérifier la charge des bornes Wi-Fi (RSSI ≥ −67 dBm et canaux 5/6 GHz)',
            ],
            'Dans 80 % des cas, la dégradation vient d’un proxy ou d’un Wi-Fi saturé, jamais des serveurs Teams.'
          ),
        ]
      ),
    ],
  },
  {
    id: 'tl',
    name: 'Labo Teams',
    ic: '🧪',
    lv: [
      lesson(
        'Domaine Microsoft 365 et DNS',
        'Étape 1/3 : tu raccordes le domaine de l’entreprise à Microsoft 365 et vérifies la résolution DNS Teams.',
        'Enregistrement TXT de vérification + CNAME lyncdiscover / sip + SRV _sipfederationtls._tcp.',
        [
          ['DNS externe', 80, 85],
          ['Microsoft 365', 300, 85, 'c'],
          ['Teams Admin Center', 530, 85],
        ],
        [
          [0, 1, 'TXT / SRV'],
          [1, 2, 'Domaine vérifié'],
        ],
        [
          lab(
            'Prépare le domaine :',
            [
              ['Type d’enregistrement DNS qui prouve la propriété du domaine', ['TXT'], 'type'],
              ['Service qui gère l’identité et la MFA de Microsoft 365', ['Entra ID', 'Microsoft Entra ID', 'Azure AD'], 'service'],
              ['Console web d’administration Teams (sigle)', ['TAC', 'Teams Admin Center'], 'sigle / nom'],
            ],
            'TXT prouve le domaine ; Entra ID gère l’identité ; le TAC administre Teams.'
          ),
          pa(
            'Ordre de déploiement Teams :',
            ['Vérifier le domaine DNS (TXT)', 'Synchroniser les comptes vers Entra ID', 'Assigner les licences Teams', 'Appliquer les stratégies au TAC'],
            'Domaine, identités, licences puis stratégies de gouvernance.'
          ),
          qcm(
            'Quel enregistrement DNS permet aux clients Teams de découvrir les services de fédération SIP ?',
            ['SRV _sipfederationtls._tcp', 'PTR', 'MX', 'AAAA local'],
            0,
            'Les enregistrements SRV et CNAME orientent découverte et fédération SIP externe.'
          ),
          tf(
            'Il est possible de restreindre la création d’équipes Teams à un groupe d’administrateurs ou utilisateurs autorisés via Entra ID.',
            true,
            'Cela évite la prolifération incontrôlée d’équipes et de sites SharePoint doublons.'
          ),
        ]
      ),
      lesson(
        'Direct Routing et Teams Phone',
        'Étape 2/3 : tu configures le routage vocal entre Teams Phone et le SBC d’entreprise.',
        'SBC avec FQDN sbc.corp.com sur port TLS 5061 et passerelle PSTN associée.',
        [
          ['Teams Phone', 70, 85],
          ['SBC (TLS 5061)', 300, 85, 'c'],
          ['Opérateur', 530, 85],
        ],
        [
          [0, 1, 'Direct Routing'],
          [1, 2, 'PSTN'],
        ],
        [
          lab(
            'Configure Direct Routing :',
            [
              ['Équipement de bordure relié à Teams en Direct Routing (sigle)', ['SBC'], 'sigle'],
              ['Port SIP sécurisé standard côté SBC', ['5061'], 'port'],
              ['Type de licence requis pour activer la téléphonie Teams', ['Teams Phone', 'Phone System'], 'licence'],
            ],
            'SBC certifié sur port 5061 avec licence Teams Phone.'
          ),
          tf(
            'Pour acheminer des appels en Direct Routing, il faut créer une PSTN Usage et une Voice Route.',
            true,
            'La Voice Routing Policy lie l’utilisateur aux passerelles SBC via PSTN Usages et Voice Routes.'
          ),
          qcm(
            'Quel format de numéro recommande Microsoft pour configurer les utilisateurs Teams Phone ?',
            ['Format E.164 (+33123456789)', 'Extension à 2 chiffres sans préfixe', 'Adresse MAC', 'Adresse IPv4'],
            0,
            'Le format international E.164 garantit un routage univoque dans tout le tenant.'
          ),
          qcm(
            'Quel mécanisme de Direct Routing permet à une agence locale de conserver la téléphonie si Internet vers Microsoft coupe ?',
            ['SBA (Survivable Branch Appliance)', 'WEP', 'SMTP', 'WAF'],
            0,
            'Le SBA maintient les appels entrants/sortants locaux via le SBC même sans connexion Cloud.'
          ),
        ]
      ),
      lesson(
        'Média, QoS et conformité',
        'Étape 3/3 : tu sécurises les flux média UDP et la conformité dans Teams.',
        'Ports UDP 3478–3481 ouverts, DSCP 46 pour l’audio et règles DLP Purview.',
        [
          ['Poste Teams', 70, 85],
          ['Pare-feu / QoS', 300, 85, 'c'],
          ['Relais Microsoft', 530, 85],
        ],
        [
          [0, 1, 'DSCP 46'],
          [1, 2, 'UDP 3478-3481'],
        ],
        [
          lab(
            'Paramètres réseau et conformité :',
            [
              ['Plage de ports UDP principale pour les médias Teams', ['3478-3481', '3478 à 3481'], 'plage'],
              ['Valeur DSCP recommandée pour la voix', ['46', 'EF'], 'nombre / EF'],
              ['Service où sont stockés les fichiers d’un canal standard', ['SharePoint'], 'service'],
              ['Service où sont stockés les fichiers d’un chat privé', ['OneDrive'], 'service'],
            ],
            'UDP 3478-3481, DSCP 46 (EF), SharePoint pour les canaux, OneDrive pour les chats privés.'
          ),
          tf(
            'Le trafic temps réel Teams (audio/vidéo) doit contourner les proxys HTTPS inspecteurs pour éviter la latence.',
            true,
            'Un contournement direct vers les plages IP/ports Microsoft 365 préserve la qualité.'
          ),
          qcm(
            'Quelle valeur DSCP recommande-t-on pour marquer les flux vidéo Teams ?',
            ['AF41 (34)', 'EF (46)', 'BE (0)', 'CS1 (8)'],
            0,
            'EF (46) pour l’audio, AF41 (34) pour la vidéo, AF21 (18) pour le partage d’application.'
          ),
          tf(
            'Les appels et réunions Teams utilisent le chiffrement SRTP pour protéger les flux audio et vidéo en transit.',
            true,
            'La signalisation passe en TLS et le média temps réel en SRTP.'
          ),
        ]
      ),
    ],
  },
];
