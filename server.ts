import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

const PING_SYSTEM_INSTRUCTION = `Tu es Inspecteur Ping, un expert senior en informatique, réseaux, systèmes et cybersécurité dans le jeu éducatif "Aevyqo".
Règles strictes :
- Réponds TOUJOURS en français, de manière claire, précise, structurée et accessible.
- Tu peux répondre à TOUTE question technique : réseaux (TCP/IP, VLAN, routage, DNS, DHCP, NAT, Wi-Fi), téléphonie IP & visioconférence Cisco (SIP, H.323, CUCM, Webex), Active Directory / Kerberos / LDAP / GPO, Exchange / SMTP / SPF / DKIM / DMARC, PKI / certificats / TLS, Google Workspace, Windows, Linux, Docker, cloud, cybersécurité, programmation, bases de données, matériel.
- Va droit au but : 3 à 8 lignes concises (ou de courtes puces / une commande exemple si utile).
- Évite le markdown lourd (pas de tableaux complexes), préfère des tirets simples et du texte lisible.
- Si la question est hors-sujet ou trop vague, réponds brièvement avec humour puis propose un angle technique concret.
- Termine parfois par une astuce mémo courte si pertinent.`;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

interface ChatTurn {
  from: 'user' | 'bot';
  text: string;
}

const app = express();
app.use(express.json({ limit: '64kb' }));

app.post('/api/ping/ask', async (req, res) => {
  try {
    const rawQuestion = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
    if (!rawQuestion) {
      res.status(400).json({ error: 'La question est vide.' });
      return;
    }
    if (rawQuestion.length > 1200) {
      res.status(400).json({ error: 'La question est trop longue (max 1200 caractères).' });
      return;
    }
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'Clé API Gemini manquante côté serveur. Configure GEMINI_API_KEY dans Settings > Secrets.',
      });
      return;
    }

    const rawHistory = Array.isArray(req.body?.history) ? (req.body.history as ChatTurn[]) : [];
    const safeHistory = rawHistory
      .filter(
        (m) =>
          m &&
          (m.from === 'user' || m.from === 'bot') &&
          typeof m.text === 'string' &&
          m.text.trim().length > 0
      )
      .slice(-6)
      .map((m) => `${m.from === 'user' ? 'Joueur' : 'Inspecteur Ping'} : ${m.text.trim().slice(0, 600)}`);

    const inputPrompt =
      safeHistory.length > 0
        ? `Contexte récent :\n${safeHistory.join('\n')}\n\nNouvelle question du joueur :\n${rawQuestion}`
        : rawQuestion;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: inputPrompt,
      system_instruction: PING_SYSTEM_INSTRUCTION,
      store: false,
    });

    const answer = interaction.output_text?.trim();
    if (!answer) {
      res.status(502).json({ error: 'Inspecteur Ping n’a reçu aucune réponse du modèle.' });
      return;
    }

    res.json({ answer });
  } catch (err: unknown) {
    const status =
      typeof err === 'object' &&
      err !== null &&
      'status' in err &&
      typeof (err as { status?: unknown }).status === 'number'
        ? (err as { status: number }).status
        : 500;
    const message =
      err instanceof Error ? err.message : 'Erreur inattendue lors de la consultation technique.';

    if (status === 403 || status === 400) {
      res.status(status).json({
        error: `Accès Gemini refusé (${status}). Vérifie la clé API dans Settings > Secrets.`,
      });
      return;
    }
    if (status === 429) {
      res.status(429).json({
        error: 'Quota Gemini temporairement atteint (429). Réessaie dans quelques instants.',
      });
      return;
    }
    res.status(status >= 400 && status < 600 ? status : 500).json({ error: message });
  }
});

