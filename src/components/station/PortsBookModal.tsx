import { useMemo, useState } from 'react';
import { BookOpen, Search, X } from 'lucide-react';

interface PortEntry {
  port: string;
  transport: 'TCP' | 'UDP' | 'TCP/UDP';
  protocol: string;
  role: string;
  category: string;
}

const PORT_BOOK_ENTRIES: PortEntry[] = [
  { port: '20 / 21', transport: 'TCP', protocol: 'FTP', role: 'Transfert de fichiers (données / commandes)', category: 'Fichiers' },
  { port: '22', transport: 'TCP', protocol: 'SSH / SFTP', role: 'Administration à distance chiffrée & transfert sécurisé', category: 'Sécurité' },
  { port: '23', transport: 'TCP', protocol: 'Telnet', role: 'Console distante non chiffrée (obsolète)', category: 'Héritage' },
  { port: '25', transport: 'TCP', protocol: 'SMTP', role: 'Relais et envoi de courriers électroniques', category: 'Messagerie' },
  { port: '53', transport: 'TCP/UDP', protocol: 'DNS', role: 'Résolution de noms de domaine en adresses IP', category: 'Infrastructure' },
  { port: '67 / 68', transport: 'UDP', protocol: 'DHCP', role: 'Attribution automatique des adresses IP (serveur / client)', category: 'Infrastructure' },
  { port: '69', transport: 'UDP', protocol: 'TFTP', role: 'Transfert léger de fichiers (amorçage réseau PXE)', category: 'Fichiers' },
  { port: '80', transport: 'TCP', protocol: 'HTTP', role: 'Navigation web non chiffrée', category: 'Web' },
  { port: '110', transport: 'TCP', protocol: 'POP3', role: 'Réception de courriers électroniques (non chiffré)', category: 'Messagerie' },
  { port: '123', transport: 'UDP', protocol: 'NTP', role: 'Synchronisation précise des horloges réseau', category: 'Infrastructure' },
  { port: '143', transport: 'TCP', protocol: 'IMAP', role: 'Consultation et synchronisation des boîtes mail', category: 'Messagerie' },
  { port: '161 / 162', transport: 'UDP', protocol: 'SNMP', role: 'Supervision et alertes (traps) des équipements réseau', category: 'Supervision' },
  { port: '179', transport: 'TCP', protocol: 'BGP', role: 'Routage dynamique inter-domaines (Internet)', category: 'Routage' },
  { port: '389', transport: 'TCP/UDP', protocol: 'LDAP', role: 'Interrogation d’annuaires d’entreprise', category: 'Annuaire' },
  { port: '443', transport: 'TCP/UDP', protocol: 'HTTPS / HTTP/3', role: 'Web sécurisé par TLS 1.3 ou QUIC (UDP)', category: 'Web' },
  { port: '445', transport: 'TCP', protocol: 'SMB', role: 'Partage de fichiers et imprimantes Windows / Samba', category: 'Fichiers' },
  { port: '465 / 587', transport: 'TCP', protocol: 'SMTPS', role: 'Soumission et envoi de courriels chiffrés (TLS)', category: 'Messagerie' },
  { port: '636', transport: 'TCP', protocol: 'LDAPS', role: 'Annuaire LDAP sécurisé par TLS', category: 'Annuaire' },
  { port: '993', transport: 'TCP', protocol: 'IMAPS', role: 'Synchronisation mail chiffrée (TLS)', category: 'Messagerie' },
  { port: '995', transport: 'TCP', protocol: 'POP3S', role: 'Réception mail chiffrée (TLS)', category: 'Messagerie' },
  { port: '1433', transport: 'TCP', protocol: 'SQL Server', role: 'Base de données Microsoft SQL Server', category: 'Base de données' },
  { port: '3306', transport: 'TCP', protocol: 'MySQL / MariaDB', role: 'Accès client aux bases MySQL & MariaDB', category: 'Base de données' },
  { port: '3389', transport: 'TCP/UDP', protocol: 'RDP', role: 'Bureau à distance Windows', category: 'Administration' },
  { port: '5060 / 5061', transport: 'TCP/UDP', protocol: 'SIP / SIPS', role: 'Signalisation téléphonie VoIP & visioconférence', category: 'Télécoms' },
  { port: '5432', transport: 'TCP', protocol: 'PostgreSQL', role: 'Accès client aux bases PostgreSQL', category: 'Base de données' },
  { port: '6379', transport: 'TCP', protocol: 'Redis', role: 'Cache et magasin clé-valeur en mémoire', category: 'Base de données' },
  { port: '8080 / 8443', transport: 'TCP', protocol: 'HTTP(S) Alt', role: 'Proxys web, API et serveurs applicatifs', category: 'Web' },
];

