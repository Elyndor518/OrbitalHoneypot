import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Monitor,
  PhoneCall,
  Play,
  RotateCcw,
  Server,
  ShieldCheck,
  Terminal,
  Video,
} from 'lucide-react';

export type PracticeTrack = 'visio' | 'toip';

interface CiscoPracticeLabProps {
  track: PracticeTrack;
  initialLabIndex?: number;
  showLabSelector?: boolean;
}

interface LabMeta {
  title: string;
  subtitle: string;
  ciscoRef: string;
  nodes: string[];
}

const LAB_CATALOG: Record<PracticeTrack, LabMeta[]> = {
  toip: [
    {
      title: 'Labo 1/4 · Switch Catalyst, DHCP Option 150 & Boot TFTP',
      subtitle: 'Configure le VLAN Voix sur le switch, l’option 150 sur le serveur DHCP et démarre le poste Cisco.',
      ciscoRef: 'Cisco Practice Lab · IP Phone Boot & Provisioning',
      nodes: ['Switch PoE', 'DHCP Server', 'TFTP 10.1.1.20', 'Cisco 8841'],
    },
    {
      title: 'Labo 2/4 · CUCM Routing (Partitions, CSS, Route Pattern & Trunk)',
      subtitle: 'Construis le plan de routage CUCM et valide un appel avec le Dialed Number Analyzer.',
      ciscoRef: 'Cisco Practice Lab · CUCM Call Routing & Dial Plan',
      nodes: ['Poste 1001 (CSS)', 'Partitions & Patterns', 'Route List', 'SIP Trunk CUBE'],
    },
    {
      title: 'Labo 3/4 · CLI Cisco CUBE IOS-XE (border-element & dial-peers)',
      subtitle: 'Manipule la CLI IOS-XE pour activer le SBC CUBE, créer les dial-peers et tracer un appel SIP.',
      ciscoRef: 'Cisco Practice Lab · CUBE SBC Configuration',
      nodes: ['CUCM Cluster', 'CUBE IOS-XE', 'ITSP 203.0.113.10'],
    },
    {
      title: 'Labo 4/4 · Trustpoint TLS, LDAPS 636, IM&P & Cluster Health',
      subtitle: 'Sécurise le trunk TLS, active la synchro Active Directory + IM&P et vérifie la réplication.',
      ciscoRef: 'Cisco Practice Lab · Security, Directory & Replication',
      nodes: ['AD (LDAPS 636)', 'CUCM Pub/Sub', 'IM&P XMPP', 'CUBE Trustpoint'],
    },
  ],
  visio: [
    {
      title: 'Labo 1/4 · Prérequis Infrastructure (DNS A/PTR/SRV & NTP)',
      subtitle: 'Configure les enregistrements DNS et la synchronisation NTP, puis teste en ligne de commande.',
      ciscoRef: 'Cisco Practice Lab · Collaboration Infrastructure Prerequisites',
      nodes: ['DNS (A/PTR/SRV)', 'NTP (UDP 123)', 'CUCM Pub', 'Expressway-E'],
    },
    {
      title: 'Labo 2/4 · Cluster CUCM (Publisher/Subscriber) & Synchro LDAPS',
      subtitle: 'Valide l’ordre du cluster, configure le connecteur LDAPS et importe les comptes utilisateurs.',
      ciscoRef: 'Cisco Practice Lab · CUCM Cluster & LDAP Integration',
      nodes: ['CUCM Publisher', 'CUCM Subscriber', 'AD (LDAPS 636)'],
    },
    {
      title: 'Labo 3/4 · Traversée Expressway-C / -E (Zones, Port 7001 & TLS)',
      subtitle: 'Configure la Traversal Client/Server entre LAN et DMZ, les certificats SAN et l’appel B2B.',
      ciscoRef: 'Cisco Practice Lab · Expressway-C & -E Traversal',
      nodes: ['CUCM (LAN)', 'Expressway-C', 'Expressway-E (DMZ)', 'Partenaire B2B'],
    },
    {
      title: 'Labo 4/4 · RoomOS Provisioning, Owner User & Tests B2B / MRA',
      subtitle: 'Enregistre une salle Room Kit sur CUCM puis valide les appels interne, B2B et MRA.',
      ciscoRef: 'Cisco Practice Lab · RoomOS Endpoint & MRA Validation',
      nodes: ['Room Kit 8001', 'CUCM Device', 'Expressway C/E', 'Client MRA'],
    },
  ],
};

