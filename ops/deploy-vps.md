# VPS deployment: phase 4-alpha

## Environment and secrets

1. Copy `ops/.env.example` to `ops/.env` and replace every `REPLACE_...` value with independent secrets. Never commit `ops/.env`.
2. Generate secrets, for example:
   ```sh
   openssl rand -hex 32                    # STAFF_MFA_KEY
   openssl rand -base64 32                  # CLINICAL_KEY (decode to exactly 32 bytes)
   openssl rand -base64 48                  # POSTGRES_PASSWORD
   ```
   Set `PUBLIC_ORIGIN` and `NEXT_PUBLIC_SITE_URL` to the externally served HTTPS origin. `ACADEMY_CHECKOUT=disabled` is the safe default; set merchant ID and enable only after gateway callback/production verification. In production, configure `NOTIFICATION_MODE=provider`, a trusted HTTPS `NOTIFICATION_API_URL` and a secret `NOTIFICATION_API_TOKEN`; mock notifications are for non-production only.
3. `PRIVATE_UPLOAD_DIR` is `/var/lib/rahmani/private-uploads` inside the API container. It is a separate named volume, outside static web roots. The API runs as non-root; the image creates the directory with `node` ownership and restrictive directory permissions. Do not mount this volume at `/app/public` or expose it through a reverse proxy.
4. Set `PHASE1_WORKER=enabled` for the single API instance. The worker is in-process and is intentionally disabled only for maintenance or when a separately managed worker deployment exists.

## Database, migrations, and startup

The deployment uses PostgreSQL 17. The API DataSource in `apps/api/src/contact.ts` runs the ordered TypeORM migrations on API startup (`migrationsRun: true`), including history-protection migration 0035 and the subsequent schema migrations. There is no separate migration CLI in this repository. Before upgrading an existing VPS, take and verify a database backup. Apply with:

```sh
cd /path/to/rahmani
docker compose --env-file ops/.env -f compose.yaml config --quiet
docker compose --env-file ops/.env -f compose.yaml up -d --build
docker compose --env-file ops/.env -f compose.yaml ps
docker compose --env-file ops/.env -f compose.yaml logs --tail=200 web
```

Verify DB state using the container (replace the service ID as needed):

```sh
docker compose --env-file ops/.env -f compose.yaml exec db psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c 'SELECT * FROM migrations ORDER BY timestamp DESC LIMIT 10;'
docker compose --env-file ops/.env -f compose.yaml exec db psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "SELECT conname, confdeltype FROM pg_constraint WHERE conname LIKE '%history_fk';"
```

If startup fails, do not delete the `pgdata` volume. Read API logs, correct configuration, and restart. A failed migration should be diagnosed/restored from backup rather than bypassed. The test network-isolated PGlite runner initialized the complete migration chain in this sandbox; the sandbox has no native PostgreSQL client/server or Docker, so a native PostgreSQL migration run was not possible here. Run the commands above against the actual VPS database to validate the target PostgreSQL version and data.

## PDF rendering prerequisites

The API uses `@sparticuz/chromium` with `playwright-core`. The runtime image is Debian bookworm slim and installs the shared Chromium dependencies including `libnspr4`, `libnss3`, `libgbm1`, `libasound2`, GTK/ATK, cups, DRM, X11, and `fonts-liberation`; temporary Chromium extraction/cache paths are writable under `/tmp`. Vazirmatn is shipped by the production API dependency `@fontsource/vazirmatn`, at `node_modules/@fontsource/vazirmatn/files/vazirmatn-arabic-400-normal.woff2`, and is embedded by the certificate HTML renderer. Verify on the built image with:

```sh
docker compose --env-file ops/.env -f compose.yaml exec web node -e "const fs=require('fs'); console.log(fs.existsSync('/usr/lib/x86_64-linux-gnu/libnspr4.so'),fs.existsSync('/app/node_modules/@fontsource/vazirmatn/files/vazirmatn-arabic-400-normal.woff2'))"
```

PDF generation has a valid PDF fallback if Chromium cannot start, but production readiness requires verifying the Chromium-rendered route and the embedded Vazirmatn font on the deployed VPS.

## Storage and repository hygiene

Back up both PostgreSQL and the `private_uploads` volume using a protected offsite target. Never add private uploads, database dumps, `.env` files, TLS private keys, test output, or `node_modules` to Git or the Docker build context. Review `.gitignore` and `.dockerignore` before adding operational tooling.
