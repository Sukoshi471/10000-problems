# Media Links · 家谱重复附件检查

**[在线使用 · Open](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/23/)** · **[单独下载 · ZIP](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/downloads/23.zip)**

[简体中文](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/23/?lang=zh) · [繁體中文](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/23/?lang=tw) · [English](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/23/?lang=en) · [日本語](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/23/?lang=ja) · [Deutsch](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/23/?lang=de)

## Problem
导入家谱后，同一条引用可能多次挂上同一张照片。选择导出的 UTF-8 GEDCOM 文件，按行号检查。无需上传照片。

## Evidence
A [Family Tree Maker user](https://www.reddit.com/r/FamilyTreeMaker/comments/1km4eeh/) reported many copies per citation after a Legacy transfer on May 14, 2025. [Family Historian](https://www.family-historian.co.uk/v7-updates) describes checks when adding pictures. This tool checks an existing export independently.

## Target Users
Family historians comparing transfers.

## Solution
Group OBJE pointers by immediate parent line and exact pointer. Compare exports separately.

## Features
Reports counts and line numbers only. No network, file edits, media lookups or automatic merges.

## How to Use
Select a UTF-8 GEDCOM in your browser (up to 5 MB) or unzip and open index.html. For larger files use Python 3.9+ from this repository folder with `python media_links.py tree.ged`.

## Examples
Choose Try example. Lines 5 and 6 repeat under line 4. Line 8 shares the image under another citation and is excluded.

## Testing
Run `python -m unittest discover` here.

## Limitations
This flags candidates, not proven duplicates. Distinct captions can be intentional. Inline files, different IDs for identical files and issues visible only inside an application are outside scope. Does not check pointer targets.

## License
[MIT](../../LICENSE).
