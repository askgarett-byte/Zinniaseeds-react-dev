# Development resume — 2026-12-11

## Orders design checkpoint
Standalone React Orders screen in assets/zs-app-foundation.js, accessible from More. Actual history via signed Shopify app proxy /apps/zs-companion?mode=orders; Supabase zs-companion v39. Staff sample orders restricted server-side to designated test customer. No native account redirect for Orders.

Collapsed cards: order number, date, total, two aligned status lines (fulfillment and shipment), variety count and Order details. No product images. Expanded content is conditionally mounted only when opened: shipping progress, full tracking number, carrier link when available, product images and quantities. White cards on tinted workspace. Recognition before information. Keep the shared design language and avoid redundant previews.

Latest commits: 2c1b0c55dc5e92e01537bcc2370d948a92f12a30 shipment status; dfb3cbf528aa7a42789ca459cc9d79246ec5d9f4 compact cards; c5de1af93edecc005efbd597a00ea00c60f5b6dc conditional packing list; 3ac1d5ce77b30570ff003f751964507cac0770ad two status lines. JS syntax validated; user confirmed earlier Orders page and shipping display. Final layout and live Shopify data still need verification. Orders fetch on entry, not continuous live polling. Pagination and historical scope coverage not yet verified.

## Next design: order notifications (not implemented)
One event, multiple indicators, shared read status. Existing notification bell and Orders shortcut in More reflect the same event; opening relevant order should clear corresponding unread state in both. Notification deep-links to specific order. Meaningful milestones only: order received, in transit/shipped, out for delivery, delivered, delivery exception. Avoid repeated carrier scans. Shopify is order source of truth; Supabase is notification source of truth.

## Resume at computer
1. Verify actual ZS Companion granted scopes using its own credentials and currentAppInstallation.accessScopes; connector authorization is not equivalent. Check read_orders, historical read_all_orders, and applicable fulfillment/customer permissions against current Shopify docs.
2. Confirm fulfillment_events/create and relevant fulfillment/order webhook topics, secure HMAC verification on raw body, customer association, idempotency and out-of-order handling. Test a real carrier event before promising update latency.
3. Extend existing notification infrastructure, not a separate Orders notification system. Implement shared unread indicators and order deep links, test cross-customer isolation and duplicate delivery.

No webhook subscriptions, permission changes, or notification implementation made during this checkpoint. Do not expose credentials. Do not assume sample orders prove live Shopify order access.
