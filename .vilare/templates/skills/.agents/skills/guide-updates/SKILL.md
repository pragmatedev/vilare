---
name: guide-updates
description: 'Update the theme pnpm and Composer dependencies to their latest versions and keep the site working. Use when updating dependencies, packages or libraries, running `pnpm updates`, fixing lint errors after an update, or holding a package back.'
---

# Guide Updates

Defines how the project moves its dependencies to their latest versions. Every package goes to the newest version that the project can run without errors. A package that breaks the project stays on its last working version until the project owner decides otherwise. This way the project stays current, and an update never lands with a broken site.

## When to Use?

- Updating the dependencies of the project.
- Fixing lint errors caused by a new package version.
- Deciding whether a package stays on its older version.

## What to Know First?

### Skills

- `.agents/skills/guide-repository/SKILL.md`
- `.agents/skills/create-summary/SKILL.md`

### General

The goal is the latest version of every package. A new version often brings new rules, so the codebase adapts to the package. Never turn a rule off or loosen the configuration to make a check pass. The update exists to bring those rules in.

An update is done only when the checks report no errors and no warnings, and the site works. A warning left today hides the next real problem. Fix only what the update caused. A warning from a package whose version did not change existed before, so it belongs to a separate task.

The theme has two sets of dependencies: pnpm packages for the assets and tools, and Composer packages for PHP. With the Docker setup, the container shares `node_modules` and `vendor` with the host. Run every package command inside the `wordpress` container, never on the host. A host install puts binaries for the wrong system into the shared folder. Without Docker, run the commands in the theme folder.

### Held Packages

Some updates need more work than one update round can carry, such as a new major version of the language. Keep such a package on its last working version, so the rest of the update can still land. This is a decision for the project owner, because it leaves the project behind on purpose. Explain what breaks and how much work the fix needs. Set the package back for now and finish the rest of the update, then ask before the pull request.

A held package comes back in every later update. Try it again each time, because the packages around it may support it by then. Hold it again without asking only when it breaks in the same way.

## Step-By-Step Process

### Step 1: Update Packages

When the update starts, create the branch and start the site. Then move the pnpm and Composer dependencies to their latest versions. The `pnpm updates` command opens an interactive list. An agent without a terminal runs the same update without the list.

```bash
./vilare.sh start
docker compose exec -u www-data wordpress pnpm updates
```

```bash
docker compose exec -T -u www-data wordpress sh -c "pnpm update --latest && composer update --with-all-dependencies && composer bump"
```

### Step 2: Check Theme

When the versions change, run the checks and fix every error and warning in the codebase.

```bash
./vilare.sh lint
```

When a fix is not simple, find the package that causes it and follow the rules for held packages. Set it back to its last working major version and run the checks again.

```bash
docker compose exec -T -u www-data wordpress pnpm add <package>@^<major>
docker compose exec -T -u www-data wordpress composer require <package>:^<major>
```

### Step 3: Test Site

When the checks pass, restart the Vite container. It installs the packages again, builds the assets and starts the dev server with the new versions.

```bash
docker compose restart vite
```

Use the main paths of the site: open the main pages, the `/playground/` page and the block editor. Give extra time to the parts whose packages changed. Read the PHP errors and the browser console for new errors and warnings. Fix what is broken, or hold the package that causes it.

### Step 4: Create Pull Request

When the theme passes, open one pull request with the whole update. Describe it with the summary skill, and list each held package with the reason under `## Insights`. The next update then starts from that list.
