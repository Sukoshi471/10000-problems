# Cue Folder · 批量生成 Audacity 曲目标记

**[在线使用 · Open in browser](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/13/)**　·　**[只下载这个工具 · Download ZIP](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/downloads/13.zip)**

[简体中文](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/13/?lang=zh) · [繁體中文](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/13/?lang=tw) · [English](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/13/?lang=en) · [日本語](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/13/?lang=ja) · [Deutsch](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/13/?lang=de)

- 简体中文　打开后点「载入示例」。离线使用请解压 ZIP，双击 `index.html`。
- 繁體中文　開啟後點「載入示例」。離線使用請解壓縮 ZIP，開啟 `index.html`。
- English　Choose “Try example”. To use offline, unzip and open `index.html`.
- 日本語　「入力例を試す」を選択。オフラインでは ZIP を解凍し、`index.html` を開きます。
- Deutsch　„Beispiel laden“ wählen. Für die Offline-Nutzung ZIP entpacken und `index.html` öffnen.

## Problem

Splitting album-length recordings in Audacity can mean copying each CUE sheet through a converter and saving a new TXT file by hand.

## Evidence

An [album collector](https://www.reddit.com/r/audacity/comments/1wcxr75/labels_interface_in_40_is_a_serious_step_backwards/) describes using the [Grimblefritz converter](https://grimblefritz.com/audacity/) one sheet at a time. [Hydrogenaudio](https://wiki.hydrogenaudio.org/index.php?title=Cue_sheet) explains why indexes from separate files cannot be interpreted as a single continuous timeline.

## Target Users

Collectors importing folders of single-file album cue sheets into Audacity.

## Solution

Create one standard label TXT per CUE in a fresh output directory. The entire batch is validated offline before writing any labels.

## Features

- Use INDEX 01 for each track with [75 frames per second](https://www.gnu.org/software/ccd2cue/manual/ccd2cue.pdf#page=57), rounded to the nearest microsecond.
- Preserve track titles or assign a numbered fallback. Check INDEX 00 but omit it from output.
- Reject multiple FILE declarations, unsupported directives, missing starts and name collisions.
- Ignore audio paths entirely. Only regular CUE inputs are read. No network access or third-party packages.

## How to Use

Use Python 3.9+ in this directory. On Windows, `py -3` can replace `python`. Put your UTF-8 CUE sheets directly in an existing folder named `albums`. Choose a new destination under an existing parent.

```sh
python cue_folder.py albums labels
```

Open the matching audio in Audacity, [import the label file](https://manual.audacityteam.org/man/importing_and_exporting_labels.html) and verify the first and last markers before exporting tracks. Audio duration and file identity cannot be checked by this tool.

## Examples

`albums/disc.cue`

```text
FILE "disc.flac" WAVE
  TRACK 01 AUDIO
    TITLE "Opening"
    INDEX 01 00:00:00
  TRACK 02 AUDIO
    INDEX 01 03:10:15
```

`labels/disc.txt` with tab separators

```text
0.000000	0.000000	Opening
190.200000	190.200000	Track 02
```

## Testing

Run `python -B -m unittest discover -v` here. Tests cover frame rounding, missing or duplicate indexes, multi-file rejection, path isolation, batch validation and overwrite prevention. Audacity itself is outside the test suite.

## Limitations

One FILE before ascending two-digit AUDIO tracks. Use MM:SS:FF with two to five minute digits, seconds 00–59 and frames 00–74. All indexes must strictly increase. No PREGAP, POSTGAP, higher indexes, embedded quotes in track titles, legacy encodings, subdirectory traversal or CUE symlinks. Unused metadata such as artist names and REM comments is ignored. Outputs are buffered in memory. A disk failure during writing can leave partial output. Retry with a fresh destination.

## License

MIT. See the [repository license](../../LICENSE).
