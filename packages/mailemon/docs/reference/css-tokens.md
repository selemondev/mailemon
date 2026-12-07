# CSS tokens

> Reference for the built-in --mailemon-* CSS custom properties and their defaults.

Define `--mailemon-*` custom properties on `:global(:root)` to style built-in components. Override them inside `@media (prefers-color-scheme: dark)` for dark mode.

During rendering, Mailemon resolves every `var(--token)` call to a static value and removes all custom property declarations so email clients never see `var()`.

## Built-in tokens

| Token                        | Default value                                                                         | Used by                                                              |
| ---------------------------- | ------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `--mailemon-background`      | `#f4f4f5`                                                                             | `Body` page background                                               |
| `--mailemon-surface`         | `#fffffe`                                                                             | `Container` card background                                          |
| `--mailemon-ink`             | `#1a1a1a`                                                                             | `Body`, `Heading`, `Text`, `CodeInline`, `Markdown` text             |
| `--mailemon-accent`          | `#2563eb` (`Button`), `#0b5cff` (`Link`, `Markdown`)                                  | `Button` background, `Link` and `Markdown` link color                |
| `--mailemon-accent-ink`      | `#fffffe`                                                                             | `Button` label color                                                 |
| `--mailemon-border`          | `#e5e5e5`                                                                             | `Hr`, `Markdown` borders and table rules                             |
| `--mailemon-code-background` | `#f1f1f3`                                                                             | `CodeInline`, `Markdown` code blocks                                 |
| `--mailemon-font`            | `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif` | `Body`, `Button`, `Heading`, `Text`, `Markdown` (also set by `Font`) |

## Custom tokens

You can define any additional custom property on `:global(:root)`, such as `--mailemon-muted` or `--brand-highlight`, and reference it with `var(--name)` or `var(--name, fallback)` in your stylesheets.

- If a token changes between `:root` and `@media (prefers-color-scheme: dark)`, Mailemon emits the dark override automatically (and adds `[data-ogsc]` / `[data-ogsb]` rules for Outlook.com).
- Referencing an undefined token with no fallback drops the declaration and emits an `unknown-token` error diagnostic.
