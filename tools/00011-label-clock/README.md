# Label Clock · 章节笔记转 Audacity 标签

**[在线使用 · Open in browser](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/11/)**　·　**[只下载这个工具 · Download ZIP](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/downloads/11.zip)**

[简体中文](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/11/?lang=zh) · [繁體中文](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/11/?lang=tw) · [English](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/11/?lang=en) · [日本語](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/11/?lang=ja) · [Deutsch](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/11/?lang=de)

- 简体中文　打开后点「载入示例」。离线使用请解压 ZIP，双击 `index.html`。
- 繁體中文　開啟後點「載入示例」。離線使用請解壓縮 ZIP，開啟 `index.html`。
- English　Choose “Try example”. To use offline, unzip and open `index.html`.
- 日本語　「入力例を試す」を選択。オフラインでは ZIP を解凍し、`index.html` を開きます。
- Deutsch　„Beispiel laden“ wählen. Für die Offline-Nutzung ZIP entpacken und `index.html` öffnen.

## Problem

An editor has already marked every chapter in clock time. Importing those notes as an Audacity label track can mean retyping timestamps in seconds and adding tab separators.

## Evidence

An [Audacity forum user](https://forum.audacityteam.org/t/feature-request-more-flexible-formats-for-import-labels/104961) wanted to import single timestamps separated from titles by a dash. Another [editor with a ten-hour recording](https://www.reddit.com/r/audacity/comments/1d5t0bo/) had a spreadsheet of ranges. The [Audacity manual](https://manual.audacityteam.org/man/importing_and_exporting_labels.html) documents its tab-separated label format.

## Target Users

Podcast editors, audiobook narrators and volunteers preparing long recordings.

## Solution

A standalone Python 3.9+ command converts existing notes or spreadsheet exports into a new UTF-8 text file. Only chapter text is needed. Audio stays untouched.

## Features

- Keep point labels and ranges together. Blank ends create point labels.
- Check order and optional recording duration before opening the output.
- Preserve six decimal places using integer arithmetic. Support decimal commas and Unicode titles.
- Run offline with no packages, analytics or network calls. Existing files cannot be overwritten by the tool.

## How to Use

Save UTF-8 input, open a terminal in this folder and run the matching example. On Windows, `py -3` can replace `python`. Open your recording in Audacity, import the generated TXT as labels (File → Import → Labels in Audacity 3.x), and check the first and last markers.

## Examples

Save these lines as `notes.txt`.

```text
00:00 - Introduction
01:05:02.25 — 访谈
```

```sh
python label_clock.py notes.txt chapters.txt --duration 01:30:00
```

In the output, each pair of adjacent fields is separated by a tab.

```text
0.000000	0.000000	Introduction
3902.250000	3902.250000	访谈
```

For spreadsheet input, export as UTF-8 CSV, TSV or semicolon-delimited text. Use `start,title` or `start,end,title` headers in any order. Quote commas inside CSV fields. For example, save as `ranges.csv`.

```csv
start,end,title
0,00:42,"Opening, take two"
00:42,,Story
```

```sh
python label_clock.py ranges.csv ranges.txt --format csv
```

Use `--format tsv` for tabs or `--format semicolon` for semicolons.

## Testing

Run `python -B -m unittest discover -v` here. Tests cover exact text output, malformed rows, clock bounds, duration checks, Unicode and overwrite protection. Automated tests do not launch Audacity.

## Limitations

- Times are seconds, M:SS or H:MM:SS, optionally with 1–6 fractional digits. A single comma means a decimal separator. Never use thousands separators.
- No XLSX, timecode frames, multi-line labels, tabs inside titles or frequency tracks. Notes require whitespace on both sides of the dash.
- Starts must be nondecreasing. Overlaps are allowed. The complete label output is buffered in memory.
- Output contains your titles in plain text. Review them before sharing.

## License

MIT. See the [repository license](../../LICENSE).
