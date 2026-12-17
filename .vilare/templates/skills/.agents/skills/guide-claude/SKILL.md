---
name: guide-claude
description: 'Define how Claude Code works with the project, starting with cloud sessions. Use when working in a Claude Code cloud session or starting the app there.'
---

# Guide Claude

This guide defines how Claude Code works with the project. It covers what differs from a local machine, such as cloud sessions. The site itself runs in the same Docker containers everywhere.

## When to Use?

- Working in a Claude Code cloud session.
- Starting the app in a cloud session.

## What to Know First?

### Skills

- `.agents/skills/create-skill/SKILL.md`

### Files

- `.agents/skills/guide-claude/assets/docker-compose.cloud.yml`

### Database

The site never gets a real database. It loads the anonymized snapshot that the project keeps in git. Do not install a fresh WordPress or change `wp-config.php` to get the site running. When this guide misses an answer, the missing answer is the problem to fix, not a reason for a workaround.

### Updates

Add a problem to this guide when every new session would hit it again and the code does not explain it. A one-time error or anything found in a few minutes does not belong here. Propose the change to the user instead of quietly working around the problem, so the next session gets it.

## Frequently Asked Questions

### How to start the site in a cloud session?

The containers write files as `www-data`, but in the cloud the repository may belong to root. Give the files to `www-data`, and let git keep working with them after the change of owner.

```bash
if [ "$(stat -c %u .)" = 0 ]; then
  chown -R 33:33 .
  git config --global --add safe.directory "$PWD"
fi
```

The cloud network goes through a proxy that the containers do not trust, so package downloads fail. The cloud file gives them the machine's certificates, so add it to every `docker compose up` command.

```bash
docker compose -f docker-compose.yml -f .agents/skills/guide-claude/assets/docker-compose.cloud.yml up -d --wait database wordpress vite
```

Load the database snapshot once the services are ready and WordPress answers requests.

```bash
docker compose exec -T -u www-data wordpress pnpm vilare database snapshot load
```
