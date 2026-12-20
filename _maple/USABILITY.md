# Maple Avenue usability audit

## Chapter-first navigation · December 20, 2026

The homepage is the starting point for the player and chapter list. Open Chapters from any page to reach the five chapters directly. FAQ, transcript, sources, data downloads and action remain in the main menu. The review directory lists the 11 active pages and 15 pages under review in each language. It has its own unlisted URL.

| Visitor task | Route |
| --- | --- |
| Follow up after watching | Home → I watched the film → FAQ → chapter section or transcript cue |
| Find a block | Home → I live or work here → proposed roll map in Chapter 3 |
| Read the film in order | Chapter menu → previous or next chapter → FAQ after Chapter 5 |
| Check a claim | Sources → filter by title or publisher → original publication |
| Work with the data | Data downloads → topic → file or chapter context |
| Review an unlisted page | Open `/maple/sitemap/` or `/maple/es/sitemap/` directly → Under review → original URL |

Tests cover the generated links, matching language editions, search entries, chapter menu, keyboard dismissal, FAQ and transcript filters, source lookup, file links, directory and language switching. Repeat the browser checks on narrow and wide screens. Original links remain accessible to anyone who knows or shares them.

## Previous review · 26 pages per language

We walked through the site from four starting points. Someone who watched the film has follow-up questions. A neighbor wants to find a crossing or ask about a driveway. A viewer checking a number wants its date range and original source. A researcher wants the tables and methods.

| Area | What got in the way | What changed |
| --- | --- | --- |
| Home and navigation | The link for people who had watched the film took them back to the player. It was hard to tell which section a page belonged to. | Four links describe their destinations. The first opens the FAQ. Breadcrumbs, active navigation and search follow visitors around the site. |
| Frequently asked questions | Answers to the same question were scattered across a City PDF and different parts of the film. | Nineteen searchable answers cover all ten topics in the November 2024 City FAQ and questions from the film. City summaries have page links. Dallas Urbanists commentary has transcript links. Each answer has its own shareable URL. |
| Film, transcript and chapters | The player and transcript pages repeated the same long document. Several chapter links led to unrelated exhibits. | The film page has a chapter guide. The reader opens with search and filters for chapter and speaker. Chapter links open the relevant map layer, scene or explanation. |
| Numbers, sources, credits, methods, downloads and updates | The calculator obscured the reason for citing the city's crash counts. Source search was limited to titles. | The calculator was removed. Each figure has a direct link. The crash summary includes the original table and CSV. Search covers questions, exhibits, sources, dates and passages. Downloads are grouped by subject and linked back to exhibits. |
| Map and 3D street scenes | Visitors had to discover the controls and remember positions between comparisons. | Instructions explain what to look for. Map layers, year and reset controls support repeat visits. The viewer can keep a camera angle and time across lane layouts. A video is available when 3D fails. |
| Traffic, school pickup, lunch trips and street comparison | Controls appeared without an example or clear explanation of the result. | Short numbered guides explain what to try and which result to compare. Changes can be revisited through links. Assumptions stay beside the exhibits. |
| Timeline, crash scenes and ambulance clips | Long lists made individual events and scenes difficult to reach. | Topic, period and text filters narrow the timeline. Direct links open the requested scene. Each of the seven clips uses ordinary video controls. |
| Advocacy | Visitors needed to know what to do with the sample letter. | Instructions lead from editing a local example to copying it and finding a council member. Visitors decide whether to send it. |

## Repeatable checks

- Generate pages with `node _maple/build.mjs`, then run `node _maple/checks.mjs` and the regular Eleventy build. Check the local assets, fragment targets, search destinations and English/Spanish pairs.
- Load all 52 pages at widths of 320, 390, 920 and 1360 pixels. Check for horizontal scrolling, missing images and script errors. Open the menu with the keyboard and close it with Escape.
- Open an answer from the homepage. Switch languages, follow the timestamp, then search for `109` and `16:53`. Check both the transcript note and the explanation of the two independent counts.
- Check the empty states and reset actions for the FAQ, transcript, timeline and sources. Open a saved exhibit link in a fresh tab. Try the seven 3D scenes and play and seek in every crash and ambulance clip.
- Try an old math URL with `?section=1&types=0.1.2.3`. Confirm that the explanation and source table remain accessible and that the calculator is gone.

The review used browser walkthroughs, automated Chromium checks and manual layout inspection. It did not include participant interviews or physical device testing. Full YouTube playback and final timestamps require the released film.
