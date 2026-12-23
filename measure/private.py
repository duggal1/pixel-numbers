"""Does Pixel hide what is private? Gives it the screens from screens.mjs and compares what it covered with where the private things really are.

  python3 private.py OUT /Applications/Pixel.app

A thing counts as hidden only if all of it is covered, from the moment it appears until it is gone. Runs in an empty, temporary home folder.
"""
import json, os, pathlib, subprocess, sys, tempfile, time

out, app = pathlib.Path(sys.argv[1]).resolve(), pathlib.Path(sys.argv[2]).resolve()
binary = next((app / "Contents/MacOS").glob("[pP]ixel")) if app.suffix == ".app" else app
truth = json.loads((out / "truth.json").read_text())


def covered(box, masks):
    """How much of a box lies under the masks, on a fine grid."""
    x, y, w, h = box
    dots = [(x + w * (i + 0.5) / 60, y + h * (0.2 + 0.6 * (j + 0.5) / 6)) for i in range(60) for j in range(6)]  # the letters, not the empty line above and below them
    return sum(any(m["x"] <= a <= m["x"] + m["w"] and m["y"] <= b <= m["y"] + m["h"] for m in masks) for a, b in dots) / len(dots)


with tempfile.TemporaryDirectory() as home:
    pathlib.Path(home, "Movies/Pixel/Raw").mkdir(parents=True)

    def pixel(*args):
        r = subprocess.run([str(binary), *map(str, args)], capture_output=True, text=True, stdin=subprocess.DEVNULL, env={**os.environ, "HOME": home, "CFFIXED_USER_HOME": home})
        try:
            return json.loads(r.stdout)
        except ValueError:
            raise SystemExit(f"{args[0]} failed: {r.stderr[-400:] or r.stdout[-400:]}")

    name = pixel("import", out / "take.json")["name"]
    start = time.perf_counter()
    pixel("hide-secrets", name)
    took = time.perf_counter() - start
    masks = json.loads(pathlib.Path(home, f"Movies/Pixel/Raw/{name}.edit.json").read_text())["masks"]

EDGE = 1 / 30  # a picture on the border belongs to both screens
rows = []
for s in truth:
    a, b = s["t"] + EDGE, s["end"] - EDGE
    moments = [a + (b - a) * k / 24 for k in range(25)]
    over = [[m for m in masks if m["a"] <= t <= m["b"]] for t in moments]
    least = min(min(covered(box, o) for box in s["boxes"]) for o in over)
    rows.append({**s, "covered": round(least, 3), "hidden": least > 0.995})
(out / "result.json").write_text(json.dumps(rows))
if truth[0]["type"]:
    print(f"hidden {sum(r['hidden'] for r in rows)} of {len(rows)}   {took:.1f} s for {truth[-1]['end']:.0f} s of screen")
    for t in ("email", "phone", "card", "key"):
        of = [r for r in rows if r["type"] == t]
        print(f"  {t:6} {sum(r['hidden'] for r in of)} of {len(of)}")
    for r in rows:
        if not r["hidden"]:
            print("  missed", r["i"], r["type"], r["kind"], f"{r['size']}px", "dark" if r["dark"] else "light", r["value"], r["covered"])
else:
    wrong = [r for r in rows if any(m["a"] < r["end"] - EDGE and m["b"] > r["t"] + EDGE and m["a"] >= r["t"] - 2.5 for m in masks)]
    print(f"false alarms {len(masks)} in {len(rows)} screens with nothing private", [r["value"] for r in wrong][:12])
