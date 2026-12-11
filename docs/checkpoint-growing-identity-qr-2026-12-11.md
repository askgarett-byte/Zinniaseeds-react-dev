# Growing checkpoint — physical identity and QR scanning
Date: 2026-12-11 | Branch: dev
Resume from QR prototype commit 40233bba8cc80882806c1e66f9138923362c86f4.

## Purpose
Connect physical growing work to digital records without making customers learn a breeding system. Ordinary growing is for customers; controlled breeding is a private farm capability. Keep existing lifecycle navigation, stationary tray diagram, shared sheet pickers and green progression actions.

## Where we are
- b57e2ac: reusable growing locations with UUID, name, optional parent and path; shared picker used in transplanting, direct sowing and tagged flower moves.
- b0f0560: physical tray identity separated from sowing cycle records; available trays can be selected again when all seedlings are accounted for as transplanted or failed. Existing records normalized with tray, batch and harvest codes; new locations receive codes. Batch identity follows sowing group and related events.
- 40233bb: shared picker QR prototype, rear camera via getUserMedia, jsQR 1.4.0 dynamically loaded from esm.sh. Exact case-insensitive short-code matching against available options; selection only, no automatic activity submission. Camera cleanup on close.
- JavaScript syntax checks passed before commits. Garett confirmed camera opens on iPhone in development preview. QR decoding, selection, rejection and camera cleanup have NOT yet been verified on device.
- All Growing records remain customer-keyed device-local storage. No Supabase migration or production deployment established by this checkpoint.

## Proposed identity standard
Permanent physical assets: T-001 tray, L-001 location (bed, field, bench, container). Reuse the physical identifier, never reassign it to a different asset. Location hierarchy optional. Each sowing cycle is independent of its tray.
Biological/production records: B-27-001 batch, P-27-001 plant, H-27-001 harvest, S-27-001 seed lot. Year and sequence format is our proposed convention, not a universal industry standard. Internal UUIDs remain authoritative. Batch stays constant when transplanted or split; separate growing groups track quantities and locations. Harvests link to batches and eventually seed lots; distinguish seed variety from physical lot. Plant and bloom identities are distinct; controlled crosses, pollen parents, pedigree and generations belong to authorized private farm breeding capabilities.
Support existing grower labels eventually. Physical labeling optional for customers, intended standard practice on our farm. Permanent weather-resistant labels for trays/locations; temporary batch markers where needed.

## Next checkpoint: prove scanning end to end
1. Generate real test QR codes containing existing available tray/location codes. Test correct selection on iPhone, unknown/wrong-type/unavailable codes, permission denial, cancel and camera shutdown. Verify manual fallback and Android later.
2. Verify tray reuse, mixed tray allocations, direct sowing, batch split/transplant and historical records. Inspect normalization for stable persisted identifiers on reload, numbering collisions, old locations without codes, draft persistence and empty/archived tray handling. Current picker uses short codes scoped to available local records; not globally unique or suitable as authorization.
3. After proof, design printable labels with readable codes and optional QR. Prefer shared scanner/input capability; consider opaque globally unique payloads for durable labels, with account validation. Do not make scans automatically commit actions.
4. Complete separate plant/bloom identities, harvest-to-seed-lot traceability, location management and seed lot inventory. Preserve historical records. Restrict controlled breeding server-side to authorized farm users; existing prototype breeding controls are not yet separated.
5. Design Supabase schema and migration only after validating workflows: physical assets, sowing cycles, batches, placements/groups, events, plants, harvests, seed lots, ownership and RLS; server-assigned collision-safe codes, cross-device sync, explicit migrations. Do not assume local prototype provides durable multi-device identity.

## Design principles
Physical object identity is stable; growing activity accumulates history. Location identifies space; batch identifies population; history connects them. Scan is an alternative input method, not a separate workflow. Keep working object stationary and adapt surrounding interface. Reuse shared components; perform Code 5S after experiments.

## Open limitations
No end-to-end scan test yet, no printable label generator, no location management/rename view, no secure private breeding workspace, no server-backed identity allocation. Existing local records and short codes require migration/validation before printing permanent labels at scale. Do not claim completed or production-ready.
