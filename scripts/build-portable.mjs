import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { build } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outDir = path.join(rootDir, 'tech-quest-game');
const publicDir = path.join(rootDir, 'public');
const zipOutPath = path.join(publicDir, 'tech-quest-game.zip');

process.env.NODE_ENV = 'production';

// Precomputed IEEE 802.3 CRC-32 table
const CRC_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[i] = c >>> 0;
}

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = CRC_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function toDosDateTime(date) {
  const year = Math.max(1980, date.getFullYear());
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const seconds = Math.floor(date.getSeconds() / 2);
  const dosTime = ((hours & 0x1f) << 11) | ((minutes & 0x3f) << 5) | (seconds & 0x1f);
  const dosDate = (((year - 1980) & 0x7f) << 9) | ((month & 0x0f) << 5) | (day & 0x1f);
  return { dosTime, dosDate };
}

function collectFilesRecursive(dirPath, prefix) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name));
  const items = [];
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    const relPath = `${prefix}/${entry.name}`;
    if (entry.isDirectory()) {
      items.push({ zipName: `${relPath}/`, isDir: true, fullPath });
      items.push(...collectFilesRecursive(fullPath, relPath));
    } else if (entry.isFile()) {
      items.push({ zipName: relPath, isDir: false, fullPath });
    }
  }
  return items;
}

function buildStandardZip(sourceDir, folderName) {
  const rawItems = collectFilesRecursive(sourceDir, folderName);
  // Add root folder entry at the end or beginning; placing files first ensures standard magic detection,
  // while DOS directory entry ensures every extractor creates the folder cleanly.
  const allItems = [
    ...rawItems,
    { zipName: `${folderName}/`, isDir: true, fullPath: sourceDir },
  ];

  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const item of allItems) {
    const stat = fs.statSync(item.fullPath);
    const { dosTime, dosDate } = toDosDateTime(stat.mtime);
    const nameBuf = Buffer.from(item.zipName, 'utf8');
    // Set UTF-8 flag (bit 11) only if non-ASCII characters appear
    const isAscii = [...item.zipName].every((ch) => ch.charCodeAt(0) < 128);
    const flags = isAscii ? 0x0000 : 0x0800;

    let rawBuf = Buffer.alloc(0);
    let compBuf = Buffer.alloc(0);
    let method = 0;
    let crc = 0;

    if (!item.isDir) {
      rawBuf = fs.readFileSync(item.fullPath);
      crc = crc32(rawBuf);
      const deflated = zlib.deflateRawSync(rawBuf, { level: 9 });
      if (deflated.length < rawBuf.length) {
        compBuf = deflated;
        method = 8; // DEFLATE
      } else {
        compBuf = rawBuf;
        method = 0; // STORE
      }
    }

    // Local File Header (30 bytes + filename)
    const lfh = Buffer.alloc(30 + nameBuf.length);
    lfh.writeUInt32LE(0x04034b50, 0);
    lfh.writeUInt16LE(20, 4); // PKZIP 2.0 extract version
    lfh.writeUInt16LE(flags, 6);
    lfh.writeUInt16LE(method, 8);
    lfh.writeUInt16LE(dosTime, 10);
    lfh.writeUInt16LE(dosDate, 12);
    lfh.writeUInt32LE(crc, 14);
    lfh.writeUInt32LE(compBuf.length, 18);
    lfh.writeUInt32LE(rawBuf.length, 22);
    lfh.writeUInt16LE(nameBuf.length, 26);
    lfh.writeUInt16LE(0, 28); // extra length
    nameBuf.copy(lfh, 30);

    localParts.push(lfh, compBuf);

    // Central Directory Header (46 bytes + filename)
    const cdh = Buffer.alloc(46 + nameBuf.length);
    cdh.writeUInt32LE(0x02014b50, 0);
    cdh.writeUInt16LE(0x0014, 4); // Made by MS-DOS / PKZIP 2.0 (maximally portable)
    cdh.writeUInt16LE(20, 6); // Version needed 2.0
    cdh.writeUInt16LE(flags, 8);
    cdh.writeUInt16LE(method, 10);
    cdh.writeUInt16LE(dosTime, 12);
    cdh.writeUInt16LE(dosDate, 14);
    cdh.writeUInt32LE(crc, 16);
    cdh.writeUInt32LE(compBuf.length, 20);
    cdh.writeUInt32LE(rawBuf.length, 24);
    cdh.writeUInt16LE(nameBuf.length, 28);
    cdh.writeUInt16LE(0, 30); // extra length
    cdh.writeUInt16LE(0, 32); // comment length
    cdh.writeUInt16LE(0, 34); // disk number start
    cdh.writeUInt16LE(0, 36); // internal attrs
    cdh.writeUInt32LE(item.isDir ? 0x00000010 : 0x00000020, 38); // DOS DIR / ARCHIVE attr
    cdh.writeUInt32LE(offset, 42);
    nameBuf.copy(cdh, 46);

    centralParts.push(cdh);
    offset += lfh.length + compBuf.length;
  }

  const cdBuf = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4); // disk number
  eocd.writeUInt16LE(0, 6); // start disk
  eocd.writeUInt16LE(allItems.length, 8);
  eocd.writeUInt16LE(allItems.length, 10);
  eocd.writeUInt32LE(cdBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20); // comment length

  return Buffer.concat([...localParts, cdBuf, eocd]);
}

