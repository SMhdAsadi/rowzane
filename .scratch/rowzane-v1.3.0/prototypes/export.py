#!/usr/bin/env python3
"""Bundle the offline comparison gallery into a single HTML file."""

import argparse
import base64
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent
VARIANTS = ("crack", "filament", "horizon")
CHIMES = ("bronze", "santur", "dawn")
BASE_MARKER = "/* ROWZANE_SHARED_STYLE */"
TIMER_MARKER = "/* ROWZANE_SHARED_TIMER */"


def read(file):
    return (ROOT / file).read_text(encoding="utf-8")


def data_url(file, media_type):
    encoded = base64.b64encode((ROOT / file).read_bytes()).decode("ascii")
    return f"data:{media_type};base64,{encoded}"


def replace_once(source, pattern, replacement):
    result, count = re.subn(pattern, lambda _: replacement, source)
    if count != 1:
        raise ValueError(f"Expected one match for {pattern!r}, found {count}")
    return result


def inline_style(document, path, css):
    link = rf"""<link\s+rel=["']stylesheet["']\s+href=["']{re.escape(path)}["']\s*/?>"""
    return replace_once(document, link, f"<style>\n{css}\n</style>")


def inline_script(document, path, source):
    script = rf"""<script\s+src=["']{re.escape(path)}["']\s*>\s*</script>"""
    source = re.sub(r"</script", lambda match: r"<\/" + match[0][2:], source, flags=re.I)
    return replace_once(document, script, f"<script>\n{source}\n</script>")


def design_document(variant):
    document = read(f"{variant}/index.html")
    document = inline_style(document, "../shared/base.css", BASE_MARKER)
    document = inline_style(document, "style.css", read(f"{variant}/style.css"))
    document = inline_script(document, "../shared/timer.js", TIMER_MARKER)
    return inline_script(document, "scene.js", read(f"{variant}/scene.js"))


def build():
    fonts = re.compile(r"""url\(\s*["']?([^"'()]+\.ttf)["']?\s*\)""")
    base = fonts.sub(
        lambda match: f'url("{data_url(Path("shared") / match[1], "font/ttf")}")',
        read("shared/base.css"),
    )
    # The embedded timer sends completion to the gallery, which plays the selected chime.
    timer = replace_once(
        read("shared/timer.js"), r"""new\s+Audio\(\s*["']\.\./audio/bronze\.wav["']\s*\)""", "new Audio()"
    )
    bundle = {
        "audio": {key: data_url(f"audio/{key}.wav", "audio/wav") for key in CHIMES},
        "base": base,
        "timer": timer,
        "designs": {key: design_document(key) for key in VARIANTS},
    }
    bundle_json = json.dumps(bundle, ensure_ascii=False, separators=(",", ":")).replace("<", r"\u003c")
    gallery = replace_once(
        read("shared/gallery.js"),
        r"""sound\.src\s*=\s*["']audio/["']\s*\+\s*\$\(["']chime["']\)\.value\s*\+\s*["']\.wav["']""",
        "sound.src = portable.audio[$('chime').value]",
    )
    gallery = replace_once(
        gallery, r"""frame\.src\s*=\s*key\s*\+\s*["']/index\.html["']""", "frame.srcdoc = portableDesign(key)"
    )
    prelude = f"""const portable = {bundle_json};
function portableDesign(key) {{
  return portable.designs[key]
    .replace({json.dumps(BASE_MARKER)}, () => portable.base)
    .replace({json.dumps(TIMER_MARKER)}, () => portable.timer);
}}
"""
    document = inline_style(read("index.html"), "shared/gallery.css", read("shared/gallery.css"))
    return inline_script(document, "shared/gallery.js", prelude + gallery)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, nargs="?", default=Path("/tmp/Rowzaneh.html"))
    output = parser.parse_args().output.expanduser()
    output.write_text(build(), encoding="utf-8")
    print(output.resolve())


if __name__ == "__main__":
    main()
