# 英雄联盟大乱斗攻略站实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 产出一个可直接打开、可交互、可响应式展示的中文极地大乱斗单页攻略站，并提交到 GitHub。

**Architecture:** 站点使用一个自包含的 `index.html` 承载语义化结构、CSS 和原生 JavaScript。Node.js 内置测试运行器读取页面源码，对关键内容、无障碍钩子、筛选交互接口和响应式规则做自动化验收；浏览器用于最终视觉和交互验证。

**Tech Stack:** HTML5、CSS3、原生 JavaScript、Node.js `node:test`、Git、GitHub Pages

## Global Constraints

- 仓库名固定为 `lol-aram-guide`。
- 页面标题固定为“嚎哭深渊作战室”。
- `index.html` 必须自包含，不依赖构建工具或远程资源。
- 页面必须包含四类英雄定位筛选、桌面与移动端响应式布局、减少动画偏好支持。
- 最终保存 GitHub 仓库截图和完整网页截图至 `screenshots/`。

---

### Task 1: 自动化验收契约

**Files:**
- Create: `tests/site.test.mjs`
- Create: `package.json`
- Test: `tests/site.test.mjs`

**Interfaces:**
- Consumes: 设计规格中的固定标题、章节与交互要求。
- Produces: `npm test` 验收命令；页面必须提供 `data-filter`、`data-role-card`、`aria-pressed`、`.is-hidden` 和移动端媒体查询。

- [ ] **Step 1: 写失败测试**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');

test('renders the agreed ARAM guide sections', () => {
  assert.match(html, /嚎哭深渊作战室/);
  for (const id of ['core', 'roles', 'tempo', 'builds', 'checklist']) {
    assert.match(html, new RegExp(`id=["']${id}["']`));
  }
});

test('provides four accessible role filters', () => {
  assert.equal((html.match(/data-filter=/g) ?? []).length, 4);
  assert.match(html, /aria-pressed=/);
  assert.match(html, /data-role-card=/);
  assert.match(html, /classList\.toggle\(['"]is-hidden['"]/);
});

test('includes responsive and reduced-motion safeguards', () => {
  assert.match(html, /@media\s*\(max-width:\s*760px\)/);
  assert.match(html, /prefers-reduced-motion:\s*reduce/);
  assert.match(html, /overflow-x:\s*hidden/);
});
```

- [ ] **Step 2: 运行测试并确认因页面缺失而失败**

Run: `node --test tests/site.test.mjs`
Expected: FAIL with `ENOENT` for `index.html`.

- [ ] **Step 3: 添加测试脚本配置**

```json
{
  "name": "lol-aram-guide",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "test": "node --test tests/site.test.mjs"
  }
}
```

- [ ] **Step 4: 提交测试契约**

```bash
git add tests/site.test.mjs package.json
git commit -m "test: define ARAM guide acceptance contract"
```

### Task 2: 自包含攻略页面

**Files:**
- Create: `index.html`
- Create: `README.md`
- Create: `.nojekyll`
- Test: `tests/site.test.mjs`

**Interfaces:**
- Consumes: Task 1 定义的 DOM 钩子和内容约束。
- Produces: 可双击打开的静态站点；筛选按钮点击后仅保留对应的 `[data-role-card]`，并同步 `aria-pressed`。

- [ ] **Step 1: 编写满足测试的最小页面结构**

```html
<section id="roles">
  <button data-filter="poke" aria-pressed="true">远程消耗</button>
  <article data-role-card="poke">消耗位职责</article>
</section>
<script>
  document.querySelectorAll('[data-filter]').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelectorAll('[data-role-card]').forEach((card) => {
        card.classList.toggle('is-hidden', card.dataset.roleCard !== button.dataset.filter);
      });
    });
  });
</script>
```

- [ ] **Step 2: 完成固定页面结构与筛选状态同步**

页面必须按以下固定结构组织；每个导航链接都指向已存在的章节 ID，四张英雄定位卡与四个筛选按钮使用一致的 `poke`、`engage`、`tank`、`support` 值：

```html
<header class="site-header"><nav aria-label="主导航">...</nav></header>
<main>
  <section class="hero" aria-labelledby="hero-title">...</section>
  <section id="core" aria-labelledby="core-title">...</section>
  <section id="roles" aria-labelledby="roles-title">...</section>
  <section id="tempo" aria-labelledby="tempo-title">...</section>
  <section id="builds" aria-labelledby="builds-title">...</section>
  <section id="checklist" aria-labelledby="checklist-title">...</section>
</main>
<footer>...</footer>
```

使用以下完整状态同步逻辑；初始展示全部四张卡，点击已激活按钮时继续展示全部卡，点击其他按钮时只展示对应卡片：

```js
const filters = [...document.querySelectorAll('[data-filter]')];
const roleCards = [...document.querySelectorAll('[data-role-card]')];

filters.forEach((button) => {
  button.addEventListener('click', () => {
    const isCurrent = button.getAttribute('aria-pressed') === 'true';
    filters.forEach((item) => item.setAttribute('aria-pressed', 'false'));
    button.setAttribute('aria-pressed', String(!isCurrent));
    roleCards.forEach((card) => {
      const shouldHide = !isCurrent && card.dataset.roleCard !== button.dataset.filter;
      card.classList.toggle('is-hidden', shouldHide);
    });
  });
});
```

样式必须定义 `--ink: #07111f`、`--ice: #78e6ff`、`--gold: #d8b66a` 三个主题变量，桌面内容最大宽度 `1180px`，并包含以下完整保护规则：

```css
html { scroll-behavior: smooth; }
body { overflow-x: hidden; }
.is-hidden { display: none; }
@media (max-width: 760px) { .nav-links { display: none; } }
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  *, *::before, *::after { animation-duration: 0.01ms !important; }
}
```

- [ ] **Step 3: 运行自动化测试**

Run: `npm test`
Expected: 3 tests pass, 0 fail.

- [ ] **Step 4: 添加项目说明并提交**

```bash
git add index.html README.md .nojekyll
git commit -m "feat: build responsive ARAM strategy guide"
```

### Task 3: 浏览器验收、GitHub 发布与截图

**Files:**
- Create: `screenshots/aram-guide-page.png`
- Create: `screenshots/github-repository.png`

**Interfaces:**
- Consumes: Task 2 的完成页面与本地 Git 历史。
- Produces: 公开 GitHub 仓库 URL、两张 PNG 作业凭证、可访问的 GitHub Pages URL（账号允许时）。

- [ ] **Step 1: 启动本地静态服务器**

Run: `python -m http.server 4173`
Expected: server listens on `http://127.0.0.1:4173/`.

- [ ] **Step 2: 用浏览器验证筛选和响应式布局**

检查桌面 1440×1000 和手机 390×844 视口：页面标题可见；点击“辅助增益”后只有该定位卡片可见；`document.documentElement.scrollWidth <= window.innerWidth`。

- [ ] **Step 3: 运行最终验证**

Run: `npm test` and `git diff --check` and `git status --short`
Expected: tests pass; no whitespace errors; only expected screenshot files may remain untracked.

- [ ] **Step 4: 创建并推送 GitHub 仓库**

```bash
gh repo create lol-aram-guide --public --source . --remote origin --push
```

- [ ] **Step 5: 截图并补充提交**

将网页完整页截图保存为 `screenshots/aram-guide-page.png`，将 GitHub 仓库页截图保存为 `screenshots/github-repository.png`，然后执行：

```bash
git add screenshots
git commit -m "docs: add assignment screenshots"
git push origin main
```
