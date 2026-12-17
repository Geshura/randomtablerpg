from __future__ import annotations

import json
import shutil
from pathlib import Path

from tables.sqlite_data import load_game


ROOT = Path(__file__).resolve().parent
OUTPUT = ROOT / "dist"
SITE_FILES = (
    "index.html",
    "warhammer4ed.html",
    "cthulhu7ed.html",
    "podglad.html",
    "style.css",
    "app.js",
    "preview.js",
    "theme.js",
    "sw.js",
    "manifest.webmanifest",
    "preview-192.png",
)
ICONS = ("brand.svg", "cthulhu.svg", "icon.svg", "warhammer.svg")
GAMES = ("warhammer", "cthulhu")


def main() -> None:
    if OUTPUT.exists():
        shutil.rmtree(OUTPUT)
    (OUTPUT / "icons").mkdir(parents=True)
    (OUTPUT / "data").mkdir()

    for filename in SITE_FILES:
        shutil.copy2(ROOT / filename, OUTPUT / filename)
    for filename in ICONS:
        shutil.copy2(ROOT / "icons" / filename, OUTPUT / "icons" / filename)

    for slug in GAMES:
        game = load_game(slug)
        if game is None:
            raise RuntimeError(f"Game is missing from SQLite: {slug}")
        destination = OUTPUT / "data" / f"{slug}.json"
        destination.write_text(
            json.dumps(game, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
        print(f"Exported {len(game['tables'])} tables to {destination.relative_to(ROOT)}")

    print(f"GitHub Pages package ready in {OUTPUT.relative_to(ROOT)}/")


if __name__ == "__main__":
    main()
