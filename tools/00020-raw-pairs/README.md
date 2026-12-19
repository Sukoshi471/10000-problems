# RAW Pairs · 选片配对核对

**[在线使用 · Open](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/20/)** · **[独立下载 · ZIP](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/downloads/20.zip)**

[简体中文](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/20/?lang=zh) · [繁體中文](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/20/?lang=tw) · [English](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/20/?lang=en) · [日本語](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/20/?lang=ja) · [Deutsch](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/20/?lang=de)

## Problem
用 JPEG 选片后，找出对应的 RAW，检查漏配、重名和评分差异。

## Evidence
A [Lightroom user](https://www.reddit.com/r/Lightroom/comments/1wg6a7g/lightroom_noob_doesnt_understand_how_to_sort/) described selecting JPEGs among 2,000 files on September 14, 2026. [Photo Culler](https://github.com/horden316/photo-culler) handles paired culling. This is a read-only check for an existing selection and optional rating lists.

## Target Users
Photographers shooting RAW and JPEG together.

## Solution
Use two filename lists. Match the full stem including any supplied directories, case-sensitive except extensions. Backslashes normalize to slashes. Duplicate keys on either side are ambiguous and receive no automatic match.

## Features
Only filenames are read by the picker. No image decoding, metadata writes or cloud access. Saved results contain the names you provided.

## How to Use
先选择已选中的 JPEG，再选择同一批次的全部 RAW。不同拍摄目录请分批处理，或粘贴带相同相对目录的清单。离线包解压后打开 index.html。

Pick selected JPEGs and all RAWs from one shoot. Alternatively paste one filename per line with an optional tab followed by a 0–5 rating. Use matching relative paths on both sides. CLI users can run `python pairs.py picks.txt raws.txt` on UTF-8 lists.

## Examples
A.JPG with rating 4 and A.NEF with rating 3 gets a rating discrepancy. If A.DNG is also present, the pair is ambiguous.

## Testing
Run `python -m unittest discover` here.

## Limitations
The file picker supplies base names only. Process one shoot at a time. Matching names cannot prove identical captures. No Lightroom flag synchronization or embedded ratings. Extensions supported include ARW, CR2, CR3, CRW, DNG, NEF, NRW, ORF, PEF, RAF, RW2, SRW, RAW, RWL, 3FR and IIQ.

## License
[MIT](../../LICENSE)
