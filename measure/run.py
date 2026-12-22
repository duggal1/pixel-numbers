"""Times Pixel on your own Mac. Give it one app, or several to compare, and it takes turns between them.

  ./measure/fixture.sh /tmp/pixel-test
  python3 measure/run.py /tmp/pixel-test/screen.mp4 /Applications/Pixel.app

Your own recordings are never touched: each app runs in its own empty, temporary home folder.
"""
import json, os, pathlib, statistics as st, subprocess, sys, tempfile, time

screen, apps = pathlib.Path(sys.argv[1]).resolve(), [pathlib.Path(a).resolve() for a in sys.argv[2:]]
CLICKS = [(4.0, 900 / 2880, 560 / 1800), (11.0, 2000 / 2880, 1150 / 1800), (18.0, 1000 / 2880, 1250 / 1800)]
LOOK = dict(backdrop="white", pad=0.05, blur=0.5, cursor="pixelated", size="native", format="mp4", fps=60, shadow=0.0, ripple=True, clean=True, smooth=0.5, radius=0.5)
ROUNDS = {"plan the camera": ("plan-zooms", 5), "open a project": ("open", 9), "export the film": ("export", 3)}


class App:
    def __init__(self, path, home):
        self.home, self.binary = home, next((path / "Contents/MacOS").glob("[pP]ixel")) if path.suffix == ".app" else path
        self.name = f"{path.stem} {subprocess.run(['defaults', 'read', str(path / 'Contents/Info'), 'CFBundleShortVersionString'], capture_output=True, text=True).stdout.strip()}"
        self.raw = home / "Movies/Pixel/Raw"
        self.raw.mkdir(parents=True)
        self.take = self("import", screen)["name"]
        # The same three clicks and the same pointer path, for every version.
        about = self.raw / f"{self.take}.json"
        film, path_ = json.loads(about.read_text()), [[0.0, 0.5, 0.5, 0]]
        for t, x, y in CLICKS:
            px, py = path_[-1][1:3]
            path_ += [[round(t - 1.1 + i * 0.02, 3), px + (x - px) * (1 - (1 - i / 45) ** 3), py + (y - py) * (1 - (1 - i / 45) ** 3), 0] for i in range(46)]
        film["clicks"], film["cursor"] = [dict(t=t, x=x, y=y) for t, x, y in CLICKS], path_
        about.write_text(json.dumps(film))
        self("plan-zooms", self.take)
        self("open", self.take)
        self.edit = self.raw / f"{self.take}.edit.json"
        plan = json.loads(self.edit.read_text())
        self.edit.write_text(json.dumps({**plan, **LOOK}))
        self.shots = len(plan["zooms"])

    def __call__(self, *args):
        out = subprocess.run([str(self.binary), *map(str, args)], capture_output=True, text=True, stdin=subprocess.DEVNULL, env={**os.environ, "HOME": str(self.home), "CFFIXED_USER_HOME": str(self.home)})
        try:
            return json.loads(out.stdout)
        except ValueError:
            raise SystemExit(f"{self.binary} {args[0]} failed: {out.stderr[-400:] or out.stdout[-400:]}")

    def time(self, command):
        keep = self.edit.read_text()
        start = time.perf_counter()
        self(command, self.take)
        took = (time.perf_counter() - start) * 1000
        self.edit.write_text(keep)
        return round(took, 1)


with tempfile.TemporaryDirectory() as tmp:
    all_ = [App(a, pathlib.Path(tmp) / str(i)) for i, a in enumerate(apps)]
    for a in all_:
        print(f"{a.name}: {a.shots} shots for 3 clicks")
    for what, (command, rounds) in ROUNDS.items():
        got = {a: [] for a in all_}
        for i in range(rounds):
            for a in all_ if i % 2 else all_[::-1]:
                got[a].append(a.time(command))
        for a in all_:
            print(f"{what:18}{a.name:16}{st.median(got[a]):>10.1f} ms   {got[a]}", flush=True)
