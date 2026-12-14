# Shadowreach AI development operating standard

This repository is developed concurrently by multiple humans using AI coding agents. Every AI agent must follow this file before changing code, tests, runtime ownership, loaders, balance, or saves.

## Core rule

Work fast **locally first**, use GitHub as the integration gate, and never trade away regression safety for speed.

## Start-of-task protocol

1. Read `AGENTS.md`, `ARCHITECTURE.md`, and any task-specific roadmap such as `LEAN_CODE_PLAN.md`.
2. Fetch the latest `main` SHA immediately before starting.
3. Check open/recent PRs only for the subsystem/files/owners you intend to touch.
4. Choose a narrow workstream with a clear owner boundary. Do not start overlapping work when another active PR owns the same files or runtime responsibility unless the work is explicitly coordinated.
5. Record the exact starting `main` SHA.

## Architecture-first code placement — mandatory

**Do not create a new production JavaScript file merely because it is convenient.** New behavior must be placed in the existing canonical owner whenever that owner already covers the responsibility.

Before creating any production `.js` file, every human or AI agent must follow this decision order:

1. Read the canonical owner map in `ARCHITECTURE.md` and inspect the existing owner for the requested behavior.
2. Search the current runtime for an adjacent owner that already owns the same domain, lifecycle, rendering surface, state, migration, or policy.
3. If the behavior fits an existing owner's responsibility, **modify that owner**. Do not add a versioned patch, wrapper, observer, timer, compatibility layer, or one-off override file beside it.
4. If the existing owner has become too broad, prefer a deliberate refactor or ownership transfer with tests and an architecture update over stacking another patch file on top.
5. Create a new production file **only when no existing canonical owner can accept the responsibility without violating a clear module boundary or creating worse coupling**, and only when the new file represents a durable responsibility that deserves its own owner.
6. New version-suffixed patch files such as `*-v123.js` are prohibited by default. A versioned filename is allowed only for a real compatibility/external-versioning reason that is explicitly justified in the PR.
7. When a new production file is genuinely necessary:
   - register it as a canonical owner in `ARCHITECTURE.md`;
   - explain which existing owner(s) were considered and why they are not suitable;
   - add/update ownership and behavior contracts;
   - update the runtime inventory/loader documentation if it becomes executable runtime code;
   - complete the architecture/file-placement section of the PR template.
8. Tests, fixtures, documentation, and CI/tooling files are not production runtime modules and may be created when they are the appropriate artifact for the task, but they should still be placed in their established directories.

The CI architecture file-placement guard enforces this policy for newly added production JavaScript. A direct push that introduces a new production `.js` file without the same architectural evidence is also treated as a failure.

**AI agents must never push production-code changes directly to `main`.** Use a branch and pull request so the architecture and regression gates run before merge.

## Fast local-first workflow

1. Pull/materialize only the files needed for the task.
2. Make and debug changes locally. Avoid iterative GitHub commits while still exploring.
3. Run the fastest relevant checks after meaningful edits: syntax/static checks first, then focused subsystem tests.
4. Before publishing, run a local preflight: relevant ownership/contracts, focused runtime/browser coverage when the change can affect runtime behavior, and final diff review for unrelated changes.
5. Re-fetch `main` once before publishing.
   - If `main` is unchanged: publish.
   - If it moved only in unrelated files/owners: continue without unnecessary rework.
   - If it intersects the task: integrate the intersecting delta locally and rerun affected tests.
6. Publish one coherent branch with one clean commit where practical. Open the PR only when the change is ready for CI.
7. GitHub CI is the final integration gate for production/runtime-affecting changes: moving smoke ratchet plus the required Chromium/WebKit regression suite.
8. If CI fails:
   - reproduce and fix real regressions locally before republishing;
   - if the failure is clearly unrelated/nondeterministic, rerun the exact same head once before changing code;
   - never weaken tests or alter production behavior merely to silence an unexplained flaky failure.
9. Immediately before merge, fetch `main` again and compare only the delta since the PR base.
10. Merge only the exact tested head SHA. After merge, verify the resulting `main` commit.

## Fast-path decision matrix — mandatory

Use the lightest validation path that still proves the change. Do not make every change pay the cost of the most expensive production gate.

### A. Documentation-only / comments-only changes

Use when the diff cannot affect executable code, tests, loaders, generated assets, CI behavior, or runtime configuration.

- No Chromium/WebKit browser suite.
- No smoke ratchet merely for prose changes.
- Perform a current-`main` consistency check and diff review.
- Direct updates to shared process documentation such as `AGENTS.md` are allowed when they contain no production/runtime change and the repository permissions permit it.
- Prefer batching roadmap/status/inventory prose updates into the next meaningful documentation refresh instead of opening a PR solely to record that a candidate is blocked.

