# 10000-problems
10,000 real-world problems. 10,000 practical open-source solutions.

## 我解决了一万个难题 · PROJECT 10,000

### Windows 中文工具箱

1. [下载整个项目](https://github.com/Sukoshi471/10000-problems/archive/refs/heads/main.zip)，右键选择「全部解压」。
2. 打开解压后的文件夹，双击 **启动工具箱.cmd**。需要 Python 3.9 或更新版本。请保留启动窗口。
3. 浏览器打开后点击「运行工具」，即可预览示例。用顶部菜单切换工具。更换自己的数据后重新运行，点击「保存结果」。

网页仅连接本机，关闭启动窗口即可停止。文件输入支持 UTF-8 文本，每个文件最大 1.5 MB。部分结果和报错为英文。批量处理和高级参数请参阅各工具说明。

[Progress and ranked evidence](docs/progress.md) · [Project index](data/projects.json) · [Run log](docs/log.md) · [Contributing](AGENTS.md)

Download the [ZIP](https://github.com/Sukoshi471/10000-problems/archive/refs/heads/main.zip), extract it and open a terminal at the repository root. The tools below run offline with Python 3.9+ and no additional packages.

| Tool | When to use it |
|---|---|
| [袖子收放针 · Sleeve Rows](tools/00001-sleeve-rows/) | Space shaping across whole rows while reserving pattern rows. |
| [拼布包边 · Binding Mix](tools/00002-binding-mix/) | Include every print while accounting for unequal stock and diagonal joins. |
| [针织松量 · Gauge Drift](tools/00003-gauge-drift/) | Compare garment ease across sizes and swatches, including measurement uncertainty. |
| [经线用量 · Warp Capacity](tools/00008-warp-capacity/) | Find how many finished pieces will fit on a fixed warp. |
| [绣绷匹配 · Hoop Fit](tools/00009-hoop-fit/) | Check which hoops clear the chart corners and fit the available fabric. |
| [音频章节 · Label Clock](tools/00011-label-clock/) | Convert timestamp notes or spreadsheet ranges to Audacity labels. |
| [分工校对 · Review Sheet](tools/00012-review-sheet/) | Split a transcript into printable sections by text volume. |
| [批量音轨 · Cue Folder](tools/00013-cue-folder/) | Turn a folder of single-file CUE sheets into separate label files. |
| [表头核对 · Header Watch](tools/00021-header-watch/) | Catch reordered or ambiguous columns before importing supplier CSVs. |
| [家谱迁移 · GED Inventory](tools/00025-ged-inventory/) | Find potential middle-name omissions and compare GEDCOM extension counts. |

Try `python tools/00001-sleeve-rows/sleeve_rows.py 60 54 8 --skip 5`. Decrease two stitches on rows 3, 6 and 8 to reach 54 stitches.

### Mission Control

Run `python mission-control/control.py check` to check the catalog and run each suite in a separate process. See [operations](docs/operations.md) for the queue and release procedure.

[MIT](LICENSE)
