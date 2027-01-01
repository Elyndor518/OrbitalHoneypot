import type { ModuleDef } from '../../types/quest';
import { dd, lab, lesson, pa, qcm, tf } from './helpers';

export const MICROSOFT_AND_PKI_MODULES: ModuleDef[] = [
  {
    id: 'ad',
    name: 'Active Directory : bases',
    ic: '🧊',
    lv: [
      lesson(
        'Active Directory expliqué simplement : le grand annuaire de l’entreprise',
        'Imagine une entreprise de 500 salariés : impossible d’aller taper à la main le compte de chacun sur 500 ordinateurs ! <b>Active Directory (AD DS)</b> est le grand répertoire central de Microsoft, comparable au bureau des badges d’un immeuble : il stocke tous les comptes utilisateurs, PC et groupes. Ce répertoire vit sur des serveurs appelés <b>contrôleurs de domaine (DC)</b>. Un <b>domaine</b> (ex. <code>corp.local</code>) regroupe une organisation, plusieurs domaines forment une <b>forêt</b>, et l’annuaire <b>DNS</b> joue le rôle de panneau indicateur pour que votre PC retrouve toujours le bon serveur.',
        'Le matin, Marie tape son mot de passe : son PC demande au DNS où se trouve le DC, puis le DC vérifie son badge.',
        [
          ['PC', 70, 85],
          ['DNS', 300, 35],
          ['DC', 300, 135, 'c'],
          ['Forêt', 530, 85, 'x'],
        ],
        [
          [0, 1, 'SRV'],
          [0, 2, 'Kerberos'],
          [2, 3, 'Domaine'],
        ],
        [
          qcm('Quel serveur héberge et distribue l’annuaire Active Directory ?', ['Contrôleur de domaine (DC)', 'Serveur DHCP', 'Serveur TFTP', 'Point d’accès Wi-Fi'], 0, 'Les contrôleurs de domaine (DC) détiennent la copie officielle de l’annuaire et valident les connexions des utilisateurs.'),
          tf('Active Directory a besoin du DNS pour fonctionner.', true, 'Sans DNS (annuaire d’adresses), les ordinateurs ne savent même pas sur quelle adresse IP contacter le contrôleur de domaine.'),
          dd(
            'Associe chaque terme Active Directory à son image simple :',
            [
              ['Domaine', 'Ensemble des comptes et PC d’une même entité (ex. corp.local)'],
              ['Forêt', 'Regroupement de plusieurs domaines liés ensemble'],
              ['DC', 'Serveur qui garde l’annuaire et valide les mots de passe'],
              ['OU', 'Dossier de classement (Compta, RH, Postes…)'],
            ],
            'La hiérarchie se lit du plus large au plus précis : Forêt > Domaine > OU > Objets.'
          ),
          qcm(
            'Quel enregistrement DNS un poste interroge-t-il en premier pour localiser un contrôleur de domaine ?',
            ['Un enregistrement SRV (_ldap._tcp.dc._msdcs…)', 'Un enregistrement MX', 'Un enregistrement PTR', 'Un enregistrement SPF'],
            0,
            'Les enregistrements SRV (« Service ») indiquent automatiquement l’adresse et le port des contrôleurs de domaine disponibles.'
          ),
          qcm(
            'Pour une personne débutante, quel avantage principal apporte Active Directory par rapport à des comptes créés séparément sur chaque PC ?',
            [
              'Un seul identifiant et mot de passe centralisé fonctionne sur n’importe quel poste et donne accès aux bons dossiers partagés',
              'Il supprime le besoin d’écran et de clavier',
              'Il remplace la carte réseau Ethernet',
              'Il interdit d’utiliser Internet',
            ],
            0,
            'En entreprise, si un salarié part, l’administrateur désactive un seul compte AD et tous ses accès se coupent immédiatement.'
          ),
        ]
      ),
      lesson(
        'Objets, OU et stratégies de groupe',
        'L’AD contient des <b>objets</b> : utilisateurs, ordinateurs, groupes. Les <b>OU</b> les organisent et reçoivent des <b>GPO</b> (mots de passe, scripts, restrictions) avec héritage. Les groupes de sécurité donnent des droits sur les ressources.',
        'GPO « Verrouillage 10 min » liée à l’OU Postes ; le groupe G_Compta a accès au partage Compta.',
        [
          ['corp.local', 300, 30, 'c'],
          ['OU Users', 110, 105],
          ['OU Postes', 300, 145],
          ['GPO', 490, 105, 'x'],
        ],
        [
          [0, 1, ''],
          [0, 2, ''],
          [2, 3, 'Lien'],
        ],
        [
          qcm('Que permet une GPO ?', ['Appliquer des paramètres à des utilisateurs ou ordinateurs', 'Router des paquets', 'Attribuer des IP', 'Chiffrer le Wi-Fi'], 0, 'Elle est liée à une OU, un site ou un domaine.'),
          tf('Une GPO s’applique à une OU et à ses sous-OU (héritage).', true, 'Sauf blocage d’héritage.'),
          lab(
            'Outils :',
            [
              ['Console de gestion des GPO (abrégé)', ['GPMC', 'gpmc.msc', 'Group Policy Management'], '…'],
              ['Console des utilisateurs et ordinateurs AD (abrégé)', ['ADUC', 'dsa.msc', 'Active Directory Users and Computers'], '…'],
            ],
            'GPMC pour les GPO, ADUC (dsa.msc) pour les objets.'
          ),
          qcm(
            'Selon l’ordre LSDOU, dans quel ordre les GPO s’appliquent-elles (la dernière gagne en cas de conflit) ?',
            ['Local → Site → Domaine → OU', 'OU → Domaine → Site → Local', 'Domaine → OU → Site → Local', 'Site → Local → OU → Domaine'],
            0,
            'LSDOU : Local, Site, Domaine, puis Unité d’Organisation (la plus proche de l’objet prévaut).'
          ),
        ]
      ),
      lesson(
        'Authentification : Kerberos, NTLM et LDAP',
        '<b>Kerberos</b> est l’authentification par défaut : le <b>KDC</b> (sur le DC) délivre un <b>TGT</b> puis des tickets de service ; le mot de passe ne circule pas. <b>NTLM</b> est l’ancien mécanisme. <b>LDAP</b> (389/636) interroge l’annuaire ; le <b>Catalogue global</b> (3268/3269) couvre la forêt. L’heure doit être synchronisée (tolérance 5 min).',
        'Un PC avec 8 minutes de décalage horaire : l’authentification Kerberos échoue.',
        [
          ['Client', 70, 85],
          ['KDC (DC)', 300, 85, 'c'],
          ['Serveur', 530, 85],
        ],
        [
          [0, 1, 'TGT'],
          [0, 2, 'Ticket'],
        ],
        [
          qcm('Quelle tolérance d’horloge par défaut pour Kerberos ?', ['5 minutes', '1 heure', '30 secondes', '24 heures'], 0, 'Au-delà, les tickets sont refusés.'),
          tf('Avec Kerberos, le mot de passe circule en clair vers le serveur.', false, 'Seuls des tickets chiffrés circulent.'),
          qcm('Quel port utilise LDAPS ?', ['636', '389', '88', '3389'], 0, '389 = LDAP, 636 = LDAPS, 88 = Kerberos.'),
        ]
      ),
    ],
  },
  {
    id: 'ex',
    name: 'Exchange : bases',
    ic: '📧',
    lv: [
      lesson(
        'La messagerie Exchange expliquée simplement',
        '<b>Exchange Server</b> est le grand centre de tri postal de l’entreprise pour les e-mails, les agendas et les contacts. Chaque salarié y possède sa boîte personnelle appelée <b>mailbox</b>, rangée dans de grandes bases de données. Exchange ne réinvente pas la liste des employés : il lit directement leurs comptes dans l’annuaire <b>Active Directory</b>. Aujourd’hui, beaucoup d’entreprises utilisent sa version hébergée dans le cloud Microsoft 365 : <b>Exchange Online</b>. À l’entrée vers Internet, un serveur garde-barrière nommé <b>Edge Transport</b> filtre spams et virus.',
        'Marie ouvre Outlook sur son PC : il se connecte automatiquement à sa mailbox gérée par Exchange et liée à son compte Active Directory.',
        [
          ['Outlook', 60, 85],
          ['Exchange', 300, 85, 'c'],
          ['AD', 540, 85],
        ],
        [
          [0, 1, 'MAPI/HTTP'],
          [1, 2, 'Annuaire'],
        ],
        [
          qcm('Où Exchange lit-il les comptes utilisateurs et leurs adresses ?', ['Active Directory', 'TFTP', 'DHCP', 'Google Drive'], 0, 'Chaque boîte aux lettres (mailbox) Exchange est obligatoirement rattachée à un compte dans Active Directory.'),
          tf('Exchange Online est la version Cloud (hébergée chez Microsoft 365) d’Exchange.', true, 'Oui : plus besoin d’entretenir les serveurs Exchange dans votre propre salle informatique.'),
          dd(
            'Associe chaque mot clé Exchange à sa définition simple :',
            [
              ['Mailbox', 'Boîte aux lettres et calendrier d’un employé'],
              ['Database', 'Fichier géant stockant des dizaines ou centaines de boîtes'],
              ['Edge Transport', 'Filtre anti-spam placé dans la zone tampon (DMZ)'],
              ['Exchange Online', 'Messagerie Exchange hébergée dans Microsoft 365'],
            ],
            'Ces quatre briques résument l’architecture complète de la messagerie Microsoft.'
          ),
          qcm(
            'Quel outil d’interface Web permet aux administrateurs de gérer boîtes mail et règles d’un serveur Exchange ?',
            ['EAC (Exchange Admin Center)', 'GPMC', 'WLC', 'ADUC'],
            0,
            'L’EAC (Exchange Admin Center) est le tableau de bord web officiel pour créer des boîtes ou régler les flux mail.'
          ),
          qcm(
            'Pourquoi les entreprises utilisent-elles un serveur spécialisé comme Exchange au lieu d’une simple boîte mail gratuite grand public ?',
            [
              'Pour gérer le nom de domaine @entreprise.fr, les agendas partagés, la sécurité anti-usurpation et la sauvegarde centrale',
              'Parce que les e-mails gratuits n’utilisent pas Internet',
              'Pour imprimer les messages automatiquement',
              'Pour remplacer le pare-feu réseau',
            ],
            0,
            'Une messagerie professionnelle centralise droits d’accès, délégations d’agendas, archivage légal et sécurité sur le domaine officiel.'
          ),
        ]
      ),
      lesson(
        'Flux de messagerie : SMTP, MX et connecteurs',
        'Courrier entrant : DNS <b>MX</b> → SMTP (port 25) → transport Exchange → mailbox. Les <b>connecteurs</b> d’envoi/réception définissent les routes du courrier ; les domaines acceptés indiquent ceux traités localement. <b>Autodiscover</b> configure automatiquement les clients.',
        'pierre@partner.com écrit à marie@corp.com : MX corp.com → Edge → EX01 → mailbox de Marie.',
        [
          ['Internet', 60, 85, 'x'],
          ['Edge', 215, 85],
          ['Exchange', 385, 85, 'c'],
          ['Mailbox', 540, 85],
        ],
        [
          [0, 1, 'SMTP 25'],
          [1, 2, 'SMTP'],
          [2, 3, 'Livraison'],
        ],
        [
          qcm('Quel enregistrement DNS désigne le serveur qui reçoit le courrier ?', ['MX', 'A', 'PTR', 'TXT'], 0, 'MX = Mail eXchanger.'),
          lab(
            'Flux :',
            [
              ['Port SMTP entre serveurs', ['25'], 'nombre'],
              ['Nom DNS de configuration automatique des clients', ['autodiscover'], '…'],
            ],
            'SMTP en 25 ; Autodiscover guide les clients.'
          ),
          tf('Un connecteur de réception définit comment Exchange accepte du courrier.', true, 'Les connecteurs encadrent les flux entrants et sortants.'),
          tf(
            'Sans domaine accepté (Accepted Domain) déclaré dans Exchange, le serveur refuse de livrer les mails reçus pour ce domaine.',
            true,
            'Exchange ne relaie ni ne distribue pour un domaine inconnu afin d’éviter d’être un relais ouvert.'
          ),
        ]
      ),
      lesson(
        'Clients : Outlook, OWA et protocoles',
        '<b>Outlook</b> utilise <b>MAPI/HTTP</b> (HTTPS) ; <b>OWA</b> est l’accès web ; <b>ActiveSync</b> sert aux mobiles ; <b>EWS</b> aux applications. Tous passent par le service d’accès clients, publié en HTTPS avec un certificat valide (SAN mail et autodiscover), souvent derrière un reverse proxy.',
        'mail.corp.com publié : OWA, ActiveSync et Outlook partagent le même nom et le même certificat.',
        [
          ['Outlook', 70, 35],
          ['OWA', 70, 85],
          ['Mobile', 70, 135],
          ['Exchange', 490, 85, 'c'],
        ],
        [
          [0, 3, 'MAPI/HTTP'],
          [1, 3, 'HTTPS'],
          [2, 3, 'ActiveSync'],
        ],
        [
          dd(
            'Associe :',
            [
              ['MAPI/HTTP', 'Protocole d’Outlook'],
              ['OWA', 'Accès web'],
              ['ActiveSync', 'Synchronisation mobile'],
              ['EWS', 'Services web pour applications'],
            ],
            'Chaque client a son protocole.'
          ),
          tf('Les clients Exchange se connectent en HTTPS avec un certificat valide.', true, 'Un certificat invalide provoque des alertes.'),
          qcm('Quel service configure automatiquement Outlook ?', ['Autodiscover', 'TFTP', 'NTP', 'DHCP'], 0, 'Il fournit serveurs et paramètres.'),
        ]
      ),
    ],
  },
  {
    id: 'aa',
    name: 'Active Directory : avancé',
    ic: '🛡️',
    lv: [
      lesson(
        'Sites et réplication',
        'Les <b>sites</b> AD décrivent la topologie physique (sous-réseaux IP). La réplication est <b>multi-maître</b> : intra-site rapide, inter-site planifiée via des liens de sites. Le <b>KCC</b> génère la topologie. Un client choisit un DC de son site grâce à son sous-réseau.',
        'Sites Lyon et Paris reliés par un lien de site répliqué toutes les 15 minutes.',
        [
          ['DC Lyon', 100, 85, 'c'],
          ['DC Paris', 500, 85, 'c'],
        ],
        [[0, 1, 'Lien de site 15 min']],
        [
          qcm('Quel composant génère automatiquement la topologie de réplication ?', ['KCC', 'DHCP', 'WSUS', 'NTP'], 0, 'Le Knowledge Consistency Checker.'),
          tf('La réplication AD est multi-maître.', true, 'Plusieurs DC acceptent les modifications.'),
          qcm('Que représente un site AD ?', ['Une topologie réseau (sous-réseaux IP)', 'Un site web', 'Une OU', 'Un groupe'], 0, 'Il sert à orienter clients et réplication.'),
          tf(
            'Par défaut, la réplication intra-site est déclenchée quasi immédiatement par notification de changement, contrairement à l’inter-site qui suit un planning.',
            true,
            'Intra-site ≈ 15 secondes ; inter-site compressé selon l’intervalle du lien (ex. 15–180 min).'
          ),
        ]
      ),
      lesson(
        'FSMO et Catalogue global',
        'Cinq rôles <b>FSMO</b> à instance unique : Schema master et Domain naming master (forêt) ; <b>PDC emulator</b>, RID master et Infrastructure master (domaine). Le <b>Catalogue global</b> contient une copie partielle de tous les objets de la forêt. Savoir transférer ou saisir un rôle fait partie du dépannage.',
        'Le PDC emulator est la source de temps du domaine.',
        [
          ['Schema', 70, 35],
          ['Naming', 70, 135],
          ['DC racine', 300, 85, 'c'],
          ['PDC / RID / Infra', 500, 85],
        ],
        [
          [0, 2, 'Forêt'],
          [1, 2, 'Forêt'],
          [2, 3, 'Domaine'],
        ],
        [
          dd(
            'Associe :',
            [
              ['PDC emulator', 'Source de temps'],
              ['RID master', 'Distribue les blocs de RID'],
              ['Schema master', 'Modifie le schéma'],
              ['Catalogue global', 'Recherches dans la forêt'],
            ],
            'Chaque rôle est porté par un DC.'
          ),
          tf('Les 5 rôles FSMO peuvent être hébergés par le même DC.', true, 'C’est courant dans les petites structures.'),
          qcm('Combien de rôles FSMO existe-t-il ?', ['5', '3', '7', '2'], 0, 'Deux de forêt et trois de domaine.'),
          qcm(
            'Quel rôle FSMO de forêt est unique et requis lors de l’ajout ou suppression d’un domaine dans la forêt ?',
            ['Domain Naming Master', 'RID Master', 'Infrastructure Master', 'PDC Emulator'],
            0,
            'Le Domain Naming Master garantit l’unicité des noms de domaines dans la forêt.'
          ),
        ]
      ),
      lesson(
        'Sécurité : LDAPS, tiers et corbeille',
        '<b>LDAPS</b> chiffre les requêtes avec un certificat de DC. Les approbations (trusts) lient domaines et forêts. Bonnes pratiques : modèle en <b>tiers</b> (comptes admin séparés pour DC, serveurs, postes), <b>LAPS</b>, audit, sauvegarde de l’état système et <b>corbeille AD</b>. Un <b>RODC</b> convient aux sites peu sûrs.',
        'Un admin supprime une OU par erreur : la corbeille AD restaure les objets.',
        [
          ['Tier 0 : DC', 300, 35, 'c'],
          ['Tier 1 : serveurs', 150, 100],
          ['Tier 2 : postes', 450, 100],
          ['RODC', 300, 150, 'x'],
        ],
        [
          [0, 1, ''],
          [0, 2, ''],
          [0, 3, 'Site distant'],
        ],
        [
          qcm('Quelle fonction restaure un objet AD supprimé ?', ['Corbeille AD', 'GPO', 'DHCP', 'Sites'], 0, 'Elle évite une restauration complète et préserve les attributs originaux.'),
          tf('LDAPS nécessite un certificat sur le contrôleur de domaine.', true, 'Sans certificat valide comportant le FQDN du DC, les connexions LDAPS (636) échouent.'),
          tf('Séparer les comptes d’administration selon le modèle en Tiers empêche qu’un piratage de poste bureautique expose les contrôleurs de domaine.', true, 'Un compte Tier 0 ne se connecte jamais sur un poste utilisateur (Tier 2).'),
        ]
      ),
      lesson(
        'Kerberos avancé : TGT, TGS, SPN et délégation',
        'Dans un domaine AD, l’authentification repose prioritairement sur <b>Kerberos</b> (port <b>88</b>) plutôt que le vieux NTLM. Le client obtient un <b>TGT</b> auprès du KDC (contrôleur de domaine), puis demande des tickets de service <b>TGS</b> identifiés par un <b>SPN</b> (Service Principal Name, ex. <i>HTTP/intranet.corp.local</i>). En architecture web + SQL, on privilégie la <b>délégation Kerberos contrainte</b> en vérifiant qu’aucun SPN n’est dupliqué.',
        'Une appli web échoue à ouvrir Kerberos → un SPN en double ou une dérive d’horloge > 5 minutes bloque l’émission du ticket TGS.',
        [
          ['Poste Client', 65, 85],
          ['KDC / DC (TGT → TGS)', 285, 85, 'c'],
          ['Serveur (SPN)', 525, 85],
        ],
        [
          [0, 1, 'AS-REQ / TGS-REQ'],
          [1, 2, 'Ticket chiffré + Horloge ≤ 5 min'],
        ],
        [
          qcm('Quel décalage maximal d’horloge tolère par défaut Kerberos entre un poste client et le contrôleur de domaine ?', ['5 minutes', '24 heures', '1 semaine', 'Aucun lien avec l’heure'], 0, 'C’est pourquoi la synchronisation NTP avec le PDC Emulator est vitale.'),
          tf('Un SPN (Service Principal Name) en double sur deux comptes différents peut faire retomber Kerberos vers NTLM ou casser l’authentification.', true, 'On vérifie et corrige les doublons avec setspn -X.'),
          dd(
            'Associe chaque notion d’authentification Kerberos :',
            [
              ['TGT', 'Ticket initial prouvant l’identité auprès du KDC'],
              ['TGS', 'Ticket spécifique délivré pour accéder à un service précis'],
              ['SPN', 'Identifiant unique d’un service (ex. MSSQLSvc/srv:1433)'],
              ['Délégation non contrainte', 'Risque critique à bannir car le serveur peut usurper le TGT client'],
            ],
            'Remplacer toute délégation non contrainte par une délégation contrainte ou basée sur la ressource.'
          ),
          qcm('Quelle commande vérifie la présence de SPN en double dans un domaine Active Directory ?', ['setspn -X', 'ipconfig /all', 'gpresult /r', 'netstat -an'], 0, 'setspn -X recherche tous les doublons dans la forêt.'),
        ]
      ),
      lesson(
        'GPO avancées : filtrage, loopback, GPP et dépannage',
        'Au-delà de l’ordre <b>LSDOU</b>, un administrateur maîtrise le <b>filtrage de sécurité</b> (n’appliquer la GPO qu’à un groupe tout en laissant <i>Authenticated Users</i> en lecture pour l’objet ordinateur !), le <b>filtrage WMI</b> (ex. Windows 11 uniquement) et le mode <b>Bouclage (Loopback Processing)</b> sur les serveurs RDS/kiosques. On préfère les <b>GPP (Préférences)</b> aux vieux scripts logon pour mapper lecteurs et imprimantes.',
        'Une GPO utilisateur appliquée sur un serveur RDS (kiosque) utilise le Loopback en mode Remplacement pour verrouiller la session.',
        [
          ['OU / Site (LSDOU)', 70, 85],
          ['Filtre Sécu + WMI', 290, 85, 'c'],
          ['gpresult /h + Loopback', 525, 85],
        ],
        [
          [0, 1, 'Ciblage fin'],
          [1, 2, 'Audit appliqué'],
        ],
        [
          qcm('Pour qu’une GPO filtrée sur un groupe utilisateur spécifique continue de s’appliquer correctement sous Windows moderne, quel droit de lecture minimal faut-il garder ?', ['Lecture sur « Authenticated Users » ou « Domain Computers » pour que le poste lise la GPO', 'Lecture sur Tout le monde + Invité', 'Désactiver DNS', 'Supprimer SYSVOL'], 0, 'Depuis le correctif MS16-072, l’ordinateur lui-même doit pouvoir lire l’objet GPO.'),
          tf('Le mode de traitement par bouclage (Loopback Processing) permet d’appliquer des paramètres Utilisateur en fonction de l’OU où se trouve l’ordinateur (utile sur RDS/VDI).', true, 'En mode Fusion ou Remplacement, les règles suivent la machine cible.'),
          qcm('Quelle commande génère un rapport HTML complet des GPO appliquées et bloquées sur un poste ?', ['gpresult /h rapport.html', 'dmesg -T', 'chmod 755', 'nslookup'], 0, 'gpresult /h détaille chaque GPO gagnante, son ordre et pourquoi certaines ont été filtrées.'),
          pa(
            'Diagnostiquer une nouvelle GPO qui ne s’applique pas sur un PC de test :',
            [
              'Vérifier que l’utilisateur ou le PC est bien dans l’OU liée',
              'Contrôler la réplication SYSVOL et la présence des droits de lecture Ordinateur/Authenticated Users',
              'Exécuter gpupdate /force sur le poste cible',
              'Analyser le détail avec gpresult /h diag.html',
            ],
            'Dans 90 % des cas, le problème vient d’un lien d’OU manquant, d’un filtre ou d’une réplication SYSVOL lente.'
          ),
        ]
      ),
      lesson(
        'Durcissement AD, gMSA, attaques Kerberoasting & détection',
        'Active Directory est la cible n°1 des attaquants : ils tentent le <b>Kerberoasting</b> (casser hors ligne un ticket TGS d’un compte de service avec SPN et mot de passe faible), le <b>Pass-the-Hash</b> ou le <b>DCSync</b>. Les parades clés : utiliser des <b>gMSA</b> (mots de passe aléatoires de 120 caractères tournant seuls), placer les admins dans le groupe <b>Protected Users</b>, limiter les droits de réplication et auditer les modifications sensibles.',
        'Remplacer les vieux comptes svc_sql par des gMSA élimine instantanément le risque de Kerberoasting par mot de passe faible.',
        [
          ['Protected Users + Tiering', 70, 85],
          ['Comptes gMSA (120 car.)', 300, 45, 'c'],
          ['Audit DCSync & SIEM', 525, 85],
        ],
        [
          [0, 1, 'Moindre privilège'],
          [1, 2, 'Anti-Kerberoasting'],
        ],
        [
          qcm('En quoi consiste une attaque par Kerberoasting sur Active Directory ?', ['Demander un ticket TGS pour un compte portant un SPN puis tenter de casser son mot de passe hors ligne', 'Débrancher le câble fibre du switch', 'Envoyer un mail sans objet', 'Remplir la corbeille Windows'], 0, 'Tout utilisateur authentifié du domaine peut demander un TGS : d’où l’importance de gMSA ou mots de passe très longs.'),
          tf('Ajouter un compte administrateur au groupe natif « Protected Users » empêche son utilisation en NTLM et bloque la mise en cache de ses identifiants en mémoire.', true, 'Cela réduit drastiquement le vol de hash ou de tickets en mémoire (Mimikatz).'),
          qcm('Quelle attaque abuse des droits de réplication AD pour se faire passer pour un contrôleur de domaine et extraire les empreintes de mots de passe ?', ['DCSync', 'ARP Poisoning', 'DNS Flush', 'Ping of Death'], 0, 'Seuls les véritables contrôleurs de domaine doivent posséder les droits Replicating Directory Changes.'),
          dd(
            'Associe chaque parade à la menace AD ciblée :',
            [
              ['gMSA', 'Neutralise le Kerberoasting par rotation automatique de mot de passe complexe'],
              ['Protected Users', 'Interdit NTLM et le stockage de clés en clair sur les postes'],
              ['Modèle en Tiers', 'Empêche qu’un admin Tier 0 expose ses secrets sur un PC Tier 2'],
              ['LAPS', 'Évite le Pass-the-Hash latéral via un mot de passe admin local partagé'],
            ],
            'Ces quatre mesures relèvent immédiatement le niveau de sécurité d’un annuaire AD.'
          ),
        ]
      ),
    ],
  },
  {
    id: 'ea',
    name: 'Exchange : avancé',
    ic: '📨',
    lv: [
      lesson(
        'DAG et haute disponibilité',
        'Un <b>DAG</b> regroupe jusqu’à 16 serveurs qui répliquent des copies de bases. Une copie est <b>active</b>, les autres <b>passives</b> ; en cas de panne, bascule automatique. Le <b>témoin</b> (witness) départage le quorum. Les clients passent par un nom d’espace de noms et un load balancer.',
        'DB1 active sur EX01, copie sur EX02 : si EX01 tombe, EX02 devient actif.',
        [
          ['EX01', 100, 45, 'c'],
          ['EX02', 500, 45, 'c'],
          ['Témoin', 300, 140, 'x'],
        ],
        [
          [0, 1, 'Réplication'],
          [0, 2, 'Quorum'],
          [1, 2, 'Quorum'],
        ],
        [
          qcm('Que fait un DAG ?', ['Réplique les bases pour la haute disponibilité', 'Filtre le spam', 'Chiffre les mails', 'Attribue les IP'], 0, 'Plusieurs copies de chaque base.'),
          tf('Une base est active sur plusieurs serveurs en même temps.', false, 'Une seule copie est active à la fois.'),
          qcm('Quel élément départage le quorum d’un DAG ?', ['Le témoin', 'Le MX', 'Une GPO', 'Un AP'], 0, 'Le serveur témoin (witness).'),
          pa(
            'Bascule automatique d’une base Exchange en DAG lors d’une panne :',
            ['Perte de battement réseau sur le serveur actif', 'Le cluster vérifie le quorum avec le témoin', 'La copie passive la plus à jour devient active', 'Les clients sont redirigés sans interruption majeure'],
            'Le failover cluster + réplication continue assurent la résilience des boîtes.'
          ),
        ]
      ),
      lesson(
        'Hybride et Exchange Online',
        'En <b>hybride</b>, Exchange sur site et <b>Exchange Online</b> cohabitent : le <b>HCW</b> crée connecteurs et fédération ; <b>Entra ID</b> reçoit les identités de l’AD par Entra Connect. Les boîtes migrent à chaud ; noms et certificats doivent être publics.',
        'Marie migrée vers le cloud garde la même adresse et son Outlook.',
        [
          ['Exchange sur site', 100, 85, 'c'],
          ['Microsoft 365', 500, 85],
          ['AD / Entra', 300, 140, 'x'],
        ],
        [
          [0, 1, 'Connecteurs'],
          [0, 2, 'Sync'],
          [2, 1, 'Sync'],
        ],
        [
          qcm('Quel outil synchronise l’AD vers Entra ID ?', ['Entra Connect (Azure AD Connect)', 'GCDS', 'DHCP', 'TFTP'], 0, 'Il copie les identités vers le cloud.'),
          tf('En hybride, les deux environnements partagent le même espace d’adressage mail.', true, 'Les utilisateurs gardent leur adresse.'),
          qcm('Quel assistant configure l’hybride ?', ['HCW', 'Server Manager', 'Disk Cleanup', 'Task Scheduler'], 0, 'Hybrid Configuration Wizard.'),
          tf(
            'La migration d’une boîte aux lettres vers Exchange Online en mode hybride nécessite la fermeture définitive du poste de l’utilisateur pendant toute la copie.',
            false,
            'La migration hybride s’effectue à chaud (onboarding) sans perte ni coupure prolongée.'
          ),
        ]
      ),
      lesson(
        'Sécurité mail : SPF, DKIM, DMARC',
        '<b>SPF</b> liste les serveurs autorisés à envoyer pour un domaine ; <b>DKIM</b> signe les messages ; <b>DMARC</b> impose la politique (none, quarantine, reject) et les rapports. Ce sont des enregistrements <b>TXT</b> du DNS. Le certificat Exchange (SAN : mail, autodiscover) protège HTTPS et SMTP TLS.',
        'v=spf1 ip4:203.0.113.10 -all ; DMARC p=reject.',
        [
          ['Expéditeur', 70, 85],
          ['DNS (TXT)', 300, 35, 'x'],
          ['Destinataire', 530, 85, 'c'],
        ],
        [
          [0, 2, 'Mail signé'],
          [2, 1, 'Vérifie SPF/DKIM/DMARC'],
        ],
        [
          dd(
            'Associe :',
            [
              ['SPF', 'Serveurs autorisés à envoyer'],
              ['DKIM', 'Signature cryptographique'],
              ['DMARC', 'Politique et rapports'],
              ['TXT', 'Type d’enregistrement DNS utilisé'],
            ],
            'Trois mécanismes complémentaires.'
          ),
          tf('DMARC peut demander de rejeter les mails qui échouent SPF et DKIM.', true, 'Avec p=reject, les serveurs destinataires bloquent les messages usurpant votre domaine.'),
          qcm('Quels noms figurent dans le SAN du certificat Exchange ?', ['mail et autodiscover', 'Le nom du switch', 'Le SSID', 'Le DN'], 0, 'Les noms utilisés par les clients Outlook, OWA et mobiles doivent tous figurer dans le SAN.'),
          qcm('Que signifie l’enregistrement « v=spf1 ip4:203.0.113.10 -all » ?', ['Seule l’IP 203.0.113.10 est autorisée à envoyer des e-mails pour ce domaine (rejet strict pour les autres)', 'Tous les serveurs du monde peuvent envoyer des mails pour ce domaine', 'Le port SMTP passe sur le port 443', 'Les messages sont chiffrés en IPsec'], 0, 'Le suffixe -all (HardFail) interdit toute autre source non listée.'),
        ]
      ),
      lesson(
        'Flux de messagerie : connecteurs, relais SMTP et règles de transport',
        'Dans Exchange (ou Exchange Online), les <b>connecteurs de réception</b> acceptent les mails internes (imprimantes/relais) ou externes (Internet port 25), tandis que les <b>connecteurs d’envoi</b> routent les messages sortants via MX ou un <b>Smart Host</b> (passerelle anti-spam). Les <b>règles de transport</b> inspectent sujet, expéditeur ou pièces jointes pour ajouter un bandeau d’alerte externe, rediriger ou bloquer avant livraison.',
        'Un copieur multifonction numérise en PDF et envoie via un relais SMTP interne restreint par IP uniquement vers les boîtes du domaine.',
        [
          ['Relais / Copieur / Internet', 65, 85],
          ['Connecteur + Règles Transport', 300, 85, 'c'],
          ['Boîtes / Smart Host', 530, 85],
        ],
        [
          [0, 1, 'SMTP 25 / 587'],
          [1, 2, 'Routage & Filtrage'],
        ],
        [
          qcm('Quel composant dirige tous les e-mails sortants d’Exchange vers une passerelle de filtrage anti-spam dédiée avant Internet ?', ['Un connecteur d’envoi configuré avec un Smart Host', 'Un disque DAG passif', 'Un serveur WINS', 'Le service Spouleur'], 0, 'Le Smart Host centralise inspection sortante, signature et mise en file.'),
          tf('Un relais SMTP interne destiné à des imprimantes ou automates doit être strictement restreint aux IP autorisées et empêcher le relais ouvert vers Internet.', true, 'Un relais ouvert (« open relay ») permet aux spammeurs d’inonder le monde entier depuis votre réputation IP !'),
          qcm('Que permet une règle de transport (Mail Flow Rule) dans Exchange ?', ['Appliquer automatiquement actions, bandeaux « Externe », signatures légales ou blocages selon le message', 'Formater les disques SAN', 'Créer des VLAN 802.1Q', 'Renommer la forêt AD'], 0, 'Les règles agissent en transit avant même que le message n’arrive dans la boîte.'),
          pa(
            'Trajet d’un e-mail entrant dans Exchange :',
            [
              'Résolution du champ MX DNS par le serveur émetteur',
              'Réception par le connecteur entrant et filtrage anti-spam / SPF / DKIM',
              'Évaluation des règles de transport',
              'Livraison dans la boîte aux lettres active du DAG ou d’Exchange Online',
            ],
            'Chaque étape laisse une trace consultable dans le suivi de messages (Message Trace).'
          ),
        ]
      ),
      lesson(
        'Protection anti-phishing : Defender for Office 365, ARC et quarantaine',
        'Au-delà des filtres classiques, <b>Defender for Office 365</b> analyse les liens au moment du clic (<b>Safe Links</b>), ouvre les pièces jointes douteuses en sandbox (<b>Safe Attachments</b>) et déjoue l’usurpation de dirigeants. Lorsqu’un message légitime transite par une liste de diffusion qui modifie l’en-tête, la chaîne cryptographique <b>ARC</b> (Authenticated Received Chain) préserve la preuve des vérifications initiales.',
        'Un utilisateur clique 4 heures après réception sur un lien devenu malveillant : Safe Links le bloque en direct au moment du clic !',
        [
          ['Mail Entrant', 65, 85],
          ['Safe Attachments / ARC', 290, 45, 'c'],
          ['Safe Links (au clic)', 290, 130],
          ['Quarantaine / Boîte', 530, 85],
        ],
        [
          [0, 1, 'Sandbox'],
          [0, 2, 'Réécriture URL'],
          [1, 3, 'Verdict propre'],
        ],
        [
          qcm('Quelle protection réanalyse une URL au moment exact où l’utilisateur clique dessus, même des heures après la réception du mail ?', ['Safe Links (Liens fiables)', 'PortFast', 'DHCP Snooping', 'DNS Round Robin'], 0, 'Les attaquants activent souvent la page piégée après passage des filtres initiaux.'),
          tf('Safe Attachments exécute les pièces jointes suspectes dans un environnement virtuel isolé (sandbox) avant de les délivrer.', true, 'Si un fichier tente de chiffrer ou contacter un C2, il est bloqué avant d’atteindre l’utilisateur.'),
          qcm('À quoi sert le protocole ARC (Authenticated Received Chain) dans la messagerie moderne ?', ['Conserver la signature et le résultat SPF/DKIM/DMARC initiaux lorsqu’un serveur intermédiaire légitime transfère le message', 'Chiffrer les disques SSD', 'Attribuer des licences Teams', 'Accélérer les requêtes LDAP'], 0, 'ARC évite les faux positifs DMARC dus aux listes de diffusion ou transferts automatiques.'),
          dd(
            'Associe chaque brique de défense messagerie :',
            [
              ['Safe Links', 'Vérifie la réputation de la cible au moment du clic'],
              ['Safe Attachments', 'Détonation en sandbox des pièces jointes inconnues'],
              ['ARC', 'Chaîne de confiance cryptographique à travers les relais légitimes'],
              ['Quarantaine', 'Isole les messages suspects pour validation admin/utilisateur'],
            ],
            'La défense en profondeur traite l’avant-livraison, la livraison et le post-clic.'
          ),
        ]
      ),
      lesson(
        'Conformité Purview : rétention, eDiscovery et boîtes partagées',
        'L’exploitation quotidienne d’Exchange inclut les <b>boîtes partagées</b> (<i>info@</i> ou <i>support@</i>, sans licence dédiée tant qu’elles restent sous 50 Go et bloquées en connexion directe), l’<b>archivage en ligne</b> automatique, ainsi que <b>Microsoft Purview</b> pour les stratégies de <b>rétention</b>, la <b>conservation pour litige (Litigation Hold)</b> et les recherches <b>eDiscovery</b> avec traçabilité d’audit.',
        'Lors d’un départ conflictuel, placer la boîte en Litigation Hold conserve chaque version même si l’utilisateur vide ses éléments supprimés.',
        [
          ['Boîtes & Partagées', 70, 85],
          ['Purview (Rétention / Hold)', 300, 85, 'c'],
          ['Archive & eDiscovery', 530, 85],
        ],
        [
          [0, 1, 'Conservation immuable'],
          [1, 2, 'Audit & Export légal'],
        ],
        [
          qcm('Quelle particularité de sécurité et de licence caractérise une boîte aux lettres partagée (Shared Mailbox) Exchange Online standard ?', ['Elle ne consomme pas de licence sous 50 Go si aucun utilisateur ne s’y connecte en direct (l’accès passe par délégation)', 'Elle est publique sans mot de passe sur Internet', 'Elle est effacée chaque nuit', 'Elle refuse tout e-mail externe'], 0, 'On bloque son compte sous-jacent et on accorde Full Access / Send As aux membres de l’équipe.'),
          tf('Activer le Litigation Hold (conservation pour litige) empêche la suppression définitive des e-mails même si l’utilisateur vide le dossier Éléments supprimés.', true, 'Les copies restent préservées dans un dossier caché Recoverable Items.'),
          qcm('Quelle différence existe entre l’autorisation « Send As » (Envoyer en tant que) et « Send on Behalf » (Envoyer de la part de) ?', ['Send As affiche uniquement l’adresse partagée, tandis que Send on Behalf mentionne « Jean de la part de Support »', 'Send As est interdit en HTTPS', 'Send on Behalf supprime les pièces jointes', 'Aucune différence'], 0, 'Une équipe support utilise généralement Send As pour une image uniforme vis-à-vis des clients.'),
          dd(
            'Associe chaque fonction de gouvernance Exchange :',
            [
              ['Boîte partagée', 'Boîte d’équipe (support@) accessible par délégation'],
              ['Litigation Hold', 'Gèle toute purge définitive lors d’un litige juridique'],
              ['Archive en ligne', 'Boîte secondaire libérant l’espace principal'],
              ['Message Trace', 'Journal montrant exactement ce qu’est devenu un mail envoyé/reçu'],
            ],
            'Message Trace est le premier réflexe dès qu’un utilisateur dit « je n’ai pas reçu le mail ».'
          ),
        ]
      ),
    ],
  },
  {
    id: 'al',
    name: 'Labo Active Directory',
    ic: '🔧',
    lv: [
      lesson(
        'Installer le domaine',
        'Étape 1/3 : tu promeus le premier DC : rôle AD DS, nouvelle forêt, DNS intégré.',
        'Install-ADDSForest -DomainName corp.local',
        [
          ['Serveur', 70, 85],
          ['AD DS', 300, 85, 'c'],
          ['DNS', 530, 85],
        ],
        [
          [0, 1, 'Promotion'],
          [1, 2, 'DNS'],
        ],
        [
          lab(
            'Installe la forêt :',
            [
              ['Rôle à installer (sigle)', ['AD DS'], 'sigle'],
              ['Cmdlet PowerShell de création de la forêt', ['Install-ADDSForest'], 'Install-…'],
              ['Port LDAP standard', ['389'], 'nombre'],
              ['Port LDAPS', ['636'], 'nombre'],
              ['Port du catalogue global', ['3268'], 'nombre'],
            ],
            'AD DS fournit l’annuaire, Install-ADDSForest crée la racine, LDAP utilise 389, LDAPS 636 et le Catalogue Global 3268.'
          ),
          qcm('Que doit faire le serveur avant la promotion en contrôleur de domaine ?', ['Avoir une IP fixe et un DNS cohérent', 'Être dans un VLAN voix', 'Installer Exchange', 'Désactiver l’heure'], 0, 'Un contrôleur de domaine ne doit jamais changer d’adresse IP par hasard via DHCP : il lui faut une IP statique.'),
          tf(
            'Lors d’une promotion en contrôleur de domaine, un mot de passe de restauration des services d’annuaire (DSRM) est exigé.',
            true,
            'Le mode DSRM sert de mode de secours hors ligne pour réparer la base NTDS si l’annuaire est endommagé.'
          ),
          qcm(
            'Quelle commande affiche l’état de réplication et la santé d’un contrôleur de domaine ?',
            ['dcdiag / repadmin', 'gpupdate /force', 'sfc /scannow', 'ipconfig /flushdns'],
            0,
            'dcdiag contrôle DNS, services et partages du DC, tandis que repadmin vérifie la synchronisation entre contrôleurs.'
          ),
          pa(
            'Déploiement d’un premier domaine AD DS :',
            ['Configurer IP fixe et DNS sur le serveur', 'Installer le rôle AD DS (Install-WindowsFeature)', 'Promouvoir en contrôleur de domaine (Install-ADDSForest)', 'Vérifier les zones DNS et enregistrements SRV'],
            'Toujours préparer réseau et nom d’hôte avant d’installer le rôle puis promouvoir.'
          ),
        ]
      ),
      lesson(
        'OU, utilisateurs et GPO',
        'Étape 2/3 : tu structures l’annuaire et appliques une stratégie de sécurité.',
        'OU Paris → utilisateurs → GPO de verrouillage d’écran.',
        [
          ['OU', 110, 85],
          ['Utilisateurs', 300, 85, 'c'],
          ['GPO', 500, 85, 'x'],
        ],
        [
          [0, 1, ''],
          [0, 2, 'Lien'],
        ],
        [
          lab(
            'Cmdlets et commandes :',
            [
              ['Cmdlet pour créer une OU', ['New-ADOrganizationalUnit'], 'New-AD…'],
              ['Cmdlet pour créer un utilisateur', ['New-ADUser'], 'New-AD…'],
              ['Commande qui applique les GPO immédiatement', ['gpupdate /force', 'gpupdate'], 'gpupdate …'],
            ],
            'New-ADOrganizationalUnit crée le dossier, New-ADUser crée le compte, gpupdate /force force la prise en compte des stratégies.'
          ),
          pa('Ordre :', ['Créer l’OU', 'Créer les utilisateurs', 'Créer la GPO', 'Lier la GPO à l’OU', 'Forcer gpupdate sur un poste'], 'On crée toujours l’architecture (OU et comptes) avant d’appliquer les règles (GPO).'),
          qcm(
            'Quelle commande vérifie quels rôles FSMO détient chaque contrôleur de domaine ?',
            ['netdom query fsmo', 'ping -t dc01', 'ipconfig /all', 'whoami /priv'],
            0,
            'netdom query fsmo liste instantanément lequel des DC détient chacun des 5 rôles critiques FSMO.'
          ),
          tf(
            'Pour sécuriser les mots de passe dans l’AD, il faut définir la stratégie de longueur et complexité dans une GPO liée au domaine (Default Domain Policy).',
            true,
            'Les règles de longueur/verrouillage de mots de passe s’appliquent au niveau du domaine entier (ou via PSO).'
          ),
          dd(
            'Associe chaque cmdlet AD :',
            [
              ['Get-ADUser', 'Lit les propriétés d’un compte'],
              ['New-ADGroup', 'Crée un groupe de sécurité ou distribution'],
              ['Add-ADGroupMember', 'Ajoute un membre à un groupe'],
              ['Move-ADObject', 'Déplace un objet vers une autre OU'],
            ],
            'Quatre cmdlets essentielles pour automatiser la gestion des comptes dans le module ActiveDirectory.'
          ),
        ]
      ),
      lesson(
        'Réplication, corbeille AD et diagnostic',
        'Étape 3/3 : tu actives la corbeille AD, surveilles la réplication multi-DC et dépannes Kerberos.',
        'repadmin /replsummary · dcdiag /test:dns · Enable-ADOptionalFeature Recycle Bin',
        [
          ['DC 01 (FSMO)', 70, 85, 'c'],
          ['Réplication (repadmin)', 300, 45],
          ['Corbeille AD', 300, 130],
          ['DC 02 (Site B)', 530, 85],
        ],
        [
          [0, 1, 'Sync'],
          [1, 3, 'KCC'],
          [0, 2, 'Restauration'],
        ],
        [
          lab(
            'Maintenance et diagnostic AD :',
            [
              ['Commande CLI qui résume l’état de réplication entre tous les DC', ['repadmin /replsummary', 'repadmin'], 'repadmin …'],
              ['Commande CLI de diagnostic complet d’un contrôleur de domaine', ['dcdiag'], 'dcdiag'],
              ['Port utilisé par Kerberos', ['88'], 'nombre'],
              ['Outil Microsoft de rotation automatique du mot de passe admin local', ['LAPS'], '4 lettres'],
            ],
            'repadmin surveille la synchronisation, dcdiag teste la santé du DC, Kerberos utilise le port 88 et LAPS sécurise les mots de passe locaux.'
          ),
          qcm(
            'Un objet OU entier a été supprimé par erreur il y a 10 minutes : quelle fonctionnalité permet de le restaurer avec tous ses utilisateurs sans redémarrer le DC ?',
            ['La Corbeille Active Directory (AD Recycle Bin)', 'Un simple ping', 'Le serveur DHCP', 'Le Gestionnaire des tâches'],
            0,
            'Une fois activée (opération irréversible), la corbeille AD conserve les attributs complets des objets supprimés.'
          ),
          tf(
            'Un décalage d’horloge supérieur à 5 minutes entre un poste et le contrôleur de domaine bloque l’authentification Kerberos.',
            true,
            'Kerberos horodate ses tickets pour empêcher un pirate de réutiliser un ancien message intercepté.'
          ),
          pa(
            'Diagnostiquer un échec d’ouverture de session sur un nouveau site distant :',
            ['Vérifier l’heure système (NTP / PDC Emulator)', 'Tester la résolution DNS SRV vers le DC', 'Contrôler la réplication avec repadmin /replsummary', 'Vérifier les journaux de sécurité du DC (verrouillage ou mot de passe)'],
            'Heure, DNS, réplication puis journaux d’audit forment la check-list de référence.'
          ),
        ]
      ),
    ],
  },
  {
    id: 'el',
    name: 'Labo Exchange',
    ic: '🔧',
    lv: [
      lesson(
        'Préparer l’AD et installer Exchange',
        'Étape 1/3 : tu prépares le schéma AD puis installes Exchange.',
        'Setup /PrepareSchema puis Setup /PrepareAD sur un DC.',
        [
          ['Setup', 70, 85],
          ['AD', 300, 85, 'c'],
          ['Exchange', 530, 85],
        ],
        [
          [0, 1, 'Schéma'],
          [1, 2, 'Install'],
        ],
        [
          lab(
            'Prépare l’AD :',
            [
              ['Option du Setup qui étend le schéma', ['/PrepareSchema', 'Setup /PrepareSchema', 'Setup.exe /PrepareSchema'], '/…'],
              ['Option qui prépare l’AD et l’organisation', ['/PrepareAD', 'Setup /PrepareAD', 'Setup.exe /PrepareAD'], '/…'],
              ['Groupe d’administration Exchange', ['Organization Management'], '…'],
            ],
            '/PrepareSchema ajoute les attributs mail dans l’AD, /PrepareAD crée les groupes et conteneurs Exchange ; Organization Management détient les droits d’administration.'
          ),
          tf('Le schéma AD est étendu avant l’installation du premier serveur Exchange.', true, 'Cette modification permet à Active Directory de stocker adresses e-mail, quotas et boîtes aux lettres.'),
          qcm(
            'Pourquoi doit-on préparer le schéma AD depuis un serveur membre du même site et domaine que le détenteur du Schema Master ?',
            ['Setup /PrepareSchema modifie la partition de schéma qui n’est éditable que via le Schema Master', 'Pour installer Chrome', 'Pour désactiver DNS', 'Pour vider les boîtes mail'],
            0,
            'Le Schema Master gère toutes les mises à jour structurelles de l’annuaire dans la forêt.'
          ),
          qcm(
            'Quel commutateur Exchange permet de préparer tous les domaines de la forêt ?',
            ['/PrepareAllDomains', '/Flushdns', '/Scannow', '/ForceGPO'],
            0,
            'Setup.exe /PrepareAllDomains prépare les permissions Exchange dans chaque domaine de la forêt.'
          ),
          pa(
            'Séquence d’installation d’Exchange Server :',
            ['Vérifier les prérequis (.NET, Visual C++, UCMA)', 'Préparer le schéma et l’AD (/PrepareSchema, /PrepareAD)', 'Lancer l’installation du rôle Mailbox', 'Configurer les répertoires virtuels et certificats'],
            'Prérequis → préparation AD → installation → publication des services.'
          ),
        ]
      ),
      lesson(
        'DNS, connecteurs et certificat',
        'Étape 2/3 : tu publies la messagerie : DNS, connecteur et certificat.',
        'MX → mail.corp.com ; Autodiscover ; certificat avec SAN mail et autodiscover.',
        [
          ['DNS', 70, 85],
          ['Exchange', 300, 85, 'c'],
          ['Internet', 530, 85, 'x'],
        ],
        [
          [0, 1, 'MX'],
          [1, 2, 'SMTP 25'],
        ],
        [
          lab(
            'Publie la messagerie :',
            [
              ['Enregistrement DNS du courrier entrant', ['MX'], 'type'],
              ['Port SMTP', ['25'], 'nombre'],
              ['Nom DNS d’auto-configuration', ['autodiscover'], '…'],
              ['Cmdlet pour importer un certificat', ['Import-ExchangeCertificate'], 'Import-…'],
            ],
            'MX indique où livrer les e-mails, SMTP utilise le port 25, autodiscover configure Outlook seul et Import-ExchangeCertificate charge le certificat.'
          ),
          tf('Le certificat doit contenir les noms utilisés par les clients dans son SAN.', true, 'Sinon Outlook et les navigateurs affichent une alerte rouge de certificat non valide.'),
          qcm(
            'Quelle cmdlet Exchange associe un certificat importé aux services IIS et SMTP ?',
            ['Enable-ExchangeCertificate', 'New-ADUser', 'Add-Computer', 'Get-ChildItem'],
            0,
            'Import-ExchangeCertificate importe le fichier PFX, puis Enable-ExchangeCertificate l’active sur IIS (OWA/MAPI) et SMTP.'
          ),
          dd(
            'Associe chaque cmdlet Exchange :',
            [
              ['New-SendConnector', 'Crée un connecteur d’envoi SMTP'],
              ['Get-ReceiveConnector', 'Liste les connecteurs de réception'],
              ['Get-MailboxDatabase', 'Vérifie l’état de montage des bases'],
              ['Test-Mailflow', 'Teste l’acheminement des messages'],
            ],
            'Les principales commandes de gestion et diagnostic dans Exchange Management Shell.'
          ),
          pa(
            'Mise en service de la messagerie externe :',
            ['Configurer les URL externes et Autodiscover', 'Installer et activer le certificat TLS (SAN)', 'Créer le connecteur d’envoi vers Internet (*)', 'Publier les enregistrements MX, SPF et DKIM'],
            'On prépare les services internes et le certificat avant d’ouvrir les flux DNS publics.'
          ),
        ]
      ),
      lesson(
        'Anti-usurpation (SPF, DKIM, DMARC) et files de transport',
        'Étape 3/3 : tu protèges la réputation du domaine avec SPF, DKIM et DMARC et surveilles les files d’attente SMTP.',
        'v=spf1 ip4:203.0.113.10 -all · Get-Queue · Get-MessageTrackingLog',
        [
          ['Serveur Exchange', 70, 85, 'c'],
          ['DNS TXT (SPF/DKIM)', 300, 45],
          ['Files SMTP (Get-Queue)', 300, 130],
          ['Destinataire', 530, 85],
        ],
        [
          [0, 1, 'Authentification'],
          [0, 2, 'Supervision'],
          [2, 3, 'Livraison'],
        ],
        [
          lab(
            'Authentification mail et supervision Exchange :',
            [
              ['Enregistrement TXT DNS qui liste les serveurs autorisés à émettre pour le domaine', ['SPF'], '3 lettres'],
              ['Mécanisme qui signe cryptographiquement chaque e-mail sortant', ['DKIM'], '4 lettres'],
              ['Politique DNS qui décide quoi faire si SPF et DKIM échouent', ['DMARC'], '5 lettres'],
              ['Cmdlet PowerShell qui affiche les files d’attente SMTP sur Exchange', ['Get-Queue'], 'Get-…'],
            ],
            'SPF valide l’émetteur, DKIM signe le contenu, DMARC impose la politique et Get-Queue repère les mails bloqués.'
          ),
          qcm(
            'Un utilisateur signale que son e-mail envoyé vers un partenaire n’est jamais arrivé : quelle cmdlet Exchange retrace tout le chemin du message ?',
            ['Get-MessageTrackingLog', 'ipconfig /renew', 'chmod 750', 'Install-ADDSForest'],
            0,
            'Get-MessageTrackingLog indique heure par heure si le message a été reçu, remis, différé ou rejeté avec le code d’erreur exact.'
          ),
          tf(
            'Dans un DAG Exchange, le contrôle régulier avec Test-ReplicationHealth permet de vérifier que les copies passives des bases sont bien synchronisées.',
            true,
            'Mieux vaut détecter une copie désynchronisée avant qu’une panne réelle du serveur actif ne survienne.'
          ),
        ]
      ),
    ],
  },
  {
    id: 'pk',
    name: 'PKI et certificats : bases',
    ic: '🔐',
    lv: [
      lesson(
        'La PKI expliquée simplement : passeports numériques et cadenas',
        'Quand tu vas sur le site de ta banque, comment être sûr qu’il ne s’agit pas d’un faux site pirate ? Grâce à un <b>certificat numérique (X.509)</b>, comparable à un passeport infalsifiable ! Il est signé par une autorité officielle reconnue par tous : l’<b>Autorité de Certification (CA)</b>, un peu comme une préfecture. La magie repose sur deux clés mathématiques liées : la <b>clé publique</b> (distribuée dans le certificat pour verrouiller les messages) et la <b>clé privée</b> (gardée absolument secrète sur le serveur pour déverrouiller). L’ensemble du système qui fabrique et vérifie ces passeports s’appelle une <b>PKI</b>.',
        'Ton navigateur ouvre banque.com : il vérifie le passeport (certificat) signé par une CA de confiance et active le cadenas chiffré HTTPS.',
        [
          ['Serveur', 70, 85],
          ['Certificat', 300, 85, 'c'],
          ['CA', 530, 85, 'x'],
        ],
        [
          [0, 1, 'Présente'],
          [1, 2, 'Signé par'],
        ],
        [
          qcm('Que contient un certificat numérique X.509 ?', ['Une clé publique liée à une identité, signée par une CA', 'La clé privée secrète du serveur', 'Un mot de passe en clair', 'Un numéro de VLAN'], 0, 'Le certificat est public : il montre l’identité du serveur et sa clé publique, mais la clé privée ne quitte jamais le serveur.'),
          tf('La clé privée associée à un certificat doit rester strictement secrète.', true, 'Quiconque vole la clé privée pourrait se faire passer pour le serveur officiel et déchiffrer le trafic.'),
          dd(
            'Associe chaque brique PKI à son image simple :',
            [
              ['Clé publique', 'Cadenas ouvert distribué à tout le monde'],
              ['Clé privée', 'Clé secrète unique gardée au coffre sur le serveur'],
              ['CA (Autorité)', 'Préfecture officielle qui signe et garantit le passeport'],
              ['Certificat', 'Passeport numérique reliant nom du site et clé publique'],
            ],
            'Cette paire clé publique / clé privée rend possible la confiance sur un réseau ouvert comme Internet.'
          ),
          qcm(
            'À quoi sert le chiffrement asymétrique lors d’une connexion HTTPS/TLS ?',
            ['Authentifier le serveur et négocier de façon sûre une clé de session rapide', 'Remplacer le protocole TCP', 'Supprimer le DNS', 'Attribuer automatiquement une adresse IP'],
            0,
            'Le certificat prouve d’abord à qui l’on parle, puis les deux machines conviennent d’une clé de session rapide pour chiffrer la suite.'
          ),
        ]
      ),
      lesson(
        'Architecture d’une PKI',
        'Architecture hiérarchique : <b>Root CA</b> (souvent hors ligne), CA intermédiaires ou émettrices, puis entités finales. La <b>chaîne de confiance</b> remonte jusqu’à la racine installée dans les magasins de confiance. La révocation se publie par <b>CRL</b> et <b>OCSP</b>, via les points <b>CDP</b> et <b>AIA</b>.',
        'Root CA hors ligne → Issuing CA en ligne → certificats serveurs et utilisateurs.',
        [
          ['Root CA', 300, 30, 'x'],
          ['Issuing CA', 300, 90, 'c'],
          ['Serveurs', 130, 148],
          ['Utilisateurs', 470, 148],
        ],
        [
          [0, 1, 'Signe'],
          [1, 2, 'Émet'],
          [1, 3, 'Émet'],
        ],
        [
          qcm('Pourquoi garder la Root CA hors ligne ?', ['Protéger la clé racine', 'Gagner en débit', 'Économiser des licences', 'Le DNS l’exige'], 0, 'Si la racine est compromise, toute la chaîne l’est.'),
          tf('Si la CA racine est compromise, toute la chaîne de confiance l’est.', true, 'D’où sa protection.'),
          dd(
            'Associe :',
            [
              ['CRL', 'Liste des certificats révoqués'],
              ['OCSP', 'Statut de révocation en ligne'],
              ['AIA', 'Où trouver le certificat de la CA'],
              ['CDP', 'Où trouver la CRL'],
            ],
            'Deux mécanismes de révocation, deux points de publication.'
          ),
          qcm(
            'Pourquoi insère-t-on une CA intermédiaire entre la Root CA et les certificats finaux ?',
            ['Pour pouvoir garder la Root CA hors ligne et compartimenter les émissions', 'Pour éviter d’utiliser le format X.509', 'Pour doubler la taille des clés DNS', 'Pour supprimer TLS'],
            0,
            'Si une CA intermédiaire est compromise, la Root CA peut la révoquer sans changer de racine.'
          ),
        ]
      ),
      lesson(
        'Cycle de vie : génération et renouvellement',
        'Génération : 1) paire de clés et <b>CSR</b> (avec CN et <b>SAN</b>) ; 2) la CA vérifie et signe ; 3) installation du certificat et de la chaîne ; 4) supervision de l’expiration et renouvellement ; 5) révocation en cas de compromission. Formats : PEM, DER, <b>PFX</b> (avec clé privée).',
        'Un certificat serveur de 1 an : alerte 30 jours avant l’expiration.',
        [
          ['Serveur', 70, 85],
          ['CA', 300, 85, 'x'],
          ['Certificat', 530, 85, 'c'],
        ],
        [
          [0, 1, 'CSR'],
          [1, 2, 'Signature'],
        ],
        [
          pa('Génération d’un certificat :', ['Générer clés et CSR', 'Soumettre à la CA', 'Signature par la CA', 'Installer certificat et chaîne', 'Superviser l’expiration'], 'La CSR ne contient jamais la clé privée.'),
          qcm('Quel format contient aussi la clé privée ?', ['PFX', 'CRT', 'CSR', 'DER public'], 0, 'PFX (PKCS#12) regroupe certificat, chaîne et clé privée protégée par mot de passe.'),
          tf('Une CSR contient la clé privée.', false, 'Elle contient uniquement la clé publique et l’identité demandée (CN, SAN) ; la clé privée reste sur votre serveur.'),
          qcm('Que doit-on obligatoirement indiquer dans l’extension SAN (Subject Alternative Name) d’un certificat web moderne ?', ['Tous les noms DNS exacts (ex. mail.corp.com, autodiscover.corp.com) utilisés pour joindre le service', 'Le mot de passe administrateur', 'L’adresse MAC de la carte réseau', 'La version de Windows'], 0, 'Les navigateurs modernes ignorent le champ CN seul et exigent la correspondance dans le SAN.'),
        ],
        'openssl req -new -newkey rsa:2048 -nodes -keyout srv.key -out srv.csr\nopenssl x509 -in srv.crt -noout -dates -subject'
      ),
    ],
  },
  {
    id: 'pa',
    name: 'PKI et certificats : avancé',
    ic: '🔏',
    lv: [
      lesson(
        'PKI Microsoft (AD CS)',
        '<b>AD CS</b> est la PKI Microsoft : CA racine et subordonnée, <b>modèles de certificats</b> avec droits d’inscription, <b>auto-enrollment</b> par GPO pour postes et utilisateurs, publication dans l’AD et CRL/AIA sur HTTP.',
        'Modèle « Serveur Web » : les serveurs du groupe obtiennent leur certificat automatiquement.',
        [
          ['Root CA', 300, 30, 'x'],
          ['Issuing CA', 300, 90, 'c'],
          ['GPO', 130, 148],
          ['Postes', 470, 148],
        ],
        [
          [0, 1, ''],
          [1, 2, 'Modèles'],
          [2, 3, 'Auto-enrollment'],
        ],
        [
          qcm('Quel objet définit contenu et droits d’un certificat AD CS ?', ['Modèle de certificat', 'GPO de fond d’écran', 'Zone DNS', 'DAG'], 0, 'Le template.'),
          tf('L’auto-enrollment se déploie par GPO.', true, 'Les postes demandent leur certificat seuls.'),
          qcm('Que signifie AD CS ?', ['Active Directory Certificate Services', 'Access Data Control System', 'Auto Domain Certificate Store', 'Active Directory Cloud Sync'], 0, 'Le rôle PKI de Windows Server.'),
          dd(
            'Associe chaque composant AD CS :',
            [
              ['Enterprise CA', 'Intégrée à l’AD, utilise des modèles et l’auto-enrollment'],
              ['Standalone CA', 'Autonome, souvent utilisée comme Root CA hors ligne'],
              ['Certificate Template', 'Modèle définissant durée, usage et droits'],
              ['AIA / CDP HTTP', 'URL accessibles aux clients pour chaîne et CRL'],
            ],
            'Une architecture Microsoft classique combine Root CA Standalone hors ligne et Issuing CA Enterprise.'
          ),
          tf(
            'Les points de publication CDP et AIA doivent être accessibles aux clients même s’ils ne sont pas connectés en LDAP.',
            true,
            'On privilégie des URL HTTP internes/externes en complément ou à la place de LDAP.'
          ),
        ]
      ),
      lesson(
        'TLS, mTLS, HSM et automatisation',
        'En <b>TLS</b>, le client vérifie le certificat du serveur (nom dans le SAN, chaîne, validité, révocation). En <b>mTLS</b>, le serveur vérifie aussi celui du client (ex. traversée Expressway, trunk SIP). Les clés sensibles se protègent dans un <b>HSM</b>. L’automatisation (<b>ACME</b>) et des durées de vie plus courtes sont la tendance.',
        'Trunk SIP TLS CUCM ↔ CUBE : chaque côté présente et vérifie un certificat.',
        [
          ['CUCM', 70, 85, 'c'],
          ['CUBE', 530, 85, 'c'],
        ],
        [[0, 1, 'mTLS']],
        [
          qcm('Que signifie mTLS ?', ['TLS mutuel : les deux côtés présentent un certificat', 'TLS multicast', 'Modèle TLS', 'TLS mobile'], 0, 'Authentification dans les deux sens.'),
          tf('Un HSM protège les clés privées sensibles.', true, 'Les clés ne sortent pas du boîtier.'),
          qcm('Quel protocole automatise l’obtention de certificats ?', ['ACME', 'DHCP', 'LDAP', 'SNMP'], 0, 'Utilisé par Let’s Encrypt.'),
          dd(
            'Associe chaque usage de certificat (EKU) :',
            [
              ['Server Authentication', 'Identifie un serveur HTTPS / TLS'],
              ['Client Authentication', 'Authentifie un poste ou utilisateur (mTLS, 802.1X)'],
              ['Code Signing', 'Signe scripts PowerShell ou binaires'],
              ['Smart Card Logon', 'Ouverture de session Windows par carte/jeton'],
            ],
            'L’EKU (Extended Key Usage) limite l’utilisation autorisée d’un certificat.'
          ),
          pa(
            'Vérifications d’un client lors du handshake TLS :',
            ['Vérifier que le nom du serveur figure dans le SAN', 'Remonter la chaîne jusqu’à une Root CA de confiance', 'Contrôler les dates de validité', 'Vérifier la non-révocation (OCSP / CRL)'],
            'Si une seule étape échoue, le navigateur ou client rejette la connexion.'
          ),
        ]
      ),
      lesson(
        'Révocation, transparence et écueils de chaîne',
        'Un certificat compromis avant sa date d’expiration doit être invalidé par <b>révocation</b> : soit via une liste téléchargée (<b>CRL</b> / Delta CRL), soit par requête temps réel (<b>OCSP</b> et <b>OCSP Stapling</b> où le serveur web joint lui-même la preuve OCSP signée). Sur Internet, les journaux publics <b>Certificate Transparency (CT)</b> recensent les certificats émis. Enfin, une <b>chaîne incomplète</b> (CA intermédiaire oubliée sur le serveur) provoque des erreurs silencieuses sur mobiles et API.',
        'Serveur web envoyant seulement son certificat feuille sans la CA intermédiaire : les PC passent parfois via cache, les smartphones rejettent !',
        [
          ['Client', 65, 85],
          ['Serveur (OCSP Staple)', 270, 45, 'c'],
          ['CA / OCSP Responder', 270, 130],
          ['Logs CT', 525, 85, 'x'],
        ],
        [
          [0, 1, 'Chaîne complète'],
          [1, 2, 'Statut signé'],
          [2, 3, 'Audit public'],
        ],
        [
          qcm(
            'Qu’apporte l’OCSP Stapling par rapport à une vérification OCSP classique effectuée par chaque client ?',
            [
              'Le serveur récupère lui-même la preuve OCSP signée par la CA et l’agraphe au handshake TLS, gagnant en vitesse et confidentialité',
              'Il supprime complètement l’usage de HTTPS',
              'Il désactive la vérification des dates',
              'Il transforme une clé privée en clé publique',
            ],
            0,
            'Avec l’OCSP Stapling, le navigateur n’a pas besoin de contacter la CA en direct et ne révèle pas à la CA quel site tu visites.'
          ),
          tf(
            'Oublier d’installer le certificat de la CA intermédiaire sur un serveur web peut faire échouer la validation TLS sur de nombreux clients même si le certificat final est valide.',
            true,
            'Le serveur doit toujours fournir son certificat feuille ET les certificats intermédiaires jusqu’à la racine connue du client.'
          ),
          qcm(
            'À quoi servent les journaux publics Certificate Transparency (CT) imposés par les navigateurs modernes ?',
            [
              'Permettre à tout propriétaire de domaine de repérer immédiatement si une CA a émis un certificat non autorisé pour son nom',
              'Publier les clés privées de tous les serveurs du monde',
              'Accélérer le routage BGP',
              'Remplacer Active Directory',
            ],
            0,
            'La transparence des certificats empêche une autorité compromise d’émettre secrètement un faux certificat pour un grand domaine.'
          ),
        ]
      ),
      lesson(
        'Formats PEM, DER, PKCS#12 (.pfx) et anatomie d’un CSR',
        'En pratique, on manipule différents encodages de certificats : <b>PEM</b> (texte Base64 lisible <i>-----BEGIN CERTIFICATE-----</i> courant sous Linux/Apache/Nginx), <b>DER</b> (binaire courant sous Windows/Java), et <b>PKCS#12 (.pfx / .p12)</b> qui empaquette certificat + chaîne + clé privée protégés par mot de passe. Toute demande part d’un <b>CSR</b> contenant clé publique, sujet et surtout l’extension <b>SAN (Subject Alternative Name)</b>.',
        'Convertir un .pfx reçu pour Windows vers un couple cert.pem + key.pem destiné à Nginx avec OpenSSL.',
        [
          ['Clé Privée + CSR (SAN)', 65, 85],
          ['CA Signataire', 290, 85, 'c'],
          ['PEM / DER / PKCS#12', 525, 85],
        ],
        [
          [0, 1, 'Signature sans envoyer la clé privée'],
          [1, 2, 'Formats d’export'],
        ],
        [
          qcm('Quel format de fichier contient à la fois le certificat ET sa clé privée protégés par mot de passe pour l’importer sur un serveur ?', ['PKCS#12 (.pfx / .p12)', '.csr', '.crl', '.txt'], 0, 'Attention : un .pfx contient la clé privée et doit être manipulé avec un contrôle d’accès strict !'),
          tf('Lors de la génération d’un CSR (Certificate Signing Request), la clé privée est envoyée à l’autorité de certification.', false, 'Jamais : seule la clé publique et la signature du CSR sont transmises à la CA ; la clé privée reste sur le serveur.'),
          qcm('Pourquoi l’extension SAN (Subject Alternative Name) est-elle obligatoire aujourd’hui dans les certificats TLS ?', ['Les navigateurs modernes ignorent le champ CN seul et exigent que tous les noms DNS/IP figurent dans le SAN', 'Elle remplace le chiffrement TLS', 'Elle supprime la date d’expiration', 'Elle permet de partager les clés privées publiquement'], 0, 'Un certificat sans SAN (même avec un CN correct) génère immédiatement une alerte navigateur.'),
          dd(
            'Associe chaque format ou fichier PKI :',
            [
              ['PEM (.pem / .crt)', 'Format texte Base64 encadré par BEGIN/END'],
              ['DER (.der / .cer)', 'Format binaire compact sans texte Base64'],
              ['PKCS#12 (.pfx / .p12)', 'Conteneur chiffré regroupant certificat, chaîne et clé privée'],
              ['CSR (.csr)', 'Demande de signature contenant identité, SAN et clé publique'],
            ],
            'OpenSSL convertit aisément entre ces différents formats.'
          ),
        ]
      ),
      lesson(
        'Automatisation du cycle de vie : ACME, SCEP, NDES et durée courte',
        'Avec des certificats valides 90 jours (voire bientôt 47 jours), le renouvellement manuel entraîne des pannes majeures. On automatise tout via <b>ACME</b> (Internet & interne), <b>Auto-Enrollment GPO</b> pour Windows AD, ou <b>SCEP / NDES</b> (et connecteurs PKCS) pour distribuer des certificats 802.1X/VPN sur smartphones et tablettes gérés par un MDM comme <b>Intune</b>.',
        'Un certificat Wi-Fi 802.1X est poussé silencieusement sur iOS/Android via Intune + NDES/SCEP sans intervention utilisateur.',
        [
          ['ACME (Serveurs Web)', 70, 45],
          ['NDES / SCEP (MDM)', 70, 130],
          ['Issuing CA', 310, 85, 'c'],
          ['Zéro panne d’expiration', 530, 85],
        ],
        [
          [0, 2, 'Défi HTTP-01 / DNS-01'],
          [1, 2, 'Profil MDM'],
          [2, 3, 'Renouvellement auto'],
        ],
        [
          qcm('Comment fonctionne le défi DNS-01 du protocole ACME pour prouver qu’on possède un domaine sans ouvrir un serveur web au public ?', ['En publiant automatiquement un enregistrement TXT _acme-challenge temporaire dans le DNS', 'En envoyant sa carte d’identité par courrier', 'En ouvrant le port Telnet 23', 'En désactivant le pare-feu'], 0, 'DNS-01 est idéal pour les certificats internes ou wildcard (*.corp.local).'),
          tf('Le couple NDES / SCEP permet à un MDM (Intune, Jamf) de délivrer automatiquement des certificats clients aux téléphones sans joindre ceux-ci à l’Active Directory.', true, 'Le téléphone prouve son enrôlement MDM pour recevoir son certificat 802.1X/VPN.'),
          qcm('Pourquoi l’industrie réduit-elle progressivement la durée de vie maximale des certificats TLS publics (398 j → 90 j / 47 j) ?', ['Limiter l’impact d’une clé compromise et obliger l’automatisation fiable des renouvellements', 'Empêcher l’usage de HTTPS sur mobile', 'Ralentir les navigateurs', 'Éviter d’utiliser un DNS'], 0, 'Une durée courte force des pipelines automatisés testés en continu.'),
          pa(
            'Renouvellement automatisé ACME sur un serveur web :',
            [
              'L’agent ACME détecte que le certificat approche de son seuil de renouvellement',
              'Il génère une nouvelle paire de clés et un CSR sur le serveur',
              'Il résout le défi (HTTP-01 ou DNS-01) demandé par la CA',
              'Il installe le nouveau certificat et recharge le service web sans coupure',
            ],
            'Zéro intervention humaine, zéro oubli de date d’expiration.'
          ),
        ]
      ),
      lesson(
        'Signature de code, horodatage TSA et transition post-quantique',
        'La PKI ne sert pas qu’au HTTPS : la <b>signature de code (Code Signing)</b> garantit qu’un exécutable ou script PowerShell n’a pas été altéré, et l’<b>horodatage (TSA)</b> prouve qu’il a été signé avant l’expiration du certificat. Demain, face aux ordinateurs quantiques (algorithme de Shor menaçant RSA et ECC), on prépare la <b>crypto-agilité</b> et les algorithmes <b>post-quantiques (ML-KEM / ML-DSA)</b>.',
        'Un script PowerShell signé avec horodatage TSA continue d’être approuvé par AppLocker même après l’expiration du certificat de signature.',
        [
          ['Binaire / Script', 65, 85],
          ['Code Signing + TSA', 300, 45, 'c'],
          ['Crypto-agilité (PQC)', 530, 85],
        ],
        [
          [0, 1, 'Intégrité & Date prouvée'],
          [1, 2, 'Résistance quantique'],
        ],
        [
          qcm('À quoi sert un serveur d’horodatage (TSA - Time Stamping Authority) lors de la signature d’un programme ou document ?', ['Prouver que la signature a été apposée quand le certificat était encore valide, même après son expiration', 'Synchroniser les heures des badges de cantine uniquement', 'Remplacer le protocole BGP', 'Supprimer la clé publique'], 0, 'Sans horodatage TSA, un binaire légitime serait rejeté dès que le certificat expire 1 ou 2 ans plus tard !'),
          tf('Les algorithmes asymétriques classiques RSA et ECC (courbes elliptiques) seront vulnérables face à un ordinateur quantique suffisamment puissant.', true, 'D’où l’adoption progressive des standards NIST post-quantiques comme ML-KEM et ML-DSA.'),
          qcm('Que désigne la « crypto-agilité » pour un architecte PKI ?', ['La capacité à changer rapidement algorithmes, longueurs de clés et autorités sans réécrire ni casser les applications', 'L’usage d’un mot de passe identique sur tous les serveurs', 'La suppression totale du chiffrement', 'L’ouverture du port 80 uniquement'], 0, 'Automatiser les PKI rend la migration vers le post-quantique beaucoup plus fluide.'),
          dd(
            'Associe chaque concept cryptographique avancé :',
            [
              ['Code Signing', 'Garantit l’origine et l’intégrité d’un logiciel ou script'],
              ['Horodatage TSA', 'Preuve cryptographique de date prolongeant la validité d’une signature'],
              ['ML-KEM / ML-DSA', 'Standards NIST de cryptographie post-quantique (réseaux euclidiens)'],
              ['Hardware Security Module', 'Coffre matériel inviolable protégeant la clé racine CA'],
            ],
            'Protéger la clé racine en HSM et préparer la crypto-agilité assurent la confiance sur 10+ ans.'
          ),
        ]
      ),
    ],
  },
  {
    id: 'pl',
    name: 'Labo PKI',
    ic: '🧪',
    lv: [
      lesson(
        'Monter une CA',
        'Étape 1/3 : tu prépares l’autorité de certification.',
        'Root CA hors ligne, issuing CA en ligne sur Windows Server.',
        [
          ['Root CA', 100, 85, 'x'],
          ['Issuing CA', 500, 85, 'c'],
        ],
        [[0, 1, 'Signe']],
        [
          lab(
            'Prépare la PKI :',
            [
              ['Rôle Windows pour une PKI (sigle)', ['AD CS'], 'sigle'],
              ['Type de CA gardée hors ligne', ['Root CA', 'Racine'], '…'],
              ['Début de la commande OpenSSL de CSR', ['openssl req -new', 'openssl req'], 'openssl …'],
            ],
            'AD CS est le rôle PKI Windows, la Root CA reste hors ligne dans un coffre, et openssl req -new génère la requête.'
          ),
          qcm('Quelle CA émet les certificats du quotidien ?', ['La CA émettrice (issuing)', 'La Root CA', 'Le DNS', 'Le DHCP'], 0, 'La racine ne signe que les autorités intermédiaires puis reste éteinte.'),
          tf(
            'La durée de validité des certificats de la CA racine est généralement beaucoup plus longue que celle des certificats serveurs finaux.',
            true,
            'Ex. 15–20 ans pour la Root CA, 5–10 ans pour l’Issuing CA, et 1 an ou 90 jours pour un certificat serveur.'
          ),
          dd(
            'Associe chaque extension de fichier PKI :',
            [
              ['.crt / .pem', 'Certificat public (souvent texte Base64)'],
              ['.key', 'Clé privée'],
              ['.csr', 'Requête de signature de certificat'],
              ['.crl', 'Liste de révocation'],
            ],
            'Savoir reconnaître les extensions évite d’envoyer par erreur une clé privée par e-mail !'
          ),
          pa(
            'Déploiement d’une PKI à deux niveaux :',
            ['Installer la Root CA hors ligne et générer son certificat racine', 'Installer l’Issuing CA et créer sa demande de certificat subordonné', 'Faire signer le certificat de l’Issuing CA par la Root CA', 'Publier le certificat racine via GPO dans les magasins de confiance', 'Éteindre et conserver en lieu sûr la Root CA'],
            'Une fois l’Issuing CA signée et la CRL générée, la Root CA reste éteinte jusqu’au renouvellement.'
          ),
        ]
      ),
      lesson(
        'Demander et installer un certificat',
        'Étape 2/3 : tu génères la demande, la fais signer et l’installes.',
        'CSR avec SAN srv.corp.com → signature → installation avec chaîne.',
        [
          ['Serveur', 70, 85],
          ['CA', 300, 85, 'x'],
          ['Certificat', 530, 85, 'c'],
        ],
        [
          [0, 1, 'CSR'],
          [1, 2, 'Signé'],
        ],
        [
          lab(
            'Complète :',
            [
              ['Fichier de demande de certificat', ['CSR'], 'sigle'],
              ['Extension qui liste les noms valides', ['SAN', 'subjectAltName'], '…'],
              ['Format avec clé privée', ['PFX', 'P12', 'PFX/P12'], '…'],
              ['Protocole de statut de révocation en ligne', ['OCSP'], 'sigle'],
            ],
            'CSR pour la demande, SAN pour les noms DNS valides, PFX pour transporter clé + certificat, et OCSP pour la vérification en ligne.'
          ),
          pa('Ordre :', ['Générer la CSR', 'Faire signer par la CA', 'Installer certificat et chaîne', 'Tester avec un client', 'Superviser l’expiration'], 'On vérifie toujours l’installation avec un client avant de clôturer le ticket.'),
          qcm(
            'Quelle commande OpenSSL vérifie en direct le certificat présenté par un serveur web sur le port 443 ?',
            ['openssl s_client -connect srv.corp.com:443', 'openssl genrsa', 'ipconfig /displaydns', 'netstat -an'],
            0,
            's_client affiche toute la chaîne envoyée par le serveur, les dates et les éventuelles erreurs TLS.'
          ),
          tf(
            'Depuis les navigateurs modernes, le champ Common Name (CN) seul suffit sans remplir le champ SAN (Subject Alternative Name).',
            false,
            'Les navigateurs modernes rejettent systématiquement un certificat TLS qui omet le nom DNS dans le champ SAN.'
          ),
          qcm(
            'En cas de vol suspecté de la clé privée d’un serveur, quelle action immédiate faut-il réaliser ?',
            ['Révoquer le certificat sur la CA et publier la CRL / OCSP', 'Renommer le fichier .crt', 'Redémarrer le switch', 'Attendre l’expiration naturelle'],
            0,
            'La révocation avertit immédiatement les clients de ne plus faire confiance à ce numéro de série.'
          ),
        ]
      ),
      lesson(
        'Conversions PFX/PEM, inspection et dépannage TLS',
        'Étape 3/3 : tu convertis un certificat Windows (PFX) pour un serveur Linux/Cisco (PEM), vérifies les dates et répares une chaîne cassée.',
        'openssl pkcs12 -in cert.pfx -out cert.pem · openssl x509 -in srv.crt -noout -text',
        [
          ['PFX (Windows/IIS)', 70, 85],
          ['OpenSSL', 300, 85, 'c'],
          ['PEM (Linux/Cisco)', 530, 85],
        ],
        [
          [0, 1, 'Conversion'],
          [1, 2, 'Cert + Clé + Chaîne'],
        ],
        [
          lab(
            'Outils OpenSSL et Windows PKI :',
            [
              ['Sous-commande OpenSSL pour lire ou convertir un fichier PFX/P12', ['pkcs12', 'openssl pkcs12'], 'openssl …'],
              ['Sous-commande OpenSSL pour inspecter le contenu d’un certificat X.509', ['x509', 'openssl x509'], 'openssl …'],
              ['Utilitaire Windows CLI qui vérifie CRL, magasin et chaîne PKI', ['certutil'], 'cert…'],
              ['Protocole automatisé d’obtention et renouvellement TLS (ex. Let’s Encrypt)', ['ACME'], '4 lettres'],
            ],
            'openssl pkcs12 manipule les PFX, openssl x509 lit les certificats, certutil dépanne AD CS sous Windows et ACME automatise les renouvellements.'
          ),
          qcm(
            'Un serveur affiche l’erreur « unable to get local issuer certificate » lors d’un test OpenSSL. Quelle est la cause la plus fréquente ?',
            ['La chaîne intermédiaire ou l’autorité racine de confiance manque côté serveur ou client', 'La bande passante Wi-Fi est trop faible', 'Le serveur DHCP est plein', 'L’adresse MAC a changé'],
            0,
            'Le client ne parvient pas à remonter la signature jusqu’à une Root CA qu’il connaît : il faut exporter et fournir le certificat intermédiaire.'
          ),
          tf(
            'La commande openssl x509 -in cert.crt -noout -dates permet de vérifier rapidement si un certificat est déjà expiré.',
            true,
            'Elle affiche notBefore et notAfter sans imprimer le gros bloc Base64.'
          ),
        ]
      ),
    ],
  },
];
