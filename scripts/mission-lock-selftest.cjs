#!/usr/bin/env node
// Tests reproductibles du verrou de mission : vrai dépôt Git temporaire, deux worktrees, processus séparés.
// Usage : node scripts/mission-lock-selftest.cjs   (code de sortie 0 = tous les contrôles réussis)
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn, execFileSync } = require('child_process');

const script = path.join(__dirname, 'mission-lock.cjs');
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'sr-lock-test-'));
const git = (cwd, ...a) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();

const origin = path.join(root, 'origin.git');
const main = path.join(root, 'main');
const wtA = path.join(root, 'wtA');
const wtB = path.join(root, 'wtB');
fs.mkdirSync(origin);
git(origin, 'init', '--bare', '-q');
fs.mkdirSync(main);
git(main, 'init', '-q');
git(main, 'commit', '--allow-empty', '-q', '-m', 'init');
git(main, 'remote', 'add', 'origin', origin);
git(main, 'worktree', 'add', '-q', '-b', 'wa', wtA);
git(main, 'worktree', 'add', '-q', '-b', 'wb', wtB);
const BRANCH = 'copilot/shadowreach-autonomous-development';
const head = git(main, 'rev-parse', 'HEAD');
git(main, 'push', '-q', 'origin', 'HEAD:refs/heads/' + BRANCH);
const lockPath = path.join(fs.realpathSync(main), '.git', 'shadowreach-mission.lock');

let failures = 0;
function check(name, ok) { console.log((ok ? 'OK   ' : 'FAIL ') + name); if (!ok) failures++; }

