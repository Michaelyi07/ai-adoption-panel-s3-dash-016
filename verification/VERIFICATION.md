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
      Tests  16 passed (16)
   Start at  08:43:57
   Duration  7.12s (transform 436ms, setup 3.54s, collect 372ms, tests 414ms, environment 7.17s, prepare 1.18s)
```

### 验收标准逐条对应的测试

| AC | 测试 | 结果 |
|---|---|---|
| AC2（>6 功能合并为「其他」） | `tests/splitTrendSeries.test.ts`：6 个→无「其他」；8 个→6 具名+「其他」逐月求和断言（0.28 / 0.3333… 加权率）；裁剪边界并列按名称 tie-break；零输出不除零；缺月补零 | passed |
| AC3（阈值线与接口阈值一致） | `tests/AdoptionPanel.test.tsx`：stub threshold=0.30 与 0.40 两次断言 `data-threshold` 属性；阈值 markLine y 值来自接口字段，不硬编码 | passed |
| AC1（低采纳徽标截图可见） | `tests/AdoptionPanel.test.tsx`：flagged→徽标+固定文案渲染、unflagged→不渲染；真实截图 `evidence/panel_full.png` | passed |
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

## 5. 测试隔离自检（假绿四型反向核对）

- 删掉 `splitTrendSeries` 的合并逻辑（直接返回全部具名）→ 8 函数用例的 `toHaveLength(7)` 与
  逐月求和断言必红（已人工反向验证）。
- 删掉 `FunctionTable` 的徽标渲染分支 → AC1 两个用例必红。
- 阈值断言读取的是组件渲染输出的 `data-threshold` 属性（来自 props 传递链），不是实现内部常量；
  把 `threshold` 换成硬编码 0.3 后 0.40 stub 用例必红。