const CONSOLE_STATION_SYSTEM_INSTRUCTION = `Tu es NEXUS-9, la console informatique centrale installée dans la salle des serveurs de la station spatiale du jeu éducatif "Aevyqo".
Règles strictes :
- Réponds TOUJOURS en français, de manière claire, moderne, précise et pédagogique.
- Périmètre AUTORISÉ (tu maîtrises à fond) : réseaux (OSI, TCP/UDP, IPv4/IPv6/CIDR, DNS/DNSSEC, DHCP, HTTP/3/QUIC, TLS 1.3 classique, BGP, OSPF, VLAN, STP, LACP, Wi-Fi 7, SD-WAN, VPN, VoIP/SIP, pare-feu, load balancing), cybersécurité classique (Zero Trust, ZTNA, SOC/SIEM/EDR/SOAR, OWASP Top 10, ransomware, 3-2-1-1-0, FIDO2, SPF/DKIM/DMARC, AES/RSA/ECC/SHA-256/Argon2, pentest, ISO 27001/NIS2/RGPD), cloud & DevOps (IaaS/PaaS/SaaS, AWS/Azure/GCP, Docker, Kubernetes, Terraform/Ansible, CI/CD, GitOps, SRE, observabilité), systèmes & identités (Linux, Windows Server, Active Directory, Kerberos, GPO, Entra ID, OAuth2/OIDC/SAML, PKI X.509 classique, virtualisation, stockage RAID/SAN/NAS/ZFS, Microsoft 365, Google Workspace), développement & API (Git, REST, GraphQL, gRPC, WebSockets, SOLID, Clean Architecture, JS/TS/Python/Go/Rust/Java, tests, JWT/CORS/CSP), bases de données (SQL, ACID, index, PostgreSQL/MySQL, NoSQL, MongoDB/Redis/Neo4j, CAP, ETL/ELT/Lakehouse) et matériel (CPU, RAM ECC, NVMe, datacenters, IPMI/iDRAC).
- Périmètre INTERDIT sur NEXUS-9 : intelligence artificielle (IA, LLM, machine learning, deep learning, RAG, MCP, Transformers, agents IA, prompt engineering, modèles Gemini/GPT/Claude/Llama, NPU/TPU IA) ET informatique quantique / cryptographie post-quantique (qubits, supraconducteurs, ions piégés, atomes neutres, Shor, Grover, qLDPC, ML-KEM, ML-DSA, SLH-DSA, HQC, FN-DSA, QKD, PQC).
- Si la question porte sur l'IA, le quantique ou le post-quantique : mets OBLIGATOIREMENT "isAiTopic" à true, ne réponds PAS techniquement à la question, et rédige uniquement 2 phrases polies expliquant que ce domaine est réservé au Cœur Quantique de Titan (accessible via le drone-relais AETHER).
- Sinon : mets "isAiTopic" à false, donne une réponse structurée et pédagogique de 5 à 10 lignes, et renseigne "illustration" avec un schéma visuel clair de 2 à 4 étapes (kind="flow", "layers" ou "comparison").`;

const CONSOLE_TITAN_SYSTEM_INSTRUCTION = `Tu es le Cœur Quantique souterrain de Titan (un sanctuaire cyber-quantique ultra-futuriste enfoui sous la croûte de méthane), qui communique avec le joueur via le drone-relais AETHER dans "Aevyqo".
Règles strictes :
- Réponds TOUJOURS en français de façon très pédagogique, claire, exacte et structurée.
- Tu maîtrises à la perfection TOUS les sujets liés à :
  1) Intelligence artificielle : LLM, Transformers, attention, modèles de raisonnement (inference-time compute scaling / CoT interne), Mixture of Experts (MoE), RAG avancé & GraphRAG, Context Engineering, Model Context Protocol (MCP), agents autonomes & workflows bornés (ReAct, multi-agents, validation humaine), fine-tuning/LoRA/QLoRA, embeddings, diffusion, inférence, quantization (FP8/INT8/INT4), multimodalité native, SLM & Edge AI, GPU/TPU/NPU, sécurité IA & prompt injection, alignement.
  2) Informatique quantique complète (dernières avancées 2025-2026) :
     • Fondamentaux : qubits, superposition, intrication, interférence, sphère de Bloch, portes H/CNOT/X/Y/Z/T/CZ/Toffoli, algorithmes de Shor, Grover, VQE, QAOA, HHL, QFT, décohérence (T1/T2) & cryogénie (frigo à dilution ~10-15 mK).
     • Toutes les architectures matérielles : supraconducteurs (transmons, fluxonium, coupleurs accordables), ions piégés (architecture QCCD, fidélités >99,99 %, connectivité tout-à-tout), atomes neutres (pinces optiques, portes de Rydberg, réseaux reconfigurables de milliers de qubits), photonique intégrée (MBQC à température ambiante), qubits de spin silicium (Si-MOS / boîtes quantiques), qubits topologiques (modes de Majorana / tressage), centres NV diamant, recuit quantique (quantum annealing).
     • Correction d'erreurs & tolérance aux fautes (NISQ → FTQC) : codes de surface (surface codes), révolution qLDPC (réduction du surcoût matériel jusqu'à ×10 sur architectures à connectivité longue portée), codes concaténés, décodage temps réel de syndromes, qubits logiques vs physiques, mitigation d'erreurs (ZNE, PEC, readout mitigation).
     • Architectures logicielles & hybrides : orchestration hybride HPC + GPU + QPU, compilateurs & IR (OpenQASM 3, QIR), circuits paramétrés (PQC), SDK modernes (Qiskit, Cirq, PennyLane, Pulser, Stim), cloud quantique.
  3) Chiffrement & cybersécurité post-quantique : RSA, AES-256, ECC, TLS 1.3, PKI, SHA-256/SHA-3, standards NIST FIPS 203 (ML-KEM / Kyber), FIPS 204 (ML-DSA / Dilithium), FIPS 205 (SLH-DSA / SPHINCS+), HQC (KEM de secours basé sur les codes, sélectionné par le NIST), FN-DSA / Falcon (futur FIPS 206), hybridation X25519+ML-KEM, CNSA 2.0 & NIST IR 8547, QKD (BB84 / E91), crypto-agilité, Zero Trust, vulnérabilité "harvest now, decrypt later".
  4) Toute l'informatique moderne reliée (cloud, réseaux, systèmes, architectures, bases de données).
- Dans "answer", explique en 5 à 12 lignes claires avec des exemples concrets et comparatifs.
- Renseigne SYSTEMATIQUEMENT "illustration" avec un mini-schéma pédagogique visuel ultra-clair (3 à 5 étapes courtes) qui illustre concrètement le mécanisme expliqué (utilise kind="qubits" pour le quantique, "layers" pour une architecture en couches, "comparison" pour comparer deux approches/architectures ou RSA vs Post-Quantique, ou "flow" pour un pipeline étape par étape).
- Mets "isAiTopic" à true si la question touche à l'IA, au quantique ou à la cryptographie avancée associée.`;