function TaskChecklist({
  tasks,
  onReset,
}: {
  tasks: { label: string; done: boolean; hint: string }[];
  onReset: () => void;
}) {
  const doneCount = tasks.filter((t) => t.done).length;
  const allDone = doneCount === tasks.length;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="text-xs font-semibold text-teal-300">
          Manipulations à effectuer ({doneCount}/{tasks.length})
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 rounded-md border border-teal-800/80 bg-[#07161b] px-2 py-1 text-[11px] font-medium text-teal-200 hover:bg-[#123138] cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" />
          Réinitialiser
        </button>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#051115]">
        <div
          className={`h-full transition-all duration-300 ${allDone ? 'bg-emerald-500' : 'bg-teal-500'}`}
          style={{ width: `${Math.round((doneCount / tasks.length) * 100)}%` }}
        />
      </div>

      <ul className="space-y-2">
        {tasks.map((task, idx) => (
          <li
            key={task.label}
            className={`rounded-lg border p-2.5 text-xs transition-colors ${
              task.done
                ? 'border-emerald-500/50 bg-emerald-950/30 text-emerald-100'
                : 'border-teal-900/70 bg-[#07161b] text-slate-200'
            }`}
          >
            <div className="flex items-start gap-2">
              {task.done ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-teal-600/80 text-[10px] font-bold text-teal-300 tabular-nums">
                  {idx + 1}
                </span>
              )}
              <div>
                <div className="font-semibold leading-snug">{task.label}</div>
                {!task.done && (
                  <div className="mt-0.5 text-[11px] text-teal-200/70">{task.hint}</div>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>

      {allDone && (
        <div className="rounded-lg border border-emerald-500/60 bg-emerald-950/40 p-3 text-xs font-semibold text-emerald-200 flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
          Practice Lab validé ! Tu as manipulé toute la chaîne Cisco avec succès.
        </div>
      )}
    </div>
  );
}

function MiniCliTerminal({
  prompt,
  lines,
  quickCommands,
  onExecute,
}: {
  prompt: string;
  lines: string[];
  quickCommands: string[];
  onExecute: (cmd: string) => void;
}) {
  const [input, setInput] = useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    onExecute(trimmed);
    setInput('');
  };

  return (
    <div className="rounded-xl border border-teal-800/80 bg-[#040e12] p-3 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-teal-900/70 pb-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
          <Terminal className="h-3.5 w-3.5" />
          Console CLI Cisco
        </div>
        <span className="font-mono text-[11px] text-teal-300/70">Saisis ou clique une commande</span>
      </div>

      <div className="max-h-44 overflow-y-auto rounded-lg bg-[#02080a] p-2.5 font-mono text-[11px] leading-relaxed text-teal-100 space-y-1">
        {lines.map((line, idx) => (
          <div
            key={idx}
            className={
              line.startsWith(prompt) || line.startsWith('>')
                ? 'text-amber-300 font-semibold'
                : line.includes('ERR') || line.includes('FAIL') || line.includes('404')
                ? 'text-rose-300'
                : line.includes('OK') || line.includes('Active') || line.includes('synchronised') || line.includes('Setup Completed')
                ? 'text-emerald-300'
                : 'text-slate-200'
            }
          >
            {line}
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {quickCommands.map((cmd) => (
          <button
            key={cmd}
            type="button"
            onClick={() => onExecute(cmd)}
            className="rounded border border-teal-800/80 bg-[#091c22] px-2 py-1 font-mono text-[11px] text-teal-200 hover:border-teal-400 hover:text-white cursor-pointer text-left"
          >
            + {cmd}
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="flex flex-wrap sm:flex-nowrap items-center gap-2">
        <span className="font-mono text-xs text-emerald-400 shrink-0">{prompt}</span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Tape une commande Cisco CLI…"
          className="min-w-0 flex-1 rounded-md border border-teal-800/80 bg-[#061519] px-2.5 py-2 font-mono text-xs text-white placeholder:text-teal-200/40 focus:border-teal-400 focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-md bg-teal-600 px-3 py-2 text-xs font-semibold text-white hover:bg-teal-500 cursor-pointer shrink-0"
        >
          Exécuter
        </button>
      </form>
    </div>
  );
}

export function CiscoPracticeLab({
  track,
  initialLabIndex = 0,
  showLabSelector = false,
}: CiscoPracticeLabProps) {
  const [labIdx, setLabIdx] = useState(initialLabIndex);

  useEffect(() => {
    setLabIdx(initialLabIndex);
  }, [initialLabIndex]);

  // --- TOIP LAB 1 STATE (Switch + DHCP Option 150 + IP Phone Boot) ---
  const [swVoiceVlan, setSwVoiceVlan] = useState('1');
  const [swCdpEnabled, setSwCdpEnabled] = useState(false);
  const [dhcpOpt150, setDhcpOpt150] = useState('');
  const [dhcpTftpIp, setDhcpTftpIp] = useState('0.0.0.0');
  const [phoneBootLog, setPhoneBootLog] = useState<string[]>([
    'Téléphone IP Cisco 8841 en attente d’alimentation PoE…',
  ]);
  const [phoneRegistered, setPhoneRegistered] = useState(false);

  // --- TOIP LAB 2 STATE (CUCM Partitions, CSS, Route Pattern, DNA) ---
  const [cssPartitions, setCssPartitions] = useState<string[]>(['PT_INTERNE']);
  const [rpPattern, setRpPattern] = useState('');
  const [rpPartition, setRpPartition] = useState('PT_INTERNE');
  const [trunkPort, setTrunkPort] = useState('5060');
  const [dnaNumber, setDnaNumber] = useState('0612345678');
  const [dnaResult, setDnaResult] = useState<string | null>(null);
  const [dnaVerified, setDnaVerified] = useState(false);

  // --- TOIP LAB 3 STATE (CUBE IOS-XE CLI) ---
  const [cubeBorderElem, setCubeBorderElem] = useState(false);
  const [cubeAllowSip, setCubeAllowSip] = useState(false);
  const [cubeDialIn, setCubeDialIn] = useState(false);
  const [cubeDialOutPattern, setCubeDialOutPattern] = useState(false);
  const [cubeDialOutTarget, setCubeDialOutTarget] = useState(false);
  const [cubeCallVerified, setCubeCallVerified] = useState(false);
  const [cubeCliLines, setCubeCliLines] = useState<string[]>([
    'CUBE-IOSXE> enable',
    'CUBE-IOSXE# configure terminal',
    'Prêt pour configuration voice service voip et dial-peers.',
  ]);

  // --- TOIP LAB 4 STATE (Trustpoint TLS, LDAPS 636, IM&P, Cluster) ---
  const [tpImported, setTpImported] = useState(false);
  const [toipLdapPort, setToipLdapPort] = useState('389');
  const [toipLdapAttr, setToipLdapAttr] = useState('mail');
  const [impEnabled, setImpEnabled] = useState(false);
  const [toipReplChecked, setToipReplChecked] = useState(false);
  const [toipCliLines, setToipCliLines] = useState<string[]>([
    'admin: Connexion SSH ouverte sur cucm-pub.corp.local',
  ]);

  // --- VISIO LAB 1 STATE (DNS A/PTR/SRV & NTP) ---
  const [dnsAAdded, setDnsAAdded] = useState(false);
  const [dnsPtrAdded, setDnsPtrAdded] = useState(false);
  const [dnsSrvType, setDnsSrvType] = useState('MX');
  const [ntpServer, setNtpServer] = useState('');
  const [visio1Verified, setVisio1Verified] = useState(false);
  const [visio1CliLines, setVisio1CliLines] = useState<string[]>([
    'admin: Console infrastructure Visio prête.',
  ]);

  // --- VISIO LAB 2 STATE (CUCM Cluster & LDAPS) ---
  const [clusterOrder, setClusterOrder] = useState<'sub-first' | 'pub-first'>('sub-first');
  const [visioLdapPort, setVisioLdapPort] = useState('389');
  const [visioSearchBase, setVisioSearchBase] = useState('');
  const [visioLdapAttr, setVisioLdapAttr] = useState('cn');
  const [visioLdapSynced, setVisioLdapSynced] = useState(false);
  const [visioReplChecked, setVisioReplChecked] = useState(false);
  const [visio2CliLines, setVisio2CliLines] = useState<string[]>([
    'admin: Session CLI cucm-pub ouverte.',
  ]);

  // --- VISIO LAB 3 STATE (Expressway-C & Expressway-E) ---
  const [expPanel, setExpPanel] = useState<'expc' | 'expe'>('expc');
  const [expcZoneType, setExpcZoneType] = useState('Neighbor');
  const [expcPort, setExpcPort] = useState('5060');
  const [expcNeighborCucm, setExpcNeighborCucm] = useState(false);
  const [expeZoneType, setExpeZoneType] = useState('DNS');
  const [expeSanCert, setExpeSanCert] = useState(false);
  const [expeSipTls, setExpeSipTls] = useState(false);
  const [b2bTunnelLog, setB2bTunnelLog] = useState<string | null>(null);
  const [expTunnelActive, setExpTunnelActive] = useState(false);

  // --- VISIO LAB 4 STATE (RoomOS Provisioning, Owner User, Tests) ---
  const [roomOwner, setRoomOwner] = useState('');
  const [roomMode, setRoomMode] = useState('Standalone');
  const [roomExtMgr, setRoomExtMgr] = useState('');
  const [roomRegistered, setRoomRegistered] = useState(false);
  const [testInternalOk, setTestInternalOk] = useState(false);
  const [testB2bOk, setTestB2bOk] = useState(false);
  const [testMraOk, setTestMraOk] = useState(false);
  const [roomTestMsg, setRoomTestMsg] = useState<string | null>(null);

  const labs = LAB_CATALOG[track];
  const currentMeta = labs[labIdx] ?? labs[0];

  // Reset handlers
  const resetCurrentLab = () => {
    if (track === 'toip') {
      if (labIdx === 0) {
        setSwVoiceVlan('1');
        setSwCdpEnabled(false);
        setDhcpOpt150('');
        setDhcpTftpIp('0.0.0.0');
        setPhoneBootLog(['Téléphone IP Cisco 8841 en attente d’alimentation PoE…']);
        setPhoneRegistered(false);
      } else if (labIdx === 1) {
        setCssPartitions(['PT_INTERNE']);
        setRpPattern('');
        setRpPartition('PT_INTERNE');
        setTrunkPort('5060');
        setDnaResult(null);
        setDnaVerified(false);
      } else if (labIdx === 2) {
        setCubeBorderElem(false);
        setCubeAllowSip(false);
        setCubeDialIn(false);
        setCubeDialOutPattern(false);
        setCubeDialOutTarget(false);
        setCubeCallVerified(false);
        setCubeCliLines([
          'CUBE-IOSXE> enable',
          'CUBE-IOSXE# configure terminal',
          'Prêt pour configuration voice service voip et dial-peers.',
        ]);
      } else {
        setTpImported(false);
        setToipLdapPort('389');
        setToipLdapAttr('mail');
        setImpEnabled(false);
        setToipReplChecked(false);
        setToipCliLines(['admin: Connexion SSH ouverte sur cucm-pub.corp.local']);
      }
    } else {
      if (labIdx === 0) {
        setDnsAAdded(false);
        setDnsPtrAdded(false);
        setDnsSrvType('MX');
        setNtpServer('');
        setVisio1Verified(false);
        setVisio1CliLines(['admin: Console infrastructure Visio prête.']);
      } else if (labIdx === 1) {
        setClusterOrder('sub-first');
        setVisioLdapPort('389');
        setVisioSearchBase('');
        setVisioLdapAttr('cn');
        setVisioLdapSynced(false);
        setVisioReplChecked(false);
        setVisio2CliLines(['admin: Session CLI cucm-pub ouverte.']);
      } else if (labIdx === 2) {
        setExpcZoneType('Neighbor');
        setExpcPort('5060');
        setExpcNeighborCucm(false);
        setExpeZoneType('DNS');
        setExpeSanCert(false);
        setExpeSipTls(false);
        setB2bTunnelLog(null);
        setExpTunnelActive(false);
      } else {
        setRoomOwner('');
        setRoomMode('Standalone');
        setRoomExtMgr('');
        setRoomRegistered(false);
        setTestInternalOk(false);
        setTestB2bOk(false);
        setTestMraOk(false);
        setRoomTestMsg(null);
      }
    }
  };

  // --- HANDLERS ---
  const runPhoneBoot = () => {
    const logs: string[] = ['[1] PoE 802.3af détecté : alimentation du Cisco IP Phone 8841 OK.'];
    if (swVoiceVlan !== '20' || !swCdpEnabled) {
      logs.push(
        `[2] ERR VLAN : Switch Gi1/0/12 sans ${!swCdpEnabled ? 'CDP/LLDP actif' : 'Voice VLAN 20'}. Le poste reste dans le VLAN Data.`
      );
      setPhoneBootLog(logs);
      setPhoneRegistered(false);
      return;
    }
    logs.push('[2] CDP/LLDP reçu → bascule sur Voice VLAN 20 OK.');
    if (dhcpOpt150.trim() !== '150' || dhcpTftpIp.trim() !== '10.1.1.20') {
      logs.push(
        '[3] ERR DHCP/TFTP : Bail 10.20.1.45 reçu, mais Option 150 ou IP TFTP (10.1.1.20) manquante. Poste bloqué sur "Registering".'
      );
      setPhoneBootLog(logs);
      setPhoneRegistered(false);
      return;
    }
    logs.push('[3] DHCP DISCOVER/ACK → IP 10.20.1.45 + Option 150 (10.1.1.20) OK.');
    logs.push('[4] TFTP GET SEP001122334455.cnf.xml depuis 10.1.1.20 OK.');
    logs.push('[5] SIP REGISTER → CUCM 10.1.1.10 → Statut : Registered (DN 1001) OK !');
    setPhoneBootLog(logs);
    setPhoneRegistered(true);
  };

  const runDnaTest = () => {
    const num = dnaNumber.trim();
    const isExternal = /^0[1-9]\d{8}$/.test(num) || /^\+33\d{9}$/.test(num);
    if (!isExternal) {
      setDnaResult(`Appel interne ${num || '1002'} → Match Partition PT_INTERNE → Poste sonné.`);
      return;
    }
    if (!cssPartitions.includes('PT_SORTANT')) {
      setDnaResult(
        `ERR : ${num} bloqué ! CSS_EMPLOYE ne contient pas la Partition PT_SORTANT (Route Pattern inaccessible).`
      );
      setDnaVerified(false);
      return;
    }
    if (!rpPattern.trim() || rpPartition !== 'PT_SORTANT') {
      setDnaResult(
        'ERR : Aucun Route Pattern externe actif dans PT_SORTANT (vérifie le masque ex: 0[1-9]XXXXXXXX).'
      );
      setDnaVerified(false);
      return;
    }
    if (trunkPort !== '5061') {
      setDnaResult(
        `ERR : Route Pattern trouvé, mais TRUNK_CUBE est sur le port ${trunkPort} au lieu de SIP TLS 5061.`
      );
      setDnaVerified(false);
      return;
    }
    setDnaResult(
      `OK : ${num} autorisé par CSS_EMPLOYE → PT_SORTANT → Route Pattern (${rpPattern}) → RL_CUBE → SIP Trunk TLS (5061) !`
    );
    setDnaVerified(true);
  };

  const execCubeCli = (rawCmd: string) => {
    const cmd = rawCmd.trim().toLowerCase();
    const nextLines = [`CUBE(config)# ${rawCmd}`];

    if (cmd.includes('mode border-element')) {
      setCubeBorderElem(true);
      nextLines.push('Mode SBC Cisco UBE (border-element) activé sous voice service voip. OK');
    } else if (cmd.includes('allow-connections sip to sip')) {
      setCubeAllowSip(true);
      nextLines.push('Interconnexion SIP-to-SIP autorisée. OK');
    } else if (cmd.includes('incoming called-number')) {
      setCubeDialIn(true);
      nextLines.push('dial-peer voice 100 voip : incoming called-number 9T configuré. OK');
    } else if (cmd.includes('destination-pattern')) {
      setCubeDialOutPattern(true);
      nextLines.push('dial-peer voice 200 voip : destination-pattern 9T configuré. OK');
    } else if (cmd.includes('session target')) {
      if (cmd.includes('203.0.113.10')) {
        setCubeDialOutTarget(true);
        nextLines.push('dial-peer voice 200 voip : session target ipv4:203.0.113.10 appliqué. OK');
      } else {
        nextLines.push('ERR : Précise l’adresse opérateur ipv4:203.0.113.10.');
      }
    } else if (cmd.includes('show call active voice compact')) {
      if (cubeBorderElem && cubeAllowSip && cubeDialIn && cubeDialOutPattern && cubeDialOutTarget) {
        setCubeCallVerified(true);
        nextLines.push('1124  ANS  T12  g711alaw  active  90612345678 -> 203.0.113.10  OK');
      } else {
        nextLines.push('0 active calls (config CUBE incomplète : dial-peers ou border-element manquant).');
      }
    } else if (cmd.includes('debug ccsip messages')) {
      nextLines.push(
        cubeBorderElem && cubeDialOutTarget
          ? 'SIP/2.0 INVITE sip:90612345678@203.0.113.10 -> 180 Ringing -> 200 OK'
          : 'ERR SIP/2.0 404 Not Found (no matching dial-peer)'
      );
    } else {
      nextLines.push('Commande non reconnue dans ce labo. Utilise les commandes proposées ci-dessous.');
    }
    setCubeCliLines((prev) => [...prev, ...nextLines]);
  };

  const execToip4Cli = (rawCmd: string) => {
    const cmd = rawCmd.trim().toLowerCase();
    const nextLines = [`admin:${rawCmd}`];
    if (cmd.includes('utils dbreplication runtimestate')) {
      setToipReplChecked(true);
      nextLines.push('Server Time: OK | Pub (10.1.1.10): 2 - Setup Completed | Sub (10.1.1.11): 2 - Setup Completed');
    } else if (cmd.includes('show sip-ua register status')) {
      nextLines.push(
        tpImported
          ? 'Line 1001 | Reg: yes | Security: SIP TLS (5061) via CUBE-TP OK'
          : 'Line 1001 | TLS handshake ERR : trustpoint CUBE-TP absent'
      );
    } else if (cmd.includes('utils itl reset')) {
      nextLines.push('ITL régénérée avec succès. Redémarrer Cisco CallManager & TFTP. OK');
    } else {
      nextLines.push('Essaye: utils dbreplication runtimestate | show sip-ua register status');
    }
    setToipCliLines((prev) => [...prev, ...nextLines]);
  };

  const execVisio1Cli = (rawCmd: string) => {
    const cmd = rawCmd.trim().toLowerCase();
    const nextLines = [`admin:${rawCmd}`];
    if (cmd.includes('nslookup')) {
      if (dnsAAdded && dnsPtrAdded && dnsSrvType === 'SRV') {
        nextLines.push('_collab-edge._tls.corp.com -> exp-e.corp.com port 8443 | PTR 10.1.1.10 -> cucm-pub.corp.local OK');
        if (ntpServer.trim()) setVisio1Verified(true);
      } else {
        nextLines.push('FAIL : Enregistrements DNS A, PTR ou SRV incomplets.');
      }
    } else if (cmd.includes('utils ntp status')) {
      if (ntpServer.trim()) {
        nextLines.push(`synchronised to NTP server (${ntpServer.trim()}) at stratum 2 (UDP 123) OK`);
        if (dnsAAdded && dnsPtrAdded && dnsSrvType === 'SRV') setVisio1Verified(true);
      } else {
        nextLines.push('unsynchronised (ERR : aucun serveur NTP configuré)');
      }
    } else {
      nextLines.push('Essaye: nslookup -type=srv _collab-edge._tls.corp.com | utils ntp status');
    }
    setVisio1CliLines((prev) => [...prev, ...nextLines]);
  };

  const execVisio2Cli = (rawCmd: string) => {
    const cmd = rawCmd.trim().toLowerCase();
    const nextLines = [`admin:${rawCmd}`];
    if (cmd.includes('utils dbreplication')) {
      if (clusterOrder === 'pub-first') {
        setVisioReplChecked(true);
        nextLines.push('Publisher 10.1.1.10 (2 - Setup Completed) <-> Subscriber 10.1.1.11 (2 - Setup Completed) OK');
      } else {
        nextLines.push('FAIL : Le Publisher doit être installé en premier avant le Subscriber.');
      }
    } else {
      nextLines.push('Essaye: utils dbreplication status');
    }
    setVisio2CliLines((prev) => [...prev, ...nextLines]);
  };

  const testExpresswayTunnel = () => {
    if (expcZoneType !== 'Traversal client' || expcPort.trim() !== '7001') {
      setB2bTunnelLog(
        'ERR Zone Expressway-C : La zone vers E doit être de type "Traversal client" sur le port 7001.'
      );
      setExpTunnelActive(false);
      return;
    }
    if (!expcNeighborCucm) {
      setB2bTunnelLog('ERR : Crée la Neighbor Zone entre Expressway-C et CUCM.');
      setExpTunnelActive(false);
      return;
    }
    if (expeZoneType !== 'Traversal server' || !expeSanCert || !expeSipTls) {
      setB2bTunnelLog(
        'ERR Zone Expressway-E : Active "Traversal server", le certificat SAN et SIP TLS 5061.'
      );
      setExpTunnelActive(false);
      return;
    }
    setB2bTunnelLog(
      'Active ! Tunnel TLS 7001 initié depuis le LAN (C → E) + SIP TLS 5061 + ICE/TURN prêts pour les appels B2B.'
    );
    setExpTunnelActive(true);
  };

  const registerRoomKit = () => {
    if (
      roomOwner.trim().toLowerCase() !== 'marie@corp.local' ||
      roomMode !== 'CUCM' ||
      roomExtMgr.trim() !== '10.1.1.10'
    ) {
      setRoomTestMsg(
        'ERR Enregistrement : Vérifie Owner User ID (marie@corp.local), Provisioning Mode (CUCM) et External Manager (10.1.1.10).'
      );
      setRoomRegistered(false);
      return;
    }
    setRoomRegistered(true);
    setRoomTestMsg('Salle Room Kit "Paris-Lumière" (DN 8001) passée en statut Registered sur CUCM OK !');
  };

  const runVisioCallStep = (step: 'internal' | 'b2b' | 'mra') => {
    if (!roomRegistered) {
      setRoomTestMsg('ERR : Enregistre d’abord la salle Room Kit sur CUCM avant de tester les appels.');
      return;
    }
    if (step === 'internal') {
      setTestInternalOk(true);
      setRoomTestMsg('Appel interne 8001 → 8002 : SIP OK, flux SRTP + partage BFCP établis en LAN !');
    } else if (step === 'b2b') {
      if (!testInternalOk) {
        setRoomTestMsg('Conseil Cisco : valide d’abord l’appel interne avant l’appel B2B.');
        return;
      }
      setTestB2bOk(true);
      setRoomTestMsg('Appel B2B : Room Kit → CUCM → Expressway-C → Expressway-E (5061) → Partenaire OK !');
    } else {
      if (!testB2bOk) {
        setRoomTestMsg('Conseil Cisco : valide d’abord l’appel B2B avant le test MRA hors site.');
        return;
      }
      setTestMraOk(true);
      setRoomTestMsg('Appel MRA hors site : _collab-edge._tls → Expressway-E → Expressway-C → CUCM sans VPN OK !');
    }
  };

  // --- TASKS COMPUTATION ---
  const tasks = useMemo(() => {
    if (track === 'toip') {
      if (labIdx === 0) {
        return [
          {
            label: 'Configurer Voice VLAN 20 et activer CDP/LLDP sur le switch',
            done: swVoiceVlan === '20' && swCdpEnabled,
            hint: 'Sélectionne VLAN 20 et coche CDP/LLDP sur Gi1/0/12.',
          },
          {
            label: 'Configurer DHCP Option 150 vers TFTP 10.1.1.20',
            done: dhcpOpt150.trim() === '150' && dhcpTftpIp.trim() === '10.1.1.20',
            hint: 'Saisis Option 150 et IP TFTP 10.1.1.20.',
          },
          {
            label: 'Démarrer le Cisco 8841 jusqu’au statut Registered',
            done: phoneRegistered,
            hint: 'Clique sur « Allumer et démarrer le téléphone IP ».',
          },
        ];
      }
      if (labIdx === 1) {
        return [
          {
            label: 'Ajouter PT_SORTANT dans CSS_EMPLOYE',
            done: cssPartitions.includes('PT_SORTANT'),
            hint: 'Active PT_SORTANT dans la liste des partitions du CSS.',
          },
          {
            label: 'Créer le Route Pattern externe (PT_SORTANT) + SIP Trunk TLS 5061',
            done: rpPattern.trim().length >= 3 && rpPartition === 'PT_SORTANT' && trunkPort === '5061',
            hint: 'Saisis 0[1-9]XXXXXXXX dans PT_SORTANT et passe le trunk sur 5061.',
          },
          {
            label: 'Valider un appel sortant dans Dialed Number Analyzer',
            done: dnaVerified,
            hint: 'Teste 0612345678 dans le Dialed Number Analyzer.',
          },
        ];
      }
      if (labIdx === 2) {
        return [
          {
            label: 'Activer mode border-element & allow-connections sip to sip',
            done: cubeBorderElem && cubeAllowSip,
            hint: 'Exécute mode border-element puis allow-connections sip to sip dans la CLI.',
          },
          {
            label: 'Configurer dial-peer 100 (entrant) et 200 (sortant 203.0.113.10)',
            done: cubeDialIn && cubeDialOutPattern && cubeDialOutTarget,
            hint: 'Ajoute incoming called-number 9T, destination-pattern 9T et session target ipv4:203.0.113.10.',
          },
          {
            label: 'Contrôler un appel actif (show call active voice compact)',
            done: cubeCallVerified,
            hint: 'Lance show call active voice compact une fois la config CUBE terminée.',
          },
        ];
      }
      return [
        {
          label: 'Importer la CA dans le Trustpoint CUBE-TP (SIP TLS 5061)',
          done: tpImported,
          hint: 'Clique pour charger le certificat racine dans CUBE-TP.',
        },
        {
          label: 'Connecter AD en LDAPS (636), sAMAccountName et activer IM&P',
          done: toipLdapPort.trim() === '636' && toipLdapAttr === 'sAMAccountName' && impEnabled,
          hint: 'Port 636, attribut sAMAccountName et présence IM&P activée.',
        },
        {
          label: 'Vérifier la réplication CUCM (utils dbreplication runtimestate)',
          done: toipReplChecked,
          hint: 'Exécute utils dbreplication runtimestate dans la console admin.',
        },
      ];
    }

    // VISIO TRACK
    if (labIdx === 0) {
      return [
        {
          label: 'Créer les enregistrements DNS A, PTR et SRV (_collab-edge._tls)',
          done: dnsAAdded && dnsPtrAdded && dnsSrvType === 'SRV',
          hint: 'Active A, PTR et sélectionne SRV pour la découverte SIP/MRA.',
        },
        {
          label: 'Configurer le serveur NTP (UDP 123)',
          done: ntpServer.trim().length >= 7,
          hint: 'Renseigne l’IP NTP (ex. 10.1.1.5).',
        },
        {
          label: 'Vérifier DNS & NTP dans la console CLI (nslookup + utils ntp status)',
          done: visio1Verified,
          hint: 'Exécute les deux commandes de contrôle dans le terminal.',
        },
      ];
    }
    if (labIdx === 1) {
      return [
        {
          label: 'Définir l’ordre d’installation du cluster (Publisher en premier)',
          done: clusterOrder === 'pub-first',
          hint: 'Sélectionne Publisher puis Subscribers.',
        },
        {
          label: 'Configurer LDAPS 636, dc=corp,dc=local & sAMAccountName puis synchroniser',
          done:
            visioLdapPort.trim() === '636' &&
            visioSearchBase.trim().toLowerCase() === 'dc=corp,dc=local' &&
            visioLdapAttr === 'sAMAccountName' &&
            visioLdapSynced,
          hint: 'Renseigne 636, dc=corp,dc=local, sAMAccountName puis clique Synchroniser.',
        },
        {
          label: 'Contrôler la réplication dans le CLI (utils dbreplication status)',
          done: visioReplChecked,
          hint: 'Lance utils dbreplication status dans le terminal.',
        },
      ];
    }
    if (labIdx === 2) {
      return [
        {
          label: 'Expressway-C : Traversal client (7001) + Neighbor Zone CUCM',
          done: expcZoneType === 'Traversal client' && expcPort.trim() === '7001' && expcNeighborCucm,
          hint: 'Configure l’onglet Expressway-C.',
        },
        {
          label: 'Expressway-E : Traversal server + Certificat SAN + SIP TLS 5061',
          done: expeZoneType === 'Traversal server' && expeSanCert && expeSipTls,
          hint: 'Configure l’onglet Expressway-E.',
        },
        {
          label: 'Valider l’état Active de la traversée LAN ↔ DMZ',
          done: expTunnelActive,
          hint: 'Clique sur « Tester la traversée C → E ».',
        },
      ];
    }
    return [
      {
        label: 'Lier Owner User ID (marie@corp.local), Mode CUCM & External Manager 10.1.1.10',
        done: roomRegistered,
        hint: 'Remplis les champs puis clique sur « Enregistrer le Room Kit ».',
      },
      {
        label: 'Exécuter les tests dans l’ordre : Interne → B2B → MRA',
        done: testInternalOk && testB2bOk && testMraOk,
        hint: 'Clique les trois boutons de test d’appel de gauche à droite.',
      },
    ];
  }, [
    track,
    labIdx,
    swVoiceVlan,
    swCdpEnabled,
    dhcpOpt150,
    dhcpTftpIp,
    phoneRegistered,
    cssPartitions,
    rpPattern,
    rpPartition,
    trunkPort,
    dnaVerified,
    cubeBorderElem,
    cubeAllowSip,
    cubeDialIn,
    cubeDialOutPattern,
    cubeDialOutTarget,
    cubeCallVerified,
    tpImported,
    toipLdapPort,
    toipLdapAttr,
    impEnabled,
    toipReplChecked,
    dnsAAdded,
    dnsPtrAdded,
    dnsSrvType,
    ntpServer,
    visio1Verified,
    clusterOrder,
    visioLdapPort,
    visioSearchBase,
    visioLdapAttr,
    visioLdapSynced,
    visioReplChecked,
    expcZoneType,
    expcPort,
    expcNeighborCucm,
    expeZoneType,
    expeSanCert,
    expeSipTls,
    expTunnelActive,
    roomRegistered,
    testInternalOk,
    testB2bOk,
    testMraOk,
  ]);

  const allDone = tasks.every((t) => t.done);

  return (
    <section className="rounded-xl border border-teal-500/45 bg-[#0b2228] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
            {currentMeta.ciscoRef}
          </div>
          <h2 className="font-display text-lg font-bold text-white mt-0.5">{currentMeta.title}</h2>
          <p className="text-xs text-teal-100/80 mt-0.5">{currentMeta.subtitle}</p>
        </div>

        {/* Live topology node pills/indicators */}
        <div className="flex flex-wrap gap-1.5">
          {currentMeta.nodes.map((node) => (
            <span
              key={node}
              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-semibold ${
                allDone
                  ? 'border-emerald-500/60 bg-emerald-950/50 text-emerald-200'
                  : 'border-teal-800/80 bg-[#07161b] text-teal-200/85'
              }`}
            >
              <Server className="h-3 w-3 text-teal-400" />
              {node}
            </span>
          ))}
        </div>
      </div>

      {showLabSelector && (
        <div className="flex flex-wrap gap-1.5 rounded-lg border border-teal-800/60 bg-[#07161a] p-1">
          {labs.map((l, idx) => (
            <button
              key={l.title}
              type="button"
              onClick={() => setLabIdx(idx)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                labIdx === idx
                  ? 'bg-teal-600 text-white'
                  : 'text-teal-100/75 hover:text-white hover:bg-[#0f2b31]'
              }`}
            >
              Labo {idx + 1}/4
            </button>
          ))}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-12 items-start">
        <div className="lg:col-span-5 rounded-xl border border-teal-800/70 bg-[#0e2830] p-4">
          <TaskChecklist tasks={tasks} onReset={resetCurrentLab} />
        </div>

        <div className="lg:col-span-7 rounded-xl border border-teal-800/70 bg-[#0e2830] p-4 space-y-4">
          {/* ================= TOIP LAB 1 ================= */}
          {track === 'toip' && labIdx === 0 && (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-teal-900/70 bg-[#07161b] p-3 space-y-2.5">
                  <div className="text-xs font-bold text-teal-300">1. Switch Catalyst Gi1/0/12</div>
                  <label className="block text-[11px] text-teal-100/80">
                    switchport voice vlan
                    <select
                      value={swVoiceVlan}
                      onChange={(e) => setSwVoiceVlan(e.target.value)}
                      className="mt-1 w-full rounded border border-teal-800 bg-[#051115] px-2.5 py-1.5 font-mono text-xs text-white"
                    >
                      <option value="1">1 (VLAN Data par défaut)</option>
                      <option value="20">20 (VLAN_VOIX)</option>
                      <option value="99">99 (VLAN_GUEST)</option>
                    </select>
                  </label>
                  <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={swCdpEnabled}
                      onChange={(e) => setSwCdpEnabled(e.target.checked)}
                      className="accent-teal-500"
                    />
                    Activer CDP / LLDP-MED sur le port
                  </label>
                </div>

                <div className="rounded-lg border border-teal-900/70 bg-[#07161b] p-3 space-y-2.5">
                  <div className="text-xs font-bold text-teal-300">2. Pool DHCP VOIX (10.20.1.0/24)</div>
                  <label className="block text-[11px] text-teal-100/80">
                    Numéro d’option DHCP pour TFTP
                    <input
                      type="text"
                      value={dhcpOpt150}
                      onChange={(e) => setDhcpOpt150(e.target.value)}
                      placeholder="ex: 150"
                      className="mt-1 w-full rounded border border-teal-800 bg-[#051115] px-2.5 py-1.5 font-mono text-xs text-white"
                    />
                  </label>
                  <label className="block text-[11px] text-teal-100/80">
                    Adresse IP du serveur TFTP CUCM
                    <input
                      type="text"
                      value={dhcpTftpIp}
                      onChange={(e) => setDhcpTftpIp(e.target.value)}
                      placeholder="ex: 10.1.1.20"
                      className="mt-1 w-full rounded border border-teal-800 bg-[#051115] px-2.5 py-1.5 font-mono text-xs text-white"
                    />
                  </label>
                </div>
              </div>

              <div className="rounded-lg border border-teal-800/80 bg-[#051217] p-3 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <PhoneCall className="h-4 w-4 text-teal-300" />
                    Écran Cisco IP Phone 8841 (MAC: 001122334455)
                  </div>
                  <button
                    type="button"
                    onClick={runPhoneBoot}
                    className="inline-flex items-center gap-1.5 rounded-md bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-500 cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Allumer et démarrer le téléphone IP
                  </button>
                </div>
                <div className="rounded bg-[#02080a] p-2.5 font-mono text-[11px] space-y-1">
                  {phoneBootLog.map((line, i) => (
                    <div
                      key={i}
                      className={
                        line.includes('ERR')
                          ? 'text-rose-300'
                          : line.includes('Registered')
                          ? 'text-emerald-300 font-bold'
                          : 'text-teal-100/90'
                      }
                    >
                      {line}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================= TOIP LAB 2 ================= */}
          {track === 'toip' && labIdx === 1 && (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-teal-900/70 bg-[#07161b] p-3 space-y-2">
                  <div className="text-xs font-bold text-teal-300">CUCM · CSS_EMPLOYE (Poste 1001)</div>
                  <p className="text-[11px] text-teal-100/70">Coche les partitions joignables :</p>
                  {['PT_INTERNE', 'PT_SORTANT', 'PT_DIRECTION'].map((pt) => {
                    const active = cssPartitions.includes(pt);
                    return (
                      <label key={pt} className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={active}
                          onChange={() =>
                            setCssPartitions((prev) =>
                              prev.includes(pt) ? prev.filter((x) => x !== pt) : [...prev, pt]
                            )
                          }
                          className="accent-teal-500"
                        />
                        <span className="font-mono">{pt}</span>
                      </label>
                    );
                  })}
                </div>

                <div className="rounded-lg border border-teal-900/70 bg-[#07161b] p-3 space-y-2">
                  <div className="text-xs font-bold text-teal-300">Route Pattern & SIP Trunk</div>
                  <label className="block text-[11px] text-teal-100/80">
                    Route Pattern externe (ex: 0[1-9]XXXXXXXX)
                    <input
                      type="text"
                      value={rpPattern}
                      onChange={(e) => setRpPattern(e.target.value)}
                      placeholder="0[1-9]XXXXXXXX"
                      className="mt-1 w-full rounded border border-teal-800 bg-[#051115] px-2.5 py-1.5 font-mono text-xs text-white"
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="block text-[11px] text-teal-100/80">
                      Partition cible
                      <select
                        value={rpPartition}
                        onChange={(e) => setRpPartition(e.target.value)}
                        className="mt-1 w-full rounded border border-teal-800 bg-[#051115] px-2 py-1 font-mono text-xs text-white"
                      >
                        <option value="PT_INTERNE">PT_INTERNE</option>
                        <option value="PT_SORTANT">PT_SORTANT</option>
                      </select>
                    </label>
                    <label className="block text-[11px] text-teal-100/80">
                      Port SIP TLS Trunk
                      <select
                        value={trunkPort}
                        onChange={(e) => setTrunkPort(e.target.value)}
                        className="mt-1 w-full rounded border border-teal-800 bg-[#051115] px-2 py-1 font-mono text-xs text-white"
                      >
                        <option value="5060">5060 (TCP non chiffré)</option>
                        <option value="5061">5061 (SIP TLS chiffré)</option>
                      </select>
                    </label>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-teal-800/80 bg-[#051217] p-3 space-y-2">
                <div className="text-xs font-bold text-white">Cisco Dialed Number Analyzer (DNA)</div>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    inputMode="tel"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    value={dnaNumber}
                    onChange={(e) => setDnaNumber(e.target.value)}
                    placeholder="Numéro à tester (ex: 0612345678)"
                    className="flex-1 min-w-[180px] min-h-[44px] sm:min-h-0 rounded border border-teal-800 bg-[#040e12] px-3 py-2 font-mono text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={runDnaTest}
                    className="min-h-[44px] sm:min-h-0 w-full sm:w-auto rounded-md bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-500 cursor-pointer"
                  >
                    Analyser l’appel
                  </button>
                </div>
                {dnaResult && (
                  <div
                    className={`rounded p-2 font-mono text-[11px] ${
                      dnaResult.startsWith('OK')
                        ? 'bg-emerald-950/50 text-emerald-200 border border-emerald-500/40'
                        : 'bg-rose-950/40 text-rose-200 border border-rose-500/40'
                    }`}
                  >
                    {dnaResult}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================= TOIP LAB 3 ================= */}
          {track === 'toip' && labIdx === 2 && (
            <div className="space-y-3">
              <div className="rounded-lg border border-teal-900/70 bg-[#07161b] p-3">
                <div className="text-[11px] font-bold text-teal-300 mb-1.5">
                  Running-config CUBE en direct :
                </div>
                <pre className="font-mono text-[11px] leading-relaxed text-slate-200 overflow-x-auto">
{`voice service voip
 ${cubeBorderElem ? 'mode border-element' : '! mode border-element (manquant)'}
 ${cubeAllowSip ? 'allow-connections sip to sip' : '! allow-connections sip to sip (manquant)'}
!
dial-peer voice 100 voip
 ${cubeDialIn ? 'incoming called-number 9T' : '! incoming called-number 9T (manquant)'}
!
dial-peer voice 200 voip
 ${cubeDialOutPattern ? 'destination-pattern 9T' : '! destination-pattern 9T (manquant)'}
 ${cubeDialOutTarget ? 'session target ipv4:203.0.113.10' : '! session target ipv4:203.0.113.10 (manquant)'}`}
                </pre>
              </div>

              <MiniCliTerminal
                prompt="CUBE(config)#"
                lines={cubeCliLines}
                quickCommands={[
                  'mode border-element',
                  'allow-connections sip to sip',
                  'incoming called-number 9T',
                  'destination-pattern 9T',
                  'session target ipv4:203.0.113.10',
                  'show call active voice compact',
                  'debug ccsip messages',
                ]}
                onExecute={execCubeCli}
              />
            </div>
          )}

          {/* ================= TOIP LAB 4 ================= */}
          {track === 'toip' && labIdx === 3 && (
            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-teal-900/70 bg-[#07161b] p-3 space-y-2.5">
                  <div className="text-xs font-bold text-teal-300">1. Sécurité TLS & Présence IM&P</div>
                  <button
                    type="button"
                    onClick={() => setTpImported(true)}
                    className={`w-full rounded border px-3 py-2 text-xs font-semibold cursor-pointer ${
                      tpImported
                        ? 'border-emerald-500/60 bg-emerald-950/40 text-emerald-200'
                        : 'border-teal-700 bg-[#0b2228] text-white hover:bg-[#123138]'
                    }`}
                  >
                    {tpImported
                      ? '✓ Trustpoint CUBE-TP importé (SIP TLS 5061)'
                      : 'Importer CA dans crypto pki trustpoint CUBE-TP'}
                  </button>
                  <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={impEnabled}
                      onChange={(e) => setImpEnabled(e.target.checked)}
                      className="accent-teal-500"
                    />
                    Activer trunk de présence IM&amp;P (XMPP / SIP)
                  </label>
                </div>

                <div className="rounded-lg border border-teal-900/70 bg-[#07161b] p-3 space-y-2">
                  <div className="text-xs font-bold text-teal-300">2. Annuaire Active Directory</div>
                  <label className="block text-[11px] text-teal-100/80">
                    Port LDAPS chiffré
                    <input
                      type="text"
                      value={toipLdapPort}
                      onChange={(e) => setToipLdapPort(e.target.value)}
                      className="mt-1 w-full rounded border border-teal-800 bg-[#051115] px-2.5 py-1 font-mono text-xs text-white"
                    />
                  </label>
                  <label className="block text-[11px] text-teal-100/80">
                    Attribut User ID AD
                    <select
                      value={toipLdapAttr}
                      onChange={(e) => setToipLdapAttr(e.target.value)}
                      className="mt-1 w-full rounded border border-teal-800 bg-[#051115] px-2 py-1 font-mono text-xs text-white"
                    >
                      <option value="mail">mail</option>
                      <option value="sAMAccountName">sAMAccountName</option>
                      <option value="displayName">displayName</option>
                    </select>
                  </label>
                </div>
              </div>

              <MiniCliTerminal
                prompt="admin:"
                lines={toipCliLines}
                quickCommands={[
                  'utils dbreplication runtimestate',
                  'show sip-ua register status',
                  'utils itl reset localkey',
                ]}
                onExecute={execToip4Cli}
              />
            </div>
          )}

          {/* ================= VISIO LAB 1 ================= */}
          {track === 'visio' && labIdx === 0 && (
            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-teal-900/70 bg-[#07161b] p-3 space-y-2">
                  <div className="text-xs font-bold text-teal-300">1. Zone DNS corp.local / corp.com</div>
                  <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={dnsAAdded}
                      onChange={(e) => setDnsAAdded(e.target.checked)}
                      className="accent-teal-500"
                    />
                    Enregistrement A : cucm-pub → 10.1.1.10
                  </label>
                  <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={dnsPtrAdded}
                      onChange={(e) => setDnsPtrAdded(e.target.checked)}
                      className="accent-teal-500"
                    />
                    Résolution inverse PTR : 10.1.1.10 → cucm-pub
                  </label>
                  <label className="block text-[11px] text-teal-100/80">
                    Type d’enregistrement pour _collab-edge._tls &amp; _sips._tcp
                    <select
                      value={dnsSrvType}
                      onChange={(e) => setDnsSrvType(e.target.value)}
                      className="mt-1 w-full rounded border border-teal-800 bg-[#051115] px-2 py-1 font-mono text-xs text-white"
                    >
                      <option value="MX">MX (messagerie)</option>
                      <option value="SRV">SRV (localisation de service)</option>
                      <option value="TXT">TXT</option>
                    </select>
                  </label>
                </div>

                <div className="rounded-lg border border-teal-900/70 bg-[#07161b] p-3 space-y-2">
                  <div className="text-xs font-bold text-teal-300">2. Horloge NTP (UDP 123)</div>
                  <p className="text-[11px] text-teal-100/70">
                    Indispensable pour que CUCM et Expressway acceptent les certificats TLS.
                  </p>
                  <label className="block text-[11px] text-teal-100/80">
                    IP du serveur NTP interne
                    <input
                      type="text"
                      value={ntpServer}
                      onChange={(e) => setNtpServer(e.target.value)}
                      placeholder="ex: 10.1.1.5"
                      className="mt-1 w-full rounded border border-teal-800 bg-[#051115] px-2.5 py-1.5 font-mono text-xs text-white"
                    />
                  </label>
                </div>
              </div>

              <MiniCliTerminal
                prompt="admin:"
                lines={visio1CliLines}
                quickCommands={[
                  'nslookup -type=srv _collab-edge._tls.corp.com',
                  'utils ntp status',
                ]}
                onExecute={execVisio1Cli}
              />
            </div>
          )}

          {/* ================= VISIO LAB 2 ================= */}
          {track === 'visio' && labIdx === 1 && (
            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-teal-900/70 bg-[#07161b] p-3 space-y-2">
                  <div className="text-xs font-bold text-teal-300">1. Ordre de déploiement CUCM</div>
                  <select
                    value={clusterOrder}
                    onChange={(e) => setClusterOrder(e.target.value as 'sub-first' | 'pub-first')}
                    className="w-full rounded border border-teal-800 bg-[#051115] px-2 py-1.5 text-xs text-white"
                  >
                    <option value="sub-first">Subscriber d’abord, Publisher ensuite</option>
                    <option value="pub-first">Publisher en premier, puis Subscribers</option>
                  </select>
                </div>

                <div className="rounded-lg border border-teal-900/70 bg-[#07161b] p-3 space-y-2">
                  <div className="text-xs font-bold text-teal-300">2. Intégration LDAP Directory</div>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="block text-[11px] text-teal-100/80">
                      Port LDAPS
                      <input
                        type="text"
                        value={visioLdapPort}
                        onChange={(e) => setVisioLdapPort(e.target.value)}
                        className="mt-1 w-full rounded border border-teal-800 bg-[#051115] px-2 py-1 font-mono text-xs text-white"
                      />
                    </label>
                    <label className="block text-[11px] text-teal-100/80">
                      User ID AD
                      <select
                        value={visioLdapAttr}
                        onChange={(e) => setVisioLdapAttr(e.target.value)}
                        className="mt-1 w-full rounded border border-teal-800 bg-[#051115] px-2 py-1 font-mono text-xs text-white"
                      >
                        <option value="cn">cn</option>
                        <option value="sAMAccountName">sAMAccountName</option>
                      </select>
                    </label>
                  </div>
                  <label className="block text-[11px] text-teal-100/80">
                    LDAP Search Base (corp.local)
                    <input
                      type="text"
                      value={visioSearchBase}
                      onChange={(e) => setVisioSearchBase(e.target.value)}
                      placeholder="dc=corp,dc=local"
                      className="mt-1 w-full rounded border border-teal-800 bg-[#051115] px-2 py-1 font-mono text-xs text-white"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setVisioLdapSynced(true)}
                    className="w-full rounded bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-500 cursor-pointer"
                  >
                    Synchroniser les utilisateurs AD
                  </button>
                </div>
              </div>

              <MiniCliTerminal
                prompt="admin:"
                lines={visio2CliLines}
                quickCommands={['utils dbreplication status']}
                onExecute={execVisio2Cli}
              />
            </div>
          )}

          {/* ================= VISIO LAB 3 ================= */}
          {track === 'visio' && labIdx === 2 && (
            <div className="space-y-3">
              <div className="flex gap-1.5 rounded-lg border border-teal-800/60 bg-[#07161a] p-1 w-fit">
                <button
                  type="button"
                  onClick={() => setExpPanel('expc')}
                  className={`rounded px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    expPanel === 'expc' ? 'bg-teal-600 text-white' : 'text-teal-200/75 hover:text-white'
                  }`}
                >
                  Expressway-C (LAN)
                </button>
                <button
                  type="button"
                  onClick={() => setExpPanel('expe')}
                  className={`rounded px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    expPanel === 'expe' ? 'bg-amber-600 text-white' : 'text-teal-200/75 hover:text-white'
                  }`}
                >
                  Expressway-E (DMZ)
                </button>
              </div>

              {expPanel === 'expc' ? (
                <div className="rounded-lg border border-teal-900/70 bg-[#07161b] p-3.5 space-y-2.5">
                  <div className="text-xs font-bold text-teal-300">Configuration Expressway-C</div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <label className="block text-[11px] text-teal-100/80">
                      Type de zone vers Expressway-E
                      <select
                        value={expcZoneType}
                        onChange={(e) => setExpcZoneType(e.target.value)}
                        className="mt-1 w-full rounded border border-teal-800 bg-[#051115] px-2 py-1.5 text-xs text-white"
                      >
                        <option value="Neighbor">Neighbor</option>
                        <option value="Traversal client">Traversal client</option>
                        <option value="Traversal server">Traversal server</option>
                      </select>
                    </label>
                    <label className="block text-[11px] text-teal-100/80">
                      Port du tunnel de traversée
                      <input
                        type="text"
                        value={expcPort}
                        onChange={(e) => setExpcPort(e.target.value)}
                        placeholder="7001"
                        className="mt-1 w-full rounded border border-teal-800 bg-[#051115] px-2 py-1.5 font-mono text-xs text-white"
                      />
                    </label>
                  </div>
                  <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={expcNeighborCucm}
                      onChange={(e) => setExpcNeighborCucm(e.target.checked)}
                      className="accent-teal-500"
                    />
                    Activer Neighbor Zone + Search Rules vers CUCM (10.1.1.10)
                  </label>
                </div>
              ) : (
                <div className="rounded-lg border border-teal-900/70 bg-[#07161b] p-3.5 space-y-2.5">
                  <div className="text-xs font-bold text-amber-300">Configuration Expressway-E (DMZ)</div>
                  <label className="block text-[11px] text-teal-100/80">
                    Type de zone recevant Expressway-C
                    <select
                      value={expeZoneType}
                      onChange={(e) => setExpeZoneType(e.target.value)}
                      className="mt-1 w-full rounded border border-teal-800 bg-[#051115] px-2 py-1.5 text-xs text-white"
                    >
                      <option value="DNS">DNS Zone</option>
                      <option value="Traversal server">Traversal server</option>
                    </select>
                  </label>
                  <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={expeSanCert}
                      onChange={(e) => setExpeSanCert(e.target.checked)}
                      className="accent-teal-500"
                    />
                    Certificat TLS avec SAN (exp-e.corp.com + collab-edge)
                  </label>
                  <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={expeSipTls}
                      onChange={(e) => setExpeSipTls(e.target.checked)}
                      className="accent-teal-500"
                    />
                    Activer SIP TLS (5061) &amp; relais ICE/TURN pour appels B2B
                  </label>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={testExpresswayTunnel}
                  className="inline-flex items-center gap-1.5 rounded-md bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-500 cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" />
                  Tester la traversée C → E
                </button>
              </div>
              {b2bTunnelLog && (
                <div
                  className={`rounded-lg border p-2.5 text-xs ${
                    expTunnelActive
                      ? 'border-emerald-500/50 bg-emerald-950/40 text-emerald-200'
                      : 'border-rose-500/50 bg-rose-950/40 text-rose-200'
                  }`}
                >
                  {b2bTunnelLog}
                </div>
              )}
            </div>
          )}

          {/* ================= VISIO LAB 4 ================= */}
          {track === 'visio' && labIdx === 3 && (
            <div className="space-y-3">
              <div className="rounded-lg border border-teal-900/70 bg-[#07161b] p-3.5 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-teal-300">
                  <Monitor className="h-4 w-4" />
                  Room Kit « Paris-Lumière » (DN 8001) &amp; CUCM Device
                </div>
                <div className="grid gap-2 sm:grid-cols-3">
                  <label className="block text-[11px] text-teal-100/80">
                    Owner User ID (CUCM)
                    <input
                      type="text"
                      value={roomOwner}
                      onChange={(e) => setRoomOwner(e.target.value)}
                      placeholder="marie@corp.local"
                      className="mt-1 w-full rounded border border-teal-800 bg-[#051115] px-2 py-1 font-mono text-xs text-white"
                    />
                  </label>
                  <label className="block text-[11px] text-teal-100/80">
                    Provisioning Mode
                    <select
                      value={roomMode}
                      onChange={(e) => setRoomMode(e.target.value)}
                      className="mt-1 w-full rounded border border-teal-800 bg-[#051115] px-2 py-1 font-mono text-xs text-white"
                    >
                      <option value="Standalone">Standalone</option>
                      <option value="CUCM">CUCM</option>
                    </select>
                  </label>
                  <label className="block text-[11px] text-teal-100/80">
                    External Manager
                    <input
                      type="text"
                      value={roomExtMgr}
                      onChange={(e) => setRoomExtMgr(e.target.value)}
                      placeholder="10.1.1.10"
                      className="mt-1 w-full rounded border border-teal-800 bg-[#051115] px-2 py-1 font-mono text-xs text-white"
                    />
                  </label>
                </div>
                <button
                  type="button"
                  onClick={registerRoomKit}
                  className="rounded-md bg-teal-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-500 cursor-pointer"
                >
                  Enregistrer le Room Kit sur CUCM
                </button>
              </div>

              <div className="rounded-lg border border-teal-900/70 bg-[#07161b] p-3.5 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-white">
                  <Video className="h-4 w-4 text-teal-300" />
                  Tests d’appels dans l’ordre Cisco
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => runVisioCallStep('internal')}
                    className={`rounded-md border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                      testInternalOk
                        ? 'border-emerald-500 bg-emerald-950/50 text-emerald-200'
                        : 'border-teal-700 bg-[#0b2228] text-white hover:bg-[#123138]'
                    }`}
                  >
                    1. Appel interne (8001 → 8002)
                  </button>
                  <button
                    type="button"
                    onClick={() => runVisioCallStep('b2b')}
                    className={`rounded-md border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                      testB2bOk
                        ? 'border-emerald-500 bg-emerald-950/50 text-emerald-200'
                        : 'border-teal-700 bg-[#0b2228] text-white hover:bg-[#123138]'
                    }`}
                  >
                    2. Appel B2B (via Expressway-E)
                  </button>
                  <button
                    type="button"
                    onClick={() => runVisioCallStep('mra')}
                    className={`rounded-md border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                      testMraOk
                        ? 'border-emerald-500 bg-emerald-950/50 text-emerald-200'
                        : 'border-teal-700 bg-[#0b2228] text-white hover:bg-[#123138]'
                    }`}
                  >
                    3. Appel MRA hors site
                  </button>
                </div>
                {roomTestMsg && (
                  <div
                    className={`flex items-start gap-2 rounded-lg border p-2.5 text-xs ${
                      roomTestMsg.startsWith('ERR') || roomTestMsg.startsWith('Conseil')
                        ? 'border-amber-500/50 bg-amber-950/35 text-amber-200'
                        : 'border-emerald-500/50 bg-emerald-950/40 text-emerald-200'
                    }`}
                  >
                    {roomTestMsg.startsWith('ERR') || roomTestMsg.startsWith('Conseil') ? (
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                    )}
                    <span>{roomTestMsg}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
