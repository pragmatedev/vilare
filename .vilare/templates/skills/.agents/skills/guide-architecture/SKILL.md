---
name: guide-architecture
description: 'Define the theme architecture and the data flow between views, controllers, models and WordPress. Use when designing or reviewing features, deciding where logic belongs, explaining request flow, or when the user mentions architecture, layers or boundaries.'
---

# Guide Architecture

This guide defines how the theme is split into layers and how data moves between them. Each layer has one job, so a change lands in one known place, a review checks one boundary at a time, and secrets never reach the browser.

## When to Use?

- Deciding where a new piece of logic belongs.
- Designing a feature that touches a view, a controller and WordPress data or an external service.
- Reviewing a change for a layer that bypasses another.
- Explaining how a request travels through the theme.

## What to Know First?

### Skills

- `.agents/skills/create-block/SKILL.md`
- `.agents/skills/create-component/SKILL.md`
- `.agents/skills/create-template/SKILL.md`

### Files

- `app/Core/Entry.php`

### General

The theme follows the Model-View-Controller pattern. Views run in the browser and in Blade, and only display data. Controllers are the classes of blocks, components and templates, which define and prepare the data. Models wrap WordPress data and the business rules around it. Vendors are everything the theme does not own, such as the WordPress database, plugins and external APIs. Each layer talks only to its direct neighbour, so a dependency is never hidden behind a shortcut.

```mermaid
flowchart LR

  subgraph view["View"]
    A[Blade]
    B[Scripts]
  end

  subgraph controller["Controller"]
    C[Blocks, Components, Templates]
  end

  subgraph model["Model"]
    D[Models, Plugins]
  end

  subgraph external["Vendors"]
    E[WordPress, Plugins, APIs]
  end

  A <--> C
  B <--> C
  C <--> D
  D <--> E
```

| Layer      | Responsibility                                                                                                                     | Examples                                                                                 |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| View       | Displays the data the controller passes and handles user interactions. Holds Blade templates, styles and Alpine scripts.           | `resources/blocks/listing/template.blade.php` <br/> `resources/blocks/listing/script.js` |
| Controller | Defines the data schema, prepares the data through filters and handles actions, such as AJAX requests, with validation and checks. | `app/Blocks/Listing.php`                                                                 |
| Model      | Wraps WordPress entities and the business rules around them. Integrates plugins behind the theme's own classes.                    | `app/Article.php` <br/> `app/Plugins/Forms.php`                                          |
| Vendors    | Provides data and services the theme does not own, such as the database, plugins and external HTTP APIs.                           | `get_posts()`, `wp_remote_post()`                                                        |

### Correct Data Flow

A page request starts in WordPress, which picks the template and renders its blocks and components. Each controller builds its data through its data filter, asks models for WordPress data, and validates the result against its schema. The view receives only the validated data. An action from the browser follows the same path back: the script calls a controller handler, the handler checks the request and delegates to a model.

```mermaid
sequenceDiagram
  participant A as View
  participant B as Controller
  participant C as Model
  participant D as Vendors

  A-->>B: 1
  B-->>C: 2
  C-->>D: 3
  D-->>C: 4
  C-->>B: 5
  B-->>A: 6
```

1. The view asks for data on render, or the script sends an action to the controller.
2. The controller validates the input, checks access and asks a model for the data or the operation.
3. The model reads or writes WordPress data, or calls a plugin or an external API.
4. The vendor responds to the model.
5. The model returns the theme's own objects or values to the controller.
6. The controller validates the data against its schema and passes it to the view.

### Incorrect Data Flow

A violation occurs when the view skips the controller and talks to a vendor directly. A Blade template that runs `get_posts()` mixes business rules into the layout. A script that calls an external API puts credentials in the browser and lets a user bypass the rules. Keeping vendors behind controllers and models keeps the keys on the server, enforces the rules in one place, and lets several views share one model.

```mermaid
sequenceDiagram
  participant A as View
  participant B as Controller
  participant C as Model
  participant D as Vendors

  A-->>D: 1
  D-->>A: 2
```

1. The template queries the database, or the script calls an external API directly.
2. The view renders or updates itself from the raw response.

## Step-By-Step Process

### Step 1: Create Model

Create a model when the feature works with a WordPress entity, such as a post type. Use `pnpm vilare model create --id=article --title=Article` in the theme root. The model extends `Entry`, which already exposes the common data of a post, such as its title, URL and thumbnail. Add methods only for the business rules of the entity, so every view reads them the same way.

```php [app/Article.php]
public function isFeatured(): bool
{
    return (bool) get_post_meta($this->getId(), 'featured', true);
}

public function setFeatured(bool $featured): bool
{
    return (bool) update_post_meta($this->getId(), 'featured', $featured);
}
```

### Step 2: Create Controller

Create the block, component or template that shows the feature, as its skill describes. Define the data schema in the controller and fill the data in its data filter. Ask the model for the data, and build only the values the schema defines.

```php [app/Blocks/Listing.php]
/**
 * @filter vilare_blocks_listing_data
 */
public function setArticles(array $data): array
{
    $data['articles'] = array_map(
        fn($id) => [
            'title' => Article::resolve($id)->getTitle(),
            'url' => Article::resolve($id)->getUrl(),
            'featured' => Article::resolve($id)->isFeatured(),
        ],
        get_posts(['post_type' => 'post', 'fields' => 'ids', 'posts_per_page' => 10])
    );

    return $data;
}
```

### Step 3: Create View

Display the data in the Blade template. Use only the variables the schema defines, and keep every condition about the business rules in the controller or the model.

```blade [resources/blocks/listing/template.blade.php]
@foreach ($articles as $article)
  <a
    class="block-listing__item {{ $article['featured'] ? '-featured' : '' }}"
    href="{{ $article['url'] }}"
  >
    {{ $article['title'] }}
  </a>
@endforeach
```

### Step 4: Handle Actions

Handle actions from the browser in the controller, with a handler registered by DocHooks. Check the nonce and the user's capability first, sanitize the input, and delegate the work to a model. Return only the result the script needs.

```php [app/Blocks/Listing.php]
/**
 * @action wp_ajax_block_listing_feature
 */
public function feature(): void
{
    check_ajax_referer('block_listing_feature');

    $id = absint($_POST['id'] ?? 0);

    if (! current_user_can('edit_post', $id)) {
        wp_send_json_error(null, 403);
    }

    wp_send_json_success(Article::resolve($id)?->setFeatured(true));
}
```

## References

- Model-View-Controller: [https://pragmate.dev/architecture/model-view-controller/](https://pragmate.dev/architecture/model-view-controller/)
- DocHooks: [https://pragmate.dev/wordpress/dochooks/](https://pragmate.dev/wordpress/dochooks/)
