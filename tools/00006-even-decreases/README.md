# 均匀减针 · Even Decreases
[直接使用 · Open](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/6/) · [单独下载 · Offline ZIP](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/downloads/6.zip)

填这一行的总针数和要减掉的针数。若要保留边针，展开更多选项。按表从上到下织，原针号从这一行的起点数。离线请解压并打开 index.html。
## Problem
A pattern asks for evenly spaced decreases when the counts do not divide evenly.
## Evidence
[Knitting question, 2025-02-01](https://www.reddit.com/r/knittinghelp/comments/1ifbhkr). [MoneyDeck](https://moneydeck.io/tools/knitting-increase-decrease-calculator) offers free spacing instructions. This table pairs original positions with counts still on the unworked needle.
## Target Users
Beginners following flat knitting patterns.
## Solution
Reserve equal edges, then center each decrease in its share of the row. Half stitches round forward.
## Features
Five languages, local calculation and downloadable steps. No files read.
## How to Use
Enter the starting count and number to remove. Choose an optional allowance per edge. Work the first count, then turn the indicated pair into one using your pattern. Repeat down the table. Optional Python 3 command is `python even.py 11 3 --edge 1`.
## Examples
11 stitches with 3 decreases and one protected stitch per side gives pairs 3+4, 6+7 and 9+10. Work the last stitch for a total of 8.
## Testing
Run `python -m unittest` here for edge protection, spacing and impossible counts.
## Limitations
One flat row. No internal motifs, choice of decrease direction or shaping over multiple rows. The page previews 300 steps. Save the full list for longer rows.
## License
[MIT](../../LICENSE).
