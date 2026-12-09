---
name: adr-formatting
description: "Use when creating or editing architecture decision records (ADRs), formatting ADR Markdown tables, or aligning table pipes, including version-history tables."
argument-hint: "[ADR paths]"
---

# ADR Formatting

Keep ADR tables readable in Markdown source without changing the decisions they record.

## Workflow

1. Read the target ADR and follow its existing structure. Do not invent a new ADR template, change decisions, or increment a version merely for whitespace changes.
2. Make the requested content changes. Preserve table cell text, links, inline code, and column-alignment markers.
3. Run the bundled [table formatter](./scripts/format_adr_tables.py) on only the changed ADRs:

   ```sh
   python3 <skill-directory>/scripts/format_adr_tables.py --write <adr-path> [<adr-path> ...]
   ```

4. Verify the result:

   ```sh
   python3 <skill-directory>/scripts/format_adr_tables.py --check <adr-path> [<adr-path> ...]
   ```

5. Review the diff. Confirm that formatting only changed table padding and separator widths. Report errors rather than claiming that an unchecked table is aligned.

Replace `<skill-directory>` with this skill's actual directory, not the current working directory. Paths may be absolute. No Biome, Prettier, or third-party Python packages are needed; Python 3.9+ is required.

## Supported tables

- Top-level pipe tables: each row starts with `|`, with an optional closing `|`. The header must be followed by a delimiter row containing at least three dashes per cell.
- All rows must have the same number of cells. Inconsistent rows are reported as errors rather than dropping or inventing content.
- Escaped pipes (`\|`) remain inside their cells, including inside inline code. Literal pipes must be escaped, as in GitHub-Flavored Markdown.
- Left, center, and right alignment markers (`:---`, `:---:`, `---:`) are preserved.
- Fenced code blocks, indented code, and standalone HTML comments are left untouched. Tables nested in lists, quotes, or HTML elements are outside this formatter's scope; do not pass them off as checked.
- Padding accounts for combining marks and wide Unicode characters. Complex emoji sequences can still render differently between editors; use ordinary text in ADR metadata tables.

The script preserves non-table text, line endings, and the final newline. It does not reflow prose or format code. Use a monospaced font when inspecting source alignment.

`--check` does not write files. Exit codes: `0` for success, `1` when formatting is needed, and `2` for invalid input or an I/O error. All inputs are read and validated before `--write` starts changing files.

## Script tests

```sh
python3 -B -m unittest discover -s <skill-directory>/scripts -p 'test_*.py'
```
