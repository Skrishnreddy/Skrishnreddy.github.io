# skrishnreddy.github.io

Personal portfolio of Saikrishna G, DevSecOps & Cloud Engineer. Live at **https://skrishnreddy.github.io/**.

Hand-written static site: HTML, CSS and a small amount of vanilla JavaScript. No framework, no build step, no trackers.

| Path | What it is |
|---|---|
| `index.html` | The site |
| `assets/css/site.css` | Styles (dark and light themes) |
| `assets/js/main.js` | Theme toggle, active nav, reveal, live GitHub repositories |
| `cv/Saikrishna-G-CV.pdf` | Downloadable CV |
| `build/` | Sources for the CV PDF, social image and touch icon; `stamp-assets.sh` cache-busts CSS/JS URLs (run before committing asset changes) |

## Rebuild the CV PDF and social image

```bash
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
"$CHROME" --headless=new --no-pdf-header-footer --virtual-time-budget=5000 \
  --print-to-pdf=cv/Saikrishna-G-CV.pdf "file://$PWD/build/cv.html"
"$CHROME" --headless=new --hide-scrollbars --window-size=1200,630 --virtual-time-budget=5000 \
  --screenshot=assets/og.png "file://$PWD/build/og.html"
```

## Run locally

```bash
python3 -m http.server 8765
```