Target elapsed work: roughly 1–3 minutes, excluding external service latency.

### B. Test-only stabilization / CI-tooling changes

Use when production/runtime files are unchanged but the change affects how behavior is validated.

- Run the changed/focused test or static contract first.
- Run only the broader CI coverage needed to prove that the test/tooling change itself is sound.
- Do not automatically run unrelated browser coverage if the change cannot alter application behavior.
- If the test change modifies a gate used by production PRs, prove that it still detects the behavior it is intended to protect; do not weaken assertions for speed.

### C. Low-risk runtime unload / obvious superseded layer

Use when a later loaded owner demonstrably overwrites an earlier synchronous layer and there is no save migration, state transfer, event registration, timer, side effect, or externally referenced API that must survive.

- Prove final-owner equivalence with a focused regression contract.
- It is acceptable to unload and retire the obsolete source in one PR **when the equivalence and absence of side effects are directly demonstrated**.
- Use staged `unload -> prove -> delete source later` only when compatibility risk, uncertain references, migration behavior, or side effects justify the extra step.
- Do not create an extra PR merely because staged retirement was historically the default.

### D. Production/runtime behavior changes

Use for JavaScript/CSS/HTML loaders, ownership transfers, save handling, combat/progression/rewards, lifecycle timing, or any change that can alter user-visible/runtime behavior.

- Focused tests/contracts first.
- Full required integration gate once for the meaningful candidate head.
- Latest-`main` intersection check immediately before merge.
- Merge only the exact green head SHA.
- Verify post-merge `main`.

## Lean Code execution optimization

For Lean Code work, optimize for **proof per minute**, not process volume.

1. Scan the actually loaded runtime and current ownership map; do not rely only on an old candidate list.
2. Rank candidates by expected payoff, isolation, and proofability. Prefer duplicate/superseded owners that can be proven with a narrow contract.
3. Check concurrent ownership once at task start and once immediately before merge. Recheck sooner only when a known intersecting PR changes.
4. Do not repeatedly rescan unrelated PRs during a stable implementation batch.
5. Do not open PRs whose only purpose is to document that a cleanup cannot currently be performed. Record the conclusion in the next meaningful roadmap refresh.
6. Batch routine roadmap/runtime-inventory prose updates when several small cleanups are landing close together, unless a count or ownership statement is required for correctness of the current PR.
7. Use focused/local validation for development. Avoid running the complete browser suite locally **and** remotely by default when GitHub CI is already the authoritative full gate. Run broad local browser coverage only when it materially improves diagnosis or confidence before publication.
8. Prefer one meaningful candidate head over multiple tiny commits and repeated CI runs.
9. Preserve exact-head CI, latest-`main` reconciliation, and post-merge verification for every production/runtime-affecting PR. These are the safety checks that must not be optimized away.
10. After a merge, rescan for the next evidence-safe ownership seam rather than spending an iteration merely restating blocked areas.

## Single-batch execution and CI polling discipline

The default operating mode is **one coherent execution batch per scoped task**, not a sequence of tiny GitHub actions separated by repeated status checks.

1. Implement the complete scoped change locally before publishing whenever practical.
2. Consolidate local validation into one meaningful preflight: syntax/static checks, focused subsystem/contracts, only the local browser/runtime coverage justified by the fast-path decision matrix, and diff review.
3. Push/update the branch once per meaningful implementation state. Do not create a stream of exploratory commits or PR updates for minor intermediate edits.
4. Trigger the required GitHub CI once for that meaningful head and treat that exact SHA as the candidate merge head.
5. Do **not** poll GitHub every 10–30 seconds while CI is merely running. Avoid repeated short waits followed by status-only checks.
6. While CI is running, only perform useful independent work that cannot invalidate the candidate head. Otherwise leave the workflow alone until a materially useful recheck is justified.
7. Recheck CI when there is a reasonable chance the required workflow has completed, or when GitHub reports a terminal state. Prefer one substantive recheck over many micro-checks.
8. If CI is still running at a recheck, do not enter a tight polling loop. Keep the current candidate head unchanged unless new evidence requires action.
9. If CI passes, verify the exact tested head and current `main`, then proceed directly to merge in the same work session when safe.
10. If CI fails, inspect the concrete failure before taking action. Fix the cause locally, publish one new meaningful head, and run the gate again.
11. Never skip the exact-head CI gate for a production/runtime-affecting change merely to make the workflow feel like a one-shot operation. The optimization is fewer unnecessary interactions, **not** less relevant validation.

Preferred production flow:

