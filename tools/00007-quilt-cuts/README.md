# 拼布裁剪 · Quilt Cuts
[直接使用 · Open](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/tools/7/) · [单独下载 · Offline ZIP](https://sukoshi-10000-tools.grownbuddy128.chatgpt.site/downloads/7.zip)

量好被面的宽和长，再填底布、铺棉每边各多留多少。全程用同一种单位，点击计算即可。离线使用请解压并打开 index.html。

## Problem
How large should each layer be when the margins differ?
## Evidence
[Quilting question, 2026-11-12](https://www.reddit.com/r/quilting/comments/1xu1tvs/help_with_measurements/) asks for both layers. A [free backing chart](https://designedtoquilt.com/wp-content/uploads/2025/03/DTQ_Backing-Chart.pdf) helps with fabric purchases. This calculator takes two independent service allowances.
## Target Users
Quilters preparing a top for quilting.
## Solution
Add twice the per-side allowance to each dimension.
## Features
Five browser languages. Local calculations only. No uploads or file changes.
## How to Use
Measure width and length. Ask your quilter for each margin. Use the same unit throughout. Optional Python 3 command from this folder is `python quilt.py 120 150 10 5`.
## Examples
120 × 150 cm plus 10 cm per edge gives 140 × 170 cm backing. With 5 cm per edge cut 130 × 160 cm batting.
## Testing
Run `python -m unittest` here for examples, zero margins, decimals and invalid values.
## Limitations
One piece per layer. No seams, shrinkage or yardage estimates. Example margins are illustrative.
## License
[MIT](../../LICENSE).
