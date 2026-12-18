---
name: guide-components
description: 'Define what makes a good component and how to split an interface into components. Use when planning a design, estimating work, deciding component boundaries, or reviewing a component for reuse, coupling or props.'
---

# Guide Components

This guide defines how to build an interface from separate components, each doing one job. A team then builds, fixes or replaces one part without touching the others. It works in any stack, such as WordPress, Nuxt or Astro.

## When to Use?

- Splitting a design into components before the work starts.
- Estimating a project from its components.
- Deciding whether to create a new component, extend one or merge two.
- Deciding which data and options a component accepts.
- Reviewing a component for reuse, coupling or hidden dependencies.

## What to Know First?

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

## Frequently Asked Questions

### How to split a design?

Look at the design as a set of parts, never as one page. Mark each area with its own task and check it against the rules. An area that appears in several places, and repeated items such as tiles, are the strongest candidates.

```
Page
├── Navigation
├── Hero
└── List
    └── Tile
```

Start with the sections a user sees, then go one level down. Leave small parts, such as buttons, for later, because they often exist in the project already. Estimate each component on its own and sum the results to get the total.

### When to create a new component?

Create a component when a part has its own task and would be useful elsewhere. Extend an existing one with an option when only a variant differs. Create a new one when the change adds a second task to the component.

Merge two candidates when the design is simple and neither part is useful alone. Keep them separate when one could live elsewhere, even if it appears once today. A split now costs one file, and a split later costs a refactor.

### How to design the inputs?

The inputs are the contract between a component and its parent, and the owner of the data passes them in. Name each input after what it means to the component. Prefer plain values, such as a title, over a whole record.

```html
<!-- Bad: the card depends on the shape of a post. -->
<card :post="post" />

<!-- Good: the card receives only what it renders. -->
<card :title="post.title" :url="post.url" :image="post.image" />
```

Give each optional input a default, so the component renders with only its required inputs. Use a slot when the parent decides the content, and an option when the component decides the look. Keep the list of options short.

### How to review a component?

Render the component alone, with only its required inputs, then with every option in a narrow and a wide space. It must look and work the same in each case. Removing it from a page must not break anything else there.

## References

- The 5 Rules of Effective Component-Driven Development: [https://pragmate.dev/architecture/component-driven-development/](https://pragmate.dev/architecture/component-driven-development/)
- Component Driven User Interfaces: [https://www.componentdriven.org/](https://www.componentdriven.org/)
