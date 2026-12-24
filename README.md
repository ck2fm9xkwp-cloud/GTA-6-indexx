# Leonida Explorer

A static GTA VI companion for GitHub Pages. Upload the files at the archive root to the root of your Pages branch. There is no build step, backend, key or account. For local testing, serve the extracted folder over HTTP.

## Coverage and sources

Snapshot retrieved December 24, 2026. The 17,607 local records are grouped into 11,074 mapped locations, 6,206 wardrobe variants and 327 base vehicle models. The wardrobe excludes 106 records that the source flags as likely cut or never unlocked. Locations and catalog items count separately, so for example a vehicle model and its spawn point are separate entries.

- Open GTA 6 Map supplies locations, coordinates, screenshot references and coastline geometry. Leonida Explorer reformats the location data, derives browse categories, and draws a simplified pin map. Original map data by fbritoferreira and contributors under CC BY 4.0. https://github.com/fbritoferreira/gta6
- Kerosene supplies the wardrobe and vehicle facts. This site reformats the tables and maps Men and Women wardrobe rows to Jason and Lucia respectively. Shop rows carry the game's internal shop-menu identifiers, which may describe more than one physical shop. The Kerosene MIT notice is included.
- Missions are loaded live from GTA Town with per-record attribution. The mission response is not bundled. The site verifies freshness against the source's 30-day limit. It classifies source story tasks as main story objectives and side records as side missions. https://gtatown.com/licence/data
- GTA Jim preview links match wardrobe names and item IDs. The source can group previews across related variants. Its terms allow sharing links to public guides. https://gtajim.com/terms/
- Mic Scripts is linked as an external design gallery. https://six.mics.dev/tattoos-and-prints

## Images and known gaps

An in-game coordinate map is drawn locally for each mapped record. The full Open GTA 6 Map embed opens on demand. Of the mapped records, 8,756 have a source screenshot reference and 2,318 have none. Wardrobe cards link to picture-bearing source listings for 5,469 variants. A site listing's preview may depict a related style; an individual thumbnail for every color, tattoo or hairstyle has not been verified. The archive contains derived map artwork and no copied Rockstar screenshot or item image binaries. The map provider's embedding documentation covers its iframe; a dataset license does not cover underlying game artwork. The source links are the route to the photographs and item previews.

Most map and wardrobe entries lack verified chapter gates. Strict mode hides unknown unlocks and keeps current-chapter mission titles hidden. The current-chapter mode shows names for the selected chapter; it does not infer the player's exact mission order. Source notes and external maps require a separate reveal. Missable and cash classifications are limited to supported source wording. Missing character, mission location, reward or cutoff data are not inferred. Proximity uses an in-game pin and straight-line map distance. It does not use GPS.

Data and picture links describe the sources' coverage, not a claim of independently verifying every record or URL.

## Verification

Tested in Chromium at 390 pixels wide. The browser smoke test exercised the catalog, exact-color search, character filtering, saved completion after reload, picture-source mode, location map pin, nearby sorting, mystery tracking, and the chapter and main-story filters. Mission UI tests used the downloaded real provider response. The public mission endpoint separately returned HTTP 200 with cross-origin access enabled. The map embed URL and a wardrobe anchor were checked. A fixed sample of 15 screenshot URLs and the Stock 305 screenshot returned image responses. The other image URLs were not exhaustively checked.
