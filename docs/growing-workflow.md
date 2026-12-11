# Growing workflow
Living specification — 2026-12-11. Supersedes conflicting workflow details in earlier checkpoints.

Identity and history follow plants and seed lots, not reusable physical containers. Preserve original variety, tray, started date, quantities, current location, movements, tag identity, photos and provenance. Current location and started date remain visible in detail views. Reusable named locations are planned; free text currently supported.

## Lifecycle and controls
- Seed Trays: create identified tray, choose seed, select cells, confirm allocation, repeat or finish. Preserve mixed varieties and exact cell positions. Germinating is the waiting state; record failed count per allocation, calculate live count and germination rate. Allow safe undo of sowing/germination before dependent actions.
- Seedlings: transplant quantity up to remaining live count, record location (not pot/ground classification). Watering is routine care. Transplant creates a growing group with linked history. Fully transplanted trays leave active tray view.
- Growing: routine watering, optional pinching, record first bloom. No mandatory horticultural timing or leaf-count rules.
- Flowering: optional watering, deadheading, cutting, tagging, harvest. Tagging is never a prerequisite. Tag creates independent identity, optional camera photo becomes thumbnail, inherits location and can move independently with history. Bagging and pollination optional; record parentage without assuming isolation proves parentage.
- Harvesting: focus group controls on harvesting; hide watering, tagging, bagging, deadheading and cutting. Retain tagged records and history. Multiple bulk harvests possible; a single harvest does not prove entire group finished. Explicit group completion semantics still need definition.
- Tagged: active individual selections; harvested selections exit active organizer. Individual detail retains origin, current location, photo and history. Optional bagging, pollination, movement and harvest. Harvest assigns labeled container and preserves lineage.
- Harvests: active seed lots, bulk or tagged. Drying shows elapsed days; 14 days guidance only, grower can confirm dry anytime. Testing records sample and failed counts, calculates rate; review case by case, approve cleaning, retest or hold. Preserve tests. Cleaning records positive clean weight and storage container. Stored is completion of active harvest work; moves to searchable collapsed Harvest history, no deletion. Original yield and available weight distinct.
- Packaging (planned private farm): package by weight as needed, record packets and remaining bulk weight; update Shopify inventory without double entry. No fixed germination acceptance threshold.
- Reminders (planned): optional drying check and grower-selected pollination cadence, consolidated work queue, stop when finished. No automatic biological readiness.

## Interaction invariants
One screen, one decision, one primary confirmation when required. Opening a form does not commit; close cancels. Optional activities have equal secondary weight. Show only stage-relevant actions. History collapsed, newest first; completed work leaves active queues. Search includes completed harvests. No destructive migration of existing records without approval.

## Verification backlog
Audit all stage transitions and optional controls, mixed group states, group completion, identity/location propagation, harvest history, duplicate events, safe undo, refresh/back, photo storage quota and persistence. Current local prototype is not a verified production system.
