---
name: guide-components
description: 'Define what makes a good component and how to split an interface into components. Use when planning a design, estimating work, deciding component boundaries, or reviewing a component for reuse, coupling or hidden dependencies.'
---

# Guide Components

This guide defines how to build an interface from separate components, each doing one job. A team then builds, fixes or replaces one part without touching the others. It works in any stack, such as WordPress, Nuxt or Astro.

## When to Use?

- Splitting a design into components before the work starts.
- Estimating a project from its components.
- Deciding whether to create a new component, extend one or merge two.
- Reviewing a component for reuse, coupling or hidden dependencies.

## What to Know First?

### Skills

- `.agents/skills/create-component/SKILL.md`
- `.agents/skills/create-block/SKILL.md`
- `.agents/skills/create-template/SKILL.md`

### General

A component is a reusable part of the interface with one task. It works with other parts only through its inputs, such as props and slots, and its outputs, such as events. Everything else stays internal and hidden from the parent.

The approach keeps the cost of a change small. A bug stays in one component, and developers build separate components in parallel with fewer conflicts. Estimates per component are more reliable and show overruns early.

The rules below define a good component. They are a goal, not a checklist that blocks the work. Meet as many as the project needs, and accept a simpler split when the design is simple. The developer decides where a split pays off.

### Rules

**Reusable.** Write a component once and use it everywhere, so a change reaches every use. Never copy it for one page, because copies drift apart and each fix must find them all. Add an option when a use needs other behavior.

**Specialized.** Give each component one task, one piece of information or one interaction. A small component is simpler to build, test and change. A component full of loosely related features gets the problems the approach should solve.

**Context-Agnostic.** A component looks and works the same wherever it is placed on a page. It never depends on the page, its parent or a sibling component. Its styles adapt to the space it gets, not to the size of the screen.

**Isolated.** A component hides how it works and changes only through its inputs. A parent passes data and options, but never reaches into the markup, styles or state of a child. Internal changes then break nothing outside it.

**Replaceable.** A component can be removed or swapped without editing other code. When a swap forces changes elsewhere, the components are coupled. Move the shared dependency behind the interface of its owner.

### Vilare

This guide uses the word component for the approach, so it covers every part of the interface. Vilare follows the approach, but it uses the word for one specific kind of part. That makes the two meanings easy to confuse.

In Vilare, a component is a small global item, such as a button, a link or a logo, that other parts reuse. A block is also a component by this guide, but it has another purpose. It builds a larger section of a page from components.

| Part      | Purpose                                                                           | Examples                  |
| --------- | --------------------------------------------------------------------------------- | ------------------------- |
| Component | A small global item, built as a Laravel Blade component, that other parts reuse.  | Button, link, logo        |
| Block     | A larger section that content managers place in Gutenberg, built from components. | Hero, newsletter, listing |
| Template  | A page layout that WordPress renders, built from blocks and components.           | Article, playground       |

To sort a part of a design, decide whether content managers place and fill it in Gutenberg. If yes, it is a block. A small item that other parts reuse is a component. The layout of a whole page type, such as an article, is a template.

## Frequently Asked Questions

### How to split a design?

Look at the design as a set of parts, never as one page. Mark each area with its own task and check it against the rules. An area that appears in several places, and repeated items such as tiles, are the strongest candidates.

```
Article (template)
├── Navigation (component)
├── Hero (block)
│   └── Button (component)
└── List (block)
    └── Tile (component)
```

Start with the template, then mark the blocks, then find the components inside each block. Reuse existing components, such as buttons, before you create new ones. Estimate each part on its own and sum the results.

### When to create a new component?

Create a component when a part has its own task and would be useful elsewhere. Extend an existing one with an option when only a variant differs. Create a new one when the change adds a second task to the component.

Merge two candidates when the design is simple and neither part is useful alone. Keep them separate when one could live elsewhere, even if it appears once today. A split now costs one file, and a split later costs a refactor.

### How to review a component?

Render the component alone, with only its required inputs, then with every option in a narrow and a wide space. It must look and work the same in each case. Removing it from a page must not break anything else there.

## References

- The 5 Rules of Effective Component-Driven Development: [https://pragmate.dev/architecture/component-driven-development/](https://pragmate.dev/architecture/component-driven-development/)
- Component Driven User Interfaces: [https://www.componentdriven.org/](https://www.componentdriven.org/)
