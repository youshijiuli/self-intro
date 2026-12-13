# Deep Interview Spec: 个人网站 — 撞色几何创意站

## Metadata
- Interview ID: a1b2c3d4-e5f6-7890-abcd-ef1234567890
- Rounds: 11
- Final Ambiguity Score: 15%
- Type: greenfield
- Generated: 2026-07-19
- Threshold: 0.2 (20%)
- Threshold Source: default
- Initial Context Summarized: no
- Status: PASSED

## Clarity Breakdown
| Dimension | Score | Weight | Weighted |
|-----------|-------|--------|----------|
| Goal Clarity | 0.85 | 40% | 0.340 |
| Constraint Clarity | 0.85 | 30% | 0.255 |
| Success Criteria | 0.85 | 30% | 0.255 |
| **Total Clarity** | | | **0.850** |
| **Ambiguity** | | | **15%** |

## Topology
| Component | Status | Description | Coverage / Deferral Note |
|-----------|--------|-------------|--------------------------|
| 首页/门面 | active | 访问者第一屏，传递身份+印象，MVP 核心 | 撞色几何动效首屏，名字+身份一句话+核心链接+亮点项目 |
| 关于我 | active | 个人介绍、背景、经历、技能 | AI/数据方向背景，内容灵活填充 |
| 作品/项目展示 | active | 展示项目、代码作品、成果 | AI/数据相关项目，可后续填充 |
| 博客/内容区 | active | 写文章、分享想法 | 技术/思考内容，可后续填充 |
| 联系方式 | active | 让访客能联系到你 | 社交链接+联系方式 |

## Goal

构建一个**视觉冲击力极强的个人品牌网站**，核心目标是让每一位访问者在打开网站的 3 秒内被设计打动（"哇，好酷"）。

网站承载三重功能：
1. **个人数字名片** — 一个完全自主控制的网络身份，聚合 GitHub、博客、项目、社交等所有数字足迹
2. **技术实力展示** — 网站本身即作品，通过代码质量、大胆的视觉设计证明技术能力和审美
3. **职业/合作入口** — 面向招聘方、同行开发者和潜在客户

内容灵活可替换——重点是设计框架的冲击力，而非特定内容。

## Constraints

### 技术约束
- **前端框架**: React / Next.js（App Router）
- **部署平台**: Vercel（免费额度，自动部署）
- **开发方式**: 全手写代码，不使用低代码/无代码工具

### 设计约束
- **设计语言**: 撞色（bold color collisions）+ 几何图形（geometric patterns）+ 丰富动效（rich animations）
- **整体气质**: 大胆、有创造力，让人眼前一亮
- **色调方向**: 大胆色彩碰撞，非常规配色
- **布局风格**: 非常规网格布局，打破传统排版
- **动效要求**: 浏览过程本身就是一种体验，交互动画丰富但不干扰内容

### 内容约束
- 身份定位：AI/数据领域专业人士
- 受众：招聘方 + 技术同行 + 潜在合作客户
- 内容灵活可替换，框架优先

## Non-Goals
- 不需要用户登录/注册系统
- 不需要后台 CMS（内容通过代码管理）
- 不需要多语言支持（首期中文即可）
- 不需要评论区/社区功能
- 不需要电商/支付功能

## Acceptance Criteria
- [ ] 首页首屏在 3 秒内传递"大胆创意"的视觉冲击力
- [ ] 撞色配色方案贯穿全站，配色大胆但不刺眼
- [ ] 几何图形元素作为设计语言的核心组成部分
- [ ] 页面滚动/交互时有流畅动效（不卡顿、不干扰阅读）
- [ ] 首页包含：名字、一句话身份描述、GitHub/LinkedIn/博客等核心链接、亮点项目预览
- [ ] 支持响应式设计，移动端体验不降级
- [ ] Next.js 构建成功，Vercel 部署可用
- [ ] Lighthouse 性能评分 ≥ 80
- [ ] 所有页面（首页、关于、作品集、博客、联系）路由可用
- [ ] 网站加载完成后可以独立访问（不依赖第三方平台）

## Assumptions Exposed & Resolved
| Assumption | Challenge | Resolution |
|------------|-----------|------------|
| "个人网站必须包含所有五个板块" | Round 6 极简模式：两天只能做一个页面，做什么？ | MVP 是一个完整首页，其他页面渐进增加 |
| "需要确定具体 AI 细分方向才能设计" | Round 9 追问具体方向 | 内容灵活可替换，框架设计优先，不需要被具体内容绑死 |
| "网站可能不需要，GitHub/LinkedIn 就够了" | Round 4 反叛模式 | 确定需要：完全控制权+个性化+独立数字名片 |
| "先想好所有内容再做设计" | Round 8 本体论追问本质 | 设计先行，内容是变量，框架是核心产出 |

## Technical Context
- **Framework**: Next.js (App Router) + React
- **Styling**: Tailwind CSS 或 CSS Modules（配合自定义动画）
- **Animation**: Framer Motion 或 GSAP
- **Deployment**: Vercel (custom domain supported)
- **Repository**: GitHub
- **Content**: Markdown 文件驱动（博客/项目）或硬编码（首期）

