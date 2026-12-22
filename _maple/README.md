# Maple Avenue companion

The public site lives at [Dallas Urbanists](https://dallasurbanists.org/maple/). Its Spanish edition starts at [/maple/es/](https://dallasurbanists.org/maple/es/). The main site's Eleventy configuration copies only `_maple/public` to the output. The HTML ships prebuilt so a regular deployment needs no extra tools or hosting. Keep the generated HTML in version control.

## Sharing previews

Every page carries its own Open Graph and X card. Share and Copy use static paths under
`/maple/share/` or `/maple/es/share/` for FAQ answers, film passages and school pickup sections.
Those pages are excluded from search and navigation. They take readers back to the original
page with the selected timestamp, section and settings. Old fragment links remain valid.

Update page text and photo choices in `social-copy.mjs`. The film and exhibit cards read their
text and measurements directly from the same sources as their pages. Both homepages use the
unaltered 3840 × 2160 YouTube artwork in `public/media/social/maple-youtube.jpg`.

Run `node _maple/build.mjs --cards` from the repository root after changing any card sources.
This authoring option needs Chrome, Segoe UI and `playwright-core` (tested with 1.62.1,
resolvable from the project or NODE_PATH). It regenerates only changed JPEGs. The regular build
and checks need no browser. Run `node _maple/checks.mjs` before release. If a share target is
retired, check the reported orphan carefully because a previously shared URL may still be in use.

The optional `--review=PATH` argument writes a local catalog for inspecting the artwork.
Keep that file outside the public site. Include the generated HTML and JPEGs when releasing.

## When the film is on YouTube

1. Save only the 11-character public video ID in `_maple/youtube.txt`. A blank file displays the silent preview. Confirm the published edit has the same timing as the December 20 dialogue cut.
2. From the site root run the following checks and the normal site build.

```sh
node _maple/build.mjs
node _maple/checks.mjs
npx @11ty/eleventy
```

3. Preview both languages over HTTP. The homepage embeds the public film inline at `#film`, without autoplay. The transcript and chapters load YouTube on demand. Check seeking from a timestamp, following a speaker, scrolling manually, replaying a chapter, and jumping to the credits. Verify the static timestamp links with JavaScript disabled.

## Film synchronization

The [published film](https://youtu.be/7TEzV22Auws) runs 38:53.641. On December 20, 2026 the full text and grouped timestamps displayed on YouTube matched both upload subtitle files after normalization. The English track has 616 cues and the Spanish track has 640. The web reader groups those into opening music, 249 spoken passages and nine closing captions. The opening words begin at 00:02.680. The public text downloads and both search indexes use the same passages.

Keep title starts in `public/film-clock.mjs` aligned with the YouTube description. The player starts each chapter on its title. When a title overlaps the preceding voice, the previous player runs until the next whole second after that voice ends. Chapter 5 includes the conclusion and credits. `public/data/transcript.json` and `closing-captions.mjs` store fractional cue times in seconds. Each passage ends with its final subtitle. Respect silent gaps when highlighting and keep the existing whole-second anchors when editing text.

To verify an updated cut, compare both uploaded subtitle tracks, the public chapter markers, and the [YouTube player clock](https://developers.google.com/youtube/iframe_api_reference). Check 16:53.20 and 27:32.42, chapter transitions, and the last music cue at 38:49.60. Keep `passage-topics.mjs` aligned with the destinations in `cues.mjs`.

## Navigation and page visibility

`publication.mjs` defines the five chapter routes and the listed resources. The home page contains the player and chapter list. For internal review, open `/maple/sitemap/` or `/maple/es/sitemap/` directly. Each directory catalogs every route. Keep the directory out of navigation, search, breadcrumbs and links from other pages. To promote a resource after review, add its key to `resources` and check both languages. All other routes keep their files and URLs, carry `noindex`, and are excluded from menus and search. Anyone with the URL can view the directory and its pages. Keep private material off the public server.

When a chapter replaces a standalone tool, update targeted links in `navigation.mjs`, `build.mjs`, `faq.mjs` and `cues.mjs`. Check both the interactive and static fallback links. The build checks reject navigation to unlisted pages outside the site map.

## Maintaining the edition

Chapter 4 uses `pushback.mjs`, `pushback-data.json` and `public/pushback.{css,js}`. The chapter embeds the shared street and traffic components. Keep the school-only run 54 separate from the 50 corridor runs, and the two time-of-day samples separate from the 949 matched layout pairs. The annual graphic counts people, including two in one crash. Three nearby deaths are outside the rolling Maple count. Its source selection extends to November 2026. The coverage labels describe the selected excerpts, not a poll. Rebuild the two illustrative GLB files only if needed with `python pushback-models.py` from this directory. No video files are required.

The Chapter 3 viewer in `roll-plan.mjs` places the two City drawings in one coordinate system with the center markings aligned at Matchline A. Its dimensions and controls use PDF points from the top left. The site serves 16 WebP tiles and the original legend symbols. It links to the four 2024 documents at Dallas City Hall. If the City changes the plan, recalibrate the street centers, junction and legend before replacing the artwork. The extraction script and calibration notes are in the shared companion research guide.

`plan-crashes.json` follows the later Part Four selection. Keep one record per crash, including the 2004 crash with two deaths. Published pins represent approximate areas grouped by status and cross street. The report-based alley correction takes precedence over the 2017 coded point. Check the documented, nearby and possible totals when updating the selection. FARS links give annual archives and the matching federal case numbers.

Chapter 5 uses `worth.mjs` and the shared caption reader. Its closing nine credit cues come from the final bilingual subtitle files. `drive-locator.mjs` uses the existing locator geography. `greenville-change.mjs` pairs the attributed originals with accessible diagrams. `worth-scenes.mjs` contains the dated images and retail counts from Table 4. Keep `worth-assets.json` image sizes in sync with `public/media/worth/`. The chapter reuses the crossing counts, roll plan and advocacy form. The share link follows `youtube.txt` and points to the film preview until release.

Chapter 3 uses `road-diet.mjs` and the same annotated reader as Chapters 1 and 2. Keep caption times and `cues.mjs` aligned. The chart reads `public/data/types.csv` directly. The two study groups and pooled result come from FHWA Table 2. The four embedded viewers share `public/street.js` and `street.css` with the standalone exhibit. Their cue times are seconds within each GLB, independent of the film time. Recheck them after replacing a model. The bus-stop sequence uses the v11 movement cues. The three driving examples use the v4 motion curves in `public/media/conflicts/model.mjs`. Both ambulance examples reuse the existing playback library. A chapter rebuild requires no video processing.

Annotated chapters share `chapter-reader.mjs` for speaker names, time links, section search and navigation. Set the chapter boundaries in `chapters.mjs` and the placement of each exhibit in `course.mjs` or `neighborhood.mjs`. Both editions read the full transcript directly.

Chapter 2 uses the projected coordinates from the film’s Neighborhood Context study. `neighborhood-maps.mjs` shares the corridor’s `public/data/map.json` and reads additional study layers from `neighborhood-data.json`. Keep the registered aerial images centered on Maple and Hawthorne. The saved walking paths in `public/media/neighborhood/walk.svg` group connected streets by minute for illustration. Population estimates apply only to the full 15-minute area. The transit and bicycle maps have separate source geometry and controls. Test without audio or video assets.

- Edit the bilingual chapter copy in `chapters.mjs`. The page templates live in `build.mjs`, `extras.mjs`, `tools.mjs`, `navigation.mjs` and `film.mjs`. Record substantive changes on the dated updates page. Keep the film transcript faithful to the released edit. Distinguish reporting, our independent TxDOT search, crash counts and injured people.
- Keep each question in `faq.mjs` tied to the correct edition of the City FAQ and the correct film timestamp. Preserve question IDs for shared links. Regenerate both languages after edits. The search indexes in `public/data/find-*.json` are generated with the HTML. See the [usability audit](USABILITY.md) for browser checks.
- In `public/data/transcript.json`, time `t` is elapsed seconds. Keep times strictly increasing and IDs unique at whole-second resolution. Supply speaker, English and Spanish. The transcript was generated from the production dialogue and reviewed in part. Have a fluent reviewer check the Spanish against the release.
- `sources.txt` holds public titles and URLs. Keep its row order stable. `library.mjs`, `cues.mjs` and `history-links.json` use zero-based row numbers. The source list uses half-open group ranges. The dated event rows in `public/data/history.json` and context links in `history-links.json` have the same order.
- Chapter 1 reads the same timed lines as the transcript. Edit the placement of the exhibits, source notes and chapter navigation in `course.mjs`. Keep the two chapter boundaries in `chapters.mjs` aligned with the film. Keep facts, citations and graphics readable as HTML. Use motion when it explains the paths, timing or geography. Recheck the Lucas playback offsets after replacing a clip. Use a local server supporting HTTP byte ranges to test seeking.
- The chapter and playback library share `reconstructions.mjs` and the scene descriptions in `library.mjs`. The four PDFs in `public/media/diagrams/` are flattened copies with additional privacy redactions. Preserve the agency masks on all diagrams and inspect every page and every animated reveal before replacing an exhibit. Keep original report files, correspondence, unreviewed field notes and production projects private.
- The exhibits use public summaries and precomputed outputs. The two street comparison years are indexes with 2019 equal to 100. No merchant receipts are distributed. The corridor map groups crashes into four sections. The animated Chapter 1 map in `chapter-map.mjs` has separate date ranges for fatalities and nonfatal crashes.
- `public/app.js` loads an exhibit only on its page. `public/street.js` imports the bundled WebGL viewer. The seven glTF binaries are baked Blender geometry and sampled motion. The three road layouts share the same eight-second clock. No favorite selections or addresses are sent to a server.
- For changes to Three.js only, use `npm ci --ignore-scripts` inside `_maple` and run `npx esbuild viewer.js --format=esm --bundle --minify --outfile=public/viewer.js`. Keep the Three.js license in `public`. These dependencies are unnecessary for routine editorial builds.
- Run `node _maple/checks.mjs` after regenerating. It verifies the two-language page pairs, all generated page anchors and local assets, media headers, transcript order and event counts. Also exercise the JavaScript controls in a browser, especially at narrow screen widths.
