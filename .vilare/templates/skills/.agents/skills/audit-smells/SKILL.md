---
name: audit-smells
status: draft
description: 'Check code for structure and naming smells. Use when auditing code quality, reviewing a refactor, or when the user asks for a smell pass.'
---

# Audit Smells

Use this skill to conduct a code checks to identify recurring issues, anti-patterns, and technical debt. The goal is to provide an actionable report detailing potential risks that could impact readability, scalability, or developer experience.

## When to Use?

- Before or after large refactoring efforts.
- Before or after significant releases or code updates.
- When the user specifically requests a review of coding smells or code quality.

## What to Know First?

### Skills

- `.agents/skills/guide-architecture/SKILL.md`

## Step-By-Step Process

### Step 1: Define Scope

Detect the specific scope (file or directory) that requires auditing. If the scope is not clear, prompt the user to specify which directories or components to analyze. Avoid scanning the entire codebase unless the user explicitly requests this.

### Step 2: Audit Structure

Ensure logical separation of code blocks to enhance scanning and comprehension.

```php
$post = get_post($id);

if (! $post) {
    return;
}

$title = get_the_title($post);
```

<details>
  <summary>Show Incorrect Example</summary>

```php
$post = get_post($id);
if (! $post) {
    return;
}
$title = get_the_title($post);
```

</details>

Ensure return statements are cleanly separated from the preceding logic block.

```php
public function getPost(): array
{
    $post = [
        'title' => 'Lorem Ipsum',
        'description' => 'Is simply dummy text of the printing and typesetting industry.',
    ];

    return $post;
}
```

<details>
  <summary>Show Incorrect Example</summary>

```php
public function getPost(): array
{
    $post = [
        'title' => 'Lorem Ipsum',
        'description' => 'Is simply dummy text of the printing and typesetting industry.',
    ];
    return $post;
}
```

</details>

Put each chained call on its own line when the chain has more than two calls.

```php
$titles = collect($posts)
    ->filter(fn (WP_Post $post) => $post->post_status === 'publish')
    ->map(fn (WP_Post $post) => get_the_title($post))
    ->values();
```

<details>
  <summary>Show Incorrect Example</summary>

```php
$titles = collect($posts)->filter(fn (WP_Post $post) => $post->post_status === 'publish')->map(fn (WP_Post $post) => get_the_title($post))->values();
```

</details>

Run each check that can end a function before the work the check would make useless. A function then does only the work its result needs.

```php
public function getDiscount(Cart $cart): float
{
    if (empty($cart->getItems())) {
        return 0;
    }

    $total = array_sum(array_map(fn (Item $item) => $item->getPrice(), $cart->getItems()));

    return $total * $cart->getRate();
}
```

<details>
  <summary>Show Incorrect Example</summary>

```php
public function getDiscount(Cart $cart): float
{
    $total = array_sum(array_map(fn (Item $item) => $item->getPrice(), $cart->getItems()));

    if (empty($cart->getItems())) {
        return 0;
    }

    return $total * $cart->getRate();
}
```

</details>

Do not render elements that can be empty. Skip the element with a condition when its content is missing.

```blade
@if ($excerpt)
  <p class="block-card__excerpt">{{ $excerpt }}</p>
@endif
```

<details>
  <summary>Show Incorrect Example</summary>

```blade
<p class="block-card__excerpt">{{ $excerpt }}</p>
```

</details>

Put each item on its own line when an array or an object has three or more. A reader then scans the fields from top to bottom. Keep one or two short items on one line.

```php
$this->setSchema(
    [
        'title' => 'required|string',
        'text' => 'required|string',
        'tone' => 'required|string|in:info,error',
    ]
);

$point = ['x' => 0, 'z' => 0];
```

<details>
  <summary>Show Incorrect Example</summary>

```php
$this->setSchema(['title' => 'required|string', 'text' => 'required|string', 'tone' => 'required|string|in:info,error']);
```

</details>

Hide implementation details behind the module interface. A caller knows only the minimum it needs, such as which answer to ask for or which action to run. It never knows how the module gets them. A caller that must call things in the right order, such as loading before reading, shows a leak.

```blade
@if ($post->isPublished())
  <x-badge label="{{ __('Published', 'vilare') }}" />
@endif
```

<details>
  <summary>Show Incorrect Example</summary>

```blade
@php ($post->load())

@if ($post->isPublished())
  <x-badge label="{{ __('Published', 'vilare') }}" />
@endif
```

</details>

Fix a problem at its cause with the standard tool of the framework, the language or the platform. A workaround hides the symptom instead, such as a timeout that fixes the order of events, a check that skips code in one context, or an error that is caught and ignored. It makes the next change harder, because the reader must know the hidden reason. Use a workaround only when the standard tool cannot do the job. Then name that limit in the pull request, so a reviewer can check it.

```js
document.addEventListener('alpine:init', () => {
  window.Alpine.data('block_slider', () => ({}));
});
```

<details>
  <summary>Show Incorrect Example</summary>

```js
setTimeout(() => {
  window.Alpine.data('block_slider', () => ({}));
}, 500);
```

</details>

### Step 3: Audit Naming Conventions

Avoid ambiguous or abbreviated variable names.

```php
$binary = '';
```

<details>
  <summary>Show Incorrect Example</summary>

```php
$bin = '';
```

</details>

Eliminate naming redundancy. Prefer generic names over context-specific names when the context is immediately obvious.

```php [app/Components/Pagination.php]
$items = [];
```

<details>
  <summary>Show Incorrect Example</summary>

When modifying the Pagination component, use `$items` instead of `$paginationItems` because the author already knows this since the component is a `Pagination` component.

```php [app/Components/Pagination.php]
$paginationItems = [];
```

</details>

Do not repeat the class domain in its method names. The class name already gives the context.

```php [app/Newsletter.php]
class Newsletter
{
    public function subscribe(string $email): void
    {
        //...
    }
}
```

<details>
  <summary>Show Incorrect Example</summary>

```php [app/Newsletter.php]
class Newsletter
{
    public function subscribeToNewsletter(string $email): void
    {
        //...
    }
}
```

</details>

Avoid creating single-use alias variables. Only introduce a new variable if the expression is complex, the name adds clear domain meaning, or it helps prevent a bug.

```php
if (is_user_logged_in()) {
    //...
}
```

<details>
  <summary>Show Incorrect Example</summary>

```php
$shouldShowAccount = is_user_logged_in();

if ($shouldShowAccount) {
    //...
}
```

</details>

### Step 4: Audit Dependencies

Add a package only when it is secure, widely used and actively maintained. Every package runs with the application's rights, so one weak dependency puts all user data at risk. Check that it has no open security advisories, has many weekly downloads and has had a release in the last year. Prefer a package with few or no dependencies of its own, because each one adds the same risk.

### Step 5: Document Results

Provide a table listing only the issues that need to be fixed. Do not include items that are already correct. Focus exclusively on items requiring changes.
