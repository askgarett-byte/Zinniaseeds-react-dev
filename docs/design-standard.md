# Garden Space design standard
Living specification — 2026-12-11.

Field utility first: readable outdoors, compact rhythm, generous touch targets, warm botanical character. Avoid oversized empty space and blog-like layouts. Shared Garden Space navigation and mauve framework; Growing has a recognizable botanical semantic palette across every screen.

## Typography
Page title 24px; record title 26px; section heading 20px; body and action text 17px; inputs 18px; navigation and metadata 15px; key counts 24px. Tight heading letter spacing, body line height 1.35, paragraph margins roughly 4–6px. Minimum 44px touch targets; do not shrink controls to save space. Verify mobile wrapping and outdoor readability.

## Semantic colors
Mauve #80596A framework and commerce. Growing: water blue #386887 / #E8F2F8; active growth green #42683F / #E8F1E4; bloom pink #984569 / #F9E7EF; tag/breeding lavender #70538E / #EFE8F7; harvest gold #865A22 / #F8EDD7; stored earth #755C47 / #EFE8DF. Ink / background pairs. Color conveys meaning, never sole status indicator. Keep text labels and accessible icon names.

## Buttons
Growing primary confirmation fern green #527C50 with white semibold text; full width when guiding a required decision. Commerce primary remains mauve. Secondary optional actions hug content, wrap as needed, semantic pastel colors. Routine field actions use compact 44px icon controls (water, deadhead, cut). Record rows remain full width. Consistent 10px rounding, subtle edge definition and shadow, pressed feedback, visible focus, reduced-motion support. Do not promote optional activities into primary progression.

## Layout
Root organizer: compact secondary tabs immediately below shared navigation, no duplicate title/back. Three-column file-style thumbnails, search rather than unnecessary filters. Detail screens have one chevron back; identity and metadata together, status visible, contextual actions, collapsed history. Photos become identity thumbnails when available. Keep content clear of floating dock. Apply changes across shared components and check every affected screen.

Growing mobile dock: native expanded dock on entry; after scrolling 96 CSS pixels, retract to a centered 56px circular control with white three-line menu icon and existing translucent mauve styling. Expanded dock exposes native destinations with full text labels; retract after selection or outside tap. Keep commerce-only product controls out of Garden Space.

Expanded Growing dock uses the full storefront width and labeled destinations; outside tap or destination selection retracts it. The menu icon is distinct from the Catalog grid.

Expanded Growing Control Center also retracts after 96 CSS pixels of vertical displacement in either direction from the position at expansion; smaller adjustments leave it open. It stays collapsed until the menu icon is explicitly tapped. No separate chevron control.

The circular retractable dock and smooth 550ms close are exclusive to Growing. My Garden, Farm Feed, Community and shopping retain native Control Center behavior; leaving Growing removes its toggle and collapse state. Browser verification pending.

Entering Growing or switching top tabs does not activate the retractable dock. First vertical displacement of 96 CSS pixels within Growing activates smooth retraction; outside taps before that first scroll do not activate it.
