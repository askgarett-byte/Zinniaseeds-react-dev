# Application architecture
Living specification — 2026-12-11. Applies to dev; not a claim of production readiness.

One connected React application inside Shopify, not isolated widgets. Shopify owns commerce and customer identity; Supabase is intended for durable custom data. Shared navigation, customer context, cart, notifications, services and design tokens. Preserve native commerce interoperability. Destinations occupy screens; temporary actions occupy drawers. Control Center manages global/environment/focused/hidden controls; cart overlays without losing context. Back returns one level; root organizers need no redundant back or heading. Restore workspace on refresh where possible.

Garden Space contains My Garden, Growing, Farm Feed, Community. Account administration is separate from public garden identity. Growing is one workspace with Seed Trays, Growing, Tagged, Harvests organizers. Operational records may become curated public stories only through deliberate publication; private breeding methods and production data must never be exposed by UI-only gating. Design full farm workflow first, then selectively expose customer capabilities using server authorization.

Current limitations: growing data and photos device-local; no cross-device persistence or verified farm/customer authorization. Shopify inventory packaging integration and drying/pollination notifications pending. React CDN proof and native integration require production hardening. Dock active state, refresh and interaction behavior require regression testing. Do not deploy to live theme without approval.

Development rule: read this document, growing-workflow.md and design-standard.md before changes. Evaluate shared mechanisms and all affected screens, not just screenshot symptoms. Update specifications when decisions change; distinguish implemented, proposed and verified. Commit to dev, validate syntax and relevant behavior, report remaining checks. Never claim browser validation from syntax checks alone.

Growing Control Center enters with the normal native dock on mobile; the circular toggle appears only after scrolling 96 CSS pixels. Expand the existing native dock on demand; retract on destination selection or outside interaction. Returning to shopping restores native controls. Do not create a second navigation system.

Expanded Growing Control Center also retracts after 96 CSS pixels of vertical displacement in either direction from the position at expansion; smaller adjustments leave it open. It stays collapsed until the menu icon is explicitly tapped. No separate chevron control.

The circular retractable dock and smooth 550ms close are exclusive to Growing. My Garden, Farm Feed, Community and shopping retain native Control Center behavior; leaving Growing removes its toggle and collapse state. Browser verification pending.

Entering Growing or switching top tabs does not activate the retractable dock. First vertical displacement of 96 CSS pixels within Growing activates smooth retraction; outside taps before that first scroll do not activate it.
