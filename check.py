"""Works out every number in the README again, from the raw samples in data/. Needs only Python 3."""
import csv, pathlib, statistics as st

here = pathlib.Path(__file__).parent / "data"
print(f"{'':44}{'before':>12}{'after':>12}{'change':>9}   samples")
for file in ("untouched-export", "one-hour-edit", "search", "first-release-and-today"):
    rows = list(csv.DictReader((here / f"{file}.csv").open()))
    unit = "seconds" if "seconds" in rows[0] else "ms"
    for what in dict.fromkeys(r["what"] for r in rows):
        by = {}
        for r in rows:
            if r["what"] == what: by.setdefault(r["version"], []).append(float(r[unit]))
        (_, a), (_, b) = by.items()
        x, y = st.median(a), st.median(b)
        gain = f"{x / y:.0f}x" if x / y >= 10 else f"{x / y:.2f}x"
        print(f"{what:44}{x:>9.3f} {unit[:2]}{y:>9.3f} {unit[:2]}{gain:>9}   {len(a)} and {len(b)}")

hid = {}
for r in csv.DictReader((here / "private.csv").open()): hid.setdefault(r["version"], []).append(r["hidden"] == "yes")
print("\nprivate things hidden       " + "   ".join(f"{v}: {sum(h)} of {len(h)}" for v, h in hid.items()))
c = list(csv.DictReader((here / "clicks.csv").open()))
print(f"clicks with the button whole {sum(r['whole'] == 'yes' for r in c)} of {len(c)}, up close {sum(float(r['zoom']) >= 1.12 for r in c)}, camera at rest {sum(r['at_rest'] == 'yes' for r in c)}")
