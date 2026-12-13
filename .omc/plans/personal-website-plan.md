# Implementation Plan: 个人网站 — 撞色几何创意站

## Status: pending approval ✅ (Architect: APPROVED_WITH_SUGGESTIONS | Critic: APPROVED_WITH_SUGGESTIONS | All improvements applied)

## RALPLAN-DR Summary

### Principles
1. **设计优先，代码为设计服务** — 每个技术决策都服务于视觉冲击力目标
2. **MVP 渐进，首页先行** — 先交付一个完整的惊艳首页，其他页面渐进添加
3. **内容灵活，框架固定** — 设计框架不依赖特定内容，内容可随时替换
4. **性能不妥协** — 动效必须流畅，Lighthouse ≥ 80
5. **自部署、自控制** — 不依赖第三方平台，全部代码在 GitHub + Vercel

### Decision Drivers (Top 3)
1. **视觉冲击力** — 撞色+几何+动效能否在 3 秒内让访客产生"哇"的反应
2. **开发效率** — 作为个人项目，开发周期可控，MVP 快速上线
3. **可维护性** — 后续添加内容（博客、项目）不需要重写核心代码

### Viable Options

| Option | Approach | Pros | Cons |
|--------|----------|------|------|
| A: 全自定义 CSS + Framer Motion | 手写所有样式和动画，完全自由 | 最大设计自由度，无框架约束 | 开发量大，响应式需手写 |
| B: Tailwind CSS + GSAP | 工具类快速布局 + 专业动画库 | 开发快，GSAP 动画能力强 | Tailwind 可能限制非常规布局 |
| C: CSS Modules + Framer Motion | 组件级样式隔离 + React 动画 | 设计自由度 + React 集成好 | 需要自己写更多 CSS |

**推荐：Option C** — CSS Modules + Framer Motion。撞色几何设计需要高度自定义的 CSS（非常规网格、几何元素），CSS Modules 提供隔离而不限制表现力。Framer Motion 与 React/Next.js 深度集成，适合滚动触发和页面转场动画。

---

## App Router 客户端/服务端组件架构 (关键架构决策)

Next.js 14+ App Router 默认所有组件为 **Server Components**（无浏览器 API、无 hooks、无交互状态）。Framer Motion 的所有 API（`motion.*`, `useScroll`, `useTransform`, `AnimatePresence`）全部依赖浏览器运行时，必须在 **Client Components** 中使用。

**规则**：
1. 任何导入 `framer-motion` 的文件必须在顶部声明 `'use client'`
2. `page.tsx` 文件保持为 Server Component（支持 async data fetching、metadata export），将动画逻辑推入客户端子组件
3. `layout.tsx` 保持为 Server Component；页面转场动画使用 `template.tsx`（Client Component）
4. CSS 能处理的动画不引入 Framer Motion：`:hover` + `transform` + `transition` 优先于 `motion.*`

**组件分类**：

| 组件 | 类型 | `'use client'` | 原因 |
|------|------|---------------|------|
| `layout.tsx` | Server | 否 | metadata、next/font |
| `template.tsx` | Client | 是 | `AnimatePresence` 需要浏览器 API |
| `page.tsx` (所有) | Server | 否 | 数据获取、metadata |
| `HeroSection.tsx` | Client | 是 | staggered entrance + `motion.*` |
| `FeaturedProjects.tsx` | Client | 是 | `useScroll` + `useTransform` |
| `GeometricBackground.tsx` | Client | 是 | parallax via `useScroll` |
| `Nav.tsx` | Client | 是 | `useScroll` 背景渐变 + `useState` 菜单 toggle |
| `Footer.tsx` | Server | 否 | 纯展示 |
| `PageTransition.tsx` | Client | 是 | `AnimatePresence` + `motion.div` |
| `FrozenRouter.tsx` | Client | 是 | `useContext` + `useRef` |
| `SkillTags.tsx` | Server | 否 | CSS `:hover { transform: rotate(5deg) }` 即可 |
| `Timeline.tsx` | Client | 是 | `useScroll` 驱动的线条绘制动画 |
| `ProjectCard.tsx` | Server | 否 | hover 用 CSS `::before`/`::after` + `transition`；入场动画由 wrapper 处理 |
| `PostCard.tsx` | Server | 否 | 同 ProjectCard 模式 |
| `GeometricShape.tsx` | Server | 否 | CSS 形状 + `transition`；若需 Framer Motion 动画再改为 Client |
| `ColorText.tsx` | Server | 否 | 纯 CSS |
| `AnimatedLine.tsx` | Client | 是 | draw-on-scroll 动画 |

**Framer Motion SSR 策略（渐进增强）**：
- 首屏 staggered 入场动画无法在 SSR 中正确运行：服务端渲染 `animate` 终态 → hydration 后回退到 `initial` → 重播动画 → 产生可见闪烁
- **推荐模式**：对 hero 入场动画使用 `next/dynamic` + `ssr: false` + `<Suspense>` + 静态 CSS fallback
  ```tsx
  // page.tsx (Server Component)
  import { Suspense } from 'react';
  import dynamic from 'next/dynamic';
  import HeroStatic from './HeroStatic';

  const HeroAnimated = dynamic(() => import('./HeroAnimated'), { ssr: false });

  export default function HomePage() {
    return (
      <Suspense fallback={<HeroStatic />}>
        <HeroAnimated />
      </Suspense>
    );
  }
  ```
