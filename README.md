# Subhojit Ghosal — Personal Portfolio & Blogs

Live site: [subhojit-ghosal-iitd.github.io](https://subhojit-ghosal-iitd.github.io/)

A pure static HTML, CSS, and vanilla JavaScript personal website hosted on GitHub Pages (zero frameworks, zero build step), designed in **"The Novel"** literary monograph aesthetic.

---

## Design System

- **Typography:**
  - Cover Page: `DM Serif Display`
  - Section Headings & Drop Caps: `Fraunces`
  - Body Text & Navigation: `Literata`
  - Labels & Inline Code: `IBM Plex Mono`
- **Themes** (persisted across pages via `localStorage`):
  - **Daylight — Oxford Stone & Forest:** `#f6f4ee` paper · `#1d231e` ink · `#22543d` forest green accent
  - **Candlelight — Velvet Night & Champagne:** `#161217` paper · `#ebe4e8` ink · `#d6b892` champagne accent
- **Layout:** Wide Editorial PC (`1120px` content / `1280px` top bar) with responsive tablet (`<= 1024px`) and mobile (`<= 760px`, `<= 420px`) breakpoints.

---

## Project Structure

```text
.
├── index.html                   # Main portfolio (Cover, About, Blogs intro, Resume & Contact)
├── blogs.html                   # Blogs archive shell (renders dynamically from blogs/)
├── blogs/
│   ├── index.json               # Blog manifest (post metadata, order, and tag labels)
│   └── finding-love.html        # Individual essay HTML file
├── quant_resources.html         # Standalone Quant Resources page
├── style.css                    # Shared stylesheet for index.html and blogs.html
├── novel.js                     # Theme persistence, calm header, bookmark ribbon, blog loader & filters
├── your-photo.jpeg              # Author portrait (Chapter I)
├── subhojit-cv.pdf              # Resume PDF linked from Chapter III
├── icon.png                     # Site favicon
├── robots.txt                   # Search engine crawler instructions
├── sitemap.xml                  # XML sitemap for Google, Bing, DuckDuckGo, etc.
└── README.md                    # Project documentation
```

---

## How to Add or Edit a Blog Post

All blog essays live in separate HTML files under `blogs/`, and `blogs.html` fetches and renders them automatically (works identically locally over HTTP and on GitHub Pages).

### Step 1 — Create an HTML file in `blogs/`
Create a new file such as `blogs/my-new-essay.html` with just the body markup of your essay (no `<html>` or `<head>` wrapper needed):

```html
<p class="drop-cap">
  Opening paragraph of your essay. Adding class="drop-cap" gives the first letter a classic book drop cap.
</p>

<h3>Optional Subheading</h3>
<p>
  More paragraphs, <code>inline code</code>, or <a href="https://example.com" target="_blank" rel="noopener noreferrer">links</a>.
</p>

<blockquote>
  "An optional pull-quote."
</blockquote>
```

### Step 2 — Register it in `blogs/index.json`
Add an entry to the `posts` array in `blogs/index.json` (posts appear in the order listed):

```json
{
  "file": "my-new-essay.html",
  "title": "My New Essay",
  "tags": ["life", "math"],
  "excerpt": "A short 1–2 line preview shown before expanding the tile."
}
```

### Adding a New Tag
Just add the tag key and display name to `tagLabels` in `blogs/index.json` (or use any new tag key directly on a post) — the top filter pills and clickable tile tags update automatically, with multi-tag filtering built in.

---

## Common Edits

- **Rotating Cover Subtitles:** Edit the initial text in `index.html` (`#subtitle-rotator`) and the `phrases` array in `novel.js`.
- **About the Author Bio:** Edit the paragraphs inside `#about` in `index.html`.
- **Resume PDF:** Replace `subhojit-cv.pdf` in the repository root.
- **Author Portrait:** Replace `your-photo.jpeg` in the repository root.

---

## Local Preview & Deployment

Because `blogs.html` fetches `./blogs/index.json` and `./blogs/*.html`, preview the site using a local HTTP server (rather than opening `blogs.html` directly via `file://`):

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/` in your browser.

To publish updates live to GitHub Pages:

```bash
git status
git add .
git commit -m "Describe your update"
git push origin main
```