function verifyZipBuffer(zipBuf) {
  if (zipBuf.length < 22 || zipBuf.readUInt32LE(0) !== 0x04034b50) {
    throw new Error('Invalid ZIP header');
  }
  const eocdOff = zipBuf.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  if (eocdOff < 0) {
    throw new Error('Missing EOCD record');
  }
  const totalEntries = zipBuf.readUInt16LE(eocdOff + 10);
  const cdOffset = zipBuf.readUInt32LE(eocdOff + 16);
  let pos = cdOffset;
  for (let i = 0; i < totalEntries; i++) {
    if (zipBuf.readUInt32LE(pos) !== 0x02014b50) {
      throw new Error(`Invalid Central Directory signature at entry ${i}`);
    }
    const method = zipBuf.readUInt16LE(pos + 10);
    const expectedCrc = zipBuf.readUInt32LE(pos + 16);
    const compSize = zipBuf.readUInt32LE(pos + 20);
    const rawSize = zipBuf.readUInt32LE(pos + 24);
    const nameLen = zipBuf.readUInt16LE(pos + 28);
    const extraLen = zipBuf.readUInt16LE(pos + 30);
    const commentLen = zipBuf.readUInt16LE(pos + 32);
    const lfhOffset = zipBuf.readUInt32LE(pos + 42);
    const name = zipBuf.toString('utf8', pos + 46, pos + 46 + nameLen);

    if (zipBuf.readUInt32LE(lfhOffset) !== 0x04034b50) {
      throw new Error(`Invalid Local File Header for ${name}`);
    }
    const lfhNameLen = zipBuf.readUInt16LE(lfhOffset + 26);
    const lfhExtraLen = zipBuf.readUInt16LE(lfhOffset + 28);
    const dataStart = lfhOffset + 30 + lfhNameLen + lfhExtraLen;
    const compData = zipBuf.subarray(dataStart, dataStart + compSize);
    const inflated = method === 8 ? zlib.inflateRawSync(compData) : compData;
    if (inflated.length !== rawSize) {
      throw new Error(`Size mismatch for ${name}: got ${inflated.length}, expected ${rawSize}`);
    }
    if (crc32(inflated) !== expectedCrc) {
      throw new Error(`CRC32 mismatch for ${name}`);
    }
    pos += 46 + nameLen + extraLen + commentLen;
  }
}

