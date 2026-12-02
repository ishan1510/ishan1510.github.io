# ishandeshpande.com: homepage redesign (proof of concept)

A hand-coded, single-page homepage in a classic, Apple-inspired style: black, greys and white, with blue used only for links and buttons. The About statement brightens word by word as you scroll; everything else stays still.

No frameworks and no build step. It's plain HTML, CSS and JavaScript.

```
index.html          page structure (you rarely need to touch this)
content.json        ALL text, links, certificates, photos and posts
css/style.css       design: colours, type, layout
js/main.js          reads content.json and fills the page
assets/photos/      gallery photos
assets/badges/      optional certificate badge images
assets/img/         favicon, profile photo (shown as a circle above your name)
```

## Run it locally

The page loads `content.json` with `fetch`, so opening `index.html` by double-clicking won't work. Serve the folder instead:

```bash
cd ishan-site
python -m http.server 8000
# open http://localhost:8000
```

## Put it on GitHub Pages

1. Create a new repository on GitHub, for example `portfolio`. If you name it `ishan1510.github.io`, the site lives at that address directly.
2. Upload everything in this folder: **Add file → Upload files**, drag the contents in, then commit. Or use git:
   ```bash
   git init
   git add .
   git commit -m "New homepage"
   git branch -M main
   git remote add origin https://github.com/ishan1510/portfolio.git
   git push -u origin main
   ```
3. Go to **Settings → Pages → Build and deployment**. Choose **Deploy from a branch**, then branch `main`, folder `/ (root)`, and save.
4. After a minute the site is live at `https://ishan1510.github.io/portfolio/`.

## Managing media (photos, badges, profile picture)

All media lives in the repo and is listed in `content.json`.

**Add a gallery photo**
1. Resize and compress it first. Aim for about 1600 px on the long side and under 400 KB. [squoosh.app](https://squoosh.app) can export WebP for free.
2. On GitHub, open `assets/photos/` → **Add file → Upload files** → commit.
3. Edit `content.json` (the pencil icon on GitHub) and add an entry under `gallery.items`:
   ```json
   { "src": "assets/photos/sinhagad-sunrise.webp", "alt": "Sunrise over Sinhagad fort", "caption": "Sinhagad, January" }
   ```
4. Delete the `placeholder-*.svg` entries and files once you have real photos. The first photo is shown largest.

**Profile photo**: upload to `assets/img/`, then set `"photo": "assets/img/ishan.webp"` in `profile`.

**Certificate badges**: optional. Upload PNG/SVG badges to `assets/badges/` and set `"badge": "assets/badges/dp-700.png"`. Paste each credential link into `"url"` to make the card clickable. Without a badge, the exam code is shown instead.

**Blog posts**: add entries to `writing.posts`:
```json
{ "title": "Building a gold layer that analysts trust", "url": "https://...", "date": "Nov 2026", "summary": "One line on what it covers." }
```

**Hide a section**: an empty `gallery.items` array or `experience` list hides that section.

GitHub limits: files must be under 100 MB, and a repo should stay under about 1 GB. That's plenty for a few hundred compressed photos. If you later want a large gallery or video, move the media to Cloudinary and put its URLs in `src`. Nothing else changes.

## Editing the design

Colours, fonts and sizes are CSS variables at the top of `css/style.css`. To change the accent, edit `--accent` (links on black) and `--accent-light` (buttons and links on the light section).

The font is the system font, so Apple devices show SF Pro. Other devices fall back to Inter, loaded from Google Fonts.

The scroll effect is skipped when the system's "reduce motion" setting is on.
