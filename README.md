# HwaLog

A reading log for manhwa, manga and manhua. HwaLog remembers which chapter you're on and helps you find the ones worth rereading.

![The HwaLog landing page, with three example series and buttons to mark the next chapter read](docs/landing.png)

HwaLog keeps track of what you read. It doesn't host or link to any chapters itself.

## Features

- **Library:** track chapters, status, rating and notes, and mark the next chapter read with one press.
- **Moments:** save a chapter with a line about what happened, then search your notes to find it again.
- **History:** see what you read by day, month and year.
- **Your own covers:** use the MangaDex cover or upload one you like better.
- **Reading links:** open each series where you read it, on the web or in Kotatsu on Android.
- **18+ titles:** show them, blur the covers, or hide them.
- **Backup:** download everything as one file and restore it later, or export your library as a spreadsheet.

## Built with

- **Client:** React 19, Vite, Tailwind CSS 4, React Router
- **Server:** Node.js, Express, Mongoose, JWT authentication
- **Database:** MongoDB
- **Series data:** the [MangaDex API](https://api.mangadex.org/docs/)

## Run it on your computer

You need [Node.js](https://nodejs.org) 22.12 or later and a MongoDB database. A free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster works.

1. Get the code:

   ```bash
   git clone https://github.com/soham203/Hwalog.git
   cd Hwalog
   ```

2. Set up the server:

   ```bash
   cd server
   npm install
   cp .env.example .env
   ```

   Open `server/.env` and fill in `MONGO_URI`, `JWT_SECRET` and `JWT_REFRESH_SECRET`. Use a different long random value for each secret. This command prints one:

   ```bash
   node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
   ```

   Then start the server:

   ```bash
   npm run dev
   ```

3. In a second terminal, start the client:

   ```bash
   cd client
   npm install
   npm run dev
   ```

4. Open http://localhost:5173 and create an account.

### Settings

The server reads these from `server/.env`:

| Name | Required | What it does |
|---|---|---|
| `MONGO_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Signs the short-lived access tokens |
| `JWT_REFRESH_SECRET` | Yes | Signs the tokens that keep you logged in |
| `PORT` | No | Server port, 5000 by default |
| `CLIENT_URL` | No | Address people open the app at. Render's own address or `http://localhost:5173` by default |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | No | Email account that sends password reset links |
| `MAIL_FROM` | No | Sender shown on those emails, `SMTP_USER` by default |
| `DNS_SERVERS` | No | DNS servers to use if you get a `querySrv ETIMEOUT` error |

Without the email settings, password reset links are printed in the server's terminal. With `NODE_ENV=production`, resets are turned off until email is set up.

## Project structure

```
client/             React app
  src/pages/        One file per screen
  src/components/   Shared interface pieces
  src/context/      Login, notifications and other shared state
  src/hooks/        Loading and changing data
  src/lib/          Plain helper functions
server/             Express API
  routes/           Endpoints
  controllers/      What each endpoint does
  models/           MongoDB schemas
  lib/              Email, reading history and image checks
render.yaml         Hosting setup for Render
```

## Put it online

In production the server also delivers the built client, so the whole app runs as one web service. [render.yaml](render.yaml) sets that up on [Render](https://render.com)'s free plan:

1. In `render.yaml`, set `region` to the one nearest your database.
2. In Render, choose **New > Blueprint**, connect this repository, and enter your `MONGO_URI` when asked. Render creates the other secrets.
3. In MongoDB Atlas, open **Network Access** and allow the service to connect. Use the outbound addresses from the service's **Connect** menu in Render if it lists them. Otherwise allow access from anywhere (`0.0.0.0/0`) and make sure the database user has a long random password.
4. If the first deploy failed because the database refused the connection, choose **Manual Deploy** to try again.

On another host, build and start it from the repository's root with the `buildCommand` and `startCommand` in `render.yaml`. Set `NODE_ENV=production`, `CLIENT_URL` to the site's address, and the required settings above.

Two limits of Render's free plan:

- The app goes to sleep after 15 minutes without visitors. The next visit takes about a minute to load.
- Email ports 25, 465 and 587 are blocked, so password reset emails need a provider that also accepts another port, such as 2525.

## Releases

See [CHANGELOG.md](CHANGELOG.md) for what changed in each version.

## Contributing

Bug reports and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md). To report a security problem, see [SECURITY.md](SECURITY.md).

## License and credits

HwaLog is released under the [MIT License](LICENSE).

Series details and default covers come from [MangaDex](https://mangadex.org). HwaLog isn't affiliated with MangaDex, and covers belong to their creators and publishers. If you run your own copy, follow the [MangaDex API rules](https://api.mangadex.org/docs/). The example series and covers on the landing page are made up for this project.

The fonts are [Fredoka](https://fonts.google.com/specimen/Fredoka) and [Outfit](https://fonts.google.com/specimen/Outfit), both under the SIL Open Font License.