- `HeroStatic.tsx`（Server Component）：完整 hero 内容（名字、身份描述、链接），所有设计 token 生效，无动画
- `HeroAnimated.tsx`（Client Component，`'use client'`）：相同内容 + Framer Motion staggered entrance
- 此模式作为可复用约定推广至所有带入场动画的组件（FeaturedProjects、Timeline 等）
- 注意：大多数生产级 Framer Motion + Next.js 站点不实现此模式，hydration flash 在现代硬件上通常不可感知（80-150ms）。此优化可在 Phase 4 引入作为抛光项。

**FrozenRouter 模式（页面转场必需）**：
Next.js App Router 默认在路由切换时立即替换 DOM，中断 `AnimatePresence` 退出动画。需要用 `FrozenRouter` 冻结前一路由的 `LayoutRouterContext`：

```typescript
// src/components/layout/FrozenRouter.tsx
'use client';

import { LayoutRouterContext } from 'next/dist/shared/lib/app-router-context.shared-runtime';
import { useContext, useRef } from 'react';

export default function FrozenRouter({ children }: { children: React.ReactNode }) {
  const context = useContext(LayoutRouterContext);
  const frozen = useRef(context).current;
  if (!frozen) return <>{children}</>;
  return (
    <LayoutRouterContext.Provider value={frozen}>
      {children}
    </LayoutRouterContext.Provider>
  );
}
```

在 `template.tsx` 中的使用：
```tsx
<AnimatePresence mode="wait" initial={false}>
  <motion.div key={pathname} ... style={{ minHeight: '100dvh' }}>
    <FrozenRouter>{children}</FrozenRouter>
  </motion.div>
</AnimatePresence>
```

---

## Requirements Summary

构建一个 React/Next.js 个人品牌网站，核心设计语言为**撞色+几何+动效**。目标是让每位访客在打开网站 3 秒内被视觉设计打动。网站包含 5 个页面（首页、关于、作品集、博客、联系方式），MVP 聚焦首页。

- **Framework**: Next.js 14+ (App Router)
- **Styling**: CSS Modules
- **Animation**: Framer Motion
- **Deployment**: Vercel
- **Fonts**: Clash Display (headings) + DM Sans (body), Google Fonts 免费

## Acceptance Criteria

### 视觉
- [ ] 首页首屏在 3 秒内传递"大胆创意"的视觉冲击力
- [ ] 撞色配色方案贯穿全站，配色大胆但不刺眼
- [ ] 几何图形元素作为设计语言的核心组成部分
- [ ] 页面滚动/交互时有流畅动效（不卡顿、不干扰阅读）

### 内容
- [ ] 首页包含：名字、一句话身份描述、GitHub/LinkedIn/博客等核心链接、亮点项目预览
- [ ] 所有页面（首页、关于、作品集、博客、联系）路由可用
- [ ] 内容数据结构化，后续填充无需改代码

### 技术
- [ ] Next.js 构建成功，Vercel 部署可用
- [ ] Lighthouse 性能评分 ≥ 80
- [ ] 支持响应式设计，移动端体验不降级
- [ ] 网站加载完成后可以独立访问（不依赖第三方平台）

---

## Implementation Steps

### Phase 1: 项目骨架与设计系统 (估算: 2-3h)

#### Step 1.1: 初始化 Next.js 项目
- 文件: `package.json`, `tsconfig.json`, `next.config.js`
- 使用 `create-next-app` 初始化，App Router，TypeScript
- 安装依赖: `framer-motion`, `@vercel/analytics`
- 配置路径别名 `@/`

#### Step 1.2: 建立设计 Token 系统
- 文件: `src/styles/tokens.css`
- 定义 CSS 自定义属性：
  - 撞色配色方案（主色、对比色、强调色、背景色）
  - 排版层级（hero / heading / body / caption）
  - 间距比例（基于 4px 或 8px 网格）
  - 动效时长（fast: 150ms, normal: 300ms, slow: 600ms, reveal: 800ms）
  - 缓动曲线（ease-out-expo, ease-in-out-circ 等）
- 定义几何元素参数（边框粗细、对角线角度、圆形/多边形尺寸范围）

#### Step 1.3: 建立全局样式基础
- 文件: `src/styles/global.css`, `src/styles/reset.css`
- CSS Reset + 全局排版设置
- 字体加载策略（next/font）
- `font-display: swap`
- 暗色/亮色基础背景色

#### Step 1.4: 创建布局脚手架
- 文件: `src/app/layout.tsx`
- 根布局：metadata、字体加载、全局样式导入
- 文件: `src/components/layout/Nav.tsx`, `src/components/layout/Footer.tsx`
- 导航栏（固定或浮动，logo + 页面链接）
- 页脚（社交链接 + 版权）

#### Step 1.5: Next.js 配置与静态资源
- 文件: `next.config.js`（或 `next.config.mjs`）
  - 路径别名 `@/` 指向 `src/`
  - `images.remotePatterns`：如需外部图片（GitHub avatar 等），配置允许域名
  - 安全 headers：CSP, HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy
- 文件: `.env.example` — 注明"无需环境变量，所有配置在代码中"（或列出实际需要的变量）
- 文件: `public/favicon.ico`, `public/icon.svg`, `public/apple-touch-icon.png`
- 目录: `public/images/projects/` — 项目截图（WebP，通过 `next/image` 引用）
- 目录: `public/images/og/` — Open Graph 社交卡片（1200x630px）

