# AVERRA Global Data Starter Kit

## What this package does
This is a source-backed global data foundation for AVERRA. It includes JSON contracts, empty owner-supplied content files, an API source registry, a cache policy, and a generator that downloads the current GeoNames `cities15000.zip` extract and builds a global populated-place JSON directory.

## Generate 1,000+ real populated places
Run from this folder:
```bash
python scripts/build_locations.py
```
The script downloads the official GeoNames daily extract and generates `locations.json`. It filters GeoNames feature class `P` (populated places), preserves GeoNames IDs, coordinates, country/admin codes, population, timezone and source modification date, and adds dataset fetch time and attribution. It fails if fewer than 1,000 records are generated.

**Important:** I have not prefilled 1,000 records with guessed data. The location file is intentionally empty until the generator runs against the live source. GeoNames says its data is provided as-is without warranty of accuracy, timeliness or completeness, so AVERRA should label the source and maintain a correction process.

## Files
- `locations.json`: generated global populated-place index (not a tourist attraction list).
- `experiences.json`: only real experiences supplied/verified by AVERRA.
- `media.json`: licensed photos and photographer attribution.
- `providers.json`: consented local guides/sellers/hosts.
- `destinations.json`: curated destination editorial content.
- `guidebooks.json`: owner-supplied/permission-cleared guidebooks.
- `categories.json`: AVERRA discovery categories.
- `faqs.json`, `policies.json`: owner-approved content only.
- `availability.json`: empty; live availability must be backend/database data.
- `reviews.json`: empty; genuine reviews only.
- `data_sources.json`: sources, licences and limitations.
- `api_integrations.json`: recommended live API integrations.
- `schemas.json`: record contracts.
- `cache_policy.json`: freshness rules.

## Live API recommendations
1. GeoNames: global names/coordinates/timezones/populated-place metadata. Register your own username. Never use the demo account.
2. Google Places API (New): on-demand business/place details such as current opening hours, business status, phone, website, ratings and photos when returned. Requires a key, billing and compliance with Google Maps Platform terms. Use backend proxy and request a field mask.
3. Open-Meteo: current weather and forecasts for coordinates. Check commercial-use terms and endpoint terms before launch; show fetch/valid timestamps.
4. IANA timezone database: correct local-time and daylight-saving conversion.

## Critical distinction
A global city directory is not 1,000 verified tourist experiences. Place names/coordinates do not prove that a tour, local seller, guide, photo, price, phone number, opening hours, rating or review exists. These must come from their own authoritative source or directly from a consenting provider.

## Data privacy and licensing
- Keep API secrets on the backend, never in React Native code or public JSON.
- GeoNames attribution is required (CC BY 4.0).
- OpenStreetMap data is ODbL; attribution and share-alike obligations may apply. Do not bulk query the public Nominatim service. Use a commercial geocoder or self-hosted service for production-scale search.
- Google Places content is governed by Google Maps Platform terms, including field-specific storage and display rules.
- Do not copy third-party photos or guidebook content without the required licence/permission.
- Do not publish private phone/email details without consent.

Prepared as a starter kit; API credentials and project-specific legal/business policies must be supplied by the AVERRA owner.

## Additional implementation requirements
Read `ANTIGRAVITY_INTEGRATION_PROMPT.md` and follow it when integrating this kit.

### Verified official documentation checked 2026-11-08
- Google Places Place Details (New): https://developers.google.com/maps/documentation/places/web-service/place-details
- Google Places field masks and SKU tiers: https://developers.google.com/maps/documentation/places/web-service/data-fields
- Google Places REST resource: https://developers.google.com/maps/documentation/places/web-service/reference/rest/v1/places
- IANA timezone database; latest release shown at research time: 2026f (2026-10-27): https://www.iana.org/time-zones
- Public Nominatim policy: https://operations.osmfoundation.org/policies/nominatim/

Google Places requires an explicit field mask. Ratings and userRatingCount are billed at an Enterprise tier; reviews have a higher Enterprise + Atmosphere tier. Do not request expensive fields unless the product needs them. Current opening hours are returned for the request date and following six days, where available.

Public Nominatim has a maximum of one request per second, requires attribution and an identifying User-Agent/Referer, and prohibits systematic/bulk queries. Do not use it to build the global location index.

### What cannot be truthfully completed without owner data or credentials
A world-wide set of real, verified local guides/sellers, their personal contact details, photographer identities and permissions, AVERRA-authored experiences, customer reviews, exact local prices and bookable availability cannot be assembled reliably from a generic city dataset. These must be supplied by providers/owners or verified individually from authoritative sources. Do not substitute invented values.

## DEMO SHOWCASE DATA (added on owner request)
This package now includes clearly labelled synthetic sample records so the AVERRA UI can be demonstrated before client data arrives. All synthetic records use `DEMO-` IDs and/or `isDemo: true`.

**Important:** the 1,000 entries in `locations.json` are fictional demo placeholders, not real cities or coordinates. They exist only to test pagination, search, filters and layout. Replace them with real GeoNames data by running `python scripts/build_locations.py` before any real-world use.

Experiences, provider profiles, guidebook entries, availability, FAQs, policy examples and the sample review are also demo-only. Demo review text is not a real customer review. Do not display it as verified social proof. Photos are remote visual placeholders; verify image rights, source terms and photographer attribution before production use.

The application should display a persistent `DEMO PREVIEW — sample data, not real listings` indicator whenever demo fixtures are loaded. Configure production import to reject `isDemo: true` records.
