# Development and data storage

[English guide](../README.md) · [Guía en español](../README.es.md) · [Pterodactyl SDK and packaging](https://docs.pterodactyl.io/v2/extensions/testing-and-packaging)

## Data and access

The authenticated client API at `/api/client/extensions/customize-servers/preferences` accepts GET and PUT. The panel session determines the account. The extension stores one row per user in `ext_customize_servers_preferences` with server UUIDs, folder IDs and names, display choices (including the optional stats toggle) and a revision. Deleting the account cascades to its preferences. An old revision returns HTTP 409. Reloading after a conflict discards local changes. If loading fails the standard dashboard remains available.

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

Open `/demo/` or `/demo/?es` on the local Vite address. This preview uses synthetic servers and stand-ins for panel components. Refresh to reset it. The installable archive and checksum go to `release/`. The archive contains the runtime files and the [MIT license](../LICENSE).

For backend integration, use an isolated panel with `APP_ENV=testing`, a disposable database whose name contains `fixture` and the extension installed and enabled. From the panel root run `php /path/to/tests/integration.php`. It exercises real HTTP middleware with temporary accounts inside a rolled-back transaction. Never run this test against a live panel.
