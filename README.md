# Campus Gig

A simple HTML/CSS web app for **Daystar University** students to showcase and exchange soft and hard skills — hairdressing for poster making, tutoring for photography, and more. No cash needed; skill-for-skill.

## Features

- **Hero section** — intro with a skill-swap demo card and quick stats
- **Browse Gigs** — grid of skill cards with category filters (All, Beauty, Creative, Tech, Academic, Soft Skills)
- **How It Works** — 3-step flow: list a skill → find a match → exchange
- **Post a Gig** — form to submit name, Daystar email, skill offered, category, skill wanted, and description
- **Responsive design** — works on desktop, tablet, and mobile

## Files

| File         | Purpose                                      |
| ------------ | -------------------------------------------- |
| `index.html` | Page structure, content, and small script    |
| `styles.css` | All styling, layout, and responsive rules    |

## How to Run

No build step or server required.

1. Open the `campus-gig` folder
2. Double-click `index.html` (or drag it into any browser)

Optionally, serve it locally:

```bash
npx serve .
# or
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## How It Works (App Flow)

1. **List Your Skill** — a student posts what they can do (e.g. hairdressing) and what they want in return (e.g. poster making)
2. **Find a Match** — others browse and filter gigs by category
3. **Exchange Skills** — both students agree on a time on campus and swap skills

## Page Sections

1. **Navbar** — sticky header with logo and links
2. **Hero** — headline, CTAs, stats, and swap demo
3. **Browse Skills** — filter chips + gig cards
4. **How It Works** — three numbered steps
5. **Post a Gig** — tips + form
6. **Footer** — links and credit

## Customization

### Colors (in `styles.css`)

```css
--purple: #5b2d91;        /* primary brand */
--purple-dark: #3f1d6b;   /* hover / footer */
--purple-soft: #f3ecfb;   /* light backgrounds */
--gold: #f5b942;          /* accents */
```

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

## Tech Stack

- HTML5
- CSS3 (custom properties, Flexbox, Grid, media queries)
- Vanilla JavaScript (category filtering, form submit alert)

## Notes

- The form is front-end only; it shows a confirmation alert and resets. Connect a backend or service (e.g. Formspree, Google Forms) to store submissions.
- Replace placeholder student names and stats with real data when deploying.
