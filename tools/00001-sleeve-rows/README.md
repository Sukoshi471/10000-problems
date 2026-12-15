# Sleeve Rows

**[在线使用 · Open in browser](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/1/)**　·　**[只下载这个工具 · Download ZIP](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/downloads/1.zip)**

[简体中文](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/1/?lang=zh) · [繁體中文](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/1/?lang=tw) · [English](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/1/?lang=en) · [日本語](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/1/?lang=ja) · [Deutsch](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/1/?lang=de)

- 简体中文　打开后点「载入示例」。离线使用请解压 ZIP，双击 `index.html`。
- 繁體中文　開啟後點「載入示例」。離線使用請解壓縮 ZIP，開啟 `index.html`。
- English　Choose “Try example”. To use offline, unzip and open `index.html`.
- 日本語　「入力例を試す」を選択。オフラインでは ZIP を解凍し、`index.html` を開きます。
- Deutsch　„Beispiel laden“ wählen. Für die Offline-Nutzung ZIP entpacken und `index.html` öffnen.

## Problem

A sleeve that needs shaping every 2.66 rounds has no literal knitting instructions. Repeating a rounded gap can leave stitches unworked at the cuff.

## Evidence

A [knitter working from shoulder to cuff](https://www.reddit.com/r/knittinghelp/comments/1yj7kx8/help_with_sleeve_decrease_math/) asked on December 12, 2026 whether to round the interval up to three. [YarnHelper](https://yarnhelper.com/calculators/sleeve-taper-calculator/) already offers sleeve schedules. This offline checklist also accepts individual protected rows for motifs or transitions.

## Target Users

Knitters who know their initial and final stitch counts and the number of rows available for shaping.

## Solution

Place shaping event k as close as possible to k times total rows divided by event count, preserving room for remaining events. Ties favor later rows.

## Features

- Print a checklist with stitch totals after each change.
- Limit shaping to odd or even rows and reserve individual rows.
- Reject impossible counts before printing any instructions.

## How to Use

Download sleeve_rows.py and run from its directory with Python 3.9 or newer. No packages, network access or data files are needed. Inputs stay on your computer.

    python sleeve_rows.py START TARGET ROWS [--step N] [--side odd|even|all] [--skip ROW ...]

Count from 1 at the start of the taper. Exclude cuff rows. The step is the total change per shaping row, usually 2 for paired shaping. Work unlisted rows without shaping.

## Examples

    python sleeve_rows.py 60 54 8

Decrease two stitches on rows 3, 5 and 8. The resulting counts are 58, 56 and 54.

    python sleeve_rows.py 60 54 8 --skip 5

Row 5 is reserved. Shape on rows 3, 6 and 8.

## Testing

Run the following from this directory.

    python -m unittest -v

## Limitations

Fixed changes only, at most once per row. Values must be positive integers up to 100,000. Protected rows may force consecutive shaping. Check fit and technique against the pattern. The tool does not infer gauge or select decrease locations within a row.

## License

MIT. See the [repository license](../../LICENSE).
