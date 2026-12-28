# Repository Guidelines

## Project Structure

Infinity Draw currently contains this guide and the CPAL 1.0 license in `LICENSE`. No language, framework, or directory layout has been selected. When adding the first implementation, follow the chosen framework’s conventions. If it has no standard layout, use `src/` for source code, `tests/` for automated tests, and `assets/` for static resources. Create directories only when they have content.

## Build, Test, and Development

No build, test, or local start commands are configured yet. When introducing a toolchain, document the required runtime version and exact setup commands in `README.md`. Include commands for starting the project locally, building it, and running the full test suite where applicable. Verify the instructions from a clean checkout.

## Coding Style and Naming

Use the chosen language’s standard formatter and indentation defaults. Commit any shared formatter or linter configuration alongside the first code that uses it. Choose descriptive file and module names and keep naming consistent within each directory.

## Testing Guidelines

No test framework or coverage threshold is configured. Add tests for new behavior and a regression test for each bug fix. Follow the test runner’s discovery rules and name each test after the behavior it verifies, such as `rejects_empty_input`.

## Commits and Pull Requests

Use short, imperative subjects such as `Add input validation`. Keep each commit focused on one change. Omit co-author trailers and tool credits from commits and pull requests.

In each pull request, explain the change, link relevant issues, and list the checks you ran and their results. Include screenshots for visible interface changes.
