---
name: guide-components
description: 'Define what makes a good component and how to split an interface into components. Use when planning a design, estimating work, deciding component boundaries, or reviewing a component for reuse, coupling or hidden dependencies.'
---

# Guide Components

This guide defines how to build solid components and how to split a design into them. A solid component does one task and works in any place on a page. Its code can change without breaking the rest of the interface.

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

The approach keeps the cost of a change small. A bug stays in one component, so a fix touches one place. Developers build separate components in parallel with fewer merge conflicts, and estimate each one separately.

The rules below define a good component. They are a goal, not a checklist that blocks the work. Meet as many of them as the project needs. Accept a simpler split when the design is small and has few repeated parts.

### Rules

**Reusable.** Write a component once and use it wherever it appears in the design, so one change updates every use. When one place needs different behavior, add an input instead of a copy. Repeating a few lines of code is fine.

**Specialized.** Give each component one task, one piece of information or one interaction. A small component is simpler to build, test and change. A component that mixes unrelated features is hard to change without breaking one of them.

**Context-Agnostic.** A component keeps its purpose and behavior wherever it is placed. It does not depend on the page, its parent or the components next to it. Its layout adapts to the width of its container, not to the width of the screen.

**Isolated.** Other parts change the look or behavior of a component only through its inputs. They do not edit its markup, styles or state. The code inside the component can then change without breaking the parts that use it.

**Replaceable.** You can remove or swap a component without editing other code. If a swap forces changes elsewhere, the components depend on each other too much. To avoid this, the parent passes shared data to each component.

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

Look at the design as a set of parts, not as one page. Mark each area that has its own task, and check it against the rules. An area that appears in several places is clearly a separate part. So is each repeated item, such as a tile.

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

Merge two parts when the design is simple and neither part is useful alone. Keep them separate when one could be used elsewhere, even if it appears once today. Splitting later means editing every place that uses the merged part.

### How to review a component?

Render the component alone with only its required inputs, then with each optional input. Use a narrow and a wide container, and check that it works each time. Then remove it from a page and check that the page still works.

## References

- The 5 Rules of Effective Component-Driven Development: [https://pragmate.dev/architecture/component-driven-development/](https://pragmate.dev/architecture/component-driven-development/)
- Component Driven User Interfaces: [https://www.componentdriven.org/](https://www.componentdriven.org/)
