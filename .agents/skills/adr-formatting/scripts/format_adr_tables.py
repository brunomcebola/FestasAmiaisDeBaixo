#!/usr/bin/env python3
"""Align top-level ADR pipe tables without changing their cell contents."""

import argparse
from pathlib import Path
import re
import sys
from typing import Optional
import unicodedata


DELIMITER = re.compile(r":?-{3,}:?")
FENCE = re.compile(r" {0,3}(`{3,}|~{3,})(.*)")


def split_row(line: str) -> Optional[list[str]]:
    text = line.rstrip("\r\n").rstrip(" ")
    if not text.startswith("|"):
        return None
    cells = []
    start = 1
    escaped = False
    for index in range(1, len(text)):
        char = text[index]
        if char == "|" and not escaped:
            cells.append(text[start:index].strip(" "))
            start = index + 1
        escaped = char == "\\" and not escaped
    if start < len(text):
        cells.append(text[start:].strip(" "))
    return cells


def display_width(text: str) -> int:
    width = 0
    for char in text:
        category = unicodedata.category(char)
        if category.startswith("C"):
            raise ValueError("table cells cannot contain tabs or control/format characters")
        if category not in ("Mn", "Me"):
            width += 2 if unicodedata.east_asian_width(char) in ("W", "F") else 1
    return width


def format_tables(text: str) -> tuple[str, int]:
    lines = text.splitlines(keepends=True)
    output = []
    index = 0
    tables = 0
    fence = None
    comment = False
    while index < len(lines):
        line = lines[index]
        marker = FENCE.fullmatch(line.rstrip("\r\n"))
        if fence:
            if (
                marker
                and marker[1][0] == fence[0]
                and len(marker[1]) >= len(fence)
                and not marker[2].strip()
            ):
                fence = None
        elif comment or line.lstrip().startswith("<!--"):
            comment = "-->" not in line
        elif marker and (marker[1][0] != "`" or "`" not in marker[2]):
            fence = marker[1]
        else:
            header = split_row(line)
            delimiter = split_row(lines[index + 1]) if index + 1 < len(lines) else None
            if header and delimiter and all(DELIMITER.fullmatch(cell) for cell in delimiter):
                if len(header) != len(delimiter):
                    raise ValueError(f"line {index + 2}: header and delimiter have different cell counts")
                rows = [header, delimiter]
                end = index + 2
                while end < len(lines):
                    row = split_row(lines[end])
                    if row is None:
                        break
                    if len(row) != len(header):
                        raise ValueError(f"line {end + 1}: expected {len(header)} cells, found {len(row)}")
                    rows.append(row)
                    end += 1
                widths = [
                    max(
                        3 + cell.count(":"),
                        *(display_width(row[column]) for row in [header, *rows[2:]]),
                    )
                    for column, cell in enumerate(delimiter)
                ]
                for offset, row in enumerate(rows):
                    cells = []
                    for cell, width in zip(row, widths):
                        if offset == 1:
                            left = ":" if cell.startswith(":") else ""
                            right = ":" if cell.endswith(":") else ""
                            cells.append(left + "-" * (width - len(left) - len(right)) + right)
                        else:
                            cells.append(cell + " " * (width - display_width(cell)))
                    original = lines[index + offset]
                    ending = original[len(original.rstrip("\r\n")):]
                    output.append("| " + " | ".join(cells) + " |" + ending)
                tables += 1
                index = end
                continue
        output.append(line)
        index += 1
    return "".join(output), tables


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--check", action="store_true", help="report changes without writing")
    mode.add_argument("--write", action="store_true", help="align tables in place")
    parser.add_argument("paths", nargs="+", type=Path, help="explicit Markdown file paths")
    args = parser.parse_args()
    prepared = []
    for path in args.paths:
        try:
            if path.suffix.lower() != ".md":
                raise ValueError("expected a .md file")
            original = path.read_bytes().decode("utf-8")
            formatted, count = format_tables(original)
            prepared.append((path, original, formatted, count))
        except (OSError, UnicodeError, ValueError) as error:
            print(f"ERROR: {path}: {error}", file=sys.stderr)
            return 2

    changed = False
    for path, original, formatted, count in prepared:
        if original != formatted:
            changed = True
            if args.write:
                try:
                    path.write_bytes(formatted.encode("utf-8"))
                except OSError as error:
                    print(f"ERROR: {path}: {error}", file=sys.stderr)
                    return 2
                status = "FORMATTED"
            else:
                status = "NEEDS FORMATTING"
        else:
            status = "OK"
        print(f"{status}: {path} ({count} supported tables)")
    return 1 if args.check and changed else 0


if __name__ == "__main__":
    sys.exit(main())
