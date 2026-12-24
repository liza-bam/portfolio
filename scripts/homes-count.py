"""Fill every data-homes element in site/ with the number of homes now on pleasant.vacations.

<span data-homes="total">264,366</span> homes, <span data-homes="states">46</span> states (without Washington, DC).
Counts what https://pleasant.vacations/maps/ counts: homes in the states on that map.
"""
import gzip
import json
import re
import sys
from pathlib import Path
from urllib.request import Request, urlopen

SITE = Path(sys.argv[1] if len(sys.argv) > 1 else "site")
LIVE = sys.argv[2] if len(sys.argv) > 2 else "https://pleasant.vacations/"


def load(path):
    with urlopen(Request(LIVE + path, headers={"User-Agent": "Mozilla/5.0"}), timeout=30) as response:
        body = response.read()
    # The live files are stored gzipped and arrive so even when not asked for.
    return json.loads(gzip.decompress(body) if body[:2] == b"\x1f\x8b" else body)


counts = load(load("manifest.json")["summary"])["states"]
on_map = {f["properties"]["id"] for f in load("maps/states.json")["features"]}
homes = {state: n for state, n in counts.items() if state in on_map and n}
values = {"total": f"{sum(homes.values()):,}", "states": str(len(homes.keys() - {"DC"}))}
if not homes:
    sys.exit("No homes in the live data")

for page in SITE.glob("*.html"):
    html = page.read_text()
    new = re.sub(r'(data-homes="(\w+)">)[^<]*', lambda m: m[1] + values[m[2]], html)
    if new != html:
        page.write_text(new)
print(values)
