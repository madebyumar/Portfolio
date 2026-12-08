---
slug: self-host-n8n-docker-compose-vps
title: "Self-Host n8n with Docker Compose on a VPS (Postgres, Nginx, SSL)"
category: Automation · n8n
date: December 7, 2026
excerpt: Self-host n8n with Docker Compose on a VPS. PostgreSQL, task runners, Nginx with free SSL, security hardening, safe updates and backups you can restore.
tags: n8n, Docker, Automation, PostgreSQL, Nginx, DevOps
meta_title: "Self-Host n8n with Docker Compose on a VPS (2026)"
meta_description: "Self-host n8n with Docker Compose on a VPS: PostgreSQL, task runners, Nginx reverse proxy with SSL, security hardening, updates and backups you can restore."
cover_img: /images/blog/self-host-n8n-docker-compose-vps.svg
---
To self-host n8n with Docker, run the official n8n image with Docker Compose next to a PostgreSQL container, keep the n8n port bound to localhost, and put Nginx with a Let's Encrypt certificate in front of it. Set the public URL and a fixed encryption key in an `.env` file, pin the n8n version, and back up both the database and the encryption key. That gives you a production-ready instance on one small VPS.

This guide sets all of that up step by step on Ubuntu. For what to build once it's running (webhooks from your app, the Code node, AI steps), see [n8n automation for developers](/blog/n8n-automation-for-developers).

## Requirements

