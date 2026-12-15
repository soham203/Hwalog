# Contributing to HwaLog

Thanks for helping out. To get the app running, follow the steps in the [README](README.md#run-it-on-your-computer).

## Reporting a bug

Open an issue with:

- what you did, what you expected, and what happened instead
- your browser, and whether you were on a phone or a computer
- any error from the browser console or the server's terminal

Remove passwords, connection strings and email addresses before you paste anything. For security problems, follow [SECURITY.md](SECURITY.md) instead of opening an issue.

## Suggesting a feature

Open an issue before you start building, so we can agree on the idea first. Describe the problem you run into while reading, not only the solution.

## Sending a pull request

1. Create a branch from `main`.
2. Keep each pull request to one change.
3. In `client/`, run `npm run lint` and `npm run build`. Lint currently reports two `react-refresh/only-export-components` errors, in `AuthContext.jsx` and `ToastContext.jsx`. Don't add new ones.
4. There are no automated tests yet, so say how you checked your change. Include a screenshot if it changes a screen, and check it at phone width too.

Never commit `.env` files. If you add a setting, document it in `server/.env.example` and the README.

## Releases

HwaLog uses [Semantic Versioning](https://semver.org). Releases are tags on `main`, and there are no release branches, because the website only ever runs the latest version.

To release:

1. Pick the number: `MAJOR` when something works differently, `MINOR` for a new feature, `PATCH` for fixes only.
2. Set it as `version` in both `client/package.json` and `server/package.json`, then run `npm install --package-lock-only` in each folder.
3. Add a section for it at the top of [CHANGELOG.md](CHANGELOG.md).
4. Commit, then tag and push: `git tag -a v1.1.0 -m "HwaLog 1.1.0"` and `git push origin main v1.1.0`.
5. On GitHub, open **Releases > Draft a new release**, choose the tag, and paste its changelog section.

By contributing, you agree that your work is released under the [MIT License](LICENSE).