#### Step 1.6: 错误/加载/404 基础设施
- 文件: `src/app/not-found.tsx` — 自定义 404（Client Component，`'use client'`；几何元素装饰，保持设计一致性）
- 文件: `src/app/error.tsx` — 全局错误边界（Client Component，`'use client'`；错误消息 + 重试按钮）
- 文件: `src/app/loading.tsx` — 全局加载骨架屏
- 博客路由按需添加 `src/app/blog/[slug]/loading.tsx`

#### Step 1.7: 无障碍与色彩验证
- 验证 oklch 配色组合的 WCAG AA 对比度（文本 ≥ 4.5:1，大文本 ≥ 3:1）
- 确保 `prefers-reduced-motion` 在 `src/lib/animation.ts` 中有对应的 `useReducedMotion()` hook
- oklch 后备策略：在每个使用 oklch 的声明前添加 sRGB fallback（如 `color: #ff6b4a; color: oklch(65% 0.24 30);`）

### Phase 2: 首页 MVP — 撞色几何动效首屏 (估算: 5-7h)

#### Step 2.1: 首页 Hero Section
- 文件: `src/app/page.tsx`（Server Component）
- 文件: `src/components/home/HeroSection.tsx`（Client Component，`'use client'`）
- 文件: `src/components/home/HeroSection.module.css`
- 文件: `src/components/home/GeometricBackground.tsx`（Client Component，`'use client'`）
- 非对称布局，打破传统居中排版
- 大号几何图形作为背景装饰元素（CSS 绘制的多边形、线条、网格）
- 名字用超大几何感字体
- 一句话身份描述（AI/数据方向）
- 核心社交链接（GitHub、LinkedIn、博客、Email）— 以图标+撞色 hover 呈现
- 滚动指示器（几何箭头或脉冲动画）

#### Step 2.2: 首页项目亮点预览
- 文件: `src/components/home/FeaturedProjects.tsx`
- 文件: `src/components/home/FeaturedProjects.module.css`
- 2-3 个亮点项目卡片
- 非均匀网格布局（bento 风格或错位排列）
- 每个卡片：标题 + 标签 + 简述 + 链接
- hover 时几何边框动画（使用 CSS `transform: rotate()` + `scale()` 在独立 compositor 层；伪元素 `::before`/`::after` + `transition: transform 0.3s` 处理旋转边框和线条延展）
- 响应式：桌面非均匀网格 → 平板 2 列 → 手机单列

#### Step 2.3: 首页动效编排
- 文件: `src/components/home/HomeAnimations.ts`（或内联 variants）
- 文件: `src/lib/animation.ts` — 共享动画 variants（fadeInUp, staggerContainer 等）、缓动曲线常量、`useReducedMotion()` hook
- 首屏入场动画序列：
  - 几何图形从画面外滑入/旋转进入（stagger: 100ms）
  - 文字逐行淡入上移
  - 链接图标逐个弹入
- 滚动触发动画（useScroll + useTransform）：
  - 项目卡片从底部淡入
  - 背景几何元素视差移动
  - 导航栏背景色渐变（从透明到半透明）
- **设计迭代预算 (~2h)**：创建 3 组不同 geometric 构图 + 色彩 accent 分布的 hero variant，并排对比后选择视觉冲击力最强的一组。撞色+几何的组合需要实验——当前 60/25/15 比例规则和 geometric scale 系统提供了受控的设计空间，但最佳组合仍需要视觉对比确认。

#### Step 2.4: 首页响应式适配
- 移动端（< 768px）：
  - 几何元素缩小/简化（保留视觉冲击但不过度）
  - 文字尺寸适配
  - 触摸友好的链接点击区域（≥ 44px）
- 平板（768-1024px）：保持非对称布局，调整间距
- 桌面（> 1024px）：完整几何+动效体验

### Phase 3: 辅助页面 (估算: 6-8h)

#### Step 3.1: 关于我页面
- 文件: `src/app/about/page.tsx`
- 文件: `src/components/about/AboutSection.tsx`, `AboutSection.module.css`
- 照片/头像区（几何形状裁剪：六边形或菱形）
- 个人简介区（撞色高亮关键词）
- 技能标签云（几何形状标签，hover 旋转）
- 经历时间线（用几何线条连接，非传统竖线）

#### Step 3.2: 作品集页面
- 文件: `src/app/portfolio/page.tsx`
- 文件: `src/components/portfolio/ProjectGrid.tsx`, `ProjectCard.tsx`
- 项目网格（bento 或 masonry 布局）
- 项目卡片：截图、标题、标签、简述、链接
- 筛选/分类（可选，通过标签点击）
- 每个卡片进入视口时的交错动画

