# FLAC 分轨检查 · FLAC Check
[直接使用 · Open](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/15/) · [单独下载 · Offline ZIP](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/downloads/15.zip)

先选整张专辑，再一次选中分轨后的所有歌曲。看“格式”列，检查六声道是否变成双声道。离线请解压后打开 index.html。
## Problem
A multichannel album can become stereo on export.
## Evidence
[Audacity question, 2026-07-25](https://www.reddit.com/r/audacity/comments/1v6np5g/help_splitting_51_flac_file_by_song_not_by_channel/). [FFmpeg](https://ffmpeg.org/ffmpeg-formats.html#segment) can segment audio. This checks the resulting files together.
## Target Users
Collectors exporting individual songs from a surround album.
## Solution
Compare native FLAC [STREAMINFO](https://www.rfc-editor.org/rfc/rfc9639.html#section-8.2) format fields and subtract the original sample count from the sum of the tracks.
## Features
Only 42 bytes per file read locally. No uploads or changes. Reports include filenames.
## How to Use
Select one original then all exported tracks together, up to 500. Optional Python 3 command from this folder is `python flac_check.py album.flac 01.flac 02.flac`.
## Examples
Two equal halves can have zero sample difference while the second track has changed from six channels to two.
## Testing
Run `python -m unittest` for mixdown, unknown length and malformed headers.
## Limitations
No splitting, decoding, channel order verification or proof of gapless cuts. Unknown counts or differing rates give ?. A zero difference cannot detect offsetting errors. Native FLAC only.
## License
[MIT](../../LICENSE).
