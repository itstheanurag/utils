# Contributing to utils

Thank you for your interest in contributing to **utils**. Every tool in this
project runs locally in the browser with no file uploads, no accounts, and no
required API keys.

## Getting Started

1. Fork the repository and clone your fork.
2. Install dependencies with [Bun](https://bun.sh):

   ```bash
   bun install
   ```

3. Start the development server:

   ```bash
   bun run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000).

## Core Principles

- **Browser-native only**: Tools must process user input locally in the browser
  using Web APIs or client-side libraries. Do not add endpoints that upload or
  store user files or inputs.
- **Keep engines shared**: Most tools share a UI renderer and an operation
  handler under `lib/ops/` and `components/workspace/`. Prefer extending an
  existing engine over creating one-off components.
- **Accessible & responsive**: Follow existing design tokens and ensure controls
  work with keyboard navigation and mobile viewports.

## Adding a New Tool

1. Add a tool entry in the appropriate category file under `lib/registry/rows/`.
2. Wire it to an existing `ui` + `op` pair, or implement a new operation in the
   matching `lib/ops/` module.
3. Verify the tool count and build:

   ```bash
   bun run count
   ```

## Checks Before Submitting a PR

Run these checks locally before opening a pull request:

```bash
bunx tsc --noEmit     # TypeScript type check
bun run format:check  # Prettier formatting check (use `bun run format` to fix)
bun run build         # Production build
```

## Pull Request Guidelines

- Keep pull requests focused on a single feature, fix, or tool addition.
- Use clear, descriptive commit messages and PR titles.
- Include screenshots or short notes when changing UI or studio behavior.
- By contributing, you agree that your contributions will be licensed under the
  [MIT License](LICENSE).