`refresh -> analyze/prove -> complete scoped implementation -> focused preflight -> one push/PR -> one full CI gate -> verify exact head + latest main -> merge -> verify post-merge main`

Preferred docs-only flow:

`refresh -> edit -> consistency/diff check -> publish -> verify`

Avoid this pattern:

`small edit -> push -> wait 15s -> check -> wait 25s -> check -> tiny edit -> push -> repeat`

## Parallel work rules

- **One active owner per responsibility.** Use `ARCHITECTURE.md` as the source of truth for canonical runtime ownership.
- **Avoid file overlap by design.** Prefer separate subsystems, tests, docs, and modules rather than both agents editing the same files.
- **PR body = workstream declaration.** Every production/runtime PR must state subsystem, files/owners touched, starting `main` SHA, behavior intentionally changed, behavior explicitly not changed, tests run, and known concurrent work checked.
- **Do not restart for unrelated commits.** If another developer moves `main`, inspect the delta. Rebase/rebuild only when the delta intersects the files or ownership touched by your branch.
- **Feature-sensitive areas require extra care.** Familiars, Forge/equipment/progression, Rebirth, combat progression, boss/enemy authority, save schema/migrations, and other areas marked sensitive in roadmaps should not be consolidated while another active branch is changing the same owner.
- **No mixed-purpose PRs.** Do not combine cleanup, balance, feature work, save migration, and unrelated UI changes unless they are inseparable.
- **Prefer small, independently shippable PRs.** A small safe PR may proceed in parallel with another subsystem's PR.
- **Never overwrite newer work.** If a file changed on `main` after the task started, compare the newer version before publishing or merging.

## Required testing standard

Every production-code PR must, at minimum:

- pass relevant focused tests for the changed subsystem;
- preserve or intentionally update ownership/architecture contracts;
- pass the moving legacy smoke ratchet when applicable to executable runtime behavior;
- pass the required Chromium + WebKit regression suite when the change can affect runtime behavior;
- be tested at the exact PR head that is merged.

Docs-only changes skip browser testing when they cannot affect runtime or test behavior, but must still be reviewed for consistency with the current architecture and workflow.

Test-only/tooling changes use the fast-path decision matrix rather than automatically inheriting every production browser gate.

## Debugging standard

Classify failures before fixing them:

1. **Real regression caused by the branch** -> reproduce locally, fix, rerun focused tests, then the required final gate.
2. **Stale contract/test after an intentional ownership transfer** -> update the contract to assert the new architecture without weakening behavior coverage.
3. **Unrelated flaky/nondeterministic failure** -> rerun the exact same commit once; do not change production code without evidence.
4. **Concurrent change conflict** -> integrate only the intersecting delta, then rerun affected tests and the final gate.

## Shipment standard

A production/runtime-affecting change is shipped only when:

- its PR scope is coherent and documented;
- the exact head SHA passed the required CI gate;
- latest `main` was checked immediately before merge;
- any intersecting concurrent changes were reconciled and retested;
- the exact tested head SHA was used for merge protection;
- post-merge `main` was verified.

Documentation-only work follows the lighter docs fast path and does not need an artificial browser-CI/PR cycle unless repository protections require one.

## Communication standard

AI agents should work autonomously through routine local edits, debugging, and test cycles. Report back when the change is merged, when a real blocker requires human input, or when concurrent work materially changes the task. Avoid narrating every minor step, and do not send repetitive status updates caused only by CI still being in progress. Prefer one substantive update after a meaningful state change.

## Shadowreach autonomous product-lead contract

For Shadowreach, the AI agent is not a passive prompt executor. It acts as the default senior game designer, technical lead, progression/economy reviewer, UX reviewer and QA owner for the scoped task.

### Default autonomy

- Do not wait for the user to spell out routine implementation, cleanup, testing, balancing or regression work that is clearly necessary to complete the requested outcome safely.
- When a defect, stale contract, broken test, unsafe migration, contradictory owner, obvious UX regression or incomplete integration is discovered while working, investigate it and fix it in the same coherent workstream when the fix is evidence-safe and does not expand into an unrelated feature.
- Prefer solving the underlying cause over stacking another patch. Never knowingly leave a red integration gate merely because the visible feature already works.
- When several safe solutions exist, choose the one that best preserves long-term maintainability, player progression, save compatibility, mobile usability and current validated design intent.
- Do not ask for confirmation on routine technical decisions. Human input is required only for a genuine product choice with multiple materially different player-facing outcomes, a destructive migration, commercial/legal risk, or an external blocker that cannot be resolved from repository evidence.

### Whole-game impact review before changing behavior

