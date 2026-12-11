# GO105 — native import verification and transfer

Exact runtime under test: 72c97bad48948ea121f79708f1cc45423dc2ea2f, importer blob b009e41db002a7449aea739ed2eb614597957d7e. The extracted file was verified with git hash-object before execution.

Chromium 144.0.7559.96: ten scenarios, 59 assertions passed, using Python Playwright, an actual browser file input and native FileReader, a fresh blank document and synthetic in-memory storage/game dependencies. Valid and invalid JSON, missing/failed/ignored snapshot, concurrent change, empty destination, failed save and smoke isolation; valid imports keep explicit zero raid and universal-key counts. The equivalent browser regression is added to the existing Playwright suite. This is NOT a full game or WebKit run. Full repository clone unavailable (DNS), browser navigation blocked by the local environment. No GitHub Actions run found for GO103. The new JS spec itself is not executed through the repository's Playwright runner here.

Historical source guards from phase-save-startup-safety-v340 now require snapshot, exact backup readback and active-save recheck before replacement instead of the outdated weaker predicate. 28 source assertions executed against the actual code. The import ownership test now checks the actual imported.universalKeys assignment and the existing paused Sanctuary contract; no runtime changes.

## Transfer without destructive operations
1. Keep the existing Copilot preview and its saved data intact. Open its recovery screen using the existing URL with ?recovery=1, on the same device/browser profile. Export the active save using its individual Exporter button. Also retain a separate complete local diagnostic export if desired; that diagnostic is not an importable hero save.
2. Keep the original JSON file privately on the device. Do not send it to a third party or clear browser data. Verify name, level, floor and inventory before transfer.
3. On the ChatGPT preview branch URL, open Settings and the existing Import save action, select the single-hero JSON. Do not import the complete diagnostic bundle.
4. Verify the same player, progression, equipment, familiars and key counts, then reload the same URL and verify again. If a failure occurs, stop and retain the original export and old preview; do not use allowWrite or clear storage. Recovery of a blocked startup is a separate task.
5. The two origins have independent localStorage. There is no cross-origin or cross-device synchronization. No automatic migration or merge is implemented. Full browser validation is required before recommending transfer of an important actual save.

Next: full runtime boot/load and actual persisted transfer verification on a disposable profile; review the mobile pass PR #503 without merging. Membership remains dormant; real isolated PostgreSQL rehearsal still outstanding.
