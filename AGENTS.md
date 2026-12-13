# Development standards

At the start of every project session, read this AGENTS.md, then open the central checkpoint register on the dev branch at docs/checkpoints/README.md and read the relevant project checkpoint. Inspect actual code and database state before changes. The dev branch is the canonical development handoff; read its AGENTS.md for current project-specific rules even when starting from main. These standards apply to theme, backend and integrations.

## Build durable systems, not patches
- Reuse before building; extend before replacing; design systems before accumulating patches.
- Treat existing data, APIs, business rules and components as reusable capabilities across the storefront, Garden Space and ZS Studio.
- Before implementation, trace the relevant existing capability end to end: source of truth, schema, API, authorization, consumers and UI. Check actual implementation rather than assuming a new endpoint or table is needed.
- Distinguish a new view of existing information from a genuinely new capability. Prefer the existing read contract when it meets the need.
- When repeated workarounds or duplicated logic reveal a missing abstraction, design a coherent shared system that supports the current requirement and foreseeable adjacent uses. Preserve existing behavior and plan compatibility/migration. Avoid speculative infrastructure.
- Keep business logic independent of presentation where practical; use stable contracts, clear ownership, appropriate authorization and explicit failure states. Never weaken security to reuse a capability.
- If blocked, identify the exact failing step, inspect supported alternatives and pursue a legitimate narrower approach. Do not repeat untested claims or circumvent safety controls.
- Verify changes against actual data and runtime behavior where possible. Distinguish committed, deployed, tested and proposed. Record limitations and substantial changes in the relevant central project checkpoint.

Example: Farm Feed already records likes and shares and exposes per-post read counts. A new analytics view can consume that contract without a new tracking system. The current theme implementation is bounded to 50 published posts; if complete historical reporting or scale becomes necessary, design a reusable aggregate reporting contract rather than multiplying per-post requests or ad hoc counters.

## Customer preferences
Ask only for information that supports a real customer benefit we can deliver. Explain why each optional preference is requested and what the customer receives in return. Purposeful optional collection may precede service delivery when the intended benefit is defined and clearly described as future; do not expose arbitrary surveys. Preserve existing data and reusable capabilities when retiring an unused interface.


## Code 5S after experimentation
Experiment freely, but before declaring an experiment complete, perform Code 5S: Sort (remove abandoned code, CSS, listeners and unused assets after checking references); Set in order (organize and name retained code by its final purpose); Shine (remove temporary workarounds, duplicate logic and debugging artifacts); Standardize (reuse shared systems, preserve contracts and document the final architecture); Sustain (make this cleanup a completion requirement for every experiment). Inspect the final diff, verify retained behavior and disclose any untested paths or intentional leftovers. Do not remove shared functionality or data merely because one presentation no longer uses it. Record substantial changes in the relevant central project checkpoint. An experiment is not complete until its code is cleaned up, verified and documented.

## FlowerGlance — Global growing card design truth
The plant evolves; the interface stays familiar.
- Reuse the global ProductionCard and shared action components across all growing stages and tagged selections. Do not create stage-specific page layouts. Actions expand and resolve in place, preserving identity and thumb position where practical.
- Keep header, stage indicator, metrics, primary action, secondary action panel and history in predictable regions. Show variety as title and location/tag as identity metadata.
- Use a consistent stage icon, text label and botanical color across cards, lists, search and reminders; never rely on color alone. Keep biological stage separate from conditions and activity history.
- Use one dark green primary action style with consistent icon placement, sizing and typography. Use shared icon tiles for secondary actions; preserve semantic positions for Record activity and Reminder across stages. Only expose applicable actions; do not fill slots with irrelevant actions.
- One icon means one operation throughout FlowerGlance. Keep labels visible. Use consistent transfer, tag, activity, reminder, transplant, flowering, harvest, notes and history icons.
- Keep history at the bottom; collapse optional notes and selection lists where appropriate. Put print and corrective/undo actions in the overflow menu. Avoid duplicate metrics and redundant status labels. Communicate storage limitations clearly at application level before removing repeated notices.
- Audit each lifecycle state against these rules before declaring the shared card complete. Verify mobile rendering, inline transitions, action placement and preserved functionality. Extend shared components rather than applying per-stage styling patches.

### Focused action workspace
When an action is active, hide everything that does not support completing it. Prefer inline shared selectors over floating menus for routine choices. Preserve scanning, creation and validation. Restore the normal card after completion or cancellation; keep printing and correction available without requiring them during unrelated operations.

### Completion cards
Every meaningful operation deserves a clear finish. Reuse ProductionCompletion for completed operations: checkmark, accomplishment, meaningful summary, relevant next actions and Done. Partial transfers retain the active inventory card; final transfers show completion without deleting lineage. Never archive destination plants merely to release a tray.

### Completion cards
Every meaningful operation deserves a clear finish. Reuse ProductionCompletion for a checkmark, accomplishment, meaningful summary, relevant next actions and Done. Partial tray transplants retain the active tray; final transplants show completion, preserve lineage and history, and release the physical tray for reuse. Do not archive destination plant records with the tray.

### FlowerGlance appearance
Use shared scoped appearance tokens for Light, Dark and System. Preserve layout, semantic stage colors and action placement across themes. Dark palette is Shopify-inspired charcoal with light primary actions; light mode retains dark green primary actions. Verify contrast, inline controls, selected states, scanner overlays and mobile navigation in both themes. Do not theme the consumer storefront.
