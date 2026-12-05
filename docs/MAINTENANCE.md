# 站点快速维护索引（Maintenance Quick Index）

> **重要提示**：本项目的完整架构约束、防回退铁律及全场景更新 SOP 已统一收口至 **[docs/PROJECT_STANDARDS.md](./PROJECT_STANDARDS.md)**。动手修改前请先阅读该文件与根目录 `AGENTS.md` / `GEMINI.md`。

---

## 常用文档导航

| 文档 | 用途 |
| :--- | :--- |
| **[PROJECT_STANDARDS.md](./PROJECT_STANDARDS.md)** | **总规范**：五大防回退铁律、简历/作品集/技术贴/照片墙更新 SOP、Git 稀疏检出防坑指南 |
| **[architecture/DIRECTORY_STRUCTURE.md](./architecture/DIRECTORY_STRUCTURE.md)** | 目录职责边界与 CSS 样式分层说明 |
| **[LOCAL_PUBLISH.md](./LOCAL_PUBLISH.md)** | `/editor/` 本地编辑器导出包发布与阿里云 OSS 图床脚本细则 |
| **[ANFIELD_SHOWCASE.md](./ANFIELD_SHOWCASE.md)** | 安菲尔德 3DGS 球场漫游模块说明 |
| **[CLASSIC_SPONZA_TECH.md](./CLASSIC_SPONZA_TECH.md)** | Classic Sponza URP 六大渲染特性实现说明 |
| **[harness/PROGRESS.md](./harness/PROGRESS.md)** | Gemini × Codex 跨模型协作进度看板 |
| **[harness/tasks/](./harness/tasks/)** | 下发给 Codex / DSH 的结构化执行任务单目录 |

---

## 速查命令（Windows PowerShell）

```powershell
# 1. 本地开发热更新预览
npm.cmd run dev -- --host 127.0.0.1 --port 4321

# 2. 生产静态构建门禁（必须零报错）
npm.cmd run build

# 3. Playwright 自动化回归测试
npm.cmd run test:site

# 4. 轻量同步远端最新提交（避免拉取大体积历史二进制）
git fetch --filter=blob:none origin
git merge --ff-only origin/main
```
