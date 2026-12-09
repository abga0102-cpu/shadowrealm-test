#!/usr/bin/env node
// Verrou de mission exclusif entre sessions locales du même clone Git (tous les worktrees).
//
// Principes de sécurité :
//  - AUCUNE récupération automatique : un verrou n'est jamais supprimé ni repris à cause de son âge,
//    d'un heartbeat expiré ou d'une inactivité. Seul le détenteur (jeton) le libère ; un verrou
//    abandonné exige la procédure manuelle `break` après vérification humaine de l'arrêt du propriétaire.
//  - Acquisition atomique tout-ou-rien : le répertoire du verrou est préparé complet (owner.json inclus)
//    puis publié par rename ; le rename échoue si le verrou existe déjà.
//  - Échec fermé : si l'exclusivité ne peut pas être vérifiée (répertoire commun introuvable, non inscriptible,
//    rename non exclusif), la commande sort avec le code 3 et la session NE DOIT PAS modifier le dépôt.
//
// Commandes (JSON sur stdout) :
//   acquire --owner NOM [--owner-pid PID]     0 = obtenu (token à conserver) ; 2 = détenu ; 3 = non sûr
//   assert --token T                          0 si T détient le verrou (à lancer avant chaque commit/push)
//   heartbeat --token T                       information seulement (aucun effet d'expiration)
//   release --token T (--expect-head SHA | --no-publish)
//        libère. --expect-head exige que origin/copilot/shadowreach-autonomous-development == SHA.
//        --no-publish : fin de session sans publication (rien à vérifier).
//   status                                    état et lock-id ; ne modifie rien
//   break --lock-id ID --confirm-owner-stopped
//        procédure manuelle : archive (sans la détruire) un verrou abandonné.
// Codes : 0 ok ; 1 usage ; 2 refusé (détenu/jeton invalide/id différent) ; 3 exclusivité non garantie.
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const BRANCH = 'copilot/shadowreach-autonomous-development';
const args = process.argv.slice(2);
const cmd = args[0];
const has = name => args.includes(name);
const opt = name => { const i = args.indexOf(name); return i > -1 && i + 1 < args.length ? args[i + 1] : undefined; };
const out = o => console.log(JSON.stringify(o));
const fail = (code, o) => { out(Object.assign({ ok: false }, o)); process.exit(code); };

function resolveBase() {
  if (process.env.SR_LOCK_DIR_BASE) return path.resolve(process.env.SR_LOCK_DIR_BASE);
  try {
    const d = execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    return path.resolve(d);
  } catch (_) { return null; }
}
const base = resolveBase();
if (!base || !fs.existsSync(base)) fail(3, { reason: 'git-common-dir-unavailable', action: 'refuser toute modification' });
const lockDir = path.join(base, 'shadowreach-mission.lock');
const infoFile = path.join(lockDir, 'owner.json');
const guardDir = path.join(base, 'shadowreach-mission.break-guard');
const archiveDir = path.join(base, 'shadowreach-mission.archive');

// Sonde d'exclusivité du système de fichiers : un rename de répertoire sur une cible non vide doit échouer.
function probeExclusivity() {
  const id = process.pid + '-' + crypto.randomBytes(4).toString('hex');
  const a = path.join(base, 'shadowreach-probe-a-' + id), b = path.join(base, 'shadowreach-probe-b-' + id);
  try {
    fs.mkdirSync(a); fs.writeFileSync(path.join(a, 'x'), '1');
    fs.mkdirSync(b); fs.writeFileSync(path.join(b, 'x'), '2');
    try { fs.renameSync(b, a); return false; } catch (_) { return true; }
  } catch (_) { return false; } finally {
    for (const d of [a, b]) { try { fs.rmSync(d, { recursive: true, force: true }); } catch (_) {} }
  }
}

function readInfo() { try { return JSON.parse(fs.readFileSync(infoFile, 'utf8')); } catch (_) { return null; } }
const lockId = info => (info && info.id) || 'incomplete';
function sameToken(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || !a || a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
}
function holderOrFail(token) {
  const info = readInfo();
  if (!info || !sameToken(info.token, token)) fail(2, { reason: 'not-holder', holder: info && { owner: info.owner, id: info.id } });
  return info;
}
const publicInfo = info => info && { id: info.id, owner: info.owner, ownerPid: info.ownerPid, host: info.host, acquiredAt: new Date(info.acquiredAt).toISOString() };