- **A VPS** running Ubuntu 24.04 LTS (any recent Linux with Docker works).
- **A domain or subdomain** such as `n8n.example.com`, with an A record pointing to the server's IP.
- **Docker Engine with the Compose plugin.** Install it from [Docker's official instructions](https://docs.docker.com/engine/install/ubuntu/), not from an old distro package.
- **SSH access** with key-based login.

### How much RAM does n8n need?

n8n's own docs don't give one universal minimum, because usage depends on your workflows. Large files, big JSON payloads, Code nodes and many runs at once all push memory up. As a reference, one hosting provider's guide suggests about [2 GB RAM for testing and 8 GB or more for busy production use](https://www.cherryservers.com/blog/n8n-self-hosting-requirements). In practice, I start with a modest VPS, watch `docker stats` for a week, and resize if memory stays high. Memory usually runs out before CPU does.

### Is self-hosted n8n free?

The self-hosted **Community edition** is free to run. Without a license key, n8n runs as Community ([n8n hosting docs](https://docs.n8n.io/hosting/)). You pay for the server, your time to maintain it, and any paid APIs your workflows call. Some team features (SSO, environments, advanced permissions) need a paid Business or Enterprise license. n8n is released under its Sustainable Use License rather than a classic open-source license, so read it if you plan to resell n8n itself as a service.

## Docker Compose file

Create a folder for the stack:

```bash
mkdir -p ~/n8n && cd ~/n8n
```

### The .env file

```bash
# ~/n8n/.env
N8N_VERSION=3.4.2                      # pin a release; check the n8n release notes before changing
N8N_DOMAIN=n8n.example.com
GENERIC_TIMEZONE=Asia/Karachi

POSTGRES_USER=n8n
POSTGRES_PASSWORD=change-me-long-random
POSTGRES_DB=n8n

# generate each with: openssl rand -hex 32
N8N_ENCRYPTION_KEY=replace-with-64-hex-chars
RUNNERS_AUTH_TOKEN=replace-with-another-random-value
```

Lock it down with `chmod 600 .env`. **`N8N_ENCRYPTION_KEY` encrypts every credential stored in n8n.** If you lose it, your saved API keys and OAuth tokens can't be decrypted, even from a perfect database backup. Keep a copy in your password manager.

### compose.yaml

This follows the structure of the official [n8n-hosting PostgreSQL example](https://github.com/n8n-io/n8n-hosting/tree/main/docker-compose/withPostgres). It has a database, n8n itself, and a separate task-runner container that executes Code node scripts. On top of that, it adds the settings for running behind a reverse proxy.

```yaml
# ~/n8n/compose.yaml
volumes:
  db_storage:
  n8n_storage:

services:
  postgres:
    image: postgres:18
    restart: always
    environment:
      - POSTGRES_USER
      - POSTGRES_PASSWORD
      - POSTGRES_DB
      - PGDATA=/var/lib/postgresql/data   # postgres:18 changed its default data dir; pin it
    volumes:
      - db_storage:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -h localhost -U ${POSTGRES_USER} -d ${POSTGRES_DB}"]
      interval: 5s
      timeout: 5s
      retries: 10

  n8n:
    image: docker.n8n.io/n8nio/n8n:${N8N_VERSION}
    restart: always
    ports:
      - "127.0.0.1:5678:5678"            # only reachable through Nginx
    environment:
      - DB_TYPE=postgresdb
      - DB_POSTGRESDB_HOST=postgres
      - DB_POSTGRESDB_PORT=5432
      - DB_POSTGRESDB_DATABASE=${POSTGRES_DB}
      - DB_POSTGRESDB_USER=${POSTGRES_USER}
      - DB_POSTGRESDB_PASSWORD=${POSTGRES_PASSWORD}
      - N8N_ENCRYPTION_KEY=${N8N_ENCRYPTION_KEY}
      - N8N_HOST=${N8N_DOMAIN}
      - N8N_PORT=5678
      - N8N_PROTOCOL=https
      - N8N_WEBHOOK_URL=https://${N8N_DOMAIN}/
      - N8N_PROXY_HOPS=1
      - NODE_ENV=production
      - GENERIC_TIMEZONE=${GENERIC_TIMEZONE}
      - TZ=${GENERIC_TIMEZONE}
      - N8N_RUNNERS_MODE=external
      - N8N_RUNNERS_AUTH_TOKEN=${RUNNERS_AUTH_TOKEN}
      - N8N_RUNNERS_BROKER_LISTEN_ADDRESS=0.0.0.0
    volumes:
      - n8n_storage:/home/node/.n8n
    depends_on:
      postgres:
        condition: service_healthy

  n8n-runner:
    image: n8nio/runners:${N8N_VERSION}
    restart: always
    environment:
      - N8N_RUNNERS_AUTH_TOKEN=${RUNNERS_AUTH_TOKEN}
      - N8N_RUNNERS_TASK_BROKER_URI=http://n8n:5679
    depends_on:
      - n8n
```

A few details worth knowing:

- **`N8N_WEBHOOK_URL`** tells n8n which public URL to show for webhooks. Without it, webhook nodes show `http://localhost:5678/...` and external services can't reach them. On older n8n releases, the variable is called `WEBHOOK_URL`. Newer releases still accept that name but log a deprecation warning ([endpoint variables](https://docs.n8n.io/hosting/configuration/environment-variables/endpoints/)).
- **`N8N_PROXY_HOPS=1`** tells n8n there is one reverse proxy in front of it, so it reads the client IP and protocol from the forwarded headers.
- **The runner image tag must match the n8n tag.** That's why both use `${N8N_VERSION}`.
- The official example also creates a separate non-root database user with an init script. That's a good extra step if other apps share the Postgres server.

Start the stack:

```bash
docker compose up -d
docker compose ps
docker compose logs -f n8n      # wait for "Editor is now accessible via"
```

## Reverse proxy and SSL with Nginx

n8n listens only on `127.0.0.1:5678`, so we expose it through Nginx on ports 80 and 443. The n8n editor uses a WebSocket connection for live updates, so the proxy must pass `Upgrade` headers.

```bash
sudo apt update && sudo apt install -y nginx certbot python3-certbot-nginx
```

```nginx
# /etc/nginx/sites-available/n8n
server {
    listen 80;
    server_name n8n.example.com;

    client_max_body_size 16m;           # n8n's default webhook payload limit is 16 MB

    location / {
        proxy_pass http://127.0.0.1:5678;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_buffering off;            # needed for streaming responses (e.g. AI agent replies)
        proxy_read_timeout 300s;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/n8n /etc/nginx/sites-enabled/n8n
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d n8n.example.com --redirect -m you@example.com --agree-tos
```

Certbot gets a free Let's Encrypt certificate, adds the `443` server block with an HTTP-to-HTTPS redirect, and sets up automatic renewal. Open `https://n8n.example.com` and create the owner account straight away. Until you do, anyone who finds the URL can claim it.

If you'd rather keep everything in Compose, n8n's [official Docker Compose guide](https://docs.n8n.io/hosting/installation/server-setups/docker-compose/) uses Traefik as the proxy with automatic certificates. Use one or the other, not both.

## Postgres and persistence

n8n uses SQLite by default, which is fine for a quick test. PostgreSQL is the better choice for a server: it handles concurrent executions better, and you can back it up and monitor it with standard tools ([supported databases](https://docs.n8n.io/hosting/configuration/supported-databases-settings/)).

All state lives in two named volumes:

- **`db_storage`**: workflows, credentials (encrypted), execution history.
- **`n8n_storage`**: `/home/node/.n8n`, which holds instance settings and, if you didn't set `N8N_ENCRYPTION_KEY`, the generated key.

`docker compose down` keeps volumes. `docker compose down -v` **deletes them**. Never run the second one on a live server.

Execution history grows over time. n8n prunes old executions by default. If you store large payloads, lower the retention period in the execution pruning settings so the database doesn't fill the disk.

## Security hardening

A public automation server holds API keys for your CRM, email and payment tools, so treat it like a production app:

1. **Firewall**: allow only SSH and web traffic.

   ```bash
   sudo ufw allow OpenSSH
   sudo ufw allow 80,443/tcp
   sudo ufw enable
   ```

   Docker can bypass UFW for published ports, which is exactly why the compose file binds n8n to `127.0.0.1` and doesn't publish Postgres at all.
2. **SSH**: key-only login, and disable password authentication in `/etc/ssh/sshd_config`.
3. **n8n accounts**: a strong owner password and two-factor authentication. Invite teammates with the lowest role they need.
4. **Webhooks**: turn on authentication (Header Auth, Basic Auth or JWT) on every production Webhook node, so random requests can't trigger workflows.
5. **Secrets**: store API keys as n8n credentials, never hard-coded in Code nodes or workflow JSON you share.
6. **Optional IP allow-list**: if only your office or VPN uses the editor, restrict it in Nginx and leave only `/webhook/` paths public.
7. **Unattended security updates** for the OS: `sudo apt install unattended-upgrades`.

## Updates and backups

### Updating n8n

Read the release notes, especially before a major version, then change `N8N_VERSION` in `.env` and run:

```bash
cd ~/n8n
./backup.sh                       # always back up first (script below)
docker compose pull
docker compose up -d
docker compose logs -f n8n        # watch database migrations finish
```

Pinning a version instead of using `latest` means an update only happens when you choose, and rolling back is a one-line change, as long as you have a backup from before the database migration.

### Backups you can actually restore

Back up three things: the Postgres database, a portable export of workflows and credentials, and the `.env` file (which holds the encryption key).

```bash
#!/usr/bin/env bash
# ~/n8n/backup.sh
set -euo pipefail
cd ~/n8n
source .env

STAMP=$(date +%F_%H%M)
DEST=~/n8n-backups/$STAMP
mkdir -p "$DEST"

# 1. Full database dump
docker compose exec -T postgres pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc > "$DEST/n8n.dump"

# 2. Portable workflow + credential export (credentials stay encrypted)
docker compose exec -T -u node n8n sh -c 'rm -rf /tmp/bk && mkdir -p /tmp/bk/wf /tmp/bk/cred \
  && n8n export:workflow --backup --output=/tmp/bk/wf/ \
  && n8n export:credentials --backup --output=/tmp/bk/cred/'
docker compose cp n8n:/tmp/bk "$DEST/export"

# 3. Config (contains N8N_ENCRYPTION_KEY)
cp .env "$DEST/env.backup"

# Keep 14 days locally
find ~/n8n-backups -mindepth 1 -maxdepth 1 -type d -mtime +14 -exec rm -rf {} +
echo "Backup written to $DEST"
```

Make it executable (`chmod +x backup.sh`) and schedule it with cron (`0 3 * * * /home/ubuntu/n8n/backup.sh`). Then copy the backup folder **off the server**, for example to S3, Backblaze B2 or another machine with `rclone`. A backup that lives only on the same VPS disappears with it.

To restore on a new server, start only Postgres, load the dump with `pg_restore --clean`, then start n8n with the **same** `N8N_ENCRYPTION_KEY`. The CLI export is your fallback: `n8n import:workflow --separate --input=...` loads workflows into any instance ([CLI commands](https://docs.n8n.io/hosting/cli-commands/)). Test a restore once on a spare VPS. That's the only way to know your backups work.

## FAQ

### Is self-hosted n8n free?

Yes. The Community edition is free to self-host and has no limit on workflows or executions. You pay for the server and for any external APIs your workflows call. A paid license is only needed for features such as SSO, environments and advanced permissions.

### How much RAM does n8n need?

There's no single official number, because it depends on payload sizes, Code nodes and how many workflows run at once. Hosting guides suggest roughly 2 GB for testing and 8 GB or more for heavy production use. Start small, watch `docker stats`, and scale up when memory stays high.

### Should I use SQLite or PostgreSQL with n8n?

SQLite is the default and fine for testing. For a production server, PostgreSQL handles concurrent executions better, and you can back it up with standard tools like `pg_dump`. Choose it from the start so you don't have to migrate later.

### Why do my n8n webhook URLs show localhost?

n8n doesn't know its public address. Set `N8N_WEBHOOK_URL` (or `WEBHOOK_URL` on older versions) to `https://your-domain/`, along with `N8N_PROTOCOL=https` and `N8N_PROXY_HOPS=1`, then recreate the container.

### How do I update n8n in Docker without losing data?

Back up first, change the pinned version in `.env`, then run `docker compose pull` and `docker compose up -d`. Your data lives in named volumes, which survive container recreation. Never use `docker compose down -v` on a live server.

Want n8n set up, secured and connected to your app without the trial and error? [Hire me](/hire) and I'll deploy it, wire up your first workflows and hand over a tested backup plan.