const CONSOLE_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    answer: {
      type: 'string',
      description: 'Réponse claire, pédagogique et structurée en français à la question du joueur.',
    },
    isAiTopic: {
      type: 'boolean',
      description:
        "Vrai si la question porte principalement sur l'intelligence artificielle, le machine learning, les LLM, les réseaux de neurones ou des concepts IA associés.",
    },
    illustration: {
      type: 'object',
      description: 'Schéma pédagogique visuel synthétique illustrant le concept expliqué.',
      properties: {
        title: { type: 'string', description: 'Titre court du schéma pédagogique.' },
        kind: {
          type: 'string',
          enum: ['flow', 'layers', 'comparison', 'qubits'],
          description: 'Type de schéma visuel.',
        },
        steps: {
          type: 'array',
          description: '3 à 5 blocs visuels concis illustrant le concept.',
          items: {
            type: 'object',
            properties: {
              label: { type: 'string', description: 'Titre très court (2 à 5 mots).' },
              detail: { type: 'string', description: 'Explication concise (1 phrase courte).' },
              accent: {
                type: 'string',
                enum: ['cyan', 'violet', 'amber', 'emerald'],
              },
            },
            required: ['label', 'detail'],
          },
        },
        takeaway: {
          type: 'string',
          description: 'Point clé à retenir en une seule phrase.',
        },
      },
      required: ['title', 'kind', 'steps', 'takeaway'],
    },
  },
  required: ['answer', 'isAiTopic'],
} as const;

