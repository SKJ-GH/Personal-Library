# Personal Library Catalog (PWA)

A minimalist, offline-ready Progressive Web App (PWA) for organizing a personal book collection and novel series. Hosted as a static site on **GitHub Pages** and backed live by **Google Sheets**—so new books and reading progress sync automatically without redeploying the app.

## Features

- **Two Dedicated Views:** Switch between **Library** (standalone books & classics organized by shelf) and **Novels** (multi-book series ordered by reading sequence) via a fixed bottom tab bar.
- **Native iOS-Style Top Bar:** Slim top utility bar for sync status, version history, manual sync, and Dark Mode, paired with a full-width large serif page heading cleanly cleared below the iOS status bar.
- **Slim Book Spine Layout:** Color-coded left spines highlight **Penguin Top 100 Classics** (green), **Recent** additions (gold), and **Standard** titles (neutral) at a glance.
- **Reading Progress Tracking:** Completed books soften in contrast with a right-aligned bookmark ribbon icon, paired with shelf/series read tallies, hairline progress bars, and a live read counter in the stats bar.
- **Instant Search & Stackable Filters:** Full-width search across titles, authors, and shelves/series, plus **Top 100 Only**, **Recent**, and **Expand All / Collapse All** controls.
- **Dark Mode & Mobile-First Design:** Warm light and charcoal dark themes that follow system appearance with a manual header toggle, tuned for one-handed mobile browsing.
- **Built-in Version History:** Tap the version badge in the top utility bar to view the in-app changelog anytime.
- **Offline Support:** Uses a Service Worker (`sw.js`) for the app shell and `localStorage` caching for catalog data so the library stays browsable without an internet connection.

## Library Organization Rules

- **Shelves:** Concise two-word labels (*British Classics*, *World Classics*, *Mystery & Adventure*, *Self-Improvement*, *History & Biography*, *Religion & Faith*), alphabetized by author's last name within each shelf.
- **Special Merging:** Philosophical fables (*The Alchemist*, *Jonathan Livingston Seagull*) are grouped under *Self-Improvement*.
- **Top 100 Tracking:** Cross-referenced against the [Penguin 100 Must-Read Classic Books](https://www.penguin.co.uk/discover/articles/100-must-read-classic-books) list.
- **Novel Series:** Tracked separately in reading order (`Book #`) under each series name.

## How It Works

The app separates the **UI** (hosted once on GitHub Pages) from the **data** (stored in a Google Sheet with two tabs: `Catalog` and `Novels`). Whenever the app opens—or when tapping **↻ Sync**—it fetches fresh CSV exports directly from Google Sheets.

### Google Sheet Schema

**`Catalog` tab**
| Column | Description |
| :--- | :--- |
| `Shelf` | Two-word shelf category |
| `Book Name` | Book title |
| `Author` | Author name |
| `Top 100` | `Yes` / `No` (Penguin 100 Must-Read Classics) |
| `Top 100 Rank` | Rank number (if applicable) |
| `Revision` | Integer batch number used by the **Recent** filter |
| `Read` | `Yes` / `No` reading status |

**`Novels` tab**
| Column | Description |
| :--- | :--- |
| `Series` | Series name |
| `Book #` | Reading order number |
| `Book Name` | Book title |
| `Author` | Author name |
| `Revision` | Integer batch number used by the **Recent** filter |
| `Read` | `Yes` / `No` reading status |

## Project Files

- `index.html` — Single-file PWA interface, styles, and Google Sheets CSV sync logic
- `manifest.json` — Web App Manifest for standalone home-screen installation
- `sw.js` — Service Worker for offline caching and network-first data fetching
- `icon-192.png` / `icon-512.png` — Home-screen app icons
- `features/` — Cucumber scenarios and Playwright support for deterministic browser UI checks

## UI Tests

Install dependencies and the Chromium browser once, then run the Cucumber/Playwright suite:

```sh
npm ci
npx playwright install chromium
npm run test:e2e
```

The run writes a detailed HTML report to `reports/cucumber-report.html`, including each
scenario and its passed/failed status. In GitHub Actions, download the `cucumber-ui-report`
artifact from the workflow run to view it.

The browser suite serves the app locally and stubs Google Sheets with fixture catalogs, so it
does not need network access or modify live data. Scenarios cover catalog summaries, search,
filters and their combinations, shelf/series navigation and expansion, reading order, theme
persistence, version history, offline sync fallback, and mobile/desktop viewport layout.
`npm run check` runs both the existing Node.js unit tests and the browser UI suite. CI installs
Chromium and runs both suites on pushes and pull requests.

## Version History

### v1.5 — iOS Top Utility Bar & Safe-Area Polish
- Moved sync status, version badge, Sync button, and Dark Mode toggle into a slim native iOS top utility bar with improved Dynamic Island / status bar clearance.
- Placed **Personal Library** and **Novel Series** as dedicated full-width large serif headings below the utility bar so titles are never clipped.

### v1.4 — Read Status, Progress Tracking & Version History
- Added `Read` (`Yes`/`No`) sync support with softened completed rows and a dedicated right-aligned bookmark ribbon icon.
- Added shelf/series read tallies, hairline progress bars, a bold read count inside the Total Books card, and a tappable version badge on the sync line; removed Top 100 rank pills from rows for a cleaner layout.

### v1.3 — Bottom Navigation & Book Spine Redesign
- Moved **Library | Novels** to a frosted-glass bottom tab bar and added informative subtitles to collapsed shelves and series.
- Replaced table rows with the Slim Book Spine list for both Library and Novels.

### v1.2 — Novels Section & Dark Mode
- Added a separate **Novels** view backed by a second Google Sheet tab, grouped by series and sorted by `Book #`.
- Replaced the settings icon with a system-aware **Dark Mode** toggle and tightened spacing with shelves collapsed by default.

### v1.1 — Revision Tracking & Two-Row Controls
- Added `Revision` column support and a **Recent** filter to view only the latest batch of added books.
- Moved the search bar to a full-width top row with **Top 100 Only**, **Recent**, and **Expand All** on the second row.

### v1.0 — Initial Standalone PWA
- Launched standalone installable PWA on GitHub Pages with live Google Sheets CSV sync, offline caching, expandable shelves, search, and Penguin Top 100 tracking.