#### Step 3.3: 博客内容管线
- 文件: `src/app/blog/page.tsx`（Server Component — 调用 `getAllPosts()` 生成列表）
- 文件: `src/app/blog/[slug]/page.tsx`（Server Component — 调用 `getPostBySlug()` 渲染单篇）
- 文件: `src/app/blog/[slug]/loading.tsx`（Suspense fallback）
- 文件: `src/lib/blog.ts` — 博客内容管线：
  - **源数据**：`src/content/blog/*.md`（frontmatter: title/date/summary/tags）
  - **解析库**：`gray-matter`（YAML frontmatter）+ `remark` + `remark-html`（Markdown → HTML）
  - **代码高亮**：`rehype-pretty-code`（remark pipeline plugin，主题匹配 oklch 配色）
  - **标题锚点**：`rehype-slug`
  - **备选方案**：如需在 Markdown 中嵌入 React 组件（GeometricShape 等），升级为 `next-mdx-remote`
  - `getAllPosts(): BlogPost[]` — glob 读取所有 .md，解析 frontmatter，按日期倒序
  - `getPostBySlug(slug: string): BlogPost` — 单篇读取 + Markdown → HTML 渲染
  - **静态生成**：`generateStaticParams()` 在 `[slug]/page.tsx` 中预渲染所有已有文章
- `generateMetadata()` 在 `[slug]/page.tsx` 中根据 frontmatter 动态生成 title/description
- 博客列表页：文章卡片（日期、标题、摘要、标签），几何装饰分隔线
- 博客详情页：Markdown 渲染 → HTML，代码块 rehype-pretty-code 主题匹配 oklch 配色

#### Step 3.4: 联系方式页面
- 文件: `src/app/contact/page.tsx`
- 社交链接大图标列表（撞色 hover 动效）
- 邮箱展示（可选：简单的联系表单）
- 页脚也包含联系方式入口

### Phase 4: 全局动效与打磨 (估算: 2-3h)

#### Step 4.1: 页面转场动画
- 文件: `src/components/layout/FrozenRouter.tsx`（Client Component — 冻结路由上下文，保证退出动画完整播放；使用 `LayoutRouterContext` from `next/dist/shared/lib/app-router-context.shared-runtime`）
- 文件: `src/components/layout/PageTransition.tsx`（Client Component — `<AnimatePresence mode="wait" initial={false}>` + `<motion.div>` 入场/退出 variants）
- 文件: `src/app/template.tsx`（Client Component，`'use client'`）— 三者配合：
  - `template.tsx` 在每次路由切换时重新挂载（layout.tsx 持久化，不适合动画）
  - 内部调用 `<PageTransition>` 包裹 `<FrozenRouter>{children}</FrozenRouter>`
  - 结构：`template.tsx`(挂载/卸载时机) → `PageTransition.tsx`(AnimatePresence + variants) → `FrozenRouter.tsx`(冻结旧路由 context)
  - 三者缺一不可——`template.tsx` 单独使用无动画；`PageTransition.tsx` 在 layout.tsx 中使用不会重新挂载；不加 `FrozenRouter` 则退出动画被 App Router 立即丢弃
- 使用 `usePathname()` 返回值作为 `<motion.div>` 的 `key`
- 设置 `style={{ minHeight: '100dvh' }}` 预留高度防止 CLS
- 页面切换时的几何过渡效果（滑入/淡入/几何图形碎片过渡）

#### Step 4.2: 全局交互细节
- 导航 hover 效果（下划线几何延展）
- 链接 hover 撞色变化
- 按钮/CTA hover 几何边框动画
- 滚动进度指示器（几何形状）
- 自定义光标或光标跟随效果（可选；如启用，必须 `@media (pointer: fine)` 限制为桌面端鼠标设备，且 `prefers-reduced-motion` 时禁用；移动端不展示）

#### Step 4.3: 性能优化
- 图片优化（next/image, WebP 格式）
- Framer Motion `layout` 动画谨慎使用（优先用 transform + opacity，compositor-only 属性）
- CSS 动画优先于 JS 动画用于简单过渡（`transition` + `@keyframes` 不经过 JS 线程）
- 动效使用 `will-change` 精准标记，使用后移除（避免内存膨胀）
- 非首屏动效使用 `next/dynamic` 懒加载（`ssr: false`，带 children passthrough fallback）
- **性能预算**：Framer Motion bundle ≤ 55KB gzipped，总首屏 JS ≤ 150KB gzipped，LCP ≤ 2.5s，总阻塞时间 ≤ 200ms
- **降级策略**（若 Lighthouse mobile Performance < 80）：1) 先移除 `layout` 动画 → 2) 减少 parallax 层数 → 3) 将 Framer Motion 动态导入 `ssr: false`
- Lighthouse 审计 → 确保 **mobile** Performance ≥ 80
- 注意：800ms 的 `--duration-reveal` token 会消耗 LCP budget；hero 入场序列总时长应 ≤ 600ms
- 可选优化（Phase 4 引入）：对 hero 入场动画使用 `next/dynamic` + `ssr: false` + `<Suspense>` + static CSS fallback 消除冷加载 hydration flash

### Phase 5: 部署与上线 (估算: 1h)

#### Step 5.1: Vercel 部署配置
- 文件: `vercel.json`（如有特殊配置需求）
- GitHub 仓库连接 Vercel
- 自动部署（push → build → deploy）
- 自定义域名配置（如用户有域名）
- `@vercel/analytics` 默认已注入，无需额外配置
- `@vercel/speed-insights` 可选添加（真实用户 Core Web Vitals 监控，建议安装）
- 注意：Vercel Analytics 使用 privacy-friendly aggregate data，不使用 personal tracking cookies，无需 cookie consent banner