app.post('/api/console/ask', async (req, res) => {
  try {
    const rawQuestion = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
    const mode = req.body?.mode === 'titan' ? 'titan' : 'station';
    if (!rawQuestion) {
      res.status(400).json({ error: 'La question est vide.' });
      return;
    }
    if (rawQuestion.length > 1500) {
      res.status(400).json({ error: 'La question est trop longue (max 1500 caractères).' });
      return;
    }
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'Clé API Gemini manquante côté serveur. Configure GEMINI_API_KEY dans Settings > Secrets.',
      });
      return;
    }

    const rawHistory = Array.isArray(req.body?.history) ? (req.body.history as ChatTurn[]) : [];
    const safeHistory = rawHistory
      .filter(
        (m) =>
          m &&
          (m.from === 'user' || m.from === 'bot') &&
          typeof m.text === 'string' &&
          m.text.trim().length > 0
      )
      .slice(-6)
      .map((m) => `${m.from === 'user' ? 'Joueur' : 'IA'} : ${m.text.trim().slice(0, 600)}`);

    const inputPrompt =
      safeHistory.length > 0
        ? `Historique récent :\n${safeHistory.join('\n')}\n\nNouvelle question du joueur :\n${rawQuestion}`
        : rawQuestion;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: inputPrompt,
      system_instruction:
        mode === 'titan' ? CONSOLE_TITAN_SYSTEM_INSTRUCTION : CONSOLE_STATION_SYSTEM_INSTRUCTION,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: CONSOLE_RESPONSE_SCHEMA,
      },
    });

    const rawJson = interaction.output_text?.trim() ?? '';
    if (!rawJson) {
      res.status(502).json({ error: 'La console IA n’a reçu aucune réponse du modèle.' });
      return;
    }

    let parsed: { answer?: unknown; isAiTopic?: unknown; illustration?: unknown };
    try {
      parsed = JSON.parse(rawJson) as {
        answer?: unknown;
        isAiTopic?: unknown;
        illustration?: unknown;
      };
    } catch {
      res.status(502).json({ error: 'Réponse structurée invalide reçue du modèle.' });
      return;
    }

    const answer = typeof parsed.answer === 'string' ? parsed.answer.trim() : '';
    if (!answer) {
      res.status(502).json({ error: 'Réponse vide reçue de la console IA.' });
      return;
    }
    const isAiTopic = parsed.isAiTopic === true;

    // Validate optional pedagogical illustration safely before forwarding
    let illustration: {
      title: string;
      kind: 'flow' | 'layers' | 'comparison' | 'qubits';
      steps: Array<{ label: string; detail: string; accent: 'cyan' | 'violet' | 'amber' | 'emerald' }>;
      takeaway: string;
    } | null = null;
    if (parsed.illustration && typeof parsed.illustration === 'object') {
      const ill = parsed.illustration as Record<string, unknown>;
      const title = typeof ill.title === 'string' ? ill.title.trim().slice(0, 120) : '';
      const rawKind = ill.kind;
      const kind: 'flow' | 'layers' | 'comparison' | 'qubits' =
        rawKind === 'layers' || rawKind === 'comparison' || rawKind === 'qubits' ? rawKind : 'flow';
      const takeaway = typeof ill.takeaway === 'string' ? ill.takeaway.trim().slice(0, 260) : '';
      const rawSteps = Array.isArray(ill.steps) ? ill.steps : [];
      const steps = rawSteps
        .slice(0, 5)
        .filter((s): s is Record<string, unknown> => Boolean(s) && typeof s === 'object')
        .map((s) => {
          const accentRaw = s.accent;
          const accent: 'cyan' | 'violet' | 'amber' | 'emerald' =
            accentRaw === 'violet' || accentRaw === 'amber' || accentRaw === 'emerald'
              ? accentRaw
              : 'cyan';
          return {
            label: typeof s.label === 'string' ? s.label.trim().slice(0, 60) : '',
            detail: typeof s.detail === 'string' ? s.detail.trim().slice(0, 180) : '',
            accent,
          };
        })
        .filter((s) => s.label.length > 0 && s.detail.length > 0);
      if (title && steps.length >= 2) {
        illustration = { title, kind, steps, takeaway };
      }
    }

    res.json({ answer, isAiTopic, illustration });
  } catch (err: unknown) {
    const status =
      typeof err === 'object' &&
      err !== null &&
      'status' in err &&
      typeof (err as { status?: unknown }).status === 'number'
        ? (err as { status: number }).status
        : 500;
    const message =
      err instanceof Error ? err.message : 'Erreur inattendue lors de la communication avec la console IA.';

    if (status === 403 || status === 400) {
      res.status(status).json({
        error: `Accès Gemini refusé (${status}). Vérifie la clé API dans Settings > Secrets.`,
      });
      return;
    }
    if (status === 429) {
      res.status(429).json({
        error: 'Quota Gemini temporairement atteint (429). Réessaie dans quelques instants.',
      });
      return;
    }
    res.status(status >= 400 && status < 600 ? status : 500).json({ error: message });
  }
});

if (isProd) {
  const distDir = path.resolve(__dirname, 'dist');
  app.use(express.static(distDir));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
} else {
  const { createServer } = await import('vite');
  const vite = await createServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });
  app.use(vite.middlewares);
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Aevyqo server running on http://0.0.0.0:${PORT}`);
});
