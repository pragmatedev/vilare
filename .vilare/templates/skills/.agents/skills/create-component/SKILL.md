---
name: create-component
description: 'Create reusable Blade components with a controller, styles and scripts. Use when adding or modifying components in the codebase, such as buttons, links, cards or other small interface elements used by blocks and templates.'
---

# Create Component

This guide outlines the standards and procedures for creating, modifying, and maintaining `Components` in the codebase.

## When to Use?

- When creating a new small interface element that blocks and templates reuse, such as a button, link or card.
- When modifying or improving existing components available in the codebase.

## What to Know First?

- Components are the smallest units used to build the site. They are available everywhere in Blade and should include only the most basic functionalities to stay simple.
- The system uses [Laravel Blade components](https://laravel.com/docs/12.x/blade#components). Theme core reads the code structure and automatically registers each component under the `<x-{id} />` tag, so it can be used right after creation.
- Components are not editable in Gutenberg. When the user must place and fill an element in the editor, it is a block, as `.agents/skills/create-block/SKILL.md` describes.
- Each component must follow [Component-Driven Development rules](https://pragmate.dev/architecture/component-driven-development/#the-5-rules-of-a-good-component), meaning that it should be reusable, specialized, context-agnostic, isolated, and replaceable.
- Each component should follow [Model-View-Controller patterns](https://pragmate.dev/architecture/model-view-controller/), meaning that each layer should focus on a single task and that different layers should not be mixed together.

## Step-By-Step Process

The agent should aim for a good-enough result that is close to the design and ready for the user to refine. It should reuse existing code, components, and spacing patterns from the codebase whenever possible. It should avoid pixel-perfect adjustments, exact spacing measurements, and fine detail work that would take extra time without changing the overall result. The user will take care of this step once the agent finishes.

### Step 1: Create Component

Use the `pnpm vilare component create --type=component --id=card` command in the theme root to scaffold a new component with a new ID. **This command will create a new component structure based on the defined template.** This structure will be automatically registered as a new Blade component in the theme.

```
vilare
├── app
│   └── Components
│       └── Card.php
├── resources
│   ├── components
│   │   └── card
│   │       ├── script.js
│   │       ├── style.scss
│   │       └── template.blade.php
```

### Step 2: Create Controller

Create the component controller in `app/Components/Card.php`. **The controller defines the data shape, parses data, passes it to the template, and implements backend mechanisms related to the component.** It is the component's heart, deciding what goes where, in what form, and what and how something can be done.

The constructor arguments are the attributes that a Blade tag passes, such as `<x-card title="News" />`. Give each argument a default value, then set up the data schema with [Laravel validation](https://pragmate.dev/preview/12/#how-to-use-laravels-validation-mechanisms-in-wordpress) and pass the arguments to the data. This schema defines which variables can be used in the component template and in what form. That's the contract that other layers must follow.

```php [app/Components/Card.php]
<?php

namespace Vilare\Components;

use Vilare\Core\Components\Component;

class Card extends Component
{
    public function __construct(
        string $title = '',
        string $url = '',
        ?int $image = null
    ) {
        $this->setId('card');
        $this->setTitle('Card');
        $this->setSchema(
            [
                'title' => 'required|string',
                'url' => 'nullable|url',
                'image' => 'nullable|integer',
            ]
        );
        $this->setData(
            [
                'title' => $title,
                'url' => $url,
                'image' => $image,
            ]
        );
    }
}
```

### Step 3: Create Template

Define the template for the component in `resources/components/card/template.blade.php` with the [Blade engine](https://pragmate.dev/wordpress/blade/introduction/) and [BEM methodology](https://bem.info/en/methodology/key-concepts/#bem-tree). **Its only responsibility is to display the data the controller passes and shape the layout.** It should never be used to handle business logic, such as querying the database. It is also forbidden to use any variables that were not defined in the component controller schema.

Merge the `$attributes` on the root element, so the parent can add its own classes and attributes. Use `$slot` when the parent should pass its own content into the component.

```blade [resources/components/card/template.blade.php]
<article
  {{
        $attributes
            ->class(['component-card'])
            ->merge([
                'x-data' => 'component_card',
            ])
    }}
>
  @if (! empty($image))
    {!! wp_get_attachment_image($image, 'medium', false, ['class' => 'component-card__image']) !!}
  @endif

  <h3 class="component-card__title">{{ $title }}</h3>

  @if ($slot->isNotEmpty())
    <div class="component-card__content">{{ $slot }}</div>
  @endif

  @if (! empty($url))
    <x-link
      class="component-card__link"
      label="{{ __('Read more', 'vilare') }}"
      url="{{ $url }}"
    />
  @endif
</article>
```

### Step 4: Create Styles

Define the styles for the component in `resources/components/card/style.scss` with the [SASS styling engine](https://sass-lang.com/). **Styles are responsible for implementing mobile-first, pixel-perfect layouts.** A component does not know where it is placed, so it adapts to its own width with container queries instead of media queries. When possible, styles should use the project's general definitions from `resources/styles/*`, such as variables or modifiers.

```scss [resources/components/card/style.scss]
.component-card {
  container-type: inline-size;

  &__title {
    @extend %text-h3;
  }

  &__link {
    color: var(--color-primary-500);
  }
}
```

### Step 5: Create Scripts

Define the scripts in `resources/components/card/script.js` using the AlpineJS engine. **Scripts are required for the component's interactive behavior, but they should be implemented with a no-script-first approach.** The component must render correctly without scripts enabled and should not rely on JavaScript for its core layout or content, so disabling scripts must not cause layout shifts or broken UI. Leave the file with the empty data object when the component needs no interactions.

```js [resources/components/card/script.js]
document.addEventListener('alpine:init', () => {
  window.Alpine.data('component_card', () => ({
    init() {
      console.log('component card is initialized');
    },
  }));
});
```

### Step 6: Verify Accessibility

Ensure the component follows WCAG 2.2 accessibility standards. [The codebase is required to follow them](https://coditive.com/blog/prepare-your-business-for-the-european-accessibility-act-requirements/), so **any issue in web accessibility area must be fixed before proceeding to the next steps**. It also involves manual tests, since not everything can be confirmed from the code alone.

### Step 7: Verify Results

Render the component in `resources/templates/playground/template.blade.php` to test the results on desktop and mobile viewports. The results can be checked on `https://{DOMAIN_LOCAL}/playground`.

**Check if the component looks right on both viewports and if it displays data correctly for both required and optional attributes.** Once you confirm that everything works, run the tests with the `pnpm vilare test psi` command, which will provide the Lighthouse scores for the implemented component. Any issue flagged by this tool that is directly related to the component code must be fixed before processing the next steps. Issues related to outside elements, like slow server response, are not part of the fixes.

```blade [resources/templates/playground/template.blade.php]
@section ('content')
  <main
    class="template-playground -wrapper"
    x-data="template_playground"
  >
    <x-card
      title="Card"
      url="https://google.com"
    >
      Content
    </x-card>
  </main>
@endsection
```

Once tests are done, remove the component from the playground template and bring back the original state.

Ensure the component follows all coding standards by running the `pnpm lint` command in the theme root. **Any issues flagged by coding standard checks must be fixed before processing the next steps.**

### Step 8: Pass Results

Commit the changes using the `feature/component-{id}` branch and pass the results to the user for tests. You can show the PSI scores and pass the Blade tag that renders the component with its attributes.

## Tips & Tricks

The section describes the common ideas that can be used optionally when the component requires them. Even when they are optional, you should become familiar with them to know how to handle similar cases.

### How to modify component data?

For more complex scenarios, you can use [DocHooks](https://pragmate.dev/wordpress/dochooks/) in the controller to modify or prefill the data using the `vilare_components_{component-id}_data` filter. This can be used to hide complex mechanisms behind the controller and keep the template simple.

When a card receives only a post ID, instead of reading the post in the template, which is forbidden, read it in the controller and build the values that match the schema.

```php
/**
 * @filter vilare_components_card_data
 */
public function setPost(array $data): array
{
    if (! empty($data['post'])) {
        $data['title'] = get_the_title($data['post']);
        $data['url'] = get_the_permalink($data['post']);
    }

    return $data;
}
```

### How to pass attributes of other types?

Blade passes plain attributes as strings. Prefix the attribute with a colon to pass a PHP value, such as an integer, an array or a variable, and keep the matching type in the constructor.

```blade
<x-card
  :title="$article['title']"
  :image="$article['image']"
/>
```

### How to load external libraries?

When a component needs an external library that the theme provides, such as Swiper, declare it in the controller with `setDependencies`. The system then loads the library before the component's own scripts and styles.

```php
$this->setDependencies(['swiper']);
```

### How to display component icons?

To display SVG icons in the template, use the `@svg` directive and provide the name of the icon located in the `resources/images` directory without the `.svg` extension. The system will place it there as an SVG.

```blade
<div>
  @svg ('icon-arrow', ['class' => 'your-class-here'])
</div>
```

### How to display untrusted data in the template?

By default, all data in the template should be displayed with `{{ }}` curly brackets, which Blade sanitizes by default. However, sometimes you must display results that allow rendering something other than text. In that case, use `{!! !!}` but wrap the data with WordPress sanitization methods.

```blade
<div>
  @if (! empty($description))
    {!! wp_kses_post($description) !!}
  @endif
</div>
```