#### Step 5.2: SEO 与 Meta 配置
- 文件: `src/app/layout.tsx`（全局 metadata：`title.template`, `description`, `openGraph`, `metadataBase`）
- 文件: `src/app/sitemap.ts` — 使用 `MetadataRoute.Sitemap`，动态包含 `/`, `/about`, `/portfolio`, `/contact` 静态路由 + 从 `getAllPosts()` 读取的 `/blog/[slug]` 动态路由
- 文件: `src/app/robots.ts` — `Rules: { allow: '/', disallow: [] }`, `Sitemap: 'https://<domain>/sitemap.xml'`
- 每页独立 `generateMetadata()`：blog `[slug]` 从 frontmatter 取 title/description；其他页面在各自 `page.tsx` export metadata
- Open Graph 图片（`public/images/og/default.webp` — 几何风格社交卡片，1200x630px）

#### Step 5.3: 上线验证
- 所有路由可访问
- 响应式各断点验证
- Lighthouse 评分截图
- 动效在各浏览器测试

---

## Data Model

```typescript
// src/lib/types.ts

interface Project {
  id: string;
  title: string;
  description: string;
  tags: string[];
  imageUrl: string;
  liveUrl?: string;
  githubUrl?: string;
  featured: boolean;
  date: string;
}

interface BlogPost {
  slug: string;
  title: string;
  date: string;
  summary: string;
  tags: string[];
  content: string; // Markdown
  readingTime: number;
}

interface SocialLink {
  platform: 'github' | 'linkedin' | 'twitter' | 'email' | 'bluesky' | 'wechat' | string;
  url: string;
  label: string;
  icon: string;         // icon component name
}
// 图标推荐使用 lucide-react（tree-shakeable, MIT license）

interface SiteConfig {
  name: string;
  title: string;        // one-line identity
  description: string;
  url: string;
  socialLinks: SocialLink[];
  featuredProjects: string[]; // project ids
}
```

## File Structure

```
src/
├── app/
│   ├── layout.tsx              # 根布局
│   ├── template.tsx            # 页面转场动画
│   ├── page.tsx                # 首页
│   ├── sitemap.ts
│   ├── robots.ts
│   ├── about/
│   │   └── page.tsx
│   ├── portfolio/
│   │   └── page.tsx
│   ├── blog/
│   │   ├── page.tsx
│   │   └── [slug]/
│   │       └── page.tsx
│   └── contact/
│       └── page.tsx
├── components/
│   ├── home/
│   │   ├── HeroSection.tsx
│   │   ├── HeroSection.module.css
│   │   ├── FeaturedProjects.tsx
│   │   ├── FeaturedProjects.module.css
│   │   └── GeometricBackground.tsx
│   ├── layout/
│   │   ├── Nav.tsx
│   │   ├── Nav.module.css
│   │   ├── Footer.tsx
│   │   ├── Footer.module.css
│   │   └── PageTransition.tsx
│   ├── about/
│   │   ├── AboutSection.tsx
│   │   ├── SkillTags.tsx
│   │   └── Timeline.tsx
│   ├── portfolio/
│   │   ├── ProjectGrid.tsx
│   │   └── ProjectCard.tsx
│   ├── blog/
│   │   ├── PostList.tsx
│   │   └── PostCard.tsx
│   └── ui/
│       ├── GeometricShape.tsx    # 可复用的几何图形组件
│       ├── ColorText.tsx         # 撞色文字组件
│       └── AnimatedLine.tsx      # 动画线条
├── lib/
│   ├── types.ts
│   ├── config.ts                # siteConfig 数据
│   ├── projects.ts              # 项目数据
│   ├── blog.ts                  # Markdown 解析
│   └── animation.ts             # 共享动画 variants
├── styles/
│   ├── tokens.css               # 设计 token
│   ├── global.css
│   ├── reset.css
│   └── typography.css
└── content/                     # 内容目录
    ├── projects.json
    └── blog/
        └── *.md
```

public/
├── favicon.ico
├── icon.svg
├── apple-touch-icon.png
└── images/
    ├── projects/
    │   └── *.webp              # 项目截图（next/image 引用 /images/projects/xxx.webp）
    └── og/
        └── default.webp         # Open Graph 社交卡片（1200x630px）

## Risks and Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| 撞色配色过于刺眼 | 用户体验差 | 60/25/15 面积比例规则（橙/青/品红）防止高饱和度色同等面积竞争；oklch 色彩空间控制感知亮度 |
| 字体选择缺乏个性 | "大胆创意"目标失败 | 使用 Clash Display（900 weight）提供 display 尺寸冲击力；DM Sans body 保持几何感但比 Inter 更具个性 |
| 非对称 bento 读作混乱 | 布局意图丢失 | 卡牌权重规则（1x2+1x1+1x1）建立预测性骨架；几何背景元素提供视觉锚线 |
| Framer Motion 性能问题 | Lighthouse < 80 | 优先 CSS 动画处理简单过渡，Framer Motion 仅用于复杂编排；非首屏动效懒加载 |
| 几何布局在移动端破碎 | 响应式失效 | 移动端简化几何元素数量和尺寸，保留氛围但减少复杂度；移动端保留 scale 差异以维持层级 |
| 内容缺失导致页面空荡 | 第一印象差 | 使用占位内容，强调框架而非内容；bento 权重规则确保视觉密度均匀 |
| 过度设计导致加载慢 | 首屏渲染慢 | 几何图形用 CSS 绘制（非图片），动效首屏优先，非关键动画延迟加载 |

