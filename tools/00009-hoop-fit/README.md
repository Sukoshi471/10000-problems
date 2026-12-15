# Hoop Fit

**[在线使用 · Open in browser](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/9/)**　·　**[只下载这个工具 · Download ZIP](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/downloads/9.zip)**

[简体中文](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/9/?lang=zh) · [繁體中文](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/9/?lang=tw) · [English](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/9/?lang=en) · [日本語](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/9/?lang=ja) · [Deutsch](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/9/?lang=de)

- 简体中文　打开后点「载入示例」。离线使用请解压 ZIP，双击 `index.html`。
- 繁體中文　開啟後點「載入示例」。離線使用請解壓縮 ZIP，開啟 `index.html`。
- English　Choose “Try example”. To use offline, unzip and open `index.html`.
- 日本語　「入力例を試す」を選択。オフラインでは ZIP を解凍し、`index.html` を開きます。
- Deutsch　„Beispiel laden“ wählen. Für die Offline-Nutzung ZIP entpacken und `index.html` öffnen.

## Problem
A hoop can crop the corners of a rectangular chart. A larger hoop may leave too little fabric to mount the piece.

## Evidence
[A stitcher planning three hoop displays on 13 October 2026](https://www.reddit.com/r/CrossStitch/comments/1x4mggr/chat_deciding_on_hoop_size_and_fabric_size/) asked how to choose hoops and fabric. [ixostitch](https://ixostitch.com/tools/aida-calculator) sizes fabric. [Needle Nook](https://needlenook.app/learn/cross-stitch-hoop-size-calculator) checks one hoop. Here you can screen every measured hoop you own against an existing remnant in one run.

## Target Users
Cross stitchers choosing a circular display frame before cutting cloth.

## Solution
Supply chart dimensions in stitches, effective stitches per inch, hoop openings and fabric dimensions. For each hoop, the diagonal must fit inside the opening after allowing a radial gap. Both fabric sides must cover the opening plus twice the grip allowance.

## Features
- Sorts unique openings, identifies both failure reasons and selects the smallest passing hoop.
- Uses exact fractions for boundary checks. Runs offline with no file access for user data.

## How to Use
From this folder with Python 3.9+, run `python hoop_fit.py --help`.
Use inches by default or add `--unit cm` for all lengths. Count is always stitches per inch. For 28-count fabric stitched over two threads enter 14. Measure the visible inner opening. Choose your own minimum corner gap and extra fabric per side for wrapping and finishing. Numbers accept up to six digits on each side of the decimal point.

## Examples
For a 42 by 56 chart and an 8 by 9 inch remnant, try

```sh
python hoop_fit.py 42 56 --count 14 --hoops 5 6 7 --fabric 8 9 --gap .5 --grip 1
```

```text
5 in | square side 7 in | corners too close to rim
6 in | square side 8 in | fits
7 in | square side 9 in | fabric too small
Smallest fit: 6 in
```

Exit codes are 0 for a fit, 1 if none fit, 2 for input errors.

## Testing
Run `python -m unittest discover -v` here. Tests include boundary fits, metric conversion and invalid numbers.

## Limitations
Assumes a centered, full rectangular design on an even grid. Sparse motifs may fit smaller hoops. This checks one chart per run. It does not plan shared cuts or estimate shrinkage. Verify the mounting allowance on the physical hoop before cutting.

## License
[MIT](../../LICENSE).
