---
name: guide-infrastructure
description: 'Define the Docker-based local environment of the WordPress site, its services and how they connect. Use when setting up or running the project, running commands in a container, loading the database, or clarifying how WordPress, Vite and the database interact.'
---

# Guide Infrastructure

This guide defines the services the site runs on, how they are started and how they talk to each other. Every service runs in its own Docker container from the Vilare image, so the whole stack starts the same way on every machine. The theme also works without Docker inside an existing WordPress site, where `pnpm dev` starts Vite on its own.

## When to Use?

- Setting up the project on a new machine.
- Running or stopping the stack.
- Running a command inside the WordPress container.
- Loading the database snapshot.
- Clarifying which service talks to which.

## What to Know First?

### Skills

- `.agents/skills/guide-claude/SKILL.md`

### Files

- `docker-compose.yml`
- `.env.example`
- `vilare.sh`
- `wp-config.php`

### General

The repository holds the whole WordPress site, with the theme in `wp-content/themes/<slug>`. WordPress core and plugins are committed, so the stack needs no downloads beyond the theme's dependencies. Dependencies stay inside the containers, so two developers never run two different versions of the same tool.

```mermaid
flowchart LR
  subgraph wordpress["WordPress"]
    A[Apache, PHP]
    B[Vite]
  end

  subgraph database["Database"]
    C[MySQL]
  end

  subgraph mailer["Mailer"]
    D[Mailpit]
  end

  A <--> C
  A --> D
  B --> A
```

### WordPress

The WordPress service runs Apache with PHP and serves the site at `http://<slug>.localhost`. It holds the theme's tools, such as Composer, pnpm and WP-CLI, so every project command runs inside it. `wp-config.php` reads its settings from environment variables, so the same file works in every environment.

### Vite

The Vite service shares the network of the WordPress service and serves the theme assets with hot reload. On start, it installs the theme's dependencies and builds the assets, so the first start takes a few minutes.

### Database

The database service runs MySQL and keeps its data in a Docker volume, so it survives a restart. The site never uses a real database locally. It loads the anonymized snapshot that the project keeps in git.

### Mailer

The mailer service runs Mailpit and catches every email the site sends. No email leaves the machine, so testing forms is safe.

### Network

Services reach each other by service name and internal port on the Docker network, never by host port. Host ports exist only so a developer can open a service from the browser, and they are set in `.env`, so two projects can run side by side without a port clash.

## Frequently Asked Questions

### How to start the project?

Start the stack in the project root. It installs the theme's dependencies and builds the assets on the first start. To use settings other than the defaults, copy `.env.example` to `.env` and edit it first.

```bash
./vilare.sh start
```

After the stack starts, each service is reachable in the browser with the following URLs.

| Service    | Local URL                 |
| :--------- | :------------------------ |
| WordPress  | `http://<slug>.localhost` |
| Mailpit    | `http://localhost:8025`   |
| phpMyAdmin | `http://localhost:3307`   |

### How to start the project in a cloud environment?

Cloud environments differ in what they provide, for example a network proxy. Start the project as on a local machine, and follow the setup of the environment you work in.

| Environment | Setup                                  |
| :---------- | :------------------------------------- |
| Claude      | `.agents/skills/guide-claude/SKILL.md` |

### How to load the database?

Load the anonymized snapshot from `.vilare/snapshots` in the theme. It replaces the whole database and sets the site address to `DOMAIN_LOCAL`.

```bash
./vilare.sh cli database snapshot load
```

### How to run commands for the container?

Run project commands inside the WordPress container rather than on the host system. The container starts in the theme folder. `vilare.sh` wraps the common ones, and `docker compose exec` runs any other.

```bash
./vilare.sh wp plugin list
docker compose exec -u www-data wordpress composer require vendor/package
```

### How to access the container terminal?

To open an interactive terminal inside the WordPress container, use the following command. It lets you browse files, inspect logs or run tools within the container, just as on your host system.

```bash
./vilare.sh shell
```

### How to use the project's CLI?

The project provides `vilare.sh` in the project root to simplify development processes.

| Command              | Description                                 |
| :------------------- | :------------------------------------------ |
| `./vilare.sh start`  | Starts the stack and shows the Vite output. |
| `./vilare.sh stop`   | Stops all the project containers.           |
| `./vilare.sh shell`  | Opens a terminal in the theme folder.       |
| `./vilare.sh lint`   | Checks the coding standards.                |
| `./vilare.sh format` | Fixes the coding standards.                 |
| `./vilare.sh build`  | Builds the theme assets.                    |
| `./vilare.sh wp`     | Runs WP-CLI commands.                       |
| `./vilare.sh cli`    | Runs the Vilare CLI commands.               |

## References

- Vilare Image: [https://github.com/pragmatedev/vilare-docker](https://github.com/pragmatedev/vilare-docker)
- Docker Compose: [https://docs.docker.com/compose/](https://docs.docker.com/compose/)
