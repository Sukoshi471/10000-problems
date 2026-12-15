# Warp Capacity

**[在线使用 · Open in browser](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/8/)**　·　**[只下载这个工具 · Download ZIP](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/downloads/8.zip)**

[简体中文](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/8/?lang=zh) · [繁體中文](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/8/?lang=tw) · [English](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/8/?lang=en) · [日本語](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/8/?lang=ja) · [Deutsch](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/8/?lang=de)

- 简体中文　打开后点「载入示例」。离线使用请解压 ZIP，双击 `index.html`。
- 繁體中文　開啟後點「載入示例」。離線使用請解壓縮 ZIP，開啟 `index.html`。
- English　Choose “Try example”. To use offline, unzip and open `index.html`.
- 日本語　「入力例を試す」を選択。オフラインでは ZIP を解凍し、`index.html` を開きます。
- Deutsch　„Beispiel laden“ wählen. Für die Offline-Nutzung ZIP entpacken und `index.html` öffnen.

## Problem

A weaver has a fixed length of warp. How many towels will fit? How much shorter would each need to be to fit one more?

## Evidence

A [first-time towel weaver on January 25, 2021](https://www.reddit.com/r/weaving/comments/l4oz9m) was unsure whether a four-yard warp would yield four to six towels. A [May 11, 2026 discussion](https://www.reddit.com/r/weaving/comments/1tabm9z/what_is_your_default_warp_length/) describes planning around warping board limits, sampling and waste. [WeaveCompass](https://weavecompass.com/tools/warp-length/) computes warp from a piece count. Here the available warp is fixed and the count is unknown.

## Target Users

Handweavers planning repeated pieces on one warp, including towels and napkins.

## Solution

Each piece consumes (finished length + two hem allowances) times (100 + take-up percent) divided by (100 - shrinkage percent). Reserve total waste once and add a gap only between neighboring pieces. Solve for the largest whole count that fits. A target count also gives the longest equal finished length possible.

## Features

Exact decimal input, spare warp and shortage for the next piece. Works offline with the Python standard library. The program uses no network and saves no measurements.

## How to Use

Download warp_capacity.py and run with Python 3.9 or newer. Use the same unit throughout. Enter length per warp end, excluding any yarn already used.

    python warp_capacity.py WARP FINISHED_LENGTH [--waste W] [--hem H] [--gap G] [--shrink S] [--takeup T] [--goal N]

- Waste includes sampling, loom waste and both outside fringes in raw warp units.
- Hem is extra finished cloth per end. Gap is raw warp for a single separation including adjacent fringes.
- Shrink is percent of on-loom cloth length lost during finishing. Take-up is extra warp as a percentage of on-loom cloth length. Enter 10 for ten percent.
- Allowances default to zero. Estimate them from your loom and sample before cutting.

## Examples

For an illustrative four-yard warp measured in inches, allow 24 inches total waste, two inches between towels and one inch per hem.

    python warp_capacity.py 144 25 --waste 24 --gap 2 --hem 1 --goal 5

Four 25-inch towels fit with 6 inches spare. A fifth at the same size requires another 23 inches. Five towels could each finish at 20.4 inches.

    python warp_capacity.py 71 25 --waste 3 --gap 2 --hem 1 --shrink 10 --takeup 10

Exactly two fit. Each consumes 33 units of warp.

## Testing

Run inside this directory.

    python -m unittest -v

Tests cover exact fits, fractional measurements, impossible counts, malformed inputs and forward-versus-inverse calculations.

## Limitations

This estimates length only. Measure available warp separately. It cannot infer beam capacity, design repeat constraints, weft supply or variable tension. Inputs accept up to nine digits before the decimal and six after. Spare and maximum lengths round down to 0.001, shortages round up. A maximum of zero means no positive length at that precision.

## License

MIT. See the [repository license](../../LICENSE).
