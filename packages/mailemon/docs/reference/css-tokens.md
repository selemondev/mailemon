# CSS tokens

> Built-in --mailemon-* CSS custom properties, default values, and dark mode resolution.

Define `--mailemon-*` custom properties on `:global(:root)` inside a shared theme component or template `<style>` block. Override any token inside `@media (prefers-color-scheme: dark)` to theme dark mode.

During rendering, Mailemon resolves every `var(--token)` call to a static CSS value and removes all custom property declarations from the output HTML.

## Built-in tokens

| Token                        | Default value                                                                         | Components                                                                |
| ---------------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `--mailemon-background`      | `#f4f4f5`                                                                             | `Body`                                                                    |
| `--mailemon-surface`         | `#fffffe`                                                                             | `Container`                                                               |
| `--mailemon-ink`             | `#1a1a1a`                                                                             | `Body`, `Heading`, `Text`, `CodeInline`, `Img` (swap wrapper), `Markdown` |
| `--mailemon-accent`          | `#2563eb` (`Button`), `#0b5cff` (`Link`, `Markdown`)                                  | `Button`, `Link`, `Markdown`                                              |
| `--mailemon-accent-ink`      | `#fffffe`                                                                             | `Button`                                                                  |
| `--mailemon-border`          | `#e5e5e5`                                                                             | `Hr`, `Markdown`                                                          |
| `--mailemon-code-background` | `#f1f1f3`                                                                             | `CodeInline`, `Markdown`                                                  |
| `--mailemon-font`            | `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif` | `Body`, `Button`, `Heading`, `Text`, `Markdown` (also set by `Font`)      |

## Custom tokens

Any custom property defined on `:global(:root)`, such as `--mailemon-muted` or `--brand-border`, resolves through `var(--name)` and `var(--name, fallback)` in template stylesheets.

- When a token value differs between `:root` and `@media (prefers-color-scheme: dark)`, Mailemon emits dark `!important` overrides automatically and adds `[data-ogsc]` and `[data-ogsb]` rules for Outlook.com.
- When a declaration references an undefined token with no fallback value, Mailemon removes the declaration and emits an `unknown-token` error diagnostic.
- Tokens defined in `:root` without a dark override keep their light value in dark mode.