if (cmd === 'acquire') {
  if (!probeExclusivity()) fail(3, { reason: 'exclusive-rename-not-guaranteed', action: 'refuser toute modification' });
  const token = crypto.randomBytes(24).toString('hex');
  const id = crypto.randomBytes(6).toString('hex');
  const staging = path.join(base, 'shadowreach-mission.staging-' + id);
  try {
    fs.mkdirSync(staging);
    fs.writeFileSync(path.join(staging, 'owner.json'), JSON.stringify({
      id, token, owner: opt('--owner') || 'session', ownerPid: Number(opt('--owner-pid')) || null,
      host: os.hostname(), cwd: process.cwd(), acquiredAt: Date.now()
    }));
    try { fs.renameSync(staging, lockDir); }
    catch (e) {
      fs.rmSync(staging, { recursive: true, force: true });
      if (fs.existsSync(lockDir)) fail(2, { acquired: false, reason: 'held', holder: publicInfo(readInfo()) });
      fail(3, { reason: 'acquire-error:' + e.code, action: 'refuser toute modification' });
    }
  } catch (e) {
    try { fs.rmSync(staging, { recursive: true, force: true }); } catch (_) {}
    fail(3, { reason: 'acquire-error:' + e.code, action: 'refuser toute modification' });
  }
  out({ ok: true, acquired: true, token, id, note: 'Garder le token jusqu\'à la publication ET la vérification du HEAD distant, puis release --expect-head.' });
} else if (cmd === 'assert') {
  holderOrFail(opt('--token')); out({ ok: true, holder: true });
} else if (cmd === 'heartbeat') {
  holderOrFail(opt('--token'));
  const now = new Date(); fs.utimesSync(infoFile, now, now);
  out({ ok: true, note: 'Information seulement : aucune expiration automatique.' });
} else if (cmd === 'release') {
  holderOrFail(opt('--token'));
  if (has('--expect-head')) {
    const want = opt('--expect-head');
    let got;
    try { got = execFileSync('git', ['ls-remote', 'origin', 'refs/heads/' + BRANCH], { encoding: 'utf8' }).split(/\s+/)[0]; }
    catch (_) { fail(2, { reason: 'remote-head-unverifiable', note: 'verrou conservé' }); }
    if (!want || got !== want) fail(2, { reason: 'remote-head-mismatch', expected: want, remote: got, note: 'verrou conservé' });
  } else if (!has('--no-publish')) {
    fail(1, { reason: 'release-requires --expect-head SHA or --no-publish' });
  }
  fs.rmSync(lockDir, { recursive: true, force: true });
  out({ ok: true, released: true });
} else if (cmd === 'status') {
  const exists = fs.existsSync(lockDir);
  const info = exists ? readInfo() : null;
  let idleMin = null;
  try { idleMin = Math.round((Date.now() - fs.statSync(infoFile).mtimeMs) / 60000); } catch (_) {}
  out({ locked: exists, incomplete: exists && !info, holder: publicInfo(info), lockId: exists ? lockId(info) : null,
    idleMinutesSinceHeartbeat: idleMin, autoRecovery: false,
    warning: exists ? 'Ne jamais supposer l\'abandon : vérifier l\'arrêt du propriétaire (procédure break du fichier de mission).' : undefined });
} else if (cmd === 'break') {
  if (!has('--confirm-owner-stopped') || !opt('--lock-id')) fail(1, { reason: 'break requires --lock-id ID --confirm-owner-stopped (voir SHADOWREACH_MISSION.md)' });
  try { fs.mkdirSync(guardDir); } catch (_) { fail(2, { reason: 'break-in-progress-or-guard-left', note: 'supprimer manuellement ' + guardDir + ' seulement si aucun break n\'est en cours' }); }
  const guardFail = (code, o) => { try { fs.rmdirSync(guardDir); } catch (_) {} fail(code, o); };
  try {
    if (!fs.existsSync(lockDir)) guardFail(2, { reason: 'no-lock' });
    const id = lockId(readInfo());
    if (id !== opt('--lock-id')) guardFail(2, { reason: 'lock-id-mismatch', current: id });
    fs.mkdirSync(archiveDir, { recursive: true });
    const dest = path.join(archiveDir, new Date().toISOString().replace(/[:.]/g, '-') + '-' + id);
    fs.renameSync(lockDir, dest);
    let archived = null;
    try { archived = JSON.parse(fs.readFileSync(path.join(dest, 'owner.json'), 'utf8')); } catch (_) {}
    if (lockId(archived) !== id) {
      try { fs.renameSync(dest, lockDir); } catch (_) {}
      guardFail(2, { reason: 'lock-changed-during-break', note: 'tentative de restauration effectuée ; relancer status' });
    }
    out({ ok: true, broken: true, archivedTo: dest });
  } finally { try { fs.rmdirSync(guardDir); } catch (_) {} }
} else {
  fail(1, { reason: 'usage', commands: 'acquire|assert|heartbeat|release|status|break' });
}
