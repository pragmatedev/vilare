---
name: create-summary
description: 'Summarize completed work as an issue, solution, and manual test plan. Use when reporting what was done after finishing a task, fixing a bug, or preparing a pull request description.'
---

# Create Summary

This skill defines how to summarize finished work for people who did not follow it. The summary states what was wrong, what changed, and how to confirm the change by hand. The reader goes through it once and acts on it, without reading the diff or asking questions.

## When to Use?

- Reporting the results of a completed task.
- Preparing a description for a pull request.

## What to Know First?

### Files

- `.agents/skills/create-summary/references/example.md`. Read it as an example of a finished summary.

### General

Write for a reader who did not follow the work and may not be technical. Use simple, direct words that a non-native English speaker understands on the first read. The summary then needs no second explanation and no follow-up question.

Be concrete and specific. Avoid vague phrases, generic engineering language, broad business statements and filler. A reader who wants the technical detail can open the code changes.

Keep the whole summary short. Give each section as many paragraphs as it needs, but focus on the details that matter for the business. The reader can then act on the summary after one read.

## Step-By-Step Process

### Step 1: Use Structure

Build the summary with the following structure.

```markdown
## Issue

## Solution

## Insights

## Tests

## References
```

### Step 2: Describe Issue

Fill the `## Issue` section with paragraphs that describe the problem, and stay close to the real problem.

First explain the type of situation in plain terms. Then describe what is wrong in the current setup. Then explain the practical consequence of that setup in this exact case. Use clear cause-and-effect wording. Prefer details that show what depends on what, what must happen, and what can fail.

Some technical detail is fine when it helps, such as the parts of the app involved. Stay away from code specifics, and do not generalize beyond the issue. Even much later, a reader must see at once what the actual problem was.

### Step 3: Describe Solution

Fill the `## Solution` section with a description of what was done to solve the issue.

Stay one level more technical than the issue. Name the mechanism, the pattern or the tool that was introduced. Leave file paths, function names and code specifics to the pull request.

Start with the setup as it is now and how its parts work together. Then explain what it changes for the people who use the app. Keep the cause-and-effect wording of the issue, so it is clear how the new setup removes the problem.

### Step 4: Describe Insights

Fill the `## Insights` section only when a reviewer would otherwise have to dig for something in the changes. Leave the heading out when there is nothing.

List short points about what the result does not show. A point can be a guarantee, a decision that could have gone either way, an accepted trade-off, or an open limit. Link the place where an open point is tracked.

### Step 5: Describe Tests

Fill the `## Tests` section with a list of manual steps a reviewer follows to confirm the change.

Each test step stands alone, so anyone can start at any step. It names where to go and what to do, such as the page, button, field or value to select. It ends with the expected outcome, so it is clear what counts as a pass.

### Step 6: List References

Add a `## References` section only when there is something to link. Leave the heading out when there is not.

List the links on their own: the material behind the work, and the sessions or conversations it came from.

### Step 7: Present Summary

Present the summary in the current chat exactly as it was created. Do not reword it, drop sections, or keep the old description next to it. When the work has no pull request, ask the user whether to create one with the summary as its description. Create it only after the user approves.
