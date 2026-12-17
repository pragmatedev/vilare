---
name: guide-repository
description: 'Define how changes move through the repository from a branch to develop and from develop to master, with branch names, commits, pull requests, merges and releases. Use when starting work on a branch, committing, opening or merging a pull request, or releasing.'
---

# Guide Repository

This guide defines how every change travels from a new branch to a release. Work happens on a short branch and lands on `develop` through one pull request, which leaves one clear entry in the history. Finished work collects on `develop` until a release brings it to `master`, so anyone can read what changed, why, and in which version.

## When to Use?

- Starting work on a new feature or fix.
- Naming a branch.
- Writing a commit message.
- Opening a pull request to `develop`.
- Requesting a review.
- Syncing a branch with `develop`.
- Merging a pull request.
- Releasing `develop` to `master`.

## What to Know First?

### General

The repository has two long-lived branches. `develop` collects finished work that waits for the next release. `master` holds only released versions and must be ready to deploy at any time, so anyone can run it on a server without asking first. Every change starts on its own branch from `develop` and comes back through a pull request only once it is ready to ship. Nobody pushes to `develop` or `master` directly, so every change passes a review and CI checks before it lands.

### Branch

A branch name says what kind of work it holds and what it is about. The prefix names the kind of work, and the rest is a short, lowercase, hyphenated topic. One branch holds one topic, so it stays small, easy to review and simple to drop if the idea fails.

| Prefix     | Purpose                                                            |
| ---------- | ------------------------------------------------------------------ |
| `feature/` | Use when adding a new feature or improving an existing one.        |
| `fix/`     | Use when correcting a bug or a mistake in the site.                |
| `update/`  | Use when updating dependencies, packages or tools to new versions. |

### Commit

A commit message starts with `feat:` for a feature, `fix:` for a fix or `feat!:` for a major release, and a short description of what it does. Keep each commit focused on one change when possible, so history reads as a clear list of steps.

### Pull Request

The pull request title follows the commit format, because it becomes the single commit on `develop` after a squash merge. The description explains what changed and why, so reviewers understand the change without reading every commit on the branch.

## Step-By-Step Process

### Step 1: Create Branch

When work starts, create a new branch from the latest `develop` and name it after the kind of work and its topic.

```bash
git checkout develop
git pull origin develop
git checkout -b feature/block-newsletter
```

### Step 2: Run Checks

Before you ask to commit or open a pull request, run `pnpm lint`, and `pnpm vilare test psi` for an interface change. Fix every failure related to the change. Skip these checks after each small edit in between, because this gate and CI catch what they find.

### Step 3: Commit Changes

When a piece of work is done, commit it with a short message in the commit format that says what it changes.

```bash
git commit -m "feat: add newsletter block"
```

### Step 4: Open Pull Request

When the work is complete, add its changelog entry as `.agents/skills/guide-version/SKILL.md` describes, push the branch and open a pull request to `develop` with a title in the commit format. Describe what changed and why, and add the Toggl, Basecamp and preview links and the Lighthouse screenshots. Add a keyword like `Closes #12` for each issue it solves, so GitHub closes them on merge.

```bash
git push -u origin feature/block-newsletter
```

### Step 5: Request Review

When CI passes and nothing is left to change, assign the project leader for review, because every pull request needs their approval. When CI fails, fix the cause and wait for the next run to pass, so the reviewer never checks code that still changes or has to review the same change twice.

### Step 6: Sync With Develop

When `develop` gets new changes before the merge, bring them into the branch, so CI checks the change against the latest code.

```bash
git pull origin develop
```

### Step 7: Merge Pull Request

When the branch is in sync with `develop`, CI passes and the project leader approves it, merge the pull request with a squash merge. Delete the branch after the merge, but never delete `develop` or `master`. Then update the staging server, and add a new block to the `/demo/` page.

```bash
gh pr merge --squash
```

### Step 8: Release Version

When `develop` holds enough for a release, open a pull request from `develop` to `master` that sets the version and the changelog as `.agents/skills/guide-version/SKILL.md` describes. Name it with the prefix of its heaviest change and the version, such as `feat: release 0.27.0`. Merge it with a merge commit instead of a squash, so `develop` and `master` keep the same history, and tag the merge commit with the version. Keep `develop` after the merge, because it collects the work for the next release.

```bash
gh pr merge --merge
git checkout master
git pull origin master
git tag v0.27.0
git push origin v0.27.0
```
