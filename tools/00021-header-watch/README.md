# Header Watch

**[在线使用 · Open in browser](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/21/)**　·　**[只下载这个工具 · Download ZIP](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/downloads/21.zip)**

[简体中文](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/21/?lang=zh) · [繁體中文](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/21/?lang=tw) · [English](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/21/?lang=en) · [日本語](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/21/?lang=ja) · [Deutsch](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/21/?lang=de)

- 简体中文　打开后点「载入示例」。离线使用请解压 ZIP，双击 `index.html`。
- 繁體中文　開啟後點「載入示例」。離線使用請解壓縮 ZIP，開啟 `index.html`。
- English　Choose “Try example”. To use offline, unzip and open `index.html`.
- 日本語　「入力例を試す」を選択。オフラインでは ZIP を解凍し、`index.html` を開きます。
- Deutsch　„Beispiel laden“ wählen. Für die Offline-Nutzung ZIP entpacken und `index.html` öffnen.

## Problem
A supplier changes the order or spelling of columns. A positional import can silently put values under the wrong names.

## Evidence
[A data engineer describes recurring vendor header changes](https://www.reddit.com/r/dataengineering/comments/1pojhd1/how_to_deal_with_messy_excelcsv_imports_from/). This tool tackles the header check in that workflow.

## Target Users
Analysts and small teams receiving repeated CSV deliveries.

## Solution
Keep a one-line template from an accepted delivery and check a batch before importing. Unlike a [keyed row comparison](https://github.com/TahaHachana/csvdiff), this works across unrelated deliveries without a shared row identifier.

## Features
- Exact, order-sensitive comparison. Reports added and missing names and relative order changes among shared columns.
- Flags blank names and collisions after case folding and whitespace compression. Rejects ambiguous templates.
- Reads local files without modifying them or connecting to a network. Keep logs private because paths and headers appear in output.

## How to Use
From this directory with Python 3.9+, run `python header_watch.py template.csv monday.csv tuesday.csv`.
Use `--skip 2` for two introductory CSV records in each incoming file only. Use `--delimiter ";"`, `--delimiter "|"` or `--delimiter tab` for all files. Default is comma.

## Examples
For a template containing `id,name` and a delivery containing `name,id,x`, the report is

```json
{"file": "monday.csv", "match": false, "missing": [], "extra": ["x"], "ambiguous_or_blank": [], "order_changed": true}
```

One JSON object per incoming file. Exit 0 for all matches, 1 for differences, 2 for errors. An unreadable incoming file does not stop the batch.

## Testing
Run `python -m unittest discover -v` in this directory.

## Limitations
UTF-8 (optional BOM), standard double quotes and Python CSV field limits. Only the header is checked. No Excel parsing, row validation, value cleaning or automatic renaming. A mistaken first data row will be treated as a header, so verify the skip count before sharing logs.

## License
[MIT](../../LICENSE).
