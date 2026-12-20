---
name: guide-components
description: 'Define what makes a good component and how to split an interface into components. Use when planning a design, estimating work, deciding component boundaries, or reviewing a component for reuse, coupling or hidden dependencies.'
---

# Guide Components

This guide defines what makes a component solid, how to split a design into components and how to review them.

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

A component is a reusable part of the interface with one task. Its inputs are the data and settings that the parent passes in, such as props and slots. Its outputs are the signals it sends back, such as events. Everything else is internal.

Components keep each piece of work small. A bug stays inside one component, so its fix touches one place. Developers can build several components at the same time and estimate each one with more confidence.

The rules below describe a solid component. Treat them as a goal rather than a checklist, and apply them as far as the project needs. A small design with few repeated parts can use a simpler split with fewer components.

### Rules

**Reusable.** A component is written once and used wherever it appears, so one change updates every use. When one place needs different behavior, give it an input rather than a copy. The aim is one source per part, not zero repetition.

**Specialized.** A component has one task, one piece of information or one interaction. A focused component is simpler to build, test and change. A component that mixes unrelated features is hard to change without breaking one of them.

**Context-Agnostic.** A component keeps its purpose and behavior wherever it is placed. It does not depend on the page, its parent or the components next to it. Its layout adapts to the width of its container, not to the width of the screen.

**Isolated.** Other parts shape a component only through its inputs, and they leave its markup, styles and state alone. Its internal code can then change, or even be fully rewritten, without breaking any of the parts that use it.

**Replaceable.** Swapping or removing a component leaves the rest of the code untouched. When a swap forces other changes, two parts depend on each other directly. In that case, their parent holds what they share and passes it to both.

### Vilare

This guide uses the word component for every part of the interface. In Vilare, the word names only one of the three kinds of parts in the table below. All three follow the rules of this guide, but each has a different purpose.

| Part      | Purpose                                                                               | Examples                  |
| --------- | ------------------------------------------------------------------------------------- | ------------------------- |
| Component | A small item, built as a Laravel Blade component, that blocks and templates reuse.    | Button, link, logo        |
| Block     | A larger section that content managers place in Gutenberg, built from components.     | Hero, newsletter, listing |
| Template  | The layout of one page type that WordPress renders, built from blocks and components. | Article, playground       |

To sort a part of a design, decide whether content managers place and fill it in Gutenberg. If they do, it is a block. If it is the layout of a whole page type, such as an article, it is a template. Otherwise, it is a component.

## Frequently Asked Questions

### How to split a design?

Read the design as a set of parts, not as one page. Mark each area that has its own task and check it against the rules. Areas that appear in several places and items that repeat, such as tiles, usually deserve their own part.

```
Article (template)
├── Hero (block)
│   └── Button (component)
└── List (block)
    └── Tile (component)
```

Start with the template, then mark the blocks, then find the components inside each block. Check the project for existing components, such as buttons, before you create new ones. Estimate each part on its own and add up the results.

### When to create a new component?

Create a component when a part has its own task and could be used elsewhere. If an existing component does the same task with small differences, add an input to it. If the task is different, create a new component instead.

Merge two parts when the design is simple and neither is useful alone. Keep them apart when one could be used elsewhere, even if it appears once today. A later split costs more, because every use of the merged part must change.

### How to review a component?

Render the component alone with only its required inputs, then with each optional input. Use a narrow and a wide container, and check that it works each time. Then remove it from a page and check that the page still works.

## References

- The 5 Rules of Effective Component-Driven Development: [https://pragmate.dev/architecture/component-driven-development/](https://pragmate.dev/architecture/component-driven-development/)
- Component Driven User Interfaces: [https://www.componentdriven.org/](https://www.componentdriven.org/)
