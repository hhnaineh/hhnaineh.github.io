# Hasan Hnaineh — HR & Administration Portfolio

A static, dependency-free portfolio and online resume. Plain HTML, CSS, and vanilla JavaScript; no build step. Double-click index.html to browse locally, or serve the repository root on GitHub Pages. System fonts keep the pages independent of third-party font services.

## Site map

- index.html: positioning, availability, four career metrics, and bilingual professional summary.
- profile.html: career history, regional footprint, competencies, and credentials.
- projects.html: proven results and active governance architecture case studies.
- lab.html: interactive governance, quality-management, and workforce prototypes. Simulation data is illustrative, not employment results.
- writing.html: articles and a local-only draft composer.
- contact.html: email, LinkedIn, phone, downloadable CV, and an optional introduction composer.
- cv.html: standalone, two-page A4 resume with print controls and an optional graduation-year toggle.

## Keep the resume synchronized

Employment facts, summary, achievements, and competencies must match in three places: data.js (window.PORTFOLIO_DATA), cv.html, and Hasan_Hnaineh_Executive_Resume.md. The HTML CV and Markdown are hand-maintained copies; changing data.js alone does not update them. Re-export Hasan_Hnaineh_Executive_Resume.pdf after every resume change. Keep all text files UTF-8 without BOM, preserving Arabic.

## Re-export the PDF

Open cv.html in a Chromium-based browser. Choose Print / Save as PDF, A4 portrait, CSS page size, background graphics on, headers and footers off, and 100% scale. The CSS defines 12mm top/bottom and 14mm side margins. Automated Chromium exports must use preferCSSPageSize: true and printBackground: true. Confirm exactly two A4 pages, no clipped roles, and searchable text. Graduation years are hidden by default. The intentional page break before Al Wasit begins the GCC and early-career history on page 2. Preserve the existing PDF and Markdown filenames for external links.

## Photo specification — owner action

Replace assets/hasan.jpg with a well-lit, head-and-shoulders portrait: square, about 480×480 pixels, under 80 KB, same filename. The current photo remains unchanged; no generated or edited face is used. The separate 1200×630 sharing card uses text and brand colors only.

## Verification

Check JavaScript syntax with node --check data.js and node --check app.js. Open all seven pages locally; check console errors, internal links, 390px horizontal overflow, and both color themes. On the homepage at 1360×900, verify a two-line headline and metrics above the fold; wait about four seconds for final count-up values (20+, 4, 3,500+, 3×). Compare role bullets across all three resume sources. Recheck PDF page count and extracted text after exporting.

## Asset caching

Portfolio pages reference styles.css, data.js, and app.js with content-hash query versions. After changing any shared asset, update its version in all six portfolio pages to the first ten characters of that file’s SHA-256 hash. This prevents a new HTML layout from loading an older cached stylesheet or resume data. Query versions work on file:// and GitHub Pages without a build step.
