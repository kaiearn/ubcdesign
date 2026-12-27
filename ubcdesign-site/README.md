# ubcdesign.ca — DESUS website

Plain HTML. No build step: upload this whole folder to Netlify or Vercel (or drag it onto Netlify's deploy page).

Pages
- index.html          home
- about/              about, execs, history, constitution
- work/               student work (images in work/assets/p/)
- resources/          clubs, making + building, podcast
- events/             calendar + event cards
- contact/            contact

Content that updates without touching code
- Execs: Google Sheet "DESUS Exec Team 2026-27" (tab "Execs"). Only rows with "Show on site?" = Yes appear.
  Sheet ID is in about/index.html → EXEC_SHEET.
- Events: DESUS Google Calendar. ID + API key in events/index.html → GCAL.
- Shop hours: Lasserre + DDS calendars in resources/index.html → SHOPS / SHOP_GCAL.

Before launch
- Share the exec sheet and exec photos folder as "Anyone with the link → Viewer".
- Make the DESUS events calendar public.
- Restrict the Google API key to ubcdesign.ca/* and *.ubcdesign.ca/* (Calendar API only).
