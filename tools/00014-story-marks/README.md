# 有声书书签 · Story Marks
[直接使用 · Open](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/14/) · [单独下载 · Offline ZIP](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/downloads/14.zip)

选本机有声书，听到故事开头就点“在这里加书签”。可以改故事名。关闭前保存清单，下次选同一音频并打开清单，点时间即可跳转。离线请解压后打开 index.html。
## Problem
A single long recording has no chapter menu for returning to individual stories.
## Evidence
[Family request, 2026-11-30](https://www.reddit.com/r/audiobookshelf/comments/1y9m3re/editing_large_file_that_has_no_mp3_tags_or/). [m4b-tool](https://github.com/sandreas/m4b-tool) can adjust chapters by silence. A listener can instead mark spoken starts manually.
## Target Users
Families using local audiobooks.
## Solution
Keep a separate time and title list with clickable playback positions.
## Features
Local audio only. No uploads, automatic saves or source edits. The example contains text only.
## How to Use
Choose your audio, seek or listen, tap Bookmark here and edit the title. Save the TXT before closing. Reopen both files to jump by time. Optional Python 3 command to sort an existing list is `python marks.py bookmarks.txt`.
## Examples
`12:08 Story two` becomes `00:12:08 Story two`.
## Testing
Run `python -m unittest` here for long times, sorting and invalid entries.
## Limitations
Browser-supported local audio only. Whole seconds. No automatic chapter detection, splitting, embedded tags or Yoto transfer. Changing language or leaving the tool disconnects the player. Only the first 300 rows are clickable.
## License
[MIT](../../LICENSE).
