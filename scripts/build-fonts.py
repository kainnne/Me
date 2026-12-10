#!/usr/bin/env python3
# Activate a Python venv and run pip install fonttools brotli before npm run fonts:build.

import argparse
import json
import re
import sys
from itertools import groupby
from pathlib import Path
from urllib.parse import quote
from urllib.request import urlopen


ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / ".font-cache"
FONT_DIR = ROOT / "public/fonts"
CHAR_LIST = ROOT / "src/fonts/tc-chars.json"
SOURCE_URL = "https://raw.githubusercontent.com/google/fonts/main/ofl/"

CORE_SOURCES = ("src/projects.json", "src/App.tsx", "src/siteMetadata.json", "index.html")
EXTRA_SOURCES = ("src/content/about.md", "src/content/about.en.md")
CORE_PUNCTUATION = "，。、：；「」『』（）！？—…·《》〈〉％＋／"
# Keep the CJK ranges and punctuation in sync with check-font-chars.mjs.
CJK_OR_FULLWIDTH = re.compile(
    r"[\u1100-\u11FF\u2E80-\u2FFF\u3000-\u31FF\u3200-\u33FF"
    r"\u3400-\u4DBF\u4E00-\u9FFF\uA960-\uA97F\uAC00-\uD7FF"
    r"\uF900-\uFAFF\uFE10-\uFE1F\uFE30-\uFE4F\uFF00-\uFFEF"
    r"\U0001AFF0-\U0001B16F\U00020000-\U0002FA1F\U00030000-\U0003347F]"
)
LATIN_RANGE = (
    "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, "
    "U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, "
    "U+2212, U+2215, U+FEFF, U+FFFD"
)
LATIN_FONTS = (
    ("Comfortaa", "comfortaa/Comfortaa[wght].ttf", "comfortaa-latin", (600, 700)),
    ("Nunito", "nunito/Nunito[wght].ttf", "nunito-latin", (400, 800)),
    ("Quicksand", "quicksand/Quicksand[wght].ttf", "quicksand-latin", (500, 700)),
    ("DM Mono", "dmmono/DMMono-Light.ttf", "dm-mono-300-latin", 300),
    ("DM Mono", "dmmono/DMMono-Regular.ttf", "dm-mono-400-latin", 400),
    ("DM Mono", "dmmono/DMMono-Medium.ttf", "dm-mono-500-latin", 500),
)
TC_SOURCE = "notosanstc/NotoSansTC[wght].ttf"
# The only 800 rule in styles.css/refresh.css is for the unused .command-trigger.
TC_WEIGHTS = (400, 700)


def scan_characters(paths):
    characters = set()
    for path in paths:
        source = (ROOT / path).read_text(encoding="utf-8")
        characters.update(CJK_OR_FULLWIDTH.findall(source))
        characters.update(set(source).intersection(CORE_PUNCTUATION))
    return characters


def describe_characters(characters):
    return " ".join(f"{char} (U+{ord(char):04X})" for char in sorted(characters))


def cached_font(source):
    path = CACHE / Path(source).name
    if not path.is_file():
        CACHE.mkdir(exist_ok=True)
        with urlopen(SOURCE_URL + quote(source), timeout=60) as response:
            path.write_bytes(response.read())
    return path


def unicode_range(codepoints):
    # Consecutive runs can be written as CSS ranges without covering any other glyphs.
    ranges = []
    for _, run in groupby(enumerate(sorted(codepoints)), lambda pair: pair[1] - pair[0]):
        points = [codepoint for _, codepoint in run]
        start, end = points[0], points[-1]
        ranges.append(f"U+{start:04X}" if start == end else f"U+{start:04X}-{end:04X}")
    return ", ".join(ranges)


def build_font(family, source, name, weights, codepoints, *, exact=False):
    from fontTools.subset import Options, Subsetter
    from fontTools.ttLib import TTFont
    from fontTools.varLib.instancer import instantiateVariableFont

    with TTFont(cached_font(source), recalcTimestamp=False) as font:
        options = Options()
        options.name_IDs.extend([0, 13, 14])  # Preserve copyright and license metadata.
        options.ignore_missing_unicodes = not exact
        subsetter = Subsetter(options=options)
        subsetter.populate(unicodes=codepoints)
        subsetter.subset(font)
        if isinstance(weights, tuple):
            instantiateVariableFont(font, {"wght": weights}, inplace=True)
        subset_range = unicode_range(font.getBestCmap()) if exact else LATIN_RANGE
        font.flavor = "woff2"
        path = FONT_DIR / f"{name}.woff2"
        font.save(path)

    print(f"{path.name}: {path.stat().st_size:,} bytes")
    weight = " ".join(map(str, weights)) if isinstance(weights, tuple) else str(weights)
    return (
        "@font-face {\n"
        f'  font-family: "{family}";\n'
        f'  src: url("/fonts/{path.name}") format("woff2");\n'
        "  font-style: normal;\n"
        f"  font-weight: {weight};\n"
        "  font-display: swap;\n"
        f"  unicode-range: {subset_range};\n"
        "}\n"
    )


def main():
    parser = argparse.ArgumentParser(description="Build or check the site's local web fonts.")
    parser.add_argument("--check", action="store_true", help="Check for CJK characters missing from both subsets.")
    args = parser.parse_args()

    core = scan_characters(CORE_SOURCES) | set(CORE_PUNCTUATION)
    extra = scan_characters(EXTRA_SOURCES) - core
    if args.check:
        subsets = json.loads(CHAR_LIST.read_text(encoding="utf-8"))
        missing = (core | extra) - set(subsets["core"] + subsets["extra"])
        if missing:
            print(f"Missing CJK font characters: {describe_characters(missing)}", file=sys.stderr)
            return 1
        print("CJK font character coverage is current.")
        return 0

    from fontTools.subset import parse_unicodes
    from fontTools.ttLib import TTFont

    with TTFont(cached_font(TC_SOURCE), lazy=True) as noto:
        unsupported = (core | extra) - {chr(codepoint) for codepoint in noto.getBestCmap()}
    if unsupported:
        print(f"Characters missing from the Noto Sans TC source: {describe_characters(unsupported)}", file=sys.stderr)
        return 1

    FONT_DIR.mkdir(parents=True, exist_ok=True)
    latin = parse_unicodes(LATIN_RANGE)
    faces = [build_font(*spec, latin) for spec in LATIN_FONTS]
    for name, characters in (("core", core), ("extra", extra)):
        faces.append(build_font("Noto Sans TC", TC_SOURCE, f"noto-sans-tc-{name}", TC_WEIGHTS,
                                set(map(ord, characters)), exact=True))
    (ROOT / "src/fonts.css").write_text(
        "/* Generated by scripts/build-fonts.py. */\n\n" + "\n".join(faces), encoding="utf-8"
    )
    CHAR_LIST.parent.mkdir(parents=True, exist_ok=True)
    CHAR_LIST.write_text(
        json.dumps({"core": sorted(core), "extra": sorted(extra)}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"Noto Sans TC characters: {len(core)} core, {len(extra)} extra")
    return 0


if __name__ == "__main__":
    sys.exit(main())
