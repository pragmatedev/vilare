---
name: guide-accessibility
description: 'Define how the application stays usable for everyone, including keyboard and screen reader users, and how that is checked. Use when building or reviewing components, forms or layouts, implementing a screen from a design, or fixing an accessibility error.'
---

# Guide Accessibility

This guide defines how the application stays usable for everyone, including people who use only a keyboard or a screen reader. The European Accessibility Act requires WCAG 2.2 at level AA, and every rule and check in this guide follows that standard.

## When to Use?

- Fixing an accessibility error.
- Reviewing a screen for accessibility.

## What to Know First?

### Design Priority

A design file is the source of truth for how a screen looks, and this rule applies to every step below. When a fix needs a different color, size, spacing or layout, skip it, follow the design and report the skipped fix to the project owner with the rule it breaks.

### Automated Checks

Automated checks find only part of the problems and never prove that the site meets the standard. The scan sees only the page it opens, in the state it loads in, so a code review closes every change.

## Step-By-Step Process

### Step 1: Scan Page

When the work is done and the site runs, scan each changed page and fix every failed accessibility audit. Scan a single component on the `/playground/` page. The command prints the score, and the report lists each failing element with the fix.

```bash
pnpm vilare test psi --url /playground/
```

### Step 2: Review Code

When the scan passes, read the changed code for the parts the scan cannot see. These are content that opens on demand, such as modals, dropdowns, menus and tooltips, states such as empty lists, errors and loading, and pages that no link leads to. Hold them to the same standard and fix what breaks it.

## References

- WCAG 2.2: [https://www.w3.org/TR/WCAG22/](https://www.w3.org/TR/WCAG22/)
- axe Rules: [https://dequeuniversity.com/rules/axe/](https://dequeuniversity.com/rules/axe/)
- Lighthouse Accessibility: [https://developer.chrome.com/docs/lighthouse/accessibility/scoring](https://developer.chrome.com/docs/lighthouse/accessibility/scoring)
