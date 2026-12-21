# Contributing to ArenaFlow

Start a branch from main. Follow the [setup guide](README.md#run-locally) and use sample data. The local checks do not need a provider key.

1. Add a regression test for the behavior you are changing.
2. Run `npm run format` and review the diff.
3. Run `npx playwright install chromium`, then `bash scripts/preflight.sh` from the root with port 8080 free. Use `npm run test:coverage` for a faster feedback cycle.
4. Use a Conventional Commit message such as `fix(assistant): preserve the language on retry`.
5. In your pull request describe the behavior, tests, any setup changes and screenshots for visible changes. Remove credentials and private data.

Only run the deployed smoke test when you have permission to make provider requests. See [security reporting](SECURITY.md) for private concerns.