---

## Pre-Mortem: 假设计划完全按设计执行但结果失败

以下 5 个失败场景用于压力测试计划中的关键假设：

### Failure Scenario 1: "撞色读作混乱而非大胆"
60/25/15 比例规则被执行，但最终视觉被用户测试否定为"过于花哨"或"廉价"。色彩感知高度主观——同样的 oklch 值在 sRGB vs DCI-P3 显示器、低亮度 vs 高亮度环境中感知差异显著。
- **缓解**：Phase 2 内建设计迭代（3 variant 对比）；oklch 后备策略覆盖不支持场景

### Failure Scenario 2: "Mobile Lighthouse = 67 — 动画成本过高"
700ms hero 入场序列 + parallax 几何元素 + 页面转场 + hover 动画全部加载后 JS bundle 阻塞主线程。Framer Motion 55KB gzipped + 自定义动画逻辑超出 mobile 设备预算。
- **缓解**：性能预算已具体化（JS ≤ 150KB gzipped, LCP ≤ 2.5s）；hero 入场 ≤ 600ms；降级优先级已定义

### Failure Scenario 3: "页面转场不工作 — 退出动画从未播放"
实现 `template.tsx` + `AnimatePresence` 后点击导航链接，旧页面立即消失（无退出动画），新页面直接出现。
- **缓解**：FrozenRouter 模式已作为必需实现文档化；App Router 默认行为是立即丢弃旧路由 DOM

### Failure Scenario 4: "Bento 网格在 600px 视口破裂"
768px 断点的非对称网格在 600px 平板竖屏模式下只有部分渲染——media query 使用 `min-width: 768px`，600px 不匹配桌面规则也不匹配移动规则。
- **缓解**：在 600px 添加中间断点，折叠为 2 列；验证步骤已扩展到 375/600/768/1024/1440

### Failure Scenario 5: "FOUA — Hero 动画 hydration flash 破坏 3 秒目标"
SSR HTML 以 `animate` 终态渲染 hero → 用户看到完整内容 ~200ms → hydration 后 Framer Motion 回退到 `initial` 起始位置 → 重新播放动画。用户看到两个闪烁状态，视觉冲击力在 3 秒内崩溃。
- **缓解**：`next/dynamic` + `ssr: false` + `<Suspense>` + static CSS fallback 模式已文档化为可选优化（Phase 4）；现代硬件上 hydration 通常在 80-150ms 内完成，flash 不可感知

## Verification Steps

1. `npm run build` — Next.js 构建无报错
2. `npm run dev` — 本地开发服务器启动正常
3. 访问 `/`, `/about`, `/portfolio`, `/blog`, `/contact` — 所有路由 200
4. Chrome DevTools → Lighthouse — Performance ≥ 80
5. 移动端模拟器（375px / 600px / 768px / 1024px / 1440px）— 各断点无布局破裂
6. 动效流畅度检查 — 无 jank，帧率 ≥ 30fps
7. Vercel 预览部署 — 线上版本与本地一致
8. `npx @axe-core/cli http://localhost:3000` 或 axe DevTools 浏览器扩展 — 无障碍基础检查通过（关键页面：首页、博客详情页、联系页）

---

## Expanded Test Plan

### Unit Tests
- **Animation variants** (`src/lib/animation.ts`)：variant 对象结构正确（`hidden`/`visible`/`exit` keys），duration 在合理范围
- **Blog parsing** (`src/lib/blog.ts`)：`getAllPosts()` 按日期倒序；`getPostBySlug()` 正确解析 frontmatter + Markdown；空 content 目录不崩溃
- **Data validation**：`src/lib/config.ts` 通过 TypeScript 编译时检查
- **Color tokens**：`src/styles/tokens.css` 中每个 oklch 值语法有效（L 值带 `%`，无 `deg` 后缀）

### Integration Tests
- **路由 SSR 渲染**：所有页面路由（`/, /about, /portfolio, /blog, /contact`）在 `npm run build` 时无错误生成静态 HTML
- **响应式断点**：375px / 600px / 768px / 1024px / 1440px 宽度的 Playwright 截图 — 无水平溢出，无元素重叠，bento 网格正确折叠
- **Blog 管线**：测试 .md 文件添加到 `src/content/blog/` 后 `generateStaticParams` 正确识别 slug；详情页正确渲染 frontmatter + HTML

### E2E Tests
- **Lighthouse audit**：`npx lighthouse http://localhost:3000 --preset=desktop` 和 `--preset=mobile` — Performance ≥ 80 (mobile)，Best Practices ≥ 90
- **导航流**：首页 → About → Portfolio → Blog → Blog post → Contact → 首页 — 每次导航无白屏，转场动画播放无 jank
- **移动端交互**：375px 视口，触摸所有导航链接和项目卡片 — 无意外行为，链接可点击（≥ 44px touch target）

### Observability
- **Vercel Analytics**：部署后验证 dashboard 收到 page views 和 Web Vitals 数据
- **Vercel Speed Insights**（如安装）：验证 LCP/CLS/INP 真实用户数据在可接受范围

---

## Expanded Test Plan

