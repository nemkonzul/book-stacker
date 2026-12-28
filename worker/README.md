# Leaderboard for "Night shift at the library"

A Cloudflare Worker + KV namespace. Free tier is plenty: 100,000 requests/day.

## Deploy

You need a free Cloudflare account (no card required for the Workers free plan).

```bash
npm install -g wrangler        # one time
wrangler login                 # opens your browser
```

From this folder:

```bash
wrangler kv namespace create SCORES
```

It prints an id. Paste it into `wrangler.toml` as the `id` under `[[kv_namespaces]]`, then:

```bash
wrangler deploy
```

Wrangler prints your URL, something like
`https://book-stacker.YOUR-SUBDOMAIN.workers.dev`

## Connect the game

Open `index.html`, find this line near the top of the `<script>`:

```js
var BOARD_API = "";
```

Put your Worker URL between the quotes, with no trailing slash:

```js
var BOARD_API = "https://book-stacker.YOUR-SUBDOMAIN.workers.dev";
```

Commit and push. The board appears in the game automatically.

## Locking it down (optional)

By default any website can read and post to your Worker. To restrict it to your
own page, uncomment the `[vars]` block in `wrangler.toml`, set `ALLOW_ORIGIN` to
your exact site origin, and run `wrangler deploy` again.

## API

| Method | Path     | Body                          | Returns                            |
|--------|----------|-------------------------------|------------------------------------|
| GET    | `/board` | —                             | `{ board: [{ name, score }, ...] }` top 10 |
| POST   | `/score` | `{ id, name, score, season }` | `{ ok: true, best }`               |
| GET    | `/where` | —                             | `{ country }`, a two-letter code or `null` |

`/where` lets the game pick its language. Cloudflare works out the country from the
visitor's IP address, and the Worker stores nothing.

Stores one key per player (`s2:<id>` in season 2), keeping only their personal best. Player
ids are random strings the game generates and keeps in the browser; no accounts,
no personal data.

Guards: names capped at 14 characters with control characters stripped, scores
must be 1–5000, ids must be 8–32 lowercase alphanumerics, and posts are limited
to 30 per IP per minute.

## Honest limitation

Scores are posted by the browser, so anyone who opens developer tools can post a
score they did not earn. There is no way around that without accounts and
server-side verification. For a game among friends it is not worth the
complexity — but don't treat the board as tamper-proof.

## Starting a fresh board

Raise `SEASON` by one in both `worker.js` and `index.html`. Run `wrangler deploy`
first, then push the game. The board starts empty and every player's best score
starts from zero, while their names are kept. Earlier scores stay in storage under
their old keys and no longer show.

## Removing someone

```bash
wrangler kv key list --binding SCORES --remote          # find the s2:<id> key
wrangler kv key delete --binding SCORES --remote "s2:<id>"
```
