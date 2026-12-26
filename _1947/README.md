# Dallas 1947 · Transportation 01 · Building Sync 005

[Play this snapshot](https://dallasurbanists.org/1947/) · [Latest game](https://dallas1947.com/) · [Pinned release source](https://github.com/DallasUrbanists/dallas1947/tree/1e30e98a2a3b2a4766e556414b9c1777161a8f53)

This one-time mirror uses survey v26. Future game development and releases continue in [DallasUrbanists/dallas1947](https://github.com/DallasUrbanists/dallas1947).

From `_1947`, run `npm test` with Node.js 24 or newer to rebuild and smoke-test the standalone game. Eleventy copies `dist/index.html` to `/1947/`. The standalone SHA-256 for this release is `3c2bd62d351ce2811c8d530c889fd6ab58247120f281f77f7e9a90bf3671822b`.

[Previous Sync 003 snapshot](https://github.com/DallasUrbanists/dallasurbanists.com/tree/7b42beadf233770ba725fd5b9acf2366ba7e2401/_1947). The notes below describe the earlier release.

---

# Dallas 1947 · Phase 7 · Building Sync 003

**Seventh line • Main at St. Paul to Record at Young • Sunday, March 2, 1947**

[Play Dallas 1947](https://dallasurbanists.org/1947/) or open **dist/index.html** directly in a desktop WebGL browser. The offline renderer, art, controls and simulation are embedded. No installation or account is needed.

## A first trip

1. Choose **Explore St. Paul**. Cross Main to Titche-Goettinger and press **E** beside the store. The three entrances have different medallions. The department store is an exterior study.
2. Press **B** for the field guide. Choose among 72 viewpoints in seven groups. **Commerce & Jackson** includes the Santa Fe terminals and Interurban yard. Choose **Wood & Young** for First Presbyterian, Film Row and the Federal Reserve Bank. These jumps preserve the time of day.
3. Choose **Ride all 14 stops** on the title screen. Walk the aisle with **W** and **S**. Look toward a side window and press **E** to sit. Watch for Ervay, Stone and Akard. Step off at Akard for the Adolphus and Magnolia. Press **G** on foot for Pegasus.
4. At stop 11, Commerce & Record, step off during the boarding window. Find the green striped awning, enter Skillern’s and meet Ruth. The title screen also offers the 4:20 PM boarding window here.
5. Press **M** to pick a stop. **Explore on foot** preserves the time. **Ride to** loads a boarding time for that direction. At Record & Young, follow Young west toward Union Terminal or choose **Meet the train** on the map.
6. On foot at Ervay, press **C** to see the bank clock or **E** at Neiman Marcus to browse the windows. Press **T** to change the time. The clock runs at real speed during play.

Eleventy copies the prebuilt game from _1947/dist/ to _site/1947/. Rebuild before committing source changes.

## Illustrative operating sheet

Elapsed times count from arrival at St. Paul. The title ride begins one second into the 25-second dwell. Young is eight minutes away and the round trip takes sixteen minutes. Boarding markers sit back from the nearest intersection. Stops, times, terminals, service east of Ervay and the single-track return are game choices. Sunday service has yet to be established for March 2.

| Stop | Intersection | Toward Young | Return toward St. Paul |
| --- | --- | ---: | ---: |
| 1 | Main & St. Paul | 0:00.0 | 16:00.0 |
| 2 | Main & Ervay | 0:42.8 | 15:18.2 |
| 3 | Main & Stone | 1:24.6 | 14:45.4 |
| 4 | Main & Akard | 1:57.4 | 14:06.2 |
| 5 | Main & Field | 2:36.6 | 13:33.4 |
| 6 | Main & Murphy | 3:09.4 | 13:00.6 |
| 7 | Main & Martin | 3:42.2 | 12:27.8 |
| 8 | Main & Poydras | 4:15.0 | 11:55.0 |
| 9 | Main & Lamar | 4:47.8 | 11:22.2 |
| 10 | Main & Market | 5:31.9 | 10:38.1 |
| 11 | Commerce & Record | 6:12.7 | 9:49.8 |
| 12 | Record & Jackson | 6:54.4 | 9:15.6 |
| 13 | Record & Wood | 7:27.2 | 8:42.8 |
| 14 | Record & Young | 8:00.0 | 8:00.0 |

## Controls

| Input | Effect |
| --- | --- |
| Mouse movement | Desktop mouse look starts with the first entry click. Allow pointer capture if the browser asks. |
| L or mouse icon | Toggle mouse look. Clicking the scene while the cursor is free also enables it. |
| Esc | Free the cursor during play or close an open menu. |
| Drag or arrow keys | Look around with mouse look off. Touch users can drag and use the on-screen pad. |
| W A S D / Shift | Walk / run. W and S move along the aisle aboard the car. |
| E / X | Use the interaction shown on screen / exit an open car. |
| P | Toggle frame statistics. See the active renderer, live frame rate, 95th percentile interval over roughly the last second, detailed block count and frames over 50 ms during this reading. |
| C / clock tower | View the Mercantile clock on foot. C or E returns to play. |
| G / binoculars | Look at the rotating Pegasus sign on foot. G or E returns to play. |
| ← / → inside the window viewer | Cycle through three display windows. Press E to leave. |
| V | Toggle sound. Headphones make the changes in direction easier to hear. |
| B | Open the downtown field guide. Select a landmark or a traced block. |
| M / T / H | Map and location shortcuts / load a time / controls and history notes. |

Menus and conversations release the pointer. Closing the panel requests capture again if it was on. Some browsers temporarily block recapture after Esc. If the badge reads **Hover look**, move over the canvas, or turn it off with L and try L again. For unlimited turns, open the downloaded file in a full browser window that supports pointer lock. Drag and arrow controls remain available. The game runs at one second per second of active play and pauses in menus and hidden tabs. An explicit clock change updates vehicle positions, pedestrians and light. Changing time aboard the car puts the player at the last stop.

## People and clothing

Both renderers use the six customized character exports from the Street Life prototype. Four walkers each have six colorways. The city schedules 1,084 regular daytime walkers, plus crosswalk and waiting figures. A quarter of the regular walkers remain after dark. Only nearby, visible actors are animated. The pool reuses buffers by outfit as the player moves. E selects an empty seat on the side you face. The streetcar carries six seated passengers by day and two at night. Each test coach has five passengers. Riders, waiting characters and walkers have separate roles. The operator switches ends at the terminal without a walking animation. People can pass through the player.

Robert W. Richardson photographed passengers waiting at Jefferson and Addison in Oak Cliff on February 2, 1946. [Paula Bosse's article with enlargements](https://flashbackdallas.com/2014/10/30/waiting-for-a-streetcar-1946/) informed the silhouettes, hats and layers. The colors, uniforms, population mix and service levels are artistic choices. That picture documents a different stop and date.

| Role | Free Poly Molly starting point | Changes and local export |
| --- | --- | --- |
| Commuter | [Commuter](https://polymolly.dev/characters/commuter) | Wide lapels, double-breasted jacket, pocket square and brimmed hat. `commuter_yr1k7k.glb` |
| Commuter | [Commuter F](https://polymolly.dev/characters/commuter-f) | Two-button blazer, skirt, stockings and beret. Backpack removed. `commuter-f_ymbsaa.glb` |
| Workman | [Villager](https://polymolly.dev/characters/ww2-villager) | Work jacket, pleated trousers, scarf, moustache and flat cap. `ww2-villager_jan2o5.glb` |
| Older shopper | [Villager F](https://polymolly.dev/characters/ww2-villager-f) | Cardigan, bun and felt cap. `ww2-villager-f_9634gv.glb` |
| Ruth | [Villager F](https://polymolly.dev/characters/ww2-villager-f) | Wavy hair, teal dress, waist apron and a shop name badge. `ww2-villager-f_hnl9mw.glb` |
| Streetcar operator | [Bus driver](https://polymolly.dev/characters/bus-driver) | Navy uniform jacket and peaked cap. `bus-driver_ddly2s.glb` |

The character downloads are used under the [Poly Molly Free License, version 1.2](https://polymolly.dev/license). Share the finished game with its embedded character data. Keep the original downloads and intermediate caches out of public asset collections and source archives. Consult the license before reusing the characters in other projects.

## How the pilot works

- Commerce & Record is the origin in meters. Positive X follows Commerce toward the east and positive Z follows Record north. The pilot simplifies the skewed street grid. The coordinates cannot be directly overlaid on a geographic map.
- The main grid spans −91 to 1,152 m east and −338 to 273 m north, plus a walking spur to Union Terminal. Seven east–west streets meet fourteen cross-street axes from Record to Pearl. Houston forms the western edge. Stone ends at Main and Browder begins at Commerce. The connected Santa Fe properties interrupt the street grid. Park Avenue divides the two blocks between St. Paul and Harwood south of Wood. The local map export is a schematic reference. Use the section geometry for building footprints.
- Eclipse SUMO provides thirteen movement profiles and two base sedan paths at 10 Hz. The 1,302.6 m ride has three 16 m radius curves. The game repeats the legs in reverse every 960 seconds. Dwell times are 15 seconds at standard stops, 21.4 at Akard, 22.5 at Commerce & Record, 24 at Ervay and 25 at the endpoints. SUMO’s 12-second calibration stops isolate the motion samples. Cars use coordinated slots. The game skips trips that conflict with the streetcar and omits through trips on discontinuous street axes. The streetcar does not yield dynamically. Both directions use the same platform.
- src/survey.ts, src/atlas.ts, src/south.ts and src/wood.ts build the survey and landmark exteriors. src/guide.ts defines 72 viewpoints. model/sections.json contains the generated section geometry and model/parcels.json holds the collision outlines, block frames and street grid locations. Coordinates are in game meters.
- src/ervay.ts builds the façades, three-dimensional shop windows, clock hands and close-up cameras. The four dials use the same local time as the HUD. Pedestrians continue on their routes while you browse. The renderer hides walkers immediately in front of the display camera.
- Union Terminal uses a separate local curve in src/terminal.ts. Coach poses follow the line at truck positions, with three successive corrections to each follower’s coupler. The platform edge is about 0.2 m from the body before the steps. The train holds 22 seconds at the station, travels out for 45 seconds, holds eight seconds and returns in 45 seconds. It never connects to the streetcar track. Boarding moves the player directly into the aisle. The second coach is visible from outside only.
- All assets and geometry recipes live in the HTML. The game draws simpler distant blocks, uploads coarse meshes within 206 m and releases them beyond 260 m. It builds detailed local blocks within 73 m and releases them beyond 96 m. A jump close to an entrance fills the nearest façades immediately. This tests loading and unloading meshes locally. Network tile streaming and browser cache pressure remain untested.
- Blender supplies the PCC body, seats and wheels. TypeScript adds doors and details, a local passenger camera, sidewalks, benches, storefronts and one walkable shop. The procedural meshes in src/store.ts include the display, counter and drink. The clerk and other people use the animated meshes in src/cast.ts. The floor plan uses collision boundaries. The shop and clerk are accessible all day for playtesting. The decorative stools are fixed scenery. Outdoor benches and streetcar seats work.
- The WebGL shaders add masonry, street texture, window reflections, streetlamps and warm indoor lighting. Web Audio generates all sound locally after entry. Distance, heading and enclosure change the mix of rail noise, motors, the departure bell, doors, footsteps, chimes and the soda fountain. Dialogue appears as text.
- Opening a downloaded file starts the embedded WebGL renderer directly. For hosted use the game tries Babylon.js 8.46.0 from jsDelivr when online. It falls back to embedded WebGL after 3.3 seconds. Append #offline to skip the request, or #babylon to try Babylon from a downloaded file. Both paths share the geometry, camera and shaders.

## Historical scope and remaining checks

**Building Sync 003 · December 26, 2026.** Survey checkpoint 21 covers 70 historical blocks in 51 of 58 study areas. The 3,284 feature decisions include 792 primary sections. Accessory volumes, open shelters, wells, annotations and unresolved sites have separate treatments. Both panels of D4C count as one historic block, as do the two panels of E4C. The field guide now reaches Wood and Young. Look for the two terminals linked above Jackson, the open Interurban sheds, and the stepped gas offices on Harwood.

The game fits mapped footprints to its existing street grid. Several roofs and facades remain estimates. A traced footprint alone cannot establish occupancy or appearance for the 1947 weekend. The model omits dated later additions, including the Mercantile Commerce building, Lorch–Westway factory, W&M tower and later Federal Reserve annex. The service and weather remain illustrative.

**Initial Phase 7 · December 26, 2026.** The C12 survey checkpoint covers 18 historic blocks in 16 study areas. The new meshes replace schematic parcels in B4–B6, B7W and B7E, B8W and B8E, B9–B10 and C4–C12. Walk Exchange Place or the alley off Pearl to see the openings between sections. The district uses the original streetcar clock and tracks.

There are 1,275 decisions across 302 primary sections, 250 secondary parts, 585 nested details, 57 projections and 81 openings. Of the primary sections, 298 use mapped masses. The 1513–15 Main site uses a provisional earlier building. Mercantile Securities and the 1949 Cokesbury rear addition are excluded. A year-only 1947 office near City Hall is withheld by default. Settings live in model/period.json. Earlier buildings in cleared areas are provisional. The Sanborn sheets carry corrections through May 1950. No block has been verified for the entire target weekend. Heights use printed values where available, then related roof profiles or estimated story heights. Many storefront and window details are interpretations.

### Earlier releases and evidence

The following notes describe the earlier releases. The integrated survey supersedes their survey boundaries and geometry decisions.

**Phase 6 · December 26, 2026.** The coverage chart supported preliminary exteriors in thirteen blue areas and 86 primary sections across seven green areas. The later Field to Exchange Place survey contributes twelve more. No whole block has direct coverage for this Sunday. Unsurveyed streets use procedural stand-ins. The guide follows the chart codes.

- B10, D140. The 1929 Titche-Goettinger store spans Main to Elm along St. Paul. Nine bays at each end and sixteen on the west frame three large entrances. The top floor has paired arched lights. The trade symbols are original drawings based on the nomination. Exclude the 1955 enlargement. The nearby White Plaza is schematic.
- A1, B1, C1 and C12, D63 and D141–144. Distinguish the 501 Elm warehouse, Criminal Courts and County Records. Omit the 1955 annex and Old Red’s central clock tower, removed in 1919. The Municipal Building presents its columned portico to Harwood. The rear work is simplified.
- B8, C8–10, D143 and earlier Ervay and Akard sources. The 17-story Kirby joins the Wilson, Adolphus, Magnolia, Neiman Marcus and Mercantile. Wilson retains both recessed courts and their side walls.
- D4, E4 and F4, D99, D103 and D147. The Santa Fe office mass uses twenty floors from D99. D147 counts eighteen. The rear ten-story warehouse, merchandise rooms, cold storage and trapezoidal Young Street block represent four separate functions. Spacing, heights and loading docks are estimates. Underground operations are unresolved.
- D5 and E5, D15, D55, D145–146 and D148–149. The Baker faces Commerce at Akard, with the Power & Light lobby nearby and its taller wing facing Jackson. The Interurban has a Jackson frontage with rear sheds. The model follows D15’s 21 floors for Bell at 308 South Akard. D148 counts 24. The modern parcel only informs which side of Akard to use. Exclude 311 South Akard, dated 1948.
- B4–6, C4–7 and B7W, D08, D09 and D139. The 98 primary sections and 81 secondary parts are mapped features, sometimes joined in one building. Fit each block independently to the simplified grid and retain the stepped footprints. Use the lower marked height or estimate 12 feet per floor plus 3 feet when unmarked, with explicit roof exceptions in model/trace.py. Omit ambiguous wall traces B7W-R01 and R07. Do not interpret internal details or overhangs as independent buildings. The corrected sheets reflect May 1950. Names and visible shop treatments are provisional. The bank uses its pre-1954 Republic name.

**Ervay Street • Reviewed December 25, 2026.** The main buildings probably stood in these forms in March 1947. Their exact dimensions and uses that Sunday are uncertain. Consult the project register for provenance, access limits and the next checks.

- **D129–131 • Neiman Marcus, 1618 Main.** D129, the first three paragraphs of the building history, describes the 1914 corner, 1926 expansion agreement, four stories reaching Commerce and remodeling in 1941. D130 distinguishes the October 1927 opening from the third unit in 1928. D131, SAH Archipedia TX-02-DS25, informs the cream terra cotta surrounds and foliate ornaments. The model omits the 1951–53 westward and vertical additions and the later upper floors. The awnings, lettering, Spring 1947 dresses, hats, luggage and lighting are original interpretations. The windows are viewable at all times. Neither store hours nor actual stock on March 2 are established.
- **D72, D134 • Mercantile National Bank Building.** Read the City of Dallas designation form, description and alteration chronology on pages 3–4, with Architectural Record, July 1944, printed pages 54–55. The contemporary indexed material supports a stepped tower with wings. The page image was unavailable. D72 informs the pink granite portals on Main and Commerce, limestone base, fluted piers, upper spandrels and an early clock with wooden faces and a short mast. The game omits the metal replacements, 50-foot extension and revolving lights of 1948, the elevated clock and weather spire added in 1958, and subsequent changes to the base. Markers, hand shape, illumination and accuracy on March 2 are unknown. Seek 1946–47 close views and compare the August 1947 and May 1948 newspaper accounts cited in D72.
- **D60, D120, D132–133 • Corners and side streets.** D132 compares earlier westward views, placing Wilson northwest and Neiman Marcus southwest. D133, TX-02-DS26, describes Wilson’s eight stories, buff brick, limestone, arches and three sections along Ervay. The model simplifies these features. Early views cannot establish 1947 tenants or street furniture. D120 block captions and the later D60 finding aid, box 1 folder 7, inform the street sequence. The break between Stone and Browder is a working interpretation. Check D104, contemporary directories and track plans before fixing the block lengths or stop positions. D121–128 track schedule research. They do not establish service on March 2 at these stops.

**D19, D48, D52 and D120 • Akard, reviewed December 25, 2026.** The City landmark nominations are retrospective. The buildings and the sign are probable for the target Sunday. The shapes of individual openings, actual light output, movement that day, colors and lettering remain interpretations. The game uses local coordinates with nominal 88 m blocks. Check the March directory, D104 aerial, Sanborn revisions and original plans before using the model as a map.

- D48. Consult the physical description, construction phases and alterations. Gray granite below brick, white belts, arched lights, dormers and a slate mansard distinguish the original Adolphus. The 1917 and 1926 volumes extend west and north. The 1951 tower and cladding are excluded. D19, James H. Bell, Dallas Historical Society V.2017.48.531, circa 1946, informs the south-side Main storefront order, including Elko, Ragir’s and the rear arcade. Shop widths, signs and opening hours are uncertain.
- D52. In the May 1978 form see the shaft description on PDF page 6, the special features on pages 8–9 and alteration chronology. The two shafts flank a south-facing court, with an arch and colonnade around floors 17 and 18. The 1938 equipment wing is present. The base omits 1948 alterations. The 1934 sign used two enameled panels about 40 by 30 feet, 14 feet apart. A geared motor turned the sign above a steel frame. Original polygon artwork approximates this assembly. The model assumes an 80-second rotation and illuminated tubing at night. Actual speed, time switch and March 2 operating state are unknown.
- D120. The undated Davenport and Wiggins block captions for Main and Commerce place Poydras, Martin, Murphy and Field between Lamar and Akard. The page describes removals and a new Griffin alignment. Only indexed text was available. Locate the consecutive block labels from Lamar–Poydras to Field–Akard, including BlockBorderedbyMainCommerceMartinMurphy.jpg. The March street sequence is inferred. Continuity down to Young, naming, storefront widths and streetcar stops remain unverified.
- D64. The Union Station National Register description informs the overhead passage, ten platform tracks and five butterfly canopies. The month of the 1947 switch to tunnel access is unresolved. Compare D106, the June 1917 ST1b sheet, and the project’s separate railroad reconstruction before georeferencing. The station is compressed and relocated next to the prototype grid. Track assignments, rolling stock, Texas & Pacific and Pullman lettering, passenger seating, doors, curve and service loop are design choices. No archival train movement is implied.

**D35 / D78 • Why Main and Market.** The project’s 70-row downtown comparison, row 16 Seventh, is the source for the alignment choice. The May 1942 Dallas Railway & Terminal map’s downtown key shows Main, Market, Commerce and Jefferson. The project links downtown Jefferson with Record through D15. The 1953 map instead brings Seventh along St Paul and Commerce. The game uses the earlier candidate to stage three turns. D22 supports the middle of the district independently of the game. Check D58 and D79 for the original sheets, and seek an effective March 1947 timetable and track plan before adopting any stop, segment or operating time. The continuation east of Poydras and reversal at Ervay are provisional.

**D54 / D23 / D30 / D82 • What to look for.** The published 1947 view facing west on Main near Poydras suggests Hotel Maurice, Sanger’s, store signs and overhead wires. The 1955 Record at Young photograph is later evidence. Its date cannot establish a 1947 destination or terminal. The model uses Young as a convenient boundary. The MKT corner draws on D23. Greyhound lettering on Commerce recalls the 812 Commerce address in D30 and D82. Specific façade dimensions, sign placement, the theater, warehouses, clock, crowds, commercial names and lighting are illustrative. The bus terminal has no playable bus service. D22, D23, D35, D54 and D78 were consulted in the existing project records and public pages on December 25, 2026. Source links below identify the original article, map listings and photographs. No third-party images are embedded.

**D22, D53 and D78 • Streetcar.** Richard H. Young photographed Dallas PCC 620 turning south from Commerce onto Record on May 10, 1946. The project’s route study treats the turn as probable for March 1947. D53 informs the 47-foot double-ended car, end doors and red, white and silver paint. D78 documents later routing in 1953. Car assignment, signs, stop positions, reverse run and timetable are illustrative. The cabin is schematic. The game does not simulate the segregation rules documented in D53. Further work should verify the March Sunday schedule and boarding conditions.

**D23 • Storefront interpretation, reviewed December 25, 2026.** See Paula Bosse, “Commerce & Record Streets — 1946,” published March 18, 2016, linked below. Locate the heading for the 1945 directory, the following parenthesis about Record Street addresses, the caption credits and the paragraph introducing the May 10, 1946 advertisement. The article identifies Skillern’s behind the lamppost at the northeast corner, Yonack Liquor at 200 Record and the Plaza Hotel at 202–204 Record with a ground-floor travel bureau. The street photograph is the same one as D22. The article and its enlargements do not provide a second eyewitness view. Continuing these businesses into the target Sunday is inferred. The Pyrex display takes a cue from the ad. Stock on that date is unknown.

**Creative choices.** The façade geometry, sign designs, other storefronts, lighting, window displays, furniture, soda fountain, menu, hours, Ruth, dialogue, traffic and passersby are interpretations. No evidence in this build establishes who could receive counter service. Segregation affected access in this period. Check the 1947 directory, store plans and photographs, period ads and first-person accounts before treating these details as historical. The linked article was readable online. No images or scans are redistributed and no reproduction rights are assumed.

## Development

Run the following from `_1947/`. Eleventy copies only `dist/` to `/1947/`. The included JSON is sufficient to build and test the game. The source survey archives stay in the research project. To regenerate geometry, use Python with Shapely 2.1+ and pyproj 3.6+ and run `python model/trace.py --project "path to Dallas 1947"` with the project ledger, data packages and notes available. Review new blocks and historical exclusions before rebuilding. `tests/survey.json` retains the checkpoint totals and per-feature ID, role and disposition used for the survey regression. Refresh it from the reviewed manifest when advancing the checkpoint.

With Node 24 or newer, run `node build.mjs` then `npm test` at the project root. The build reads src/frame.html, src/*.ts, model/trips.json, model/parcels.json, model/sections.json, model/PCC620.glb and the embedded character data in dist/index.html. Keep a copy of the finished build in place for a clean rebuild. The source archive omits the private GLBs and intermediate cache. Edit colorways and tailoring in src/cast.ts to change the wardrobe. For a different model export run `python model/people.py "path/to/glbs"` with the six original named GLBs, Python 3.10+, NumPy and Pillow. The converter samples the 25-joint clips and writes model/people.cache. The next build prefers that file. The Wilson regression test checks the building bounds and wall coverage on seven office floors, including the four side walls of the light courts. The tests sample the timetable every five seconds and cover boarding, seating, walking, the store threshold, dialogue, directions, drink state, connected walking routes, clock hands and animated characters. The standalone test checks the display viewer, Mercantile clock, map shortcuts, controls and audio events through simulated DOM, pointer lock, Web Audio and WebGL interfaces. For an optional offscreen check run `node tests/play.cjs --frames` and `python tests/render.py` with PySide6 and desktop OpenGL. These commands write large buffers and 31 JPEG views in .renders. The render check approximates the text atlas with Qt and omits the HTML overlays. Verify pointer lock, audio output, frame pacing and Babylon.js in a live browser.

Run `node tests/standalone.cjs --soak` to step through twenty simulated minutes at four mock frame submissions per second, followed by time changes. The test checks the buffer budget, release of old block geometry, total live allocations and coverage of all 14 stops. Actor buffers are retained at their peak per outfit. It records requested geometry bytes and excludes textures, browser overhead, GPU driver allocations and Babylon.js. This accelerated regression test does not change the in-game clock rate. For a real device check, start a ride, press P, and compare the stats before and after two full round trips. Repeat at night and after visiting the store. Validation used scripted interaction and an offscreen OpenGL renderer. Browser frame rates, physical mouse capture and audio need a live check.

The editable source models can also be regenerated in this order.

1. With SUMO and netconvert on PATH run `python model/traffic.py`. Open model/city.net.xml with NetEdit or pilot.sumocfg with SUMO GUI. Manual network edits are replaced by the generator on rebuild. This is a reference run, with the 864-second service loop applied by the client.
2. Run model/map.py with QGIS Python (tested with python-qgis-ltr.bat, QGIS 3.44.15). Open model/pilot.qgz next to pilot.gpkg. In this prototype the generator is authoritative. The QGIS project is a derived editable review copy.
3. To regenerate the Blender source and GLB run `blender -b --factory-startup --python-exit-code 1 --python model/pcc.py` with Blender 5.3. Save artist changes separately. The generator replaces model/PCC620.blend and model/PCC620.glb. If exporting by hand, apply transforms, keep colors as six-digit hex material names, export triangulated positions and indices in glTF Y-up coordinates, and avoid compression extensions.
4. Repeat the Node build and tests. Before expansion, check the ride, controls, door clearance, stable frame pacing and memory on a representative integrated-graphics laptop.

## Source references

- [D08 · Corrected insurance atlas](<https://www.loc.gov/item/sanborn08492_013/>)
- [D09 · Earlier insurance atlas](<https://www.loc.gov/item/sanborn08492_007/>)
- [D15 · Downtown historic district](<https://npgallery.nps.gov/GetAsset/1d96136c-3f14-4ea3-984e-3cf240f0fe58/>)
- [D55 · Interurban Building](<https://dallascityhall.com/departments/sustainabledevelopment/historicpreservation/HP%20Documents/Landmark%20Structures/Interurban%20Building%20Landmark%20Nomination.pdf>)
- [D63 · Dallas County buildings](<https://www.dallascounty.org/Assets/uploads/docs/plandev/historical/Chronicle/2018/spring2018chronicle.pdf>)
- [D99 · Santa Fe terminal history](<https://dallascityhall.com/departments/sustainabledevelopment/historicpreservation/HP%20Documents/Landmark%20Structures/Santa%20Fe%20II%20National%20Register%20Form.pdf>)
- [D103 · Santa Fe No. 2](<https://dallascityhall.com/departments/sustainabledevelopment/historicpreservation/HP%20Documents/Landmark%20Structures/Santa%20Fe%20II%20Landmark%20Nomination.pdf>)
- [D138 · Main Street comparison](<https://flashbackdallas.com/2021/08/16/downtown-dallas-in-color-1940s-1950s/>)
- [D139 · Republic National Bank](<https://atlas.thc.texas.gov/NR/pdfs/05001543/05001543.pdf>)
- [D140 · Texas Historical Commission · Titche-Goettinger Department Store nomination](<https://atlas.thc.texas.gov/NR/pdfs/96000586/96000586.pdf>) · National Register 96000586, PDF pp. 3–4 and 13, description, entrance medallions, opening and additions. Search the PDF by street name.
- [D141 · National Park Service · 501 Elm warehouse description](<https://npgallery.nps.gov/GetAsset/46c02f0c-eff8-4f58-8a61-f298233bd7d9/>) · NPGallery 46c02f0c, PDF p. 17, 501 Elm Street, notes 38 onward.
- [D142 · Texas Historical Commission · Old Red Courthouse](<https://atlas.thc.texas.gov/Details?atlasnumber=5113006811&fn=print>) · Marker 5113006811, Marker Text, clock tower removal paragraph.
- [D143 · SAH Archipedia · The Kirby (Busch Building)](<https://sah-archipedia.org/buildings/TX-02-DS24>) · TX-02-DS24, architectural description and renovation paragraph.
- [D144 · City of Dallas · Harwood Historic District nomination](<https://dallascityhall.com/departments/sustainabledevelopment/historicpreservation/HP%20Documents/Landmark%20Structures/Harwood%20Landmark%20Nomination%20Form.pdf>) · PDF p. 3, continuation sheet, Municipal Building on Harwood. Compare D15.
- [D145 · SAH Archipedia · Dallas Power and Lighting Company Building](<https://sah-archipedia.org/buildings/TX-02-DS17>) · TX-02-DS17, opening description of lobby, tower and setbacks.
- [D146 · Ranger Daily Times · Baker Hotel opening coverage](<https://newspapers.swco.ttu.edu/bitstreams/3ce46ada-a553-44dd-ad07-8e03bdec4b31/download>) · Texas Tech Southwest Collection, Sunday edition, p. 3, Baker Hotel, search for Akard street veranda.
- [D147 · SAH Archipedia · Santa Fe Terminal Complex](<https://sah-archipedia.org/buildings/TX-02-DS14>) · TX-02-DS14, 1114 Commerce St., both paragraphs after the architect attribution.
- [D148 · City of Dallas · Downtown Dallas historic property inventory](<https://www.dallascityhall.com/departments/sustainabledevelopment/historicpreservation/DCH%20documents/Demolition_Delay/Downtown_Dallas_Historic_Survey_2003.pdf>) · Property inventory, rows 4 and 6, Akard South, 308 and 311. Compare the D15 table.
- [D149 · City of Dallas · City Plan Commission revised docket](<https://dallascityhall.com/government/meetings/DCH%20Documents/plan-commission/08-06-2020_CPC_Docket_REVISED.pdf>) · Revised docket PDF p. 128, CA 2006150001, aerial with 308 S Akard parcel.

- [D72 · City of Dallas · Mercantile Bank Building nomination](<https://dallascityhall.com/departments/sustainabledevelopment/historicpreservation/HP%20Documents/Landmark%20Structures/Mercantile%20Bank%20Building%20Landmark%20Nomination.pdf>)
- [D60 · Dallas Municipal Archives · Street Lighting Project Photographs](<https://dallascityhall.com/government/citysecretary/archives/Pages/Archives_2013-001.aspx>)
- [D129 · Downtown Dallas Parks Conservancy · Iconic Building: Neiman Marcus](<https://downtowndallasparks.org/iconic-building-neiman-marcus/>)
- [D130 · Paula Bosse · Flashback Dallas · Neiman-Marcus Expands — 1927](<https://flashbackdallas.com/2016/08/11/neiman-marcus-expands-1927/>)
- [D131 · Gerald Moorhead et al. · SAH Archipedia · Neiman Marcus (Neiman-Marcus)](<https://sah-archipedia.org/buildings/TX-02-DS25>)
- [D132 · Paula Bosse · Flashback Dallas · Main and Ervay — The Favorite Downtown View of Postcard Publishers](<https://flashbackdallas.com/2017/09/05/main-and-ervay-the-favorite-downtown-view-of-postcard-publishers/>)
- [D133 · Gerald Moorhead et al. · SAH Archipedia · Wilson Building](<https://sah-archipedia.org/buildings/TX-02-DS26>)
- [D134 · Architectural Record · Mercantile National Bank Building, Dallas, Texas](<https://www.usmodernist.org/AR/AR-1944-07.pdf>)
- [D19 · 1400 block of Main, circa 1946](<https://flashbackdallas.com/2022/12/07/1400-block-of-main-street-ca-1946/>)
- [D48 · Adolphus Hotel nomination](<https://dallascityhall.com/departments/sustainabledevelopment/historicpreservation/HP%20Documents/Landmark%20Structures/Adolphus%20Hotel%20Landmark%20Nomination%20Form%20-%20Revision%202%202015.pdf>)
- [D52 · Magnolia Building nomination](<https://dallascityhall.com/departments/sustainabledevelopment/historicpreservation/HP%20Documents/Landmark%20Structures/Magnolia%20Building%20Landmark%20Nomination.pdf>)
- [D64 · Union Station National Register form](<https://dallascityhall.com/departments/sustainabledevelopment/historicpreservation/HP%20Documents/Landmark%20Structures/Union%20Station%20National%20Register%20Form.pdf>)
- [D106 · Union Terminal 1917 station plan](https://texashistory.unt.edu/ark:/67531/metapth1196976/)
- [D120 · Main and Commerce blocks](https://davenportandwiggins.com/id5.html)
- [D22 · Commerce at Record, CERA photograph](https://ceramembersblog.wordpress.com/2013/12/02/december-cera-texas-electric-and-the-journey-to-dart/)
- [D23 · Paula Bosse, Commerce & Record Streets — 1946](https://flashbackdallas.com/2016/03/18/commerce-record-streets-1946/)
- [D35 · May 1942 Dallas Transportation Map, downtown routing key](https://theantiquarium.com/collections/city-maps-views/products/dallas-transportation-map-1942)
- [D54 · Main near Poydras, 1947 and Record at Young, 1955](https://paoprod.com/blog/2026/02/15/dallass-interurban-streetcars-in-vintage-photographs/)
- [D30 · 1944–45 Dallas City Directory, printed page 425](https://texashistory.unt.edu/ark:/67531/metapth806908/)
- [D82 · Southwestern Greyhound Lines timetable, June 1947](https://wx4.org/to/foam/maps/2-Zukas/03/Bus/1947-06-01SouthwesternGreyhound-Zukas.pdf)
- [D53 · Trolley Wire, August 1989, Dallas section](https://www.sydneytramwaymuseum.com.au/tramway/wp-content/uploads/2023/07/238-Trolley-Wire-Aug-1989.pdf)
- [D78 · 1953 route key](https://www.geographicus.com/P/AntiqueMap/dallas-mhwest-1953)
- [Babylon.js](https://github.com/BabylonJS/Babylon.js) (Apache 2.0), [Eclipse SUMO](https://sumo.dlr.de/), [Blender](https://www.blender.org/), [QGIS](https://qgis.org/). No third-party photographs, historic maps or music are embedded.


