import type { ModuleDef } from '../../types/quest';
import { dd, lab, lesson, pa, qcm, tf } from './helpers';

export const DATABASE_MODULES: ModuleDef[] = [
  {
    id: 'dbb',
    name: 'Bases de données : bases',
    ic: '🗄️',
    lv: [
      lesson(
        'Le modèle relationnel : tables, clés et intégrité',
        'Une <b>base de données relationnelle (SGBDR)</b> range les informations dans des <b>tables</b> ressemblant à des classeurs intelligents (ex. <i>PostgreSQL, Oracle, MySQL, MariaDB, SQL Server, SQLite</i>). Chaque <b>ligne</b> (tuple) représente un objet (un client, une facture) et chaque <b>colonne</b> (attribut) décrit une propriété typée (nom, email, date). Une <b>clé primaire (PK)</b> identifie chaque ligne de façon unique, tandis qu’une <b>clé étrangère (FK)</b> relie une table à une autre pour éviter les doublons et garantir l’<b>intégrité référentielle</b>.',
        'La table COMMANDES pointe vers CLIENTS via id_client (FK) : impossible d’enregistrer une commande pour un client inexistant.',
        [
          ['Table CLIENTS', 70, 85, 'c'],
          ['PK: id_client', 225, 45],
          ['FK: id_client', 390, 125],
          ['Table COMMANDES', 545, 85],
        ],
        [
          [0, 1, 'Identifie'],
          [1, 2, 'Référence'],
          [2, 3, 'Relie'],
        ],
        [
          qcm(
            'Quel est le rôle principal d’une clé primaire (PRIMARY KEY) dans une table relationnelle ?',
            [
              'Identifier de façon unique et non nulle chaque ligne de la table',
              'Chiffrer automatiquement toute la base de données',
              'Supprimer les tables inutilisées chaque nuit',
              'Remplacer le mot de passe du serveur SQL',
            ],
            0,
            'Une clé primaire (PK) combine unicité (UNIQUE) et obligation de valeur (NOT NULL) pour retrouver sans ambiguïté un enregistrement.'
          ),
          qcm(
            'À quoi sert une clé étrangère (FOREIGN KEY) reliant COMMANDES à CLIENTS ?',
            [
              'Garantir qu’une commande référence toujours un client existant',
              'Accélérer la connexion Wi-Fi vers le serveur',
              'Stocker des images binaires dans le navigateur',
              'Fusionner automatiquement toutes les bases du réseau',
            ],
            0,
            'La clé étrangère assure l’intégrité référentielle : elle empêche les enregistrements « orphelins ».'
          ),
          tf(
            'Oracle Database, PostgreSQL, MySQL, MariaDB et SQL Server sont tous des SGBD relationnels utilisant le langage SQL.',
            true,
            'Exact : chacun possède ses spécificités (PL/SQL chez Oracle, T-SQL chez SQL Server, PL/pgSQL chez PostgreSQL), mais tous reposent sur SQL.'
          ),
          dd(
            'Associe chaque concept relationnel à sa définition :',
            [
              ['Table', 'Collection structurée de lignes et de colonnes'],
              ['Clé primaire (PK)', 'Identifiant unique et NOT NULL d’une ligne'],
              ['Clé étrangère (FK)', 'Référence pointant vers la PK d’une autre table'],
              ['Normalisation (3NF)', 'Organisation limitant les doublons et anomalies'],
            ],
            'Un schéma normalisé évite de recopier l’adresse d’un client dans chacune de ses 500 commandes.'
          ),
          pa(
            'Ordonne les étapes pour modéliser proprement une nouvelle base relationnelle :',
            ['Recenser les besoins métier', 'Identifier entités et relations', 'Définir PK, FK et contraintes', 'Normaliser en 3NF'],
            'On part toujours du besoin métier avant de créer les tables et leurs contraintes d’intégrité.'
          ),
          qcm(
            'Quel problème concret la normalisation (1NF → 3NF) permet-elle d’éviter ?',
            [
              'La redondance des données et les anomalies lors des mises à jour',
              'Le besoin de disques durs SSD',
              'L’utilisation d’un port réseau TCP',
              'La création de sauvegardes',
            ],
            0,
            'Si le nom d’un client est dupliqué dans 1 000 lignes, une simple faute de frappe à corriger risque de laisser des données incohérentes.'
          ),
        ]
      ),
      lesson(
        'Le langage SQL : DDL, DML, jointures et agrégations',
        'SQL se découpe en grandes familles : <b>DDL</b> pour la structure (<code>CREATE</code>, <code>ALTER</code>, <code>DROP</code>), <b>DML</b> pour les données (<code>SELECT</code>, <code>INSERT</code>, <code>UPDATE</code>, <code>DELETE</code>) et <b>DCL</b> pour les droits (<code>GRANT</code>, <code>REVOKE</code>). Pour croiser deux tables, on utilise des <b>jointures</b> : <code>INNER JOIN</code> ne garde que les correspondances présentes des deux côtés, tandis que <code>LEFT JOIN</code> conserve toutes les lignes de gauche même sans correspondance. <code>GROUP BY</code> et <code>HAVING</code> regroupent et filtrent des agrégats (<code>COUNT</code>, <code>SUM</code>, <code>AVG</code>).',
        'SELECT c.nom, COUNT(o.id) FROM clients c LEFT JOIN commandes o ON o.client_id = c.id GROUP BY c.nom;',
        [
          ['DDL (Structure)', 70, 85],
          ['DML (Données)', 225, 45, 'c'],
          ['JOIN (Croisement)', 390, 125],
          ['DCL (Droits)', 545, 85],
        ],
        [
          [0, 1, 'CREATE → INSERT'],
          [1, 2, 'SELECT / JOIN'],
          [2, 3, 'GRANT'],
        ],
        [
          qcm(
            'Quelle différence existe-t-il entre INNER JOIN et LEFT JOIN ?',
            [
              'LEFT JOIN garde toutes les lignes de la table de gauche même sans correspondance à droite',
              'INNER JOIN efface définitivement les doublons du disque',
              'LEFT JOIN ne fonctionne qu’avec Oracle',
              'INNER JOIN ignore toujours la clause ON',
            ],
            0,
            'Très utile pour lister tous les clients, y compris ceux qui n’ont encore passé aucune commande (colonnes de droite à NULL).'
          ),
          qcm(
            'Quelle clause SQL permet de filtrer le résultat d’un regroupement (ex. garder seulement les clients ayant plus de 5 commandes) ?',
            ['HAVING', 'WHERE', 'ORDER BY', 'DISTINCT'],
            0,
            'WHERE filtre les lignes individuelles avant le regroupement ; HAVING filtre les groupes créés par GROUP BY.'
          ),
          tf(
            'Écrire UPDATE clients SET actif = 0; sans clause WHERE met à jour toutes les lignes de la table.',
            true,
            'Oui ! C’est l’une des erreurs les plus célèbres en production : toujours vérifier sa clause WHERE (ou tester avec un SELECT avant).'
          ),
          dd(
            'Classe chaque commande SQL dans sa famille :',
            [
              ['CREATE TABLE', 'DDL (Data Definition Language)'],
              ['SELECT / UPDATE', 'DML (Data Manipulation Language)'],
              ['GRANT / REVOKE', 'DCL (Data Control Language)'],
              ['COMMIT / ROLLBACK', 'TCL (Transaction Control Language)'],
            ],
            'DDL définit les murs, DML manipule les meubles, DCL gère les clés et TCL valide les cartons.'
          ),
          qcm(
            'Pourquoi évite-t-on d’écrire SELECT * dans une application en production ?',
            [
              'Cela transfère des colonnes inutiles, consomme plus de RAM/réseau et casse si le schéma évolue',
              'SELECT * est interdit par la norme SQL',
              'Cela empêche toute jointure INNER JOIN',
              'Cela supprime automatiquement les index B-Tree',
            ],
            0,
            'Nommer explicitement les colonnes améliore les performances (et permet parfois un Index-Only Scan).'
          ),
          pa(
            'Ordonne l’exécution logique d’une requête SQL par le moteur :',
            ['FROM / JOIN', 'WHERE', 'GROUP BY / HAVING', 'SELECT', 'ORDER BY / LIMIT'],
            'Le moteur lit d’abord les tables, filtre les lignes, regroupe, projette les colonnes puis trie et limite la sortie.'
          ),
        ]
      ),
      lesson(
        'Transactions et propriétés ACID',
        'Quand tu fais un virement bancaire de 100 €, il faut débiter le compte A <b>et</b> créditer le compte B : impossible de ne faire que la moitié ! Une <b>transaction</b> regroupe plusieurs requêtes dans une unité indivisible encadrée par <code>BEGIN</code>, <code>COMMIT</code> (valide définitivement) ou <code>ROLLBACK</code> (annule tout). Les SGBDR garantissent les 4 propriétés <b>ACID</b> : <b>A</b>tomicité (tout ou rien), <b>C</b>ohérence (les règles d’intégrité restent vraies), <b>I</b>solation (les transactions simultanées ne se corrompent pas) et <b>D</b>urabilité (une fois validée, la donnée survit à une panne grâce au journal WAL / Redo Log).',
        'Sur Oracle, le Redo Log (et Undo) assure ACID ; sur PostgreSQL, c’est le journal WAL (Write-Ahead Log).',
        [
          ['BEGIN', 70, 85],
          ['Débit -100 €', 225, 45],
          ['Crédit +100 €', 390, 125],
          ['COMMIT / ROLLBACK', 545, 85, 'c'],
        ],
        [
          [0, 1, 'Atomique'],
          [1, 2, 'Isolé'],
          [2, 3, 'Durable (WAL)'],
        ],
        [
          qcm(
            'Que signifie le « A » de l’acronyme ACID ?',
            ['Atomicité (tout s’exécute ou rien ne s’applique)', 'Accélération automatique des disques', 'Anonymisation RGPD', 'Archivage annuel'],
            0,
            'En cas d’erreur à la moitié d’un virement, le moteur exécute un ROLLBACK pour revenir exactement à l’état initial.'
          ),
          qcm(
            'Comment un SGBDR garantit-il la Durabilité (D) même si le courant coupe juste après un COMMIT ?',
            [
              'En écrivant d’abord la modification dans un journal séquentiel sur disque (WAL / Redo Log)',
              'En stockant la table uniquement dans la RAM du navigateur',
              'En envoyant un email à l’administrateur',
              'En passant la base en lecture seule',
            ],
            0,
            'Au redémarrage, le moteur rejoue automatiquement les entrées validées du WAL (PostgreSQL) ou du Redo Log (Oracle).'
          ),
          tf(
            'ROLLBACK permet d’annuler toutes les opérations effectuées depuis le début de la transaction en cours (avant COMMIT).',
            true,
            'Exact : tant que COMMIT n’a pas été exécuté, aucune modification n’est rendue permanente.'
          ),
          dd(
            'Associe chaque lettre d’ACID à son effet concret :',
            [
              ['Atomicité', 'Tout réussit ensemble ou tout est annulé'],
              ['Cohérence', 'Contraintes PK/FK/CHECK respectées avant et après'],
              ['Isolation', 'Transactions concurrentes invisibles entre elles'],
              ['Durabilité', 'Données validées conservées malgré une panne'],
            ],
            'Les quatre garanties ACID font des SGBDR la référence pour la finance, la santé et les ERP.'
          ),
          qcm(
            'Quelle différence existe-t-il entre DELETE et TRUNCATE ?',
            [
              'DELETE supprime ligne par ligne avec WHERE (journalisé) ; TRUNCATE vide toute la table très vite',
              'TRUNCATE ne supprime que les colonnes numériques',
              'DELETE ne peut jamais être annulé même avant COMMIT',
              'Ils sont strictement identiques dans tous les SGBDR',
            ],
            0,
            'Attention : TRUNCATE est souvent un ordre DDL (auto-commit sur Oracle/MySQL) qui vide instantanément toute la table.'
          ),
          qcm(
            'Quel est le port TCP par défaut de PostgreSQL et d’Oracle Listener ?',
            ['5432 (PostgreSQL) et 1521 (Oracle)', '80 et 443', '22 et 3389', '3306 (Oracle) et 1433 (PostgreSQL)'],
            0,
            'À retenir : PostgreSQL 5432, Oracle 1521, MySQL/MariaDB 3306, SQL Server 1433.'
          ),
        ]
      ),
    ],
  },
  {
    id: 'dba',
    name: 'Bases de données : avancé',
    ic: '⚡',
    lv: [
      lesson(
        'Indexation, plans d’exécution & optimisation SQL',
        'Sans index, une recherche <code>WHERE email = ...</code> oblige le moteur à lire chaque page de la table : c’est un <b>Full Table Scan / Seq Scan</b> très lent sur des millions de lignes. Un <b>index B-Tree</b> maintient les clés triées pour retrouver une ligne en <code>O(log n)</code>. On dispose aussi d’index <b>GIN</b> (recherche plein texte / JSONB sur PostgreSQL), <b>Bitmap</b> (colonnes à faible cardinalité en Oracle Data Warehouse) ou <b>composites</b> (respecter l’ordre des colonnes à gauche !). On mesure toujours avant d’agir avec <code>EXPLAIN ANALYZE</code> (PostgreSQL) ou <code>EXPLAIN PLAN</code> / <code>AWR</code> (Oracle).',
        'Trop d’index ralentissent les INSERT/UPDATE/DELETE : chaque index doit justifier son coût en lecture.',
        [
          ['Requête SQL', 65, 85],
          ['EXPLAIN PLAN', 225, 45],
          ['Index B-Tree', 390, 125, 'c'],
          ['Index Scan rapide', 545, 85],
        ],
        [
          [0, 1, 'Analyse'],
          [1, 2, 'Optimise'],
          [2, 3, 'O(log n)'],
        ],
        [
          qcm(
            'Quel problème classique survient quand une application exécute 1 requête pour lister 100 commandes puis 100 requêtes supplémentaires pour lire chaque client ?',
            ['Le problème N+1', 'La fragmentation DHCP', 'Le split-brain DNS', 'Le double NAT'],
            0,
            'Une seule requête avec JOIN (ou IN) remplace 101 allers-retours réseau par 1 seul.'
          ),
          qcm(
            'Quelle commande permet de voir le coût réel d’exécution, le nombre de lignes lues et le type de parcours (Seq Scan vs Index Scan) sous PostgreSQL ?',
            ['EXPLAIN ANALYZE', 'SHOW TABLES', 'GRANT ALL', 'COMMIT WORK'],
            0,
            'EXPLAIN ANALYZE exécute réellement la requête et affiche les temps mesurés par nœud (attention sur UPDATE/DELETE : utiliser un ROLLBACK).'
          ),
          tf(
            'Ajouter un index B-Tree sur chaque colonne d’une table accélère toujours les INSERT et UPDATE.',
            false,
            'Faux ! Chaque écriture doit mettre à jour tous les index concernés, ce qui augmente la latence et l’espace disque.'
          ),
          dd(
            'Associe chaque type d’index à son meilleur usage :',
            [
              ['B-Tree', 'Recherches exactes (=), plages (<, >, BETWEEN) et ORDER BY'],
              ['GIN / Full-Text', 'Tableaux, documents JSONB et recherche de mots-clés'],
              ['Bitmap (Oracle)', 'Colonnes à peu de valeurs distinctes en analyse OLAP'],
              ['Index composite (a, b)', 'Filtrer efficacement sur a seul ou sur (a ET b)'],
            ],
            'Sur un index composite (a, b), la règle du préfixe gauche implique qu’une recherche uniquement sur b l’exploite peu.'
          ),
          qcm(
            'Qu’est-ce qu’un « Covering Index » (Index-Only Scan) ?',
            [
              'Un index contenant déjà toutes les colonnes demandées, évitant de relire la table principale',
              'Un index qui chiffre les sauvegardes sur bande',
              'Un index réservé au compte root',
              'Un index supprimé après redémarrage',
            ],
            0,
            'On peut ajouter des colonnes via INCLUDE (col) sous PostgreSQL/SQL Server pour éviter des accès disque supplémentaires.'
          ),
          pa(
            'Ordonne la démarche professionnelle pour optimiser une requête SQL lente :',
            ['Reproduire & mesurer avec EXPLAIN', 'Repérer Seq Scan / N+1 / tris disque', 'Créer l’index ciblé ou réécrire la requête', 'Re-mesurer et valider en charge'],
            'Ne jamais ajouter un index « au hasard » : toujours comparer le plan d’exécution avant et après.'
          ),
        ]
      ),
      lesson(
        'Architecture Oracle, MVCC & gestion de la concurrence',
        'En entreprise critique, <b>Oracle Database</b> distingue l’<b>Instance</b> (mémoire SGA/PGA + processus en RAM : DBWn, LGWR, SMON, PMON) de la <b>Base physique</b> (datafiles regroupés en <b>tablespaces</b>, control files, redo logs). Pour gérer des milliers d’utilisateurs simultanés sans bloquer les lecteurs, Oracle et PostgreSQL utilisent <b>MVCC</b> (Multi-Version Concurrency Control) : les lecteurs ne bloquent jamais les écrivains, et les écrivains ne bloquent pas les lecteurs. Un <b>deadlock</b> survient quand deux transactions se bloquent mutuellement en attente d’un verrou : le moteur détecte le cycle et annule automatiquement l’une des deux.',
        'Oracle propose PL/SQL (procédures/triggers côté serveur), RMAN (sauvegardes à chaud), Data Guard (PRA) et RAC (cluster actif-actif).',
        [
          ['SGA / PGA (RAM)', 65, 45],
          ['LGWR → Redo Log', 225, 125],
          ['Tablespaces', 390, 45, 'c'],
          ['RMAN / Data Guard', 545, 125],
        ],
        [
          [0, 1, 'Journalise'],
          [1, 2, 'Écrit'],
          [2, 3, 'Protège / PRA'],
        ],
        [
          qcm(
            'Sous Oracle Database, quel conteneur logique regroupe les fichiers de données physiques (datafiles) ?',
            ['Le Tablespace', 'Le VLAN', 'Le Bucket S3', 'Le Conteneur DNS'],
            0,
            'Les tables, index et segments sont stockés dans des tablespaces (ex. SYSTEM, SYSAUX, UNDO, USERS).'
          ),
          qcm(
            'Quel est le rôle principal du mécanisme MVCC dans PostgreSQL et Oracle ?',
            [
              'Permettre aux lectures de ne jamais bloquer les écritures (et inversement) grâce aux versions de lignes',
              'Supprimer les mots de passe des utilisateurs',
              'Transformer SQL en fichiers Excel',
              'Limiter la base à un seul utilisateur à la fois',
            ],
            0,
            'Chaque transaction lit un cliché cohérent des données valides au moment de son démarrage.'
          ),
          tf(
            'En cas de deadlock (interblocage) entre deux transactions SQL, les moteurs modernes détectent le cycle et annulent l’une des deux transactions.',
            true,
            'Oui : la victime reçoit une erreur (ex. ORA-00060 sur Oracle) et l’application doit proprement réessayer la transaction.'
          ),
          dd(
            'Associe chaque brique Oracle à sa fonction :',
            [
              ['RMAN', 'Outil officiel de sauvegarde/restauration et PITR'],
              ['Data Guard', 'Réplication temps réel vers une base de secours (PRA)'],
              ['PL/SQL', 'Langage procédural (procédures stockées, packages, triggers)'],
              ['Oracle RAC', 'Cluster permettant à plusieurs instances de monter la même base'],
            ],
            'RMAN + Data Guard forment le socle classique de continuité d’activité sous Oracle.'
          ),
          qcm(
            'Dans Oracle, que fait le processus d’arrière-plan LGWR (Log Writer) ?',
            [
              'Il écrit les entrées du Redo Log Buffer sur disque dès qu’une transaction fait COMMIT',
              'Il envoie les factures PDF aux clients',
              'Il attribue les adresses IP DHCP',
              'Il affiche les graphiques du navigateur',
            ],
            0,
            'Tant que LGWR n’a pas validé le flush sur le Redo Log disque, le COMMIT n’est pas confirmé au client.'
          ),
          qcm(
            'Pourquoi utilise-t-on un pool de connexions (ex. PgBouncer pour PostgreSQL) devant une base chargée ?',
            [
              'Pour réutiliser un nombre maîtrisé de connexions ouvertes et éviter d’épuiser la RAM du serveur',
              'Pour remplacer entièrement les index B-Tree',
              'Pour contourner les droits GRANT/REVOKE',
              'Pour supprimer le besoin de sauvegardes',
            ],
            0,
            'Ouvrir et fermer des milliers de connexions TCP/processus par seconde sature vite un SGBDR sans pool.'
          ),
        ]
      ),
      lesson(
        'Haute disponibilité, NoSQL, CAP & sauvegardes PITR',
        'Pour tenir la charge mondiale, on combine <b>réplication primaire/secondaire</b> (copies de lecture et bascule en panne), <b>partitionnement</b> (découper une énorme table par date/région) et <b>sharding</b> (répartir les données sur plusieurs serveurs). Les bases <b>NoSQL</b> complètent SQL : <i>MongoDB</i> (documents JSON), <i>Redis</i> (clé-valeur en mémoire ultra-rapide), <i>Cassandra</i> (colonnes larges massives) et <i>Neo4j</i> (graphes). Selon le <b>théorème CAP</b>, face à une coupure réseau (P), un système choisit entre Cohérence stricte (C) et Disponibilité (A). Enfin, une sauvegarde fiable vise un <b>RPO/RTO</b> clair grâce au <b>PITR</b> (restauration à la seconde précise) et des tests réguliers.',
        'Une sauvegarde jamais testée en restauration n’est qu’un espoir, pas une sécurité.',
        [
          ['Primaire (R/W)', 65, 85, 'c'],
          ['Réplicas (Read)', 225, 45],
          ['Cache Redis', 390, 125],
          ['PITR / Backup 3-2-1', 545, 85],
        ],
        [
          [0, 1, 'Réplication WAL'],
          [1, 2, 'Cache < 1 ms'],
          [2, 3, 'Sauvegarde immuable'],
        ],
        [
          qcm(
            'Quelle est la différence entre la réplication et le sharding ?',
            [
              'La réplication copie les mêmes données sur plusieurs nœuds ; le sharding découpe le jeu de données entre plusieurs serveurs',
              'Le sharding ne concerne que le Wi-Fi',
              'La réplication efface la base principale chaque soir',
              'Ils sont exactement synonymes',
            ],
            0,
            'Réplication = tolérance aux pannes et lectures plus rapides ; Sharding = capacité d’écriture et volume au-delà d’un seul serveur.'
          ),
          qcm(
            'Quelle base NoSQL est idéale comme cache en mémoire (< 1 ms) pour sessions, compteurs temps réel et verrous ?',
            ['Redis / Valkey', 'Oracle RAC', 'CSV local', 'SQLite sur disque dur'],
            0,
            'Redis garde les données en RAM (avec persistance optionnelle RDB/AOF) pour absorber des centaines de milliers de requêtes/s.'
          ),
          tf(
            'Le PITR (Point-In-Time Recovery) permet de restaurer une base exactement 10 secondes avant un DROP TABLE accidentel.',
            true,
            'Oui : on restaure la dernière sauvegarde complète puis on rejoue les journaux archivés (WAL / Archive Logs) jusqu’à l’instant exact voulu.'
          ),
          dd(
            'Associe chaque famille NoSQL à son cas d’usage phare :',
            [
              ['Document (MongoDB)', 'Catalogues produits ou objets JSON imbriqués'],
              ['Clé-Valeur (Redis)', 'Cache ultra-rapide, sessions et files de tâches'],
              ['Colonnes larges (Cassandra)', 'Ingestion IoT/logs massifs multi-régions'],
              ['Graphe (Neo4j)', 'Détection de fraude et relations profondes'],
            ],
            'On parle de « persistance polyglotte » lorsqu’une plateforme combine SQL et NoSQL selon chaque besoin.'
          ),
          qcm(
            'Dans le théorème CAP, en cas de partition réseau (P), quelles deux propriétés sont en arbitrage direct ?',
            ['Cohérence stricte (C) vs Disponibilité (A)', 'Sauvegarde vs Indexation', 'SQL vs HTML', 'RAM vs CPU'],
            0,
            'Soit le nœud isolé refuse d’écrire/lire pour garantir la cohérence (CP), soit il continue de répondre au risque d’être temporairement obsolète (AP).'
          ),
          qcm(
            'Que mesure le RPO (Recovery Point Objective) dans un plan de reprise ?',
            [
              'La perte maximale de données acceptable exprimée en temps (ex. 5 minutes)',
              'La taille maximale d’une colonne VARCHAR',
              'Le prix mensuel d’une licence Oracle',
              'Le nombre de tables autorisées',
            ],
            0,
            'RPO = combien de minutes de données on tolère de perdre ; RTO = combien de temps on a pour remettre le service en route.'
          ),
        ]
      ),
    ],
  },
  {
    id: 'dbl',
    name: 'Labo Bases de données',
    ic: '🧪',
    lv: [
      lesson(
        'Écrire une requête SQL avec jointure et transactions',
        'Étape 1/2 : complète les mots-clés SQL indispensables pour croiser deux tables sans perdre de client et protéger une mise à jour critique.',
        'Rappel : LEFT JOIN conserve la table de gauche, HAVING filtre les agrégats et BEGIN / ROLLBACK protège une modification.',
        [
          ['SELECT', 70, 85],
          ['LEFT JOIN', 225, 85, 'c'],
          ['HAVING', 390, 85],
          ['COMMIT / ROLLBACK', 545, 85],
        ],
        [
          [0, 1, 'Jointure'],
          [1, 2, 'Filtre groupe'],
          [2, 3, 'Transaction'],
        ],
        [
          lab(
            'Jointure & tri SQL :',
            [
              ['Type de jointure gardant tous les clients de gauche', ['LEFT JOIN', 'left join', 'LEFT OUTER JOIN'], 'ex: LEFT JOIN'],
              ['Mot-clé pour filtrer un groupe après GROUP BY', ['HAVING', 'having'], 'mot-clé'],
              ['Mot-clé pour trier du plus grand au plus petit', ['DESC', 'desc'], '4 lettres'],
            ],
            'LEFT JOIN garde tous les clients, HAVING filtre les agrégats et DESC trie par ordre décroissant.'
          ),
          lab(
            'Sécuriser une mise à jour SQL par transaction :',
            [
              ['Commande pour démarrer une transaction', ['BEGIN', 'BEGIN TRANSACTION', 'START TRANSACTION', 'begin'], 'mot-clé'],
              ['Commande pour annuler en cas d’erreur', ['ROLLBACK', 'rollback'], 'mot-clé'],
              ['Commande pour valider définitivement', ['COMMIT', 'commit'], 'mot-clé'],
            ],
            'Toujours encapsuler les UPDATE/DELETE sensibles en production dans BEGIN … COMMIT / ROLLBACK.'
          ),
          tf(
            'Pour filtrer les lignes où la colonne email est vide (absente), on doit écrire WHERE email IS NULL.',
            true,
            'Exact : la syntaxe = NULL est toujours fausse/inconnue en SQL.'
          ),
        ]
      ),
      lesson(
        'Diagnostic, indexation & administration Oracle / PostgreSQL',
        'Étape 2/2 : choisis les commandes exactes pour analyser une requête lente, créer un index B-Tree et mémoriser les ports réseau par défaut des SGBDR.',
        'Mesure toujours avec EXPLAIN ANALYZE avant de créer un index ciblé.',
        [
          ['EXPLAIN ANALYZE', 75, 85],
          ['CREATE INDEX', 235, 85, 'c'],
          ['5432 / 1521 / 3306', 405, 85],
          ['RMAN / WAL', 550, 85],
        ],
        [
          [0, 1, 'Diagnostic'],
          [1, 2, 'Connexion'],
          [2, 3, 'Sauvegarde'],
        ],
        [
          lab(
            'Administration & diagnostic d’une base de production :',
            [
              ['Commande PostgreSQL pour afficher le plan et les temps réels d’exécution', ['EXPLAIN ANALYZE', 'explain analyze'], '2 mots'],
              ['Instruction SQL pour créer un index nommé idx_email sur users(email)', ['CREATE INDEX idx_email ON users(email)', 'CREATE INDEX idx_email ON users (email)', 'CREATE INDEX idx_email ON users(email);'], 'CREATE INDEX ...'],
              ['Outil officiel Oracle de sauvegarde et restauration à chaud', ['RMAN', 'rman'], '4 lettres'],
            ],
            'EXPLAIN ANALYZE valide le gain réel de CREATE INDEX, et RMAN pilote les sauvegardes/PITR Oracle.'
          ),
          lab(
            'Ports réseau par défaut des principaux SGBDR :',
            [
              ['Port TCP par défaut de PostgreSQL', ['5432'], 'nombre'],
              ['Port TCP par défaut d’Oracle Listener', ['1521'], 'nombre'],
              ['Port TCP par défaut de MySQL / MariaDB', ['3306'], 'nombre'],
            ],
            'Mémorise ces 3 ports (plus SQL Server : 1433) : ils reviennent sans cesse en réseau et sécurité.'
          ),
          qcm(
            'Quelle bonne pratique protège efficacement une application contre les injections SQL (SQLi) ?',
            [
              'Utiliser des requêtes paramétrées (Prepared Statements)',
              'Concater les champs du formulaire dans la chaîne SQL',
              'Exposer le port 1521 directement sur Internet',
              'Donner les droits super-admin à l’utilisateur web',
            ],
            0,
            'Les requêtes paramétrées empêchent toute donnée saisie d’être interprétée comme une commande SQL.'
          ),
        ]
      ),
    ],
  },
];
