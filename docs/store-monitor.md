# Store availability alerts

After deploying the catalog fallback, run `node scripts/monitor-store.mjs` under a
process supervisor on a separate always-on machine running Node 24 with the
project dependencies installed. Supply only OJ_ALERT_EMAIL, GMAIL_USER and
GMAIL_APP_PASSWORD via the host's secret store, or OJ_ALERT_EMAIL,
RESEND_API_KEY and ORDER_EMAIL_FROM. Do not copy the production database URL
or admin credentials. Running this command enables real email delivery.

The monitor reads the homepage and product API every five minutes and repeats
a failed or stale check after 12 seconds. It never submits an order. A failure
may reflect the monitor's own network. It cannot detect every checkout failure,
a crashed monitor or an email provider outage. Each probe consumes hosting
resources and may trigger a catalog refresh. A healthy storefront does not
establish payment availability. Keep this process outside the Vercel app.

A cached catalog lets customers browse while the database is offline. A cold
cache can fall back to the bundled public catalog, which must be updated when
new deployments need a newer offline copy. The WhatsApp link prepares a cart
message. The customer must send it and the store must confirm the order.
