# Campus Gig

A full-stack web app for **Daystar University** students to showcase and exchange soft and hard skills — hairdressing for poster making, tutoring for photography, and more. No cash needed; skill-for-skill.

## Features

- **Hero section** — intro with a skill-swap demo card and quick stats
- **Browse Gigs** — grid of skill cards with category filters (All, Beauty, Creative, Tech, Academic, Soft Skills)
- **How It Works** — 3-step flow: list a skill → find a match → exchange
- **Post a Gig** — form saves gigs to the backend (name, Daystar email, WhatsApp number, skill offered, category, skill wanted, description)
- **Request Exchange popup** — clicking the button on any gig opens a card where you enter your skillset; it opens WhatsApp with a pre-filled message to that student's number (separate from the gig pool — nothing is saved)
- **Persisted storage** — posted gigs are stored in SQLite and loaded on every visit
- **Responsive design** — works on desktop, tablet, and mobile

## Files

| File            | Purpose                                        |
| --------------- | ---------------------------------------------- |
| `index.html`    | Page structure, content, and client script     |
| `styles.css`    | All styling, layout, and responsive rules      |
| `server.js`     | Node HTTP server: static files + REST API + SQLite |
| `data/gigs.db`  | SQLite database (created automatically)        |
| `render.yaml`   | Render deploy configuration                    |
| `_redirects`    | Netlify proxy for `/api/*` (only if using Netlify frontend) |
| `.gitignore`    | Excludes database files from Git               |

## How to Run Locally

Requires **Node.js 22+** (the server uses the built-in `node:sqlite` module — no `npm install` needed).

```bash
node server.js
```

Then open http://localhost:3000

> Note: run the server instead of opening `index.html` directly — the form needs the API to save gigs.

## API

| Method | Endpoint     | Description                          |
| ------ | ------------ | ------------------------------------ |
| GET    | `/api/gigs`  | List all gigs (newest first)         |
| POST   | `/api/gigs`  | Create a gig                         |
| GET    | `/health`    | Health check (used by Render)        |

POST body:

```json
{
  "name": "Wanjiku K.",
  "email": "you@daystar.ac.ke",
  "phone": "254712345678",
  "skill": "Hairdressing",
  "category": "Beauty",
  "want": "Poster Making",
  "description": "Box braids and event styling, free on weekends"
}
```

Required fields: `name`, `email`, `phone`, `skill`, `category`, `want`. `description` is optional. `phone` is normalized to digits only and used for WhatsApp (`wa.me`) links.

## Deployment (Render)

The server serves both the website and the API, so a single Render service hosts everything.

1. Push the repo to GitHub (`mkaiwawi1/campusgigs`)
2. On [Render](https://dashboard.render.com): **New + → Web Service** → connect the repo
3. Settings (auto-detected from `render.yaml`):
   - **Build command:** leave empty — or `echo "no build needed"` if the field is required
   - **Start command:** `node server.js`
4. Deploy — the app is live at `https://<name>.onrender.com`

### Alternative: Netlify frontend + Render backend

If hosting the site on Netlify instead, `_redirects` proxies `/api/*` to `https://campus-gig-api.onrender.com/api/*`. Deploy the site files (`index.html`, `styles.css`, `_redirects`) to Netlify, and set your Render service name to `campus-gig-api` (or edit `_redirects` to match). CORS for the Netlify origin is already allowed in `server.js`.

### Render free-tier caveats

- Service **sleeps** after ~15 min idle; first request takes ~30s to wake it
- SQLite data is stored on an **ephemeral disk** — gigs reset on restart/redeploy
- For persistent data, switch to a hosted database (e.g. Turso, Postgres)

## How It Works (App Flow)

1. **List Your Skill** — a student posts what they can do (e.g. hairdressing) and what they want in return (e.g. poster making)
2. **Find a Match** — others browse and filter gigs by category
3. **Exchange Skills** — both students agree on a time on campus and swap skills

## Page Sections

1. **Navbar** — sticky header with logo and links
2. **Hero** — headline, CTAs, stats, and swap demo
3. **Browse Skills** — filter chips + gig cards (sample cards + gigs loaded from the API)
4. **How It Works** — three numbered steps
5. **Post a Gig** — tips + form (submits to the API)
6. **Footer** — links and credit

## Customization

### Colors (in `styles.css`)

```css
--purple: #5b2d91;        /* primary brand */
--purple-dark: #3f1d6b;   /* hover / footer */
--purple-soft: #f3ecfb;   /* light backgrounds */
--gold: #f5b942;          /* accents */
```

### Allowed Origins (in `server.js`)

```js
const ALLOWED_ORIGINS = [
  "https://remarkable-froyo-4bd0db.netlify.app",
  ...
];
```

Add your frontend URL here if you host the site separately from the API.

### Add a Gig Card

Copy an existing `<article class="gig-card">` block in `index.html` and edit:

- `data-category` — must match a filter (`beauty`, `creative`, `tech`, `academic`, `soft`)
- emoji, title, description, owner, and badge (skill wanted)

### Add a Filter

1. Add a chip in the `.filters` div:
   ```html
   <button class="chip" data-filter="music">Music</button>
   ```
2. Set matching `data-category="music"` on gig cards
3. Add the category to `categoryMap` in `index.html` so API-posted gigs map correctly

## Tech Stack

- **Frontend:** HTML5, CSS3 (custom properties, Flexbox, Grid, media queries), vanilla JavaScript
- **Backend:** Node.js (built-in `node:http` and `node:sqlite`) — zero dependencies
- **Database:** SQLite (`data/gigs.db`)
- **Hosting:** Render (backend + frontend), optional Netlify frontend

## Notes

- "Request Exchange" on API-posted gigs opens an email to the poster
- Replace placeholder student names and stats with real data when deploying
