# Contributing

## Branches

- `main` is always deployable. Nobody pushes to it directly.
- Work on a branch named `type/short-description`, for example `feat/contact-form` or `fix/footer-wrap`.

| Type       | Use for                              |
| ---------- | ------------------------------------ |
| `feat`     | A new feature or page                |
| `fix`      | A bug fix                            |
| `docs`     | Documentation only                   |
| `style`    | Formatting, no behaviour change      |
| `refactor` | Code change with no behaviour change |
| `test`     | Tests only                           |
| `chore`    | Tooling, dependencies, config        |

## Commits

Follow [Conventional Commits](https://www.conventionalcommits.org): `type(scope): summary in the imperative`, 72 characters at most. Example: `feat(portfolio): add About page career table`.

## Pull requests

Every pull request has an author and a separate verifier. The verifier did not write the change.

1. Fill in the pull request template.
2. Keep the change small and focused on one thing.
3. Anything touching sign-in, data, forms or uploads also needs a security review.
4. Merge only when checks pass and the verifier approves.

## Content rules

- Never invent facts about the professor, the lab or its members. Mark unconfirmed content as a placeholder.
- Never commit secrets, API keys or personal data that is not already public.

## Formatting

Formatting is automatic. Use the settings in `.editorconfig` and `.prettierrc.json`, and run the formatter before you commit.