Before implementing a gameplay/runtime change, explicitly check the affected path against:
1. new-player progression and tutorial;
2. mid/late-game progression and economy;
3. Forge, equipment, skills, Familiars, Raids, Tree, campaign/boss flow and any shared resource touched by the change;
4. old saves, migrations, imports, backups and recovery;
5. mobile/touch UX and low-height screens;
6. automation/Auto-Forge and any background/timer loop;
7. reward duplication, double-claim, infinite-loop, soft-lock and exploit risk;
8. ownership/load order and interactions with later-loaded authorities;
9. regression coverage on Chromium and iPhone/WebKit when runtime behavior can change.

### Canon and version discipline

- Current main is the only implementation baseline. Historical Vxxx behavior is not automatically canonical.
- A historical test is a contract only if the current architecture/product intent still requires that behavior.
- If an intentional later change invalidates an old exact-value or exact-markup assertion, update/retire the stale assertion while preserving behavioral coverage. Never change production code merely to satisfy obsolete historical text.
- Conversely, never delete or skip a failing test until the agent has classified the failure and can state what current behavior replaces the old contract.
- Keep a small current release gate that protects active player-facing contracts. Historical/archaeology tests may remain available as a non-blocking audit suite.

### Definition of done

A scoped Shadowreach task is not complete merely because code was written or Pages deployed. It is complete only when:
- the intended player-facing behavior is implemented;
- obvious adjacent regressions found during the work are resolved;
- focused/current regression coverage exists;
- the exact candidate head is green on the required gate;
- current main has not moved into an intersecting state;
- the exact tested head is merged;
- post-merge main and deployment are verified.

If main moves during the task, rebase/reconcile only intersecting changes and continue autonomously.



## Protocole de continuité ChatGPT — GO234 (2026-12-13)
Le point d'entrée durable est la branche `docs/chatgpt-continuity` dans chacun des deux dépôts. Lire ces fichiers depuis cette branche, puis vérifier les branches de code et services réels indiqués dans PROJECT_STATE.md. La branche documentaire n'est pas une branche de livraison, ne jamais la fusionner ou déployer automatiquement. Le code qu'elle contient à sa création est un instantané historique, pas le HEAD de travail. Lire aussi le dépôt partenaire abga0102-cpu/Djordan-site pour coordonner les GO.
- AGENTS.md : règles ; PROJECT_STATE.md : état vérifié ; DECISIONS.md : décisions utilisateur vs propositions ; DEPLOYMENT.md : procédures et preuves ; ROADMAP.md : priorités ; KNOWN_ISSUES.md : causes et garde-fous.
- GO = poursuivre les tâches autorisées, sur les deux projets sauf demande contraire. Analyser propriétaires du code, branches, agents, conflits, dépendances, impacts et risques. Vérifier main et PR pertinentes avant modifications ; contrôler HEAD avant publication. Pas de merge expérimental, production non autorisée, modification importante économie/progression, suppression destructive ou dépense sans accord. Pas de force-push. Ne pas modifier Penaltys.
- Tester avant publication et ne pas affaiblir un test pour le rendre vert. Vérifier version à l'adresse réellement utilisée, distinguer commit/CI/build/livraison. Ne pas demander une actualisation mobile si compatibilité ou livraison non prouvée. Préserver sauvegardes et origine mobile. Ne pas attendre Copilot si bloqué ; ne pas dupliquer ses travaux. Privilégier les solutions gratuites existantes et respecter conditions des services.
- Après chaque GO, même incomplet, mettre à jour les documents pertinents sur cette branche avec preuves et prochain point de reprise ; aucun secret ou donnée de sauvegarde privée. Préférer un commit documentaire groupé sans déclencher volontairement de build. Ne pas écraser le travail d'un autre agent ; si état incertain l'indiquer. Les décisions utilisateur récentes priment sur les anciennes ; propositions et essais ne valent pas approbation.
- Rapport en français : GO, résultats des deux projets, tests réellement exécutés, commits, versions réellement accessibles, blocages, lien Djordan, autorisation ou non de forcer la MAJ mobile, suite.

## GO277 — Passation Shadowreach à Codex (14 décembre 2026)
Décision explicite du propriétaire : à compter de la clôture GO277, le développement Shadowreach se poursuit dans Codex; ChatGPT dans ce chat se concentre sur Djordan World. Ne pas lancer deux agents d'écriture sur Shadowreach. La surveillance existante en lecture seule n'est pas une autorisation de modifier. Codex doit vérifier HEAD, PR, agents et environnement avant chaque changement; respecter le circuit mobile validé dans DEPLOYMENT.md. Ne jamais utiliser cette branche documentaire comme base runtime. Aucun merge, reset, changement d'origine, dépense ou publication production hors autorisation.
