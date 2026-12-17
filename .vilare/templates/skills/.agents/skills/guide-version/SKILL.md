---
name: guide-version
description: 'Describe every change in the changelog and mark every release with a version, so anyone can tell what they run and what changed. Use when finishing a feature or fix, or preparing a release.'
---

# Guide Version

Defines how every change gets a changelog entry and how a release gets its version number. Each change describes itself when it lands on `develop`, and the release names the version when `develop` lands on `master`. This way we always know what is waiting for release, which version runs where and what changed in it.

## When to Use?

- Finishing a feature or fix before its pull request to `develop` is merged.
- Preparing a release from `develop` to `master`.

## What to Know First?

### Skills

- `.agents/skills/guide-repository/SKILL.md`

### General

The project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html). The first number marks a release worth being proud of, the second new features, and the third fixes only. A version belongs to a release, not to a change, so a pull request to `develop` never changes the version.

The theme ships as one package, so `composer.json` and `resources/style.css` always show the same version.

### Changelog

The changelog follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and speaks to the people using the site, such as editors and visitors, not to developers. Each entry is one sentence that says what changed for them. Leave out the reason and how it works, because the pull request holds both. Add a second sentence only when the user must act, such as filling in a new block field. Changes that wait for a release sit under `[Unreleased]` at the top, and each release has its own heading with its version and date.

Inside a release, entries sit under one heading per category, in the order of the table below. A release lists only the categories it has.

| Category     | Purpose                                                            |
| ------------ | ------------------------------------------------------------------ |
| `Added`      | Use for a new feature.                                             |
| `Changed`    | Use for a change in how an existing feature works.                 |
| `Deprecated` | Use for a feature that stays for now but will be removed soon.     |
| `Removed`    | Use for a feature that is gone.                                    |
| `Fixed`      | Use for a bug that no longer happens.                              |
| `Security`   | Use for a closed gap that let someone misuse the site or its data. |

## Step-By-Step Process

### Step 1: Describe Change

When a feature or fix is ready for its pull request to `develop`, add what it brings to the user under `[Unreleased]` in `CHANGELOG.md` in the theme folder. Put each entry under its category heading, and create the heading when it is missing.

```markdown CHANGELOG.md
## [Unreleased]

### Added

- Add a newsletter sign-up form to any page with the Newsletter block.

### Fixed

- The mobile menu closes after you choose a link.
```

### Step 2: Set Version

When `develop` is ready for release, raise the `master` version by the heaviest change waiting under `[Unreleased]`, and set it in `composer.json` and `resources/style.css` in the theme folder.

### Step 3: Release Changelog

In the same release, rename `[Unreleased]` to the new version and today's date, and add an empty `[Unreleased]` above it.

```markdown CHANGELOG.md
## [Unreleased]

## [0.3.0] - 2026-10-16

### Added

- Add a newsletter sign-up form to any page with the Newsletter block.
```
