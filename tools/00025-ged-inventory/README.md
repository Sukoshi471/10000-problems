# GED Inventory

**[在线使用 · Open in browser](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/25/)**　·　**[只下载这个工具 · Download ZIP](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/downloads/25.zip)**

[简体中文](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/25/?lang=zh) · [繁體中文](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/25/?lang=tw) · [English](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/25/?lang=en) · [日本語](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/25/?lang=ja) · [Deutsch](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/25/?lang=de)

- 简体中文　打开后点「载入示例」。离线使用请解压 ZIP，双击 `index.html`。
- 繁體中文　開啟後點「載入示例」。離線使用請解壓縮 ZIP，開啟 `index.html`。
- English　Choose “Try example”. To use offline, unzip and open `index.html`.
- 日本語　「入力例を試す」を選択。オフラインでは ZIP を解凍し、`index.html` を開きます。
- Deutsch　„Beispiel laden“ wählen. Für die Offline-Nutzung ZIP entpacken und `index.html` öffnen.

## Problem
A middle name recorded separately under `_MIDN` may disappear from view when a genealogy program reads only `GIVN`. Thousands of import messages make these cases hard to locate.

## Evidence
[A WikiTree user reported this in Gramps on 18 February 2025](https://www.reddit.com/r/gramps/comments/1isksp9/errors_when_importing_gedcom_from_wikitree/). The discussion is marked solved and describes a manual workaround. [GED-inline](https://github.com/nigel-parker/gedinline) validates syntax and [gedcom_tools](https://github.com/kimon1230/gedcom_tools/blob/main/docs/validate.md) warns about custom tags. This inventory pairs a specific middle-name check with a path-by-path comparison of exports.

## Target Users
Family historians checking exports before and after a migration.

## Solution
Count underscore-prefixed tags by their [hierarchical path](https://gedcom.io/specifications/FamilySearchGEDCOMv7.html). For each individual NAME, report its 1-based source line if a nonempty child _MIDN does not occur as consecutive whole words in any sibling GIVN, ignoring case and excess whitespace.

## Features
- Optional second file shows signed count changes by path, including paths added or removed.
- Read-only, offline and dependency-free. Reports tag names, counts and line numbers. Field values, file paths and record IDs are omitted. Keep reports private too, as custom tag names can be sensitive.

## How to Use
Run locally with Python 3.9+. Use a copy of your export and avoid redirecting output to either input file.

```sh
python ged_inventory.py source.ged
python ged_inventory.py source.ged exported-again.ged
```

Open flagged NAME lines in a local text editor and review the adjacent GIVN and _MIDN fields. Check the imported records before changing anything.

## Examples
For this synthetic source

```text
0 HEAD
0 @I1@ INDI
1 NAME Jo Ray /Example/
2 GIVN Jo
2 _MIDN Ray
0 TRLR
```

the JSON report contains `"before": {"extensions": {"INDI/NAME/_MIDN": 1}, "review_name_lines": [3]}`. If a re-export moves Ray into GIVN and drops _MIDN, the path count changes by −1 even though the name was retained.

## Testing
Run `python -m unittest discover -v` here. Exit 0 means a report was generated, including when review is needed. Input errors return 2.

## Limitations
UTF-8 text with optional BOM, space-delimited levels 0–99, ASCII letters, digits and underscores in tags up to 64 characters. This is a structural scan. It does not validate the whole GEDCOM, join continuation lines, parse archives, match people between files or repair records. Counts alone cannot prove loss or preservation. Initials, punctuation and different name conventions can trigger review.

## License
[MIT](../../LICENSE).
