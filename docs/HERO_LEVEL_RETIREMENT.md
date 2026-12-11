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

## GO121: experimental global Ascension
Candidate thresholds: defeat campaign bosses at floors 100, 300, 600 (or have already advanced past them). No hero XP, no reset, fixed trial references floor +20 capped at 800. Existing legacy eligibility honored once. Existing payout values and system-specific ascensions preserved, but changing eligibility changes timing of rewards and Divine access: explicit owner approval and balance testing required before promotion. Old saved level, XP, allocated and unspent points stay unchanged. Current combat-derived HP and damage formulas still include old allocated points; base power formula includes +5% per historical point, while late familiar authorities may recompute power. Do not equate this formula with final live power. No balance multiplier changed today. Need actual early campaign replay and active familiar/gear builds before migration decisions.

## GO122 mount system prototype
Six original mounts, four rarities, three roles, campaign unlocks (cleared floors 2/10/30/60/100/150), five mastery ranks earned with 0/2/5/10/20 rehearsal wins. No material spending or random summons yet. Only the equipped mount at the start of a free boss rehearsal affects that fight: weapon damage to boss, damage received, or guard cooldown. No displayed global power or ordinary campaign/raid statistics altered. A bounded optional save field stores active mount and wins. Values and acquisition thresholds are proposals, not approved for production. Existing level-removal and Ascension migration still require live integration and balance testing.

## GO123 three-pet experiment
Reference: community Forge Master Data Wiki (https://forgemaster.pro/pets/pets.html, updated 2026-12-10), three equipped pets contribute additive damage and health. Shadowreach retains its own rarity/species/star/tree values and existing flat stat aggregation; no external numeric curve copied. Existing primary pet remains active, two optional support slots, no automatic equip or duplication. All three raw damage/HP contributions enter the existing V286 Forge/passive multiplier and power estimate. Supporting elemental effects are not stacked. Support pets are protected from normal fusion; legacy primary fusion remains as before. Full pet Ascension retains its pre-existing collection reset behavior, clearing support IDs as well. Three slots available immediately in experiment (unlock stages pending). Mount invocation work deferred in favor of owner pet request. Isolated tests only, runtime UI and balance pending; do not promote stable alias.

## GO124: proposed pet slot milestones and mount duplicate summoning
Pet slot 2 after cleared floor 30, slot 3 after cleared floor 100; existing teams grandfathered and earned capacity preserved after removing a pet. No nerf to individual pet stats; the UI now reads the same V286 raw stat function used in combat instead of a potentially different star multiplier. Three-pet balance and elemental effects still need live validation. Mount summoning prototype: one seal per won rehearsal (if at least one mount unlocked), maximum 100; three seals summon one equally likely duplicate from eligible unlocked mounts; three duplicates of same mount fuse into an evolution star (+2 percentage points of its rehearsal bonus), maximum three stars. Originals never consumed, no normal game currency spent, rarity stays unchanged. All new thresholds/costs are experimental, no stable promotion. Browser/real save and comprehensive balance tests pending.

## GO125 integration checks
Native game-1 source and the actual V286 pet, V294 forge and V303 familiar-star authorities executed in an isolated JS environment. Round-trip native migrate tests use an advanced synthetic account with three pets and mount progress; no real user save read. New optional build fields normalized on migration; valid possessions and historical level/XP/stat fields preserved. Rehearsal callback settlement now single-use. Mount screen has a read-only hypothetical permanent-benefit projection, not live bonuses. Hero XP reward notices removed. Three-pet balance remains unapproved: isolated sample with a fresh base and three rare pets gives damage 22,452 → 69,576, HP 161,701 → 492,981, power 86,807 → 266,820. No arbitrary stat reduction applied. Actual full browser, full late-script stack, mobile and campaign replay are still required.

## GO126 mount active abilities
One activation per rehearsal fight: charge boosts next positive weapon boss hit 35% within 5 seconds; armor mitigates next positive incoming damage 40% within 5 seconds; guard-role resets a currently recharging inactive guard. Experimental only; no permanent stats or material rewards changed. UI artwork not yet implemented. Isolated mechanic tests, not browser validation.

## GO127 stable presentation
Six original lightweight vector crests, shown in stable and rehearsal card; role-based recommendations account for current mastery and stars, with ownership and specialization filters. No permanent bonus activation or changes to economy. These are stylized icons, not finished character or mounted combat sprites. Isolated tests and syntax only.

## GO128 pet team workshop
Bounded shortlist of eight highest raw damage, HP and geometric-mean pets per metric plus current team. Enumerates legal compositions up to the unlocked capacity, scoring each with supplied native derived engine. Preserves current primary when included, no claim of global optimum, elemental effects not simulated. Explicit confirmation and validation of distinct owned IDs; no stats, rewards or permanent mount effects changed. Mock-scoring regression tests only.

## Rune economy proposal
See RUNE_ECONOMY_GO129.md. Pure prototype only; no live activation or migration.
