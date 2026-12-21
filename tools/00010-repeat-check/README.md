# 编织重复行提醒 · Repeat Check
[直接使用 · Open](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/10/) · [单独下载 · Offline ZIP](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/downloads/10.zip)

填起始行、结束行和检查行。每织完一行点一次。到检查行时，对照图解决定停下或继续。离线请解压后打开 index.html。
## Problem
A repeat can have a stopping condition halfway through the block.
## Evidence
[Short-row question, 2026-12-14](https://www.reddit.com/r/knittinghelp/comments/1ykr7pv/pattern_has_ambiguous_instruction_about_how_many/). [KnitCounter](https://apps.apple.com/us/app/knitcounter-row-counter/id6755443199) offers repeat counting on Apple devices. This browser tool pauses for an explicit decision at the chosen row.
## Target Users
Knitters following numbered repeats.
## Solution
Start at the first repeated row after finishing the setup. Tap once after each row. At the checkpoint compare your work with the pattern and stop or continue.
## Features
Undo, five languages, local processing. No files changed or uploaded.
## How to Use
Try the example. Optional Python 3 lookup from this folder uses `python repeat.py 3 10 5 2`. The last number counts completed rows since starting the repeats.
## Examples
After two rows the current row is 5. After eight it is row 3 of repeat 2.
## Testing
Run `python -m unittest` here for checkpoints, wraparound, single rows and invalid ranges.
## Limitations
One check per block. You decide what the author intended. Reloading or editing resets progress. Downloads capture only the current position.
## License
[MIT](../../LICENSE).
