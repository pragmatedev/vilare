---
name: create-block
description: 'Create custom Gutenberg blocks with ACF. Use when adding or modifying blocks in the codebase.'
---

# Create Block

This guide outlines the standards and procedures for creating, modifying, and maintaining `Blocks` in the codebase.

## When to Use?

- When creating a new content block to be used in the Gutenberg editor to shape the layout.
- When modifying or improving existing blocks available in the codebase.

## What to Know First?

- Blocks are interface elements designed for use in the WordPress Gutenberg editor to build the layouts.
- The system uses [ACF Blocks](https://www.advancedcustomfields.com/resources/blocks/) to create custom Gutenberg components. Theme core reads the code structure and automatically registers custom blocks, so they can be used right after creation.
- Each block must follow [Component-Driven Development rules](https://pragmate.dev/architecture/component-driven-development/#the-5-rules-of-a-good-component), meaning that it should be reusable, specialized, context-agnostic, isolated, and replaceable.
- Each block should follow [Model-View-Controller patterns](https://pragmate.dev/architecture/model-view-controller/), meaning that each layer should focus on a single task and that different layers should not be mixed together.

## Step-By-Step Process

The agent should aim for a good-enough result that is close to the design and ready for the user to refine. It should reuse existing code, components, and spacing patterns from the codebase whenever possible. It should avoid pixel-perfect adjustments, exact spacing measurements, and fine detail work that would take extra time without changing the overall result. The user will take care of this step once the agent finishes.

### Step 1: Create Component

Use the `pnpm vilare component create --type=block --id=header` command in the theme root to scaffold a new block with a new ID. **This command will create a new block structure based on the defined template.** This structure will be automatically registered as a new block in the theme.

```
vilare
├── app
│   └── Blocks
│       └── Header.php
├── resources
│   ├── blocks
│   │   └── header
│   │       ├── block.json
│   │       ├── script.js
│   │       ├── style.scss
│   │       └── template.blade.php
│   ├── fields
│   │   └── group_6a58c17f364dd.json
```

### Step 2: Create Controller

Create the block controller in `app/Blocks/Header.php`. **The controller defines the data shape, parses data, passes it to the template, and implements backend mechanisms related to the block.** It is the block's heart, deciding what goes where, in what form, and what and how something can be done.

Start by setting up the data schema with [Laravel validation](https://pragmate.dev/preview/12/#how-to-use-laravels-validation-mechanisms-in-wordpress), then set default values only for fields that the system requires while leaving user-provided fields empty until the user fills them in. This schema defines which variables can be used in the block template and in what form. It also guides how to create the fields config on top of it so that it can be used in the editor. That's the contract that other layers must follow.

```php [app/Blocks/Header.php]
<?php

namespace Vilare\Blocks;

use Vilare\Core\Blocks\Block;

class Header extends Block
{
    public function __construct()
    {
        $this->setId('header');
        $this->setTitle('Header');
        $this->setSchema(
            [
                'title' => 'required|string',
                'description' => 'nullable|string',
                'link' => 'nullable|url',
            ]
        );
        $this->setData(
            [
                'title' => '',
                'description' => '',
                'link' => '',
            ]
        );
    }
}
```

### Step 3: Create Template

Define the template for the block in `resources/blocks/header/template.blade.php` with the [Blade engine](https://pragmate.dev/wordpress/blade/introduction/) and [BEM methodology](https://bem.info/en/methodology/key-concepts/#bem-tree). **Its only responsibility is to display the data the controller passes and shape the layout.** It should never be used to handle business logic, such as querying the database. It is also forbidden to use any variables that were not defined in the block controller schema.

Before implementing the template, check what components it can utilize from `app/Components` to avoid code duplication and improve reusability. When a user requests, blocks can render other blocks too.

```blade [resources/blocks/header/template.blade.php]
<div
  {{
        $attributes
            ->class(['block-header'])
            ->merge([
                'x-data' => 'block_header',
            ])
    }}
>
  <h1 class="block-header__title">{{ $title }}</h1>

  @if (! empty($description))
    <p class="block-header__description">{{ $description }}</p>
  @endif

  @if (! empty($link))
    <x-link
      class="block-header__link"
      label="{{ __('Read more', 'vilare') }}"
      url="{{ $link }}"
    />
  @endif
</div>
```

### Step 4: Create Styles

Define the styles for the block in `resources/blocks/header/style.scss` with the [SASS styling engine](https://sass-lang.com/). **Styles are responsible for implementing mobile-first, pixel-perfect layouts.** When possible, they should use the project's general definitions from `resources/styles/*`, such as variables or modifiers.

```scss [resources/blocks/header/style.scss]
.block-header {
  @extend %container-xl;

  &__title {
    @extend %text-h1;
  }

  &__description {
    @extend %text-md;
  }

  &__link {
    color: var(--color-primary-500);

    @include up(md) {
      display: none;
    }
  }
}
```

### Step 5: Create Scripts

Define the scripts in `resources/blocks/header/script.js` using the AlpineJS engine. **Scripts are required for the block’s interactive behavior, but they should be implemented with a no-script-first approach.** The block must render correctly without scripts enabled and should not rely on JavaScript for its core layout or content, so disabling scripts must not cause layout shifts or broken UI.

```js [resources/blocks/header/script.js]
document.addEventListener('alpine:init', () => {
  window.Alpine.data('block_base', () => ({
    init() {
      console.log('block header is initialized');
    },
  }));
});
```

### Step 6: Create Fields

Create ACF fields for a specific block by duplicating the `[Vilare] Block: Base` field group in the admin panel, adding all fields **following the shape and requirements defined by the controller**, and adjusting the group location so it can be used with the newly created block. The current system uses [ACF Local JSON](https://www.advancedcustomfields.com/resources/local-json/), and the block configuration is stored in the `resources/fields` directory, so you can do this in code by duplicating `resources/fields/group_67a362c847851.json` and adjusting the fields.

```json [resources/fields/group_6a58c17f364dd.json]
{
  "key": "group_6a58c17f364dd",
  "title": "[Vilare] Block: Header",
  "fields": [
    {
      "key": "field_67a362c8e47f5",
      "label": "Title",
      "name": "title",
      "aria-label": "",
      "type": "text",
      "instructions": "",
      "required": 1,
      "conditional_logic": 0,
      "wrapper": {
        "width": "",
        "class": "",
        "id": ""
      },
      "default_value": "",
      "maxlength": "",
      "allow_in_bindings": 0,
      "placeholder": "",
      "prepend": "",
      "append": ""
    },
    {
      "key": "field_6ac38f52d9e2a",
      "label": "Description",
      "name": "description",
      "aria-label": "",
      "type": "text",
      "instructions": "",
      "required": 0,
      "conditional_logic": 0,
      "wrapper": {
        "width": "",
        "class": "",
        "id": ""
      },
      "default_value": "",
      "maxlength": "",
      "allow_in_bindings": 0,
      "placeholder": "",
      "prepend": "",
      "append": ""
    },
    {
      "key": "field_6ac38f58d9e2b",
      "label": "Link",
      "name": "link",
      "aria-label": "",
      "type": "url",
      "instructions": "",
      "required": 0,
      "conditional_logic": 0,
      "wrapper": {
        "width": "",
        "class": "",
        "id": ""
      },
      "default_value": "",
      "allow_in_bindings": 0,
      "placeholder": ""
    }
  ],
  "location": [
    [
      {
        "param": "block",
        "operator": "==",
        "value": "acf\/header"
      }
    ]
  ],
  "menu_order": 0,
  "position": "normal",
  "style": "default",
  "label_placement": "top",
  "instruction_placement": "label",
  "hide_on_screen": "",
  "active": true,
  "description": "",
  "show_in_rest": 0,
  "display_title": "",
  "allow_ai_access": false,
  "ai_description": "",
  "modified": 1791201132
}
```

### Step 7: Verify Accessibility

Ensure the block follows WCAG 2.2 accessibility standards. [The codebase is required to follow them](https://coditive.com/blog/prepare-your-business-for-the-european-accessibility-act-requirements/), so **any issue in web accessibility area must be fixed before proceeding to the next steps**. It also involves manual tests, since not everything can be confirmed from the code alone.

### Step 8: Verify Results

Render the block in `resources/templates/playground/template.blade.php` to test the results on desktop and mobile viewports. The results can be checked on `https://{DOMAIN_LOCAL}/playground`.

**Check if the component looks right on both viewports and if it displays data correctly for both required and optional fields.** Once you confirm that everything works, run the tests with the `pnpm vilare test psi` command, which will provide the Lighthouse scores for the implemented block. Any issue flagged by this tool that is directly related to the block code must be fixed before processing the next steps. Issues related to outside elements, like slow server response, are not part of the fixes.

```blade [resources/templates/playground/template.blade.php]
@section ('content')
  <main
    class="template-playground -wrapper"
    x-data="template_playground"
  >
    {{ block('header')->render([
            'title' => 'Header',
            'description' => 'Description',
            'link' => 'https://google.com',
        ]) }}
  </main>
@endsection
```

Once tests are done, remove the block from the playground template and bring back the original state.

Ensure the block follows all coding standards by running the `pnpm lint` command in the theme root. **Any issues flagged by coding standard checks must be fixed before processing the next steps.**

### Step 9: Pass Results

Commit the changes using the `feature/block-{id}` branch and pass the results to the user for tests. You can show the PSI scores and let the user know that they can add the block to the playground template in the admin panel and process pixel-perfect adjustments. Please pass the Gutenberg code to paste in the editor to add the block.

## Tips & Tricks

The section describes the common ideas that can be used optionally when the block requires them. Even when they are optional, you should become familiar with them to know how to handle similar cases.

### How to modify block data?

For more complex scenarios, you can use [DocHooks](https://pragmate.dev/wordpress/dochooks/) in the controller to modify or prefill the data using the `vilare_blocks_{block-id}_data` filter. This can be used to hide complex mechanisms behind the controller and keep the other layers simple. You can have as many filters as you need to support the goal.

When a block must display 10 latest posts, instead of writing a query in the template, which is forbidden, you should do it in the controller by adding the data schema, running the query, and building the array that matches the rules. Everything stays in the controller, and the template just displays the data.

```php
<?php

namespace Vilare\Blocks;

use Vilare\Core\Blocks\Block;

class Listing extends Block
{
    public function __construct()
    {
        $this->setId('listing');
        $this->setTitle('Listing');
        $this->setSchema(
            [
                'posts' => 'required|array',
                'posts.*.title' => 'required|string',
                'posts.*.url' => 'required|url',
            ]
        );
        $this->setData(
            [
                'posts' => [],
            ]
        );
    }

    /**
     * @filter vilare_blocks_listing_data
     */
    public function setPosts(array $data): array
    {
        if (empty($data['posts'])) {
            $data['posts'] = array_map(
                function ($post) {
                    return [
                        'title' => $post->post_title,
                        'url' => get_the_permalink($post->ID),
                    ];
                },
                get_posts(
                    [
                        'post_type' => 'post',
                        'posts_per_page' => 10,
                    ]
                )
            );
        }
        return $data;
    }
}
```

When a block allows the user to choose a layout size that affects the image size, instead of adding two conditions in the template, you can build a filter that sets this size based on the mode. The template can then use a single value instead of checking the size with two conditions and using different values.

```php
<?php

namespace Vilare\Blocks;

use Vilare\Core\Blocks\Block;

class Header extends Block
{
    public function __construct()
    {
        $this->setId('header');
        $this->setTitle('Header');
        $this->setSchema(
            [
                'size' => 'required|in:sm,md',
                'image' => 'nullable|integer',
                'image_size' => 'required_with:image|in:thumbnail,medium',
            ]
        );
        $this->setData([]);
    }

    /**
     * @filter vilare_blocks_header_data
     */
    public function setImageSize(array $data): array
    {
        switch ($data['size']) {
          case 'sm':
            $data['image_size'] = 'thumbnail';
            break;

          case 'md':
            $data['image_size'] = 'medium';
            break;
        }

        return $data;
    }
}
```

```blade
<div>
  @if (! empty($image))
    {!! wp_get_attachment_image($image, $image_size, false) !!}
  @endif
</div>
```

### How to handle block actions?

When a block requires handling specific actions, you can implement them using [DocHooks](https://pragmate.dev/wordpress/dochooks/). For example, a contact block may need to handle AJAX requests, so create the AJAX handler directly in the controller.

```php
<?php

namespace Vilare\Blocks;

use Vilare\Core\Blocks\Block;

class Contact extends Block
{
    public function __construct()
    {
        $this->setId('contact');
        $this->setTitle('Contact');
        $this->setSchema(
            [
                'title' => 'required|string',
            ]
        );
        $this->setData(
            [
                'title' => __('Contact', 'vilare'),
            ]
        );
    }

    /**
     * @action wp_ajax_block_contact_handle
     * @action wp_ajax_nopriv_block_contact_handle
     */
    public function handle(): void
    {
        wp_send_json_success('OK');
    }
}
```

### How to display block images?

Each block must support responsive images that are easy to handle in WordPress. Ensure the image fields return the integer value, and then use the `wp_get_attachment_image` function to render the image.

```php
<?php

namespace Vilare\Blocks;

use Vilare\Core\Blocks\Block;

class Header extends Block
{
    public function __construct()
    {
        $this->setId('header');
        $this->setTitle('Header');
        $this->setSchema(
            [
                'image' => 'nullable|integer',
            ]
        );
        $this->setData([]);
    }
}
```

```blade
<div>
  @if (! empty($image))
    {!! wp_get_attachment_image($image, 'medium', false) !!}
  @endif
</div>
```

### How to display block icons?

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

### How to arrange items in the template?

To improve code readability, ensure that sibling elements are separated by new lines.

```[blade]
<h1 class="block-header__title">
    {{ $title }}
</h1>

<p class="block-header__description">
    {{ $description }}
</p>
```
