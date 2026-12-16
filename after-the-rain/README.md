# After the Rain

A browser-based vertical slice set in the fictional city of Alderton, on 13 November 2042. Alderton has 48 editable parcels, 24 in the original district and 24 in Eastbank. The outer towers are fixed buildings. Walk the lanes between them in North Basin and Eastbank, continue south to the gardens, or follow West Promenade onto the two public piers.

## World atlas

Use **Map** or zoom out from street level to the aerial view and continue out to the atlas. Choose **Territory** for the entire survey, **Sound** for the urban region or **Locate me** for the current district. Drag the chart, scroll or pinch to zoom and tap a marker or terrain to inspect it. With the canvas focused, arrow keys pan, plus and minus zoom, and Enter selects the centre. Zoom fully in on a location to enter its 3D view. The clock pauses in the atlas.

- **Explore** lists towns, trailheads, player settlements, pins and projects. Select a building to inspect it, or use **Manage the network** for transit and station controls. The illustrated maps remain available under Explore in the main game.
- **Layers** combines eleven views of the same survey. Select a marker or lot to read the active data. Accessibility reports straight-line distances. The aerial town plans use local metres. The 3.07 km playable Coast Road compresses the distance between the two survey anchors and preserves the order of all 224 lots.
- **Build → Draw infrastructure** previews a route and its cost before funding. Named rail and highway links use the regional approval screen. Local projects affect the forest and nearby settlements. A local road by itself does not schedule intertown service.
- **Build → Start a settlement** or **Map → Start a settlement** finds open land. You can also tap a site yourself. Choose an inhabited origin, compare cost, capacity and clearing, then fund the connection. **Advance to opening** runs the normal calendar and returns to the site. To come back later, look for **Ready to settle** on the map. Name your village and found it, or connect a housing lane within 1 km of an unclaimed workplace to let a hamlet form overnight.
- **Supply routes** lists active and suspended connections. Roads, commuter rail, hiking trails and airstrips create physical works. Ferry, floatplane and Mill River services use the surveyed shore or river corridor. A trail supports 18 people, a floatplane 150 and frequent ferries 1,600. The weakest link on the best route back to a regional town limits growth. Populated villages can supply other settlements. Add a second route for resilience.
- **Restore access** flags isolated settlements, including centres imported without a route. Prices rise, businesses earn less and families start leaving after two days of reserves. Residents protest on day five. Restore service to bring families back, even after abandonment. The Longwater census counts these communities separately from the Sound's household roster.

## The First Machine

Open **Pip → The First Machine** or find the casebook under **Explore**. You can also encounter the photograph while exploring Last Chance in the Longwater. Opening the invitation leaves the story off. Choose **Open the casebook** to investigate. The casebook picks up historical objects you already found.

- Start with the valley records, the disconnected telegraph, or the 1938 expedition. Any of these routes can lead to Shaft No. 2. The field instruments work with sound muted.
- At the headframe, restore the cage for free. Walk with the keyboard or touch controls, or use **Survey** to travel between the eight rooms. **Surface** leaves the mine. Reopen the casebook to return.
- Contact is optional. Afterwards you can compare robot designs, consider a site charter, or follow the stone tracings elsewhere in the Sound. Only a confirmed charter can spend city funds. You can leave the council table without deciding.
- Choose **Pause this investigation** in the casebook to suspend the charter and hide local prompts. Resume from Pip or Explore. No step is required to develop the city.

Run the story checks from the repository root with `for check in after-the-rain/check-last-chance.mjs after-the-rain/check-machine-*.mjs; do node "$check" || exit 1; done`.

## Little Lantern

Old toys, films and local records turn up on foot, even with The First Machine switched off. Try **Explore → Field walks → Salt Gardens** in Port Ellis, then look for **Antiques**. Take Coast Road out of town after dark. In Spruce Narrows, the village walks include The Dry Sock and Pocket park.

The market voucher covers one of every souvenir. Click an apartment window and choose **Souvenirs** inside to unpack a purchase or move the shelf display. Restoring the climber costs the city $4,000 once. All of these choices persist with the city.

Use the arrows or touch pad at the arcade. The film desk supports pause, scrubbing and single frames. The clips are drawn locally. Enable sound for whistles and radio pulses. Run `node after-the-rain/check-lantern.mjs` for the board solver, locations, save recovery and scene checks.

## Running the game

