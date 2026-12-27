# ubcdesign.ca — DESUS website

The website of the Design Undergraduate Society (DESUS), UBC Bachelor of Design.
Designed by Kai Earn.

Plain HTML, CSS and JavaScript. There is no build step: upload this whole folder (or a zip of it) to a static host.
Hosted on Cloudflare Pages (Workers & Pages → the project → Create deployment → drag in the folder or zip).

## Pages
- `index.html` — home (clock, live log, page tiles)
- `about/` — about, execs, history, constitution
- `work/` — student work archive (images in `work/assets/p/`, thumbnails in `work/assets/t/`)
- `events/` — calendar and event cards
- `resources/` — clubs, workshops and shop hours, podcast
- `contact/` — contact
- `m.css`, `m.js` — shared phone layout
- `ical.js` — reads the Google Calendars

## Content that updates without touching code
- **Execs:** Google Sheet "DESUS Exec Team 2026-27", tab "Execs". Sheet ID: `EXEC_SHEET` in `about/index.html`.
- **Student work:** the "BDES Instagram Student Work Submission (Responses)" sheet. Tick **APPROVED?** to add a project, untick to remove it. Images load from the Drive links in the upload column (PNG/JPG only; PDFs are skipped). Sheet ID: `WORK_SHEET` in `work/index.html`.
- **Events:** the DESUS Google Calendar. ID in `events/index.html` → `GCAL`.
- **Shop hours:** the Lasserre and DDS workshop calendars. IDs in `resources/index.html` → `SHOPS`.

The sheets, the exec photo folder and the form's upload folder must be shared "Anyone with the link → Viewer".

## Calendars
`ical.js` first tries the `/gcal/` route (a Netlify-only proxy, see `_redirects`). On any other host it uses the
Google Calendar API with the key in `ical.js`. That key is restricted to ubcdesign.ca in Google Cloud, so calendars
show live data only on the real domain. Elsewhere Events falls back to a saved snapshot (`CAL_SNAPSHOT`).

## Adding an event graphic
Event cards are matched by title in `events/index.html` (`TYPE_MATCH`). Their ASCII art lives in the same file.
