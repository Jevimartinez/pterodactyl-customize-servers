# Customize Servers

A personal server organizer for the Pterodactyl 2.0 dashboard. Each account gets its own arrangement across browsers and devices. English and Spanish controls follow the panel language.

[Guía en español](README.es.md) · [Releases](https://github.com/Jevimartinez/pterodactyl-customize-servers/releases) · [Change log](CHANGELOG.md)

## On the dashboard

![List with a full-height drag handle on each server and the summary turned off](docs/list.jpg)

- Drag a card with your mouse. On a touch screen use the full-height grip on the left. The card follows the pointer while the others slide aside. A dashed outline previews its new position. Release to save or press Escape to cancel. With a keyboard, focus the grip and press ↑ or ↓. Hidden rows keep their positions.
- Star favorites to pin them above the rest. Reordering works within each section.
- Create, rename and filter folders. Assign a server from its row. Deleting a folder returns its members to **Unfiled**.
- Hide suspended servers, filter by power or availability, and search by name, address, description or identifier. Selecting **Suspended** clears the hide switch.
- Switch between list and grid. The native server links, dashboard slots, admin scope switch and pagination remain available.
- Enable **Show stats** for running counts, CPU, RAM and disk totals. The summary starts hidden and each user can turn it on independently. The reporting count excludes missing samples. CPU is summed in percent of one core and can exceed 100%.

![Grid with optional statistics enabled and suspended servers hidden](docs/grid.jpg)

Both screenshots use the bundled demo with fictional servers. Your panel theme supplies the actual server cards.

The extension uses the current page and scope supplied by Pterodactyl. Filters, totals, pins and reordering apply within that page. It does not retrieve other pages or poll Wings separately. Search, status and the selected folder reset when the dashboard remounts. The account retains the layout, hide switch, order, favorites and folder assignments.

## Installation

Tested with Pterodactyl Panel **2.0.0**, SDK 2.0 and PHP 8.3. The manifest targets compatible 2.x versions. Panel 1.x is unsupported. Check for other extensions overriding `dashboard.serverList` and test with your theme on a staging copy first.

1. Back up the panel database. Download both files from the same GitHub release. Compare the archive's SHA-256 with the checksum and review the source before installation. Extensions run PHP in the panel process.
2. Run the following in the download directory and then from the panel root, as the normal panel maintenance user. Replace the example archive path.

```sh
sha256sum -c customize-servers-1.1.0.pteroext.sha256
# From the panel root
php artisan p:extension:install /path/to/customize-servers-1.1.0.pteroext --enable
php artisan p:extension:doctor extensions/customize-servers
```

3. Reload the dashboard. Star a server, refresh and check that the choice persists. Check a second account separately.

For upgrades, back up the previous archive and database, then install the verified new archive with `--replace --enable`. To restore the underlying dashboard, run `php artisan p:extension:disable customize-servers` and reload. Disabling keeps preferences. Re-enable with `php artisan p:extension:enable customize-servers`.

## Data and access

The authenticated client API at `/api/client/extensions/customize-servers/preferences` accepts GET and PUT. The panel session determines the account. The extension stores one row per user in `ext_customize_servers_preferences` with server UUIDs, folder IDs and names, display choices and a revision. Deleting the account cascades to its preferences. An old revision returns HTTP 409. Reloading after a conflict discards local changes. If loading fails the standard dashboard remains available.

Only servers supplied by the panel appear. Saved IDs can outlive access to a server and do not grant access. The extension sends no telemetry and makes no power, permission or server configuration changes. Limits are 64 folders with names of up to 48 characters, 4,000 IDs per collection and a 512 KiB request body. Each server can have one folder and a favorite flag.

## Local development

Use Node.js 22.12+ (tested with Node 24), npm and tar. The SDK helper checks the SHA-256 of the official 2.0.0 release and extracts only its SDK. To use an existing archive, substitute `node scripts/sdk.mjs /path/to/panel.tar.gz` for the SDK step.

```sh
npm ci --ignore-scripts
npm run sdk
npm test
npm run pack
npm run demo
```

Open `/demo/` or `/demo/?es` on the local Vite address. This preview uses synthetic servers and stand-ins for panel components. Refresh to reset it. The installable archive and checksum go to `release/`. The archive contains only runtime files.

For backend integration, use an isolated panel with `APP_ENV=testing`, a disposable database whose name contains `fixture` and the extension installed and enabled. From the panel root run `php /path/to/tests/integration.php`. It exercises real HTTP middleware with temporary accounts inside a rolled-back transaction. Never run this test against a live panel.

Independent community extension. No affiliation with the Pterodactyl project.