export function PortsBookModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PORT_BOOK_ENTRIES;
    return PORT_BOOK_ENTRIES.filter(
      (entry) =>
        entry.port.toLowerCase().includes(q) ||
        entry.protocol.toLowerCase().includes(q) ||
        entry.role.toLowerCase().includes(q) ||
        entry.category.toLowerCase().includes(q) ||
        entry.transport.toLowerCase().includes(q)
    );
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#030712]/85 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Livre des Ports et Protocoles Réseau"
      onClick={onClose}
    >
      <div
        className="flex max-h-[86vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border-2 border-amber-400/65 bg-[#0c1626] text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-amber-500/35 bg-[#162338] px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-amber-400/50 bg-amber-950/60 text-amber-300">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base sm:text-lg font-extrabold text-amber-100">
                Manuel des Ports &amp; Protocoles Réseau
              </h2>
              <p className="text-[11px] text-amber-200/75">
                Recherche un numéro de port, un protocole (SSH, HTTP, DNS…) ou son usage.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le livre"
            className="rounded-lg border border-slate-600/70 bg-slate-800/80 p-1.5 text-slate-200 hover:bg-slate-700 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Search input */}
        <div className="border-b border-slate-700/70 bg-[#0f1c30] px-4 py-3 sm:px-5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-300/80" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher un port (ex. 22, 443, 53) ou un protocole (SSH, TLS, DNS…)"
              autoFocus
              className="w-full rounded-xl border border-amber-500/40 bg-[#08111f] py-2.5 pl-9 pr-3 text-xs sm:text-sm text-white placeholder-slate-400 focus:border-amber-300 focus:outline-none"
            />
          </div>
          <div className="mt-1.5 text-[11px] text-slate-400">
            {filtered.length} entrée{filtered.length > 1 ? 's' : ''} trouvée{filtered.length > 1 ? 's' : ''}
          </div>
        </div>

        {/* Scrollable table */}
        <div className="flex-1 overflow-y-auto px-4 py-3 sm:px-5">
          <div className="space-y-1.5">
            {filtered.map((entry) => (
              <div
                key={`${entry.port}-${entry.protocol}`}
                className="flex flex-col gap-1 rounded-xl border border-slate-700/65 bg-[#112036] px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
              >
                <div className="flex items-center gap-2.5 min-w-[190px]">
                  <span className="inline-flex min-w-[76px] justify-center rounded-md border border-amber-400/50 bg-amber-950/60 px-2 py-0.5 font-mono text-xs font-bold text-amber-200">
                    {entry.port}
                  </span>
                  <span className="font-mono text-xs font-bold text-cyan-200">
                    {entry.protocol}
                  </span>
                </div>
                <div className="flex-1 text-xs text-slate-200">{entry.role}</div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-sky-300 border border-slate-600/60">
                    {entry.transport}
                  </span>
                  <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300 border border-slate-700/60">
                    {entry.category}
                  </span>
                </div>
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="py-10 text-center text-sm text-slate-400">
                Aucun port ou protocole ne correspond à « {query} ».
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
