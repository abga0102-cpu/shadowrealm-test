#!/usr/bin/env node
// Auto-test du verrou de mission : concurrence réelle (processus séparés) dans un répertoire temporaire.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const script = path.join(__dirname, 'mission-lock.cjs');
const base = fs.mkdtempSync(path.join(os.tmpdir(), 'sr-lock-'));
const env = Object.assign({}, process.env, { SR_LOCK_DIR_BASE: base });

function run(args) {
  return new Promise(resolve => {
    const p = spawn(process.execPath, [script, ...args], { env });
    let out = '';
    p.stdout.on('data', d => { out += d; });
    p.on('close', code => { let j = {}; try { j = JSON.parse(out); } catch (_) {} resolve({ code, j }); });
  });
}
function check(name, ok) { console.log((ok ? 'OK   ' : 'FAIL ') + name); if (!ok) process.exitCode = 1; }

(async () => {
  const N = 16;
  let rs = await Promise.all(Array.from({ length: N }, () => run(['acquire'])));
  const winners = rs.filter(r => r.code === 0);
  check('1 seul gagnant parmi ' + N + ' acquisitions simultanées', winners.length === 1);
  const token = winners[0] && winners[0].j.token;

  check('release avec mauvais token refusé', (await run(['release', '--token', 'x'])).code === 2);
  check('heartbeat du détenteur accepté', (await run(['heartbeat', '--token', token])).code === 0);
  check('status indique verrouillé', (await run(['status'])).j.locked === true);
  check('release du détenteur accepté', (await run(['release', '--token', token])).code === 0);
  check('verrou libre après release', (await run(['status'])).j.locked === false);

  // Reprise d'un verrou périmé : TTL quasi nul, plusieurs concurrents.
  await run(['acquire']);
  await new Promise(r => setTimeout(r, 3500));
  rs = await Promise.all(Array.from({ length: N }, () => run(['acquire', '--ttl-min', '0.05'])));
  check('verrou périmé : 1 seul repreneur parmi ' + N, rs.filter(r => r.code === 0).length === 1);

  fs.rmSync(base, { recursive: true, force: true });
})();
