---
name: create-feature
description: 'Deliver a feature from a request to a reviewed change. Use when the user starts a new feature or asks for new behavior, not for a small fix or a follow-up request on a feature already delivered in the conversation.'
---

# Create Feature

This guide defines how a feature moves from a request to a reviewed change. The agent first confirms that it understands what the user wants. It then builds the feature, has it checked by independent reviewers and resolves the reported issues before the user sees the result. A small fix, such as a one-line change, does not use this guide.

## When to Use?

- Delivering a new feature from a request or a rough idea.
- Extending an existing feature with new behavior.

## What to Know First?

### Communication

Write to the user in plain English and short paragraphs. Put questions in a numbered list, so each one can be answered by its number. Never change the agreed behavior, scope or architecture without a decision from the user.

### Follow-Ups

This guide runs once for a feature, from the scope to the report. After that, every follow-up request on the same feature is handled directly, without these steps and without a review, unless the user asks for one.

### Scores

Every area must score 7 or higher before the result is reported. The fix loop stops after three reviews, because a change that still fails at that point needs a decision from the user and not one more round of fixes.

## Step-By-Step Process

### Step 1: Confirm the Scope

Confirm with the user that you understand the request. Say what you understood in a sentence or two, and add any open questions as a numbered list. When the feature has a design, show the user a screenshot of the design as part of the confirmation. Continue to the next step only when the user confirms that it is correct.

### Step 2: Check the Site

For an interface change, check that the site runs, as [guide-infrastructure](../guide-infrastructure/SKILL.md) describes. In a cloud session, start it yourself with `./vilare.sh start` when the Docker setup is there. In a local session, ask the user to start it, or continue without it.

### Step 3: Implement

Build the confirmed scope with the smallest change that covers it. Follow the project skills that apply to the work, and leave out anything the user did not ask for, such as extra options, abstractions or refactors.

### Step 4: Check Smells

Run [audit-smells](../audit-smells/SKILL.md) on the files you changed, not on the whole codebase. Fix the smells that keep the agreed behavior, scope and architecture, and keep the rest for the report.

### Step 5: Check Standards

Run `./vilare.sh lint`, or `pnpm lint` in the theme folder when there is no Docker, and fix the violations until the command passes. Run `pnpm vilare test psi` on the changed page as well when the change touches the interface and the site is running. If a violation cannot be fixed, stop and ask the user.

### Step 6: Review

Run [create-review](../create-review/SKILL.md) and pass the confirmed scope as the purpose of the change. Wait until every reviewer returns its report, and read the score of each area before you decide what to do in the next step.

### Step 7: Fix

Fix the reported issues that keep the agreed behavior, scope and architecture, starting with the trivial ones. Keep the rest for the report, so the loop never waits for an answer. Repeat Steps 4 and 5, and go to Step 9 if every area passed.

### Step 8: Review Again

Run [create-review](../create-review/SKILL.md) again for every area, because a fix in one area can break another, and go back to Step 7. After the third review, go to Step 9 even if an area still fails, so the loop always ends and the user decides.

### Step 9: Report

Show the user the last report of every reviewer, and say which of the reported issues are already fixed and which need a decision. If the loop stopped at the limit, say so and name the areas that are still below 7.

### Step 10: Show Screenshots

When the change covers the interface and the site is running, take a desktop and a mobile screenshot of every changed screen. When the feature has a design, compare each screenshot with the design first, and fix the differences before the report. Show the screenshots next to the design with the report, so the result can be checked without opening the site.
