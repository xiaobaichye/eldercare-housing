"""
Sync facilities from MOH Eldercare Services dataset on data.gov.sg.

Usage:
    python manage.py sync_moh_eldercare          # add new, update existing
    python manage.py sync_moh_eldercare --clear   # wipe gov-sourced facilities first
"""
import json
import re
import ssl
import certifi
from html import unescape
from urllib.request import Request, urlopen

from django.core.management.base import BaseCommand
from django.utils import timezone

from facilities.models import Facility, FacilityProfile

DATASET_ID = "d_f0fd1b3643ed8bd34bd403dedd7c1533"
POLL_URL = (
    f"https://api-open.data.gov.sg/v1/public/api/datasets/{DATASET_ID}/poll-download"
)

# Maps keywords found in facility names to (facility_type, level_of_care).
# Checked top-to-bottom; first match wins.
TYPE_RULES = [
    ("nursing home",           ("Nursing Home",        "High Dependency")),
    ("community hospital",     ("Community Hospital",  "Subacute")),
    ("hospice",                ("Hospice",             "Palliative")),
    ("home care",              ("Home Care",           "Basic")),
    ("home nursing",           ("Home Care",           "Basic")),
    ("day care",               ("Day Care Centre",     "Basic")),
    ("daycare",                ("Day Care Centre",     "Basic")),
    ("day rehabilitation",     ("Day Care Centre",     "Intermediate")),
    ("senior care centre",     ("Day Care Centre",     "Basic")),
    ("senior activity centre", ("Day Care Centre",     "Basic")),
    ("senior activity",        ("Day Care Centre",     "Basic")),
    ("dementia",               ("Day Care Centre",     "High Dependency")),
    ("welfare home",           ("Nursing Home",        "Intermediate")),
    ("aged",                   ("Nursing Home",        "Intermediate")),
    ("senior citizens",        ("Nursing Home",        "Intermediate")),
    ("sheltered home",         ("Nursing Home",        "Intermediate")),
    ("chronic sick",           ("Nursing Home",        "High Dependency")),
    ("rehab",                  ("Community Hospital",  "Intermediate")),
]
DEFAULT_TYPE = ("Eldercare Service", "Basic")


def _ssl_context():
    """Build an SSL context that works on macOS where system certs aren't found."""
    return ssl.create_default_context(cafile=certifi.where())


def fetch_json(url: str):
    """Download JSON from a URL."""
    request = Request(url, headers={"User-Agent": "SC2006-MACS-G19-lab4"})
    with urlopen(request, timeout=30, context=_ssl_context()) as response:
        return json.load(response)


def strip_tags(value: str) -> str:
    """Remove HTML tags and unescape entities."""
    return unescape(re.sub(r"<[^>]+>", "", value or "")).strip()


def parse_description_table(description_html: str) -> dict[str, str]:
    """Parse the HTML <table> in the GeoJSON Description property into a dict."""
    pairs = re.findall(
        r"<th>([^<]+)</th>\s*<td>(.*?)</td>",
        description_html or "",
        flags=re.I | re.S,
    )
    return {strip_tags(key): strip_tags(val) for key, val in pairs}


def build_address(attrs: dict[str, str]) -> str:
    """Build a readable address string from the parsed attributes."""
    block = attrs.get("ADDRESSBLOCKHOUSENUMBER", "").strip()
    street = attrs.get("ADDRESSSTREETNAME", "").strip()
    building = attrs.get("ADDRESSBUILDINGNAME", "").strip()
    postal = attrs.get("ADDRESSPOSTALCODE", "").strip()

    parts = []
    line1 = " ".join(part for part in [block, street] if part).strip()
    if line1:
        parts.append(line1)
    if building and building.lower() not in line1.lower():
        parts.append(building)
    if postal:
        parts.append(f"Singapore {postal}")

    return ", ".join(parts) or "Address unavailable"


def infer_type(name: str) -> tuple[str, str]:
    """Guess facility_type and level_of_care from the facility name."""
    lower = name.lower()
    for keyword, result in TYPE_RULES:
        if keyword in lower:
            return result
    return DEFAULT_TYPE


class Command(BaseCommand):
    help = "Sync facilities from MOH Eldercare Services dataset on data.gov.sg"

    def add_arguments(self, parser):
        parser.add_argument(
            "--clear",
            action="store_true",
            help="Delete all government-sourced facilities before syncing (keeps manually-seeded ones).",
        )

    def handle(self, *args, **options):
        if options["clear"]:
            deleted, _ = Facility.objects.filter(source="data.gov.sg").delete()
            self.stdout.write(f"Cleared {deleted} government-sourced records.")

        self.stdout.write("Fetching dataset from data.gov.sg ...")
        meta = fetch_json(POLL_URL)
        if meta.get("code") != 0:
            raise RuntimeError(meta.get("errMsg", "Failed to fetch dataset metadata"))

        download_url = meta["data"]["url"]
        geojson = fetch_json(download_url)
        features = geojson.get("features", [])
        self.stdout.write(f"Downloaded {len(features)} features.")

        created = 0
        updated = 0
        skipped = 0
        now = timezone.now()

        for feature in features:
            props = feature.get("properties", {})
            attrs = parse_description_table(props.get("Description", ""))

            name = attrs.get("NAME", "").strip()
            if not name:
                skipped += 1
                continue

            record_id = attrs.get("INC_CRC") or props.get("Name")
            address = build_address(attrs)
            facility_type, level_of_care = infer_type(name)

            coords = (feature.get("geometry") or {}).get("coordinates") or []
            longitude = coords[0] if len(coords) > 0 else None
            latitude = coords[1] if len(coords) > 1 else None

            # Try to match by source_record_id first, then by name
            facility = Facility.objects.filter(source_record_id=record_id).first()
            if facility is None:
                facility = Facility.objects.filter(name__iexact=name).first()

            if facility:
                facility.name = name
                facility.address = address
                facility.latitude = latitude
                facility.longitude = longitude
                facility.source = "data.gov.sg"
                facility.source_record_id = record_id
                facility.last_synced_at = now
                # Only set type if it was empty (don't overwrite staff edits)
                if not facility.facility_type:
                    facility.facility_type = facility_type
                if not facility.level_of_care:
                    facility.level_of_care = level_of_care
                facility.save()
                updated += 1
            else:
                facility = Facility.objects.create(
                    name=name,
                    address=address,
                    facility_type=facility_type,
                    level_of_care=level_of_care,
                    latitude=latitude,
                    longitude=longitude,
                    source="data.gov.sg",
                    source_record_id=record_id,
                    last_synced_at=now,
                )
                created += 1

            # Ensure every facility has a profile
            FacilityProfile.objects.get_or_create(facility=facility)

        self.stdout.write(
            self.style.SUCCESS(
                f"MOH sync complete: {created} created, {updated} updated, {skipped} skipped."
            )
        )
