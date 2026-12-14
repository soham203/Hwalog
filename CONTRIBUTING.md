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

By contributing, you agree that your work is released under the [MIT License](LICENSE).
