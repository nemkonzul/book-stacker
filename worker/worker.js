/**
 * Leaderboard for "Night shift at the library".
 * Cloudflare Worker + KV. Three endpoints:
 *   GET  /board   -> { board: [ { name, score }, ... ] }   top 10, highest first
 *   POST /score   -> { ok: true, best }                    body: { id, name, score, season }
 *   GET  /where   -> { country: "HU" }                     visitor's country, or null
 *
 * Needs one KV namespace bound as SCORES.
 * Optional var ALLOW_ORIGIN: your exact site origin, e.g. https://you.github.io
 * (defaults to "*", which lets any site read and post).
 */

const TOP = 10;
const MAX_SCORE = 5000;      // refuse impossible scores outright
const MAX_NAME = 14;
// The board shows this season only. Raise it here and in index.html for a fresh
// board; earlier scores stay in storage under their own keys ("s:", "s2:", ...).
const SEASON = 2;
const PREFIX = "s" + SEASON + ":";
const RATE_PER_MIN = 30;     // posts per IP per minute

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const cors = {
      "Access-Control-Allow-Origin": env.ALLOW_ORIGIN || "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
    };

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });

    if (url.pathname === "/board" && request.method === "GET") {
      const list = await env.SCORES.list({ prefix: PREFIX, limit: 1000 });
      const board = list.keys
        .map((k) => ({
          name: (k.metadata && k.metadata.n) || "Anonymous",
          score: Math.floor((k.metadata && k.metadata.s) || 0),
        }))
        .filter((r) => r.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, TOP);
      return json({ board }, cors);
    }

    // Country only, worked out by Cloudflare from the IP address. Nothing is stored.
    if (url.pathname === "/where" && request.method === "GET") {
      const country = (request.cf && request.cf.country) || null;
      return json({ country }, { ...cors, "Cache-Control": "no-store" });
    }

    if (url.pathname === "/score" && request.method === "POST") {
      const ip = request.headers.get("CF-Connecting-IP") || "anon";
      const rk = "rl:" + ip;
      const hits = parseInt((await env.SCORES.get(rk)) || "0", 10);
      if (hits >= RATE_PER_MIN) return json({ error: "Too many posts, wait a minute." }, cors, 429);
      await env.SCORES.put(rk, String(hits + 1), { expirationTtl: 60 });

      let body;
      try { body = await request.json(); }
      catch (e) { return json({ error: "Expected JSON." }, cors, 400); }

      const id = String(body.id || "");
      if (!/^[a-z0-9]{8,32}$/.test(id)) return json({ error: "Bad player id." }, cors, 400);

      const name =
        String(body.name || "")
          .replace(/[\u0000-\u001f\u007f-\u009f]/g, "")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, MAX_NAME) || "Anonymous";

      const score = Math.floor(Number(body.score));
      if (!Number.isFinite(score) || score < 1 || score > MAX_SCORE)
        return json({ error: "Bad score." }, cors, 400);

      // pages from an earlier season may still be open: file their scores with the old ones
      const key = (body.season === SEASON ? PREFIX : "s:") + id;
      const cur = await env.SCORES.getWithMetadata(key);
      const prev = Math.floor((cur && cur.metadata && cur.metadata.s) || 0);

      // only ever write a personal best, and only when it changed
      if (score > prev) await env.SCORES.put(key, "1", { metadata: { n: name, s: score } });
      else if (name !== (cur && cur.metadata && cur.metadata.n) && prev > 0)
        await env.SCORES.put(key, "1", { metadata: { n: name, s: prev } });

      return json({ ok: true, best: Math.max(prev, score) }, cors);
    }

    return json({ error: "Not found." }, cors, 404);
  },
};

function json(obj, cors, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { ...cors, "Content-Type": "application/json; charset=utf-8" },
  });
}
