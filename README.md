# Linkpage

Linkpage is a self-hosted link-in-bio page with a visual admin panel. It runs in Docker on ARM64 and AMD64, uses Node.js 22's built-in SQLite support, and has no npm runtime dependencies. The database and uploaded media live under `/data` in the container.

## Features

### Public page and content

- Responsive Bento grid or single-column list layout.
- Profile name, short bio, avatar, avatar shape, page banner, footer text, and footer links.
- Link, social link, expandable group, text, and divider blocks.
- Tile sizes, descriptions, custom colours, and library or automatic website icons.
- Optional link start and end times for scheduled publishing.
- Optional click counts and a private admin statistics view with all-time, 30-day, and 7-day totals.
- Search and sharing settings: page title, description, canonical URL, language, robots setting, favicon, and Open Graph image.
- Colour presets, custom colours, fonts, glass styling, rounded corners, glow, floating avatar, animations, and owner-provided CSS.
- Live preview while editing.

### Admin and operations

- First-run account setup with a one-time code printed in the container logs.
- Password-protected admin, session cookies, password change, and optional Cloudflare Access.
- Automatic favicon discovery for links, plus manual image uploads for icons, avatar, favicon, and share image.
- JSON backup export and restore, including media files.
- Docker health check at `/healthz`; persistent database and media in the mounted data volume.
- Owner-only extra HTML in the public page `<head>` and custom CSS. These inputs are inserted into the public page, so only add code you trust. Extra `<head>` HTML is omitted from the live preview.

## Run with Docker Compose

Start the service:

```sh
docker compose up -d
```

Check the first-run setup code:

```sh
docker compose logs linkpage
```

Then open `http://YOUR-SERVER-IP:8765/setup` and create the first account. Compose maps port `8765` and mounts `./linkpage/data` to `/data` so your database and uploads survive container replacement.

Open a shell in the running container:

```sh
docker compose exec linkpage sh
```

You can also run a one-off command without opening a shell, as shown below.

## CLI commands

Run commands from the project directory with `docker compose exec linkpage ...`:

| Command | What it does |
| --- | --- |
| `docker compose exec linkpage node src/cli.js list-users` | Lists account usernames, numeric IDs, and account creation dates. |
| `docker compose exec linkpage node src/cli.js reset-password` | Resets the first account's password and prints a generated replacement. |
| `docker compose exec linkpage node src/cli.js reset-password USERNAME` | Resets the named account's password. The username match is case-insensitive. |

For example, if the user list shows `alex`, run:

```sh
docker compose exec linkpage node src/cli.js reset-password alex
```

The reset command revokes that account's existing sessions. Sign in with the generated password, then change it in **Admin → Account**. If you omit the username, the first account by database ID is selected.

You can run the same commands directly on a host with Node.js 22.13 or newer, using `node src/cli.js ...`. Make sure `DATA_DIR` points at the same data directory used by the server; otherwise the CLI will open a different database.

## Git and Docker ignore files

`.gitignore` controls what Git leaves untracked, so `.DS_Store` and `__MACOSX/` entries won’t be added to future commits. `.dockerignore` controls which files are sent to Docker during an image build; it does not affect Git commits. Both files in this project exclude those macOS metadata paths.

If a file was already committed, adding it to `.gitignore` does not remove it from Git. From the repository root, untrack it while keeping the local copy with:

```sh
git rm --cached .DS_Store
git rm --cached public/.DS_Store
git rm --cached -r __MACOSX
```

Run only the commands for paths that are tracked. Then commit the removal and ignore-file changes. New archives should also be created from clean project files; `.gitignore` and `.dockerignore` do not filter arbitrary ZIP creation.

## Reverse proxy and cookies

When users access Linkpage over HTTPS, set `COOKIE_SECURE=true` so session cookies include `Secure`. The Compose file defaults this flag to true; for plain HTTP access, set `COOKIE_SECURE=false` in the environment or `.env` file.

Keep `TRUST_PROXY=false` when port `8765` is directly reachable. Set it to true only when a trusted reverse proxy is the only way to reach Linkpage and replaces forwarded headers. A directly reachable app cannot safely trust client-supplied proxy headers. With proxy trust enabled, Linkpage uses the first `X-Forwarded-Proto` and `X-Forwarded-For` values.

Optional Cloudflare Access authentication requires `CF_ACCESS_TEAM` and `CF_ACCESS_AUD`. The one-time setup code can be set explicitly with `SETUP_CODE`; otherwise Linkpage generates one and prints it in its logs.
