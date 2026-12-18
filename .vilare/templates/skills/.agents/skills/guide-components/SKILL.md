---
name: guide-components
description: 'Define what makes a good component and how to split an interface into components. Use when planning a design, estimating work, deciding component boundaries, or reviewing a component for reuse, coupling or props.'
---

# Guide Components

This guide defines how an interface is built from components, like a product made of separate parts. Each part does one job, so a team builds, fixes or replaces it without touching the others. The guide applies to any stack that renders an interface from parts, such as WordPress, Nuxt or Astro.

## When to Use?

- Splitting a design into components before the work starts.
- Estimating a project from its components.
- Deciding whether to create a new component, extend one or merge two.
- Deciding which data and options a component accepts.
- Reviewing a component for reuse, coupling or hidden dependencies.

## What to Know First?

### General

A component is a reusable part of the interface that does one task and works with other parts through a defined interface. The interface is its inputs, such as props, attributes and slots, and its outputs, such as events. Everything else is internal. A component is built, tested and maintained on its own, and the full system is the sum of its components.

The approach keeps the cost of a change small. A bug stays inside one component, so a fix touches one place and does not break the rest. Developers build separate components at the same time, with fewer merge conflicts and smaller reviews. An estimate for each component is more reliable than one estimate for the whole project. A budget overrun on one component then shows early that something is wrong.

The rules below define a good component. They are a goal, not a checklist that blocks the work. Meet as many of them as the project needs, and accept a simpler split when a simpler design allows it. The developer decides where the boundary pays off.

### Rules

**Reusable.** Write a component once and use it wherever the interface needs it. A change then happens in one place and reaches every use. Never copy a component to change it for one page. Copies drift apart, and every fix must find them all. When a use needs different behavior, add an option to the component.

**Specialized.** Give each component one task, one piece of information or one interaction. A small component is simpler to build, test and change. A component that collects loosely related features gets the same problems the approach should solve. When a description of a component needs the word "and", it usually holds two components.

**Context-Agnostic.** A component keeps its function, look and behavior wherever it is placed. It never depends on the page, its parent or a sibling component. Styles adapt to the space the component gets, not to the size of the screen. A card that looks right only on the home page, or only next to a sidebar, breaks this rule.

**Isolated.** A component hides how it works and changes only through its inputs. The parent passes data and options, and the component decides how to render them. A parent never reaches into the markup, styles or state of a child. Internal changes then never break the code that uses the component.

**Replaceable.** A component can be removed or swapped without editing other parts of the code. This follows from the rules above: one task, no hidden dependencies, a clear interface. When a replacement forces changes elsewhere, the components are coupled. Find the shared dependency and move it behind the interface of its owner.

## Frequently Asked Questions

### How to split a design?

Look at the design as a set of parts, never as one page. Mark each area that has its own task, then check it against the rules. An area that appears in several places, or could appear elsewhere, is a strong candidate. Repeated items inside an area, such as tiles in a list, are their own component.

```
Page
├── Navigation
├── Hero
└── List
    └── Tile
```

Start with the sections a user sees, then go one level down. Leave small parts, such as buttons and links, for later. They often already exist, and the larger components show which variants they need. Estimate each component on its own and sum the results.

### When to create a new component?

Create a component when a part has its own task and would be useful in another place. Extend an existing component with an option when the task stays the same and only a variant differs. Create a new one when the change adds a second task. A component full of conditions for different cases holds several components.

Merge two candidates when the design is simple and neither part is useful alone. Keep them separate when one of them could live elsewhere, even if it appears once today. The cost of a split is one more file. The cost of a later split is a refactor of every use.

### How to design the inputs?

The inputs are the contract between a component and its parent. Name each input after what it means to the component, not where the data comes from. Prefer plain values, such as a title, a URL or an image, over a whole record from the data source. The component then works with any source and stays testable with sample data.

```html
<!-- Bad: the card depends on the shape of a post. -->
<card :post="post" />

<!-- Good: the card receives only what it renders. -->
<card :title="post.title" :url="post.url" :image="post.image" />
```

Give each optional input a default, so the component renders with only its required inputs. Use a slot when the parent should decide the content of an area. Use an option, such as a variant, when the component should decide the look. Keep the number of inputs small. A long list of options means the component does more than one task.

### How to keep data out of the markup?

A component displays the data it receives and does not fetch it from inside the markup. A part of the system that owns the data, such as a controller, a page or a store, prepares it. The template then holds only layout. The same component can render data from a database, an API or a test fixture.

When a component must load data itself, put the loading in its logic layer, never in the template. Validate the data against the inputs the component defines before it reaches the markup. Business rules stay with the module that owns them, not in the component that shows the result.

### How to communicate between components?

A parent passes data down through inputs. A child reports what happened through events, callbacks or the event system of the stack. A child never changes the parent or a sibling directly. Two components that must share state get it from a common parent or a shared store, not from each other.

### How to review a component?

Render the component alone, outside any page, with only its required inputs. Then render it with every option and in a narrow and a wide space. It must look and work the same each time. Remove it from a page and check that nothing else breaks. A failed check names the rule the component breaks.

## References

- The 5 Rules of Effective Component-Driven Development: [https://pragmate.dev/architecture/component-driven-development/](https://pragmate.dev/architecture/component-driven-development/)
- Component Driven User Interfaces: [https://www.componentdriven.org/](https://www.componentdriven.org/)
