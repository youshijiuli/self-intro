# Adrian Wren — 个人主页

学术极简风格的通用个人名片：介绍自己、做过的小东西、写过的笔记，以及怎么联系。中英双语、单页滚动、纯静态，无后端、无数据库、无外部 API 调用。
差异化模块是一个纯前端的「文字节奏」小工具：读取 `content.js` 里一段固定样本文字，画出句长序列、句长分布、累计均值与 ±1.96 · SE 置信带三张图，全部用 Canvas 手写绘制。

## 本地运行

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # 产物 dist/
npm run preview    # 本地预览 dist/
```

依赖只有 `vite`（devDependency）。站点运行时不加载任何 UI 框架、图表库或 SDK；字体走 Google Fonts CDN，样式表用 `preload` + `media="print"` 非阻塞加载，CDN 不可达时页面按系统字体立即渲染（`font-display: swap`）。

## 目录结构

```
index.html            页面骨架（结构 + SEO 元信息 + Hero 抽象细线 SVG）
content.js            全站文案唯一来源：中英两套并行 + 身份信息
vite.config.js        base: './'，适配子路径托管
vercel.json            Vercel 一键构建配置
package.json          dev / build / preview
src/
  main.js             渲染文案、语言切换、meta 同步、demo 延后加载
  i18n.js             语言检测（navigator.language）+ localStorage 记忆
  styles.css          5 色板 / 6 级字号 / 8px 间距基准 / 三档响应式
  demo.js             文字节奏小工具（动态 import，懒加载独立 chunk）
public/
  favicon.svg         化名首字母 A
  og-card.svg         Open Graph 浅色卡片图
  .nojekyll           GitHub Pages 关闭 Jekyll 处理
docs/
  requirements.md     当前生效的开发需求（v1.3）与验收清单
  prompt-v1.2.md      原始需求提示词全文存档
.omc/
  specs/, plans/      历史阶段的需求访谈与实施计划（撞色几何旧站）
```

## 开发需求文档

- [`docs/requirements.md`](docs/requirements.md)：**当前生效需求**，含变更记录、锁定身份、匿名约束、8 模块信息架构、双语规则、视觉规范、技术栈、文案规范、SEO、验收清单与后续迭代指令格式。
- [`docs/prompt-v1.2.md`](docs/prompt-v1.2.md)：初版《个人简介网站 · 生成提示词 v1.2》全文存档，供追溯；其中「量化求职主线」「蒙特卡洛 demo」已被 v1.3 覆盖，开发时以 `requirements.md` 为准。
- `.omc/specs/`、`.omc/plans/`：更早一轮（撞色几何 Next.js 站）的需求与实施计划，属历史资料。

## 改内容

**只改 `content.js`**：`identity` 对象存放化名与邮箱；`content.en` / `content.zh` 两套文案按相同字段结构并列，改哪套就只影响哪种语言。HTML 与 CSS 不含正文文案。

- 换邮箱：全局搜索 `mysticat2001` 替换（`content.js` 与 `index.html` 中各有一次，后者是 JS 加载前的 mailto 兜底）。
- 换化名：见下方「改名清单」；favicon 字母在 `public/favicon.svg`，OG 卡片文字在 `public/og-card.svg`。
- 改年份、项目、笔记、参数默认值：全部在 `content.js`；滑块范围与默认值在 `index.html` 的 `input[type=range]`。

### 改名清单

| 位置 | 内容 |
|---|---|
| `content.js` → `identity.nameZh` / `nameEn` | 页首显示名、页脚签名、meta author、og:site_name（由 main.js 注入） |
| `content.js` → `content.en.meta.title` / `ogTitle`、`hero.name`、`hero.cvBody`、`contact.cvBody`、`footer.signature` | 英文页全部含名字的文案 |
| `content.js` → `content.zh.meta.title` / `ogTitle`、`hero.name`、`hero.cvBody`、`contact.cvBody`、`footer.signature` | 中文页全部含名字的文案 |
| `index.html` → `<title>`、`meta[name=author]`、`og:*`、`twitter:*`、`requestCVLink` 的 mailto 兜底 | JS 执行前的静态兜底，需与 content.js 一致 |
| `index.html` → `.monogram` 的 `AW` | 页首单字标识 |
| `public/favicon.svg` / `public/og-card.svg` | 字母与卡片上的名字 |

> 隐私约束：站点只使用化名；不写真实姓名、雇主、产品、客户、教育背景、具体日期、真人照片；联系方式只有 `mysticat2001@163.com`。`Request CV` 是 `mailto:` 邮件入口，站内不提供任何 PDF。

## 三步上线（Vercel，推荐）

```bash
# 1. 本地构建，确认 dist/ 生成且能独立打开
npm install && npm run build && npm run preview

# 2. 推送到 GitHub
git add . && git commit -m "site: academic minimal homepage" && git push origin main

# 3. 部署（Vercel CLI；vercel.json 已指定 framework / buildCommand / outputDirectory）
npm i -g vercel
vercel login
vercel --prod
```

不用 CLI 时：在 Vercel 控制台 Import 该仓库，Framework Preset 选 **Vite**，Build Command `npm run build`，Output Directory `dist`（`vercel.json` 已写好，通常会自动识别），点 Deploy。之后每次 `git push` 自动部署。

## GitHub Pages（备选）

`vite.config.js` 里 `base: './'` 让产物在 `/<repo>/` 子路径下也能正常加载；`public/.nojekyll` 会被复制到 `dist/`，避免 Jekyll 忽略资源。

```bash
npm install
npm run build
npx gh-pages -d dist          # 推送 dist/ 到 gh-pages 分支
```

然后仓库 → Settings → Pages → Source 选 `gh-pages` 分支 / `(root)`。注意点：

- 项目页地址是 `https://<user>.github.io/<repo>/`，`og:image` 用相对路径 `./og-card.svg`，无需改 `base`。
- 部分平台（微信、部分社交抓取器）不解析 SVG 作为 OG 图；如需卡片预览，把 `public/og-card.svg` 转成 `og-card.png` 并同步改 `index.html` 的 `og:image` / `twitter:image`。
- 自定义域名时在仓库放 `CNAME` 到 `public/`，让 Vite 复制进 `dist/`。

## Netlify（备选）

```bash
npm i -g netlify-cli
npm run build
ntl deploy --prod --dir=dist
```

或用 Git 集成：Build command `npm run build`，Publish directory `dist`。也可直接把 `dist/` 拖到 Netlify Drop。注意点：无需 `_redirects`（单页无客户端路由）；`base: './'` 对 Netlify 的部署预览域名同样有效。

## 验证与自查

```bash
npm run build     # 构建必须成功
npm run preview   # 打开后在 375 / 768 / 1440 三档检查：无横向滚动、无文字截断
```

- 语言切换不刷新页面，刷新后保持，`<html lang>` 在 `en` / `zh-CN` 间同步。
- demo 默认参数即渲染三张图；拖动「句子数 N / 句长上限 / 直方分箱数」每 60ms 重绘一次；固定样本文字保证同参数同图。
- 切换语言时 demo 会按当前语言的样本文字重新设定句长范围并重绘（`<html lang>` 驱动，无需刷新）。
- 颜色仅 `#FAFAF7` `#1A1A1A` `#6B6B6B` `#E3E1DC` `#8A5A3B`；字号仅 12/14/16/20/32/52；无阴影、渐变、大色块。
- 唯一 `h1`；SVG 与 canvas 带 `role` / `aria-label`；range 输入原生键盘可操作。
