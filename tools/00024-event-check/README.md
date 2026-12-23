# 家谱重复事件检查 · Event Check
[直接使用 · Open](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/24/) · [单独下载 · Offline ZIP](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/downloads/24.zip)

选择家谱软件导出的 UTF-8 .ged 文件。按行号查看原文件，核实来源后再决定是否合并。离线使用请解压并打开 index.html。
## Problem
Merged people can retain repeated birth or death events.
## Evidence
[Gramps request, 2023-01-02](https://www.reddit.com/r/gramps/comments/101rpyz/). [Gramps](https://github.com/gramps-project/gramps) supports merging selected events. This scans an export for pairs or larger groups before review.
## Target Users
Family historians reviewing imports.
## Solution
Group events within each individual by tag, date and place. At least one of date or place must be present.
## Features
Local processing. Reports list line numbers and tags without copying names, dates or places. No file changes.
## How to Use
Choose a UTF-8 GEDCOM export or try the example. Optional Python 3 command from this folder is `python events.py tree.ged`.
## Examples
The example flags two birth entries on lines 3 and 6 under the person on line 2.
## Testing
Run `python -m unittest` here for grouping, separate people, empty events and invalid input.
## Limitations
Only BIRT, DEAT, BURI, CHR, BAPM, RESI and CREM under INDI. Exact direct DATE and PLAC text only. Different sources or notes may matter. Review every candidate manually.
## License
[MIT](../../LICENSE).
