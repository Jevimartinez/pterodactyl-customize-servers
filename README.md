<h1 align="center">Customize Servers</h1>

<p align="center">
  Drag servers into order, pin favorites and group them into folders.<br>
  Each user gets their own Pterodactyl dashboard, synced across devices.
</p>

<p align="center">
  <a href="https://github.com/Jevimartinez/pterodactyl-customize-servers/releases/download/v1.1.0/customize-servers-1.1.0.pteroext"><img src="docs/download.svg" width="270" height="46" alt="Download Customize Servers 1.1.0 for Pterodactyl Panel 2.0"></a>
</p>

<p align="center">
  <a href="#installation"><strong>Installation guide</strong></a> ·
  <a href="https://github.com/Jevimartinez/pterodactyl-customize-servers/releases/download/v1.1.0/customize-servers-1.1.0.pteroext.sha256">SHA-256</a> ·
  <a href="LICENSE">MIT license</a> ·
  <a href="#using-the-dashboard">How to use</a> ·
  <a href="#troubleshooting">Troubleshooting</a> ·
  <a href="README.es.md">Español</a>
</p>

![List view with a drag handle, favorite star and folder selector on each server](docs/list.jpg)

## Installation

**For panel administrators** · Tested on Pterodactyl Panel **2.0.0** with PHP **8.3**. The package targets Panel and SDK 2.x and PHP 8.3 through 8.x. Panel 1.x is unsupported. The release includes the compiled interface. You can install it from the browser without SSH, Node.js or a Wings update.

Before installing, back up your panel database and review the package. Extensions execute code with the panel's privileges. If you use a custom theme or another extension that changes the server list, try it on a staging panel first.

### From the admin area

1. Open [GitHub Releases](https://github.com/Jevimartinez/pterodactyl-customize-servers/releases) and expand **Assets** for **v1.1.0**.
2. Download **`customize-servers-1.1.0.pteroext`** and the matching `.sha256` file. [Verify the download](#verify-the-download) and keep the installer intact. GitHub's **Source code** archives contain the development project.
3. In Pterodactyl, open **Admin → Extensions → Install**. Select the `.pteroext` file, check **Enable after install** and click **Install**.
4. Confirm **Customize Servers** is enabled. Reload **Servers**, star a server and refresh the page. The star should persist. Click it again to undo the test.

### Verify the download

<details>
<summary>Linux and Windows commands</summary>

Run one of the following from the folder containing both files. Stop if the checksum differs.

**Linux**

```sh
sha256sum -c customize-servers-1.1.0.pteroext.sha256
```

**Windows PowerShell**

```powershell
$file = 'customize-servers-1.1.0.pteroext'
$expected = ((Get-Content -Raw "$file.sha256") -split '\s+')[0]
if ((Get-FileHash $file -Algorithm SHA256).Hash -ne $expected) { throw 'Checksum mismatch' }
'Checksum OK'
```

</details>

### Install from the command line

<details>
<summary>Artisan installation and checks</summary>

Copy the verified installer to the panel host. Run these commands as the account that manages panel extensions and has write access to the extension and asset directories. Adjust both example paths. Use a local file path for a GitHub download. The panel's URL installer expects a signed install link.

```sh
cd /var/www/pterodactyl
php artisan p:extension:install /path/to/customize-servers-1.1.0.pteroext --enable
php artisan p:extension:doctor extensions/customize-servers
php artisan p:extension:list
```

Look for `customize-servers`, version `1.1.0` and status `enabled`. Reload the dashboard.

</details>

## Using the dashboard

| Goal | Action |
| --- | --- |
| Move a server | Drag its card with the mouse. On touch screens, drag the grip on the left. The other cards move aside to preview the drop. Release to save or press Esc to cancel. |
| Use the keyboard | Tab to the grip and press ↑ or ↓. |
| Pin a favorite | Select the star. Favorites stay above other servers. Reorder within either group. |
| Organize by folder | Choose **New folder**, give it a name, then assign servers from their rows. Select the folder to rename or delete it. Deleting a folder moves its servers to **Unfiled**. |
| Find a server | Search by name, address, description or identifier. Combine a folder with a status filter. Selecting **Suspended** clears **Hide suspended**. |
| Change the view | Switch between list and grid. Turn on **Show stats** for running counts and CPU, memory and disk totals. It starts off. |

![Grid with optional statistics enabled and suspended servers hidden](docs/grid.jpg)

*Both screenshots use the demo with fictional servers. Your theme supplies the server cards.*

**On a paginated dashboard**, the panel provides one page at a time. Ordering, favorites, filters and totals apply to that page and the current admin scope. Reordering filtered results keeps hidden entries in place. Totals include visible servers reporting usage. CPU can exceed 100% because each core counts as 100%.

**Saved per account** · Order, favorites, folders, layout, suspended visibility and the stats switch. Search, status and folder filters reset when you reopen the dashboard. The controls follow the panel account language, with Spanish and English available.

## Update or disable

- **Update** · Back up the database and keep the current installer. Upload the new package through **Admin → Extensions → Install**. Check the ID and versions before clicking **Replace customize-servers**. Reload the dashboard. Version 1.1.0 keeps 1.0.0 preferences and adds no migration.
- **Restore the previous view** · Disable Customize Servers in **Admin → Extensions** and reload. Preferences remain available if you re-enable it.
- **Remove** · Use **Remove** in the same section to delete the extension files. Pterodactyl retains the preferences table. See [Pterodactyl's extension guide](https://docs.pterodactyl.io/v2/extensions) for lifecycle and backup details.

<details>
<summary>Artisan alternatives</summary>

Run individual commands from the panel root. For an update, substitute the verified new file. The interactive installer asks before replacing an existing copy.

```sh
# Update
php artisan p:extension:install /path/to/customize-servers-1.1.0.pteroext
```

```sh
# Disable
php artisan p:extension:disable customize-servers
```

```sh
# Re-enable
php artisan p:extension:enable customize-servers
```

</details>

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| The installer rejects the file | Choose the release asset ending in `.pteroext`. Verify its checksum and confirm the panel version. |
| The original dashboard still appears | Check that the extension is enabled, reload the page and run the doctor command above. Another enabled extension may already own `dashboard.serverList`. |
| A card will not move above another | Check whether one is a favorite. Both cards must be on the same page and in the same favorite group. |
| Preferences changed elsewhere | Another device saved first. Reloading discards unsaved local edits. For a connection error, use **Retry**. |

[Report a problem](https://github.com/Jevimartinez/pterodactyl-customize-servers/issues) with your panel, PHP and extension versions, theme, browser and steps to reproduce it. Redact server details, credentials and personal information.

[Data and access](docs/development.md#data-and-access) · [Build, test and run the demo](docs/development.md) · [Change log](CHANGELOG.md)

Independent community extension for Pterodactyl.
