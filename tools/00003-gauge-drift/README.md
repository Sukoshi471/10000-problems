# Gauge Drift

**[在线使用 · Open in browser](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/3/)**　·　**[只下载这个工具 · Download ZIP](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/downloads/3.zip)**

[简体中文](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/3/?lang=zh) · [繁體中文](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/3/?lang=tw) · [English](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/3/?lang=en) · [日本語](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/3/?lang=ja) · [Deutsch](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/3/?lang=de)

- 简体中文　打开后点「载入示例」。离线使用请解压 ZIP，双击 `index.html`。
- 繁體中文　開啟後點「載入示例」。離線使用請解壓縮 ZIP，開啟 `index.html`。
- English　Choose “Try example”. To use offline, unzip and open `index.html`.
- 日本語　「入力例を試す」を選択。オフラインでは ZIP を解凍し、`index.html` を開きます。
- Deutsch　„Beispiel laden“ wählen. Für die Offline-Nutzung ZIP entpacken und `index.html` öffnen.

## Problem

Several swatches feel good, but their stitch counts differ from the pattern. Which swatch and size combinations give the desired room at the chest?

## Evidence

On [December 11, 2026](https://www.reddit.com/r/knittinghelp/comments/1yijjtb/gauge_always_way_off/), a knitter reported two blocked swatches measuring 15 and 18 stitches against a target of 20. An [October 2026 discussion](https://www.reddit.com/r/knittinghelp/comments/1xbys5f/trouble_hitting_gauge/) describes choosing a size based on bust and ease when gauge differs. [The Easy Design](https://theeasydesign.com/tools/gauge-calculator/) compares pattern sizes for a single gauge. Gauge Drift compares multiple gauges together and flags matches that depend on measurement precision.

## Target Users

Sweater knitters comparing several blocked swatches with a graded size chart.

## Solution

Multiply each listed finished circumference by the pattern stitch gauge and divide by the swatch stitch gauge. Subtract body circumference to get ease. If the gauge may vary, the highest stitch count gives the smallest garment and the lowest gives the largest.

## Features

CSV output with one row per combination, including predicted circumference, signed ease, bounds and classification. Supports negative ease. Uses the Python standard library offline. The calculator saves and transmits nothing. Body measurements may remain in shell history.

## How to Use

Download gauge_drift.py and run with Python 3.9 or newer.

    python gauge_drift.py BODY PATTERN --ease MIN MAX --sizes SIZE ... --swatches GAUGE ... [--error E]

Use the same length unit for body, ease and sizes. Enter full finished garment circumferences from the chart, excluding any body-size labels. Enter all stitch counts over the same span, such as 10 cm. Optional E is the uncertainty in stitches either side of each measured gauge, default zero.

## Examples

    python gauge_drift.py 90 20 --ease 5 10 --sizes 90 98 --swatches 18 20 --error 0.25

For a 90 cm chest, the 98 cm size at 20 stitches predicts 8 cm ease. Even with a quarter stitch of uncertainty, the range is roughly 6.79 to 9.24 cm, entirely **inside** the requested range. The 90 cm size at 18 stitches predicts exactly 10 cm ease but may exceed it, so it is **borderline**. **Below** and **above** mean the whole estimate falls outside the desired range on that side.

## Testing

Run from this directory.

    python -m unittest -v

Tests cover boundaries, negative ease, uncertainty, malformed input and CSV output.

## Limitations

This estimates one circumference at a time. Check row gauge, shaping, shoulder fit, stretch and fabric feel separately. Assumes the pattern measurements scale uniformly with stitch gauge. Bounds describe the supplied uncertainty only. Up to 10,000 combinations. Inputs allow five integer digits and four decimal places. Status uses exact fractions before rounding output to four places.

## License

MIT. See the [repository license](../../LICENSE).
