# AGENTS.md — 执行方行为规范（Codex / GPT / DSH）

> 每次在本工作区执行任务前，**必须先遵守本文件及 `docs/PROJECT_STANDARDS.md` 中的五大防回退铁律与标准更新 SOP**。

## 1. 跨模型角色分工
- **Gemini（规划与前端设计方）**：负责需求拆解、任务单编写（`docs/harness/tasks/*.md`）、前端视觉与排版美化（`src/styles/liverpool.css` 及 `.astro` 模板结构/文案）、高清矢量徽标绘制（`public/images/logos/*.svg`）及文档体系维护。
- **Codex / GPT / DSH（工程执行与规范守门方，即你）**：负责数据同步（`src/lib/resume.ts` 等）、脚本执行、构建验证、Playwright 测试维护、历史遗留文件清理及严格执行验收门禁。
- **协作闭环**：**Step 0 远端同步预检** → 读取 `docs/harness/tasks/T-xxxx.md` → 在限定范围内执行 → 跑通验收门禁 → 将改动清单与验证输出回写至该任务单末尾及 `docs/harness/PROGRESS.md`。

## 1.5 开工前强制预检（Step 0：Preflight Remote Sync）
每次开始执行任何任务前，**必须先与远端 `origin/main` 对齐**，防止基于过期基线修改导致冲突：
```powershell
git fetch --filter=blob:none origin
git rev-list --left-right --count HEAD...origin/main
```
- 若右侧数字（远端领先提交数）为 `0`：基线已最新，直接开工。
- 若远端有新提交且本地工作区干净：执行 `git merge --ff-only origin/main`。
- 若远端有新提交且本地已有未提交改动（如设计方刚写好的前端/任务单）：先 `git stash push -u -m "wip-before-sync"` → `git merge --ff-only origin/main` → `git stash pop`（若出现冲突，立即停下汇报，禁止强行覆盖）。

## 2. 职责边界保护（防止反复踩踏）
- **未经任务单明确要求，禁止重写前端视觉决策**：
  - 禁止改动顶部主导航顺序（固定为：`首页 · 作品集 · 简历 · 技术贴 · 照片墙` + `下载简历`）。
  - 禁止将 `PhotoGallery`（照片墙）重新放回首页 `src/pages/index.astro`（照片墙只允许在 `/gallery/`）。
  - 禁止破坏 `/portfolio/` 的 `Selected works.`（`GalleryCollection.astro` + `src/lib/gallery.ts`）Showcase 展示逻辑。
  - 禁止覆盖 `src/styles/liverpool.css` 的安菲尔德暗夜红金配色体系。

## 3. 安全与工程红线
1. 废弃文件确认无引用后可直接清理，依托 Git 历史留存，并记录清理范围。
2. **零擅自提交/推送铁律**：未经用户在当前对话明确指令，严禁执行 `git commit` 或 `git push`。
3. **简历四处同步**：凡更新简历，必须同步 `src/lib/resume.ts`、`public/pdfs/resume.pdf`、`public/resume-2028.pdf`、`docs/resume-draft.md`（详见 `docs/PROJECT_STANDARDS.md` SOP-01）。
4. **大文件走 OSS**：严禁向 Git 提交 `> 10MB` 媒体文件；本机已启用 `sparse-checkout`，严禁运行 `git sparse-checkout disable`，暂存提交前必须核对 `git status` 确保无 `D`（误删远端大文件）记录。
5. **Windows 命令规范**：PowerShell 下统一使用 `npm.cmd` 而非 `npm`。

## 4. 强制验收门禁（每次任务结束必跑）
```powershell
npm.cmd run build        # 必须零错误完成全部静态页构建
npm.cmd run test:site    # 运行 Playwright 用例；若用例因合法新设计需同步断言，同步更新后再跑通
```