## Design Direction Summary
```
撞色 + 几何 + 动效

- 配色：大胆对比色组合，非传统配色方案
- 几何：线条、形状、网格作为视觉骨架
- 动效：滚动触发、hover 交互、页面转场
- 排版：非对称布局，打破传统网格
- 氛围：科技感 + 艺术感 + 个性表达
```

## Ontology (Key Entities)
| Entity | Type | Fields | Relationships |
|--------|------|--------|---------------|
| 网站 | core domain | 域名, 标题, 配色方案, 动效配置 | 包含所有页面 |
| 首页 | supporting | 首屏标题, 身份描述, 核心链接, 亮点项目列表 | 网站的门面 |
| 关于页 | supporting | 姓名, 头像, 个人简介, 技能标签, 经历时间线 | 首页链接到关于页 |
| 作品集 | supporting | 项目列表（名称/描述/链接/截图/标签） | 首页引用亮点项目 |
| 博客 | supporting | 文章列表（标题/日期/摘要/标签） | 独立内容区 |
| 联系方式 | supporting | 社交链接, 邮箱, 可能的表单 | 全局导航/页脚引用 |

## Ontology Convergence
| Round | Entity Count | New | Changed | Stable | Stability Ratio |
|-------|-------------|-----|---------|--------|----------------|
| 1 | 6 | 6 | - | - | N/A |
| 2 | 6 | 0 | 0 | 6 | 100% |
| 3 | 6 | 0 | 0 | 6 | 100% |
| 4 | 6 | 0 | 0 | 6 | 100% |
| 5 | 6 | 0 | 0 | 6 | 100% |
| 6 | 6 | 0 | 0 | 6 | 100% |
| 7 | 6 | 0 | 0 | 6 | 100% |
| 8 | 6 | 0 | 0 | 6 | 100% |
| 9 | 6 | 0 | 0 | 6 | 100% |
| 10 | 6 | 0 | 0 | 6 | 100% |
| 11 | 6 | 0 | 0 | 6 | 100% |

> 本体论从第 1 轮起就完全收敛——6 个核心实体始终保持一致，说明用户对网站结构有清晰的直觉。

## Interview Transcript
<details>
<summary>Full Q&A (11 rounds)</summary>

### Round 0 (Topology)
**Q:** 从"个人网站"识别出 5 个候选顶层组件（首页/关于我/作品展示/博客/联系方式），是否正确？
**A:** 看起来没问题

### Round 1
**Q:** 网站主要面向谁？希望达成什么目的？
**A:** 综合以上（求职+个人品牌+自由职业/接单）
**Ambiguity:** 82% (Goal: 0.30, Constraints: 0.10, Criteria: 0.10)

### Round 2
**Q:** 主要做什么工作？核心身份是？
**A:** AI/数据相关
**Ambiguity:** 76% (Goal: 0.45, Constraints: 0.10, Criteria: 0.10)

### Round 3
**Q:** 打算怎么搭建网站？
**A:** 自己写代码
**Ambiguity:** 72% (Goal: 0.45, Constraints: 0.25, Criteria: 0.10)

### Round 4 (Contrarian)
**Q:** 网站可能根本不需要？和 GitHub/LinkedIn 比不可替代的是什么？
**A:** 完全控制和个性化 + 个人网络名片
**Ambiguity:** 62% (Goal: 0.55, Constraints: 0.25, Criteria: 0.30)

### Round 5
**Q:** 前端技术栈偏好？
**A:** React/Next.js
**Ambiguity:** 56% (Goal: 0.55, Constraints: 0.45, Criteria: 0.30)

### Round 6 (Simplifier)
**Q:** 两天只能做一个页面，必须有什么？
**A:** 一个完整首页
**Ambiguity:** 48% (Goal: 0.60, Constraints: 0.45, Criteria: 0.50)

### Round 7
**Q:** 部署在哪里？
**A:** Vercel
**Ambiguity:** 43% (Goal: 0.60, Constraints: 0.60, Criteria: 0.50)

### Round 8 (Ontologist)
**Q:** 打开网站前 3 秒希望访客什么感觉？
**A:** 大胆、有创造力
**Ambiguity:** 39% (Goal: 0.60, Constraints: 0.75, Criteria: 0.50)

### Round 9
**Q:** AI/数据领域具体做什么？
**A:** 不重要，内容可以灵活填充
**Ambiguity:** 33% (Goal: 0.75, Constraints: 0.75, Criteria: 0.50)

### Round 10
**Q:** 三个月后发给朋友，什么反应算成功？
**A:** 被设计打动（"哇这网站好酷"）
**Ambiguity:** 25% (Goal: 0.75, Constraints: 0.75, Criteria: 0.75)

### Round 11
**Q:** "大胆创意"有什么具体视觉偏好？
**A:** 撞色+几何+动效
**Ambiguity:** 15% (Goal: 0.85, Constraints: 0.85, Criteria: 0.85) ✅

</details>
