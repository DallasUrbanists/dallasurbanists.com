# Maple Avenue Research Library

The English and Spanish libraries share permanent URLs under /maple/sources/ and /maple/es/sources/. Only the generated public folder is deployed. Ordinary builds use Node and require no network, database, PDF proxy or third-party search.

## Updating the catalog

1. Keep all existing IDs. The first 77 links come from sources.txt and the Spanish titles in library.mjs. Append bilingual links to additional in references.mjs. Alias 10 resolves to 8 and 39 resolves to 26. Both original fragment links remain valid. Keep annual downloads and alternate formats under their parent source.
2. Add the matching row to guide.mjs. Its columns hold the ID, topic keys, type, format, publisher, date or coverage, exhibit locations and short English and Spanish notes. Use a blank date when unknown. Dates describing fieldwork or a dataset apply to the edition used in the film.
3. In catalog.mjs maintain page-specific links, supported questions, actual transcript timestamps, relevant sections and search terminology. Each question references source IDs and data keys. When a study has several uses, connect it in each relevant topic. Keep the differences between third-party reporting, public records, our observations, simulations and illustrations visible.
4. In connections.mjs update dataset links and any page or time overrides. This mapping controls both the data cards and the source cards. It also supplies the published data catalog. Keep the source of an attributed claim distinct from the underlying data.
5. Keep private messages, original police reports and local paths outside public. Use public exhibits and official request links. Preview external PDFs only when the publisher allows it. Recheck before updating the access date. Mark restricted or unconfirmed sites in the access set and add working alternatives where available.

## Archived City of Dallas PDFs

Source 25 keeps the original City of Dallas URL. Its preview, separate download and chapter archive links use the identical April 2024 drawing in public/data/maple-roll-map-2024-04.pdf. The copy retrieved on December 20, 2026 matched the project's existing copy byte for byte. The check below verifies its size and SHA-256 against archive.mjs. Leave this version and its path intact when Dallas publishes a revision. Give a new edition its own dated path and source entry.

The inline viewer uses a 6,400-pixel-wide JPEG export of the full PDF sheet, generated with PDFium and loaded on request. Visitors can use its pan and zoom controls without a browser PDF plug-in. The Open and Download links always use the unmodified PDF.

Sources 26, 78 and 27 preserve the July 2024 meeting boards and presentation and the November 2024 FAQ. The originals downloaded December 21, 2026 matched the shared research copies byte for byte. Keep their original URLs in the catalog. The archive metadata drives the alternate links, publication checks, bibliography and bilingual page selectors. The cards, chapter links and FAQ refer to the same PDFs.

Each numbered preview in public/media/city is one complete PDF page exported with PDFium, annotations enabled, as WebP at quality 91. Target widths are 3,840 pixels for boards, 2,000 for slides and 1,700 for the FAQ. The viewer requests one page at a time. The fragment #source-26-p4 opens PDF page four, which is Board 3 because the city numbered its welcome board zero. Retain all page identifiers.

## Other publications

The local list in publications.json ties each archived PDF to its permanent source ID, original filename, digest, size, page count and starting page. Keep the City of Dallas project documents separate in citySet. A publisher landing page or an alternate edition link can differ from the actual download. Preserve both. The entry for source 19 stores the exact PDF part of the federal repository response, which wraps that PDF in multipart form data. Source 63 uses the Department of Transportation's FY24 file with the Dallas award on page 72.

Keep editions immutable. When adding an edition, check reuse terms, inspect for private content and confirm the correct pages in the PDF. Use the same PDF for page previews and downloads. Export each numbered page with annotations, preserving the full aspect ratio and including blank pages. The December 21 release uses PDFium with WebP output at 1,400 pixels wide, 1,728 for the first and cited pages, 2,000 for the Dallas census and 1,728 for the census catalog and visual exhibits, capped at 2,420 pixels tall. Use lossless compression for text when smaller. Verify page files, site links and citation exports after building.

External-only articles retain their publisher links. Sources 21 and 76 use the publisher preview. Source 38 links to the consultant's complete filing and shows the traffic counts from the Data Library. Review republication permissions before adding those files.

## Building and verifying

Run from _maple with Node 22.12 or later. The middle command updates catalog.csv, the dictionary and the data ZIP with Python 3. Rebuilding the Excel workbook is only necessary if its contents change. See the Data Library maintenance guide for that process.

```sh
node build.mjs
node data-library/publish.mjs
node build.mjs
node checks.mjs
node data-library/check.mjs
node research-library/check.mjs
```

The complete bibliography downloads include creative credits. With scripting enabled, visitors start with research sources. The export and print actions follow the visible selection. The same serializer creates static and filtered citations. Saved source IDs stay in browser storage on that origin, shared across language editions. No account or external storage is used.

Check the five city links, all legacy fragment links, search in both languages, the injury and forecast trails, filtered downloads, saved items, print and a narrow screen. Confirm that city documents open at the publisher and that activating an optional preview is the only action that loads an external document into the page.
