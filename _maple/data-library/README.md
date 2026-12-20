# Maple Avenue Data Library

The public URLs stay at /maple/downloads/ and /maple/es/downloads/. Keep the existing file names and legacy fragment numbers in catalog.mjs stable. The catalog drives both language editions, chapter links, search results, data dictionaries and release files. Each CSV has one entry and may have several companion formats. Only the files listed in that catalog and the four named extras enter the ZIP.

## Ordinary site changes

From _maple, run these commands with Node 22.12+ or later. Only public/ ships with the site. Deploying these prebuilt pages requires no workbook engine, Python, server-side search or extra infrastructure.

```sh
node build.mjs
node checks.mjs
node data-library/check.mjs
```

## Preparing a data release

Work from a private scratch directory, outside the site's public tree. Use the archived Maple Avenue project, with its 01 Geography & Research folder and the two YouTube SRT files in 04 Rendered Scenes. See the shared MASTER INDEX and relevant study guides before changing an extract. Python 3.11+ needs pyproj and shapely. Substitute the two actual directory paths below.

```sh
python "$MAPLE/data-library/extract.py" "$RESEARCH"
python "$MAPLE/data-library/transit.py" "$RESEARCH/Neighborhood Context - Maple Lawn and Crash Course shots/Neighborhood Context/research/gtfs.zip"
python "$MAPLE/data-library/prepare.py" input
```

In these commands MAPLE is the absolute path to the site's _maple directory and RESEARCH is the path to 01 Geography & Research. Never move the input folder into public/. Only annual severity totals leave the injury extract. The 2001–2026 fatal table uses plan-crashes.json and the selection comparison records the April 22 and November 14 substitution from the August R02 crash register. Do not publish case IDs, addresses or exact crash points from those records. The original city board table and the independent injury query have different scopes.

The transit release uses the December 3–20, 2026 GTFS calendar's regular Tuesday service. It checks the published bus arrival windows against the scheduled calls extract. The walking polygon belongs to the saved 17,371 population estimate only. The ambulance timelines describe staged animation. The evening comparison is the average of five seed averages, so pooling all trips will yield a slightly different result. Confirm the fixed school, signal, ambulance and model figures in prepare.py against the chapter exhibits for any new edition.

For a transcript correction, start here and skip the research extracts. Update the release date in data.mjs and review the current column order, bilingual definitions, sources and limitations in catalog.mjs. Run from _maple. The workbook command uses the local @oai/artifact-tool runtime. Set LIBRARY_PREVIEWS=1 to inspect the worksheets. The first site build refreshes the readable TXT files from film.mjs. The metadata step rebuilds transcript.csv from transcript.json and closing-captions.mjs before creating the workbook. The last build reads actual download sizes.

```sh
node build.mjs
node data-library/publish.mjs --metadata-only
node --max-old-space-size=3584 data-library/workbook.mjs "$SCRATCH/workbook"
python -c "import shutil, sys; shutil.copyfile(sys.argv[1], 'public/data/maple-data.xlsx')" "$SCRATCH/workbook/maple-data.xlsx"
node data-library/publish.mjs
node build.mjs
node checks.mjs
node data-library/check.mjs
```

Set PYTHON to a Python executable if it is not named python. Keep generated worksheet previews and inspection output outside public/. The extra checks cover the catalog, stable URLs, search, row and column definitions, geometry bounds, caption times, receipt totals, severity counts, traffic counts and scenario comparisons. Inspect the workbook and verify both language pages before release.
