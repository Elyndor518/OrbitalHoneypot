import type { ModuleDef } from '../../types/quest';
import { dd, lab, lesson, pa, qcm, tf } from './helpers';

export const CLOUD_MODULES: ModuleDef[] = [
  {
    id: 'cb',
    name: 'Cloud : bases',
    ic: '☁️',
    lv: [
      lesson(
        'Le Cloud expliqué simplement : IaaS, PaaS, SaaS',
        'Imagine que tu aies besoin de te déplacer : acheter une voiture coûte cher et t’oblige à faire l’entretien (c’est l’<b>informatique sur site</b>). Le <b>Cloud computing</b>, c’est louer des ordinateurs géants par Internet à la minute, exactement comme l’électricité au compteur ! On distingue trois niveaux : <b>IaaS</b> (tu loues un serveur vide et tu installes le système toi-même, comme louer un appartement vide), <b>PaaS</b> (tout est prêt pour y déposer directement ton site ou programme, comme un atelier déjà équipé) et <b>SaaS</b> (un logiciel prêt à l’emploi dans ton navigateur, comme un taxi avec chauffeur).',
        'Un PC virtuel loué sur AWS/Azure = IaaS ; une plateforme prête pour héberger une appli = PaaS ; Gmail, Microsoft 365 ou Teams = SaaS.',
        [
          ['Sur site (On-Prem)', 60, 85, 'x'],
          ['IaaS', 225, 85],
          ['PaaS', 395, 85, 'c'],
          ['SaaS', 550, 85],
        ],
        [
          [0, 1, 'Virtualisation'],
          [1, 2, 'Runtime géré'],
          [2, 3, 'Service complet'],
        ],
        [
          qcm(
            'Pour un débutant, quelle image résume le mieux la différence entre un serveur acheté sur site et le Cloud computing ?',
            [
              'Acheter son propre générateur électrique vs brancher sa prise et ne payer que les kilowatts consommés',
              'Couper complètement Internet dans l’entreprise',
              'Stocker ses fichiers uniquement sur une clé USB',
              'Remplacer tous les écrans par des tablettes',
            ],
            0,
            'Le Cloud transforme un gros achat matériel fixe en location souple à la demande : tu augmentes ou réduis la puissance en quelques clics.'
          ),
          qcm(
            'Dans quel modèle Cloud le client gère-t-il le système d’exploitation, les correctifs et les applications, mais pas le matériel physique ?',
            ['IaaS (Infrastructure as a Service)', 'SaaS (Software as a Service)', 'On-Premises complet', 'DNS managé'],
            0,
            'En IaaS, le fournisseur s’occupe des bâtiments, câbles et serveurs physiques ; toi, tu choisis et entretiens ton Windows ou Linux virtuel.'
          ),
          tf(
            'Un logiciel utilisé directement dans le navigateur sans gérer ni les serveurs ni le système d’exploitation relève du modèle SaaS.',
            true,
            'Exact : Google Workspace, Microsoft 365 ou une messagerie web sont des services SaaS clés en main accessibles dès la connexion.'
          ),
          dd(
            'Associe chaque exemple au bon modèle de service Cloud :',
            [
              ['IaaS', 'Machine virtuelle EC2 / Compute Engine'],
              ['PaaS', 'Plateforme managée pour déployer une app'],
              ['SaaS', 'Messagerie ou CRM prêt à l’emploi'],
              ['Cloud Hybride', 'Interconnexion entre datacenter interne et cloud public'],
            ],
            'Plus on monte vers le SaaS, moins tu as de maintenance technique à assurer soi-même.'
          ),
          pa(
            'Classe du plus grand niveau de gestion côté client au plus automatisé :',
            ['Sur site (On-Premises)', 'IaaS', 'PaaS', 'SaaS'],
            'En On-Premises tu gères tout (même les pannes matérielles) ; en SaaS, tu ouvres simplement ton navigateur pour travailler.'
          ),
          qcm(
            'Quel avantage économique principal offre l’élasticité du Cloud public par rapport à l’achat de serveurs fixes ?',
            [
              'Adapter automatiquement la capacité aux pics de charge et ne payer que ce qui est consommé',
              'Supprimer le besoin d’adresse IP ou de DNS',
              'Garantir zéro coût même si les instances tournent 24 h/24',
              'Éviter toute sauvegarde ou sécurité',
            ],
            0,
            'Pendant les soldes ou la rentrée, tu ajoutes des machines en 2 minutes puis tu les éteins le soir pour stopper la facturation.'
          ),
        ]
      ),
      lesson(
        'Ton réseau privé et ton stockage dans le Cloud (VPC, Bloc, Objet)',
        'Même dans un Cloud partagé par des milliers d’entreprises, tes serveurs vivent dans une bulle privée appelée <b>VPC (Virtual Private Cloud)</b> : c’est ton propre quartier clôturé avec ses rues (sous-réseaux publics pour l’accueil, privés pour les coffres) et ses vigiles (<b>groupes de sécurité</b>). Pour ranger tes données, tu choisis entre le <b>stockage bloc</b> (le disque dur rapide branché à une machine), le <b>stockage fichier</b> (un dossier partagé entre collègues) et le <b>stockage objet</b> (de gigantesques boîtes appelées <b>buckets</b>, idéales pour photos, vidéos et sauvegardes sans limite de place).',
        'Un site web d’accueil va en sous-réseau public ; la base de données clients reste cachée en sous-réseau privé ; les factures PDF vont dans un bucket objet.',
        [
          ['Internet', 60, 85],
          ['VPC Public', 225, 45],
          ['VPC Privé', 395, 125, 'c'],
          ['Bucket Objet', 550, 85],
        ],
        [
          [0, 1, 'Load Balancer'],
          [1, 2, 'Sous-réseau privé'],
          [2, 3, 'HTTPS privé'],
        ],
        [
          qcm(
            'Quel type de stockage Cloud utilise des « buckets » accessibles par API HTTP/HTTPS pour stocker un volume quasi illimité de médias et sauvegardes ?',
            ['Le stockage objet (Object Storage)', 'Le disque RAM local temporaire', 'La clé USB virtuelle', 'Le registre Windows'],
            0,
            'Le stockage objet (Amazon S3, Google Cloud Storage, Azure Blob) range chaque fichier comme un objet doté d’une adresse web et répliqué automatiquement.'
          ),
          tf(
            'Un VPC permet de créer son propre réseau privé virtuel isolé chez un fournisseur de Cloud public.',
            true,
            'Oui : même si les serveurs physiques hébergent d’autres clients, ton VPC reste logiquement isolé avec tes propres règles réseau.'
          ),
          dd(
            'Associe chaque usage Cloud à son type de stockage adapté :',
            [
              ['Stockage Bloc', 'Disque système OS et base SQL d’une VM'],
              ['Stockage Objet', 'Archives, vidéos et sauvegardes (buckets)'],
              ['Stockage Fichier', 'Partage réseau NFS/SMB monté par plusieurs VM'],
              ['Sous-réseau privé', 'Héberge bases et serveurs sans IP publique'],
            ],
            'Disque rapide = Bloc ; dossiers partagés = Fichier ; archives géantes = Objet.'
          ),
          qcm(
            'Pourquoi place-t-on les bases de données dans un sous-réseau privé plutôt que public ?',
            [
              'Pour qu’elles ne soient pas exposées directement sur Internet',
              'Parce qu’un sous-réseau privé double la capacité du disque dur',
              'Parce que SQL ne fonctionne pas sur TCP/IP',
              'Pour éviter d’utiliser des mots de passe',
            ],
            0,
            'Comme un coffre-fort placé à l’arrière d’une banque plutôt que sur le trottoir, la base de données n’est joignable que par tes serveurs internes.'
          ),
          pa(
            'Flux sécurisé d’une requête web classique dans un VPC :',
            [
              'L’utilisateur contacte le Load Balancer en sous-réseau public',
              'Le pare-feu (Security Group) autorise uniquement HTTPS (443)',
              'Le trafic est relayé au serveur applicatif en sous-réseau privé',
              'L’application interroge la base de données isolée',
            ],
            'Chaque couche ne parle qu’à sa voisine autorisée : les pirates sur Internet ne touchent jamais directement la base.'
          ),
        ]
      ),
      lesson(
        'Régions, haute disponibilité et facturation claire',
        'Les grands fournisseurs (AWS, Azure, Google Cloud) répartissent leurs immenses centres de données dans plusieurs <b>Régions</b> du monde (ex. Paris, Francfort, Virginie). Chaque région contient plusieurs <b>Zones de Disponibilité (AZ)</b> : des bâtiments séparés alimentés par des réseaux électriques et fibres distincts. Ainsi, si un incendie ou une coupure frappe un bâtiment, tes applications continuent sans interruption sur la zone voisine ! Côté facture, on paie surtout le <b>calcul</b> (heures de serveur), le <b>stockage</b> (Go par mois) et les <b>sorties réseau</b> (trafic sortant vers Internet).',
        'Héberger son site en Europe (Paris) sur 2 Zones de Disponibilité protège à la fois contre une panne matérielle et respecte les lois européennes (RGPD).',
        [
          ['Région Europe', 300, 30, 'c'],
          ['Zone AZ-1 (Bât. A)', 110, 125],
          ['Zone AZ-2 (Bât. B)', 490, 125],
          ['Utilisateurs', 300, 150],
        ],
        [
          [0, 1, 'Réplication'],
          [0, 2, 'Réplication'],
          [3, 1, 'Trafic actif'],
          [3, 2, 'Secours auto'],
        ],
        [
          qcm(
            'Pourquoi choisit-on soigneusement la Région géographique (ex. France/Europe) où l’on crée ses ressources Cloud ?',
            [
              'Pour réduire la distance réseau (latence) pour les utilisateurs et respecter les règles locales comme le RGPD',
              'Parce que les serveurs en Europe ne consomment pas d’électricité',
              'Pour supprimer le chiffrement HTTPS',
              'Pour éviter d’avoir un compte administrateur',
            ],
            0,
            'Des données stockées près de vos clients répondent plus vite et restent soumises à la législation souhaitée.'
          ),
          tf(
            'Déployer une application sur deux Zones de Disponibilité (AZ) protège contre la panne complète d’un datacenter de la région.',
            true,
            'Chaque AZ possède sa propre alimentation électrique, climatisation et fibre réseau pour isoler les pannes.'
          ),
          dd(
            'Associe chaque poste de facturation Cloud à ce que tu paies réellement :',
            [
              ['Compute (Calcul)', 'Puissance CPU/RAM utilisée chaque seconde ou heure'],
              ['Storage (Stockage)', 'Volume de Go conservés dans tes disques ou buckets'],
              ['Egress (Sortie réseau)', 'Données envoyées depuis le Cloud vers Internet'],
              ['Arrêt des VM de test', 'Supprime le coût de calcul la nuit et le week-end'],
            ],
            'Éteindre une VM inutilisée ne supprime que le coût de calcul (le disque conservé reste facturé à petit prix).'
          ),
          qcm(
            'Que signifie le terme « Cloud Public » pour une personne néophyte ?',
            [
              'Des ressources hébergées sur les serveurs géants d’un fournisseur (AWS, Azure, GCP) où chaque client reste isolé',
              'Un site web où tout le monde peut lire vos mots de passe privés',
              'Un réseau Wi-Fi gratuit sans mot de passe dans un café',
              'Une sauvegarde stockée sur votre propre ordinateur portable',
            ],
            0,
            '« Public » signifie ouvert à la location pour toute entreprise ou particulier, mais vos données demeurent privées et isolées dans votre compte.'
          ),
        ]
      ),
    ],
  },
  {
    id: 'ca',
    name: 'Cloud : avancé',
    ic: '☁️',
    lv: [
      lesson(
        'Conteneurs, Kubernetes, Serverless et Multi-AZ',
        'Les <b>conteneurs</b> (Docker) empaquettent une application avec ses dépendances pour qu’elle démarre en quelques millisecondes partout. L’orchestrateur <b>Kubernetes</b> automatise leur déploiement, la montée en charge et l’auto-réparation sur un cluster de nœuds. En mode <b>Serverless</b> (FaaS), on déploie juste une fonction déclenchée par événement. Pour la tolérance aux pannes, on répartit les services sur plusieurs <b>Zones de Disponibilité (Multi-AZ)</b> voire plusieurs régions.',
        'Un pod Kubernetes tombe en panne : l’orchestrateur le relance aussitôt sur un autre nœud sain d’une autre AZ.',
        [
          ['Load Balancer', 60, 85],
          ['AZ 1 (K8s)', 270, 40, 'c'],
          ['AZ 2 (K8s)', 270, 130, 'c'],
          ['Serverless', 525, 85],
        ],
        [
          [0, 1, 'Pods actifs'],
          [0, 2, 'Bascule HA'],
          [1, 3, 'Événements'],
        ],
        [
          qcm(
            'Quel outil orchestre automatiquement le déploiement, la mise à l’échelle et le redémarrage de centaines de conteneurs sur un cluster ?',
            ['Kubernetes', 'WordPad', 'DHCP Snooping', 'Sysprep'],
            0,
            'Kubernetes maintient en permanence l’état désiré (nombre de réplicas, réseau, santé) des conteneurs et recrée un pod défaillant.'
          ),
          tf(
            'En architecture Serverless (FaaS), le code ne consomme du calcul que lorsqu’un événement ou une requête le déclenche.',
            true,
            'Aucun serveur permanent n’est facturé au repos avec des fonctions comme AWS Lambda ou Cloud Functions : idéal pour des traitements ponctuels.'
          ),
          dd(
            'Associe chaque concept Cloud avancé :',
            [
              ['Conteneur', 'Paquet léger partageant le noyau de l’hôte'],
              ['Zone de disponibilité (AZ)', 'Datacenter physiquement isolé dans une région'],
              ['Multi-Région', 'Résilience même en cas de sinistre géographique majeur'],
              ['Auto Scaling', 'Ajoute ou retire des instances selon la charge'],
            ],
            'La haute disponibilité Cloud repose sur la redondance multi-AZ et la mise à l’échelle dynamique.'
          ),
          pa(
            'Réaction de Kubernetes lorsqu’un nœud physique d’un cluster tombe en panne :',
            [
              'Le plan de contrôle détecte la perte du heartbeat du nœud',
              'Les pods concernés sont marqués défaillants',
              'L’ordonnanceur replanifie de nouveaux pods sur des nœuds sains',
              'Le Service Kubernetes redirige le trafic vers les nouveaux pods',
            ],
            'L’auto-guérison (self-healing) garantit la continuité de service sans intervention humaine en pleine nuit.'
          ),
          qcm(
            'Quelle différence majeure sépare un conteneur d’une machine virtuelle (VM) classique ?',
            [
              'Le conteneur partage le noyau de l’OS hôte et démarre beaucoup plus vite sans émuler un OS complet',
              'Le conteneur exige toujours deux cartes graphiques physiques',
              'Une VM ne peut jamais exécuter Linux',
              'Un conteneur ne peut pas communiquer sur TCP/IP',
            ],
            0,
            'Sans hyperviseur ni noyau invité dupliqué par instance, le conteneur pèse quelques dizaines de Mo au lieu de plusieurs Go.'
          ),
        ]
      ),
      lesson(
        'IaC (Terraform), IAM, FinOps et responsabilité partagée',
        'Plutôt que cliquer dans une console web, l’<b>Infrastructure as Code (IaC)</b> décrit réseaux, VM et clusters dans des fichiers versionnés (ex. <b>Terraform</b>) déployables de manière reproductible. Côté gouvernance, <b>IAM</b> applique le moindre privilège par rôles et clés temporaires. Le modèle de <b>responsabilité partagée</b> rappelle que l’hébergeur sécurise le datacenter (« sécurité DU cloud »), mais le client reste responsable de ses données et accès (« sécurité DANS le cloud »). Enfin, le <b>FinOps</b> maîtrise les coûts.',
        'Oublier un bucket S3 public est une erreur du client (sécurité DANS le cloud), pas du fournisseur.',
        [
          ['Code Terraform', 60, 85],
          ['Plan & Apply', 230, 85, 'c'],
          ['IAM & Rôles', 400, 45],
          ['Audit FinOps', 400, 130],
        ],
        [
          [0, 1, 'Déploiement Git'],
          [1, 2, 'Moindre privilège'],
          [1, 3, 'Budgets & Tags'],
        ],
        [
          qcm(
            'Dans le modèle de responsabilité partagée du Cloud public, qui est responsable de chiffrer les données sensibles et de configurer correctement les droits IAM des comptes ?',
            ['Le client (sécurité DANS le cloud)', 'Uniquement le fournisseur d’électricité', 'Uniquement le fournisseur Cloud sans action du client', 'Le navigateur web'],
            0,
            'Le fournisseur protège le matériel physique, les câbles et l’hyperviseur ; le client maîtrise ses données, identités et pare-feux.'
          ),
          tf(
            'L’Infrastructure as Code (IaC) permet de versionner et de recréer à l’identique une architecture Cloud complète depuis des fichiers texte.',
            true,
            'Terraform, OpenTofu ou Bicep éliminent les clics oubliés et les différences entre environnements de test et production.'
          ),
          dd(
            'Associe chaque pratique de gouvernance Cloud :',
            [
              ['Terraform / IaC', 'Décrit l’infrastructure en code reproductible'],
              ['IAM', 'Gère identités, rôles et politiques d’accès'],
              ['FinOps', 'Optimise et suit la dépense Cloud par projet'],
              ['Tags de ressources', 'Étiquettes (équipe, env) pour facturation et tri'],
            ],
            'Gouverner le Cloud évite à la fois les failles de configuration et les factures surprises.'
          ),
          qcm(
            'Quelle pratique FinOps réduit fortement la facture d’environnements de test ou développement dans le Cloud ?',
            [
              'Éteindre automatiquement les VM hors heures ouvrées et utiliser des instances réservées/Spot',
              'Laisser toutes les VM surdimensionnées allumées 24/7',
              'Supprimer tous les tags de facturation',
              'Tout copier dans 12 régions sans besoin',
            ],
            0,
            'Le dimensionnement juste (rightsizing) et l’arrêt programmé génèrent des économies immédiates sans nuire aux développeurs.'
          ),
          pa(
            'Cycle de déploiement propre avec Terraform (IaC) :',
            [
              'Écrire les ressources dans des fichiers déclaratifs (.tf)',
              'Exécuter terraform plan pour prévisualiser les changements',
              'Valider la revue de code sur Git',
              'Exécuter terraform apply pour déployer l’infrastructure',
            ],
            'Toujours relire le plan avant d’appliquer : cela évite une destruction accidentelle d’une base de données en production.'
          ),
        ]
      ),
      lesson(
        'Stratégies hybrides, observabilité et reprise d’activité (PRA Cloud)',
        'Les grandes organisations exploitent souvent un <b>Cloud Hybride</b> reliant leur datacenter interne au Cloud via un <b>VPN IPsec</b> ou une fibre privée dédiée (<b>Direct Connect / ExpressRoute</b>). Pour garantir le fonctionnement en continu, l’<b>observabilité</b> réunit métriques, journaux centralisés et traces distribuées. Enfin, on planifie deux objectifs chiffrés : le <b>RPO</b> (perte maximale de données tolérée, ex. 15 min entre sauvegardes) et le <b>RTO</b> (temps maximal pour redémarrer le service).',
        'RPO = 5 min et RTO = 15 min : réplication continue vers une seconde région Cloud prête à prendre le relais.',
        [
          ['Datacenter Interne', 65, 85],
          ['Lien Privé / VPN', 235, 85],
          ['Cloud Région 1', 405, 45, 'c'],
          ['Région Secours (PRA)', 405, 130],
        ],
        [
          [0, 1, 'Interconnexion'],
          [1, 2, 'Production'],
          [2, 3, 'Réplication RPO/RTO'],
        ],
        [
          qcm(
            'Que mesure le RPO (Recovery Point Objective) dans un plan de reprise d’activité Cloud ?',
            [
              'La quantité maximale de données qu’on accepte de perdre en remontant à la dernière sauvegarde valide',
              'Le prix mensuel d’un ordinateur portable',
              'Le nombre de caractères d’un mot de passe Wi-Fi',
              'La vitesse de rotation des ventilateurs du serveur',
            ],
            0,
            'Si les sauvegardes tournent toutes les heures, le RPO est d’au maximum 1 heure ; le RTO mesure le temps de remise en ligne.'
          ),
          tf(
            'Une liaison dédiée comme AWS Direct Connect ou Azure ExpressRoute contourne Internet public pour offrir un débit plus prévisible entre l’entreprise et le Cloud.',
            true,
            'Cette liaison privée réduit la variabilité de latence et répond souvent aux exigences réglementaires strictes.'
          ),
          dd(
            'Associe chaque pilier d’exploitation et de résilience Cloud :',
            [
              ['RTO', 'Durée maximale tolérée pour rétablir un service après panne'],
              ['RPO', 'Ancienneté maximale des données perdues lors d’un sinistre'],
              ['Observabilité', 'Combine métriques, logs centralisés et traces applicatives'],
              ['Cloud Hybride', 'Associe datacenter local et cloud public via lien sécurisé'],
            ],
            'RPO et RTO dictent la fréquence de sauvegarde et le niveau de réplication choisi.'
          ),
          qcm(
            'Pourquoi centralise-t-on les logs des conteneurs et VM éphémères dans un puits de logs Cloud ?',
            [
              'Parce qu’un conteneur redémarré ou supprimé perd son disque local éphémère avec ses journaux d’erreur',
              'Pour empêcher Kubernetes de redémarrer les pods',
              'Pour augmenter la facture de bande passante inutilement',
              'Parce que Linux ne génère aucun journal',
            ],
            0,
            'En architecture élastique, les instances apparaissent et disparaissent : les journaux doivent vivre en dehors d’elles.'
          ),
        ]
      ),
      lesson(
        'Réseau Cloud avancé : Transit Gateway, PrivateLink et WAF',
        'Quand une organisation passe de 1 à 50 VPC, le maillage direct devient ingérable : on interconnecte VPC et liens hybrides autour d’un routeur hub central (<b>Transit Gateway / Virtual WAN</b>). Pour consommer une API ou base SaaS sans jamais exposer le trafic sur Internet public, on utilise <b>PrivateLink / Private Endpoint</b>. En façade web, un <b>WAF</b> (Web Application Firewall) filtre injections SQL et bots devant le Load Balancer.',
        'Une appli dans VPC-App accède à la base du VPC-Data via PrivateLink : le trafic reste intégralement sur le backbone privé du fournisseur Cloud.',
        [
          ['Internet + WAF', 65, 85],
          ['Transit Gateway Hub', 290, 45, 'c'],
          ['VPC Prod ↔ VPC Data', 290, 130],
          ['PrivateLink Privé', 530, 85],
        ],
        [
          [0, 1, 'Filtrage HTTP/S'],
          [1, 2, 'Routage centralisé'],
          [2, 3, 'Zéro IP publique'],
        ],
        [
          qcm(
            'Quel service Cloud évite un maillage complexe entre dizaines de VPC en centralisant l’interconnexion sur un hub unique ?',
            ['Transit Gateway (ou Virtual WAN)', 'Un câble croisé USB', 'Le fichier /etc/hosts', 'Un relais TFTP'],
            0,
            'Le modèle Hub-and-Spoke simplifie le routage entre de nombreux VPC et les tunnels VPN/Direct Connect.'
          ),
          tf(
            'Un endpoint privé (PrivateLink / Private Endpoint) permet à un service interne d’atteindre un service PaaS ou SaaS sans passer par Internet public.',
            true,
            'Le service reçoit une IP privée directement à l’intérieur de votre sous-réseau.'
          ),
          dd(
            'Associe chaque brique réseau Cloud avancée :',
            [
              ['WAF (Web Application Firewall)', 'Bloque SQLi, XSS et bots au niveau HTTP/HTTPS (L7)'],
              ['Transit Gateway', 'Hub central reliant des dizaines de VPC et liens hybrides'],
              ['PrivateLink', 'Connecte deux VPC ou un service PaaS sur IP privée uniquement'],
              ['Protection DDoS', 'Absorbe les attaques volumétriques avant qu’elles n’atteignent l’appli'],
            ],
            'WAF protège la couche applicative tandis que Transit Gateway et PrivateLink isolent le trafic interne.'
          ),
          qcm(
            'Pourquoi place-t-on souvent le WAF devant le CDN ou l’Application Load Balancer ?',
            [
              'Pour bloquer les requêtes malveillantes à la périphérie du Cloud avant qu’elles ne consomment le calcul de vos serveurs',
              'Pour supprimer les certificats TLS',
              'Pour désactiver DNS',
              'Pour ouvrir le port 22 à tous',
            ],
            0,
            'Filtrer en bordure économise CPU, bande passante et protège contre les pics applicatifs.'
          ),
        ]
      ),
      lesson(
        'Bases managées, CDN Edge et architectures événementielles',
        'Au lieu d’installer manuellement PostgreSQL ou Redis sur une VM, le Cloud propose des <b>bases de données managées</b> (sauvegardes continues, réplicas de lecture, bascule Multi-AZ automatique). Pour servir les utilisateurs mondiaux vite, un <b>CDN</b> met les médias en cache en périphérie (Edge). Enfin, les architectures modernes découplent les microservices grâce aux <b>files de messages (Queues)</b> et bus d’événements.',
        'Lors d’un pic de commandes, le site web dépose chaque commande dans une file SQS/Service Bus : les serveurs traitent le flux à leur rythme sans tomber !',
        [
          ['Utilisateurs Monde (CDN)', 65, 85],
          ['API + File Messages (Queue)', 300, 45, 'c'],
          ['Workers Auto-Scale', 530, 45],
          ['Base Managée Multi-AZ', 300, 130],
        ],
        [
          [0, 1, 'Cache Edge'],
          [1, 2, 'Découplage asynchrone'],
          [2, 3, 'Réplica lecture + HA'],
        ],
        [
          qcm(
            'Quel avantage apporte une file de messages (Message Queue) entre le frontal web et un service de facturation ?',
            [
              'Absorber les pics de charge de manière asynchrone sans perdre aucune commande si le service aval ralentit',
              'Empêcher la sauvegarde de la base de données',
              'Forcer le passage de HTTPS à HTTP',
              'Remplacer le réseau VPC par du Bluetooth',
            ],
            0,
            'Le découplage évite qu’un ralentissement d’un sous-service ne fasse tomber tout le site.'
          ),
          tf(
            'Une base de données managée Cloud automatise les sauvegardes, les correctifs mineurs et le basculement vers un nœud de secours Multi-AZ.',
            true,
            'L’équipe se concentre sur le modèle de données et l’optimisation des requêtes plutôt que l’administration OS.'
          ),
          qcm(
            'Comment un CDN (Content Delivery Network) accélère-t-il l’affichage d’un site pour un visiteur à Tokyo alors que le serveur est à Paris ?',
            [
              'Il sert les images, vidéos et scripts statiques depuis un point de présence (PoP) situé à Tokyo tout près de l’utilisateur',
              'Il installe une fibre optique privée chez chaque particulier',
              'Il augmente le TTL IP à 1000',
              'Il désactive la compression',
            ],
            0,
            'Réduire la distance géographique réduit drastiquement le temps aller-retour (RTT).'
          ),
          dd(
            'Associe chaque service managé Cloud :',
            [
              ['CDN (Edge)', 'Cache mondial rapprochant les contenus des utilisateurs'],
              ['Message Queue', 'Tampon asynchrone lissant les pics entre microservices'],
              ['Read Replica', 'Copie en lecture seule soulageant la base principale'],
              ['Cache en mémoire (Redis)', 'Accélère les requêtes fréquentes en millisecondes'],
            ],
            'Cache, réplicas de lecture et files d’attente forment le trio de la scalabilité.'
          ),
        ]
      ),
      lesson(
        'Sécurité Cloud Native : KMS, Secrets, CSPM et pipeline CI/CD',
        'En sécurité Cloud, on applique le chiffrement systématique via un <b>KMS</b> (Key Management Service : clés gérées ou apportées par le client), on stocke mots de passe et jetons dans un <b>Secrets Manager</b> avec rotation automatique, et l’on contrôle la conformité continue par <b>CSPM</b>. Les déploiements passent par un <b>pipeline CI/CD</b> utilisant des rôles fédérés OIDC à courte durée de vie plutôt que des clés statiques.',
        'GitHub Actions obtient un jeton OIDC temporaire de 15 minutes pour déployer Terraform — zéro clé secrète stockée dans le dépôt !',
        [
          ['Pipeline CI/CD (OIDC)', 65, 85],
          ['KMS & Secrets Manager', 295, 45, 'c'],
          ['Posture CSPM & Audit', 525, 85],
        ],
        [
          [0, 1, 'Jetons temporaires'],
          [1, 2, 'Chiffrement + Détection'],
        ],
        [
          qcm(
            'Pourquoi préfère-t-on l’authentification OIDC à jetons temporaires pour un pipeline CI/CD déployant dans le Cloud ?',
            [
              'Aucune clé d’accès permanente n’est stockée : le pipeline reçoit des droits limités et éphémères pour la durée exacte du déploiement',
              'OIDC rend tous les buckets S3 publics',
              'OIDC supprime les journaux d’audit',
              'Cela permet de se passer de pare-feu',
            ],
            0,
            'Supprimer les secrets statiques à longue durée élimine le risque de vol durable.'
          ),
          tf(
            'Un service KMS permet de gérer les clés de chiffrement des disques, buckets et bases tout en conservant un journal d’audit de chaque utilisation de clé.',
            true,
            'Si une clé KMS est révoquée ou désactivée, aucune donnée chiffrée avec elle ne peut être relue.'
          ),
          qcm(
            'À quoi sert un Secrets Manager dans une architecture Cloud moderne ?',
            [
              'Stocker de façon chiffrée les mots de passe de bases/API et assurer automatiquement leur rotation périodique',
              'Afficher les mots de passe en clair sur la page d’accueil',
              'Désactiver la MFA des administrateurs',
              'Augmenter la latence réseau',
            ],
            0,
            'Les applications récupèrent le secret à la volée au démarrage sans rien écrire dans leur code.'
          ),
          pa(
            'Déployer une mise à jour applicative sécurisée dans le Cloud :',
            [
              'Analyser le code, les dépendances (SBOM) et les fichiers Terraform en CI',
              'Obtenir un jeton temporaire OIDC pour le rôle de déploiement ciblé',
              'Déployer en mode progressif (Blue/Green ou Canary) sur le cluster',
              'Surveiller métriques d’erreurs, latence et alertes CSPM',
            ],
            'Les déploiements progressifs permettent de revenir en arrière instantanément si une anomalie apparaît.'
          ),
        ]
      ),
    ],
  },
  {
    id: 'cl',
    name: 'Labo Cloud',
    ic: '🧪',
    lv: [
      lesson(
        'Construire un VPC sécurisé',
        'Étape 1/3 : tu conçois le réseau privé virtuel, places tes ressources et règles le pare-feu cloud.',
        'VPC 10.20.0.0/16 · Security Group HTTPS 443 · Bucket S3 privé',
        [
          ['Internet', 60, 85],
          ['Subnet Public', 235, 85],
          ['Subnet Privé', 410, 85, 'c'],
          ['S3 Privé', 550, 85],
        ],
        [
          [0, 1, 'HTTPS 443'],
          [1, 2, 'Passerelle / App'],
          [2, 3, 'Endpoint privé'],
        ],
        [
          lab(
            'Architecture VPC :',
            [
              ['Sigle du réseau privé virtuel isolé dans le Cloud', ['VPC'], '3 lettres'],
              ['Port HTTPS autorisé sur le Load Balancer public', ['443'], 'nombre'],
              ['Type de sous-réseau destiné aux bases de données (public / privé)', ['privé', 'prive', 'private'], 'mot'],
            ],
            'VPC isole ton réseau ; HTTPS 443 chiffre le trafic web entrant ; les bases restent en sous-réseau privé.'
          ),
          qcm(
            'Un bucket de stockage objet contient des factures clients : quel réglage d’accès faut-il activer immédiatement ?',
            ['Bloquer tout accès public (Block Public Access) et exiger des rôles IAM précis', 'Ouvrir l’accès lecture à 0.0.0.0/0', 'Désactiver HTTPS', 'Partager la clé root par e-mail'],
            0,
            'Les fuites de buckets S3 ouverts au public comptent parmi les incidents Cloud les plus courants.'
          ),
          tf(
            'Un Security Group Cloud agit comme un pare-feu virtuel filtrant les ports et IP autorisés autour des instances.',
            true,
            'On n’ouvre que les flux strictement nécessaires (moindre privilège réseau).'
          ),
          dd(
            'Associe chaque élément de ce labo VPC :',
            [
              ['NAT Gateway', 'Permet aux VM privées de sortir vers Internet sans être joignables de l’extérieur'],
              ['Load Balancer', 'Répartit le trafic HTTP/HTTPS sur plusieurs AZ'],
              ['Bastion / SSM', 'Accès admin sécurisé sans ouvrir le port 22 au monde'],
              ['VPC Endpoint', 'Accès privé au stockage objet sans passer par Internet'],
            ],
            'Chaque brique renforce l’isolation du réseau privé tout en gardant les accès nécessaires.'
          ),
          pa(
            'Mettre en ligne un site sécurisé dans le VPC :',
            ['Créer le VPC avec sous-réseaux publics et privés sur 2 AZ', 'Déployer les serveurs applicatifs en sous-réseaux privés', 'Configurer le Load Balancer HTTPS en sous-réseau public', 'Restreindre le Security Group des serveurs au seul trafic du Load Balancer'],
            'Le pare-feu accepte uniquement le trafic provenant du Load Balancer.'
          ),
        ]
      ),
      lesson(
        'IaC Terraform et exploitation Cloud',
        'Étape 2/3 : tu automatises le déploiement et vérifies la résilience d’un cluster conteneurisé.',
        'terraform plan -> terraform apply · kubectl get pods · CloudWatch / Monitoring',
        [
          ['main.tf', 60, 85],
          ['terraform apply', 235, 85, 'c'],
          ['Cluster K8s', 410, 85],
          ['Observabilité', 555, 85],
        ],
        [
          [0, 1, 'Provisioning'],
          [1, 2, 'Déploiement'],
          [2, 3, 'Métriques'],
        ],
        [
          lab(
            'Commandes Cloud & IaC :',
            [
              ['Commande Terraform qui affiche les changements prévus sans rien modifier', ['terraform plan'], 'terraform …'],
              ['Commande Terraform qui applique réellement la création des ressources', ['terraform apply'], 'terraform …'],
              ['Outil CLI pour inspecter et piloter un cluster Kubernetes', ['kubectl'], 'kube…'],
            ],
            'terraform plan vérifie l’impact avant de modifier quoi que ce soit ; terraform apply déploie ; kubectl pilote Kubernetes.'
          ),
          qcm(
            'Quelle commande Kubernetes liste les pods en cours d’exécution et leur état (Running, CrashLoopBackOff…) ?',
            ['kubectl get pods', 'ipconfig /all', 'sfc /scannow', 'gpupdate'],
            0,
            'kubectl get pods permet de repérer immédiatement un conteneur en erreur ou bloqué au démarrage.'
          ),
          tf(
            'Utiliser des comptes IAM ou des rôles temporaires par application évite de stocker des clés d’accès permanentes en clair dans le code source.',
            true,
            'Une clé Cloud exposée sur un dépôt Git est repérée et exploitée en quelques minutes par des robots.'
          ),
          dd(
            'Associe chaque outil d’exploitation Cloud :',
            [
              ['Liveness Probe', 'Redémarre un conteneur bloqué automatiquement'],
              ['Auto Scaling Group', 'Ajuste le nombre de nœuds selon le CPU/trafic'],
              ['Centralisation de logs', 'Conserve les journaux même si un pod éphémère disparaît'],
              ['Budget Alert', 'Prévient par e-mail si la consommation dépasse un seuil'],
            ],
            'Sans logs centralisés, les traces d’un conteneur redémarré seraient perdues.'
          ),
          pa(
            'Réagir à un pic de trafic soudain avec alerte FinOps :',
            [
              'Vérifier les métriques CPU, latence et réplicas actifs',
              'Confirmer que l’Auto Scaling a absorbé le trafic légitime',
              'Contrôler l’absence d’attaque ou de boucle infinie sur les appels',
              'Ajuster les plafonds et étiquettes FinOps si la hausse est durable',
            ],
            'On distingue d’abord un pic légitime d’une anomalie coûteuse avant d’ajuster les limites.'
          ),
        ]
      ),
      lesson(
        'Identité IAM, sauvegardes et reprise PRA',
        'Étape 3/3 : tu verrouilles les accès administrateur, règles les sauvegardes automatisées et testes la reprise après sinistre.',
        'Rôle IAM moindre privilège · MFA sur compte root · Chiffrement KMS · Test de restauration.',
        [
          ['Compte Root (Verrouillé)', 65, 85, 'x'],
          ['Rôle IAM + MFA', 245, 85, 'c'],
          ['Chiffrement KMS', 420, 45],
          ['Snapshot Multi-Région', 420, 130],
        ],
        [
          [0, 1, 'Délégation'],
          [1, 2, 'Clés gérées'],
          [1, 3, 'Plan PRA'],
        ],
        [
          lab(
            'Durcissement et résilience Cloud :',
            [
              ['Sigle de l’authentification multifacteur obligatoire sur les comptes Cloud', ['MFA'], '3 lettres'],
              ['Sigle du système de gestion des identités et accès dans le Cloud', ['IAM'], '3 lettres'],
              ['Sigle désignant la perte maximale de données tolérée (temps entre sauvegardes)', ['RPO'], '3 lettres'],
              ['Sigle désignant le délai maximal toléré pour rétablir le service', ['RTO'], '3 lettres'],
            ],
            'MFA protège les comptes contre le vol de mot de passe ; IAM applique le moindre privilège ; RPO et RTO cadrent le plan de reprise.'
          ),
          qcm(
            'Quelle règle de sécurité critique s’applique au tout premier compte administrateur (compte Root) d’un tenant Cloud ?',
            [
              'Activer immédiatement la MFA et ne jamais l’utiliser pour les tâches quotidiennes',
              'Partager son mot de passe dans un canal public d’équipe',
              'Désactiver toute journalisation des connexions',
              'Créer 10 clés d’accès permanentes pour tous les scripts',
            ],
            0,
            'Le compte Root détient des pouvoirs absolus (fermeture du compte, facturation) : il reste sous clé avec MFA et on travaille via des rôles IAM.'
          ),
          tf(
            'Un test de restauration périodique est indispensable pour vérifier qu’une sauvegarde Cloud permet réellement de respecter le RTO prévu.',
            true,
            'Une sauvegarde jamais testée peut échouer le jour d’une panne réelle (clé KMS manquante, dépendances oubliées).'
          ),
          pa(
            'Sécuriser un nouvel environnement Cloud dès le premier jour :',
            [
              'Activer la MFA sur le compte Root et créer des rôles IAM nominatifs',
              'Activer la journalisation d’audit (CloudTrail / Activity Log) dans toutes les régions',
              'Créer des alertes de budget FinOps dès les premiers seuils',
              'Appliquer le chiffrement par défaut sur disques et buckets',
            ],
            'Identité, traçabilité, budget et chiffrement forment les 4 réflexes de départ.'
          ),
        ]
      ),
    ],
  },
];
