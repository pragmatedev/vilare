---
name: guide-hooks
description: 'Define how the theme registers WordPress actions, filters and shortcodes with DocHooks. Use when adding, changing or removing a hook, writing @action or @filter annotations, or when a hook does not run.'
---

# Guide Hooks

This guide defines how the theme connects its code to WordPress actions, filters and shortcodes. The theme declares each hook in the docblock of the method that handles it, so the hook and its handler always sit together.

## When to Use?

- Adding an action, filter or shortcode to a class.
- Changing the priority of a hook or removing one.
- Creating a new module whose methods use hooks.
- Finding out why a hook does not run.

## What to Know First?

### Skills

- `.agents/skills/guide-architecture/SKILL.md`

### Files

- `app/Core/Hooks.php`
- `app/App.php`

### General

DocHooks is a convention, not a WordPress feature. The theme reads the `@action`, `@filter` and `@shortcode` annotations of a class with reflection, and calls `add_action`, `add_filter` or `add_shortcode` for each one. It changes nothing in how WordPress runs the hooks, so order, priority and data flow work as usual.

The annotations replace `add_action` and `add_filter` calls in constructors. Constructor calls drift away from their handlers as a class grows, and they run again with every new instance. Never register hooks with anonymous functions, because WordPress cannot remove them later.

The theme reads annotations only on instances passed to `App::init()`. Blocks, components, templates and plugin integrations are passed automatically. A module you add yourself must be passed in the `App` constructor, or its annotations do nothing.

The annotations live in PHP doc comments. A server with OPcache must keep them with `opcache.save_comments` enabled, otherwise no hook in the theme is registered.

## Frequently Asked Questions

### How to add a hook?

Add the annotation to the docblock of a public method. Name the hook after the tag, and add the priority as a number when it differs from the default `10`. The number of accepted arguments is the number of the method's parameters.

```php
/**
 * @filter the_content 20
 */
public function addReadingTime(string $content): string
{
    return $content;
}
```

### How to run one method on several hooks?

Write one annotation per line. Each line registers the method once, with its own priority.

```php
/**
 * @action wp_ajax_block_contact_handle
 * @action wp_ajax_nopriv_block_contact_handle
 */
public function handle(): void
{
    wp_send_json_success();
}
```

### How to add a shortcode?

Use the `@shortcode` tag with the shortcode name. WordPress passes the attributes and the content to the method, which returns the HTML.

```php
/**
 * @shortcode year
 */
public function year(): string
{
    return esc_html(wp_date('Y'));
}
```

### How to name a custom hook?

Start a hook that the theme defines with `vilare_`, so it never clashes with WordPress or a plugin. Hook names may use only lowercase letters, digits, `-`, `.`, `/` and `_`, because the annotation reader skips other characters.

```php
$data = apply_filters('vilare_newsletter_fields', $data);
```

### How to create a module with hooks?

Create the class in `app`, then pass a new instance to `self::init()` in the `App` constructor and expose it with a getter. The getter lets other code reach the instance, for example to remove one of its hooks.

```php [app/App.php]
$this->newsletter = self::init(new Newsletter());
```

### How to remove a hook?

Call `remove_action` or `remove_filter` with the same instance, method and priority. Reach the instance through `vilare()` and the module getter.

```php
remove_filter('the_content', [vilare()->newsletter(), 'addForm'], 20);
```

### Why does a hook not run?

Check the most common causes in this order:

1. The class instance was never passed to `App::init()`.
2. The method is not public, so WordPress cannot call it.
3. The docblock does not start with `/**`, or the annotation line does not start with `* @`.
4. The hook name has a character outside the allowed set, such as an uppercase letter.
5. The server strips doc comments, because `opcache.save_comments` is disabled.

## References

- DocHooks: [https://pragmate.dev/wordpress/dochooks/](https://pragmate.dev/wordpress/dochooks/)
- WordPress Hooks: [https://developer.wordpress.org/plugins/hooks/](https://developer.wordpress.org/plugins/hooks/)
