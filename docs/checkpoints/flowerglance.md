# FlowerGlance — current checkpoint

Updated 2026-12-12.

## Current state
Focused reminder workspace and reusable device-local activity library implemented in commit `7466399601aef956e9ee6172e54f3938b2c1b55a`. Mobile verification pending.

## Agreed architectural Truth
Repeated manual work is a signal for continuous improvement. A reminder solves today's problem; a CI card asks why it keeps occurring.

## Next checkpoints
1. Capture stable activity identity, creation time, stage, variety/batch, location, due date, completion time and outcome. Preserve history and distinguish rescheduling from new reminders.
2. Detect recurring patterns across distinct records and comparable stages or sowing-age intervals. Separate evidence from predictions.
3. Offer evidence-backed CI cards proposing presets, consolidated tasks, routines, inspections or automation. Require grower approval and measure whether adoption reduces work without losing necessary checks.

## Outstanding
Evidence expansion, pattern recognition, CI cards and outcome measurement are not implemented. Verify mobile reminder workspace before further changes.

## References
- [Growing identity and QR](../checkpoint-growing-identity-qr-2026-12-11.md)
- [Growing lifecycle](../checkpoint-growing-lifecycle-2026-12-11.md)
- [Application architecture](../application-architecture.md)
- [Original CI issue](https://github.com/askgarett-byte/Zinniaseeds-react-dev/issues/1) — historical reference; this register is canonical.

## Global card audit — 2026-12-12
Implemented tagged selection reuse of ProductionCard in commit d62bec6e0271a03b71d71d0c3bc67a51894a4b69. Keep identity and card shell stationary; adapt information and actions in place. Biological stage, conditions and activity history are independent. Bagging now requires inline confirmation and does not advance biological stage. Print moved to menu, notes collapsed, existing reminder capability retained. JavaScript parsed successfully; mobile runtime and deployment not verified. Reminder editor still uses its existing workspace; full lifecycle audit and photo action refinement remain outstanding.

## Global visual standardization
Commit 77a59b420179e29ae844128b0faad4db054d2684 introduces shared ProductionIcon, stage icons on ProductionCard, dark GrowingNext buttons, primary action icons, duplicate tray metric suppression, compact tray reminder and collapsible tagged selections. Syntax parsed; mobile runtime unverified. Remaining: normalize action panel positions across all states, move germination correction into overflow, history placement, stage icons in other views, and inline reminder/activity audit. Do not claim complete until verified against AGENTS.md.

## Inline action refinements
364326b1886423c909cf376d61cebf8134ac03ad replaces floating activity picker with inline list; 9dbc9216f179d9d3206c612193762dedafe81789 replaces shared location picker with inline choices, removes redundant transplant identification and print checkbox, hides tray history and undo during actions. Printing remains available from group menu. Syntax validated; mobile runtime pending. Full action panel replacement, post-transplant print prompt, undo overflow and other lifecycle consistency work remain outstanding.

## New planting progressive disclosure
Commit 297183d0ae8bca4a763e45a85f18fb1283e70bf0 uses shared inline GrowingPicker for new planting seed and tray selection, collapses location selector unless explicitly opened or autoOpen, reveals tray/ground fields after variety selection, preserves allocations and cell diagram, adds disabled sowing guidance. Syntax parsed; mobile runtime, scanner and multi-variety flow require verification. Existing tray cell select-all checkbox retained rather than introducing a separate button. No storage changes.

## Germinating card and mixed trays
Commit fc58079a090d6f28d1aca8fbe169aa07fbe9690e moves optional germination into shared action grid with reminder, moves sowing correction to header overflow, places tray history after reminder, and makes existing mixed allocation action explicit with remaining empty cell count and allocated total. Existing pendingGroup prevents overlapping cells. Syntax parsed; mobile mixed variety workflow and direct ground layout remain unverified. Undo germination overflow remains outstanding.

## Completion card
Commit fda718bd95c2e65631ba93d95cf9441e245bb946 introduces shared ProductionCompletion and final transplant completion for single and mixed trays, with transfer summaries, per-group printing and navigation, history and Done. Existing tray reuse and active inventory filtering retained. Syntax parsed; mobile runtime and print/navigation need testing. Sowing, harvest and seed collection completion integrations remain future work.

## Completion card
31037c0a9f3e142d2b6b41678de221039d392966 polishes existing shared ProductionCompletion and final transplant completion state. AGENTS.md rule recorded in 9fe65b13e33e960776c58e84ffc283a2d5c82041. Partial transplants remain active; completed trays are reusable; destination records retained. Syntax parsed; mobile verification pending. Sowing, harvest and seed collection integration remains future work.

## Dark appearance
2cd63831059014aa4c99a74931b02be471578c45 adds scoped dark CSS tokens, header Light/Dark/System selector and device-local preference. JS syntax parsed. Mobile rendering, contrast, legacy inline styles and portal controls need verification; no data changes. Light remains default.
