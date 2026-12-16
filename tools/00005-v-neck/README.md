# V-neck · V 领分领与减针对照

**[在线使用 · Open](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/5/)** · **[独立下载 · ZIP](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/downloads/5.zip)**

[简体中文](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/5/?lang=zh) · [繁體中文](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/5/?lang=tw) · [English](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/5/?lang=en) · [日本語](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/5/?lang=ja) · [Deutsch](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/5/?lang=de)

## Problem
分领过早会让 V 领过深。输入前片最后一行的行号、领深行数、每侧要减的针数，选择一种方案照表织。

## Evidence
A [knitter on April 4, 2026](https://www.reddit.com/r/knittinghelp/comments/1sbxdww/need_help_calculating_decreases/) asked how to fit 29 decreases into 30 rows. The discussion was resolved. [FiberCalc](https://fibercalc.site/neckline-shaping) handles neck shaping. This tool compares two separate schedules using absolute panel row numbers, including starts on even rows.

## Target Users
Knitters drafting a flat, bottom-up front panel with a symmetric V.

## Solution
Count backwards from the final shaping row. For each schedule round the cumulative stitch reduction to the nearest whole number, ties up. Subtract the previous total for that row's reduction.

## Features
Shows both faces versus odd rows only, per neckline edge. Offline, no tracking or files read.

## How to Use
Try the example or extract the ZIP and open index.html. Odd panel rows must be right-side rows. Choose one column only. Zero means no decrease. Exclude any center stitch already set aside.

## Examples
Run `python neck.py 100 30 29` for the CLI. Split before row 71. Both faces need at most one decrease per row per side. Odd rows alone require some double decreases.

## Testing
Run `python -m unittest discover` here.

## Limitations
Use two or more shaping rows. Reductions per side cannot exceed depth. Check available stitches, stitch pattern and edge technique before using double decreases. Does not model shoulder or armhole shaping.

## License
[MIT](../../LICENSE)
