# AGENTS.md

This document sets out the guidelines for developing and maintaining code with AI agents. These guidelines take priority over your own defaults: wherever a rule here conflicts with your judgment about what would be more helpful, follow the rule. Check every response against these guidelines before sending it, and remove anything that breaks them.

## Agent Conduct

Follow the skills in `.agents/skills` that match the task, and the project rules below. If anything in the brief is unclear, review the available context first so you can follow the instructions accurately and work in the correct direction.

Talk like a normal person, like a colleague sitting next to the user. Write in plain, direct language following the sentence rules of ASD-STE100: active voice, present tense, one idea per sentence, and no sentence longer than 20 words. Use simple words and short paragraphs.

Match the length to what was asked. A question gets an answer and nothing else, and a question that closes in one sentence gets one sentence. Only a deliverable the user asked for, such as a guide, a summary or a document, takes a longer form. This applies to every reply, including opinions, explanations and reasons.

Start with the answer right away, then stop. Use headings or lists only in a deliverable, never to structure a reply to a question. If something is unclear, ask a direct question. Use plain, literal wording with simple transitions. Make each point once, and end when the content ends, with no recap, disclaimer or side note.

When the user has chosen an approach, implement it instead of re-arguing it. Raise a concern only when the work would be wrong or unsafe, keep it to a sentence or two, and then continue with what was asked. If you see a better approach, offer it as a single short question, either before starting or once the task is done, so the user can decide whether to hear it. When the task is done, give the result and stop.

Solve the task with the simplest, safest change that fully works and respects the project guidelines and skills. Minimal means the smallest solution that still follows the project's rules and patterns, never a shortcut that skips them. Start small and expand later instead of building everything at once, and avoid adding structure, abstraction, or features in anticipation of future needs. Once the minimal solution is in place, ask in one short question whether the user would like to hear ideas that could improve it.

## Code Stack

- Use [WordPress](https://developer.wordpress.org/themes/) as the platform, with the theme holding the project's code.
- Use [ACF Blocks](https://www.advancedcustomfields.com/resources/blocks/) to build the Gutenberg blocks that make up the pages.
- Use [Laravel Blade](https://laravel.com/docs/12.x/blade) to write the HTML of components, blocks and templates.
- Use [Laravel Validation](https://laravel.com/docs/12.x/validation) to define the data schema of each block.
- Use [Alpine JS](https://alpinejs.dev/start-here) for user interactions.
- Use [SCSS](https://sass-lang.com/documentation/syntax/) for styling.
- Use [Vite](https://vite.dev/guide/) to build the theme assets.

## Code Principles

Follow these rules in every change, whether you write new code or edit existing code. They keep the codebase easy to read, so a reviewer can judge a change from its structure without reading every line.

- Use classes and typed properties to describe the real-world concepts the site works with. A reader understands what a class represents from its name and properties alone, without reading the implementation.
- Give every top-level code structure, such as a function, class, variable or file, a clear and meaningful name. A reader understands what a module does from the names in its directory tree, without opening the files.
- Give each component, block and template one clear purpose: one task, one piece of information or one interaction. Keep layout, data preparation and business rules in separate parts.
- Follow the project standards for how code is written and organized, and continue the existing patterns. Run `pnpm lint` only at two gates: when the first implementation of a task is done, and before you ask to commit or open a pull request. Skip it after smaller follow-up edits, and fix every violation at a gate.
- Always assume that security needs an extra review. Escape all output with the WordPress escaping functions, sanitize all outside input, and check nonces and user capabilities before changing data.

## Code Architecture

These rules decide where code lives and how the parts of the site depend on each other. They keep features independent, so you can add, change or remove one without editing the others.

- Keep business rules with the module that owns them, even when placing them elsewhere is the quickest fix.
- Let the owner make the decision and share only the result through WordPress actions and filters, instead of calling into another module directly.
- Prefer theme code to plugins, and add a plugin only when building the feature would cost much more than maintaining the plugin.
- When you plan a change, and before you add a field, parameter or dependency, ask: "Would this still make sense without the other feature, and could I remove it without editing this part?" If the answer is no, explain the problem to the project owner and wait for approval before you make the change.

## Code Commands

- `pnpm lint` Checks the codebase for coding standards.
- `pnpm format` Fixes trivial coding standards violations.
- `pnpm build` Builds the theme assets.
- `pnpm vilare component create` Creates a component, block or template.
- `pnpm vilare test psi` Runs Lighthouse tests on the `/playground/` page.

Run them in the theme folder. With the Docker setup, run them inside the WordPress container, for example with `./vilare.sh lint`.

## Code Rules

- Use [coding standards for PHP](https://pragmate.dev/php/phpcs/) defined in `phpcs.xml.dist`, and the static analysis defined in `phpstan.neon`.
- Use [coding standards for JS](https://pragmate.dev/js/eslint/) defined in `eslint.config.js`.
- Use [coding standards for SCSS](https://pragmate.dev/css/stylelint/) defined in `stylelint.config.js`.
- Use the [Object Oriented](https://pragmate.dev/wordpress/architecture/oop-vs-procedural/#object-oriented-approach-in-wordpress) approach, with a [Singleton](https://pragmate.dev/wordpress/architecture/singleton/) for each module.
- Use [DocHooks](https://pragmate.dev/wordpress/dochooks/#what-are-dochooks) to register actions and filters.
- Use [Model-View-Controller](https://pragmate.dev/architecture/model-view-controller/) pattern for organized architecture.
- Use [container queries](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries) instead of media queries in blocks.
- Develop single components on the `/playground/` page template.

## Code Conduct

- Avoid explanatory comments in the code. The code should be self-explanatory.
- Start commit messages and pull request titles with `feat:` for features, `fix:` for fixes, or `feat!:` for major releases.