### Unit Tests
- **Animation variants** (`src/lib/animation.ts`)：variant 对象结构正确（`hidden`/`visible`/`exit` keys），duration 在合理范围
- **Blog parsing** (`src/lib/blog.ts`)：`getAllPosts()` 按日期倒序；`getPostBySlug()` 正确解析 frontmatter + Markdown；空 content 目录不崩溃
- **Data validation**：`src/lib/config.ts` 通过 TypeScript 编译时检查
- **Color tokens**：`src/styles/tokens.css` 中每个 oklch 值语法有效（L 值带 `%`，无 `deg` 后缀）

### Integration Tests
- **路由 SSR 渲染**：所有页面路由（`/, /about, /portfolio, /blog, /contact`）在 `npm run build` 时无错误生成静态 HTML
- **响应式断点**：375px / 600px / 768px / 1024px / 1440px 宽度的 Playwright 截图 — 无水平溢出，无元素重叠，bento 网格正确折叠
- **Blog 管线**：测试 .md 文件添加到 `src/content/blog/` 后 `generateStaticParams` 正确识别 slug；详情页正确渲染 frontmatter + HTML

### E2E Tests
- **Lighthouse audit**：`npx lighthouse http://localhost:3000 --preset=desktop` 和 `--preset=mobile` — Performance ≥ 80 (mobile)，Best Practices ≥ 90
- **导航流**：首页 → About → Portfolio → Blog → Blog post → Contact → 首页 — 每次导航无白屏，转场动画播放无 jank
- **移动端交互**：375px 视口，触摸所有导航链接和项目卡片 — 无意外行为，链接可点击（≥ 44px touch target）

### Observability
- **Vercel Analytics**：部署后验证 dashboard 收到 page views 和 Web Vitals 数据
- **Vercel Speed Insights**（如安装）：验证 LCP/CLS/INP 真实用户数据在可接受范围

## Design Token References

### 推荐配色方向（撞色方案）
```
--color-bg:           oklch(12% 0.02 260);     /* 深色背景 */
--color-surface:      oklch(18% 0.02 260);     /* 卡片/区块 */
--color-surface-raised: oklch(25% 0.01 260);   /* 高一层级表面（hover/浮层） */
--color-primary:      oklch(65% 0.24 30);      /* 暖橙/珊瑚撞色 — 主视觉色 */
--color-contrast:     oklch(72% 0.18 180);     /* 青色对比 — 交互态/几何线条 */
--color-accent:       oklch(78% 0.22 340);     /* 品红点缀 — 惊喜瞬间 */
--color-text:         oklch(92% 0 0);          /* 浅色文本 */
--color-muted:        oklch(60% 0.02 260);     /* 次要文本 */
```

**配色使用比例规则（60/25/15）**：
三个高饱和度色（橙/青/品红）不能以同等面积共存，否则会产生"小丑调色板"效应——人眼无法建立层级，感知为噪音。

| 颜色 | 占比 | 用途 |
|------|------|------|
| 暖橙 primary | ~60% | CTA、section 高亮、主标题强调、主几何图形 |
| 青色 contrast | ~25% | hover/active 交互态、链接下划线、代码高亮、几何装饰线条 |
| 品红 accent | ~15% | 惊喜瞬间：hover 转场、单一装饰形状、罕见强调 |

**图层深度**：`--color-surface-raised` 提供 bg 与 surface 之间的中间层级。没有它，每个非背景表面都只能使用高饱和度颜色或近黑色，缺少层次过渡。

### 字体建议
- 标题: Clash Display (Google Fonts, 免费) — 建筑感几何字体，900 weight 在 display 尺寸下提供"3秒视觉冲击力"。替代 Space Grotesk，后者在 120px+ 尺寸下过于中性，缺乏戏剧性。
- 正文: DM Sans (几何感人文无衬线，Google Fonts) — 保留几何 DNA 但比 Inter 更具个性。Inter 被排除：作为 2026 年最泛用的字体，它传递"功能产品"而非"创意表达"的信号。
- 等宽: JetBrains Mono (代码块)
- 向后备选: 若 Clash Display 加载失败 → Outfit (同样免费，几何感，比 Space Grotesk 更大胆)

---

### 几何元素尺度系统
CSS 绘制的几何元素需要在多个尺度上操作才能形成设计语言（而非零散装饰）。每个可视区域至少包含一个 large 级元素。

| 级别 | 尺寸范围 | 用途 | 示例 |
|------|---------|------|------|
| small | 40-80px | 装饰标点、列表标记、标签背景 | 小菱形 bullet、代码块角标 |
| medium | 120-200px | section 锚点、卡片装饰、hover 扩展 | 项目卡片角部旋转方块 |
| large | 300-600px | hero 定义性形状、视口出血元素 | 500px 旋转圆角方块，边缘超出视口 |

**动画能力**：CSS 几何优于图片/位图——`clip-path`、`transform`、`opacity` 均可 GPU 加速动画化。PNG 的形状是固定的。

### Bento 网格权重规则
非对称 bento 布局需要内容层级来支撑权重差异，否则会被读作随机分布。

```
Hero 项目卡片：2x1 网格单元（最大视觉权重）
次要项目卡片 A：1x1 网格单元
次要项目卡片 B：1x1 网格单元
```

桌面端：1 个 2x1 + 2 个 1x1 构成不对称 T 形布局。
平板端（768-1024px）：2 列自适应。
移动端（< 768px）：单列堆叠，但通过 scale 差异（主卡片稍大）保留层级。

---

## ADR (Architecture Decision Record)

