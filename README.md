# Café Sidi Bouhdid — La Carte

> An interactive, French-language menu for **Café Sidi Bouhdid**, presented as a navy leather menu book with a gold-foil logo. It opens with a 3D page turn to reveal every category, item and price from the café's printed menu.

![Café Sidi Bouhdid — cover](assets/og-cover.jpg)

---

## Table of Contents

1. [Overview](#overview)
2. [Project Objectives](#project-objectives)
3. [Features](#features)
4. [Technologies Used](#technologies-used)
5. [UI/UX Design](#uiux-design)
6. [Project Architecture](#project-architecture)
7. [Installation](#installation)
8. [Getting Started](#getting-started)
9. [Project Structure](#project-structure)
10. [Configuration](#configuration)
11. [Screenshots & Preview](#screenshots--preview)
12. [Video Presentation](#video-presentation)
13. [Performance & Optimization](#performance--optimization)
14. [Responsive Design](#responsive-design)
15. [Security](#security)
16. [Future Improvements](#future-improvements)
17. [Author](#author)
18. [License](#license)

---

## Overview

The site opens on a **closed menu book**: a navy leather cover with the Café Sidi Bouhdid logo in gold foil. Clicking the cover, or the *Ouvrir la carte* button, swings the cover open on its spine and reveals the menu.

The book has **10 pages**:

| Page | Content |
|---|---|
| 1 | *La Carte* — the table of contents |
| 2 | Boissons chaudes (with Suppléments and the cafés) |
| 3 | Boissons Froides · Jus |
| 4 | Croissants · Glaces |
| 5 | Salade de fruits de saisons · Gâteaux |
| 6 | Paninis |
| 7 | Pizzas · Chicha |
| 8 | Crêpes sucrées |
| 9 | Crêpes salées |
| 10 | Petit Déjeuner |

**Faithful to the printed menu:**
- Every item, description and price is transcribed from the café's printed menu, with prices written exactly as printed (e.g. `1.800`, `11.900`).
- The pages reproduce the printed menu's look: white Times-style serif on royal blue, bold italic category titles, prices in one column, with a food photo beside or below each category, placed as in the original.

The whole site is in **French only**, with no Arabic text. It is fully **static**: open `index.html` and it runs, with no server, build step or package manager.

---

## Project Objectives

- **Bring the printed menu online, faithfully.** The same categories, items, descriptions and prices, in the same visual style, with appetizing product photography.
- **Create a memorable first impression.** A closed book with an elegant logo that opens with a smooth, premium animation.
- **Make the menu easy to browse on any device.** Two-page spreads on large screens, one page at a time on phones.
- **Stay lightweight and portable.** Plain HTML5, CSS3 and vanilla JavaScript, with no frameworks and no Node.js toolchain.

---

## Features

### Closed book & cover
- **Cover:** navy leather with a gold-foil logo, a double gold frame with eight-point stars on each corner, and a slow light sweep across the foil.
- **Hover:** the cover lifts slightly on its spine, hinting that it opens.
- **Ways to open:** click the cover, press *Ouvrir la carte*, press → / PageDown, or swipe left on the cover on touch screens.

### Opening & closing animations
- **Opening:** the cover rotates 180° on its spine while the book slides to the centre. The inside cover fades into the table of contents.
- **Closing:** the *Fermer* button, Esc, or ← on the first page turns the pages back to the beginning, then swings the cover shut.
- **Reduced motion:** all animations are disabled when the visitor's system asks for reduced motion.

### Navigation inside the menu
- **Contents:** an interactive table of contents with dotted leaders and page numbers; each entry jumps to its page.
- **Turning pages:** animated page turns, dragging a page by its corner (desktop), or swiping (touch).
- **Controls:** previous / next buttons, a *Sommaire* button, and a live page counter (*Pages 3–4 sur 10*).
- **Keyboard:** ← → PageUp PageDown Home End Esc.
- **Direct links:** `index.html#pizzas` or `#crepes-salees` opens the book straight at that page.

### Menu content
- **13 categories:** Boissons chaudes, Boissons Froides, Jus, Croissants, Glaces, Salade de fruits de saisons, Gâteaux, Paninis, Pizzas, Chicha, Crêpes sucrées, Crêpes salées and Petit Déjeuner.
- **Item details:** descriptions where the printed menu has them, such as pizza ingredients, ice-cream scoops and breakfast contents.
- **Photos:** 28 original AI-generated, photorealistic product shots (one per menu photo), cut out on transparency and placed beside or below their categories as in the printed menu.

---

## Technologies Used

| Category | Technology | Notes |
|---|---|---|
| Markup | **HTML5** | Semantic sections, inline SVG logo symbols, JSON-LD (`CafeOrCoffeeShop` + `Menu`) |
| Styling | **CSS3** | 3D transforms, `backface-visibility`, Grid, Flexbox, custom properties |
| Logic | **Vanilla JavaScript (ES2020+)** | Classic `defer` scripts sharing a `window.CSB` namespace |
| Icons | **[Lucide](https://lucide.dev/) v1.57.0** | Bundled locally in `libraries/lucide.min.js` |
| Typography | **Times New Roman** (system) · **Instrument Serif Italic** | The printed menu's typeface for the menu text; Instrument Serif (self-hosted) for the logo |

No frameworks, CSS libraries, Node.js, npm or build tools are used.

---

## UI/UX Design

- **Palette:**
  - the printed menu's royal blue (`#0d479f`) for the pages;
  - deep navy leather for the cover;
  - gold foil for the brand.
  The colours echo the blue-and-white identity of Sidi Bou Said.
- **Logo:** a horseshoe-arch doorway (a nod to traditional Tunisian doors, with stud dots and an eight-point star) framing a steaming coffee cup. Below it sit *Café* in a refined italic and *SIDI BOUHDID* in spaced serif capitals. The logo is built from SVG symbols and reused on the cover, the contents page, the last page and the favicon.
- **Faithful menu pages:** white serif text, bold italic category titles, prices in one column, and the product photos beside the items. There are no Arabic columns.
- **Details:**
  - a fine inner frame and a page number on each page;
  - spine shading and a soft paper-turn shadow;
  - a subtle eight-point-star pattern on the background.
- **Accessibility:**
  - a skip link, focus styles and full keyboard support;
  - labelled controls in French;
  - pages that aren't visible, and the whole book while it is closed, are marked `inert`;
  - `prefers-reduced-motion` support.
- **Without JavaScript:** the cover and all menu pages display as one readable vertical list.

---

## Project Architecture

All menu content is written directly in `index.html`, which helps search engines and works without JavaScript. Two small scripts add the interactive book:

```
index.html                  cover, 10 menu pages, controls, inline SVG logo symbols
 ├─ css/fonts.css           Instrument Serif (logo)
 ├─ css/base.css            tokens, background, layout, buttons, no-JS fallback
 ├─ css/book.css            book, sheets, page turns, cover & opening animation
 ├─ css/menu.css            menu page typography, prices, photos, contents page
 ├─ js/boot.js              adds the `js` class before first paint
 ├─ libraries/lucide.min.js icons
 ├─ js/book.js              book engine: spread / single-page modes, flips, drag, swipe
 └─ js/main.js              closed ⇄ open states, controls, keyboard, #links
```

- **Classic scripts instead of ES modules,** so the site works when opened straight from the file system (`file://`).
- **Explicit states.** The cover is driven by `data-state` (`closed` / `open`) on `.app`. Every transition is CSS; JavaScript only switches states and times the sequence (turn back to page 1, then close the cover).
- **Layout computed in JavaScript.** `computeLayout()` picks two-page or single-page mode from the viewport and passes page sizes to CSS through `--page-w` and `--page-h`.

---

## Installation

No installation, dependencies or build step are required. Copy the project folder and keep its structure intact.

If the project is in a Git repository:

```bash
git clone <your-repository-url>
cd food-portfolio
```

---

## Getting Started

### Option 1 — Open directly

Double-click **`index.html`**, or from a terminal:

```powershell
# Windows
start index.html
```

```bash
# macOS
open index.html

# Linux
xdg-open index.html
```

### Option 2 — Serve locally (optional)

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

### Deploying

Upload the folder as it is to any static host, such as GitHub Pages, Netlify or shared hosting.

---

## Project Structure

```
food-portfolio/
├── index.html                    # Cover, 10 menu pages, controls, SVG logo symbols
├── README.md
├── robots.txt
├── css/
│   ├── fonts.css                 # Instrument Serif Italic (logo)
│   ├── base.css                  # Tokens, background, layout, buttons
│   ├── book.css                  # Book, page turns, cover and its animation
│   └── menu.css                  # Menu typography, prices, photos, contents page
├── js/
│   ├── boot.js                   # Enables the interactive layout before first paint
│   ├── book.js                   # Book engine (spreads, single pages, flips, drag, swipe)
│   └── main.js                   # Open / close sequence, controls, keyboard, links
├── assets/
│   ├── og-cover.jpg              # Social sharing image (1200 × 630)
│   ├── fonts/
│   │   └── InstrumentSerif-Italic.woff2
│   ├── logo/
│   │   ├── logo-cafe-sidi-bouhdid.svg   # Full logo on navy
│   │   ├── emblem.svg                   # Arch + cup emblem
│   │   └── favicon.svg
│   └── menu/
│       └── photos/               # 28 transparent food & drink photos (WebP)
└── libraries/
    └── lucide.min.js             # Lucide icons v1.57.0
```

---

## Configuration

There are no environment variables or configuration files.

| What to change | Where |
|---|---|
| Items, descriptions and prices | The menu pages in `index.html` (each item is `<li class="item">` with `.item__name`, `.item__price` and an optional `.item__desc`) |
| Table of contents | The `.toc` list on the first page of `index.html` |
| Colours | CSS custom properties at the top of `css/base.css` (`--page`, `--leather`, `--gold`, …) |
| Animation speed | `transition` durations in `css/book.css`; keep `COVER_MS` in `js/main.js` in sync with the cover transition |
| Logo | The `#emblem` and `#logo-cover` SVG symbols at the top of `<body>` in `index.html`; standalone copies are in `assets/logo/` |
| Allowed sources (CSP) | The `Content-Security-Policy` `<meta>` tag in `index.html` |

---

## Screenshots & Preview

| Closed menu book |
|---|
| ![Closed menu book](assets/og-cover.jpg) |

The full logo is in [`assets/logo/logo-cafe-sidi-bouhdid.svg`](assets/logo/logo-cafe-sidi-bouhdid.svg).

---

## Video Presentation

No video presentation is included in this repository yet. When one is recorded, add its link or file here.

---

## Performance & Optimization

- **Very light.** About 25 KB of JavaScript and 29 KB of CSS from the site itself, plus 40 KB of HTML. The only library is Lucide (icons).
- **Images:** 28 transparent WebP photos (about 0.5 MB in total), lazy-loaded and declaring their sizes to avoid layout shifts.
- **One web font.** The single self-hosted `.woff2` for the logo uses `font-display: swap`. The menu text uses the system Times New Roman, so it needs no download.
- **GPU-friendly animations.** Page turns and the cover use CSS 3D transforms and opacity only.
- **No layout jump on load.** Transitions are suspended during the first layout, so the book appears directly in its closed position.

---

## Responsive Design

| Viewport | Layout |
|---|---|
| **Wide screens** (≥ 860 px wide with enough height) | The closed cover is centred. When opened, the book slides into a two-page spread with draggable corners. |
| **Tablets & phones** | A full-width cover. When opened, the cover swings away and the menu shows one page at a time; swipe to turn. |

- **Text scaling:** text size follows both the page width and the page height, so every page fits without scrolling on common desktop, laptop and phone sizes.
- **Layout width:** measurements use `document.documentElement.clientWidth/Height` for reliable sizes on mobile browsers.
- **Notched screens:** the page uses `viewport-fit=cover` and dynamic viewport units (`100dvh`).

---

## Security

- **Content-Security-Policy** (meta tag):
  - only the site's own scripts, styles, fonts and images (plus `data:` images used for decorative patterns);
  - no inline scripts;
  - `connect-src 'none'`, `object-src 'none'`, `base-uri 'none'` and `form-action 'none'`.
- **No user input.** There are no forms, and dynamic text is written with `textContent`.
- **No tracking or cookies.** The site stores nothing in the browser.

> Headers such as HSTS or `frame-ancestors` cannot be set from a page. Configure them on your hosting provider when deploying.

---

## Future Improvements

- Add a video walkthrough of the opening animation.
- Move the menu content into a single data file and generate the pages from it.
- Add the café's address, opening hours and contact details once they are provided.
- Offer a print-friendly version of the menu.

---

## Author

**Dhia Eddine Saied** — Full-Stack Developer and UI/UX Designer

- ✉️ [dhiasaied733@gmail.com](mailto:dhiasaied733@gmail.com)

---

## License

No license file is included in this project. Unless the author states otherwise, all rights to the site's code and design are reserved. The menu content and prices belong to Café Sidi Bouhdid. The product photos were generated with Magnific for this site.

Third-party components keep their own licenses:

| Component | License |
|---|---|
| Lucide | ISC |
| Instrument Serif | SIL Open Font License 1.1 |
