"""Compare static generators against a built checkout of e83860b on macOS."""
import os
from pathlib import Path
import random
import re
import shutil
import statistics
import subprocess
import time

root = Path.cwd()
original = root / "test-results/original"
commands = {
    "Jekyll": (original, ["bundle", "exec", "jekyll", "build"]),
    "Bun": (root, ["bun", "test-results/bench/candidate.mts"]),
    "Node": (root, ["node", "test-results/bench/candidate.mjs"]),
    "Rust": (root, ["_generator/target/release/site"]),
}


def snapshot(folder):
    data = {p.relative_to(folder).as_posix(): p.read_bytes()
            for p in folder.rglob("*") if p.is_file()}
    data["feed.xml"] = re.sub(b"<generator.*?</generator>|<updated>.*?</updated>",
                              b"", data["feed.xml"])
    return data


reference = snapshot(original / "_site")
samples = {}
random.seed(24)
for iteration in range(8):
    for name in random.sample(list(commands), len(commands)):
        cwd, command = commands[name]
        output = cwd / "_site"
        for mode in ["clean", "rebuild"]:
            if mode == "clean" and output.exists():
                shutil.rmtree(output)
            elif mode == "rebuild":
                os.utime(cwd / "contact.html")
            start = time.perf_counter()
            result = subprocess.run(
                ["/usr/bin/time", "-l", *command], cwd=cwd, check=True,
                env=dict(os.environ, JEKYLL_ENV="production"),
                stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True,
            )
            elapsed = (time.perf_counter() - start) * 1000
            rss = int(re.search(r"(\d+)\s+maximum resident", result.stderr)[1]) / 1048576
            if snapshot(output) != reference:
                raise ValueError(f"{name} output differs from baseline")
            if iteration:
                samples.setdefault((name, mode), []).append((elapsed, rss))

for (name, mode), values in sorted(samples.items()):
    ms, mib = map(statistics.median, zip(*values))
    print(f"{name} {mode}: {ms:.2f} ms, {mib:.2f} MiB")
