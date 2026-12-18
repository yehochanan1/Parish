"""Check the solc-js build with Slither. Fail if coverage disappears."""
from slither import Slither
from slither.__main__ import get_detectors_and_printers

sl = Slither(".", compile_force_framework="hardhat", hardhat_ignore_compile=True,
             npx_disable=True, filter_paths=["node_modules", "@openzeppelin"])
missing = {"House", "Parish", "Kings"} - {c.name for c in sl.contracts}
if missing:
    raise SystemExit(f"Missing from scan: {missing}")
detectors, _ = get_detectors_and_printers()
for detector in detectors:
    sl.register_detector(detector)
if not detectors:
    raise SystemExit("No Slither detectors loaded")
print(f"Checking House, Parish and Kings with {len(detectors)} detectors")
high = 0
for batch in sl.run_detectors():
    for item in batch:
        print(item["impact"], item["check"], item["description"])
        high += item["impact"] == "High"
if high:
    raise SystemExit(f"{high} high impact findings require review")
