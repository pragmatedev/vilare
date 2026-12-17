---
name: create-review
description: 'Score a code change in four areas with independent reviewers: architecture, accessibility, security and performance. Use when the user asks for a code review, or when an implemented feature must be checked before it is reported.'
---

# Create Review

This guide defines how a code change is checked before the user sees it. Four independent reviewers each look at one area, give it a score and say what is wrong. They only report, and fixing the issues belongs to whoever asked for the review.

## When to Use?

- Reviewing the current changes on request.
- Checking an implemented feature before it is reported to the user.
- Scoring a change again after its issues are fixed.

## What to Know First?

### General

A reviewer is a subagent that starts with a fresh context. It knows only what the change is for, the change itself and the rules for its area. Reviewers run at the same time and never see each other's work. Each one covers a single area and leaves anything outside it to the reviewer who owns that part. A reviewer never changes code.

### Scores

Every area gets a score from 1 to 10 and passes at 7 or higher. A 9 or 10 means there is nothing to fix. A 7 or 8 means only small issues that can wait. A score from 4 to 6 means at least one issue must be fixed before the merge. A score from 1 to 3 means the change is broken or unsafe in that area.

## Step-By-Step Process

### Step 1: Find the Purpose

Read the branch diff against `develop` and the uncommitted changes. Take the purpose of the change from the confirmed scope. If there is no scope, describe it in one or two sentences based on the diff.

```bash
git diff develop...HEAD
git diff HEAD
git status --short
```

### Step 2: Start the Reviewers

List the skills in `.agents/skills` and pick the ones that apply to each area by their descriptions. Then start one subagent per area in a single message, so all of them run at the same time. If the caller names areas, start only those. Every reviewer gets the same prompt, filled in with its area, the description below, its skills and the purpose.

- **Architecture:** Checks that the change does what the purpose says and nothing more. Looks at where the code lives and how the parts depend on each other, and reports unclear names and duplicated logic.
- **Accessibility:** Checks that everyone can use the interface, including keyboard and screen reader users. Looks at focus order, labels, roles and contrast, and reports controls that need a mouse.
- **Security:** Checks that the change cannot leak or damage data. Looks at how outside input is handled and where secrets are kept, and reports any path that skips validation or a permission check.
- **Performance:** Checks that the change stays fast as usage grows. Looks at how often data is requested and what gets added to the page weight, and reports repeated work and slow queries.

```
You review a code change for one area: <area>.

Your area covers: <area description>

Purpose of the change: <purpose>

1. Read these skills in `.agents/skills`: <skill names>.
2. Read the change: `git diff develop...HEAD`, `git diff HEAD` and the untracked files.
3. Read each changed file in full, and the code that uses it.
4. Check the change against the rules for your area only.
5. Report in the format below. Do not edit any file.

<report format from Step 3>
```

### Step 3: Report the Issues

Each reviewer reports its area, the score and a list of issues, with the most serious one first. Each issue takes one short line: the place, what is wrong and the fix. List every issue that blocks the merge, and keep minor ones to the few that matter most. Leave out praise, issues older than the change and anything outside the area. An area with no issues gets the score and a single sentence.

```
**Security: 5/10**

- `app/<Module>.php:12` Any signed-in user can remove any record. Add a `current_user_can` check.
- `app/<Module>.php:8` The `id` goes to the database unchecked. Sanitize it with `absint` first.
```

### Step 4: Return the Reports

When all reviewers finish, return their reports in this order: architecture, accessibility, security and performance. Pass each one on as it was written, without rewording or merging.
