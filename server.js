const http = require("http");
const fs = require("fs");
const path = require("path");
const { DatabaseSync } = require("node:sqlite");

const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const DB_PATH = path.join(ROOT, "data", "gigs.db");

fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new DatabaseSync(DB_PATH);
db.exec(`
  CREATE TABLE IF NOT EXISTS gigs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    skill TEXT NOT NULL,
    category TEXT NOT NULL,
    want TEXT NOT NULL,
    description TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now'))
  )
`);

const hasPhone = db
  .prepare("PRAGMA table_info(gigs)")
  .all()
  .some((col) => col.name === "phone");
if (!hasPhone) {
  db.exec("ALTER TABLE gigs ADD COLUMN phone TEXT NOT NULL DEFAULT ''");
}

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

const ALLOWED_ORIGINS = [
  "https://remarkable-froyo-4bd0db.netlify.app",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
];

function corsHeaders(req) {
  const origin = req.headers.origin;
  return {
    "Access-Control-Allow-Origin": ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0],
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };
}

function sendJSON(req, res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    ...corsHeaders(req),
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 1e6) {
        reject(new Error("Payload too large"));
        req.destroy();
      }
    });
    req.on("end", () => resolve(raw));
    req.on("error", reject);
  });
}

function serveStatic(res, urlPath) {
  const rel = urlPath === "/" ? "index.html" : urlPath.replace(/^\/+/, "");
  const filePath = path.normalize(path.join(ROOT, rel));

  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("Not found");
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
    res.end(data);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const pathname = url.pathname;

  if (req.method === "OPTIONS") {
    res.writeHead(204, corsHeaders(req));
    return res.end();
  }

  if (pathname === "/health") {
    return sendJSON(req, res, 200, { status: "ok" });
  }

  if (pathname === "/api/gigs" && req.method === "GET") {
    const rows = db.prepare("SELECT * FROM gigs ORDER BY id DESC").all();
    return sendJSON(req, res, 200, { gigs: rows });
  }

  if (pathname === "/api/gigs" && req.method === "POST") {
    try {
      const raw = await readBody(req);
      const body = JSON.parse(raw || "{}");
      const { name, email, skill, category, want, description, phone } = body;
      const phoneDigits = String(phone || "").replace(/\D/g, "");

      if (!name || !email || !skill || !category || !want || !phoneDigits) {
        return sendJSON(req, res, 400, {
          error: "name, email, phone, skill, category and want are required",
        });
      }

      const result = db
        .prepare(
          `INSERT INTO gigs (name, email, phone, skill, category, want, description)
           VALUES (?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          String(name).trim(),
          String(email).trim(),
          phoneDigits,
          String(skill).trim(),
          String(category).trim(),
          String(want).trim(),
          String(description || "").trim()
        );

      const gig = db
        .prepare("SELECT * FROM gigs WHERE id = ?")
        .get(result.lastInsertRowid);

      return sendJSON(req, res, 201, { gig });
    } catch (err) {
      return sendJSON(req, res, 500, { error: err.message || "Server error" });
    }
  }

  if (pathname.startsWith("/api/")) {
    return sendJSON(req, res, 404, { error: "Not found" });
  }

  if (req.method === "GET") {
    return serveStatic(res, pathname);
  }

  res.writeHead(405);
  res.end("Method not allowed");
});

server.listen(PORT, () => {
  console.log(`Campus Gig running at http://localhost:${PORT}`);
});
