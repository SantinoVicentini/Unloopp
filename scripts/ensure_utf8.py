#!/usr/bin/env python3
"""Ensure repo text files are saved as UTF-8."""
from __future__ import annotations

import argparse
from pathlib import Path
from typing import Iterable

DEFAULT_EXTENSIONS = {
    ".ts",
    ".tsx",
    ".js",
    ".jsx",
    ".mjs",
    ".cjs",
    ".json",
    ".md",
    ".css",
    ".scss",
    ".html",
    ".txt",
    ".yml",
    ".yaml",
}

IGNORE_DIRS = {
    "node_modules",
    ".next",
    "dist",
    "build",
    ".git",
}


def iter_files(root: Path, exts: set[str]) -> Iterable[Path]:
    for path in root.rglob("*"):
        if not path.is_file():
            continue
        if any(part in IGNORE_DIRS for part in path.parts):
            continue
        if path.suffix.lower() in exts:
            yield path


def ensure_utf8(path: Path) -> bool:
    data = path.read_bytes()
    try:
        data.decode("utf-8")
        return False
    except UnicodeDecodeError:
        text = data.decode("latin-1")
        path.write_text(text, encoding="utf-8")
        return True


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", nargs="?", default=".", help="Repository root")
    parser.add_argument(
        "--ext",
        action="append",
        help="Additional file extension to include (e.g. --ext .py)",
    )
    args = parser.parse_args()

    root = Path(args.root).resolve()
    extensions = set(DEFAULT_EXTENSIONS)
    if args.ext:
        extensions.update(e.lower() if e.startswith(".") else f".{e}" for e in args.ext)

    converted: list[Path] = []
    for file in iter_files(root, extensions):
        if ensure_utf8(file):
            converted.append(file)

    print(f"Processed {len(converted)} file(s) that required conversion.")
    for file in converted:
        print(f"  - {file.relative_to(root)}")


if __name__ == "__main__":
    main()
