# SpartData Design Constitution v1

**气质**：工具旗舰 — Liblib 创作密度 · Linear Shell 克制 · Stripe 排版

## 1. 栅格与间距

| Token | Value | Usage |
|-------|-------|-------|
| `--content-max` | 1680px | 主内容区 |
| `--section-y` | 48px / 64px (md+) | Section 垂直间距 |
| `--gap-card` | 12px / 16px (md+) | 卡片网格 |
| `--sidebar-width` | 228px | 侧栏固定宽 |
| `--header-height` | 68px | TopBar / Logo 区 |

## 2. 圆角

| Token | Value | Usage |
|-------|-------|-------|
| `--radius-surface` | 12px | 卡片、面板、Dock |
| `--radius-button` | 10px | 按钮、输入 |
| `--radius-chip` | 999px | 标签、筛选 pill |

禁止全站混用 20px+ 大圆角（Hero 最大 16px）。

## 3. 色彩（90% 中性 + Hermes accent）

| Layer | Token | Hex |
|-------|-------|-----|
| L0 页面底 | `--bg-base` | #ffffff |
| L1 区块底 | `--bg-muted` | #fafbfc |
| L2 悬停/输入底 | `--bg-subtle` | #f7f8fa |
| 边框 | `--border` | #ebecef |
| 正文 | `--ink` | #0b1220 |
| 辅助 | `--muted` | #64748b |
| 品牌 CTA | `--hermes` | #f37021 |

Hermes 仅用于：Primary CTA、选中 Tab、关键链接、模型 badge。禁止渐变营销 Banner 铺满页面。

## 4. 字体（Stripe 排版）

- 标题：`font-semibold` + `tracking-tight` + `text-balance`
- 正文：`text-sm` (14px) / `leading-relaxed`
- 辅助：`text-xs` (12px) + `text-slate-500`
- 数字/积分：`tabular-nums` + `font-medium`

## 5. 阴影与边框（Linear 交互）

- 默认：**仅 1px 边框**，无阴影
- Hover：`border-hermes/30` + 极轻 `shadow-sm`（禁止 glow、禁止 `-translate-y-1` 大位移）
- 浮层 Dock：`shadow-dock`（单层、低 opacity）

## 6. 动效

- 时长：150ms `ease-out`（`--ease-out`）
- 禁止：`scale > 1.02`、bounce、`shadow-glow-*` 常驻
- 尊重 `prefers-reduced-motion`

## 7. 组件三档

| 档位 | Class | 用途 |
|------|-------|------|
| Primary | `.btn-primary` | 主 CTA（生成、登录） |
| Secondary | `.btn-secondary` | 次要操作 |
| Ghost | `.btn-ghost` | 工具栏、侧栏 |

Chip：`.chip` / `.chip-active`

Surface：`.surface-card` / `.surface-panel`

## 8. 暗色区

仅 Comfy 画布、视频预览区使用暗色；Shell（Sidebar / TopBar / 主内容）保持亮色。

## 9. 空状态

图标 + 一句说明 + 一个 CTA。禁止裸「暂无数据」单行文字。

## 10. 移动端

- Touch target ≥ 44px
- 侧栏抽屉 + backdrop
- Dock 不遮挡主内容（main padding-bottom）
- 无横向滚动

## 验收 Checklist

- [ ] 任意两页按钮样式一致（primary/secondary/ghost）
- [ ] 无 `shadow-glow-*` 在 Shell 常驻
- [ ] 375px 无横向溢出
- [ ] hover 统一 150ms + 边框变化
- [ ] 空状态有结构
- [ ] 暗色仅 intentional 区域
