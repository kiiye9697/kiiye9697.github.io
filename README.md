# Kiiye9697 · 孙浩然 — 个人主页与作品集

基于 **Astro 5** 构建的技术美术 / 引擎渲染开发个人主页、作品集 Showcase 与图形学技术博客。  
线上地址：`https://www.kiiye9697.cn`（GitHub Pages 托管）

---

## 核心导航与模块

- **首页 (`/`)**：个人简介、流体涡流预渲染实验、安菲尔德 3DGS 导览、精选作品四宫格、实习与科研经历、最新技术贴。
- **作品集 Showcase (`/portfolio/`)**：主打工程与交互作品展陈（*Classic Sponza URP*、*Anfield 3DGS*、*NTC 神经纹理压缩*、*SHM SDF 烘焙*）及研究系统目录。
- **简历 (`/resume/`)**：2028 届引擎技术美术简历（与站内 `/pdfs/resume.pdf` 严格同源同步）。
- **技术贴 (`/writing/`)**：Unity URP 渲染实现、神经渲染实验报告与 GAMES 系列图形学笔记（支持 KaTeX 公式与代码高亮）。
- **照片墙 (`/gallery/`)**：实景摄影与游戏世界精选高清图像集。

---

## 快速开始（Windows PowerShell）

```powershell
# 安装依赖
npm.cmd install

# 启动本地开发预览 (http://127.0.0.1:4321)
npm.cmd run dev -- --host 127.0.0.1 --port 4321

# 生产环境静态构建 -> dist/
npm.cmd run build

# 运行 Playwright 端到端测试
npm.cmd run test:site
```

---

## 规范与维护文档索引

为保证多模型协作（Gemini 负责规划与前端视觉，Codex / GPT 负责代码执行与门禁验收）不发生回退，修改仓库前请查阅：

- **[AGENTS.md](./AGENTS.md)**：Codex / GPT / DSH 执行方行为准则与验收门禁
- **[GEMINI.md](./GEMINI.md)**：Gemini 规划与前端设计方边界规范
- **[docs/PROJECT_STANDARDS.md](./docs/PROJECT_STANDARDS.md)**：**项目总规范**（五大防回退铁律 + 简历/作品集/技术贴/照片墙标准更新 SOP + Git 稀疏检出说明）
- **[docs/architecture/DIRECTORY_STRUCTURE.md](./docs/architecture/DIRECTORY_STRUCTURE.md)**：目录职责边界与 `liverpool.css` 主题分层架构
- **[docs/MAINTENANCE.md](./docs/MAINTENANCE.md)**：维护速查索引
- **[docs/LOCAL_PUBLISH.md](./docs/LOCAL_PUBLISH.md)**：`/editor/` 本地写作导出包与阿里云 OSS 图床发布说明
