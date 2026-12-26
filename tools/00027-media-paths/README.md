# 家谱附件路径核对 · Media Paths
[直接使用 · Open](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/27/) · [单独下载 · Offline ZIP](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/downloads/27.zip)

先选导出的 .ged 家谱，再一次选中搬家后的照片和附件。按原目录查看未选到或重名的文件。离线请解压并打开 index.html。
## Problem
After moving a library or updating software, old media paths can stop working.
## Evidence
[Gramps report, 2025-01-20](https://www.reddit.com/r/gramps/comments/1i5yc60) involved over 100 pictures. [Media Verify](https://gramps-project.org/wiki/index.php?title=Addon:Media_Verify_Tool) works inside Gramps. This compares a portable export with selected filenames.
## Target Users
Family archivists reviewing a migration.
## Solution
Group local OBJE/FILE references by original directory. Count exact filename candidates for each reference.
## Features
Reads the tree locally. Attachment contents are never opened. Reports include old paths, so review before sharing.
## How to Use
Select a UTF-8 GEDCOM and all available attachments or paste one filename per line. Optional Python 3 command from this folder is `python paths.py tree.ged names.txt`.
## Examples
With A.jpg and two C.png files selected, A.jpg has one candidate, B.jpg has none and C.png needs disambiguation.
## Testing
Run `python -m unittest` here for Windows paths, Unicode, repeated names, inline objects and invalid input.
## Limitations
Case-sensitive. No URL retrieval, identity verification, folder scanning or relinking. Only direct FILE lines under OBJE are considered. Missing from selection does not mean deleted.
## License
[MIT](../../LICENSE).