From the repository root, run `python3 -m http.server 8080 --bind 127.0.0.1 --directory public` and open [the game](http://127.0.0.1:8080/after-the-rain/). With the portfolio's regular `npm run dev` server, open `/after-the-rain/index.html`: the dev server answers `/after-the-rain/` with the React site. The production build serves both paths.

[Game source and playable assets](../public/after-the-rain/) live together. Vite copies the directory into the Pages build. The post-build step adds content hashes to the game’s script and stylesheet URLs and an import map for its dependencies. The [Playground card](../src/pages/PlaygroundPage.jsx) uses a normal link so no 3D code or assets load on the portfolio homepage.

Run `node after-the-rain/check-region.mjs` from the repository root with Node 20 or newer. This checks the simulation and generated geometry independently of the portfolio’s React suite.

The runtime and assets are local. No keys, backend, build or external fetches are required. Opening index.html over file URLs can block JavaScript modules and WebAssembly.

- Drag to look and use WASD, arrows or the touch stick to walk. Use **Explore → Pace** on the street to cycle between 1×, 2× and 4× on foot. Your browser remembers this choice across towns, apartments, Mill River and Longwater. Hold either Shift key for 4× and release to resume your chosen pace.
- **Views** or **Explore → Auto-walk** offers four loops in Alderton and two in each other town. **North Basin alleys** and **Eastbank & the south gardens** cross the outer blocks. Choose one to start at its first stop. Use Pace or Shift to speed up. Drag to look around and the camera turns back toward the path after a moment. Stop, tap the scene, press Escape or use movement keys to take over where you are. If construction blocks a route, choose it again to plan around the change.
- **Views** or **Explore → Screensaver** alternates street scenes and aerial views in the current town, including your own projects. Each shot lasts 18 seconds. The controls fade after four seconds. Move the mouse to bring them back, choose Next to skip, or tap the scene or press Escape to return to your previous view. Both modes respect the existing city clock speed, including pause.
- 1, 2, 3 and 4 select street, orbit, aerial and cinema modes. Drag to pan in aerial view, including after closing a building design. Shift-drag to rotate, or choose District orbit. Zoom out from orbit to return to panning. **Views** and **Controls and saves** have separate horizontal and vertical drag preferences that stay on this device.
- Tap **Exit practice** on Pip’s walkthrough to return to your own city. Escape also exits practice after any open dialog is closed.
- In **City view**, tap a street, a lot or open ground to inspect it. Tap a different location to switch the inspection. On a local street, choose **Edit this block**. Regional routes stay open for through traffic. In Alderton, you can inspect land outside the fixed lots and jump to the nearest lot.
- **Build** groups projects under **Buildings**, **Civic**, **Parks** and **Transit**. Use the category buttons to jump to a section, then expand **Edit existing** to find an existing site.
- Select a building and choose **Edit this property**, open Build → Design or press B. Preview options on Building and Grounds. Studio controls collaborators and public attribution. Closing the desk discards uncommissioned building changes. Street works and preservation have separate actions.
- Enter a building name before commissioning work in Alderton or building a project in town. To change just the name, select the building and choose **Rename** or press Enter. Renaming is free, even during construction or under preservation. Clear the field and choose **Rename** to restore the default. Escape cancels an unsaved name while typing.
- The starting redevelopment site is Terminal Yard. In Studio, relocation offers only a vacant site that fits the original building, keeping the entire lease book together. Choose **Preview Pip’s design** for a first concept. This replaces your draft. Choose **Commission** to start work, then select Views → Walk to see the site from the sidewalk.
- M opens the Sound Line timetable. Explore either platform using its lift, or board to travel to the opposite end. The ride advances to the next train.
- P enters and leaves photo mode. F downloads the view. On a touch screen hold the photo view to download and tap to return.
- Choose **Views → Share this view** to share without downloading. After a capture, tap **Share photo** on the thumbnail or reopen **Views → Share last photo** before reloading the game. Journal photos also have a share button.
- In the share sheet, select Threads, Bluesky, or X if available. The web buttons copy the image and open a draft with the location and game title. Paste the photo into the draft or attach the saved JPEG if copying is unavailable. You confirm the post in the app or browser.
- Use the treasury for city metrics and upgrades, the clock for speed and weather, and the speaker to enable the synthesized soundscape. Station speech depends on browser voices.
- Controls and saves shows the active renderer and live frame rate. Automatic resolution adapts to measured performance. On devices without WebGL 2, the software renderer uses simpler reflections and reduced resolution in motion, then restores detail when you stop.
- Saves use browser storage. Export or import a JSON city file under Controls and saves. Import shows both dates and offers to export the current city before replacement. Cancel or press Escape to keep playing. If a damaged save cannot be backed up, the game disables autosave. Use Download unreadable save to keep the original bytes, then Replace unreadable save to explicitly start saving again.
- Keep one tab open for the city. If you see **Saving off**, export any changes you want to keep in this tab. Close the other game tab, then choose **Controls and saves → Reload saved city** to resume the saved copy.
- If browser storage is full or blocked, **Import city** offers to open a valid file for this session only. Cancel to keep your current game. Continuing leaves your browser save untouched and disables saving in this tab. **Export city** before closing or reloading. Once storage is available, reload and import your latest file to resume saving.

## Everyday life

- Walk along Alderton’s main street or promenade when it rains to see couples sharing an umbrella. On a clear evening around 17:50, look for a photographer on the west promenade and watch their companion turn toward the Sound.
- Visit a café between 08:00 and 11:00 on a weekday. Look for the silver-haired reader by the window. Residents who already have the seat keep it.
- In an apartment, choose **Lobby notes**. Walk up to the board or choose **Read notes** for a larger copy. One note changes every two days. **Return to apartment** takes you back to the same unit.
- Ride a local bus in damp weather between 06:30 and 21:00 and look left at the front window. You can also see the drawings from the curb. Every third circuit the driver waits an extra three seconds at the first stop for a runner who waves on boarding. The route planner shows the average cycle time.

## Meet the Pips

Tap a companion on foot or open **Pip → Meet the Pips**. Pick a nearby companion to see its activity, model, battery, interests and friends. On an open stretch of pavement, **Watch on the street** frames the Pip for up to ten seconds. Drag or walk to take the camera back. A resident’s **Day** page also links to their Pip. Nicknames are local to the saved city.

On Alderton’s east sidewalk, look for the station cat. Listen for chirps when two Pips meet. A reunion on another day can introduce their people. Pips can learn interests on the job and return to a former address on Sunday mornings after their person dies. Your own Pip keeps dated encounters, city changes, return visits and photographs under **Pip → Memories & photographs**.

Open **Pip → Pip workshops & charging** to visit a staffed counter or a charger. Pick up the free finish at the Quay Pip Museum. The six other locations each offer a different finish for a one-time $1,000 from the city treasury. Visit Spruce Narrows for the storm memorial. Public charging is free and automatic. To add a charging bench, give a building at least 4 m of setback and change **Setback use**.

Only companions near the camera need individual movement. Charge and friendships persist across trips. Ordinary street poses are recreated on arrival. The city retains up to 128 inherited or independent Pips, favoring the regular cast and people the player knows.

### Robot culture

Watch a pair of Pips meet. Each aerial tips in time with its own chirp. Look for the same double lift on machines around the Sound, including the shark-painted construction drones. Bracken carries a patch of moss on each shoulder.

**Pip → Pip workshops & charging** offers a local walk to each scene. In Alderton, three crew Pips take their noon break beside the Quay Pip Museum until 1 pm. At Orchard Repairs in Alder Flats, a retired street sweeper holds a flower garden. In Spruce Narrows, watch the postal walker deliver letters between 8 am and 7 pm. Its bags carry stickers from Mercy Harbor, Black Bear and Widow’s Inlet.

These details are optional and independent of The First Machine. Run `node after-the-rain/check-robot-culture.mjs` to check the animation timing, audio range, schedules and walk destinations.

## Robotic forest rangers

Choose **Explore → Robotic forest rangers** or open the Longwater atlas. Follow Bracken in Cathedral Groves, Sedge in Blackwater Muskeg or Rowan at Mill River in Lower Longwater. Walkers can also join a passing ranger within 18 metres. Drag to change the view. Walk, use the joystick or select **Stop following** to leave.

Each circuit takes about a minute. Within 8 metres, stay through the middle of a stop to record soil sampling, balsam removal or care for an injured fawn. The results are under **Field notes → Robotic forest rangers**. Balsam is pulled once per outing. Later laps check for regrowth. The nine observations persist across saves and do not affect timber or cash.

Run `node after-the-rain/check-forest-rangers.mjs` to check the routes, animations and saved observations.

## Longwater Listening Station and storm repairs

Open **Explore → Longwater Listening Station** or choose the station in the Longwater forest atlas. On foot within 25 metres, **Listen to tapes** opens three nine-second recordings. Each has a pulse strip, a description and an operator’s note. Play starts audio only for that tape. Switching reels, leaving the archive or hiding the tab stops playback.

In the 3D clearing, change the outing time to see Jo and Inez arrive at dawn, eat lunch at noon or take the forestry shuttle at dusk. At night the dishes run unattended. The crew follows the outing’s time of day, separate from the city payroll. Software mode shows a simplified building and dishes with the same tape archive.

In all seven Sound towns, **Heavy rain** ending starts three automatic maintenance jobs. The first machine seals a sidewalk crack. The next clears a drain. The last resets a slab or replaces a plank on Red Bridge or an island boardwalk. Jobs start 40 simulation seconds apart and run for 30 seconds each. They resume with the city save and have no cost or impact on travel.

Open **Explore → Storm repairs** or **City clock → Storm repairs** to preview any job locally, even while paused. Each demonstration moves the camera to the site and leaves the city clock settings and weather alone.

Run `node after-the-rain/check-listening-repairs.mjs` to exercise signal generation, storm transitions, reloads and all 21 visits.

## Northern Lights

Select **City clock → Northern Lights · Clear at 23:00** to set tonight's weather and move to a local lookout. In Alderton this takes you to the West Promenade pier. Each of the seven communities has a different view. On a Sound Line train, the camera turns toward the window and the ride continues. The shortcut keeps your date and simulation speed.

The lights also appear naturally on clear nights from 20:30 to 05:30. Look northwest, especially between 22:00 and 04:00. The display varies by night and is fainter from May through August. Clouds, rain and snow hide it. In Longwater, set the outing controls to **Clear** and **Night** and look up through a gap in the canopy. In town, use photo mode to capture the sky and reflections. Software rendering uses a simpler animated sky.

Run `node after-the-rain/check-aurora.mjs` to check the viewing hours, weather, camera shortcut and software sky restoration.

## Schools, accessibility and local music

Visit a town and open **Manage**. Each of the three panels links to individual residents. **Build → Schools, accessibility & music** opens the same tools. In Alderton, choosing a facility previews it on an available surface lot. Change a different parcel through its Design menu. Elsewhere, place and rotate the project with the town editor.

- **Schools & childcare** shows local enrollment and waiting lists. Childcare takes ages 0–4, elementary takes 5–11 and secondary takes 12–17. Childcare runs weekdays year-round. Schools take July and August off. Older neighborhoods contribute age cohorts and existing capacity. Children in editable homes try the nearest reachable new campus with an opening, then an existing local school. Where there is no mapped school, the neighborhood annex uses the green as a meeting point. Follow a child or a teacher from the panel. The outdoor scene represents the school day at the gate and yard. Classmates build friendships over repeated days. Residents enter the existing adult job system at 18, and school provision influences family moves.
- **Accessibility** lists representative trips for residents using wheelchairs, walkers, canes and mobility scooters. Five town-wide projects address crossings, sidewalk surfaces, slopes, entrances and boarding. Route estimates use endpoints, district terrain assumptions and distances. An accessible bus line with separate stops within 32 m of the two ends can bypass street barriers. Step-free entrances still matter. Access affects school placement, some errands and evening outings. The normal collision grid animates trips. Individual curb geometry, bus transfers and lift interiors are not simulated.
- **Local music** lists the band, performers, showtime, audience reach and recent history. In a new city, select **Visit at 21:00** in Alderton to see Stay Loud play The Rain Check. Enable sound and approach the musicians. The visit sets the clock on the same day. Performances and friendships settle once at midnight, including during calendar advances.
- Each town starts with one band drawn from residents. Friday and Saturday are show nights. A local bar or hall adds Thursday. Tuesday practice also expands to other free evenings with rehearsal space. Every 24 rehearsals produces a record. Independent record shops help releases find listeners. After 120 shows the group takes a 42-day break. Players can fund an annual festival on the first Saturday in July. Performances use existing bar interiors, local greens or the forecourts of new music buildings.

Run `node after-the-rain/check-community.mjs` to exercise all six projects, enrollment, class friendships, mobility upgrades, performances, band history and save migration.


## Playing on a phone

- Drag from the lower left to walk and use your other thumb to look around. A short tap still selects objects. In aerial views the stick stays fixed so you can pinch anywhere to zoom.
- Open **Controls and saves** for a fixed walking stick, separate street and aerial sensitivities, independent horizontal and vertical inversion, or controls that stay visible. **Views → Recenter camera** levels the view on foot or reframes the district from above.
- After four idle seconds on the street, tap the view to bring the controls back. Nearby actions stay available. Tap a resident, pane or lease sign, or use the highlighted action when one appears.
- In portrait, drag or tap the handle above a panel for quarter, half or nearly full height. Pull down to dismiss ordinary panels. Drafts and pending decisions keep their own controls.
- **Views → Photo** includes a framing grid, a shutter, and a Share button that downloads the picture if file sharing is unavailable. Hide the controls and tap the scene to restore them. Guides stay out of the saved picture.
- **Balanced** targets 30 fps. **Saver** caps the game at 24 fps and **High** at 60 fps. Automatic resolution responds to the measured frame rate. Fixed resolution overrides the automatic pixel budget. Moving reflections and distant precipitation use less detail during phone play. Photo mode restores the detailed effects.
- These preferences stay in this browser, separate from your exported city.

## Books of the Sound

Open **Explore → Books of the Sound** or press **R**. Choose **All 20** for the full Central Library catalogue. Each book is free to read from the beginning through its last section. The city and journeys pause while you read. Scroll through a section, change sections with the arrows or contents menu, and use **Escape** or × to return to the same spot.

- Walk into a bookshop for its own shelf. Find secondhand inscriptions at The Rain Check and the Willow Lane book box. Try the Read control in a flat, on a train or on a ferry. In Longwater, **Read guide** opens the illustrated field guide.
- **My shelf** includes your reading history and collected copies. The browser stores the chapter, relative scroll position, finished status, signatures and type preferences separately from exported cities. Manuscripts and images load only when opened.
- Residents recommend books from their profiles. The nine local contributors also link back from their books. Every third city day, look for a reading at Spruce Books or Alderton Central Library. Read along anywhere or visit the venue that day for a signature when the author is available.
- The city planning book, field guide and glacier archive have local supplements. The historical plates use the game's Stillwater scene with reconstructed earlier ice positions. The contemporary ice survey uses the save's annual retreat.

The numbered manuscripts in `public/after-the-rain/books/` use one `# Heading` per section. Blank lines separate paragraphs and single line breaks preserve verse. Keep the numbers stable for existing bookmarks. Run `node after-the-rain/check-books.mjs` to check catalogue coverage and the optional browser smoke test to compare every displayed section with its manuscript.

## Feedback and playtesting

Use the **Feedback** speech bubble in the top left, including during loading and travel. In walkthroughs, look at the bottom right. Full-screen tools and dialogs have their own speech bubble. **Pip → Send feedback** and **Settings → Send feedback** also open the [feedback form](https://after-the-rain-feedback.coatedcycle1.chatgpt.site/) in a new tab.

Select a topic and enter a message. A location and up to four screenshots or screen recordings (25 MB total) are optional. The game sends no save or contact details. Wait for **Feedback received** before closing the form.

Run `node after-the-rain/playtest.mjs` with Node 20+ from the repository root. It runs each check in a separate process, continues past failures and exits unsuccessfully if any check fails. The long run covers 50 years. To reproduce a failure use the command printed above the failing check.

For an optional browser check, install the Python Playwright package and its Chromium browser, then run `python after-the-rain/browser-smoke.py`. Set `CHROMIUM` to use an existing Chromium executable. This check starts a local server and uses disposable browser profiles. It covers landscape onboarding, both Spruce Books shifts, Northlight relocation, concurrent tabs and recovery from a failed write.

The stress test uses a synthetic city. It checks a transit-first network against opening driving share, samples resident walks on a cruise day, forces a municipal deficit with excess crews and follows a displaced household through the housing search period. The driving model currently has a 9% minimum. These checks exercise the simulation without rendering screenshots or reading player data.

## Population and migration

Open **Manage → Population & migration** to compare the Sound and its seven communities. North Basin belongs to Alderton. Existing saves start recording demographics on the day you load them, preserving earlier timeline entries.

- **Growth** shows births, deaths and moves for the selected year. After 90 days, the five-year projection extends the average change over up to five years of records.
- **Moves** maps transfers between towns. These cancel out across the region. The panel also tracks new students, graduate retention, former visitors and recruits. Select a recent arrival to see their story, work and local ties under **Household**.
- **Ages** counts members of managed households, including those looking for new homes. Existing neighborhoods, subdivisions and station quarters use estimated age groups. Sound University and Port Ellis Maritime College have four overlapping classes in dormitories. Students renting in town have individual leases.
- **Housing** reports vacancies, rent stress and the extra homes needed to reach 5% vacancy. In Alder Flats, Foxglove, Stillwater and Port Ellis, select **Private housing · East Road** to zone or withdraw lots. Four sites per town start zoned, with another four available. Developers finance projects when demand, rents, land availability and occupancy support construction. A fifth of units are reserved at affordable rents.

On each civic day, residents can age, welcome a child, inherit a lease, move or die. A lease supports up to four family members. Displaced households have three days of local priority before they also seek a home in another town. New arrivals apply after those searches. Employers, transport, services, rent, tourism and local relationships affect who moves and who stays. Street safety estimates conditions from the built environment. Job losses can reduce local trade and prompt departures until employment recovers.

## Playing over several years

- **City clock** advances one day, one week, to the next March, June, September or December, or to the same date next year. February 29 advances to February 28 in an ordinary year. Confirm the target date, then use **Stop here** to keep the days already simulated. The city returns to its previous speed, including pause. Construction, gardens, housing, commerce and families continue during the skip. The travel clock and camera stay put.
- **Manage → City timeline** shows the current year and annual summaries with regional population, project and arrival counts, and up to three examples each of projects, new households and news. Earlier saves start a timeline on the date loaded. Letters still includes the latest 65 detailed entries.
- Tap the balance or **Manage → Treasury · Income & municipal bonds** for the next civic grant, shipyard booking costs and launch payouts, and ways to earn daily taxes and fees. New cities start with $2M. Each older save or imported journal receives a one-time reset to $2M on first load, including cities above $2M.
- At 06:00, noon and 18:00 the city receives a quarter of its estimated positive daily balance. Midnight reconciles what was paid with actual earnings, then services debt before paying for rail construction. Moving the clock by hand does not earn installments. Grants and contract payouts arrive separately.
- In **Build**, select a building design or a town plot. **Project budget** estimates how many game days it will take the additional operating income to cover the price, including financing fees. It holds occupancy constant and excludes grants and reserve limits. A project can add homes without generating enough income to pay for itself.
- Choose **Finance · 20% now** to borrow the other 80% with a fixed 5% fee on the amount borrowed. Repayment starts at midnight and runs for 90 days. **Treasury → Municipal bonds & repayments** or **Review municipal bonds** in the design desk offers $250k, $500k or $1M for general use. Review the quote and issue the bond for a fixed 8% fee over 120 days.
- Up to 12 contracts and $2M of remaining repayments can be outstanding. Missed payments carry forward without penalties and block new borrowing until caught up. Paying off all loans early includes fixed fees. Run `node after-the-rain/check-finance.mjs` to verify payments and save upgrades.
- **Treasury → Daily budget breakdown** lists costs for buildings, grounds, rail and active ferries. Midnight forecast includes affordable construction payments and marks any rail line expected to pause. Each midnight, public services receive 75% of the operating surplus, rounded down to thousands. The city saves the remainder up to $3M plus 20 days of upkeep, capped at $6M. Surpluses above that reserve go back to residents. Existing savings, grants and shipyard payments can exceed the limit. Deficits draw down cash to zero.
- **Satisfaction** reflects walkability, architecture, culture, transit and neighborhood character, with adjustments for rent, food access, congestion, disruption and housing problems. It contributes one fifth of the living conditions component of Alderton’s migration calculation. Other communities use their own local conditions. **The view from the train** pays $750k at 76 beauty, 73 walkability and 65 satisfaction. Previously awarded grants remain complete.
- Alderton records the loss of a beloved landmark at its address. Demolition permanently reduces neighborhood character by one point per distinct site, even if the site becomes a highway ramp. Moving the original building preserves it. Check the design forecast before commissioning a replacement. Older saves begin tracking losses when loaded.
- In Alderton’s **Studio**, Pip and the Robotics bureau use one available crew per project. Your team affects the price and construction time. Identical designs earn the same neighborhood character with any team. The city records the design team automatically.
- Pip varies proposals that would repeat the site or last preview. An unavailable **Commission** button explains what needs changing. In town, **Build anywhere** shows the current and projected use of the 440-point detail allowance.
- **Views → District orbit** centers on the district. The dusk preset recenters orbit too. Selecting a landmark or editing a building still frames the subject.
- Browser autosaves compact resident journal fields. The settings badge warns about low storage or failed writes. Export a plain JSON copy under **Controls and saves** before switching devices or opening an older version of the game. Imports accept legacy and compact records up to 16 MiB.

Run `node after-the-rain/check-longrun.mjs` to simulate ten years with the game's own clock and four photo prints. Pass a larger year count, such as `node after-the-rain/check-longrun.mjs 50`, to exercise more generations. The check uses stand-ins for browser drawing and storage, including a failed save and retry.

## Getting around

**Explore** leads to walks, outings and regional travel. **Build** offers design tools, local projects and bus planning. **Manage** includes the newspaper, letters, housing, businesses, energy and the treasury. **Map** opens the regional plan. **Pip** suggests a next step and keeps the resident directory, postcards and memories. **Views** switches cameras. Choose **Views → City view** to look down on the city. Select **Walk here** to return to the street.

Use the **magnifying glass**, **/** or **Ctrl/⌘ K** to search across the game. Try “money” for the treasury, “Spruce Books” to travel there, or enter a resident, author or book title. Tap a result or use the arrow keys and Enter. Escape clears the query, then closes search. In a menu, **Search everywhere** carries your query over. The game pauses while you search. Available tools and residents follow your current town.

Tap a landmark sign on the street or in City view to go straight there. Tap the pin beside your location to hide or restore signs. Explore also lists landmarks outside your view. For other towns, tap a name on the map and press Go.

Explore, Build and Manage put common actions on labeled icons. Scroll for more tools or use search, which also looks inside existing property lists. Escape clears the search and restores open lists. Press Escape again to close the panel. The balance opens the treasury. Population is under Manage, and sound is in Settings.

- Pip considers active play time, previous actions, current location, transit petitions and discoveries. Select **Maybe later** to defer a prompt for five minutes or dismiss that suggestion for this city. All systems remain available. Some outings stay hidden until encountered.
- Choose **Manage → The Alderton Journal** for local coverage and links to the relevant decisions. **Hear from neighbors** links notes to the resident journal when a lease exists. Cottage notes use representative households.
- Choose **Build → Eastbank** for new land in Alderton. Old 24-site saves keep their addresses. Towns extend east to 196 m and include an East Road or Cedar Walk shortcut. Building restrictions still protect transport, existing landmarks and shoreline.
- **Manage → Local economy** opens the town's business register. The original six grants and seven additional shop invitations are under **Opportunities → Quick invitations**.
- In the bus planner, **Suggest route** compares connected street routes by estimated access, petitions, destinations, cost and cycle time. **Compare widest reach** previews the candidate covering the most households. **Fit stops** keeps your sketch. Undo or adjust either proposal before starting service. Counts use straight-line distances within 32 m of a bus stop, including occupied homes and mapped cottages. They exclude transfers and passenger-level routing.

Run `node after-the-rain/check-discovery.mjs` alongside the other checks.

## Food of the Sound

Open **Explore → Food of the Sound** to find seven local specialties. Walk to a stop in your current town and open its street note. The guide counts existing postcards, so earlier visits still count. On Ferry Green, look for Sound Coffee Company on the cart. Eastbank has Alderton Teriyaki. Foxglove, Stillwater, Port Ellis, Bellhaven and Spruce Narrows each have another stop.

Use **Open a branch** in the guide or **Build → Restaurants & fast food → Food of the Sound** to recruit a kitchen. Existing bars, cafés, grocery stores and ferry counters also carry local labels. In an apartment, select **Kitchen** to see what the household keeps on the counter. Packaged goods are scenery. Only business leases and existing grocery coverage affect the budget.

Run `node after-the-rain/check-regional-food.mjs` to check the walks, displays, branch menus, taproom hours and save recovery.

## Restaurants & fast food

Open **Build → Restaurants & fast food**, or tap a compatible **FOR LEASE** sign to fill that exact unit. Browse 67 menus, review dishes, opening hours, space, jobs and the one-time grant, then select **Open here** at the address you want. If you need a new building, plan a commercial kitchen or a three-kitchen food hall and return to its sign when construction finishes.

- The 14 fast-food counters start at 16 m² and cost $36k each. Try Pav Express, Boxcar Teriyaki or Green Buoy. The Night Owl Diner, vegetarian Third Shift, Ellis Drive-In and Beacon Burger serve customers 24 hours a day.
- **Local menus & hours** lists your restaurants. **Step inside** takes you through the door. On foot, choose **Restaurant menu** to see all the kitchens at that address. A mixed market shares one interior. A bookstore keeps its book displays and reading controls.
- Expand **Today’s shifts & guests** to meet local employees and customers. Pick a resident and tap a stop in their day to see them serve at the counter, take a break or eat at a table. Overnight kitchens use staggered shifts. A relief server covers gaps, including the change of day. Communities with few available residents rely more on background workers and customers.
- The grant opens the lease and starts hiring immediately. Sales settle next budget. Regional produce, provisions or catch affect costs. Different menus compete less directly than duplicate branches. Kitchens under one roof share nearby household visits. Check **Manage → Local economy → Businesses** for staffing and finances.

Run `node after-the-rain/check-restaurants.mjs` to check menu choices, placement, overnight service, shared traffic and save recovery.

## Local economy

Each of the seven editable districts has its own commercial market. Your treasury, electricity and supply chains are regional. Open **Manage → Local economy** in the town you want to develop.

- **Overview** shows available premises, employment, housing pressure, net revenue, a suggested business, recent events and trade flows. A budget period is one civic day. Pause with the clock to compare sites.
- **Opportunities** includes resident proposals and recruitment for 36 sectors. Try funding Anika Patel’s bakery in a new city. A founder can take a $24k loan with twelve $2k payments, receive twelve periods of rent relief for $36k, or start a worker cooperative for $12k. The cooperative gets extra local demand. Follow a founder from the business register to see the workplace in their routine.
- Click or tap **FOR LEASE** or **CLOSED · FOR LEASE** to recruit for that exact unit. Choose a compatible resident proposal or business and review the terms. You can also select an available unit under **Local economy → Businesses**.
- **Recruitment** ranks actual vacancies across eligible towns. A bid must reach 48 points and match the strongest competing address. Check the terms before signing. A losing offer can send the firm to the competing town without spending your grant. Larger employers can raise asking rents and draw objections. Housing support, workforce terms, efficient machinery, smaller projects and tax relief have different costs and effects.
- **Explore → Office** takes you to Eastbank House or the Alder Press Building in Alderton. In Port Ellis, use **Explore → Ellis Port Office**. Visit around 10 in the morning to see people at their desks. Tap a worker and choose a time in their journal to follow a shift, lunch or an occasional cigarette break outside. Office staff come from the current tenant roster. Each visible floor shows up to six people at once. Following another employee brings them into view.
- On the first load of an older city, the two Alderton buildings use untouched Eastbank sites only. If fewer than two are available, the game adds only what fits. You can also choose Offices as a commercial layout and attract your own tenants.
- **Businesses → Build commercial space** starts a mixed-use design in Alderton or a street shop in a town. The same options are in the building editor. Choose **Flexible shop** to pick a storefront yourself. Other ground-floor layouts take their storefront from the tenant. You can convert any number of upper floors to offices, including all of them. Housing capacity and public review account for the conversion. Markets, incubators and food halls pay rent to the town and cost $2k per period. Changing the ground-floor use ends leases. Groceries retain their separate placement and walkable interiors.
- **Policies** sets local priorities. Automatic applications are on by default. Every fourth budget a town can accept a suitable tenant or a second branch. Turn this off to reserve units for your own offers. Public broadband, training, freight, rent relief and local shopping programs cost money each budget.
- **Businesses** shows openings, hires, last-period accounts and forecasts. Watch for six losing periods, after which an operator can relocate or close. Relief resets the loss counter. After a closure, that sector waits 24 days in that town before founders or automatic leases can return. Automatic retries also need a profitable forecast under low-season conditions. Eight strong periods can fund a neighborhood market and twelve can trigger expansion. Hotels and outfitters face a low season during the last twelve periods of each 48-period cycle.

Regional supply is modeled in aggregate units per period. Food stores, shipyards and businesses generate orders. Connections and local production affect input costs. Companies add electrical load and unconnected islands use diesel. Household customers choose the nearest business in each sector. Staffing draws from eligible local residents, with remaining jobs represented by the wider region. Three residents with special ferry schedules retain those stories. Employment changes routines and market demand. Household income remains a separate housing simulation. Most businesses are visited from the street. Alderton bakeries in the primary ground-floor unit also have a walkable interior.

Run `node after-the-rain/check-economy.mjs` to exercise migration, competition, founder routines, leases, budgets, commercial fit-outs, regional supply, power, recovery and closure.

## Custom architecture

In **Build → Design → Building**, pick a design or draw your own. Adjust the left and right setbacks to move the side walls independently on a fixed lot. Align to one side to keep that wall in place while changing the width. **Depth** moves the rear wall while keeping the storefront in place. **Setback** shifts the whole building away from the street without changing floor area. Under **Covered walk**, choose a canopy or a columned arcade. The arcade leaves an open path through the middle and along the storefront.

Open **Build → Design → Building → Draw custom architecture** in Alderton, or **Build → New building → Draw custom architecture** in a town. For mixed-use buildings the six-by-six drawing sets the shape above a shared ground-floor shop. Schools, childcare and music facilities keep their service floor, entrance and original use. Erase removes upper floors on these buildings and Lift is unavailable. The street is along the bottom. Drag the world beside the panel to orbit.

- **Build** paints bays from the podium to the selected top floor (1–24). **Erase** opens a roof terrace. Use **Clear** to start with just the shop.
- **Reclad** changes materials and windows without changing the shape. Trim color applies to the whole building. The editor remembers the last compatible tool on this device.
- **Lift** raises the bottom of a bay. To draw a skybridge, paint two eight-story wings joined by a strip. Choose Lift, set the start floor to seven and drag across the strip between the wings. Any raised section must connect on a shared floor to a section reaching the podium. Red bays need support.
- **Undo** and **Redo** work one stroke at a time. **Rotate** turns the plan within the site. **My blueprints** stores up to 24 named designs in this browser for reuse on other sites.
- **Use design** returns to the proposal. Adjust the site dimensions, storefront, affordability and grounds, then commission or build as usual. Cancel or Escape discards the sketch. The city file retains plans in built projects and pending commissions. The separate blueprint collection stays on the device.

Floor area determines the building charge and housing yield, with the existing local pricing and housing rules. Apartment previews place the window at an occupied corner on the selected floor. Furnishings still use the representative apartment layout. Run `node after-the-rain/check-architecture.mjs` to verify geometry, support, housing and save compatibility.

## Natural history with Pip

Open **Explore → Natural history** in any town. The same guide is in **Field walks**. Try **Watch · Seals & orcas** in Alderton. Stay through the first splash and the quiet stretch that follows. In Foxglove, listen beside the feeder. At Bellhaven, follow the silver fish above the pier.

- On foot outdoors, tap **Explore → Crouch** or press **C**. Walk slowly while crouched. Tap **Stand up** or press **C** again. A nearby **Inspect** or **Observe** button also works with **E**. In orbit, Q and E still change elevation.
- **Walk to the moss** leads to a hand-lens site. In Stillwater, choose **Walk to the seep**. Magnify the scene, pause the motion, and compare a downpour with the first dry hour. Reduced motion starts the lens paused.
- **Pip → Pip’s field journal** keeps sightings. Try the crow’s white feather, the Red Bridge dipper, the otter, Old Button and Marmalade. Territories can pass to a new animal. The dated pages retain the first and seven most recent entries for each of up to 96 subjects. Save a camera mark on foot, return to it and compare prints. Each town keeps one pair, including crouching height. Season previews label manual entries separately.
- Use the tide table in Alderton, Port Ellis, Bellhaven or Spruce Narrows. Walk past the tide staff toward the pools when they emerge. Rising water guides the player back up the ramp. The simulated tides are for the fictional Sound.
- Find the local habitat walk in each town. Compare the fenced and open willow plots on Spruce Narrows after 90 days and one year. In Foxglove, watch for bees visiting native flowers.
- **Manage the salmon run** connects Stillwater’s spring channel and fallen wood to Bellhaven’s shifts and daily receipts. The June fry count affects returns three years later. Season previews change the scenery while revenue follows the civic date.
- Walk Stillwater’s moraine and revisit the brass nail on 13 November. The simulated ice front retreats up to 48 metres over 60 years. The shelter can move after eight years. The survey point stays at the lodge.
- In Lower Longwater, return to the berry plot at the Mill River trail sign. Compare the logged stands on both sides of the trail and look for winter windthrow. The scenic train passes the same changing forest. Storms, new growth and guide observations follow elapsed civic days.

The field studies draw on Richard Carstensen, Robert H. Armstrong and Rita M. O’Clair, *The Nature of Southeast Alaska*, third edition (2014), particularly pp. 31–51, 80–96, 130–131, 169–180, 192–200, 220, 230–232 and 252. The characters, terrain, budgets and compressed timescales are fictional.

## Field walks and the seasons

Read the [original source register](SOURCE-REGISTER.md), [world bible](WORLD.md) and [integration plan](WORLD-PLAN.md) for the starting material, the new writing and the implementation boundaries. The original 48 city parcels, station numbers and public ferry network stay in place.

- **Explore → Field walks** lists nearby walks. Select a place to visit it, or walk there from the district map. Open **Street note** on foot. The 25 new postcards share their locations with the notes. A counter, notice or public shelf can stand for a business even when its neighboring parcel changes use. These stops do not all have interiors.
- Look for the passenger register at **Cruise Pier**, the dance card at **Montane** and the nail at the **glacier lodge** in Stillwater. Each visit adds to a tracing. The passenger photos line up along the same ridge. The historical print and the annual survey share a fixed ridge. The glacier recedes and exposes new ground.
- Open the four cards opposite the station, or expand **Terminal Yard** at its design desk. Choose flats, ticket hall, park or parking as a starting point. The hall is a covered civic plaza. Edit, cancel or commission as usual. No choice grants a cruise concession.
- **People of the Sound** includes nine cottage residents in Stillwater, eleven in Port Ellis and six in each other valley and island settlement. Their cottages belong to the background population. They have routines, wishes, photos and journal pages without taking an editable home or a payroll vacancy. Try following Fen Arlo at the overlook or Su Reed at the winter circle.
- **City clock → Season** follows the date by default. Let the year run or use **Preview next festival** to cycle through six repeatable occasions. A selection stays in effect until you change it or advance the calendar. It can alter weather, visiting trade, routines and hydro demand. It skips no budgets, birthdays or construction. **Follow calendar** returns to the current civic date. In spring the first clear weekend triggers First Dry Day. Later come the July choir, August berry picking, September supper and Last Ship Day, November market and December lights. Try Willow Lane at 17:47 or Ferry Green at 18:00.
- **City clock → Preview cruise day** opens the Last Ship Day itinerary. If a ship is already scheduled, choose **Ship day · Open itinerary**. Pick an arrival, excursion or return to set the hour and move to the action. Return to **City clock → Season → Follow calendar** to end the preview.
- Look for guides carrying colored pennants, passengers photographing landmarks and the striped print stalls. The crowds represent a sample of the manifest. Gold excursion coaches serve the mainland. Sound Line platforms see tour traffic where rail is running. Passenger groups and transit boarding are local scenes, with no persistent passenger records between towns.
- **Local economy → Overview** shows projected shop visits. For balance, eligible operating businesses share visits from 36% of the scheduled passengers and 60% of the local spending estimate, rounded down to whole thousands for sales. Accounts settle at midnight. Run `node after-the-rain/check-cruise.mjs` and `node after-the-rain/check-economy.mjs` to check the tours and the ledger.
- From May through September the representative outside ship calls every fourth day of the month and on September 30. Choose **Summer** and open **Field walks** to set the hour for a call. The ship spends six hours at Alderton, then moves to Port Ellis. Three excursion parties split inland. Bellhaven hosts the last landing. Spruce Narrows gets a sail-by only. The call card estimates a $40 purchase per visitor at that stop and shows the local share. Visitor demand affects businesses. The spending estimate never goes straight to the treasury. With Stillwater commissioned, one mainland connection draws 3 MW during the Quay or Ellis call.
- **Manage → The Alderton Journal** carries the local column. Neighborhood notes include a request from the current town. Try **Local economy → Opportunities** for new employers, with quick invitations for seven additional storefronts.

Older cities default to calendar mode. The optional `sound` record stores the season selection and last qualifying dry day. Walk finds use the existing postcard list. Run `node after-the-rain/check-sound.mjs` to check migrations, schedules, people, shop identities, observation points and prop budgets.

## Postcards

Pip keeps a checklist of 50 places and outings that are easy to miss: the platform lift, orca watch, the glacier, the floatplane pier, Friday market, a night walk and more. Open it from **Pip → Postcards**, **Controls and saves** or press **J**.

- A postcard is found by visiting the place or taking the outing. A short notice confirms each one.
- **Near you** lists postcards reachable from the current district, with **Show me**. **Further afield** offers **Take me there**, which opens regional travel to the right town, or the ferries from an island.
- About a minute into a session, and every few minutes after, a gold dot on **Pip** signals a suggestion when no panel, ride or outing is active. Open **Pip** to see it. Dismissed suggestions are saved per city. Turn hints off at the bottom of the list. The setting is stored per browser.
- Found postcards are saved with the city in `found`. Older saves start with none. Practice does not count.
- [postcards.js](../public/after-the-rain/postcards.js) holds the catalog. Each card names the action that shows it, the actions or live state that count as finding it, and a destination town. Run `node after-the-rain/check-postcards.mjs` after adding a card.

## Code

The included build of Three.js r170 supplies geometry, vectors and intersection math. Its license is included beside three.js. All city models, textures, lettering and sounds are generated by the game. game.js contains the district, simulation, UI, procedural asset generation and camera systems. gpu.js implements WebGL 2 shading, reflections and screen-space effects. raster.c provides the software rasterizer and shared shadow map. Rebuild `public/after-the-rain/city.wasm` with Zig 0.13 using `sh after-the-rain/build.sh` at the repository root. The prebuilt binary is included.

Pip uses weighted local preference history. The editor is procedural and parcel based. Residents, traffic, economics and weather are simplified simulation systems. The game has no external AI or network calls for these systems.

## Regional planning and practice

- Start the seven-step practice walk from the opening letter, Pip's journal, or Controls and saves. Practice uses an isolated city in memory. Leaving practice or reloading restores the normal city.
- **Map** pauses the city clock and opens a north-up local plan. The blue dot marks your position. Use the town list to inspect other districts. Alderton Quay and North Basin share a district. Drag to pan and pinch, scroll or use the zoom buttons for more detail. The scale bar measures street metres.
- **Region** shows all districts and their transport connections. Select a district to open its local map. Highways, detached housing and rail have separate layers. Pale dotted lines are proposals, amber dashes show construction and solid teal means service is open. Routes between the insets are schematic because the game loads most districts separately.
- **Mill River** follows the continuous 2.4 km route from the Quay to Stillwater. This view uses the Quay's coordinates, so Stillwater is rotated 180° relative to its local plan.
- Local maps and bus planning use the same scene builders as the game. Run `node after-the-rain/check-map.mjs` to check geography, project updates and route alignment.
- The Regional transport controls affect car traffic volume, driver mix, congestion and walking conditions. Autonomous cars carry a roof sensor and start sooner at a green light. Vehicle motion is scripted. The simulation does not plan individual trips.
- Choose Single-family home under Design to build a detached house. On the regional map you can also open subdivisions of 42 homes. These occupy farmland and affect the regional housing supply. Closer connections give remote supply a larger effect on the Quay.
- Open the treasury to see typical housing and borrowing costs. The trend line covers up to 20 budget periods. Estimates are fictional game mechanics. Beauty attracts demand while added supply lowers prices, all else held equal. The editor shows immediate effects based on current demand.
- **Build → Highways & exits** or **Map → Build highways** opens the road planner. Pick a route number on the map or use the list. Widen any of six roads, or build a new Alderton–Foxglove or Alder Flats–Stillwater bypass. Each decision affects direct trips between its two endpoints. North Basin shares Alderton's roads. Islands keep their ferry and air connections.
- The city prepays $440k–$1.25M before exit upgrades. Allow 16–48 days on the calendar. Widening delays cars by 15% during construction. Bypasses leave the existing road clear. Once open, highways cost $8k a day for a widening or $12k for a bypass. See **Manage → Treasury · Income & municipal bonds → Daily budget breakdown**. Choose the existing junction, an outer exit ($110k and $1k/day), or a central ramp ($160k and $2k/day plus property and relocation costs) at either end. Check the acquisition preview for lost homes, businesses and displaced households. Confirming clears the site immediately. Displaced residents enter the housing queue.
- Reopen the route in the planner to cancel works for 5% of base cost or retire a highway for 28%. Add $45k per cleared site. Former central ramps become editable public greens. Original construction costs and buildings cannot be recovered.
- With standard junctions, car rides initially take 30% less time on widened roads and 40% less on bypasses. Over 90 days, added traffic reduces those savings to 10% and 20%. Rail and walking times stay unchanged. The towns lose walkability, street safety and nature points. Filter Willow Lane under **Town projects → Daily life** to keep through traffic away from houses. Mill River has continuous scenery. Other routes use the existing district transitions.
- In Alderton select **Surface lot**. In a mainland town select **Parking lot** and allow at least 16 × 15 m. Add **Parking lifts** to double six spaces to twelve for $120k extra. Each installation adds drivers and costs $2k daily. The first two in each town earn $3k each per day in fees.
- Tap a car in street view or open **Manage → Cars & parking** to see its plate, fuel, assigned bay and current status. Select the owner to open their journal. Resident cars belong to housed adults. Autonomous EVs share a fleet. Pip’s service car has a separate depot berth.
- Open **Manage → Cars & parking → North Basin deck** in Alderton, select a garage in the list, or tap a garage door up close. Walk the aisle, change floors and tap a car for its bay, plate and model. The clock pauses until you leave. The design desk also offers empty previews before you build.
- Every car reserves one space even while out. Alderton starts with 28 existing North Basin spaces and two editable six-space lots. The other mainland towns each have eight existing Main Street spaces. These base spaces are tracked in the register. Detached homes add a driveway. Gas stations, chargers and undeveloped Eastbank land supply no overnight parking. If a space closes, the car needs another available bay or leaves the fleet. Retired plates are never reissued.
- Under **Building → Parking**, drag the slider from 0 to 24 optional bays. One to four bays use 14 m² each at street level. Larger garages use a 16 m² lift and underground floors of up to four bays each. Each space costs $250 per day to maintain. Review the live price, shop floor area, entrance and garage interior before commissioning. The district minimum runs from zero to one bay per new home in 0.05 increments.
- Open **Manage → Transportation & hearings** to see today’s main travel modes, parked cars, search times and individual car trips. Select a driver's name for their itinerary. Local trips follow work, school, errands and recreation. Existing scheduled rail and ferry journeys keep their connections. The autonomous fleet runs separate dispatch shifts. The map and station forecasts estimate demand across the whole town.
- Residents compare travel time, cost, weather, parking and service. An adult may borrow a household car if the trips fit. A car needs a visitor bay until its driver leaves. Scarce spaces add search time and congestion. When every suitable bay is taken, the traveler finds another way. Day plans can change when the player changes local conditions.
- The six models are compact, sedan, SUV, pickup, electric van and luxury car. Dimensions limit which bays fit. The register shows mileage, resale value, wear and repairs. Old or heavily used cars retire. Open a resident's household view for the five-year loan payment, insurance, parking, energy and repairs. Expenses reduce what a household can spend on housing.
- **Build → Street parking & garages** lets a town trade cycling space, trees or sidewalk width for six resident and six visitor spaces. Set monthly permits and hourly visitor fees separately. Parking minimums apply to new homes, credit on-site garages and add underground bays for $30k each plus $250/day. Under **Lot use**, a multistory garage adds 18 overnight and six visitor spaces. A later redesign can turn it into housing.
- Under **Growth & access to jobs**, compare commutes and access to jobs and social activities without a car. Bus stops and bike docks near both ends of a trip can connect a resident to an employer. Highways can attract detached houses and shops on East Road. Use **Population & migration → Private housing · East Road** to limit new permits to apartments.
- **Air, noise & weather** estimates exhaust, tire dust and noise by address. Road noise can reduce asking rents and pollution can reduce local shopping. Trees help with both. Sound walls reduce noise for $118k plus $1k/day. Snow, ice, heavy rain and flooded approaches affect travel time, energy use, wear and road care. Exposure and weather use game scores.
- **Hear from residents** shows local support for road access, quieter streets and alternatives to driving. Select a speaker to see their journal. Support updates weekly. A town can make one optional promise at a time. If the 45-day deadline passes, a petition stays open there until the promised improvement is delivered. The next promise is available 60 days after delivery. Check **Map → Layers → Public opinion** for local priorities, petitions, deadlines and forest project opposition.
- Run `node after-the-rain/check-transport.mjs` to check the dashboard, trips, hearings, petitions, noise controls and save restoration. Related checks cover travel choices, ownership, road routes, parking, interchanges, sprawl and road conditions.
- Run `node after-the-rain/check-vehicles.mjs` to check owners, plate and bay uniqueness, garage costs, station visits, street traffic, migration and save restoration.
- **Build → EV charging & gas stations** shows current usage and forecasts the local EV share with either type of new station. Teal bumper lights identify EVs on the street. You can also switch a surface lot between parking, lifts, chargers and pumps under **Lot use**. Fast chargers add $95k to the build price and cost $2k per day plus grid power. Gas pumps add $145k, cost $3k daily and reduce nature by three points.
- **Map → Autonomous cars** sets the fleet mix. Every autonomous car is electric, including Pip’s car. Human drivers start at 20% electric. Each town’s mix changes daily as drivers replace cars. More charging stations favor EVs and more gas stations favor gas cars. Most of the shift happens in 30 days. Alderton and North Basin share a fleet. Removing stations gradually reverses their influence. Stations in each town share demand, with up to 80 visits a day per site. At full autonomy, gas sales drop to zero while upkeep continues. Public charging adds up to 1 MW per station to Stillwater’s grid. The model assumes households and other suppliers cover unmet demand.
- Run `node after-the-rain/check-fuel.mjs` for the fleet mix, station previews, power, demand, income and persistence.
- Run `node after-the-rain/check-highways.mjs` to check pricing, construction, travel, local effects, saved cities and parking.
- Region state is added on load for older cities. The regional checks include housing, transport and save migration.
- The house, electric wagon and pedestrians are original Blender meshes. To regenerate the packaged asset from the repository root, run `blender -b -t 2 -noaudio -P after-the-rain/model.py` with Blender 4.3. The browser loads the resulting `public/after-the-rain/kit.json` directly.

### Rail extensions

Select a mainland town on **Map** and choose **Fund rail**. Pay a deposit now. Each midnight pays for exactly one day of construction. The last payment opens the line. If the treasury cannot cover a day, the works stop where they are until a later midnight finds the money. You can fund several lines at once. The treasury checks each line separately.

| Destination | Deposit | Standard daily draw | Shoulder closure | Keep Main Street open |
| --- | ---: | ---: | ---: | ---: |
| Port Ellis | $390k | $10k | 100 days · $1.39M | 135 days · $2.15M |
| Alder Flats | $410k | $9k | 120 days · $1.49M | 162 days · $2.19M |
| Stillwater | $520k | $12k | 160 days · $2.44M | 216 days · $3.76M |
| Foxglove | $590k | $14k | 200 days · $3.39M | 270 days · $5.45M |

Choose **Fund rail · keep Main Street open** to keep construction behind the curb. Cars and buses run at normal speeds, and rail works send no extra traffic through Willow Lane. Work takes 35% longer and the daily draw rises by 25%, rounded to the nearest $1k. The treasury lists every line's daily draw under **Rail construction**.

Check the map or travel menu for progress through surveying and permits, foundations and piers, track and station work, and testing. Advance the calendar from the city clock to see the work through. Cars and fast travel remain available. Passenger service, lower car use and station growth begin at opening. Saves retain progress and previously opened lines stay open.

**Shoulder closure** applies from 15% to 90% of construction. During this period, the crew occupies the shoulder of Main Street for 48 m beside the station. Cars slow down and buses need one extra second for every six metres of the work zone on their route. Check the map for delays by line, or compare alternate routes in the bus planner. Fast travel stays available.

- When the shoulder closes, drivers cut through Willow Lane. Each town in heavy construction costs four satisfaction points, or two with Main Street kept open. In **Build → Town projects**, filter the street to block through traffic and halve that penalty. Your street policy stays in place after opening.
- Invited businesses within 45 m of the station lose 40% of their sales receipts. A bus stop within 32 m of the shop reduces the loss to 15%. With Main Street kept open the losses are 15% and 5%. Months of reduced trade can close a struggling shop, so consider rent relief. Repeated operating losses can eventually force a move or closure. The ledger shows the resulting loss of municipal tax income.
- Restrictions end when testing begins. Through traffic settles back down and normal bus schedules resume. Trains open to passengers after testing.

**After opening.** The station keeps changing the town for years. Market stalls arrive after 45 days, the cycle shelter after 150 and the first 16 homes above the shops after a year. The station quarter then adds eight homes every six months, up to 64. Businesses within 45 m of the station gain 4% to 12% more trade as the neighborhood matures. Daily riders grow with the town, the station stage, feeder bus lines and extra Sound Line trains. The first 250, 500 and 1,000 daily riders each earn a place in the city timeline, even when a station opens above several thresholds. Check riders and the station quarter on **Map** or in the town panel.

Run `node after-the-rain/check-rail.mjs` to check project costs, construction stages in days, daily draws and pauses, the Main Street option, service eligibility, bus delays, local trade, station growth, recovery and save compatibility. Run `node after-the-rain/check-rail-longrun.mjs` to play five years of the real game with two lines and compare their towns with two towns left on the coach. Saves from before civic-day construction keep each line's share of work complete and each station's stage.

## The valley and the Sound

- Choose Explore → Book a car or train, or select a destination in Map. Choose **Fast travel** for an immediate trip between mainland districts, or call a car and choose Get in at the curb. Both stations must be open to take the train. Drag to look out, speed up the trip or choose Arrive now. Outside the Alderton Quay–Stillwater route, overland trips use two short approaches and a covered scene change.
- In Stillwater, choose **Build → Town projects → Explore → Walk the West Fork Bridge**. Cross Route 9 on foot, take the west bank trail past the houses and return via the mill road. A driverless trip between Stillwater and Port Ellis uses the bridge on the Stillwater side. The rest of the journey still changes districts at a loading screen. The west bank is walking scenery outside the build area.
- Build → Town projects → Explore lists landmarks and field trips. Use Walk to descend from an inspection. Try moose watching at Alder Flats, the glacier at Stillwater or Foxglove, or the walkable floatplane airport and follow camera at Port Ellis. The flight is a scenic circuit. Use the clock to try Snow. Only the active district is rendered. The simulation keeps running in other towns.
- Build → Town projects → Build changes the green, shelter, bike parking, school crossing and Willow Lane. A shortcut appears where people walk. Divert them to let grass reclaim it. A filtered street makes room for evening hockey.
- Build → Town projects → Daily life sets the time for local routines. Early commuters attract a baker. Lunch crowds follow sunlight. Shared tables bring more Friday growers. A second station entrance shortens the transfer from the Port Ellis ferry. These are scripted routines with local demand models. Towns have a selection of projects and walkable interiors.
- Choose Bar or Coffee house under Storefront in the city or a town. Walk into Aster Court or West Arcade between 16:00 and 01:00. The bars fill up after the evening trains. Look for regulars raising a glass, talking at the counter or stepping outside for a smoke. A bar adds a little neighborhood character and trade.
- Coffee houses open from 08:00 to 22:00. Drop by for the morning rush, or find a quiet reader in the afternoon. Turn sound on and linger near a doorway to hear occasional music. It fades as you walk away.
- Station upgrades arrive at 44, 110 and 198 simulated seconds. Take street-level photographs, then start a walk with Pip to revisit places. The autosave includes local changes and the last town reached. Reloading starts at the town center. Map pauses the simulation.


## Mill River from Alderton Quay to Stillwater

Press **M** or open **Explore → Book a car or train**. In Alderton choose Stillwater. For the reverse journey choose Alderton Quay. Fast travel is available from the first trip and leaves the city clock unchanged. Reach the bridge on a scenic ride or walk to collect the **Raven Crossing** postcard.

- **Scenic train** takes about 90 seconds. Wait for Stillwater rail to open first. The observation car passes Cedar Heights, the timber works, the rainforest and Raven Crossing. The camera turns toward the glacier as you approach Stillwater. Drag to take control and choose **Scenic view** to resume the guided camera.
- **Scenic car** takes about 2½ minutes and uses the same valley. Both rides offer 3× speed. Tap the view or press P for photo mode. Use **Arrive now** whenever you want to finish a trip.
- **Walk the whole route** takes about 22 minutes at normal speed. Follow the paved path with WASD or the touch stick. Select **Auto-walk** to keep moving hands-free. **Pace** changes speed without starting or stopping the walk. Stop, look around or turn back anywhere. You can also join the path from the south end of the west sidewalk in Alderton or the east sidewalk in Stillwater. The scenery off the path is outside the build area. Reloading during a journey resumes in the last district reached.

| Cedar Heights | Approaching Stillwater |
| --- | --- |
| ![Suburban homes through the side window](mill-river-cedar.jpg) | ![Glacier framed by the observation window](mill-river-glacier.jpg) |

[Mill River](../public/after-the-rain/millRiver.js) uses 2,400 metres of route coordinates and 96-metre sections. Terrain, road, track and canopy extend 560 metres beyond the camera, with extra layers inside 285 and 117 metres. The destination is prepared at boarding. A weather or construction rebuild can invalidate that copy. The route runs in both renderers. Run `node after-the-rain/check-mill-river.mjs` to check the station coordinates, camera, speed ramps, stream size, paths, rail and scenery.

## Coast Road from Alderton to Port Ellis

In either town open **Explore → Coast Road** to walk or drive 3,072 metres from station to station. The regional timetable also offers both trips. On foot, take the road, gravel shoulder or grass with WASD, arrow keys or the touch stick. The walk takes about 28 minutes at 1×. Use **Pace** or **Auto-walk** for a longer outing. To drive, push forward to accelerate, back to brake and sideways to steer within your side of the road. Steering assist follows bends. **Cruise** holds speed. Turn back, change between walking and driving, use photo mode or finish with **Arrive now**. A reload returns you to the departure town.

Open **Build → Coast Road** from any Sound community or **Build** during the trip to stop at the nearest block. The 28 blocks run from the Quay toward Port Ellis. Each has four 24 m addresses on each side. The shaded portion of a block shows how much has been developed. Choose either side or both. Build one address, fill vacancies on a block or group of blocks, or extend along the whole route. Only the single-address option can replace a building or restore grass. Sidewalks appear along developed frontages. When every 24 m stretch has development on at least one side, the timeline records the connection.

Costs come out of the treasury immediately. Properties contribute taxes and service costs each day. Homes and jobs use the same background population and employment systems as other established neighborhoods. The nearest town receives the counts. These buildings have no individual leases or enterable interiors. Older saves start with empty frontage. Run `node after-the-rain/check-coast-road.mjs` for the route and development checks.

## Trees and plants

Choose **Build → Trees & plants**. In Alderton, jump to a park or vacant Eastbank lot with **Go to**. In mainland towns and on the islands, tap open land. Drag the 2 × 2 m outline and check the forecast before paying. A red outline means the bed would overlap something. You can still try a difficult climate.

- Try Sitka spruce in sea spray, red alder along the Stillwater river or lady fern beneath a canopy. Once trees reach 50% growth they cast shade and shelter beds just east of them from the Sound. A raised bed improves drainage for $2k but can dry out a moisture-loving plant.
- The clock advances health and growth across all districts every 180 simulation seconds. **Time lapse ×60** makes that three seconds. Snow pauses growth. Sustained stress browns plants below 45% health. Move them to recover before health reaches zero.
- Tap a bed, or use **My plantings** in Alderton and **My projects** elsewhere, to move, copy, replace or remove it. Copies start young. Lost plants need replanting. Move or remove beds before redeveloping their Alderton parcel. Decorative trees from older saves stay as they were.

Run `node after-the-rain/check-nursery.mjs` for planting and weather checks.

## Building in rural towns

In Alder Flats, Foxglove, Stillwater or Port Ellis, tap open ground, choose **＋ Build** or press **B**. The same tool is under **Build → Town projects → Build anywhere**. Each town supports all 17 designs, from footpaths and street furniture to shops, housing and towers.

- Tap to move a preview or drag inside its outline. Drag outside to pan, pinch or scroll to zoom. Use Rotate 90° or R to turn the frontage, marked with a thick line. Scroll down for dimensions, materials, storefronts, landscaping and camera angles.
- Gold indicates a clear footprint. Red explains what overlaps. Use **Find space** to search nearby. Projects snap to half metres. They can replace crops and trees. Town edges, existing structures, reserved civic sites, transport corridors and water constrain placement. A per-town geometry limit protects rendering performance.
- Press **Build** to pay the displayed price. Closing a preview discards the proposed change. **Build another** reuses the design. **Visit site** returns to street level. **Undo** reverses the last change and its cost until you leave the town, reload or approve a subdivision there.
- Tap a completed project or use **Build → Town projects → My projects** to edit, move, copy or remove it. Housing affects town population and regional housing costs. Rural projects are credited immediately. The most recent apartment or tower project shows a 16-second construction sequence independent of the city studio queue. The original scenery and scheduled routines are still authored separately. Adding a footpath does not reroute pedestrians.
- [plots.js](../public/after-the-rain/plots.js) defines presets, prices, footprints, reserved land, saves and town contributions. Project arrays live in `region.plots` by stop ID. Older saves start with empty arrays.

## Working on the game

- Start in [game.js](../public/after-the-rain/game.js) for the main loop, camera, editor, travel, Pip and save handling. The browser keeps saves per origin under `atr.alderton.1`. To move a city between hosts, export it on the original host and import it on the new one.
- [region.js](../public/after-the-rain/region.js) owns regional planning and migration. [growth.js](../public/after-the-rain/growth.js) tracks station upgrades. Keep stop IDs stable across updates. IDs 0 and 1 share a city. IDs 2 through 5 select towns in [valley.js](../public/after-the-rain/valley.js).
- Local routines are split across paths, school, quiet, market and bakery. The scenic module handles walks. The wildlife, ice and portellis modules contain the moose, glacier and aircraft respectively.
- For a smoke test, start in Alderton, take a car to Alder Flats, fund its rail, build a covered walk, wait for service to open, return by train and reload. Check portrait touch controls and desktop mouse controls, plus a save from before the change.
- The private hosted build has a separate deployment. Changes here go to the portfolio through its GitHub Pages workflow.

## Street life

- Most adults wear hoodies or rain shells, with occasional umbrellas in wet weather. Most lower their hoods indoors. Visit an occupied apartment before or after work and you may catch a resident having a mug of coffee. Look for takeaway coffee on morning walks, especially around 07:30. A smaller group gets coffee at lunch.
- Walk the West Promenade or the main sidewalks for family groups and dogs. The rural school run and Willow Lane hockey share the new raincoats, backpacks and boots. Families are out from 06:40 until 20:00, with fewer groups after 19:00.
- Look along the waterfront railings, station approaches and overhead wires for crows. Approach birds near the ground to see them lift away. Raccoons forage by the promenade and on town sidewalks from 19:00 until 05:30. The clock menu lets you visit at a specific hour.
- [streetlife.js](../public/after-the-rain/streetlife.js) builds reusable meshes and short scripted routes. Power lines are scenery. They do not affect utility supply or the cost of local projects. The regional map's year follows the saved date.

## Editing streets over time

Choose **Build → Pan across town** or drag the city behind the building editor. Use pinch or scroll for zoom. Shift-drag rotates. The building editor also has a touch control to switch between pan and orbit. Switching addresses with edits pending offers commissioning at the displayed price, discarding, or continuing to edit.

- **Subdivision in Alderton** · Narrow a mixed-use building to 8–10 m and select **Create side lot**. Commissioning includes $12k for the split. When work finishes, select the new B address in the parcel list to design the adjoining building. Each address keeps its own leases and frontage.
- **Town infill** · Edit an existing home, shop or apartment. Keep depth and orientation and free at least 7 m of frontage. Choose **Split off**, then apply to start an independent shop proposal on the remaining land. Leaving this second proposal unbuilt keeps the land free.
- **Setbacks** · Choose a planted edge, walking path, cycle path (2 m minimum) or plaza (4 m minimum). Allow space inside the parcel. A deeper setback reduces available building depth.
- **Commercial use** · A conversion fits out the first unit with an operator for the chosen use. Extra stalls remain open for recruitment. A business can still close during play.

Open **Build → Edit street sections** in the district you want to change. The clock pauses while you draw. Undo and redo work within the plan. Leaving discards the draft. **Build plan** charges only the net edits and saves the result. Return later to revise it.

- **Design block** · Tap a marked mainland block. Set the total right of way, street or path width and sidewalk width per side. The remaining space forms two verges. Choose paving, tree cover, utilities, a pedestrian park or vendor stalls. Vendors work from 08:00 to 20:00. Select **Add to plan**, then **Build plan**. The planner checks transit access and available land.
- **Alderton** · Select **Convert block** and tap a marked block to pedestrianize or reopen it. **Passage** toggles nine midblock shortcuts through the gaps between buildings. Main Street and existing addresses stay in place.
- **Alder Flats, Foxglove, Stillwater and Port Ellis** · Choose **Street** or **Footpath**, tap an existing link and then the far end. Each straight section snaps to one axis. Start the next section from a junction or end point to turn. Try joining the two cross streets just west of East Road, then sketch a bus route through the new block. **Convert block** changes the use of highlighted blocks or added links. **Remove** releases land occupied by player-built links.
- **Bellhaven and Spruce Narrows** · Use **Build → Paths & boardwalks** to extend the walking network. Remove branches from the outside in.

The planner protects occupied sites, regional approaches and transit services. Reroute affected buses or bike lanes and move docks before closing their street. Local bus suggestions and bike routes use the revised street network. Scheduled walkers can favor nearby pedestrian links with clear approaches. Background car trips still follow scripted routes. New sections are at least 10 m long, with up to 36 active edits per district.

Run `node after-the-rain/check-street-grid.mjs` to test plan geometry, saved networks, route protection and pedestrian choices.

## Bus routes

Choose **Map → Draw bus routes** for the selected district, or **Build → Plan bus routes** for the current one. Trace one continuous stroke along the highlighted roads. The editor snaps onto street centrelines and follows turns at intersections. End near the starting point for a loop. Other routes run in both directions. Alderton Quay and North Basin share one map.

- Tap the line to add a stop, tap a nonterminal stop again to remove it, or drag along the line to paint stops. Stops need 10 m of separation. Use Undo to restore the previous stroke. Select **Start service** to pay and dispatch the bus. Select an existing line to change its path or stops, ride it or retire it.
- Each district supports six local lines with one vehicle each. Routes are 20–1,200 m with up to 24 stop positions. The price reflects distance and stop count. Each active line costs $2k per budget period. Stops in distinct catchment areas increase access and reduce the share of car trips.
- Ride from a curb marker or the route editor. Boarding puts you on the active bus wherever it is. Drag to look around. Request the next stop, or return immediately to the last one. Vehicles use a separate real-time clock. The map pauses movement. Trips, coverage and traffic are simplified, without individual passenger routing or transfers between districts.
- Run `node after-the-rain/check-buses.mjs` alongside the regional checks. [bus.js](../public/after-the-rain/bus.js) contains the street network, geometry, scheduling and save validation. [dispatch.js](../public/after-the-rain/dispatch.js) handles drawing and [fleet.js](../public/after-the-rain/fleet.js) builds the vehicles, signposts and companion models.

## Bike lanes and bike share

Choose **Build → Bike lanes & bike share** in Alderton or any mainland town. The same planner opens from **Explore → Book a car or train**, a town's Build tab, or **Bike map** at any dock.

- **Paint lane** traces streets like the bus planner. Paint goes on both curbs and stops short of junctions. A lane must run at least 20 m and at most 1,200 m. Each town can have up to eight lanes. Shared stretches count once for network coverage and upkeep. The planner rejects a duplicate route and prices extensions using the extra coverage.
- **Place docks** snaps a dock to the nearest street. Docks must be at least 24 m apart, up to ten per town, and cost $14k each. Tap a dock to remove it.
- Homes within 40 m of a dock count as served. Docks on a painted lane attract more riders. Lanes and docks reduce trips by car in their town and add a little to the transit score. Upkeep comes out of the regional budget.
- Cyclists ride on the right, mostly around 08:00 and 17:30. There are far fewer in heavy rain or late at night. The number of bikes at each dock goes up and down with the commute.
- Walk up to a dock and choose **Borrow a bike** to ride faster than walking. Hold Shift to go faster still. Choose **Return bike** at any dock in the same town. Leaving the town returns the bike automatically.

Run `node after-the-rain/check-bikes.mjs` to verify lane geometry, docks, network effects, riders and save migration.

## Alderton Sound and West Fork

- In Alderton, open **Explore → Orca watch** for a water-level view looking back at your skyline, or **Scenic harbor circuit** for a moving deck view. Breaches also occur off the promenade. These are local excursions. Tap the view for photography, then tap again to restore controls.
- Look for walkers and station passengers with wheeled and flying companions. Pip also travels on trains. Pip uses captions and synthesized chirps. The existing platform announcement is separate.
- Commission a multistory city building to watch the floors rise. In Stillwater, choose **Build → Town projects → Design beneath the glacier** for a customizable riverside proposal. If the site is already in use, the planner looks for nearby space.
- Once Stillwater rail opens, choose **Build → Town projects → Build West Fork rail bridge** in Stillwater. The $185k crossing takes 36 simulation seconds. Watch the gantry advance, ride the local shuttle between banks, or connect Port Ellis rail and take the regional train over the crossing. The regional trip still uses a loaded transition. The bridge and local bus lines persist in city saves.

## Humpback whale watching

Choose **Explore → Whale watching** or board at the ferry terminal. Alderton Quay boats visit Lantern Bank, Port Ellis boats visit Saltwater Rips and Bellhaven boats visit Cannery Shelf. The boats also run while you watch from shore. A round trip takes 78 seconds, including a half-minute stop at the feeding ground. Look for a blow, an arched back, a fluke dive or a breach. Sightings are more frequent at the feeding grounds and from May through September. Some trips are quiet.

Drag to look around. After three seconds the view turns back toward the action. Choose **Binoculars** for a closer look, **Follow boat** for an outside view or **Photo** to hide the controls. **Return to pier** ends the trip early. This local outing is independent of ferry service. Run `node after-the-rain/check-whale-watch.mjs` to check the routes, encounters and camera controls.

## Inside Passage

Open **Map → Inside Passage · Ferries**. Select a departure port and destination on the chart or in the menus. A dashed line previews the route. Set the departure interval and fund the service. Each route runs in both directions. You can change service or suspend a line from anywhere.

- Start at Alderton Quay and open the Bellhaven line for $155k. Alternatively, travel overland to Port Ellis for the existing Bellhaven ferry or a floatplane to either island. There is no road or rail access to the islands.
- Choose **Board** at your current port. Wait for the scheduled sailing or use **Depart now**. Drag to look around, switch between the deck and follow cameras, or tap the scene for a clean view. Each crossing uses two compressed approaches with a district load at mid-channel. **Arrive now** advances the sailing clock and lands you directly on the other pier.
- Open **Town** for local walks, development sites and departures. **Floatplane to Port Ellis** stays available even when all ferries are suspended. Bellhaven has a cannery waterfront and a fishing pier. Spruce Narrows has a forest walk, bookshop and light station.
- Use **Design terminal** at a landing or in the chart for your current port. Change the canopy, finish, number of bays, waiting area and lights. Orbit the live preview before committing funds. Closing the panel discards the preview.
- Service frequency, local projects, rail connections, pier capacity and amenities affect estimated boardings and net income per municipal budget cycle. The passengers you see are representative. The game does not track individual fares. Timetables run on travel time independently of the city speed control.
- Run `node after-the-rain/check-passage.mjs` to check schedules, access, costs, island boundaries and save migration. [passage.js](../public/after-the-rain/passage.js) contains the routes and schedule model. [islands.js](../public/after-the-rain/islands.js) builds the village, terminal and channel scenery.

## Port Ellis Regional Airport

Open **Explore → Port Ellis Airport** or choose **Map → Port Ellis → Port Ellis Airport**. From the mainland, call an airport car or take the train when both towns have rail. From either island, fly in. Airport transfers finish at the curb after a short position change from the local stop. If you are already in Port Ellis, walk north along the west station sidewalk and turn left at the airport signs, or select **Build → Town projects → Explore Port Ellis Airport**.

- Walk into the departures hall. The flight board offers boarding and shortcuts to public areas. Under **Meet the staff**, open a shift to follow either airline agent, Leo at baggage claim, Zuri at Tidepool Coffee or Ren at the observation lift. Staff take staggered breaks. The baggage belt and flights run independently of their shifts.
- **Gate 1** leads to the covered west walk and Float A. Board on-demand flights to Bellhaven and Spruce Narrows from the flight board.
- **Gate 2** opens onto the marked apron. EA 21 is a sightseeing loop over Port Ellis and the Sound. Boarding advances to the next departure. Switch between follow and window views, drag to look around, use 4× speed or return directly to the gate. Tap the scene or press P to hide the interface. The flight also runs while you are on the ground.
- Take the east lift to the roof terrace for runway views. Near the west café, choose **Coffee with Pip** for a seat by the window. The runway, control tower and hangars are outside the walkable area.
- Saving on foot at the airport resumes at the terminal entrance. The EA 21 sightseeing loop is not saved. Run `node after-the-rain/check-airport.mjs` for public paths, terminal geometry, baggage motion and flight continuity.
- **Gates 3 and 4** serve Longwater. The east concourse adds two staffed counters, a second baggage carousel and 40 seats.

### Beyond the Sound, Coast Club and air dispatch

Open **Explore → Port Ellis Airport → Flight board** at the terminal. Gate 2 shares the Sound Loop with six scheduled daily departures. All times use the Port Ellis clock. A **+1** on the board means tomorrow.

| Destination | Departures | Flight time each way |
| --- | --- | --- |
| Kingsound | 06:30, 13:00, 18:40 | 125 minutes |
| Crown Inlet | 08:00, 16:00 | 95 minutes |
| Knik Harbor | 09:10 | 155 minutes |

- Choose **Beyond the Sound** and select a flight. **Quick return** takes the next turnaround. **City visit** leaves at least five hours at the destination. These off-map trips advance the whole city clock through both flights, then return you to baggage claim. Each choice earns its own illustrated story. Revisit all six under **Postcards** on that board.
- **Coast Club** keeps your last 12 boarding passes and the histories of Ellis Air, Inlet Air and Island Air. Points post on arrival. Earn 50 for a floatplane leg or a completed Sound Loop, 100–175 for a Longwater flight or 250 per off-map leg. Spend 300 points to unlock **Wingtip** on EA 21, then switch from Window to Wingtip during the flight. Safety announcements are captioned and use browser speech when sound is on and supported.
- **Air dispatch** is also on Longwater departure boards. Book a weekly medical transfer or specialist visit, send a produce pallet, take a three-town mail contract or collect handling fees on seafood shipments to Kingsound. See each pending arrival on the manifest. The clock pauses while you plan. Use **Wait for next arrival** to advance it, or close the panel and let services run in the background.
- Visit **Runway House** in Port Ellis or **Propeller Inn** in Black Bear from Air dispatch or walk in from the curb. A stay advances the clock to the next 05:00. Secure a room agreement to house passengers who miss connections or lose their last flight to weather. Airline payments settle at midnight. Both agreements are optional.

Run `node after-the-rain/check-outside-flights.mjs`, `node after-the-rain/check-airline.mjs` and `node after-the-rain/check-air-economy.mjs` for the timetable, flight credits, dispatches, hotel access and save migration.

## Longwater Marine Highway and regional flights

Open **Explore → Longwater towns · Flights & ferries**. For the scenic island route, take an Inside Passage ferry to Spruce Narrows and select **Longwater** at the landing. For the mainland routes, travel to Port Ellis and use **Flights & Marine Highway** on the airport board or open the timetable at the dock. These three communities have no road or rail link to the Sound.

- Sail on the **M/V Kittiwake** between Spruce Narrows and Mercy Harbor (7 hours), Black Bear (16 hours) or Widow’s Inlet (24 hours). These are direct trips in both directions. Sailing days vary by season. Check the departure board for the next crossing.
- Choose **Board · Watch from the bow** to follow the lighthouse, humpbacks, falls and glacier. Longer routes continue past the old cannery and the Needles, with Cathedral Gate and Lantern Cove on the run to Widow’s Inlet. Tap the view to hide or restore the controls. Drag or start walking to leave guided view. **On board** pauses the island crossing and opens your saved sighting log. **Speed** and **Arrive** remain available. Skipped scenery can be seen on a future trip.
- Sail aboard the **M/V Fireweed** to Mercy Harbor (9 hours), Black Bear (23 hours) or Widow’s Inlet (31 hours). Sailings change with the season. Walk the decks, take a cabin, speed up the crossing or use **Arrive** to advance the calendar to docking. An optional grocery pallet adds three days of supplies on arrival.
- Fly from Port Ellis to Mercy Harbor or Black Bear. Flights also link the two towns. Connect in Black Bear for Widow’s Inlet on Mondays, Wednesdays and Fridays. Check the board for delays and canceled departures.
- Explore the towns on foot, visit churches and bars, meet locals and volunteer. The towns track food supplies, freight, residents and visits separately from the Sound’s editable districts. Saves preserve flights and crossings in progress.
- Tap a framed map at any Inside Passage ferry hall, in Port Ellis Regional, on the ferry, at a northern landing or in a northern terminal. Both illustrated maps also open from **Explore → Illustrated maps**. Pinch, scroll or use the zoom buttons. The route chart and timetable show actual connections and departures.

Run `node after-the-rain/check-northern-towns.mjs`, `node after-the-rain/check-marine-highway.mjs` and `node after-the-rain/check-remote-airports.mjs` for route, save and scene checks.

## Housing and residents

Select the treasury, then **Housing & residents**. Market shows signed rents, vacancies, a twelve-period occupancy history, displacement, rehousing and departures. The regional price model still estimates the cost of a new lease. Asking rents respond daily. Signed market rents can fall immediately and rise by at most 5% on each 365-day lease anniversary. In **Tenants**, select an address to edit it or the lease line underneath to inspect every household. Housing updates at midnight.

- Click or tap a cat inside an apartment to pet it. Cats pause for a nuzzle and purr when sound is on. A roaming cat picks up its walk where it stopped.
- Pick an apartment design and choose **Walk through apartment**. Walk with the stick or WASD, drag to look, select a floor and direction, or jump to the window. Photo saves the view. Back to design or Escape restores the proposal. The furnished corner unit is a representative layout placed within the project's envelope. The streets, buildings and scenery outside are the current game world.
- An **Affordable share** applies to that project. Round up to whole homes at $6k per additional reserved home. Households earning up to $4,800 a month qualify. Rent is the lowest of asking rent, $1,200 and 30% of income. Existing tenants keep their leases while new reservations phase in through vacancies. The figures are fictional tuning values.
- A reduction in capacity displaces households at handover. Paying over 39% of income in rent for 90 consecutive days also forces a move. Returning to 39% or less resets the count. Displaced households have priority locally for eight days before leaving the district. Occupancy affects population and revenue. Housing stress and unmet transit needs affect satisfaction.
- Residents can challenge losses of homes, cuts to affordable supply and large market-rate projects. A hearing pauses the clock. Revise the draft, accept an affordability request or approve over objections. The town records the override. Displaced households enter the housing queue and may leave if they cannot find another home.
- At underserved mainland addresses, residents gather signatures for better transit. Open **Campaigns** or approach a sidewalk gathering during the day. Sketch a line with a stop inside the highlighted circle or improve rail service. Tenants check the route at the next renewal.
- The ledger covers the initial 48 city sites, their subdivisions and player-built parcels in the towns and islands. Background housing and regional subdivisions still use aggregate estimates. Existing cities receive an initial lease book when first opened. Renewals, tenancies, active campaigns and the local histories are saved with the city.

Run `node after-the-rain/check-housing.mjs` from the repository root to verify the lease cycle, affordability, displacement, service coverage, save migration and walkthrough bounds.

## Working fisheries

Open **Manage → Fisheries** or **Explore → Fishing**. The same board appears at the seaward ends of the fishing piers in Bellhaven and Spruce Narrows.

- **Join a crew** for a 56-second dawn run. Switch between the deck and a trailing view, drag to look around, or take a photo. Tap **Haul now** on station to operate the winch. The crew will do it if you stay in the camera view. Leaving early returns you to the pier. These visits pause the city clock. Repeating them never credits a second landing.
- **Fish from a pier** and tap **Reel in** within four seconds of the float dipping. The log keeps the ten most recent releases with species, length, date and location.
- **Second Bell** lands West Fork coho in Bellhaven from July through November. Protecting fish improves the next June brood, which returns three years later. Habitat and sediment still affect the run. Quotas use civic dates, even during a festival preview.
- **Copper Kettle** lands Dungeness crab from November through March. The stock index falls by 0.03 points per case and recovers 0.12 points a day, twice that with eelgrass. Pots close below 30% and reopen at 45%.
- **Little Wren** works oyster rafts in Spruce Narrows year-round. Two new rafts mature after 30 days. They supplement the original raft.
- **Markets** sell up to four cases of each species per day, or ten after expansion. The smokehouse preserves up to 24 remaining coho cases. Wholesale supply feeds the regional business model through the existing freight and ferry connections. The city earns coho landing fees once, plus shellfish, market and processing fees. The three cooperative boats and their crews are separate from privately recruited employers and their individual payrolls.

Run `node after-the-rain/check-fisheries.mjs` for ten years of harvest decisions, the three voyages, pier fishing, cash flow and save restoration.

## Bellhaven Shipyard and Stillwater Hydro

Open **Treasury → Shipyard & hydropower** from any district. Both projects use reserved waterfront sites. Older cities start with both projects unfunded and no change in revenue.

- **Bellhaven** · Open the yard for $210k. Choose a trawler overhaul, or add a $125k machine shop for tug rebuilds. You can book one of each available contract per game day. Availability resets at midnight. One vessel fits the lift. The yard takes the contract cost up front and pays on launch after 36 or 64 simulation seconds. Pausing the city clock stops the job. The yard also earns $5k plus $2k per active ferry route each budget period. In Bellhaven choose **Build → Town projects → Bellhaven Shipyard → Walk the fishing pier** to see the lift.
- **Stillwater** · Commission an 11 MW unit for $295k and expand to 20 MW for $175k. **Build → Town projects → Stillwater Hydropower → Walk to the spillway** takes you to the west bank. Change the weather in the city clock to compare dry, snowy and rainy conditions. A $95k battery stores surplus generation up to 18 MWh and discharges automatically when output falls below demand.
- **Grid** · Each daily budget samples one representative hour. Occupied housing, subdivisions and rail extensions increase mainland demand. The yard uses 2 MW at idle, plus 3 MW for a trawler or 6 MW for a tug. A $125k island cable lets mainland supply serve the yard. The ledger values avoided imports and diesel at $2k per MW each period, less upkeep. Outside supply always covers shortfalls. The model does not simulate individual distribution lines or outages.

Run `node after-the-rain/check-industry.mjs` to check budgets, contracts, save migration, pier access, energy storage and animated equipment.

| Bellhaven • Tug on the lift | Stillwater • Spillway walk |
| --- | --- |
| ![Tug and lift seen from the fishing pier](bellhaven-shipyard.jpg) | ![The two generating units below the glacier](stillwater-hydro.jpg) |

## Groceries

Open **Treasury → Grocery stores & supermarkets**. Pick **Add grocery store** for Alder Grocery (38 m radius) or **Add supermarket** for Sound Foods (78 m). Each has a walkable interior with produce, shelves, a checkout and refrigerated cases.

- **Alderton** · The shortcut previews a parking lot first. If none is available, pick a parcel to replace. You can also select either store directly under **Design → Building**. Confirm the commission and wait for handover. Replacing occupied homes can trigger a public hearing.
- **Towns and islands** · Open **Build → Town projects → Grocery stores & supermarkets** or choose a store in **Build anywhere**. Move, resize and rotate the preview. The thick edge marks the entrance. Use **Find space** to resolve overlaps. Stores can be copied, edited, removed and undone like other local projects.
- **Access** · The diagram shows store locations, served addresses and gaps. Counts use straight-line distance between parcel centers in the same district. The model includes occupied leases and one household per mapped cottage in the town build areas. It excludes background population estimates. A household goes to its nearest store within range. Each district earns $1k per 35 served households, rounded up, per day. Regional coverage adds up to six points to satisfaction.
- **Costco** · Stillwater and Port Ellis each start with a warehouse. Older saves get one where a free site and enough detail capacity remain. The grocery directory lists the cashier, stock clerk and produce clerk. Choose a name to follow their day. Moving the store moves their workstations. Removing it ends their shifts.
- **Visits** · Choose **Walk inside** from the directory, or enter from the street through the center doors. Other grocery staff and shoppers are scenery. Inventory and individual purchases are not simulated.

| Alder Grocery | Sound Foods |
| --- | --- |
| ![Green canopy and produce at the entrance](alder-grocery.jpg) | ![Grocery aisles and the refrigerated wall](sound-foods.jpg) |

Run `node after-the-rain/check-groceries.mjs` to check placement, save compatibility, store coverage, housing objections and interior access.

## People of the Sound

Open **Pip → People of the Sound**, press **U**, or tap a named regular on the street. **J** still opens Postcards. The directory also opens from **Treasury → Housing & residents**. Search by name, occupation or address. The first page features up to 16 regulars. The roster covers editable leases and Nell’s existing island cottage. The rest of the crowd and the population beyond the editable neighborhoods remain representative.

- **Try a first encounter.** In a new city, follow Maya Chen at 17:30 to find her sketching on the promenade. Star her, take a photo, then open Journal. Add a note, explore her household or pick another time from Day. Opening People pauses the civic clock. Following resumes its previous speed. Jump changes the time of day without running the intervening budgets or awarding skipped milestones. Exit or Escape returns to your original viewpoint. Private homes show the exterior.
- **Frame a resident.** Drag on the scene or use the arrow keys to orbit and tilt. Release to hold that angle as the person turns or changes activities. **Lock angle** holds the current view without moving it. Choose **Auto camera** to resume automatic tracking. Each new follow starts in automatic mode.
- **Try a commute.** Open Bellhaven Shipyard and fund direct public ferries from Alderton to Bellhaven and Spruce Narrows. In People, open **The 17:10**. Pick a sailing, then select Maya, Leon or Nell. Choose a time in the itinerary to watch it play out. Moving the boat helps Maya make choir but breaks Leon’s connection. Try holding the shuttle or moving the spare vessel. The forecast estimates eight waiting riders. The daily commuter runs share the civic clock and depend on public connections. They do not replace the real-time public fleet or simulate every drawn bus transfer.
- **Keep a journal.** A star changes visibility and notifications only. Personal notes, first encounters, recent events, a shared album of up to 12 photos and favorite updates travel with exported cities. Turn off a person’s updates under Journal. Named regulars can form friendships through repeated meetings at lunch or rehearsal. Routines, jobs and family roles are generated locally. Household income remains the existing lease income.
- **Visit a former home.** Occupied addresses link to the household. In Alderton the Tenants tab also lists remembered former occupants, including cleared parcels. Reviews show the names of people at risk. Follow a household through the housing queue, rehousing and departure. Eligible households have a staggered 8% chance of moving voluntarily every 390 days. Protected leases are exempt. Rent stress still triggers displacement at three renewals and the local search window remains eight periods.
- **Over time.** Ages advance on the saved calendar. Children grow up, adults retire, and households with children can gain a third generation after 20 years. Relatives can take over an existing lease. A departed or deceased favorite retains a journal entry. These are simplified family rules. A day’s activity is computed from current conditions, so a change to service can update today’s plan immediately.

The [roster and archive](../public/after-the-rain/people.js), [itineraries](../public/after-the-rain/routines.js), [walking paths](../public/after-the-rain/residentPaths.js) and [journal panel](../public/after-the-rain/peoplePanel.js) are separate modules. The active district draws regulars and a sample of other residents. Only nearby walkers need detailed geometry. Rebuild the walking grid whenever the district collision geometry changes.

Run `node after-the-rain/check-people.mjs` alongside the housing, transport, regional and postcard checks.

## Longwater Rainforest

Open **Explore → Longwater Rainforest**, **Map → Longwater Rainforest** or **Build → Longwater · Land use**. The atlas pauses the city clock. A forest outing returns to the original district. The seven town approaches are forest trailheads outside the existing district scenes.

- Choose **Last Chance · Gold Rush ghost town → Walk here** or open it from the Widow’s Inlet guide. Follow the freight road north from the gate for the six original field notes, or open **1901 journal** for the wider valley.
- Pick a trailhead or tap the map. Pinch or scroll to zoom and drag to pan. **Zoom here** shows local contours. E and S are distances from the northwest corner in kilometres.
- **Walk here** uses WASD or the touch stick. Drag to look, use **Pace** or Shift on foot, or choose automatic movement. A kayak takes over on water. **Fly** and **Land** switch views. M or Escape returns to the atlas. F downloads the view. **Return** closes the outing. Resume the last position from Explore.
- Visit all eight trailheads on foot to fill Pip’s field notes. Save up to 48 named pins. Season starts with the civic calendar or its selected festival. Local season, sky and time previews last for this visit.
- The 510 km north–south survey covers 58,000 km² of land counted by one-kilometre cell centres. 45% is wilderness and 25% is watershed. Managed forest (20%) allows cabins, cooperatives, sawmills, lumberyards and lodges. Settlement land (10%) also permits housing and village centres. Water, steep slopes, boundaries and clearance can prevent construction. **Find nearby suitable land** searches cell centres. Tap for more precise siting.
- Named projects use city funds and contribute to the municipal ledger each budget period. They are aggregate developments, separate from town leases and resident rosters. Up to 200 can be saved. Removing a project starts regrowth without a refund.
- WebGL 2 streams terrain and scenery in tiles. The simplified canvas fallback shows terrain and location markers. The atlas, projects and field notes work with either renderer.

### Last Chance and the freight road

The freight road runs twelve miles from the steamer landing to the headwaters. The gate puts you near the north end, 400 metres south of the mine. On foot, tap **1901 journal** or press **J**. Use **Travel** to jump to any of ten districts, eleven relay stops or the south approach to **Two Baskets Bridge**. Walk north past the ruined railway trestle for the timber arch, creek and spruce grove. The ridge observation station is on the far side.

- Tap a doorway to enter or walk through it. Press **E** for the first nearby action, or tap the particular action you want. Open drawers, check foundations and read brass plaques. The six original **Inspect** stops appear in **Field notes**. The journal keeps the wider collection under **Objects**.
- Start at the Gazette office in Civic Square. Open its drawer to unlock ten surviving issues. Compare the fire report with the historical society’s plaque. Visit the photography studio to examine the glass plates and switch between the old and present views.
- Enter Town Hall for the census. **Families** links each household to two objects and a grave. Use **Path to graves** beside the post office. **Plat** fills in names as you enter buildings or examine their ruins.
- Choose **Sound on** for local ambience. Try the remaining keys at the Grand Saloon, ring the Saint Agnes bell or wait by the disconnected telegraph. **Mute** silences local sound.
- Hold a nearby animal in view on foot to record a sighting. Use **Photo** while its name appears to save a picture in **Wildlife**. Try autumn for salmon or night for owls.
- Find the pack by the livery, just south of the freight gate. Choose **Sit with Birch** on three separate outings, returning to **Atlas** between visits. In **Wildlife**, choose **Walk together**, **Take Birch home** or **Rejoin the pack**.

Run `node after-the-rain/check-last-chance.mjs` for the Last Chance checks.

### Logging and forest infrastructure

Open **Build → Logging & forest routes**. The same controls are in **Longwater → Forestry & routes**. The clock pauses in the atlas. Return to the city to advance a contract.

- **Harvest** a 64 × 64 m stand by tapping the map or choosing **Find a suitable stand**. Compare selective logging, clear-cutting, thinning and salvage. Select a contractor, review the clearing and confirm it. Salvage requires recent winter windthrow. Protected watersheds and wilderness stay off limits.
- **Timber** shows logs, finished boards, available storage and the current export price. Cooperatives process 6 m³ of logs per day and sawmills process up to 48 m³. Yards add storage and allow barge shipments. Timber beyond storage capacity stays in the forest. Sawmills need 1 MW each. A completed forest transmission line connects up to two mills to the grid.
- Use **Site a sawmill** to find eligible land. For a local building discount, leave local boards enabled. Each 3 m³ of boards saves $1k up to 15% of the eligible base cost. A quote reserves no material until the project is funded. Alternatively ship boards through Port Ellis by truck, freight train or barge. Rail requires a connection to Port Ellis. The price locks on dispatch and the treasury receives payment on arrival.
- **Routes** supports independent trails, bike paths, single and double track, transmission lines, two-lane roads, highways, interchanges, subdivisions and airfields. Tap points in order to draw a route or use **Preview a valley route**. Airfields require a straight runway of at least 600 m. Subdivisions require settlement land. Independent works have local scenery, clearing and upkeep. The intertown network uses named connections.
- Choose a named connection in **Routes** or start from a highway or rail proposal on the regional map. Compare the direct line, a detour through younger or logged forest, a tunnel, a viaduct or a narrower upgrade. **Inspect or redraw in Longwater** fixes the town approaches and allows up to 14 intermediate bends. Save the alignment and review funding on the regional map. Building a named route starts one contract. The rail calendar and highway construction clock determine when it opens. The regional map projects bends onto its schematic. The atlas shows the actual forest footprint, with gaps for underground crossings.
- **Sites** locates crews on foot or from the air. Revisit after construction or removal. Replant a clearing to accelerate early recovery or use **Build on this clearing** on eligible sites. Allow 300 years for new old growth. Remove an independent route from Sites. Retire a regional highway in the highway planner.
- **Forest jobs** links to individual residents and their shifts. **Watershed & wildlife** reports habitat fragmentation, erosion, carbon debt, tourism and storm cleanup. The Mill River train window and Lower Longwater trail share the same forest stands. West Fork sediment lowers the June fry count, affecting the coho run three years later. Forestry quantities, risk and travel times are game estimates.
- Existing saves keep prior transport investments without retroactive charges or felling. New surveys store compact paths and treatment dates, up to 320 contracts and 2,000 km of alignments. Each route has a 100 km limit.

Run `node after-the-rain/check-forestry.mjs` for harvests, protected land, crews, local supply, shipping, regional construction and restoration. Run `node after-the-rain/check-longwater.mjs` to verify the land survey and save migration. Run `node after-the-rain/check-last-chance.mjs` for the ghost town walk, protected ground and saved discoveries.

## Exploration and property values

Choose a first town on the welcome screen. Map opens the regional network. Select a destination and use **Go now** for a free jump, or use the travel desk to take a train, car, flight or ferry. Scroll out or pinch to enter City view. Drag to pan and select a parcel or street to inspect it before editing. The design desk has separate pan and orbit controls.

Map → Land values shows a 10 m grid. Tap a cell to see the local estimate or an address to see its assessment. Each day the city earns 0.2% of taxable parcel values, rounded to the nearest $1,000 across the region. Nearby buildings, transit, pedestrian streets, parks and schools affect prices. The map, forecasts and budget use the same calculation.

In Alderton, Grounds → Street frontage changes one side beside one address for $12k. District defaults are separate. A custom block section takes precedence. Both editors offer rooftop options and upper floors over a walkable arcade.

Run `node after-the-rain/check-explore.mjs` to check inspections, road spacing, frontage purchases, assessments, construction and saved designs.