function run(cwd, ...a) {
  return new Promise(resolve => {
    const env = Object.assign({}, process.env);
    delete env.SR_LOCK_DIR_BASE;
    const p = spawn(process.execPath, [script, ...a], { cwd, env });
    let o = '';
    p.stdout.on('data', d => { o += d; });
    p.on('close', code => { let j = {}; try { j = JSON.parse(o); } catch (_) {} resolve({ code, j }); });
  });
}
const wts = [main, wtA, wtB];
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  // 1. Acquisitions simultanées depuis trois worktrees, plusieurs manches.
  let allOk = true; let token, id;
  for (let round = 0; round < 5; round++) {
    const rs = await Promise.all(Array.from({ length: 18 }, (_, i) => run(wts[i % 3], 'acquire', '--owner', 'p' + i)));
    const w = rs.filter(r => r.code === 0);
    if (w.length !== 1 || rs.filter(r => r.code === 2).length !== 17) allOk = false;
    if (w.length === 1) { token = w[0].j.token; id = w[0].j.id; }
    const rel = await run(wtA, 'release', '--token', token, '--no-publish');
    if (rel.code !== 0) allOk = false;
  }
  check('acquisitions simultanées (5 manches x 18 processus, 3 worktrees) : exactement 1 gagnant, 17 refus', allOk);

  // 2. Le verrou est partagé entre worktrees (même emplacement physique).
  let r = await run(wtA, 'acquire', '--owner', 'A');
  token = r.j.token; id = r.j.id;
  check('verrou pris depuis wtA visible comme détenu depuis wtB et main', (await run(wtB, 'status')).j.locked && (await run(main, 'status')).j.locked);
  check('acquisition refusée depuis un autre worktree', (await run(wtB, 'acquire')).code === 2);
  check('le verrou se trouve dans le .git commun', fs.existsSync(path.join(lockPath, 'owner.json')));

  // 3. Jetons invalides.
  const bad = ['', 'x', token.slice(0, -1) + (token.slice(-1) === 'a' ? 'b' : 'a'), token + '00'];
  let badOk = true;
  for (const t of bad) for (const c of ['assert', 'heartbeat']) if ((await run(wtB, c, '--token', t)).code !== 2) badOk = false;
  for (const t of bad) if ((await run(wtB, 'release', '--token', t, '--no-publish')).code !== 2) badOk = false;
  check('jetons invalides/vides/tronqués/allongés refusés (assert, heartbeat, release)', badOk);
  check('commande sans --token refusée', (await run(wtB, 'release', '--no-publish')).code === 2);
  check('le verrou reste intact après les refus', (await run(wtB, 'assert', '--token', token)).code === 0);

  // 4. Longue inactivité : ancienneté simulée de 10 jours, aucune récupération.
  const old = new Date(Date.now() - 10 * 86400000);
  fs.utimesSync(path.join(lockPath, 'owner.json'), old, old);
  const st = (await run(main, 'status')).j;
  check('status signale l\'inactivité sans récupérer', st.locked === true && st.idleMinutesSinceHeartbeat >= 14000 && st.autoRecovery === false);
  const rs2 = await Promise.all(Array.from({ length: 18 }, (_, i) => run(wts[i % 3], 'acquire')));
  check('après 10 jours d\'inactivité : 18 acquisitions refusées, aucune reprise', rs2.every(x => x.code === 2));
  check('le détenteur légitime garde son verrou et son jeton', (await run(wtA, 'assert', '--token', token)).code === 0);
  check('heartbeat du détenteur accepté', (await run(wtA, 'heartbeat', '--token', token)).code === 0);

  // 5. Release : exige la preuve du HEAD distant.
  check('release sans --expect-head/--no-publish refusée (usage)', (await run(wtA, 'release', '--token', token)).code === 1);
  check('release avec HEAD distant différent refusée, verrou conservé', (await run(wtA, 'release', '--token', token, '--expect-head', 'deadbeef')).code === 2 && (await run(wtA, 'assert', '--token', token)).code === 0);
  check('release avec le HEAD distant exact acceptée', (await run(wtA, 'release', '--token', token, '--expect-head', head)).code === 0);
  check('verrou libre après release', (await run(main, 'status')).j.locked === false);

  // 6. Interruption brutale : un détenteur tué avant release.
  r = await run(wtA, 'acquire', '--owner', 'crash');
  token = r.j.token; id = r.j.id;
  const victim = spawn(process.execPath, ['-e', 'setInterval(()=>{},1000)'], { stdio: 'ignore' });
  await sleep(200); victim.kill('SIGKILL'); await sleep(300);
  check('après arrêt brutal du processus : verrou toujours présent, jamais libéré seul', (await run(wtB, 'status')).j.locked === true && (await run(wtB, 'acquire')).code === 2);

  // 7. Procédure manuelle break : garde-fous et concurrence.
  check('break sans confirmation refusé', (await run(wtB, 'break', '--lock-id', id)).code === 1);
  check('break sans lock-id refusé', (await run(wtB, 'break', '--confirm-owner-stopped')).code === 1);
  check('break avec mauvais lock-id refusé', (await run(wtB, 'break', '--lock-id', 'nope', '--confirm-owner-stopped')).code === 2);
  check('verrou intact après break refusés', (await run(wtA, 'assert', '--token', token)).code === 0);
  const brs = await Promise.all(Array.from({ length: 18 }, (_, i) => run(wts[i % 3], 'break', '--lock-id', id, '--confirm-owner-stopped')));
  check('18 break concurrents du même lock-id : exactement 1 réussit', brs.filter(x => x.code === 0).length === 1);
  const archives = fs.readdirSync(path.join(fs.realpathSync(main), '.git', 'shadowreach-mission.archive'));
  check('le verrou brisé est archivé (non détruit)', archives.length === 1 && archives[0].endsWith(id));
  check('ancien jeton invalide après break', (await run(wtA, 'assert', '--token', token)).code === 2);
  r = await run(wtB, 'acquire', '--owner', 'B');
  check('nouvelle acquisition possible après break', r.code === 0);
  const stale = await run(wtA, 'break', '--lock-id', id, '--confirm-owner-stopped');
  check('un break basé sur l\'ancien lock-id ne touche pas le nouveau verrou', stale.code === 2 && (await run(wtB, 'assert', '--token', r.j.token)).code === 0);
  await run(wtB, 'release', '--token', r.j.token, '--no-publish');

  // 8. Échec fermé.
  const env = Object.assign({}, process.env, { SR_LOCK_DIR_BASE: path.join(root, 'inexistant') });
  const f = await new Promise(res => { const p = spawn(process.execPath, [script, 'acquire'], { cwd: main, env }); p.on('close', c => res(c)); p.stdout.on('data', () => {}); });
  check('répertoire de verrou introuvable : refus fermé (code 3)', f === 3);
  const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'sr-nogit-'));
  const g = await run(outside, 'acquire');
  check('hors dépôt Git : refus fermé (code 3)', g.code === 3);
  fs.rmSync(outside, { recursive: true, force: true });

  try { git(main, 'worktree', 'prune'); } catch (_) {}
  fs.rmSync(root, { recursive: true, force: true });
  console.log(failures ? failures + ' ECHEC(S)' : 'TOUS LES CONTROLES REUSSIS');
  process.exit(failures ? 1 : 0);
})();
