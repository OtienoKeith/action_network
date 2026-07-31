"""Fetch configured forecast JSON, preserving the bundled demo data on failure."""

from pathlib import Path
import json
import os
from urllib.request import Request, urlopen


OUTPUT = Path(__file__).resolve().parents[1] / "data" / "latest_forecast.json"


def fetch() -> Path:
    url = os.getenv("FORECAST_API_URL")
    if not url:
        raise RuntimeError("Set FORECAST_API_URL to an approved ICPAC or CHIRPS-compatible endpoint")
    request = Request(url, headers={"User-Agent": "IGAD-Action-Network/1.0"})
    with urlopen(request, timeout=30) as response:
        payload = json.load(response)
    OUTPUT.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    return OUTPUT


if __name__ == "__main__":
    print(fetch())

