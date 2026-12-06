# Footprint Check

A browser-local privacy review for profiles you own or manage. Add known public links, review what a signed-out visitor can see, and mark cleanup items as open or resolved.

[Open the live demo](https://footprint-check.vercel.app/)

## Export review

Choose an extracted JSON file that contains your own profile details, not a whole ZIP archive. The importer recognizes names such as email, phone number, location, website, and bio in profile objects (including nested field-value wrappers). It ignores message and contact collections. Click **Load fictional example** to see the expected results. The findings do not indicate which fields are public. Raw values are never saved; the downloadable report includes only categories, counts, and review steps.

## Try locally

Run `python3 -m http.server 8080` from this folder and open http://localhost:8080. Click **Try a fictional audit** for sample profiles. Run the tests with `node --test`.

## Privacy model

No lookup, scraping, tracking, analytics, backend, or sign-in. The app doesn't fetch entered URLs. Opening a profile is an explicit click and visits that site in another tab. Entries stay in browser storage and aren't encrypted; do not paste secrets or private contact details. Query strings and fragments are stripped. A downloaded checklist contains the profile links you entered. If you deploy this on a static host, it can log ordinary requests for the app files, but the app does not send the audit data to the host.

Findings are manual. This tool cannot verify ownership or tell you what exists beyond the profiles you add.
