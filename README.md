# Size-Right PDF

A free, static, browser-only PDF toolkit for compressing PDFs under exact KB/MB limits, merging, splitting, organizing, rotating, watermarking, cropping, flattening, and converting PDFs. Built with plain HTML, CSS, and JavaScript—no build step required.

## Privacy First

All PDF rendering, JPEG compression, page manipulation, and merging happen locally inside the user's browser using:
- `pdf.js` (`2.16.105`, loaded with `disableWorker: true` and `pdf.worker.min.js`)
- `pdf-lib` (`1.17.1`)

Files never leave the user's device.

## Folder Structure

```text
├── index.html                        # English homepage (category filter pills + 15-tool grid)
├── favicon.svg
├── robots.txt
├── sitemap.xml
├── css/
│   └── styles.css                    # Mobile-first light/dark stylesheet
├── js/
│   └── pdf-tools.js                  # Shared browser PDF processing & UI script
├── compress-pdf/index.html           # Custom target-size Compress PDF page
├── compress-pdf-to-100kb/index.html  # Pre-filled 100 KB SEO page
├── compress-pdf-to-200kb/index.html  # Pre-filled 200 KB SEO page
├── compress-pdf-to-500kb/index.html  # Pre-filled 500 KB SEO page
├── compress-pdf-to-1mb/index.html    # Pre-filled 1024 KB (1 MB) SEO page
├── merge-pdf/index.html              # Merge PDFs page
├── split-pdf/index.html              # Split / Extract PDF pages page
├── organize-pdf/index.html           # Reorder & delete PDF pages visually
├── rotate-pdf/index.html             # Rotate PDF pages page
├── pdf-to-jpg/index.html             # Export PDF pages as JPG images
├── jpg-to-pdf/index.html             # Combine JPG/PNG images into a PDF
├── page-numbers/index.html           # Add page numbers to PDF
├── watermark-pdf/index.html          # Add custom text watermark to PDF
├── crop-pdf/index.html               # Trim PDF page margins
├── flatten-pdf/index.html            # Flatten forms & annotations into static pages
├── about/index.html
├── contact/index.html
├── privacy-policy/index.html
├── terms/index.html
└── hi/                               # Hindi localized homepage, preset & legal pages
    ├── index.html
    ├── compress-pdf-to-100kb/index.html
    ├── compress-pdf-to-200kb/index.html
    ├── compress-pdf-to-500kb/index.html
    ├── compress-pdf-to-1mb/index.html
    ├── merge-pdf/index.html
    ├── about/index.html
    ├── contact/index.html
    ├── privacy-policy/index.html
    └── terms/index.html
```

## Before Deploying

Update the placeholder domain `https://ilovepdf.services` in:
- `<link rel="canonical">`, `<link rel="alternate" hreflang="...">`, and `og:url` tags inside the HTML files
- `sitemap.xml`
- `robots.txt`

Update `hello@sizerightpdf.com` in `contact/index.html`, `hi/contact/index.html`, and `js/pdf-tools.js` to your own support email address.

### Enabling Future Ad Units

Every tool page contains a hidden `.ad-slot` container (e.g. `<div class="ad-slot" id="ad-slot-100kb" data-ad-enabled="false" aria-hidden="true" hidden></div>`). To enable an ad slot later, remove `hidden` and `aria-hidden="true"` and insert your ad script inside that container.

## Test Locally

Because the site uses plain HTML, CSS, and JS with root-relative paths (`/`), run any static HTTP server from the project root:

```bash
# Option 1: Python 3
python3 -m http.server 8080

# Option 2: Node.js
npx serve . -l 8080
```

Then open `http://localhost:8080/` in your browser.

## Deploy for Free

### Option A: Netlify (Drag-and-Drop or Git)
1. **Drag-and-drop**: Zip or drag the project folder directly into [Netlify Drop](https://app.netlify.com/drop).
2. **Git deploy**: Push to GitHub, connect the repo in Netlify, leave **Build command** empty, and set **Publish directory** to `.` (or `/`).

### Option B: GitHub Pages
1. Create a new GitHub repository and push these files to the `main` branch.
2. Open **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, choose `main` and `/ (root)`, then save.
4. Note: If deploying to a project subpath (`https://<user>.github.io/<repo>/`) instead of a custom domain or `<user>.github.io` root repo, update root-relative `/...` links to include `/<repo>/` or attach a custom domain.

### Option C: Vercel
1. Push the folder to GitHub or run `npx vercel` inside the folder.
2. Select **Other** framework preset, leave build command empty, and set output directory to `.`.
