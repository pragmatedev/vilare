---
name: create-template
description: 'Create page templates that WordPress renders for whole pages or post types. Use when adding or modifying templates in the codebase, such as a page layout chosen in the admin panel or the layout of a custom post type.'
---

# Create Template

This guide outlines the standards and procedures for creating, modifying, and maintaining `Templates` in the codebase.

## When to Use?

- When creating a new page layout that editors choose in the WordPress admin panel.
- When creating the layout of every entry of a post type, such as an article or a product.
- When modifying or improving existing templates available in the codebase.

## What to Know First?

- Templates are the largest units used to build the site. Each one defines the layout of a whole page around its content, and WordPress renders it automatically.
- Theme core reads the code structure and automatically registers each template in the page template list of the WordPress admin panel, so it can be used right after creation. A primary template is used for every entry of the post type with the same ID instead.
- Templates arrange content, but the content itself comes from Gutenberg blocks and reusable components, as `.agents/skills/create-block/SKILL.md` and `.agents/skills/create-component/SKILL.md` describe.
- Each template should follow [Model-View-Controller patterns](https://pragmate.dev/architecture/model-view-controller/), meaning that each layer should focus on a single task and that different layers should not be mixed together.

## Step-By-Step Process

The agent should aim for a good-enough result that is close to the design and ready for the user to refine. It should reuse existing code, components, and spacing patterns from the codebase whenever possible. It should avoid pixel-perfect adjustments, exact spacing measurements, and fine detail work that would take extra time without changing the overall result. The user will take care of this step once the agent finishes.

### Step 1: Create Structure

Use the `pnpm vilare component create --type=template --id=article` command in the theme root to scaffold a new template with a new ID. **This command will create a new template structure based on the defined template.** This structure will be automatically registered as a new page template in the theme.

```
vilare
├── app
│   └── Templates
│       └── Article.php
├── resources
│   ├── templates
│   │   └── article
│   │       ├── script.js
│   │       ├── style.scss
│   │       └── template.blade.php
```

### Step 2: Create Controller

Create the template controller in `app/Templates/Article.php`. **The controller defines the data shape, parses data, passes it to the template, and implements backend mechanisms related to the template.** It is the template's heart, deciding what goes where, in what form, and what and how something can be done.

Set up the data schema with [Laravel validation](https://pragmate.dev/preview/12/#how-to-use-laravels-validation-mechanisms-in-wordpress) only for the data the layout shows around the content, such as related posts. Leave the schema empty when the template shows only the content. Call `setPrimary()` when the template ID matches a post type and the template should render every entry of it.

```php [app/Templates/Article.php]
<?php

namespace Vilare\Templates;

use Vilare\Core\Templates\Template;

class Article extends Template
{
    public function __construct()
    {
        $this->setId('article');
        $this->setTitle('Article');
        $this->setPrimary();
        $this->setSchema(
            [
                'related' => 'array',
                'related.*.title' => 'required|string',
                'related.*.url' => 'required|url',
            ]
        );
        $this->setData(
            [
                'related' => [],
            ]
        );
    }
}
```

### Step 3: Create Template

Define the template in `resources/templates/article/template.blade.php` with the [Blade engine](https://pragmate.dev/wordpress/blade/introduction/) and [BEM methodology](https://bem.info/en/methodology/key-concepts/#bem-tree). **Its only responsibility is to arrange the page around the content and display the data the controller passes.** It should never be used to handle business logic, such as querying the database. It is also forbidden to use any variables that were not defined in the template controller schema.

Extend the `base` layout and fill its `header`, `content` and `footer` sections. Render the editor content with `the_content()`, and build the rest of the page from components and blocks.

```blade [resources/templates/article/template.blade.php]
@extends ('base')

@section ('content')
  <main
    class="template-article -wrapper"
    x-data="template_article"
  >
    <article class="template-article__content">{{ the_content() }}</article>

    @if (! empty($related))
      <aside class="template-article__related">
        @foreach ($related as $item)
          <x-link
            label="{{ $item['title'] }}"
            url="{{ $item['url'] }}"
          />
        @endforeach
      </aside>
    @endif
  </main>
@endsection
```

### Step 4: Create Styles

Define the styles for the template in `resources/templates/article/style.scss` with the [SASS styling engine](https://sass-lang.com/). **Styles are responsible for implementing mobile-first, pixel-perfect layouts.** A template styles only the arrangement of the page, while blocks and components style themselves. When possible, styles should use the project's general definitions from `resources/styles/*`, such as variables or modifiers.

```scss [resources/templates/article/style.scss]
.template-article {
  container-type: inline-size;

  &__related {
    @include up(md) {
      display: grid;
    }
  }
}
```

### Step 5: Create Scripts

Define the scripts in `resources/templates/article/script.js` using the AlpineJS engine. **Scripts are required for the template's interactive behavior, but they should be implemented with a no-script-first approach.** The page must render correctly without scripts enabled and should not rely on JavaScript for its core layout or content, so disabling scripts must not cause layout shifts or broken UI.

```js [resources/templates/article/script.js]
document.addEventListener('alpine:init', () => {
  window.Alpine.data('template_article', () => ({
    init() {
      console.log('template article is initialized');
    },
  }));
});
```

### Step 6: Verify Accessibility

Ensure the template follows WCAG 2.2 accessibility standards. [The codebase is required to follow them](https://coditive.com/blog/prepare-your-business-for-the-european-accessibility-act-requirements/), so **any issue in web accessibility area must be fixed before proceeding to the next steps**. The page must keep one `main` landmark and a logical heading order. It also involves manual tests, since not everything can be confirmed from the code alone.

### Step 7: Verify Results

Create a page that uses the template to test the results on desktop and mobile viewports. For a primary template, open an existing entry of its post type instead.

```bash
wp post create --post_type=page --post_title="Article" --page_template="article" --post_status=publish
```

**Check if the template looks right on both viewports, with and without the optional data.** Once you confirm that everything works, run the tests with the `pnpm vilare test psi --url=/article/` command, which will provide the Lighthouse scores for the implemented template. Any issue flagged by this tool that is directly related to the template code must be fixed before processing the next steps. Issues related to outside elements, like slow server response, are not part of the fixes.

Once tests are done, delete the test page and bring back the original state.

Ensure the template follows all coding standards by running the `pnpm lint` command in the theme root. **Any issues flagged by coding standard checks must be fixed before processing the next steps.**

### Step 8: Pass Results

Commit the changes using the `feature/template-{id}` branch and pass the results to the user for tests. You can show the PSI scores and let the user know how to choose the template in the admin panel, or which post type it renders.

## Tips & Tricks

The section describes the common ideas that can be used optionally when the template requires them. Even when they are optional, you should become familiar with them to know how to handle similar cases.

### How to modify template data?

For more complex scenarios, you can use [DocHooks](https://pragmate.dev/wordpress/dochooks/) in the controller to modify or prefill the data using the `vilare_templates_{template-id}_data` filter. This keeps queries out of the template, which only displays the result.

```php
/**
 * @filter vilare_templates_article_data
 */
public function setRelated(array $data): array
{
    $data['related'] = array_map(
        fn($post) => [
            'title' => $post->post_title,
            'url' => get_the_permalink($post->ID),
        ],
        get_posts(['posts_per_page' => 3, 'post__not_in' => [get_the_ID()]])
    );

    return $data;
}
```

### How to change WordPress behavior on the template?

When the template must change WordPress behavior only on its own pages, register the hook in the controller and check `isCurrent()` first. The rest of the site keeps the default behavior.

```php
/**
 * @filter show_admin_bar
 */
public function hideAdminBar(bool $show): bool
{
    return $this->isCurrent() ? false : $show;
}
```

### How to hide the header and footer?

Override the `header` and `footer` sections of the `base` layout with empty sections. The page then shows only the template's own content, as the playground template does.

```blade
@section ('header')
@endsection

@section ('footer')
@endsection
```

### How to load external libraries?

When a template needs an external library that the theme provides, such as Swiper, declare it in the controller with `setDependencies`. The system then loads the library before the template's own scripts and styles.

```php
$this->setDependencies(['swiper']);
```
