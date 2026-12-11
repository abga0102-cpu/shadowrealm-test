# Rune economy: experimental design, not activated

Owner requested complete replacement of timed consumable accelerators by rarity-based runes that complete a whole running action, accounting for clan-war value.

Proposal: five rarities, values 1/5/15/30/60, one value unit per remaining minute rounded up. A selected mix of owned runes pays the entire requirement in one settlement. Unavoidable excess is permitted but never earns points; deliberately redundant payment rejected. Natural waiting is free. No partial timer reduction. Example: 16 minutes = 16 common, 4 rare, 1 epic + 1 common, or 1 mythical with disclosed excess. Actual rates are provisional. Paid currency and combat attack speed are outside this scope. Passive research/time bonuses are retained pending review; the old accelerator effectiveness research requires a value-preserving redesign.

Migration proposal: a1→1 common, a5→1 rare, a10→2 rare, a15→1 epic, a20→1 epic+1 rare, a30→1 mythical, a60→1 legendary. Preserves nominal minute value, not guaranteed former effective value after tree boosts. Any unknown positive legacy stock aborts conversion. Existing holdings are NOT converted or erased by this commit.

Prototype implements pure quotes and whole-timer settlement against native forge.upgradeEnd, tree.activeEnd and eggs[].hatchEnd fields. Collection remains native; no early direct payout. War points preview = eligible value × configurable points/unit on permitted days under actual clan-war-rules.js. No points for waiting or redundant/rounded excess. Prototype event has no trusted server authority and is NOT credited. Forge uses forge_gold (J2/J4), research J2/J5, egg J3/J5; these are candidate associations with current day rules, not final war policy. Avoid double-credit of the underlying action and rune completion when designing server scoring.

Remaining audit: direct accel awards in campaign, mega bosses, weekly milestones (a10/a20), daily missions, Ascension, shop exchanges, Sanctuary legacy recipes; late forge panel, tree/egg screens, resource notices, settings, time simulation and save safety. Replace all real award and spend owners together; reconcile purchased/earned tree efficacy and historical stocks before migration. No live multiplayer clan backend in this branch; server authority required for real scores, unique receipts and atomic settlement.

Tests: isolated actual rules module and rune domain tests only. No UI, live currency mutation, price changes, deployment promotion or mobile validation.

## GO129 playable isolated laboratory
Added minimum-overpayment mixed-rarity payment recommendation, verified against exhaustive attainable-value enumeration of bounded stocks. `rune-lab-go129.html` has fictitious stock, three simulated action types, rarity choices, optimal mixed payment, free natural completion and war-day score projection. No localStorage or real game integration; explicit isolation. The existing accelerator inventory and reward paths remain unchanged until migration/award audit and balancing approval.

## GO130 experimental in-game bridge
Native forge/tree/egg completion controls and late forge renderer now use a full-payment modal, with native timer collection preserved. Existing accelerator effectiveness is retained as a proportional rune cost discount. Direct campaign, mega, weekly, Ascension, event and gem exchange awards route to the rune grant bridge; unknown legacy stock is not discarded. Old accelerator balance is an inbox and is converted on payment/award; all seven keys zeroed to prevent default-stock restoration. No partial timer spend; free simulated time tool restricted to smoke. Remaining old reward text, late UI wrappers, save import and full browser validation must be audited. No actual clan points, no production or permanent alias promotion.

## GO131 continuity
Native migrate converts validated rune inbox without injecting default accelerators when saved stock is empty/partial or already converted. Invalid source inventory is retained for diagnosis. Settings explains origin-bound saves and shows actual origin. Tested synthetic advanced profile and repeated native migration. Permanent experimental branch alias is the intended future preview address; no old alias or production change, real iOS save not accessed. Full playthrough still pending.
