#!/usr/bin/env python3
"""Build the fourth study and v1.2 comparison as a single offline HTML document."""
import argparse
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from export import data_url, inline_script, inline_style, read, replace_once


def build_comparison():
    css = re.sub(
        r"""url\(\s*["']?([^"'()]+\.ttf)["']?\s*\)""",
        lambda m: f'url("{data_url(Path("shared") / m[1], "font/ttf")}")',
        read("shared/base.css"),
    )
    page = inline_style(read("refinement/index.html"), "../shared/base.css", css)
    for file in ("home.css", "digits.css"):
        page = inline_style(page, file, read("refinement/" + file))
    # Only the parent plays sound in comparison mode.
    timer = re.sub(r"""new Audio\(['"]\.\./audio/\w+\.wav['"]\)""", "new Audio()", read("shared/timer.js"))
    page = inline_script(page, "../shared/timer.js", timer)
    for file in ("home.js", "light.js", "switch.js"):
        page = inline_script(page, file, read("refinement/" + file))
    document = inline_style(read("compare.html"), "refinement/compare.css", read("refinement/compare.css"))
    js = replace_once(read("refinement/compare.js"), "audio/santur.wav", data_url("audio/santur.wav", "audio/wav"))
    js = replace_once(
        js, r"""frame\.src\s*=\s*['"]refinement/index\.html['"]""",
        "frame.srcdoc = " + json.dumps(page, ensure_ascii=False).replace("<", r"\u003c"),
    )
    return inline_script(document, "refinement/compare.js", js)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, nargs="?", default=Path("/tmp/Rowzaneh-Comparison.html"))
    output = parser.parse_args().output.expanduser()
    output.write_text(build_comparison(), encoding="utf-8")
    print(output.resolve())
