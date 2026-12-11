# Growing lifecycle checkpoint — 2026-12-11
Design discussion, not implementation. Resume from dev prototype d4af96a74985317d6080e60a043b6ff643cc2008. Current tray and supply records are localStorage; persistence and touch behavior still need validation.

## Agreed workflow
- Guided sowing: create identified tray, choose seed, select cells, confirm, repeat or finish. One primary next action, like fulfillment.
- After roughly two weeks, check germination once. Enter failed count against sown quantity; calculate live count and percentage, display live count beside tray and retain result in lot history. For mixed trays, per-variety accuracy requires per-group counts; design unresolved.
- Allow seedlings to develop further. Transplant to larger pots or ground; same action, different destination. Preserve lot identity and history; quantity/location capture proposed.
- Pinching optional; record when performed. No hardcoded leaf count, schedule or horticultural rule.
- Water throughout; routine care distinct from milestones. Optional location-level care recording is a proposal.
- Flowering: deadhead, cut for vase, or save seeds. Repeatable optional actions; first bloom date and days from sowing proposed.
- Tag selected flower, individual identity linked to lot. Photo/notes optional proposed fields.
- Optional bagging/isolation and controlled pollination. Identify pollen parent for controlled cross, whether tagged or manually identified. Record events and parentage; do not assume isolation proves parentage.
- Optional pollination reminders every 1, 2 or 3 days, chosen by grower. Record each completion and calculate next due reminder. Finish pollination stops reminders; leave bagged until grower determines harvest readiness.
- Existing in-app notification system is proposed delivery channel. Consolidate due selections into one notification opening guided work queue; one completion button advances to next flower. Push/email later optional, not implemented.
- Harvest seeds retains selection history and recorded parentage. Harvest processing, drying, individual vs combined seed lots still to discuss.

## Principles
Identity, current state, next action. History follows plants rather than reusable containers. Biological stages separate from actions and maintenance. No mandatory plant-specific rules. Capture data through real work, not extra administration.

## Resume
Continue discovery at harvest: whole head drying versus immediate extraction, then seed lot separation/combination and return to Supply. No application code or database changes in this checkpoint.
