# Export Audit · 照片导出字段检查

**[在线使用 · Open](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/19/)** · **[独立下载 · ZIP](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/downloads/19.zip)**

[简体中文](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/19/?lang=zh) · [繁體中文](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/19/?lang=tw) · [English](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/19/?lang=en) · [日本語](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/19/?lang=ja) · [Deutsch](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/19/?lang=de)

## Problem
导出照片后，检查不想分享的字段是否仍在报告中。只读检查，不会修改照片或验证签名。

## Evidence
A [Lightroom photographer](https://www.reddit.com/r/Lightroom/comments/1xveb1z/lightroom_classic_desktop_export_presets_exif/) wanted repeatable field control when using Content Credentials on 13 November 2026. [ExifTool](https://exiftool.org/) already extracts tags. This adds a reusable list and a report without file paths or tag values.

## Target Users
Photographers comparing export presets before distribution.

## Solution
Check each JSON object for exact tag names, case-insensitive. City matches any group. IPTC:City matches that full key only. Empty values still count.

## Features
Offline. No media access, network requests or metadata edits. Shows 1-based record numbers in input order. Rejects records with Error or Warning tags.

## How to Use
先点「载入示例」。正式检查需要 ExifTool 生成的 JSON，不能直接选择照片。解压 ZIP 后打开 index.html 即可离线检查。

Use an existing UTF-8 report or run `exiftool -j -G1 -a ./exports` and save the output as UTF-8 JSON. Keep the original report private. Choose it in the browser (5 MB limit). More options replaces the default list. For larger reports use Python 3.9+ from this directory with `python audit.py report.json --tags "GPSLatitude SerialNumber"`.

## Examples
A report with a GPS:GPSLatitude key flags that key without printing coordinates. The second sample record only has Artist and gets no default match.

## Testing
Run `python -m unittest discover` here.

## Limitations
Checks only top-level keys present in the supplied report. A missed or misspelled tag, embedded data or filtered report may conceal metadata. Zero matches cannot certify privacy. Does not configure Lightroom, remove data or assess credentials.

## License
[MIT](../../LICENSE)
