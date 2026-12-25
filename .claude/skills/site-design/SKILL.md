---
name: site-design
description: 新建或修改本仓库文档站（harness.dyu.sh，VitePress）的任何前端页面、组件或样式时必须使用：先读 DESIGN.md，用 Design Tokens 实现，再构建、真实渲染、截图检查对齐、留白、层级和移动端适配，发现问题修到通过。触发场景：改动 .vitepress/theme/ 下的 .css 或 .vue、调整首页或文章版式、新增随文实验组件，或用户说「改一下页面 / 样式不对 / 对齐有问题 / 手机上看着怪 / 加个组件」。
---

# site-design —— 文档站前端改动流程

> 规则在 [`DESIGN.md`](../../../DESIGN.md)，本文只讲步骤。两边冲突时以 DESIGN.md 为准。

## ① 动手前

1. 读完 `DESIGN.md`。
2. 跑 `git status`。`.vitepress/theme/` 里有别人未提交的改动时，不碰那些文件；必须碰就先问。
3. 留一份改动前的构建，之后对比用：

```bash
npx vitepress build --outDir /tmp/site-before
```

## ② 实现

- 间距、字号、圆角、触控高度只用 token。没有合适的，先换成相邻一级，不要新造数值。
- 确实需要新 token：同时改 `custom.css` 和 `DESIGN.md`，并说明现有刻度为什么不够。
- 组件适应自己的容器用 `@container`；`@media` 只用 DESIGN.md 列出的宽度。
- 动效放进 `prefers-reduced-motion: no-preference`。

## ③ 静态检查

```bash
node scripts/check-design-tokens.mjs
```

报错会给出文件、行号和该用的 token。不要用提高基线来消除报错；例外按 DESIGN.md 第 6 节写明原因。

## ④ 渲染与截图

```bash
npm run docs:build && npm run docs:verify:design
```

改的页面不在默认三页里，就用 `--page` 指定（可重复）：

```bash
node scripts/verify-design.mjs --page concepts/04-agent-readability
```

旧版截图用 `--dist /tmp/site-before --out output/design-before` 生成。

## ⑤ 打开截图看

脚本全绿**不等于**通过，它看不出「横排变成了竖排」这类退步。截图是整页长图，随文实验会自动展开。至少打开改动页面的 390、768、1440 三张；改过断点或列数的，再看 720 和 900。与旧版并排，逐项回答：

- [ ] **对齐**：同级内容是否共用一条左边线？数字列是否右对齐？
- [ ] **留白**：标题上方是否大于下方？同类间距是否一致？有没有突然挤或突然空的地方？
- [ ] **层级**：眯起眼，第一眼落在哪里？是不是该落的地方？
- [ ] **移动端**：有没有孤字成行、标题断在词中间、按钮挤在一起？
- [ ] **768**：平板宽度是否还是预期的那种排法？断点附近最容易出错
- [ ] **深色**：分隔线和次要文字是否还看得清？
- [ ] **没改的地方**：有没有跟着变？

## ⑥ 修到通过

有问题就改，从 ③ 重来。改动涉及首页插图或随文实验时，另跑 `npm run docs:verify:rein` 或 `npm run docs:verify:labs`。提交前跑 `bash scripts/check-consistency.sh`。

汇报时写明：看了哪些页面和宽度、修了什么、还剩什么没解决。没有渲染过就说没有渲染过。
