"""Build a reproducible training sample from the NASA Exoplanet Archive."""
import csv
import hashlib
import io
import json
import pathlib
import subprocess
import urllib.parse

fields = "kepid,kepoi_name,koi_disposition,koi_period,koi_duration,koi_depth,koi_impact,koi_steff,koi_srad,koi_model_snr"
url = "https://exoplanetarchive.ipac.caltech.edu/TAP/sync?" + urllib.parse.urlencode(
    {"query": f"select {fields} from cumulative", "format": "csv"}, quote_via=urllib.parse.quote)
data = subprocess.check_output(["curl", "--retry", "3", "-fsSL", url])
rows = []
for star, name, label, *features in csv.reader(io.StringIO(data.decode().strip().split("\n",1)[1])):
    if label not in ("CONFIRMED", "FALSE POSITIVE") or "" in features:
        continue
    # Hold out entire stars. Multiple objects can share one host.
    group = int(hashlib.sha256(star.encode()).hexdigest()[:8], 16) % 5
    rows.append([name, group, int(label == "CONFIRMED"), *map(float, features)])
rows.sort()
assert len(rows) > 5000
pathlib.Path("public").mkdir(exist_ok=True)
pathlib.Path("public/kepler.json").write_text(json.dumps(rows, separators=(",", ":")))
print(len(rows), "labeled objects,", sum(r[1] == 0 for r in rows), "held out")
