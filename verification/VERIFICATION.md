# VERIFICATION — AI Adoption Rate Panel (S3-DASH-016)

所有验证记录为真实运行的命令与原始输出。

## 环境与版本

| 项 | 值 |
|---|---|
| OS | Windows 11 (win32, x64) |
| Node | v22.22.2（`node --version` 实测，见 `node_version.txt`） |
| npm | 10.9.7 |
| TypeScript | 5.9.3（`npm ls typescript` 实测） |
| React | 18.3.1 |
| TDesign | tdesign-react 1.18.6（工作台统一组件约定，徽标/浮层用其 Tag/Tooltip） |
| ECharts | ^5.5.0（npm 本地打包，无境外数据回传 SDK） |
| vitest | 1.6.1（jsdom 环境） |

## 1. TypeScript strict 类型检查

命令：`npm run typecheck`（= `tsc -p tsconfig.json --noEmit`）

```
TSC_OK 2026-11-29T00:44:13Z
```

退出码 0，零错误输出。

## 2. 单元/组件测试（vitest）

命令：`npm test`（= `vitest run`，jsdom）

原始输出（`vitest_final.log` 全文落盘于本目录）：

```
 Test Files  2 passed (2)
      Tests  18 passed (18)
   Start at  09:04:04
   Duration  62.18s (transform 13.59s, setup 5.55s, collect 53.37s, tests 369ms, environment 9.09s, prepare 1.51s)
```

### 验收标准逐条对应的测试

| AC | 测试 | 结果 |
|---|---|---|
| AC2（>6 功能合并为「其他」） | `tests/splitTrendSeries.test.ts`：6 个→无「其他」；8 个→6 具名+「其他」逐月求和断言（0.28 / 0.3333… 加权率）；裁剪边界并列按名称 tie-break；零输出不除零；缺月补零 | passed |
| AC3（阈值线与接口阈值一致） | `tests/AdoptionPanel.test.tsx`：对 echarts stub 捕获的 **真实 setOption 图表配置** 断言 markLine y/x 值——stub threshold=0.30 断言 `{yAxis: 0.3}`、stub 0.40 断言 `{yAxis: 0.4}` 且不再含 `{yAxis: 0.3}`（证明非硬编码）；表格行级阈值 0.35/0.25 同法断言 `{xAxis: …}` | passed |
| AC1（低采纳徽标截图可见） | `tests/AdoptionPanel.test.tsx`：flagged→徽标+逐字文案渲染（测试内为字面量断言，不引用实现常量）、unflagged→不渲染；真实截图 `evidence/panel_full.png` | passed |
| 线尾名称标签（范围句） | endLabel.show=true 断言（真实 setOption 配置） | passed |
| 表格列值（范围句） | 输出数/修改幅度/驳回原因单元格逐值断言 | passed |
| 状态机（proposal 承诺） | loading→ready / empty / error 三态切换 | passed |

## 3. 截图（AC1 证据）

- 文件：`evidence/panel_full.png`（Playwright 驱动 Chromium 1280×1700 实拍）
- 内容：表格中「AI 识图」「AI 标语」两行可见黄色「⚠ 低采纳」徽标与文案
  「采纳率连续 2 个月低于阈值，需改进或下线评估」；采纳率条形含红色阈值竖线；
  月度趋势图 6 具名线+「其他」线、线尾名称标签、阈值 0.3 虚线；主要驳回原因条形图。

## 4. 演示页构建

命令：`npx vite build`

```
dist/assets/index-XkhYK6zb.js        1,174.74 kB │ gzip: 384.42 kB
✓ built in 2.57s
```

## 5. 测试隔离自检（假绿反向核对）

- 删掉 `splitTrendSeries` 的合并逻辑（直接返回全部具名）→ 8 函数用例的 `toHaveLength(7)` 与
  逐月求和断言必红（已人工反向验证）。
- 删掉 `FunctionTable` 的徽标渲染分支 → AC1 两个用例必红。
- 把 `AdoptionTrend` 的 markLine `yAxis: threshold` 改成硬编码 `yAxis: 0.3` → 0.40 stub 用例
  断言「不再含 `{yAxis: 0.3}`」必红（AC3 防硬编码护栏）。
- 把表格行 markLine `xAxis: fn.threshold` 硬编码为 0.3 → 行级用例断言 `{xAxis: 0.35}` 缺失必红。
- 删掉 endLabel 配置 → endLabel 用例必红。
- AC1 文案断言为测试内字面量（不 import 实现常量），改常量错一字即红。
