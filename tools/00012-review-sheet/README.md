# Transcript Review Sheet · 讲座转录校对表

Windows 用户可按[中文启动说明](../../README.md)打开工具箱，默认就是本工具。点「运行工具」试用。替换示例时请选择 Audacity 导出的标签 TXT，或先用「章节笔记转音频标签」生成。这里不读取音频文件。

## Problem

A reviewer checking a long lecture needs to find the recording position of each transcript line. Decimal seconds slow the search. Dividing the lecture among volunteers adds another spreadsheet step.

## Evidence

A [lecture transcription team](https://forum.audacityteam.org/t/feature-request-for-label-export-to-include-hhss/132417) describes converting seconds in a spreadsheet and copying sections to a shared document. They need one line per label even though SRT export is available. The [Audacity manual](https://manual.audacityteam.org/man/importing_and_exporting_labels.html) describes the default input format.

## Target Users

Lecture transcription teams, interview proofreaders and volunteer caption reviewers.

## Solution

Turn a standard Audacity label export into a plain-text document or printable HTML sheet. Assign contiguous sections to reviewers. Refer to the original line numbers when reporting corrections.

## Features

- Show start and end clocks even beyond 24 hours. Keep the original order, including overlaps.
- Balance sections approximately by character count, keeping each label intact.
- Print HTML with a checkbox per label and a fresh page per section.
- Work offline using Python 3.9+ and its standard library. No audio files, accounts or uploads required.

## How to Use

Export labels from Audacity as standard UTF-8 TXT. In this directory run either command. On Windows, `py -3` can replace `python`.

```sh
python review_sheet.py labels.txt review.txt
python review_sheet.py labels.txt team.html --reviewers 2 --precise
```

Choose a new filename. Open TXT in a text editor to copy passages, or open HTML locally and print. Each file contains all sections. Share only the authorized portion of a sensitive transcript. The tool escapes transcript text in HTML and refuses to overwrite existing files.

## Examples

Input with tab-separated fields

```text
0.000000	7.900000	Welcome
3712.530000	3715.250000	Questions
```

Default TXT output

```text
#1  00:00:00 – 00:00:07  Welcome
#2  01:01:52 – 01:01:55  Questions
```

## Testing

Run `python -B -m unittest discover -v` in this folder. Tests cover clocks, section assignment, HTML escaping, input validation, UTF-8 and overwrite prevention.

## Limitations

Clocks truncate fractions unless `--precise` is set. Use nonnegative decimal seconds with up to six fractional digits. Extended spectral labels, SRT and multiline titles are unsupported. Reviewers must number between one and the number of labels. The entire export is held in memory. HTML is for reading and printing. Paper checkboxes do not store edits.

## License

MIT. See the [repository license](../../LICENSE).
