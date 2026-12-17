# Sleeve pickup check · 袖窿挑针核对

**[在线使用 · Open](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/4/)** · **[独立下载 · ZIP](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/downloads/4.zip)**

[简体中文](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/4/?lang=zh) · [繁體中文](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/4/?lang=tw) · [English](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/4/?lang=en) · [日本語](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/4/?lang=ja) · [Deutsch](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/4/?lang=de)

## Problem
挑起的针数与图解不同，照原计划减针会剩多少针？跳过减针是否足够？

## Evidence
A [December 12, 2026 question](https://www.reddit.com/r/knittinghelp/comments/1yjakmj/picking_up_stitches_for_sleeve_help_needed_not/) asks whether skipping decreases or switching sizes can resolve a shortfall. [Toolskia](https://toolskia.com/pick-up-stitches-calculator) distributes stitches over an edge. This checks the next count after pickup.

## Target Users
Knitters working sleeves from an existing armhole.

## Solution
Compare keeping the original decreases and skipping them. Show the signed change from the actual count to the target.

## Features
Offline arithmetic only. No accounts, uploads or file changes.

## How to Use
选择「载入示例」或输入图解挑针数、实际挑针数和下一阶段目标针数。离线包解压后打开 index.html。

Enter pattern pickup, actual pickup and next target. Try another target for comparison. CLI example from this folder with Python 3.9+ is `python pickup.py 75 65 70`.

## Examples
75 planned, 65 actual, 70 target. Original five decreases leave 60. Skipping leaves 65. Reaching 70 requires a net gain of five from 65.

## Testing
Run `python -m unittest discover` in this directory.

## Limitations
For a decrease-only segment. A count match does not guarantee fit. Check actual armhole depth against the schematic, row gauge and cable repeats before altering a pattern.

## License
[MIT](../../LICENSE)
