# AI Adoption Rate Panel（S3-DASH-016）

管理驾驶舱 · AI 采纳率面板：按功能的表格（输出数、采纳率条形与阈值线、修改幅度、主要驳回原因）、低采纳提示徽标、采纳率月度趋势多折线（最多 6 条，其余合并为「其他」）、驳回原因条形图。接口数据全部来自 mock。

## 运行与测试

```bash
npm install
npm run typecheck   # tsc strict 类型检查
npm test            # vitest 单元/组件测试（jsdom）
npm run dev         # 启动演示页（Vite 默认地址，见终端输出；截图来源）
```

环境：Node ≥18，无其他系统依赖。UI 组件按工作台统一技术约定使用 TDesign（tdesign-react）；
ECharts 从 npm 安装本地打包，无境外数据回传 SDK。

## 与其他工单的对接点

- **S3-DASH-015（聚合端点）**：本单按范围约定用 mock 先行。真实对接时替换
  `src/AdoptionPanel.tsx` 中的 `defaultFetch`（或给 `<AdoptionPanel fetchData={...}>` 传入真实
  客户端），数据形状见 `src/types.ts` 的 `AdoptionPanelData`。mock 正源=`src/mocks/aggregation.ts`。
- **S2-WB（工作台前端框架）**：本面板为自包含 React 组件，嵌入 S2-WB 工作台时按其路由/布局约定
  挂载 `<AdoptionPanel />` 即可；不依赖 S2-WB 内部 API。

## 组件清单

| 文件 | 职责 |
|---|---|
| `src/AdoptionPanel.tsx` | 面板入口 + loading/empty/error/ready 状态机 |
| `src/components/FunctionTable.tsx` | 按功能表格：输出数、采纳率条形（含阈值 markLine）、修改幅度、主要驳回原因；低采纳徽标（TDesign Tag）与固定提示文案 |
| `src/components/AdoptionTrend.tsx` | 月度趋势多折线：top-6 具名 + 「其他」合并，线尾名称标签，阈值参考线（y 位置读接口 threshold 字段） |
| `src/components/RejectionReasonChart.tsx` | 驳回原因条形图（跨功能聚合） |
| `src/splitTrendSeries.ts` | 纯函数：按输出数排名取 top6，其余按月求和合并为「其他」（输出加权采纳率），输出数并列按名称升序 tie-break |
| `src/useECharts.ts` | ECharts 实例挂载/更新/销毁 hook |
| `src/mocks/aggregation.ts` | S3-DASH-015 契约 mock |
| `src/types.ts` | 契约类型定义 |

## 验收标准对照

1. **低采纳提示徽标在截图中可见** — `LOW_ADOPTION_NOTICE` 固定文案「采纳率连续 2 个月低于阈值，需改进或下线评估」在 `flag == low_adoption` 的行渲染徽标（⚠ 低采纳）与说明行；截图见 `evidence/panel_full.png`。
2. **超过 6 个功能时多余部分合并为「其他」（单元测试）** — `tests/splitTrendSeries.test.ts`：6 个→无「其他」；8 个→6 具名+「其他」逐月断言=被剔除两项之和；裁剪边界并列按名称 tie-break；零输出行不除零；缺月补零。
3. **阈值线位置与接口返回阈值一致（单元测试）** — 阈值 markLine 的 y 值读接口响应 `threshold` 字段，不硬编码；`tests/AdoptionPanel.test.tsx` 以 0.30/0.40 两个 stub 值断言，配置变更无需改代码即生效。

## 验证记录

见 `verification/VERIFICATION.md`（真实命令与原始输出）。
