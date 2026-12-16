# Contributing

The owner of this site does not write code and maintains it through the editor. Every change must keep the site working for him. Read [AGENTS.md](AGENTS.md) before you start. It has the rules, a map of the code and recipes for common changes.

## Branches

- `main` is what the live site is built from. Nobody pushes to it directly.
- Work on a branch named `type/short-description`, for example `feat/talks-block` or `fix/footer-wrap`.

| Type | Use for |
| --- | --- |
| `feat` | A new feature or page |
| `fix` | A bug fix |
| `docs` | Documentation only |
| `style` | Formatting, no change in behavior |
| `refactor` | Code change with no change in behavior |
| `test` | Tests only |
| `chore` | Tooling, dependencies, config |

## Commits

Follow [Conventional Commits](https://www.conventionalcommits.org): `type(scope): summary in the imperative`, 72 characters at most. For example `feat(research): add a list of research areas`.

## Pull requests

1. Fill in the pull request template.
2. Keep each pull request to one change.
3. Run `npm run check:rules`, `npm run check:writing` and `npm test` in `apps/portfolio`, and look at what you changed on a phone width and a desktop width.
4. Changes to the files listed in AGENTS.md section 6 need the owner's review, and so does anything touching sign in, data, forms or uploads.
5. Only the owner merges.

## Content

- Never invent facts about the professor, the lab or its members. Leave missing content empty for the editor.
- Never commit secrets, keys or personal data that is not already public.
- Once the site is live, change words and photos in the editor, not in code.

## Formatting

Use the settings in `.editorconfig` and `.prettierrc.json`.
