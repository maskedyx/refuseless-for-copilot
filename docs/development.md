# Development

## Prerequisites

- Node.js 24 or later
- npm
- `bash` available on `PATH` (used by `npm run package` to prepare the marketplace README)

## Install dependencies

```bash
npm ci
```

## Compile and verify

```bash
npm run compile
npm run lint
npm run format:check
```

`npm run compile` runs TypeScript and writes JavaScript output to `out/`.

## Build the VSIX package

```bash
npm run package
```

This runs the `vscode:prepublish` hook, which:

1. Generates `dist/README.marketplace.md` from `README.md`.
2. Compiles the extension.
3. Packages the extension into `dist/refuseless-for-copilot-<version>.vsix`.

Install the built package locally with:

```bash
code --install-extension dist/refuseless-for-copilot-<version>.vsix
```

### Windows note

`.github/scripts/prepare-marketplace-readme.sh` must use LF line endings.
The repository's `.gitattributes` enforces this for `*.sh` files. If the script
fails with `set: pipefail: invalid option name`, convert it back to LF line
endings and re-run `npm run package`.

## Commit and push

```bash
git add -A
git commit -m "your message"
git push origin main
```

Do not commit the generated `dist/` directory or `out/` build output; both are
ignored by Git.
