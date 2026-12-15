# Binding Mix

**[在线使用 · Open in browser](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/2/)**　·　**[只下载这个工具 · Download ZIP](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/downloads/2.zip)**

[简体中文](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/2/?lang=zh) · [繁體中文](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/2/?lang=tw) · [English](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/2/?lang=en) · [日本語](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/2/?lang=ja) · [Deutsch](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/2/?lang=de)

- 简体中文　打开后点「载入示例」。离线使用请解压 ZIP，双击 `index.html`。
- 繁體中文　開啟後點「載入示例」。離線使用請解壓縮 ZIP，開啟 `index.html`。
- English　Choose “Try example”. To use offline, unzip and open `index.html`.
- 日本語　「入力例を試す」を選択。オフラインでは ZIP を解凍し、`index.html` を開きます。
- Deutsch　„Beispiel laden“ wählen. Für die Offline-Nutzung ZIP entpacken und `index.html` öffnen.

## Problem

How long should you cut each scrap when you want every print in a quilt binding and a diagonal seam consumes part of each strip?

## Evidence

On [October 1, 2026](https://www.reddit.com/r/quilting/comments/1wv4xit/piecing_binding_strips/), a quilter needed 320 inches plus extra from 48 prints. Two 7-inch strips yielded only 12 inches. [FibreCalcs](https://fibrecalcs.com/quilting/pieced-binding-planner) takes one segment length and estimates how many segments to cut. Binding Mix takes a separate available length per print and solves for one cut from each.

## Target Users

Quilters piecing straight-grain strips from a fixed collection of prints with uneven stock.

## Solution

For N prints, add (N - 1) times the unfolded strip width to the required open length. Allocate that total in eighths of an inch, giving short scraps as much as they can supply before balancing the rest. Every cut is at least twice the width to leave room for diagonals at both ends. If this minimum produces excess, the summary shows it.

## Features

- Cut checklist in input order with join loss and total length.
- Shortage report before cutting.
- Offline Python standard library. No network access or files read or written by the calculator.

## How to Use

Download binding_mix.py and run from its directory with Python 3.9 or later.

    python binding_mix.py PERIMETER WIDTH EXTRA STOCK [STOCK ...]

Use inches in multiples of 1/8, such as 2.25 or 17/8. WIDTH is the flat cut width. EXTRA is the total allowance you choose for corners, trimming and closing the final join. STOCK is a usable length after squaring, or a count of prints with the same length (48x10 means 48 prints of 10 inches each). Each must already be wide enough.

## Examples

    python binding_mix.py 320 2 12 48x10

With an illustrative 12 inches of extra, cut each print to 8.875 inches. The 47 joins use 94 inches of the 426 raw inches, leaving 332 inches before closure. With 48x7 instead the shortage is 90 inches.

    python binding_mix.py 20 2 0 10 5 10

For a test strip, cut 9.5, 5 and 9.5 inches in order. Two joins consume 4 inches. This example includes no closing allowance.

## Testing

Run from this directory.

    python -m unittest -v

Tests cover the original trial seam, 48 prints, uneven supplies, invalid input, shortages and exhaustive small inventories.

## Limitations

Assumes precise 45-degree joins with one cut width lost per seam. Test a sample first. The result is an open strip. Dry-fit it around the quilt to avoid seams at corners and losing a print during final trimming. No bias curves, seam placement or closing allowance calculations. Up to 5,000 prints.

## License

MIT. See the [repository license](../../LICENSE).
