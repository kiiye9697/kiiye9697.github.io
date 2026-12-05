# 仓库目录与分层组织规范（Directory Architecture）

本仓库为 **Astro 5 静态站点**（`kiiye9697.github.io` / `www.kiiye9697.cn`），按**「前端视觉层（Gemini 负责）」**与**「数据 / 构建 / 测试 / 归档层（Codex & DSH 负责）」**清晰解耦。

---

## 1. 标准目录树与职责边界

```text
kiiye9697.github.io/
├── AGENTS.md                        # [Harness] 执行方（Codex / DSH）硬约束与验收门禁
├── GEMINI.md                        # [Harness] 设计方（Gemini）职责边界与视觉基线
├── docs/
│   ├── architecture/
│   │   └── DIRECTORY_STRUCTURE.md   # 目录组织架构与模块职责映射（本文件）
│   ├── harness/
│   │   ├── PROGRESS.md              # 跨模型迭代进度看板
│   │   └── tasks/                   # Gemini 下发给 Codex 的结构化任务单
│   │       ├── _TEMPLATE.md
│   │       └── T-0001-archive-legacy-and-verify.md
│   ├── ANFIELD_SHOWCASE.md          # 3DGS 球场漫游专项说明
│   ├── CLASSIC_SPONZA_TECH.md       # Sponza 渲染管线技术拆解文档
│   ├── LOCAL_PUBLISH.md             # 本地笔记发布流说明
│   └── MAINTENANCE.md               # 日常维护手册
├── public/
│   ├── images/
│   │   ├── logos/                   # [品牌与机构徽标统一目录]
│   │   │   ├── liverbird-icon.png   # 利物浦 Liverbird 导航/页脚标识
│   │   │   ├── liverbird-crest.png  # 利物浦完整徽章（简历页暗纹水印）
│   │   │   ├── netease-leihuo.svg   # 网易雷火工作室矢量徽标
│   │   │   ├── tencent-lightspeed.svg # 光子工作室群矢量徽标
│   │   │   ├── tencent.png          # 腾讯科技品牌标
│   │   │   ├── dlut-crest.svg       # 大连理工大学校徽矢量标
│   │   │   └── taptap-spotlight.svg # TapTap 聚光灯 GameJam 矢量标
│   │   ├── ntc/ · shm/ · renderformer/ · portfolio/
│   ├── pdfs/
│   │   ├── resume.pdf               # 最新版可下载 PDF 简历（与网页 1:1 对齐）
│   │   └── portfolio.pdf            # 作品集 PDF（Git 索引保留）
│   ├── media/                       # 首页流体模拟实验视频与海报帧
│   └── anfield/                     # 安菲尔德 3DGS WebGL 独立交互应用
├── src/
│   ├── layouts/
│   │   └── BaseLayout.astro         # 全站统一骨架、字体与主题挂载入口
│   ├── pages/
│   │   ├── index.astro              # 首页：Hero + 3DGS 导览 + 作品集精选 + 经历 + 技术贴
│   │   ├── portfolio.astro          # 作品集 Showcase 独立页（保留原 Selected works 逻辑）
│   │   ├── resume.astro             # 简历页（与 PDF 严格对齐 + 机构徽标 + 暗纹）
│   │   ├── writing.astro            # 技术贴索引页（搜索 + 课程分类过滤）
│   │   ├── writing/[slug].astro     # 技术报告详情页（LaTeX + 代码 + 交互对比图）
│   │   ├── gallery.astro            # 照片墙独立页（实景摄影与游戏世界唯一承载页）
│   │   └── projects/                # 项目完整目录与详情页
│   ├── components/
│   │   ├── SiteNav.astro            # 顶部悬浮红金毛玻璃导航栏（含 Liverbird 徽标）
│   │   ├── SiteFooter.astro         # 全站统一社论风页脚
│   │   ├── GalleryCollection.astro  # 作品集 Showcase 核心展陈组件
│   │   ├── PhotoGallery.astro       # 照片墙网格与大图灯箱（仅在 /gallery/ 调用）
│   │   └── VortexShowcase.astro     # 首页涡流碰撞交互预渲染组件
│   ├── styles/
│   │   ├── global.css               # 基础排版与通用工具类
│   │   ├── gallery.css              # 作品集 Showcase 布局结构样式
│   │   ├── echo.css                 # 暗色社论骨架变量
│   │   ├── home-editorial.css       # 首页网格与响应式断点结构
│   │   └── liverpool.css            # [核心主题层] 安菲尔德暗夜红金视觉系统（统一覆盖全站）
│   ├── lib/
│   │   ├── resume.ts                # 个人信息、经历、实验室、技能、导航与项目单一事实源
│   │   ├── gallery.ts               # 作品集 Showcase 展陈顺序配置
│   │   └── places.ts                # 照片墙图像元数据
│   └── content/
│       └── writing/*.md             # 31 篇图形学与渲染工程 Markdown 笔记
├── tests/                           # Playwright 端到端回归测试套件（Codex 维护）
└── _archive/                        # 废弃历史产物归档区（严禁直接 rm 删除）
```

---

## 2. 样式架构分层原则（CSS Layering）

为避免历史样式互相污染，前端视觉遵循**单向覆盖原则**：
1. **结构层**（`home-editorial.css`、`gallery.css`、`photo-gallery.css`）：仅负责 Grid 栅格、间距与响应式断点，尽量不耦合硬编码主题色。
2. **主题层**（`liverpool.css`，在 `BaseLayout.astro` 最末加载）：统一管理 `--kop-red`（`#d81933`）、`--kop-gold`（`#e4be74`）、`--kop-obsidian`（`#0a0809`）等设计 Token，确保首页、作品集 Showcase、简历、技术贴、照片墙五套页面视觉高度统一。
