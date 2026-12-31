import type { ModuleDef } from '../../types/quest';
import { dd, lab, lesson, pa, qcm, tf } from './helpers';

export const ENDPOINT_MODULES: ModuleDef[] = [
  {
    id: 'wb',
    name: 'Windows : bases',
    ic: '🪟',
    lv: [
      lesson(
        'Le poste Windows expliqué simplement : dossiers, registre et profils',
        'Imagine ton ordinateur <b>Windows</b> comme un grand immeuble de bureaux. Chaque utilisateur dispose de son propre bureau personnel (son <b>profil</b> dans <code>C:\\Users</code>). Les classeurs qui rangent tous les fichiers utilisent le système <b>NTFS</b>, qui permet de poser une serrure individuelle sur chaque dossier. Tous les réglages invisibles du bâtiment et des logiciels sont notés dans un grand carnet central appelé le <b>registre</b> (<b>HKLM</b> pour les règles communes à toute la machine, <b>HKCU</b> pour tes préférences à toi). Enfin, un PC d’entreprise est relié à un annuaire central (<b>Active Directory</b>) pour reconnaître ton badge de salarié.',
        'Quand Marie tape son mot de passe sur son PC de bureau, Windows retrouve son profil, ses documents et ses droits d’accès grâce à Active Directory.',
        [
          ['Utilisateur', 70, 85],
          ['Windows', 300, 85, 'c'],
          ['Domaine AD', 530, 85],
        ],
        [
          [0, 1, 'Session'],
          [1, 2, 'Jointure'],
        ],
        [
          qcm('Quel système de fichiers est standard sur Windows pour gérer les dossiers et les droits d’accès ?', ['NTFS', 'ext4', 'XFS', 'ZFS'], 0, 'NTFS est le système de classement par défaut de Windows : il gère la sécurité par utilisateur et évite les pertes en cas de coupure de courant.'),
          tf('Le registre Windows fonctionne comme une grande base de réglages pour la machine et pour l’utilisateur.', true, 'HKLM (Local Machine) stocke les réglages généraux du PC, tandis que HKCU (Current User) garde vos réglages personnels.'),
          dd(
            'Associe chaque élément Windows à son image simple :',
            [
              ['HKLM', 'Réglages communs de tout l’ordinateur'],
              ['HKCU', 'Préférences de l’utilisateur connecté'],
              ['services.msc', 'Liste des programmes tournant en coulisses'],
              ['Observateur d’événements', 'Journal de bord des pannes et alertes'],
            ],
            'Ces quatre repères permettent déjà de comprendre où Windows range ses réglages et ses traces.'
          ),
          qcm(
            'Dans quel répertoire se trouvent par défaut les profils des utilisateurs sous Windows ?',
            ['C:\\Users', 'C:\\Windows\\System32', 'C:\\ProgramData', '/home'],
            0,
            'Chaque compte possède son dossier personnel (Bureau, Documents, Téléchargements) dans C:\\Users\\<prénom>.'
          ),
          tf(
            'Un poste joint à Active Directory permet à l’utilisateur d’ouvrir sa session avec son compte du domaine.',
            true,
            'Ainsi, tu peux changer de PC dans l’entreprise et te connecter quand même avec ton identifiant unique.'
          ),
        ]
      ),
      lesson(
        'Sécurité, comptes, droits et mises à jour',
        'Pour éviter qu’un simple clic sur un faux fichier installe un virus partout, Windows utilise un vigile appelé <b>UAC</b> (Contrôle de compte d’utilisateur) : dès qu’une action touche au cœur du PC, il te demande confirmation. Les mises à jour de sécurité arrivent par Windows Update, <b>WSUS</b> (un relais interne) ou <b>Intune</b>. Et si tu oublies ton PC portable dans le train, <b>BitLocker</b> verrouille tout le disque dur en code secret grâce à une puce électronique soudée sur la carte mère appelée <b>TPM</b>.',
        'Même si quelqu’un démonte le disque dur d’un portable protégé par BitLocker + TPM, il ne verra que des données illisibles.',
        [
          ['Poste', 70, 85],
          ['WSUS / Intune', 300, 85, 'c'],
          ['Microsoft', 530, 85, 'x'],
        ],
        [
          [1, 0, 'Correctifs'],
          [1, 2, 'Catalogue'],
        ],
        [
          qcm('Que fait concrètement BitLocker sur un PC Windows ?', ['Il chiffre tout le disque dur pour protéger les fichiers en cas de vol', 'Il accélère le Wi-Fi', 'Il distribue les adresses IP', 'Il dessine les icônes du bureau'], 0, 'Sans la clé de déchiffrement, le contenu du disque reste totalement illisible même branché sur un autre PC.'),
          tf('WSUS permet à l’entreprise de tester et distribuer les mises à jour Windows depuis un serveur interne.', true, 'L’équipe IT approuve d’abord les correctifs sur quelques PC tests avant de les déployer à tous.'),
          qcm('Quel composant matériel soudé dans le PC protège les clés de chiffrement de BitLocker ?', ['TPM', 'GPU', 'PoE', 'AP'], 0, 'La puce TPM (Trusted Platform Module) vérifie que personne n’a bricolé le démarrage avant de libérer la clé.'),
          dd(
            'Associe chaque protection Windows à son rôle :',
            [
              ['UAC', 'Alerte demandant l’accord admin avant une modification sensible'],
              ['BitLocker', 'Cadenas chiffrant tout le disque dur'],
              ['WSUS', 'Serveur interne distribuant les mises à jour'],
              ['NTFS', 'Droits fins de lecture/écriture par dossier'],
            ],
            'Ces quatre protections travaillent ensemble pour garder le poste sain au quotidien.'
          ),
          qcm(
            'En cas d’accès via un dossier partagé Windows sur le réseau, quelle combinaison de droits s’applique ?',
            [
              'La permission la plus restrictive entre droits de partage et droits NTFS',
              'Toujours le contrôle total',
              'Uniquement les droits de partage',
              'Les droits du BIOS',
            ],
            0,
            'Si le partage autorise la modification mais que le dossier NTFS n’autorise que la lecture, tu ne pourras que lire : le niveau le plus strict gagne toujours.'
          ),
        ]
      ),
      lesson(
        'Outils du quotidien et premiers réflexes de dépannage',
        'Quand un poste Windows ralentit ou bloque, pas besoin de paniquer ! Trois outils intégrés suffisent pour 80 % des diagnostics : le <b>Gestionnaire des tâches</b> (Ctrl+Maj+Échap) montre quel programme consomme toute la mémoire ou le processeur ; l’<b>Observateur d’événements</b> (<i>eventvwr</i>) raconte l’historique exact des erreurs ; et l’invite de commande permet de tester le réseau (<code>ipconfig</code> pour voir son adresse IP, <code>ping</code> pour vérifier si un serveur répond).',
        'Un logiciel est figé : Ctrl+Maj+Échap ouvre le Gestionnaire des tâches pour voir s’il sature la RAM ou le CPU et le fermer proprement.',
        [
          ['Poste lent / bloqué', 65, 85, 'x'],
          ['Gestionnaire tâches', 240, 40],
          ['Observateur d’événements', 240, 130],
          ['ipconfig / ping', 520, 85, 'c'],
        ],
        [
          [0, 1, 'CPU / RAM'],
          [0, 2, 'Logs erreurs'],
          [1, 3, 'Diagnostic réseau'],
        ],
        [
          qcm(
            'Quel outil intégré permet de voir en direct quel programme utilise trop de processeur (CPU) ou de mémoire (RAM) sur un PC Windows ?',
            ['Le Gestionnaire des tâches (Task Manager)', 'Paint', 'La Calculatrice', 'Le Lecteur Windows Media'],
            0,
            'Le Gestionnaire des tâches affiche CPU, RAM, Disque, Réseau et les applications lancées au démarrage.'
          ),
          tf(
            'La commande ipconfig dans un terminal Windows permet d’afficher l’adresse IP et la passerelle du poste.',
            true,
            'Très utile pour voir tout de suite si le PC est bien connecté au réseau de l’entreprise.'
          ),
          dd(
            'Associe chaque symptôme simple à son premier outil de vérification Windows :',
            [
              ['PC très lent au démarrage', 'Onglet Démarrage du Gestionnaire des tâches'],
              ['Pas d’accès Internet', 'ipconfig /all et ping dans l’invite de commande'],
              ['Application qui plante sans cesse', 'Observateur d’événements (Journaux Application)'],
              ['Dossier inaccessible', 'Propriétés → Onglet Sécurité (droits NTFS)'],
            ],
            'Observer avant d’agir permet de résoudre la plupart des petits soucis en 2 minutes.'
          ),
          qcm(
            'Que fait la commande ping 10.1.1.1 tapée dans l’invite de commande ?',
            [
              'Elle envoie de petits messages test pour vérifier si la machine 10.1.1.1 est joignable et mesure le temps de réponse',
              'Elle efface tous les fichiers du disque dur',
              'Elle installe la dernière version de Windows',
              'Elle change le mot de passe de la session',
            ],
            0,
            'Le ping est comparable à un « Tu m’entends ? » sur le réseau : si le serveur répond en quelques millisecondes, le chemin réseau fonctionne.'
          ),
          qcm(
            'Quelle console Windows permet de voir et redémarrer facilement un service tournant en arrière-plan (comme le spouleur d’impression) ?',
            ['services.msc', 'mspaint.exe', 'calc.exe', 'charmap.exe'],
            0,
            'services.msc affiche chaque service d’arrière-plan avec son état (En cours / Arrêté) et son mode de démarrage.'
          ),
        ]
      ),
    ],
  },
  {
    id: 'wa',
    name: 'Windows : avancé',
    ic: '🪟',
    lv: [
      lesson(
        'Services Windows : gestion et dépendances',
        'Un <b>Service Windows</b> est un processus d’arrière-plan géré par le SCM (Service Control Manager) sans interface graphique. On le pilote via <b>services.msc</b> ou <b>sc.exe</b> avec 4 modes de démarrage : <i>Automatique</i>, <i>Automatique (début différé)</i>, <i>Manuel</i> et <i>Désactivé</i>. Chaque service tourne sous un compte (<b>LocalSystem</b>, <b>NetworkService</b>, <b>LocalService</b> ou compte de service géré <b>gMSA</b>) et peut déclarer des dépendances critiques.',
        'Le service Spouleur d’impression dépend du service RPC : si RPC s’arrête, l’impression tombe.',
        [
          ['SCM', 65, 85, 'c'],
          ['services.msc', 235, 45],
          ['Compte gMSA', 235, 130],
          ['Service Démon', 525, 85],
        ],
        [
          [0, 1, 'Pilotage'],
          [0, 2, 'Identité'],
          [1, 3, 'Start / Stop / Dépendance'],
        ],
        [
          qcm(
            'Quel gestionnaire Windows démarre, arrête et surveille tous les services d’arrière-plan du système ?',
            ['Le SCM (Service Control Manager)', 'Le Bloc-notes', 'Windows Explorer uniquement', 'DirectX'],
            0,
            'Le Service Control Manager (services.exe) lit HKLM\\SYSTEM\\CurrentControlSet\\Services au démarrage.'
          ),
          tf(
            'Le mode de démarrage « Automatique (début différé) » lance un service juste après les services critiques afin d’accélérer l’ouverture du système.',
            true,
            'Cela évite de saturer le CPU et le disque dès les premières secondes du boot.'
          ),
          dd(
            'Associe chaque élément lié aux services Windows :',
            [
              ['services.msc', 'Console graphique des services'],
              ['sc.exe / sc config', 'Outil en ligne de commande pour créer ou modifier un service'],
              ['gMSA', 'Compte de service managé dont le mot de passe tourne seul dans l’AD'],
              ['Dépendance', 'Service parent devant démarrer avant le service enfant'],
            ],
            'Les gMSA évitent de gérer manuellement des mots de passe de services.'
          ),
          qcm(
            'Pourquoi déconseille-t-on de faire tourner un service applicatif courant avec le compte LocalSystem ?',
            [
              'LocalSystem possède des privilèges quasi illimités sur la machine : une faille comprometterait tout le poste',
              'LocalSystem ne peut jamais accéder au disque C:',
              'LocalSystem bloque l’affichage du bureau',
              'LocalSystem supprime automatiquement le DNS',
            ],
            0,
            'On applique le moindre privilège avec LocalService, NetworkService ou un gMSA.'
          ),
          pa(
            'Diagnostiquer un service Windows critique qui refuse de démarrer :',
            [
              'Ouvrir services.msc ou exécuter Get-Service / sc query',
              'Vérifier l’onglet Dépendances pour s’assurer que les services parents tournent',
              'Consulter les journaux Système dans l’Observateur d’événements (eventvwr)',
              'Contrôler les droits et l’expiration du compte d’exécution du service',
            ],
            'Les dépendances et les échecs de connexion du compte expliquent la majorité des blocages.'
          ),
        ]
      ),
      lesson(
        'Gestion des applications : MSI, MSIX, winget et AppLocker',
        'Sur un parc Windows, on déploie des paquets silencieux : installeurs <b>.msi</b> (pilotés par <b>msiexec /i paquet.msi /qn</b>), formats modernes isolés <b>.msix</b>, ou paquets déployés en CLI via <b>winget</b> et <b>Intune</b>. L’inventaire des programmes installés figure dans le Registre sous <i>Uninstall</i>. Côté sécurité, <b>AppLocker</b> et <b>WDAC</b> n’autorisent que les applications signées ou approuvées.',
        'winget install Mozilla.Firefox --silent ou msiexec /i agent.msi /qn pour installer sans clic utilisateur.',
        [
          ['Dépôt / Intune', 65, 85],
          ['winget / MSIX', 265, 45, 'c'],
          ['msiexec /qn', 265, 130],
          ['AppLocker / WDAC', 520, 85],
        ],
        [
          [0, 1, 'Paquet moderne'],
          [0, 2, 'Déploiement silencieux'],
          [1, 3, 'Contrôle signature'],
        ],
        [
          qcm(
            'Quelle commande permet d’installer silencieusement un paquet Windows Installer (.msi) sans aucune fenêtre interactive ?',
            ['msiexec /i app.msi /qn', 'ping app.msi', 'ipconfig /renew app.msi', 'sfc /msi'],
            0,
            'L’option /i installe et /qn (Quiet No UI) masque toute interface pour un déploiement de masse.'
          ),
          tf(
            'winget est le gestionnaire de paquets officiel en ligne de commande intégré à Windows moderne.',
            true,
            'winget permet de rechercher, installer et mettre à jour des logiciels en une commande.'
          ),
          dd(
            'Associe chaque technologie applicative Windows :',
            [
              ['.msi', 'Base d’installation Windows standard gérée par Windows Installer'],
              ['.msix', 'Format moderne en conteneur applicatif isolé et propre à désinstaller'],
              ['winget upgrade --all', 'Met à jour en lot les applications reconnues'],
              ['AppLocker / WDAC', 'Liste blanche autorisant uniquement les binaires signés'],
            ],
            'MSIX évite la pollution du registre et des fichiers partagés lors des désinstallations.'
          ),
          qcm(
            'Dans quel but l’entreprise active-t-elle AppLocker ou WDAC sur les postes Windows ?',
            [
              'Empêcher les utilisateurs d’exécuter des programmes ou scripts non approuvés (ex. exécutable depuis Téléchargements)',
              'Accélérer la vitesse de rotation des ventilateurs',
              'Désactiver le pare-feu Windows',
              'Partager tous les disques en lecture publique',
            ],
            0,
            'Le contrôle applicatif bloque la majorité des rançongiciels et exécutables inconnus.'
          ),
          pa(
            'Cycle propre de déploiement d’une application métier sur 500 postes :',
            [
              'Tester le paquet .msi ou .msix avec ses commutateurs silencieux sur un poste pilote',
              'Vérifier la signature numérique et créer la règle AppLocker si nécessaire',
              'Publier le paquet et la règle de détection dans Intune ou MECM',
              'Suivre les codes retour d’installation sur les postes cibles',
            ],
            'Une règle de détection fiable évite qu’Intune réinstalle le paquet en boucle.'
          ),
        ]
      ),
      lesson(
        'PowerShell avancé : objets, pipeline et scripts',
        '<b>PowerShell</b> manipule de véritables <b>objets</b> structurés (pas seulement du texte brut) avec des cmdlets <b>Verbe-Nom</b> (ex. <i>Get-Service</i>, <i>Restart-Service</i>, <i>Get-Process</i>). Le tube (pipeline <b>|</b>) transmet ces objets à <b>Where-Object</b> pour filtrer, <b>Select-Object</b> pour choisir des propriétés, ou <b>Export-Csv</b> pour générer un rapport. L’exécution de scripts <b>.ps1</b> est encadrée par <b>ExecutionPolicy</b> et l’administration distante repose sur <b>WinRM</b>.',
        'Get-Service | Where-Object Status -eq "Stopped" | Export-Csv services_arretes.csv -NoTypeInformation',
        [
          ['Get-Service', 65, 85],
          ['Pipeline |', 225, 85, 'c'],
          ['Where-Object', 390, 85],
          ['Export-Csv / WinRM', 545, 85],
        ],
        [
          [0, 1, 'Objets .NET'],
          [1, 2, 'Filtrage'],
          [2, 3, 'Action / Rapport'],
        ],
        [
          qcm(
            'Quelle convention de nommage suit toute commande native (cmdlet) PowerShell ?',
            ['Verbe-Nom (ex. Get-Service, Set-Item)', 'NOM_MAJUSCULE uniquement', 'Point-Virgule-Action', 'IP-Port-Protocole'],
            0,
            'Le verbe indique l’action (Get, Set, New, Remove, Restart) et le nom l’objet ciblé.'
          ),
          tf(
            'Dans un pipeline PowerShell (|), les commandes s’échangent des objets structurés avec propriétés et méthodes plutôt que du simple texte brut.',
            true,
            'On peut ainsi filtrer directement $_Status ou $_.WorkingSet sans découper de texte fragile.'
          ),
          dd(
            'Associe chaque cmdlet PowerShell à sa fonction :',
            [
              ['Where-Object', 'Filtre les objets reçus selon une condition'],
              ['Select-Object', 'Ne retient que certaines colonnes/propriétés'],
              ['Get-Help', 'Affiche la documentation et des exemples d’une cmdlet'],
              ['Invoke-Command', 'Exécute une commande sur un PC distant via WinRM'],
            ],
            'Connaître ces 4 cmdlets permet d’automatiser presque tout sous Windows.'
          ),
          qcm(
            'Que permet la commande Get-Service | Where-Object {$_.Status -eq "Running"} ?',
            [
              'Lister uniquement les services Windows actuellement démarrés',
              'Redémarrer immédiatement tous les ordinateurs du domaine',
              'Supprimer les fichiers temporaires du disque',
              'Formater la partition NTFS',
            ],
            0,
            'Get-Service récupère tous les services puis Where-Object ne conserve que ceux dont la propriété Status vaut Running.'
          ),
          pa(
            'Produire en PowerShell un rapport CSV des 5 processus les plus gourmands en mémoire :',
            [
              'Lister les processus avec Get-Process',
              'Trier par consommation décroissante (Sort-Object WorkingSet64 -Descending)',
              'Garder les 5 premiers (Select-Object -First 5 Name,WorkingSet64)',
              'Exporter le résultat avec Export-Csv -NoTypeInformation',
            ],
            'Le pipeline enchaîne collecte, tri, sélection et export proprement.'
          ),
        ]
      ),
      lesson(
        'Déploiement Autopilot / Intune, sécurité et dépannage',
        'Un parc moderne se déploie par image généralisée (<b>sysprep</b>) ou zéro-contact via <b>Autopilot + Intune</b> (ou <b>MECM</b> sur site). Côté défense et réparation : <b>LAPS</b> assure la rotation du mot de passe administrateur local, <b>Defender</b> surveille les menaces, tandis que <b>DISM</b> et <b>SFC</b> réparent l’image et les fichiers système corrompus.',
        'Un portable neuf livré au télétravailleur se configure seul via Autopilot ; en cas de panne OS, DISM puis SFC réparent sans réinstaller.',
        [
          ['Autopilot / Intune', 70, 85, 'c'],
          ['LAPS & Defender', 270, 45],
          ['DISM / SFC', 270, 130],
          ['Poste opérationnel', 525, 85],
        ],
        [
          [0, 1, 'Durcissement'],
          [0, 2, 'Maintenance'],
          [1, 3, 'Conformité'],
        ],
        [
          dd(
            'Associe :',
            [
              ['sysprep', 'Généralise l’image en retirant le SID unique'],
              ['Autopilot', 'Enrôlement cloud automatique dès le premier démarrage'],
              ['Intune', 'MDM Microsoft gérant stratégies et applications dans le cloud'],
              ['LAPS', 'Mot de passe administrateur local unique stocké dans l’AD'],
            ],
            'Déploiement moderne et réduction des déplacements latéraux.'
          ),
          tf('Autopilot permet de configurer un PC neuf à distance sans passer par l’atelier IT.', true, 'Il télécharge le profil depuis Entra ID / Intune.'),
          qcm('Quel outil répare le magasin d’image Windows avant sfc /scannow ?', ['DISM', 'GPMC', 'LACP', 'SSH'], 0, 'DISM répare l’image système, puis SFC vérifie les fichiers protégés.'),
          qcm(
            'Quel outil Microsoft permet la gestion complète des postes dans un datacenter sur site sans obligation de cloud ?',
            ['MECM (ex-SCCM)', 'Paint', 'Telnet', 'nmap'],
            0,
            'Microsoft Endpoint Configuration Manager gère déploiement OS, correctifs et inventaire sur site.'
          ),
          pa('Séquence recommandée pour dépanner un poste Windows instable :', ['Consulter l’Observateur d’événements', 'Démarrer en mode sans échec si besoin', 'Réparer l’image avec DISM', 'Vérifier les fichiers avec SFC', 'Redémarrer et valider'], 'On répare l’image avant les fichiers système.'),
        ]
      ),
      lesson(
        'Registre Windows, Tâches planifiées et variables d’environnement',
        'Le <b>Registre Windows</b> (<i>regedit</i>) stocke la configuration du système et des programmes dans des ruches majeures : <b>HKLM</b> (machine entière) et <b>HKCU</b> (utilisateur connecté). En PowerShell, on le manipule avec <i>Get-ItemProperty / Set-ItemProperty</i>. Les <b>Tâches planifiées</b> (<i>taskschd.msc</i> ou <i>Register-ScheduledTask</i>) remplacent avantageusement les anciens scripts de démarrage pour exécuter des scripts de maintenance avec un compte et un déclencheur précis.',
        'Tâche planifiée déclenchée chaque nuit à 02h00 pour purger les journaux temporaires ou lancer un inventaire PowerShell.',
        [
          ['HKLM (Machine)', 70, 45],
          ['HKCU (Utilisateur)', 70, 130],
          ['Regedit / PowerShell', 300, 85, 'c'],
          ['Planificateur (taskschd)', 530, 85],
        ],
        [
          [0, 2, 'Paramètres OS'],
          [1, 2, 'Préférences profil'],
          [2, 3, 'Automatisation'],
        ],
        [
          qcm('Quelle ruche du Registre Windows s’applique globalement à tout l’ordinateur quel que soit l’utilisateur connecté ?', ['HKEY_LOCAL_MACHINE (HKLM)', 'HKEY_CURRENT_USER (HKCU)', 'Dossier Téléchargements', 'Corbeille AD'], 0, 'HKLM stocke pilotes, services et réglages machine ; HKCU stocke les réglages du profil utilisateur actif.'),
          tf('Modifier le Registre sans précaution ou sans sauvegarde préalable peut empêcher Windows ou une application de démarrer.', true, 'Toujours exporter la clé (.reg) ou tester via GPO/Intune avant un déploiement global.'),
          dd(
            'Associe chaque élément système Windows :',
            [
              ['HKLM\\SYSTEM', 'Configuration noyau, pilotes et services Windows'],
              ['HKCU\\Software', 'Préférences applicatives de l’utilisateur connecté'],
              ['taskschd.msc', 'Planificateur de tâches exécutant scripts et maintenance'],
              ['%PATH% / $env:PATH', 'Liste des dossiers où Windows cherche les exécutables'],
            ],
            'Connaître HKLM vs HKCU permet de comprendre pourquoi un réglage disparaît en changeant d’utilisateur.'
          ),
          qcm('Quel outil permet d’exporter puis d’importer des tâches planifiées automatisées en entreprise par PowerShell ou GPO ?', ['ScheduledTasks (Register-ScheduledTask / schtasks.exe)', 'mspaint.exe', 'ping.exe', 'telnet.exe'], 0, 'On déploie ainsi scripts d’inventaire ou redémarrages contrôlés à l’échelle du parc.'),
        ]
      ),
      lesson(
        'BitLocker, Pare-feu avancé Windows et Observateur d’événements',
        'Pour protéger un PC portable volé, <b>BitLocker</b> chiffre tout le volume système en s’appuyant sur la puce matérielle <b>TPM 2.0</b> (clé de récupération sauvegardée dans AD/Entra ID). Côté réseau, le <b>Pare-feu Windows Defender avancé</b> (<i>wf.msc</i>) applique 3 profils distincts : <b>Domaine</b>, <b>Privé</b> et <b>Public</b> (très restrictif dans les gares/hôtels). Enfin, l’<b>Observateur d’événements</b> (<i>eventvwr</i>) trace erreurs système, services et échecs de connexion.',
        'En télétravail sur Wi-Fi public, le profil Public bloque WinRM et SMB (445) entrant automatiquement.',
        [
          ['Puce TPM 2.0 + BitLocker', 70, 85],
          ['Pare-feu (Domaine / Privé / Public)', 300, 85, 'c'],
          ['Journaux (eventvwr / Get-WinEvent)', 530, 85],
        ],
        [
          [0, 1, 'Chiffrement + Clé AD'],
          [1, 2, 'Audit sécurité'],
        ],
        [
          qcm('Quel composant matériel sécurise la clé de déchiffrement BitLocker au démarrage du PC sans nécessiter de mot de passe de pré-démarrage sur un parc géré ?', ['La puce TPM (Trusted Platform Module)', 'La carte son', 'Le lecteur DVD', 'Le câble HDMI'], 0, 'Le TPM scelle la clé à l’intégrité du firmware et du démarrage.'),
          tf('Le Pare-feu Windows distingue 3 profils réseau (Domaine, Privé, Public) et applique automatiquement les règles les plus strictes sur un réseau Public.', true, 'Ainsi, les ports de partage de fichiers sont ouverts uniquement au bureau ou selon le profil Domaine.'),
          qcm('Quelle cmdlet PowerShell moderne lit et filtre efficacement les journaux de l’Observateur d’événements Windows ?', ['Get-WinEvent', 'lsmod', 'chmod', 'traceroute'], 0, 'Get-WinEvent remplace l’ancien Get-EventLog avec un filtrage serveur très rapide.'),
          pa(
            'Vérifier la conformité d’un PC portable d’entreprise avant remise à un télétravailleur :',
            [
              'Confirmer que la puce TPM 2.0 est active et BitLocker chiffré avec clé sauvegardée dans Entra ID / AD',
              'Vérifier que les 3 profils du Pare-feu Windows sont activés',
              'Contrôler l’état de Windows Defender et des dernières mises à jour cumulatives',
              'Vérifier le compte utilisateur standard (non admin local) et LAPS actif',
            ],
            'Chiffrement disque + pare-feu + moindre privilège protègent le poste hors des murs.'
          ),
        ]
      ),
    ],
  },
  {
    id: 'wl',
    name: 'Labo Windows',
    ic: '🪟',
    lv: [
      lesson(
        'Joindre un poste au domaine',
        'Étape 1/3 : tu configures le réseau du poste puis tu le joins au domaine.',
        'Add-Computer -DomainName corp.local -Restart',
        [
          ['Poste', 70, 85],
          ['DNS', 300, 35],
          ['DC', 300, 135, 'c'],
          ['corp.local', 530, 85],
        ],
        [
          [0, 1, 'DNS'],
          [0, 2, 'Jonction'],
          [2, 3, 'Domaine'],
        ],
        [
          lab(
            'Commandes :',
            [
              ['Cmdlet de jonction au domaine', ['Add-Computer'], 'Add-…'],
              ['Commande qui affiche la configuration IP', ['ipconfig /all', 'ipconfig'], 'ipconfig …'],
              ['Commande qui force les GPO', ['gpupdate /force', 'gpupdate'], 'gpupdate …'],
            ],
            'Add-Computer joint le PC à Active Directory, ipconfig /all vérifie le DNS, gpupdate /force rafraîchit les stratégies.'
          ),
          tf('Le DNS du poste doit pointer vers un serveur DNS du domaine.', true, 'Sinon le poste ne sait pas où trouver le contrôleur de domaine.'),
          qcm(
            'Quelle commande affiche le nom du PC et les groupes AD de l’utilisateur connecté ?',
            ['whoami /all', 'diskpart', 'tracert', 'arp -a'],
            0,
            'whoami /all liste le compte, son identifiant SID et tous ses groupes de sécurité.'
          ),
          tf(
            'On peut joindre un poste au domaine Active Directory sans connaître un compte autorisé à créer l’objet ordinateur.',
            false,
            'Des identifiants autorisés à joindre des postes au domaine sont indispensables pour éviter que n’importe qui raccorde une machine.'
          ),
          pa(
            'Étapes pour joindre un poste à corp.local :',
            ['Configurer IP et DNS pointant vers le DC', 'Vérifier la résolution DNS du domaine', 'Exécuter Add-Computer -DomainName corp.local', 'Redémarrer le poste et ouvrir une session domaine'],
            'Le DNS est toujours vérifié en premier avant de tenter la jonction.'
          ),
        ]
      ),
      lesson(
        'Diagnostiquer et réparer',
        'Étape 2/3 : tu répares un poste instable avec les outils natifs de Windows.',
        'sfc /scannow puis DISM /Online /Cleanup-Image /RestoreHealth',
        [
          ['Poste', 70, 85, 'x'],
          ['SFC', 300, 85],
          ['DISM', 530, 85, 'c'],
        ],
        [
          [0, 1, ''],
          [1, 2, ''],
        ],
        [
          lab(
            'Dépannage :',
            [
              ['Commande qui vérifie les fichiers système', ['sfc /scannow'], 'sfc …'],
              ['Outil qui répare l’image (nom)', ['DISM'], 'sigle'],
              ['Console des journaux (abrégé)', ['eventvwr', 'eventvwr.msc', 'Event Viewer', 'Observateur d’événements'], '…'],
            ],
            'sfc /scannow vérifie les fichiers protégés, DISM répare le magasin système, eventvwr lit les journaux d’erreurs.'
          ),
          pa('Ordre de réparation :', ['Lire les journaux', 'Lancer DISM', 'Lancer SFC', 'Redémarrer', 'Tester'], 'On répare d’abord l’image de référence avec DISM, puis les fichiers avec SFC.'),
          qcm(
            'Quelle option complète DISM pour réparer en ligne le magasin Windows ?',
            ['/Online /Cleanup-Image /RestoreHealth', '/Flushdns', '/Renew', '/PrepareSchema'],
            0,
            'DISM /Online /Cleanup-Image /RestoreHealth télécharge au besoin les fichiers sains depuis Windows Update ou WSUS.'
          ),
          tf(
            'Le paramètre /f dans chkdsk permet de corriger les erreurs détectées sur le système de fichiers.',
            true,
            'chkdsk /f corrige la structure NTFS (souvent planifié au prochain redémarrage pour le disque C:).'
          ),
          dd(
            'Associe chaque commande de diagnostic Windows :',
            [
              ['gpresult /r', 'Affiche les GPO appliquées'],
              ['nslookup', 'Teste la résolution DNS'],
              ['netstat -ano', 'Liste ports ouverts et PID'],
              ['tasklist', 'Affiche les processus en cours'],
            ],
            'Quatre commandes réflexes pour vérifier stratégies, DNS, ports réseau et processus.'
          ),
        ]
      ),
      lesson(
        'PowerShell, Services et Sécurité du poste',
        'Étape 3/3 : tu pilotes services, paquets applicatifs et chiffrement BitLocker en PowerShell.',
        'Get-Service · Restart-Service · winget install · manage-bde -status',
        [
          ['PowerShell', 70, 85, 'c'],
          ['Services / winget', 300, 85],
          ['BitLocker / TPM', 530, 85],
        ],
        [
          [0, 1, 'Automatisation'],
          [1, 2, 'Conformité'],
        ],
        [
          lab(
            'Commandes PowerShell et déploiement :',
            [
              ['Cmdlet PowerShell qui liste tous les services Windows', ['Get-Service'], 'Get-…'],
              ['Option de msiexec pour installer sans aucune interface graphique', ['/qn'], '/q…'],
              ['Gestionnaire de paquets officiel en ligne de commande sur Windows', ['winget'], 'commande'],
              ['Commande CLI qui affiche ou gère l’état de BitLocker', ['manage-bde', 'Get-BitLockerVolume'], 'manage-…'],
            ],
            'Get-Service interroge le SCM, /qn rend l’installation silencieuse, winget gère les paquets et manage-bde pilote BitLocker.'
          ),
          qcm(
            'Quelle commande PowerShell teste si un serveur distant répond sur un port TCP précis (ex. 443 ou 389) ?',
            ['Test-NetConnection serveur -Port 443', 'Get-Date', 'Clear-Host', 'Format-Volume'],
            0,
            'Test-NetConnection remplace avantageusement telnet pour valider qu’un pare-feu laisse passer un port TCP.'
          ),
          tf(
            'En PowerShell, la commande Get-EventLog ou Get-WinEvent permet de lire les journaux d’événements sans ouvrir d’interface graphique.',
            true,
            'Idéal pour inspecter à distance des centaines de postes ou serveurs.'
          ),
          qcm(
            'Quelle cmdlet PowerShell redémarre proprement un service Windows bloqué, par exemple le spouleur d’impression (Spooler) ?',
            ['Restart-Service -Name Spooler', 'Format-Volume -DriveLetter C', 'Remove-Item C:\\Windows', 'Get-Date'],
            0,
            'Restart-Service arrête puis relance le service (on peut aussi utiliser Stop-Service puis Start-Service).'
          ),
          pa(
            'Déployer silencieusement une application signée et sécurisée sur un parc Windows :',
            [
              'Préparer le paquet .msi ou .msix signé numériquement',
              'Autoriser sa signature ou son chemin dans AppLocker / WDAC',
              'Lancer l’installation silencieuse via msiexec /qn, winget ou Intune',
              'Vérifier la présence de l’application dans l’inventaire du poste',
            ],
            'Signer le paquet et le déployer silencieusement garantit sécurité et absence d’interruption utilisateur.'
          ),
        ]
      ),
    ],
  },
  {
    id: 'lb',
    name: 'Linux : bases',
    ic: '🐧',
    lv: [
      lesson(
        'Linux expliqué simplement : noyau, arbre unique et sudo',
        'Imagine une voiture : le moteur caché sous le capot s’appelle le <b>noyau (kernel)</b> Linux, et les marques qui habillent ce moteur avec des outils prêts à l’emploi s’appellent des <b>distributions</b> (Ubuntu, Debian, Red Hat). Sous Linux, il n’y a ni disque C: ni disque D: : tout part d’une racine unique notée <b>/</b>, comme les branches d’un seul grand arbre (<code>/etc</code> pour les réglages, <code>/home</code> pour les dossiers personnels, <code>/var</code> pour les journaux). On tape souvent les ordres dans le terminal (<b>bash</b>), et au lieu de travailler tout le temps avec les pleins pouvoirs (<b>root</b>), on tape <b>sudo</b> devant une commande sensible.',
        'Pour modifier un réglage réseau sans risquer de casser tout le PC par erreur, l’administrateur lance `sudo` uniquement pour cette commande.',
        [
          ['Utilisateur', 70, 85],
          ['bash', 215, 85],
          ['Noyau', 385, 85, 'c'],
          ['Matériel', 540, 85, 'x'],
        ],
        [
          [0, 1, 'Commande'],
          [1, 2, 'Appel système'],
          [2, 3, 'Pilotes'],
        ],
        [
          qcm('Quel répertoire sous Linux contient les fichiers de configuration du système ?', ['/etc', '/var/log', '/home', '/bin'], 0, 'Dans /etc (« etcetera »), on trouve presque tous les fichiers de réglages des logiciels et du réseau.'),
          tf('root est le compte super-administrateur qui possède tous les droits sur une machine Linux.', true, 'root porte l’identifiant UID 0 : il peut lire, modifier ou supprimer n’importe quel fichier.'),
          dd(
            'Associe chaque dossier principal Linux à son rôle :',
            [
              ['/etc', 'Fichiers de configuration du système'],
              ['/home', 'Dossiers personnels des utilisateurs'],
              ['/var', 'Journaux (logs) et fichiers qui grossissent'],
              ['/usr', 'Programmes et bibliothèques installés'],
            ],
            'Cette organisation identique sur presque tous les Linux aide à s’y retrouver immédiatement.'
          ),
          qcm(
            'Quelle commande permet à un utilisateur standard d’exécuter ponctuellement une commande avec les droits de root ?',
            ['sudo', 'ls', 'cat', 'pwd'],
            0,
            'sudo (« superuser do ») demande ton mot de passe, note qui a fait l’action dans les journaux et élève les droits uniquement pour cette commande.'
          ),
          tf(
            'Sous Linux, la racine de toute l’arborescence de fichiers est notée /.',
            true,
            'Tous les disques et clés USB sont branchés quelque part sous ce point de départ unique /.'
          ),
        ]
      ),
      lesson(
        'Utilisateurs, permissions (rwx) et installation de logiciels',
        'Sous Linux, chaque fichier porte une étiquette de sécurité à 3 groupes : le <b>propriétaire</b>, son <b>groupe</b> et les <b>autres</b>. Pour chacun, trois lettres définissent ce qu’on peut faire : <b>r</b> (lire, valeur 4), <b>w</b> (écrire, valeur 2) et <b>x</b> (lancer un programme ou entrer dans un dossier, valeur 1). On règle ces droits avec <b>chmod</b> et le propriétaire avec <b>chown</b>. Pour installer un logiciel, pas besoin de chercher sur des sites web douteux : on passe par le magasin officiel en ligne de commande (<b>apt</b> sur Debian/Ubuntu, <b>dnf</b> sur Red Hat), et on pilote les serveurs à distance via <b>SSH</b>.',
        'chmod 750 script.sh donne 7 (4+2+1 = tout faire) au propriétaire, 5 (4+1 = lire et lancer) à son groupe, et 0 (rien) aux inconnus.',
        [
          ['Admin', 70, 85],
          ['SSH 22', 300, 85, 'c'],
          ['Serveur Linux', 530, 85],
        ],
        [
          [0, 1, 'Clé SSH'],
          [1, 2, 'Session'],
        ],
        [
          qcm('Quelle commande change les permissions d’accès (rwx) d’un fichier sous Linux ?', ['chmod', 'chown', 'chroot', 'chage'], 0, 'chmod = change mode (droits lecture/écriture/exécution) ; chown = change owner (propriétaire).'),
          tf('Les permissions rwxr-x--- correspondent au code numérique 750.', true, 'rwx = 4+2+1 = 7 ; r-x = 4+0+1 = 5 ; --- = 0 : donc 750 !'),
          qcm('Quel gestionnaire de paquets utilise Ubuntu ou Debian ?', ['apt', 'dnf', 'msiexec', 'choco'], 0, 'apt gère l’installation et les mises à jour sur Debian/Ubuntu ; dnf est son équivalent sur Red Hat/Fedora.'),
          tf(
            'Il faut mettre à jour la liste des catalogues (apt update) avant d’installer ou mettre à jour des paquets sous Debian/Ubuntu.',
            true,
            'apt update rafraîchit l’index des versions disponibles avant apt install ou apt upgrade.'
          ),
          dd(
            'Associe chaque lettre de permission Linux :',
            [
              ['r (4)', 'Lecture du fichier'],
              ['w (2)', 'Modification / écriture'],
              ['x (1)', 'Exécution du programme'],
              ['chown', 'Change le propriétaire et le groupe'],
            ],
            'En additionnant 4, 2 et 1, on obtient n’importe quelle combinaison entre 0 et 7.'
          ),
        ]
      ),
      lesson(
        'Se repérer dans le terminal : commandes essentielles',
        'Pour un débutant, le terminal noir peut sembler intimidant, mais 5 mots suffisent pour naviguer à l’aise ! <b>pwd</b> te dit où tu te trouves (« Print Working Directory ») ; <b>ls</b> liste ce qu’il y a dans le dossier ; <b>cd</b> te déplace vers un autre dossier ; <b>cat</b> ou <b>less</b> affiche le contenu d’un fichier texte ; enfin <b>cp</b>, <b>mv</b> et <b>mkdir</b> copient, déplacent/renomment et créent des dossiers.',
        'pwd affiche /home/marie -> ls -la montre les fichiers cachés -> cd /etc puis cat hostname affiche le nom du serveur.',
        [
          ['pwd (Où suis-je ?)', 70, 45],
          ['ls / cd (Explorer)', 260, 85, 'c'],
          ['cat / less (Lire)', 490, 45],
          ['cp / mv / mkdir', 490, 130],
        ],
        [
          [0, 1, 'Navigation'],
          [1, 2, 'Lecture'],
          [1, 3, 'Manipulation'],
        ],
        [
          qcm(
            'Quelle commande affiche la liste des fichiers présents dans le dossier actuel ?',
            ['ls', 'pwd', 'sudo', 'ssh'],
            0,
            'ls (« list ») affiche les fichiers et dossiers ; ls -la montre en plus les détails (droits, taille) et les fichiers cachés commençant par un point.'
          ),
          qcm(
            'Quelle commande indique le chemin complet du dossier dans lequel tu te trouves actuellement ?',
            ['pwd', 'mkdir', 'rm', 'chown'],
            0,
            'pwd (« Print Working Directory ») répond toujours par exemple /home/alice ou /etc/nginx.'
          ),
          tf(
            'La commande mv permet à la fois de déplacer un fichier vers un autre dossier et de le renommer.',
            true,
            'Exemple : mv ancien.txt nouveau.txt renomme le fichier ; mv rapport.txt /tmp/ le déplace.'
          ),
          dd(
            'Associe chaque commande de base du terminal Linux à son action :',
            [
              ['cd /var/log', 'Se déplacer dans le dossier des journaux'],
              ['mkdir sauvegarde', 'Créer un nouveau dossier nommé sauvegarde'],
              ['cat /etc/hostname', 'Afficher le contenu d’un petit fichier texte'],
              ['cp a.txt b.txt', 'Copier un fichier vers un autre nom'],
            ],
            'Ces 4 gestes forment l’alphabet de base pour travailler sereinement sur Linux.'
          ),
          qcm(
            'Sous Linux, quelle commande supprime un fichier devenu inutile dans le répertoire courant ?',
            ['rm fichier.txt', 'pwd fichier.txt', 'mkdir fichier.txt', 'whoami fichier.txt'],
            0,
            'rm (« remove ») supprime un fichier (rm -r pour un dossier) : attention, dans le terminal il n’y a pas de corbeille !'
          ),
        ]
      ),
    ],
  },
  {
    id: 'la',
    name: 'Linux : avancé',
    ic: '🐧',
    lv: [
      lesson(
        'Le Kernel Linux : architecture, modules et diagnostic',
        'Le <b>Kernel Linux</b> est un noyau monolithique modulaire : il sépare l’<b>espace utilisateur</b> (applications) de l’<b>espace noyau</b> (ordonnancement CPU, mémoire, réseau, pilotes) qui dialoguent via des <b>appels système</b>. On inspecte sa version avec <b>uname -r</b>, les modules chargés avec <b>lsmod</b> / <b>modprobe</b>, ses logs matériels avec <b>dmesg</b>, et ses paramètres en temps réel via <b>/proc</b>, <b>/sys</b> et <b>sysctl</b>.',
        'uname -a affiche le noyau ; modprobe charge un pilote réseau ; sysctl -w ajuste le routage IP.',
        [
          ['Espace utilisateur', 65, 85],
          ['Appels système', 225, 85],
          ['Kernel Linux', 395, 85, 'c'],
          ['Matériel & Modules', 545, 85],
        ],
        [
          [0, 1, 'Syscalls'],
          [1, 2, 'Ordonnancement'],
          [2, 3, 'lsmod / dmesg'],
        ],
        [
          qcm(
            'Quelle commande affiche la version exacte du noyau Linux actuellement en cours d’exécution ?',
            ['uname -r', 'chmod 755', 'apt update', 'tar -xf'],
            0,
            'uname -r (ou uname -a pour toutes les informations) lit la version du kernel.'
          ),
          tf(
            'Sous Linux, les répertoires /proc et /sys sont des systèmes de fichiers virtuels en mémoire reflétant l’état du noyau et du matériel.',
            true,
            'Rien n’est stocké sur le disque : le noyau expose directement processus, CPU et paramètres dans /proc et /sys.'
          ),
          dd(
            'Associe chaque outil lié au Kernel Linux :',
            [
              ['lsmod', 'Liste les modules/pilotes noyau actuellement chargés'],
              ['modprobe', 'Charge ou décharge un module noyau avec ses dépendances'],
              ['dmesg', 'Lit le tampon de messages et erreurs du noyau'],
              ['sysctl', 'Lit et modifie les paramètres noyau (/proc/sys)'],
            ],
            'Ces 4 commandes permettent de diagnostiquer matériel, pilotes et réglages réseau noyau.'
          ),
          qcm(
            'Pourquoi sépare-t-on l’espace utilisateur (User Space) de l’espace noyau (Kernel Space) ?',
            [
              'Empêcher un bug d’application ordinaire d’accéder directement au matériel et de faire planter tout le système',
              'Interdire la création de dossiers dans /home',
              'Limiter la RAM du serveur à 64 Mo',
              'Empêcher SSH d’écouter sur le port 22',
            ],
            0,
            'Les applications passent par des appels système contrôlés par le kernel pour protéger matériel et mémoire.'
          ),
          pa(
            'Diagnostiquer un périphérique réseau non reconnu après démarrage :',
            [
              'Vérifier la version du noyau avec uname -r',
              'Inspecter les messages matériels du noyau avec dmesg',
              'Contrôler les pilotes chargés via lsmod',
              'Charger le module manquant avec sudo modprobe <pilote>',
            ],
            'dmesg révèle immédiatement une erreur matérielle ou un firmware manquant.'
          ),
        ]
      ),
      lesson(
        'Commandes de base avancées, tubes et redirections',
        'En exploitation Unix, on combine des <b>commandes de base</b> via des tubes (<b>|</b>) et redirections : <b>&gt;</b> écrase un fichier, <b>&gt;&gt;</b> ajoute à la fin, <b>2&gt;&amp;1</b> capture les erreurs. Pour chercher et transformer : <b>grep</b> filtre du texte ou des logs, <b>find</b> localise des fichiers par nom/taille/date, <b>head/tail -f</b> suit un fichier en direct, tandis que <b>ps aux</b> et <b>kill</b> pilotent les processus.',
        'grep -rn "ERROR" /var/log/ | tail -n 20 ou find /var -size +100M.',
        [
          ['Entrée / Logs', 65, 85],
          ['grep / find', 235, 85, 'c'],
          ['Pipe |', 395, 85],
          ['Redirection > >>', 540, 85],
        ],
        [
          [0, 1, 'Recherche'],
          [1, 2, 'Flux stdout'],
          [2, 3, 'Fichier ou filtre'],
        ],
        [
          qcm(
            'Quelle différence sépare les redirections shell > et >> vers un fichier journal ?',
            [
              '> remplace (écrase) le contenu du fichier tandis que >> ajoute les nouvelles lignes à la fin',
              '> supprime le dossier /etc tandis que >> redémarre le serveur',
              '> lit un fichier chiffré et >> ouvre le navigateur',
              'Aucune différence, les deux font exactement la même chose',
            ],
            0,
            'Utiliser > par erreur sur un log ou /etc/hosts écrase son contenu précédent !'
          ),
          tf(
            'La commande tail -f /var/log/syslog permet d’observer en direct les nouvelles lignes ajoutées à un journal.',
            true,
            'L’option -f (follow) est indispensable en dépannage temps réel.'
          ),
          dd(
            'Associe chaque commande shell Linux à son usage :',
            [
              ['grep -i', 'Recherche un motif dans du texte sans tenir compte de la casse'],
              ['find /etc -name "*.conf"', 'Recherche des fichiers dans l’arborescence'],
              ['ps aux', 'Liste tous les processus actifs avec leur PID et utilisateur'],
              ['kill -15 <PID>', 'Demande proprement à un processus de s’arrêter (SIGTERM)'],
            ],
            'Maîtriser recherche de texte, recherche de fichiers et contrôle des processus.'
          ),
          qcm(
            'À quoi sert le symbole « | » (pipe / tube) entre deux commandes Linux comme cat access.log | grep 404 ?',
            [
              'Envoyer la sortie standard de la première commande en entrée de la seconde',
              'Exécuter les deux commandes sur deux serveurs distincts en SSH',
              'Transformer les permissions d’un fichier en 777',
              'Redémarrer l’interface réseau Ethernet',
            ],
            0,
            'Le pipeline permet d’enchaîner de petits outils spécialisés sans créer de fichier intermédiaire.'
          ),
          pa(
            'Retrouver et arrêter proprement un processus bloqué nommé backup_job :',
            [
              'Lister les processus avec ps aux',
              'Filtrer la ligne concernée avec | grep backup_job',
              'Noter le numéro de processus (PID)',
              'Envoyer le signal d’arrêt propre kill -15 <PID>',
            ],
            'On privilégie SIGTERM (-15) avant d’utiliser SIGKILL (-9) en dernier recours.'
          ),
        ]
      ),
      lesson(
        'Gestion des fichiers, inodes, liens et archives',
        'Tout fichier Linux pointe vers un <b>inode</b> (numéro unique stockant métadonnées, permissions, propriétaire et blocs disque). On distingue le <b>lien physique (hard link, ln)</b> partageant le même inode et le <b>lien symbolique (symlink, ln -s)</b> pointant vers un chemin. Pour gérer disques et sauvegardes : <b>cp/mv/rm</b>, <b>tar -czvf</b> (archive compressée), <b>df -h</b> (espace partitions), <b>du -sh</b> (taille dossiers) et <b>mount</b> / <b>/etc/fstab</b>.',
        'df -h repère un disque plein à 100 %, du -sh /var/* trouve le gros dossier, tar -czvf sauvegarde.',
        [
          ['Chemin (/var/log)', 65, 85],
          ['Inode #4021', 235, 45, 'c'],
          ['ln -s (Symlink)', 235, 130],
          ['df / du / tar', 525, 85],
        ],
        [
          [0, 1, 'Métadonnées'],
          [0, 2, 'Raccourci chemin'],
          [1, 3, 'Stockage & Archive'],
        ],
        [
          qcm(
            'Sous Linux, quelle commande indique l’espace libre disponible sur chaque partition ou système de fichiers monté ?',
            ['df -h', 'uname -r', 'chmod -R', 'systemctl mask'],
            0,
            'df -h (disk free, human-readable) affiche l’occupation en Mo/Go ; du -sh mesure un dossier précis.'
          ),
          tf(
            'Un lien symbolique (ln -s cible lien) devient cassé si le fichier cible est déplacé ou supprimé, contrairement à un lien physique sur le même disque.',
            true,
            'Le symlink pointe vers un chemin texte, alors que le hard link pointe directement vers l’inode.'
          ),
          dd(
            'Associe chaque commande de gestion des fichiers et disques Linux :',
            [
              ['tar -czvf save.tar.gz /etc', 'Crée une archive compressée gzip'],
              ['du -sh *', 'Affiche la taille cumulée lisible de chaque dossier courant'],
              ['ln -s', 'Crée un lien symbolique (raccourci vers un chemin)'],
              ['/etc/fstab', 'Fichier montant automatiquement les partitions au démarrage'],
            ],
            'L’indispensable boîte à outils fichiers et stockage Linux.'
          ),
          qcm(
            'Quel fichier de configuration déclare les systèmes de fichiers et disques à monter automatiquement à chaque démarrage de Linux ?',
            ['/etc/fstab', '/etc/passwd', '/var/log/dmesg', '/proc/cpuinfo'],
            0,
            'mount -a lit /etc/fstab pour vérifier les montages avant de redémarrer le serveur.'
          ),
          pa(
            'Libérer de l’espace lorsqu’un serveur affiche « No space left on device » :',
            [
              'Identifier la partition saturée avec df -h',
              'Localiser les répertoires les plus volumineux avec du -sh /*',
              'Archiver ou purger les vieux logs inutiles (ex. tar -czvf puis nettoyage)',
              'Re-vérifier avec df -h que de l’espace libre et des inodes sont disponibles',
            ],
            'Attention : un disque peut aussi être bloqué par épuisement d’inodes (df -i).'
          ),
        ]
      ),
      lesson(
        'systemd, réseau, SELinux, LVM et intégration AD',
        '<b>systemd</b> gère services (<b>systemctl</b>) et logs (<b>journalctl</b>), tandis que <b>cron</b> planifie les tâches. Réseau : <i>ip a</i>, <i>ip route</i>, <i>ss -tulpn</i>, pare-feu ufw/firewalld et clés SSH. Côté architecture serveur : <b>SELinux</b> confine les processus, <b>LVM</b> agrandit les volumes logiques à chaud, <b>rsync</b> sauvegarde et <b>SSSD</b> (<i>realm join</i>) relie Linux à l’<b>Active Directory</b>.',
        'systemctl status + journalctl -u service ; realm join corp.local relie le serveur Linux à l’AD.',
        [
          ['systemctl / ss', 70, 85],
          ['LVM / rsync', 280, 45],
          ['SELinux / SSSD', 280, 130, 'c'],
          ['Serveur durci', 530, 85],
        ],
        [
          [0, 1, 'Stockage'],
          [0, 2, 'Confinement & AD'],
          [2, 3, 'Production'],
        ],
        [
          qcm('Quelle commande lit les journaux d’un service géré par systemd ?', ['journalctl', 'netsh', 'msiexec', 'eventvwr'], 0, 'journalctl -u nom_service affiche les logs exacts du démon.'),
          tf('LVM permet d’étendre un volume logique sans éteindre ni repartitionner manuellement tout le serveur.', true, 'PV -> VG -> LV -> resize2fs / xfs_growfs.'),
          qcm('Quelle commande affiche les ports TCP/UDP en écoute sur un serveur Linux ?', ['ss -tulpn', 'chmod 750', 'mkdir -p', 'crontab -l'], 0, 'ss remplace netstat pour inspecter les sockets réseau.'),
          qcm('Quel outil intègre proprement un poste ou serveur Linux dans un domaine Active Directory ?', ['realm / SSSD', 'GPMC', 'WSUS', 'DISM'], 0, 'realmd configure SSSD avec Kerberos et LDAP.'),
          pa('Dépannage complet d’un service serveur Linux :', ['systemctl status', 'journalctl -u', 'Corriger la configuration', 'systemctl restart', 'Contrôler le port avec ss -tulpn'], 'Observer, analyser les logs, corriger, redémarrer et vérifier l’écoute réseau.'),
        ]
      ),
      lesson(
        'Sécurité SSH, sudoers, pare-feu (ufw/nftables) et Fail2ban',
        'Pour durcir un serveur Linux exposé : interdire la connexion directe <b>root</b> en SSH (<i>PermitRootLogin no</i>), imposer l’authentification par <b>clés SSH Ed25519</b> (<i>PasswordAuthentication no</i>), contrôler finement l’élévation via <b>visudo</b> (/etc/sudoers), filtrer les ports avec <b>nftables</b> (ou <b>ufw</b>/firewalld) et bannir automatiquement les attaques force-brute avec <b>Fail2ban</b>.',
        'ssh-keygen -t ed25519 ; ssh-copy-id admin@srv → connexion sans mot de passe possible, root désactivé, seuls 22 et 443 ouverts.',
        [
          ['Clé SSH Ed25519', 65, 85],
          ['sshd_config + visudo', 290, 85, 'c'],
          ['ufw / nftables + Fail2ban', 525, 85],
        ],
        [
          [0, 1, 'Accès admin tracé'],
          [1, 2, 'Filtrage & Ban auto'],
        ],
        [
          qcm('Pourquoi édite-t-on toujours /etc/sudoers avec la commande « visudo » plutôt qu’un simple éditeur ?', ['visudo vérifie la syntaxe avant d’enregistrer afin d’éviter de bloquer totalement les droits sudo sur le serveur', 'visudo accélère la carte réseau', 'visudo chiffre tout le disque dur', 'visudo installe Python'], 0, 'Une faute de syntaxe dans /etc/sudoers rend sudo inutilisable à la commande suivante !'),
          tf('Désactiver l’authentification par mot de passe SSH au profit des clés cryptographiques (Ed25519/RSA) bloque les attaques par dictionnaire sur le port 22.', true, 'Les droits du fichier ~/.ssh/authorized_keys doivent rester stricts (600).'),
          dd(
            'Associe chaque outil de durcissement Linux :',
            [
              ['PermitRootLogin no', 'Interdit la connexion directe du compte root en SSH'],
              ['nftables / ufw', 'Pare-feu noyau Linux filtrant les flux entrants/sortants'],
              ['Fail2ban', 'Lit les logs et bloque les IP auteurs de tentatives répétées'],
              ['visudo', 'Éditeur sécurisé gérant les délégations d’administration sudo'],
            ],
            'Ces 4 mesures forment le socle minimal avant toute mise en ligne.'
          ),
          qcm('Quelles permissions chmod sont attendues pour un fichier de clé privée SSH (~/.ssh/id_ed25519) ?', ['600 (lecture/écriture uniquement pour le propriétaire)', '777 (ouvert à tous)', '666', '000'], 0, 'Le client SSH refuse catégoriquement d’utiliser une clé privée lisible par d’autres utilisateurs.'),
        ]
      ),
      lesson(
        'Conteneurs Linux (namespaces/cgroups) et automatisation Bash / cron',
        'Sous le capot, un conteneur Docker/Podman utilise deux mécanismes natifs du Kernel Linux : les <b>namespaces</b> (isolent processus, réseau, utilisateurs et disques vus par le conteneur) et les <b>cgroups</b> (plafonnent sa consommation CPU/RAM). En administration quotidienne, on automatise ces tâches avec des <b>scripts Bash</b> (<i>#!/bin/bash</i>, <i>set -euo pipefail</i>) planifiés par <b>cron</b> ou des <b>systemd timers</b>.',
        'Un conteneur bloqué dans une boucle infinie ne peut pas épuiser les 64 Go du serveur grâce aux cgroups qui limitent sa RAM.',
        [
          ['Script Bash + Cron/Timers', 70, 85],
          ['Kernel : Namespaces + Cgroups', 310, 85, 'c'],
          ['Conteneurs isolés', 530, 85],
        ],
        [
          [0, 1, 'Automatisation'],
          [1, 2, 'Isolation & Quotas'],
        ],
        [
          qcm('Quel mécanisme du noyau Linux limite la quantité maximale de RAM et de CPU qu’un conteneur ou service peut consommer ?', ['Les cgroups (Control Groups)', 'Le fichier /etc/hosts', 'La commande cat', 'Le protocole TFTP'], 0, 'Namespaces = ce que le processus voit ; Cgroups = ce que le processus a le droit de consommer.'),
          tf('Un script Bash robuste commence souvent par « #!/bin/bash » et « set -euo pipefail » pour s’arrêter dès qu’une commande ou variable échoue.', true, 'Éviter qu’un script continue après une erreur critique protège contre des suppressions dans le mauvais dossier.'),
          qcm('Quelle ligne crontab exécute un script de sauvegarde chaque nuit à 02h30 ?', ['30 2 * * * /usr/local/bin/backup.sh', '2 30 * * * /usr/local/bin/backup.sh', '* * * * 30 /usr/local/bin/backup.sh', '2h30 every night backup.sh'], 0, 'Les 5 champs cron sont : minute (0–59), heure (0–23), jour du mois, mois, jour de la semaine.'),
          dd(
            'Associe chaque mécanisme noyau ou d’automatisation Linux :',
            [
              ['Namespaces', 'Isolent l’arborescence PID, réseau et montage d’un conteneur'],
              ['Cgroups', 'Limitent CPU, mémoire et I/O disque d’un groupe de processus'],
              ['crontab -e', 'Édite les tâches récurrentes planifiées de l’utilisateur'],
              ['systemd timer', 'Alternative moderne à cron avec logs dans journalctl'],
            ],
            'Les conteneurs Linux ne sont rien d’autre que des processus isolés et bornés par le noyau !'
          ),
        ]
      ),
    ],
  },
  {
    id: 'll',
    name: 'Labo Linux',
    ic: '🐧',
    lv: [
      lesson(
        'Utilisateurs et droits',
        'Étape 1/3 : tu crées un compte et règles ses droits.',
        'useradd alice ; chown alice:equipe fichier ; chmod 750 fichier',
        [
          ['Admin', 70, 85],
          ['Alice', 300, 85, 'c'],
          ['Fichier', 530, 85],
        ],
        [
          [0, 1, 'useradd'],
          [1, 2, 'chmod'],
        ],
        [
          lab(
            'Commandes :',
            [
              ['Commande qui crée l’utilisateur alice', ['useradd alice', 'adduser alice'], '…'],
              ['Droits rwxr-x--- en octal', ['750'], 'nombre'],
              ['Commande qui change le propriétaire', ['chown'], 'commande'],
              ['Fichier des comptes locaux', ['/etc/passwd'], 'chemin'],
            ],
            'useradd crée le compte, 750 donne rwx au propriétaire et r-x au groupe, chown change le propriétaire, /etc/passwd liste les comptes.'
          ),
          tf('sudo permet d’exécuter une commande avec les droits de root.', true, 'Les autorisations sont définies dans /etc/sudoers.'),
          qcm(
            'Quelle commande permet à l’utilisateur courant de consulter ses droits et groupes ?',
            ['id', 'systemctl', 'ufw', 'df -h'],
            0,
            'id affiche UID, GID et la liste complète des groupes secondaires.'
          ),
          qcm(
            'Quel fichier contient les empreintes chiffrées des mots de passe locaux sous Linux ?',
            ['/etc/shadow', '/etc/hosts', '/etc/fstab', '/var/log/syslog'],
            0,
            '/etc/passwd reste lisible par tous ; les empreintes secrètes sont isolées dans /etc/shadow.'
          ),
          pa(
            'Créer un dossier partagé pour l’équipe « ops » :',
            ['Créer le groupe ops (groupadd ops)', 'Ajouter l’utilisateur au groupe (usermod -aG ops alice)', 'Appliquer le groupe propriétaire (chown :ops /srv/partage)', 'Attribuer les droits (chmod 770 /srv/partage)'],
            'On crée le groupe, on y ajoute les membres, puis on ajuste propriétaire et droits.'
          ),
        ]
      ),
      lesson(
        'Services et réseau',
        'Étape 2/3 : tu actives SSH et vérifies le réseau.',
        'systemctl start ssh ; ip a ; journalctl -u ssh',
        [
          ['Admin', 70, 85],
          ['ssh', 300, 85, 'c'],
          ['Réseau', 530, 85],
        ],
        [
          [0, 1, 'systemctl'],
          [1, 2, '22'],
        ],
        [
          lab(
            'Commandes :',
            [
              ['Démarrer le service ssh', ['systemctl start ssh', 'systemctl start sshd'], 'systemctl …'],
              ['Afficher les adresses IP', ['ip a', 'ip addr'], 'ip …'],
              ['Lire les journaux systemd', ['journalctl'], 'commande'],
              ['Port SSH', ['22'], 'nombre'],
            ],
            'systemctl start ssh démarre le service, ip a montre les IP, journalctl lit les journaux, SSH écoute sur le port 22.'
          ),
          pa('Mise en service :', ['Installer le paquet', 'Démarrer le service', 'Ouvrir le pare-feu', 'Tester la connexion', 'Consulter les journaux'], 'On installe, on démarre, on ouvre le pare-feu puis on teste.'),
          qcm(
            'Quelle commande active le démarrage automatique du service ssh au boot du serveur ?',
            ['systemctl enable ssh', 'systemctl kill ssh', 'ip route show', 'apt autoremove'],
            0,
            'enable active le lancement automatique au démarrage ; start le lance tout de suite.'
          ),
          tf(
            'La commande ufw allow 22/tcp ouvre le port SSH sur un serveur Ubuntu utilisant UFW.',
            true,
            'Toujours ouvrir le port SSH avant d’activer ufw enable pour ne pas s’enfermer dehors !'
          ),
          dd(
            'Associe chaque commande de diagnostic Linux :',
            [
              ['df -h', 'Espace disque disponible'],
              ['free -h', 'Mémoire RAM disponible'],
              ['ip route', 'Table de routage IP'],
              ['journalctl -u ssh -n 50', '50 dernières lignes de log SSH'],
            ],
            'Les commandes réflexes pour vérifier stockage, RAM, routage et services.'
          ),
        ]
      ),
      lesson(
        'Kernel, recherche de logs et stockage',
        'Étape 3/3 : tu inspectes le noyau, filtres des logs avec grep/pipes et libères de l’espace disque.',
        'uname -r · dmesg | grep -i eth · df -h · tar -czvf backup.tar.gz /etc',
        [
          ['Kernel (uname/dmesg)', 70, 85],
          ['grep / tail / pipe', 300, 85, 'c'],
          ['df / tar / fstab', 530, 85],
        ],
        [
          [0, 1, 'Filtrage'],
          [1, 2, 'Archivage'],
        ],
        [
          lab(
            'Commandes d’exploitation avancée :',
            [
              ['Commande qui affiche la version exacte du noyau Linux', ['uname -r'], 'uname …'],
              ['Commande qui filtre un motif texte dans un fichier ou flux', ['grep'], 'commande'],
              ['Commande qui affiche l’espace libre lisible des partitions montées', ['df -h'], 'df …'],
              ['Commande qui recherche des fichiers par nom dans une arborescence', ['find'], 'commande'],
            ],
            'uname -r lit la version kernel, grep filtre le texte, df -h vérifie l’espace disque et find cherche les fichiers.'
          ),
          qcm(
            'Quelle commande permet de suivre en temps réel les nouvelles erreurs ajoutées à /var/log/auth.log ?',
            ['tail -f /var/log/auth.log', 'mkdir /var/log', 'chmod 000 /var/log', 'uname -r'],
            0,
            'tail -f affiche la fin du fichier et reste ouvert pour montrer chaque nouvelle ligne dès qu’elle arrive.'
          ),
          tf(
            'La commande tar -czvf archive.tar.gz /etc crée une archive compressée du répertoire /etc.',
            true,
            'c = create (créer), z = gzip (compresser), v = verbose (afficher), f = file (fichier cible).'
          ),
          pa(
            'Diagnostiquer un serveur saturé à 100 % sur /var :',
            ['Constater la partition pleine avec df -h', 'Repérer le gros dossier avec du -sh /var/*', 'Filtrer ou archiver les vieux logs volumineux', 'Vérifier l’espace libéré avec df -h'],
            'df donne la vue globale des disques ; du mesure la taille de chaque dossier.'
          ),
          qcm(
            'Quelle commande permet de lister les modules (pilotes) actuellement chargés dans le Kernel Linux ?',
            ['lsmod', 'chmod 755', 'tar -xf', 'passwd'],
            0,
            'lsmod affiche la liste des modules noyau en mémoire ; modprobe permet d’en charger ou décharger proprement.'
          ),
        ]
      ),
    ],
  },
  {
    id: 'ctn',
    name: 'Conteneurs Linux & Windows',
    ic: '🐳',
    lv: [
      lesson(
        'Conteneurs sous Linux : Namespaces, cgroups & OCI',
        'Un conteneur Linux n’est pas une mini-machine virtuelle : c’est un processus isolé directement par le noyau Linux de l’hôte ! Les Namespaces (PID, NET, MNT, UTS, USER) cloisonnent ce qu’il voit, les cgroups limitent CPU/RAM, et OverlayFS empile des couches immuables.',
        'docker run · podman · Namespaces + cgroups + OverlayFS · Même noyau hôte',
        [
          ['Noyau Linux hôte', 90, 90, 'c'],
          ['Namespaces & cgroups', 300, 90],
          ['Conteneur Alpine/Debian', 520, 90],
        ],
        [
          [0, 1, 'Isole'],
          [1, 2, 'Exécute en ms'],
        ],
        [
          qcm(
            'Qu’est-ce qui rend le démarrage d’un conteneur Linux beaucoup plus rapide qu’une machine virtuelle classique ?',
            [
              'Il partage le noyau Linux de l’hôte au lieu de booter un second OS et un second noyau',
              'Il désactive complètement la RAM',
              'Il fonctionne uniquement sans réseau',
              'Il écrit les fichiers sur une disquette',
            ],
            0,
            'Un conteneur lance directement le processus utilisateur dans un Namespace isolé, en quelques millisecondes.'
          ),
          tf(
            'Sous Linux, les cgroups (Control Groups) servent à limiter la quantité de CPU, RAM et I/O consommée par un conteneur.',
            true,
            'Sans cgroups, un seul conteneur buggé pourrait saturer toute la mémoire de la machine hôte.'
          ),
          dd(
            'Associe chaque mécanisme du noyau Linux à son rôle dans un conteneur :',
            [
              ['PID Namespace', 'Isole la liste des processus vus par le conteneur'],
              ['NET Namespace', 'Fournit sa propre pile réseau, IP et table de routage'],
              ['cgroups', 'Plafonne CPU, RAM et bande passante disque'],
              ['OverlayFS', 'Empile les couches image en lecture seule + couche RW'],
            ],
            'La conteneurisation Linux repose nativement sur ces briques du Kernel.'
          ),
          qcm(
            'Quelle alternative open-source compatible Docker fonctionne sans démon central root (mode rootless) sous Linux ?',
            ['Podman', 'MSPaint', 'Active Directory', 'WSUS'],
            0,
            'Podman utilise les mêmes commandes (podman run/build) sans démon privilégié en arrière-plan.'
          ),
        ]
      ),
      lesson(
        'Conteneurs sous Windows : Process vs Hyper-V & WSL 2',
        'Windows Server et Windows 11 gèrent les conteneurs de deux façons complémentaires : les conteneurs Windows natifs (images Nano Server / Server Core en isolation Process ou Hyper-V), et les conteneurs Linux exécutés sur poste Windows via WSL 2 + Docker Desktop.',
        'Process Isolation · Hyper-V Isolation · WSL 2 (noyau Linux) · Nano Server',
        [
          ['Hôte Windows / WSL 2', 90, 90],
          ['Isolation Process / Hyper-V', 310, 90, 'c'],
          ['Conteneurs Win & Linux', 530, 90],
        ],
        [
          [0, 1, 'Choisit mode'],
          [1, 2, 'Noyau adapté'],
        ],
        [
          qcm(
            'Quelle différence majeure sépare « Process Isolation » et « Hyper-V Isolation » pour des conteneurs Windows ?',
            [
              'Hyper-V encapsule chaque conteneur dans un noyau Windows léger séparé, tolérant les écarts de version et renforçant l’isolation',
              'Process Isolation démarre Debian sur le port 25',
              'Hyper-V interdit tout trafic TCP',
              'Process Isolation ne fonctionne que sur macOS',
            ],
            0,
            'Process Isolation exige la même build de noyau Windows ; Hyper-V isole même le noyau dans une micro-VM.'
          ),
          tf(
            'Sous Windows 10/11, Docker Desktop utilise WSL 2 (un vrai noyau Linux léger) pour faire tourner les conteneurs Linux nativement.',
            true,
            'WSL 2 offre une compatibilité complète des appels système Linux tout en s’intégrant à Windows.'
          ),
          qcm(
            'Quelle image de base Windows est la plus légère pour conteneuriser une API .NET moderne sans interface graphique ?',
            ['Windows Nano Server', 'Windows 11 Pro complet ISO', 'Windows XP Service Pack 3', 'Windows Server avec Bureau complet'],
            0,
            'Nano Server est ultra-compacte (~300 Mo) et taillée pour les microservices headless.'
          ),
          pa(
            'Déployer des conteneurs sur un poste développeur Windows 11 :',
            [
              'Activer WSL 2 et la virtualisation matérielle',
              'Installer Docker Desktop / Rancher Desktop',
              'Choisir le backend Linux (WSL 2) ou Windows',
              'Lancer les conteneurs avec docker run',
            ],
            'WSL 2 sert de socle Linux léger ; le basculement vers des conteneurs Windows reste possible si besoin.'
          ),
        ]
      ),
      lesson(
        'Labo Conteneurs : Dockerfile, Volumes & Réseau',
        'Étape pratique : tu écris un Dockerfile propre (sans root), construis une image, relies un volume persistant et exposes un service sur un port TCP.',
        'docker build -t app:1.0 . · docker run -d -p 8080:80 -v data:/var/lib/data',
        [
          ['Dockerfile', 80, 90],
          ['Image (Registry)', 295, 90, 'c'],
          ['Conteneur + Volume', 525, 90],
        ],
        [
          [0, 1, 'docker build'],
          [1, 2, 'docker run -p -v'],
        ],
        [
          lab(
            'Atelier Conteneurs Docker / OCI :',
            [
              ['Commande pour construire une image depuis le Dockerfile courant', ['docker build'], 'docker …'],
              ['Option de docker run pour exécuter en arrière-plan (détaché)', ['-d', '--detach'], '-…'],
              ['Option pour mapper le port hôte vers le port du conteneur', ['-p', '--publish'], '-…'],
              ['Instruction Dockerfile pour quitter l’utilisateur root', ['user', 'USER'], 'INSTRUCTION'],
            ],
            'docker build construit l’image, -d détache le conteneur, -p mappe les ports, et USER bascule vers un compte non-root.'
          ),
          qcm(
            'Pourquoi monte-t-on un Volume (-v) sur un conteneur hébergeant une base de données ?',
            [
              'Parce que la couche d’écriture d’un conteneur est éphémère : sans volume, les données disparaissent à sa suppression',
              'Pour augmenter la fréquence du processeur',
              'Pour supprimer le certificat TLS',
              'Pour convertir un conteneur Linux en ISO Windows',
            ],
            0,
            'Un conteneur doit rester jetable ; les données durables vivent dans un volume persistant.'
          ),
          tf(
            'La commande « docker ps -a » permet de lister tous les conteneurs, y compris ceux qui sont arrêtés.',
            true,
            'Sans -a, docker ps n’affiche que les conteneurs actuellement en cours d’exécution.'
          ),
          qcm(
            'Quelle commande permet d’ouvrir un shell interactif dans un conteneur Linux déjà démarré nommé « web01 » ?',
            ['docker exec -it web01 sh', 'docker rmi web01', 'docker network prune', 'docker logout'],
            0,
            'exec -it lance une commande interactive (sh ou bash) à l’intérieur du Namespace du conteneur actif.'
          ),
        ]
      ),
    ],
  },
];
