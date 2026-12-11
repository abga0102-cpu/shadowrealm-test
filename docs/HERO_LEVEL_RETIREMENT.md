# Hero level retirement — isolated prototype, not release-ready

Owner requested removal of character level-ups, following the Forge Master-style progression model. This branch is intentionally separate from the user's stable preview. Do not merge or point the permanent alias here until the gates, save migration and combat balance are tested.

Implemented: freeze legacy hero level, XP and level-derived point generation; stop campaign XP payouts; hide HUD level/XP bar and level-up popups; preserve gold payouts, equipped gear, stats, unspent legacy points, all saved values and existing power calculation.

Remaining dependencies (audited in core and late authorities):
- Skill unlock and free starter invocation: progression-integration-pack-v305.js uses level 2, its onboarding wrapper and text. Replace with a campaign milestone and preserve existing access.
- Auto skills: tutorial-auto-v100.js requires level 10. Replace with campaign unlock, preserve already earned access.
- Egg slot purchase, clan, chat, raid onboarding and mega bosses: level gates and corresponding UI/action checks. Existing raid onboarding also uses Forge progression; keep its authoritative gate. Preserve every previously unlocked feature.
- Hero Ascension: level 100 requirement, trial label, reset to level 1 and reward path. Rework unlock separately; no new threshold or reward without review. Keep mastery/forge/skill/pet ascensions distinct.
- Existing stat allocations and +5% displayed power per point: preserve for now; removing existing bonuses would be a major balance decision. New heroes no longer earn level points on this branch, so early campaign difficulty must be validated before release.
- Remaining late-loaded scripts, UI copy, save import and regression suites require full audit and mobile verification.
- Do not use a hidden rising hero level as a replacement. Preserve legacy fields only as historical compatibility values, then move gates to explicit Forge/campaign/collection milestones. Mounts are a future separate progression system, not implemented here.

Testing: isolated grant/payout source contract tests and script syntax checks. No full runtime or browser validation. Not suitable for existing player saves yet.

## GO120 gate migration (still experimental)
Proposed campaign floors: skills 2, raid depletion eligibility 3, auto skills/egg slot/clan 10, mega 15. Existing levels and ownership/history grandfather access; the existing Forge depletion rule remains in place. Legacy earned hero ascension eligibility is preserved once without resetting historical level; new hero ascension threshold is deliberately not set pending a balance decision. Existing power bonuses stay intact. Full late-authority integration and early-campaign balance still require browser tests. No promotion to stable preview.