### Decision
使用 **Next.js 14+ App Router + CSS Modules + Framer Motion** 构建个人品牌网站，部署在 **Vercel**。设计语言为撞色+几何+动效，采用 Server Component 优先策略，仅在需要浏览器 API 的组件中使用 `'use client'`。

### Drivers
1. **视觉冲击力优先** — 撞色几何设计需要高度自定义 CSS，CSS Modules 提供隔离而不限制表现力
2. **开发效率** — Next.js + Vercel 提供从开发到部署的最短路径
3. **可维护性** — 内容数据结构化，Person + Project + BlogPost 接口清晰，后续填充内容无需改代码
4. **性能预算** — Lighthouse mobile ≥ 80，JS bundle ≤ 150KB gzipped，LCP ≤ 2.5s

### Alternatives Considered
| Alternative | Why Rejected |
|-------------|-------------|
| Tailwind CSS + GSAP | 非常规几何布局和撞色设计需要大量自定义 CSS；Tailwind 的 utility-first 模式在执行非对称 bento 布局和几何装饰时可能产生冗长的 class 字符串 |
| 纯静态 HTML/CSS/JS | 不支持组件化，5 页面维护成本随内容增长线性增加；缺少 Framer Motion 的动画编排能力 |
| WordPress/Webflow | 用户明确要求手写代码，追求完全控制权 |
| Astro | 适合内容站但 Framer Motion 集成不如 Next.js 原生；React Server Component 模式不在 Astro 核心设计中 |

### Why Chosen
CSS Modules + Framer Motion + Next.js App Router 是唯一同时满足"完全设计自由度 + React 动画生态 + 零配置部署"的组合。Framer Motion 的 `useScroll`/`useTransform`/`AnimatePresence` API 是滚动驱动几何动画和页面转场的核心依赖，其他动画库（GSAP、react-spring）在 React Server Component 环境中的集成复杂度更高。

### Consequences
- **正面**: 全栈 JavaScript/TypeScript 单一语言栈；Vercel 免费额度足够个人站点；Framer Motion 生态成熟
- **负面**: CSS Modules 开发速度慢于 Tailwind（需要手动命名和管理文件）；`'use client'` 边界需要显式管理；FrozenRouter 模式依赖 Next.js 内部 API (`LayoutRouterContext`)，可能在 Next.js 大版本升级时断裂
- **中性**: 需要手动维护设计 token 和 CSS 自定义属性系统

### Follow-ups
1. 监控 Next.js 版本升级对 `LayoutRouterContext` API 的影响（FrozenRouter 依赖）
2. 若 CSS Modules 开发速度成为瓶颈，考虑 Phase 2 后引入 Tailwind 作为辅助（处理布局和间距）
3. Vercel 免费额度超限时迁移到 Cloudflare Pages（需评估 Framer Motion SSR 兼容性）
4. 博客文章超过 50 篇后考虑升级为 `next-mdx-remote` 以支持 MDX 组件嵌入

---

## Changelog
- Initial draft by Planner — awaiting Architect + Critic review
- Design review applied (designer agent): 字体栈从 Space Grotesk+Inter 升级为 Clash Display+DM Sans；新增配色 60/25/15 比例规则和 surface-raised 色标；新增几何元素尺度系统；新增 bento 网格权重规则
- Consensus review applied (architect + critic + self-audit recalibration): 新增 App Router 客户端/服务端组件架构章节（'use client' 分类表、Framer Motion SSR 渐进增强策略、FrozenRouter 模式）；新增错误/加载/404 基础设施步骤（not-found/error/loading.tsx）；博客管线具体化（gray-matter + remark + rehype-pretty-code + generateStaticParams + generateMetadata）；template.tsx 与 PageTransition.tsx 关系澄清（FrozenRouter 三组件模式）；public/ 静态资源目录；SocialLink.platform 联合类型；自定义光标无障碍守卫；性能预算具体化（JS ≤ 150KB gzipped, LCP ≤ 2.5s, 降级优先级）；Pre-Mortem（5 失败场景）+ Expanded Test Plan（unit/integration/e2e/observability）；验证步骤修正（600px 断点、@axe-core/cli）；animation.ts + GeometricBackground.tsx 文档化；favicon/apple-touch-icon；next.config.js security headers；oklch 后备模式；analytics privacy 说明；设计迭代预算
- Consensus review applied (architect + critic + self-audit recalibration): 新增 App Router 客户端/服务端组件架构章节（'use client' 分类表、Framer Motion SSR 渐进增强策略、FrozenRouter 模式）；新增错误/加载/404 基础设施步骤（not-found/error/loading.tsx）；博客管线具体化（gray-matter + remark + rehype-pretty-code + generateStaticParams + generateMetadata）；template.tsx 与 PageTransition.tsx 关系澄清（FrozenRouter 三组件模式）；public/ 静态资源目录与 favicon；SocialLink.platform 联合类型；自定义光标无障碍守卫；性能预算具体化（JS ≤ 150KB gzipped, LCP ≤ 2.5s, 降级优先级）；Pre-Mortem（5 失败场景）+ Expanded Test Plan（unit/integration/e2e/observability）；验证步骤修正（600px 断点、@axe-core/cli）；animation.ts + GeometricBackground.tsx 文档化；next.config.js security headers；oklch 后备模式；Vercel Analytics privacy 说明；设计迭代预算
