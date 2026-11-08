#!/usr/bin/env python3
"""
Build AVERRA's global populated-place directory from the official GeoNames
cities15000 daily extract. This creates 1,000+ genuine populated-place records
when the source file is available. It does NOT create tourist experiences,
businesses, photos, reviews, prices, guides, or contact information.

Usage:
    python scripts/build_locations.py

Requires:
    Python 3.9+
    Internet access to download.geonames.org
"""
import csv, io, json, os, sys, zipfile, urllib.request
from datetime import datetime, timezone

URL = "https://download.geonames.org/export/dump/cities15000.zip"
OUT = os.path.join(os.path.dirname(os.path.dirname(__file__)), "locations.json")
TMP = os.path.join(os.path.dirname(__file__), "cities15000.zip")

def main():
    print("Downloading current GeoNames cities15000 extract...")
    req = urllib.request.Request(URL, headers={"User-Agent": "AVERRA-data-import/1.0 (contact: configure-your-contact-email)"})
    with urllib.request.urlopen(req, timeout=180) as response, open(TMP, "wb") as f:
        f.write(response.read())

    fetched_at = datetime.now(timezone.utc).isoformat()
    records = []
    with zipfile.ZipFile(TMP) as zf:
        txt_name = next((n for n in zf.namelist() if n.endswith(".txt")), None)
        if not txt_name:
            raise RuntimeError("GeoNames archive did not contain the expected TXT file.")
        with zf.open(txt_name) as raw:
            text_stream = io.TextIOWrapper(raw, encoding="utf-8")
            reader = csv.reader(text_stream, delimiter="\\t")
            for row in reader:
                if len(row) < 19:
                    continue
                # GeoNames standard columns:
                # 0 geonameid, 1 name, 2 asciiname, 4 lat, 5 lon,
                # 6 feature class, 7 feature code, 8 country,
                # 10 admin1, 11 admin2, 14 population, 17 timezone, 18 modified
                if row[6] != "P":
                    continue
                try:
                    population = int(row[14] or 0)
                    lat, lon = float(row[4]), float(row[5])
                    geoname_id = int(row[0])
                except (ValueError, IndexError):
                    continue
                records.append({
                    "id": f"geonames:{geoname_id}",
                    "geonameId": geoname_id,
                    "name": row[1],
                    "asciiName": row[2],
                    "countryCode": row[8],
                    "admin1Code": row[10] or None,
                    "admin2Code": row[11] or None,
                    "latitude": lat,
                    "longitude": lon,
                    "population": population,
                    "featureClass": row[6],
                    "featureCode": row[7],
                    "timezone": row[17] or None,
                    "source": "GeoNames",
                    "sourceUrl": f"https://www.geonames.org/{geoname_id}/",
                    "license": "CC BY 4.0",
                    "attribution": "Data from GeoNames (https://www.geonames.org/), CC BY 4.0",
                    "sourceModifiedAt": row[18] or None,
                    "datasetFetchedAt": fetched_at
                })

    records.sort(key=lambda x: (-x["population"], x["name"].casefold(), x["countryCode"]))
    payload = {
        "metadata": {
            "dataset": "AVERRA global populated-place directory",
            "recordCount": len(records),
            "generatedAt": fetched_at,
            "source": "GeoNames cities15000 daily extract",
            "sourceUrl": URL,
            "license": "Creative Commons Attribution 4.0",
            "attribution": "Data from GeoNames (https://www.geonames.org/), CC BY 4.0",
            "importantLimit": "These are populated places, not verified tourist attractions, local experiences, businesses, guides, opening hours, prices or reviews."
        },
        "locations": records
    }
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)
    print(f"Generated {len(records)} populated places: {OUT}")
    if len(records) < 1000:
        raise RuntimeError("Source returned fewer than 1,000 populated places; do not treat this as a complete global directory.")
    print("SUCCESS: more than 1,000 source-backed populated places generated.")
    try:
        os.remove(TMP)
    except OSError:
        pass

if __name__ == "__main__":
    main()
