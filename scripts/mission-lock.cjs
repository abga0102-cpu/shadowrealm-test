#!/usr/bin/env node
// Verrou de mission partagé et atomique entre sessions locales (même clone Git).
// Le verrou vit dans le répertoire commun .git (partagé par tous les worktrees), jamais versionné.
// Atomicité : fs.mkdirSync échoue si le répertoire existe ; la reprise d'un verrou périmé
// est sérialisée par un second répertoire-garde (mkdir atomique) avec revérification de la péremption.
// Limite connue : un crash pendant la garde (quelques ms) laisse une garde reprise après 10 s.
// Usage : node scripts/mission-lock.cjs acquire|heartbeat|release|status [--ttl-min N] [--owner NOM]
// Codes de sortie : 0 succès ; 2 verrou détenu par un autre ; 1 erreur.
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const args = process.argv.slice(2);
const cmd = args[0];
const opt = (name, def) => { const i = args.indexOf(name); return i > -1 ? args[i + 1] : def; };
const ttlMs = Number(opt('--ttl-min', process.env.SR_LOCK_TTL_MIN || 45)) * 60000;
const commonDir = process.env.SR_LOCK_DIR_BASE ||
  path.resolve(execFileSync('git', ['rev-parse', '--git-common-dir'], { encoding: 'utf8' }).trim());
const lockDir = path.join(commonDir, 'shadowreach-mission.lock');
const infoFile = path.join(lockDir, 'owner.json');

function read() { try { return JSON.parse(fs.readFileSync(infoFile, 'utf8')); } catch (_) { return null; } }
function stat() { try { return fs.statSync(infoFile); } catch (_) { return null; } }
function out(o) { console.log(JSON.stringify(o)); }

function tryCreate(token) {
  try { fs.mkdirSync(lockDir); } catch (e) { if (e.code === 'EEXIST') return false; throw e; }
  const info = { token, owner: opt('--owner', 'session'), pid: process.pid, host: require('os').hostname(), acquiredAt: Date.now() };
  fs.writeFileSync(infoFile, JSON.stringify(info));
  return true;
}

function isStale() {
  const s = stat();
  if (!s) {
    // Répertoire sans info : création en cours ou crash ; périmé seulement après un court délai.
    try { return Date.now() - fs.statSync(lockDir).mtimeMs > 10000; } catch (_) { return false; }
  }
  return Date.now() - s.mtimeMs > ttlMs;
}

if (cmd === 'acquire') {
  const token = crypto.randomBytes(16).toString('hex');
  if (!tryCreate(token)) {
    if (!isStale()) { out({ acquired: false, holder: read() }); process.exit(2); }
    // Garde de reprise : un seul processus à la fois peut remplacer un verrou périmé,
    // et la péremption est revérifiée sous garde pour ne jamais détruire un verrou tout juste repris.
    const guard = lockDir + '.takeover';
    try { fs.mkdirSync(guard); } catch (e) {
      if (e.code === 'EEXIST') {
        try { if (Date.now() - fs.statSync(guard).mtimeMs > 10000) fs.rmdirSync(guard); } catch (_) {}
        out({ acquired: false, reason: 'takeover-in-progress', holder: read() }); process.exit(2);
      }
      throw e;
    }
    let ok = false;
    try {
      if (isStale()) { fs.rmSync(lockDir, { recursive: true, force: true }); ok = tryCreate(token); }
    } finally { try { fs.rmdirSync(guard); } catch (_) {} }
    if (!ok) { out({ acquired: false, reason: 'not-stale-or-lost', holder: read() }); process.exit(2); }
  }
  out({ acquired: true, token, ttlMin: ttlMs / 60000, note: 'Conserver le token ; heartbeat régulier ; release en fin de session.' });
} else if (cmd === 'heartbeat' || cmd === 'release') {
  const token = opt('--token');
  const info = read();
  if (!info || info.token !== token) { out({ ok: false, reason: 'not-holder', holder: info }); process.exit(2); }
  if (cmd === 'heartbeat') { const now = new Date(); fs.utimesSync(infoFile, now, now); out({ ok: true }); }
  else { fs.rmSync(lockDir, { recursive: true, force: true }); out({ ok: true, released: true }); }
} else if (cmd === 'status') {
  const info = read();
  out({ locked: !!info, stale: info ? isStale() : false, holder: info && { owner: info.owner, pid: info.pid, acquiredAt: new Date(info.acquiredAt).toISOString() } });
} else {
  console.error('Usage: node scripts/mission-lock.cjs acquire|heartbeat --token T|release --token T|status [--ttl-min N] [--owner NOM]');
  process.exit(1);
}
