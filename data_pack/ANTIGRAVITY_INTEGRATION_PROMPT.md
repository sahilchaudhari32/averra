# Antigravity task: build AVERRA's verified global data layer

You are working in the existing AVERRA repository. Integrate this starter kit; do not merely copy JSON files into the app and stop.

## Non-negotiable truth rules
- Never invent tourist experiences, providers, photographer names, photos, contact details, prices, opening hours, availability, ratings or reviews.
- `locations.json` is a populated-place directory sourced from GeoNames. A populated place is not a tourist attraction, verified business, guide or experience.
- Empty content files are intentional. Keep them empty until the owner supplies verified, permission-cleared records.
- Never turn missing values into plausible-looking demo content.
- If demo data is needed for automated tests, isolate it in test fixtures and visibly label it as synthetic. Never load it into production.
- Keep API keys and credentials on the backend only.

## Step 1: import the global place directory
1. Inspect `scripts/build_locations.py`.
2. Run `python scripts/build_locations.py` in an environment with outbound internet.
3. Verify that the generated `locations.json` contains at least 1,000 records.
4. Validate unique GeoNames IDs, valid latitude/longitude ranges, country codes, timezones and attribution.
5. Preserve source URL, source modified date and dataset fetched timestamp.
6. Add a repeatable scheduled refresh (daily is appropriate for the GeoNames daily extract), but do not overwrite manually curated destination content.
7. Report the actual record count and fetch timestamp. If download or validation fails, report it; do not fabricate a fallback list.

## Step 2: implement search and location resolution
- Add backend endpoints for location search, location detail and destination selection.
- Search should support name, country and administrative-area context.
- Use stable source IDs. Do not use display names as primary keys.
- The tourist Explore screen must filter experiences by selected destination ID, not by fuzzy city-name matching.
- A place-directory entry alone must never create an experience card.
- Add pagination and sensible indexes.

## Step 3: live API integrations
Implement provider adapters behind backend services, not directly in the React Native app.

### GeoNames
- Use the bulk import for the global populated-place index.
- Use a registered GeoNames username for API calls; store it in an environment variable.
- Respect the source attribution and provide a source/correction path.

### Google Places API (New)
- Implement Text Search and Place Details only where needed.
- Use explicit field masks and request only fields needed by the screen.
- Keep API key server-side; restrict the key and configure billing/quotas.
- Handle missing fields and provider errors.
- Follow Google's current storage, caching, attribution, photo and display terms. Do not assume every field may be stored permanently or redistributed.
- Never copy Google reviews and present them as AVERRA customer reviews. Clearly identify third-party rating/review provenance if displayed and allowed by policy.
- Add fetchedAt and source metadata. Refresh on demand or using a compliant cache policy.

### Open-Meteo
- Implement destination weather by latitude/longitude.
- Show the forecast's valid time and the time AVERRA fetched it.
- Handle unavailable forecasts and stale data.
- Review current commercial-use and attribution requirements before launch.

### IANA timezone database
- Use IANA timezone identifiers for destination-local times and daylight-saving calculations.
- Do not hardcode UTC offsets.

### OpenStreetMap
- If used, provide required attribution and comply with ODbL.
- Do not bulk-query the public Nominatim service or use it as a global data dump. Use a commercial provider or self-hosted service for production-scale needs.

## Step 4: build data validation
Create validation schemas and import commands for:
- experiences.json
- media.json
- providers.json
- destinations.json
- guidebooks.json
- categories.json
- faqs.json
- policies.json
- availability.json
- reviews.json

Reject duplicate IDs, broken foreign keys, invalid coordinates, malformed URLs, invalid currencies, missing required permissions and inconsistent timestamps. Produce a machine-readable validation report.

## Step 5: keep live data separate
- Locations and category definitions can be imported reference data.
- Weather, opening hours and third-party place details are API data with source and fetchedAt.
- Provider availability, booking status, prices and user accounts are application database data.
- Reviews are genuine user submissions with moderation and consent records.
- Do not use static JSON as the source of truth for changing bookings or availability.

## Step 6: customer-facing behavior
- Show "No experiences found in this location" when no approved experience records exist.
- Show "No reviews yet" when no genuine reviews exist.
- Do not show fake ratings, counters, provider profiles or photos.
- Show last-updated/fetched times for time-sensitive data when meaningful.
- Provide clear unavailable/error states.

## Step 7: security
- Keep API secrets in backend environment variables or a secrets manager.
- Never put credentials, customer private data or private provider contacts in public JSON or the mobile bundle.
- Respect provider consent for public phone, WhatsApp and email display.
- Add rate limits, input validation, logging and role/ownership checks.

## Step 8: tests
- Unit-test source adapters and validators.
- Test global location import using the actual downloaded source file.
- Test that no experience is generated from a location record alone.
- Test missing API keys, quota errors, timeouts, missing fields and stale responses.
- Test selected-location filtering and empty states.
- Test that synthetic fixtures cannot enter production imports.
- Run lint, type checks, backend tests, mobile tests and production builds.
- Report exact counts, timestamps, command outputs and unresolved blockers. Never claim tests passed if they were not run.

## Deliverables
- Integrated source adapters and backend routes.
- Validated generated `locations.json` with 1,000+ source-backed populated places, if source download succeeds.
- Data import and refresh commands.
- Validation report.
- API setup guide and `.env.example` with placeholder names only.
- Test report.
- A list of content still required from the AVERRA owner (real providers, experiences, licensed photos, guidebooks and policies).
