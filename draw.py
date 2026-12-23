"""Draws the charts from data/. For the times, one square is what today's version takes."""
import csv, pathlib, statistics as st

here = pathlib.Path(__file__).parent
ROWS = [("one-hour-edit", "Duck the music under a voice", "ms"), ("search", "Search for a word nobody said", "ms"), ("first-release-and-today", "Plan the camera", "ms")]
S, G, W = 9, 3, 1000


def text(x, y, words, size=17, fill="#737373", anchor="start"):
    return f'<text x="{x}" y="{y}" font-family="-apple-system,Segoe UI,Helvetica,Arial,sans-serif" font-size="{size}" letter-spacing="-.3" fill="{fill}" text-anchor="{anchor}">{words}</text>'


out, y = [], 0
# What it hid. One square is one private thing: blue was hidden before too, the light ones are new, the empty ones were missed.
hid = {}
for r in csv.DictReader((here / "data/private.csv").open()): hid.setdefault(r["version"], []).append(r["hidden"] == "yes")
(was, now), total = (sum(v) for v in hid.values()), len(next(iter(hid.values())))
out += [text(0, y + 20, "Hide what is private", 19, "#8a8a8a"), text(W, y + 34, f"{now} of {total}", 46, "#0a84ff", "end"), text(W, y + 60, f"{was} before", 16, "#8a8a8a", "end")]
for i in range(total):
    cx, cy = (i % 60) * (S + G), y + 38 + i // 60 * (S + G)
    look = 'fill="#0a84ff"' if i < was else 'fill="#7cc0ff"' if i < now else 'fill="none" stroke="#9ca3af"'
    out.append(f'<rect x="{cx}" y="{cy}" width="{S}" height="{S}" {look}/>')
y += 38 + -(-total // 60) * (S + G) + 40
for file, title, unit in ROWS:
    rows = list(csv.DictReader((here / "data" / f"{file}.csv").open()))
    first = rows[0]["what"]
    by = {}
    for r in rows:
        if r["what"] == first: by.setdefault(r["version"], []).append(float(r[unit]))
    a, b = (st.median(v) for v in by.values())
    n = round(a / b)
    show = lambda v: f"{v:.3g} {'s' if unit == 'seconds' else 'ms'}" if v < 100 else f"{v:.0f} {'s' if unit == 'seconds' else 'ms'}"
    out += [text(0, y + 20, title, 19, "#8a8a8a"), text(W, y + 34, f"{n}×", 46, "#0a84ff", "end"), text(W, y + 60, f"{show(a)} to {show(b)}", 16, "#8a8a8a", "end")]
    for i in range(n):
        cx, cy = (i % 60) * (S + G), y + 38 + i // 60 * (S + G)
        out.append(f'<rect x="{cx}" y="{cy}" width="{S}" height="{S}" fill="{"#0a84ff" if i == 0 else "#9ca3af"}" opacity="{1 if i == 0 else .45}"/>')
    y += 38 + max(2, -(-n // 60)) * (S + G) + 40
(here / "media/numbers.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {y - 30}" role="img" aria-label="What Pixel hid, and before and after for three jobs">{"".join(out)}</svg>\n')
