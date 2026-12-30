# Private store backups

Code only. Deploy the backup route and admin page before enabling any schedule.
The export takes a consistent snapshot of products, customer profiles, addresses,
orders, order items, reviews, coupons, coupon usage and messages. It excludes
password hashes, login and reset tokens, traffic logs and image files. Product
image URLs are included. This is a data export, not a full PostgreSQL restore.
Deleted records may still exist in older snapshots. Review manual exports separately.

## Manual

Open /admin/backup from a fresh browser tab after signing in. Choose a unique
passphrase of at least 16 characters. Keep it in a password manager. The file
downloads to the browser's download folder. The passphrase stays in the browser.
Use a private folder outside any cloud sync. Never commit or publish exports.

## Optional automatic backups on macOS

Use Node 24 and a trusted Mac. From the project root in zsh, after deployment,
run the following once. The first command refuses to replace an existing key.
Keep a second secure copy of ~/.organic-jaipur/backup.key away from the Mac.
In macOS Keychain Access create
a password item in the login keychain named store.organicjaipur.backup,
account admin, with the current store admin password. Update it after password
changes. Keychain may ask for permission when the script first runs. If the
keychain is locked or access is denied, the unattended backup can fail.

```zsh
node scripts/backup.mjs init
bash scripts/schedule-backup.sh enable
```

Enable first performs a real backup. Then launchd runs daily at 09:00 local
time while logged in. The Mac must have internet and permission to access
the project folder. Check private-backups/ for dated files, and
~/.organic-jaipur/backup-errors.log for failures. See retention below.
Disable with `bash scripts/schedule-backup.sh disable` before moving the project.
For a one-off scheduled-format backup run `node scripts/backup.mjs daily`.

## Open a file offline

Automatic file (uses the local key)

```zsh
node scripts/backup.mjs open path/to/file.ojbackup
```

Manual file (password entered privately in zsh)

```zsh
(read -rs 'pw?Backup passphrase: ' && OJ_BACKUP_PASSPHRASE="$pw" node scripts/backup.mjs open path/to/file.ojbackup)
```

Opening creates a plaintext JSON file in private-backups/ with owner-only
permissions. Protect it and remove it after use. This does not modify any database.
Keep the offline scripts and src/lib/backup.mjs with your recovery instructions.

The authenticated export travels over HTTPS to the client before encryption.
Hosting providers may log request metadata. This feature does not hide access
from administrators. For larger stores, check serverless response size and
timeout limits. Failed downloads must not be treated as successful backups.

## Space and alerts

The client compresses data with gzip before encryption. The daily job checks
available space and reserves 100 MiB. After writing and verifying a new file,
it keeps at most seven auto-dated copies totaling at most 50 MiB. Keep manual
copies outside this naming scheme. Temporary space for the incoming file is
needed. Manual exports, decrypted files and logs are outside the limit.
No backups are stored in PostgreSQL. An export still reads the selected tables
and uses server memory and transfer. No polling is added to the admin panel.

Set OJ_ALERT_EMAIL to your private mailbox in Vercel Production and locally.
If omitted, alerts use the existing ADMIN_NOTIFICATION_EMAIL recipient list.
Configure GMAIL_USER and GMAIL_APP_PASSWORD or RESEND_API_KEY and ORDER_EMAIL_FROM
in each environment. The Mac reads local .env.local then .env on job failure.
SMTP and API delivery must be available for alerts to arrive.

The app reports detected database load failures on home, guide and admin order
pages, checkout creation, payment initialization, backup export failures and
uncaught Next.js Node request errors. Duplicate reports are suppressed for
30 minutes per issue per running process after successful delivery. Multiple
instances and job invocations can send separate messages. The Mac job also
reports failed scheduled attempts and low disk space. An offline machine, a
missed run, browser download cancellation or a completely unreachable service
cannot reliably report its own failure. This is not an external uptime monitor.
Test with synthetic records and mocked delivery using node scripts/test-backups.mjs.