async function buildPortableFolder() {
  await build({
    root: rootDir,
    configFile: false,
    mode: 'production',
    base: './',
    publicDir: false,
    plugins: [react(), tailwindcss()],
    define: {
      'process.env.NODE_ENV': '"production"',
    },
    resolve: {
      alias: {
        '@': rootDir,
      },
    },
    build: {
      target: ['chrome100', 'firefox100', 'edge100', 'safari15'],
      outDir,
      emptyOutDir: true,
      cssCodeSplit: false,
      minify: 'esbuild',
      lib: {
        entry: path.join(rootDir, 'src/main.tsx'),
        name: 'TechQuestApp',
        formats: ['iife'],
        fileName: () => 'app.js',
      },
      rollupOptions: {
        output: {
          assetFileNames: (assetInfo) => {
            if (assetInfo.names?.some((n) => n.endsWith('.css')) || assetInfo.name?.endsWith('.css')) {
              return 'style.css';
            }
            return '[name][extname]';
          },
        },
      },
    },
  });

  // Ensure CSS file is named style.css regardless of Vite/Rolldown default naming
  const files = fs.readdirSync(outDir);
  const cssFile = files.find((f) => f.endsWith('.css') && f !== 'style.css');
  if (cssFile) {
    fs.renameSync(path.join(outDir, cssFile), path.join(outDir, 'style.css'));
  }

  // No external image assets required by runtime (all 3D textures and portraits are procedural/inline SVG)

  // Write standalone index.html compatible with static web hosting AND file://
  const portableHtml = `<!doctype html>
<html lang="fr" class="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <title>Tech Quest – Mission Enquêteur Tech</title>
    <meta
      name="description"
      content="Jeu éducatif interactif pour maîtriser la visioconférence Cisco, la téléphonie IP, les réseaux LAN/Wi-Fi/WAN, Google Workspace, Active Directory, Exchange, PKI, Windows et Linux."
    />
    <meta property="og:title" content="Tech Quest – Mission Enquêteur Tech" />
    <meta
      property="og:description"
      content="Explore des mondes thématiques, relève des épreuves interactives et deviens expert IT."
    />
    <meta property="og:type" content="website" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600&family=Outfit:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
      rel="stylesheet"
    />
    <link rel="stylesheet" href="./style.css" />
    <script defer src="./app.js"></script>
  </head>
  <body class="bg-[#0b1220] text-slate-100 antialiased selection:bg-sky-500/30 selection:text-sky-100">
    <div id="root"></div>
  </body>
</html>
`;
  fs.writeFileSync(path.join(outDir, 'index.html'), portableHtml, 'utf8');

  // Generate up-to-date questions-db.json from src/data/questionsDb.ts using esbuild
  try {
    const esbuild = await import('esbuild');
    const dbBundle = await esbuild.build({
      entryPoints: [path.join(rootDir, 'src/data/questionsDb.ts')],
      bundle: true,
      write: false,
      platform: 'node',
      format: 'cjs',
      target: 'node20',
    });
    const code = dbBundle.outputFiles[0].text;
    const mod = { exports: {} };
    const fn = new Function('exports', 'require', 'module', code);
    fn(mod.exports, () => ({}), mod);
    if (Array.isArray(mod.exports.QUESTIONS_DB)) {
      fs.writeFileSync(
        path.join(outDir, 'questions-db.json'),
        JSON.stringify(mod.exports.QUESTIONS_DB, null, 2),
        'utf8'
      );
    }
  } catch (err) {
    const sourceDb = path.join(rootDir, 'public/assets/aistudio/questions-db__1__562409a1.json');
    if (fs.existsSync(sourceDb)) {
      const raw = fs.readFileSync(sourceDb, 'utf8').replaceAll('&lt;None&gt;', '<None>');
      fs.writeFileSync(path.join(outDir, 'questions-db.json'), raw, 'utf8');
    } else {
      console.warn('Could not generate questions-db.json:', err);
    }
  }

  // Add brief instructions for web hosting and offline usage
  const readme = `Tech Quest – Mission Enquêteur Tech (Dossier prêt pour mise en ligne)
=====================================================================

1. Mettre le jeu en ligne (hébergement statique) :
   Déposez tout le contenu de ce dossier ("tech-quest-game") sur votre hébergeur web
   (Netlify Drop, Vercel, GitHub Pages, Cloudflare Pages, OVH, serveur Apache ou Nginx).
   Aucun serveur Node.js ni base de données n'est nécessaire : le point d'entrée est "index.html".

2. Jouer en local / hors-ligne :
   Ouvrez directement "index.html" dans votre navigateur (ou utilisez le fichier unique "tech-quest-game.html").

(Le fichier questions-db.json est inclus si vous souhaitez importer ou personnaliser votre banque de questions dans Base QCM.)
Note : En mode statique/hors-ligne, tout le jeu et la base de questions fonctionnent sans serveur. Le mode IA en direct de Mr Ping (questions techniques libres) nécessite le serveur Node.js (server.ts) configuré avec une clé GEMINI_API_KEY côté serveur.
`;
  fs.writeFileSync(path.join(outDir, 'README.txt'), readme, 'utf8');

  // Include master prompt if present at workspace root
  const promptSrcPath = path.join(rootDir, 'prompt-tech-quest.txt');
  if (fs.existsSync(promptSrcPath)) {
    fs.copyFileSync(promptSrcPath, path.join(outDir, 'prompt-tech-quest.txt'));
  }

  // Build single self-contained downloadable HTML file (public/tech-quest-game.html)
  const cssContent = fs.readFileSync(path.join(outDir, 'style.css'), 'utf8').replace(/<\/(style)/gi, '<\\/$1');
  const jsContent = fs.readFileSync(path.join(outDir, 'app.js'), 'utf8').replace(/<\/(script)/gi, '<\\/$1');
  const singleFileHtml = `<!doctype html>
<html lang="fr" class="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <title>Tech Quest – Mission Enquêteur Tech (Hors-ligne)</title>
    <meta
      name="description"
      content="Jeu éducatif interactif hors ligne pour maîtriser la visioconférence, la téléphonie IP, les réseaux LAN/Wi-Fi/WAN, Google Workspace, Teams, Active Directory, Exchange, PKI, Windows, Linux, Cybersécurité et Cloud."
    />
    <style>
${cssContent}
    </style>
  </head>
  <body class="bg-[#0b1220] text-slate-100 antialiased selection:bg-sky-500/30 selection:text-sky-100">
    <div id="root"></div>
    <script>
${jsContent}
    </script>
  </body>
</html>
`;
  const singleHtmlOutPath = path.join(publicDir, 'tech-quest-game.html');
  fs.mkdirSync(publicDir, { recursive: true });
  fs.writeFileSync(singleHtmlOutPath, singleFileHtml, 'utf8');

  // Package the complete tech-quest-game folder into public/tech-quest-game.zip using pure PKZIP 2.0
  if (fs.existsSync(zipOutPath)) {
    fs.rmSync(zipOutPath);
  }
  const zipBuffer = buildStandardZip(outDir, 'tech-quest-game');
  verifyZipBuffer(zipBuffer);
  fs.writeFileSync(zipOutPath, zipBuffer);

  // Keep dist/ copies in sync if dist already exists
  const distDir = path.join(rootDir, 'dist');
  if (fs.existsSync(distDir)) {
    fs.writeFileSync(path.join(distDir, 'tech-quest-game.zip'), zipBuffer);
    fs.writeFileSync(path.join(distDir, 'tech-quest-game.html'), singleFileHtml, 'utf8');
  }

  console.log('Portable folder generated at:', outDir);
  console.log('Single-file offline HTML generated at:', singleHtmlOutPath, `(${Buffer.byteLength(singleFileHtml, 'utf8')} bytes)`);
  console.log('Downloadable PKZIP 2.0 archive generated & verified at:', zipOutPath, `(${zipBuffer.length} bytes)`);
}

buildPortableFolder().catch((err) => {
  console.error(err);
  process.exit(1);
});
