# 任务单：历史遗留目录/旧文档归档与全站构建测试验收

- 编号：T-0001
- 发起方：Gemini（规划与设计）
- 执行方：Codex / GPT / DSH
- 状态：done（归档与构建已完成，剩余测试竞态与历史陈旧断言收口至 T-0002）

## 前置检查（Step 0 · 必做）
- [ ] 执行 `git fetch --filter=blob:none origin` 并检查 `git rev-list --left-right --count HEAD...origin/main`，确认远端是否有新提交；如有，先安全保护当前未提交的设计方修改再快进合并远端最新基线。

## 目标
先阅读 `AGENTS.md` 与 `docs/PROJECT_STANDARDS.md`。在不改动当前安菲尔德红金社论风前端视觉的前提下，将旧版 Next.js 死代码、过时引导文档与未引用低清图标统一归档至 `_archive/`，同步简历纯文本备份，并跑通生产构建与自动化测试门禁。

## 范围
- **可移动至 `_archive/`（非文档旧代码采用归档）**：
  - 旧 Next.js 遗留物：`src/app/`、`src/components/*.tsx`、`.next/`、`out/` → 移入 `_archive/legacy-nextjs/`
  - 未引用的低清 favicon 临时文件：`public/images/logos/leihuo.png`、`public/images/logos/lightspeed.png`、`public/images/logos/dlut.png` → 移入 `_archive/unused-assets/`
- **已由设计方清理完成的旧文档**（无需重复处理）：
  - 根目录 `PERSONALIZE.md`、`CONTENT_GUIDE.md`、`.codebuddy/` 已按用户指令移除；`README.md`、`docs/PROJECT_STANDARDS.md`、`docs/MAINTENANCE.md`、`docs/resume-draft.md` 已更新完毕。
- **可更新修改**：
  - `tests/*.spec.ts`（同步新导航栏与首页 `#works` 结构断言）
  - `.gitignore`（补充 `.next/`、`out/` 等忽略项）
- **禁止修改**：
  - `src/styles/liverpool.css`、`src/pages/*.astro`、`src/components/*.astro` 的视觉结构与配色
  - `public/images/logos/*.svg`、`liverbird-*.png`、`tencent.png`
  - `public/pdfs/resume.pdf`、`public/anfield/**`、`CNAME`

## 具体要求
1. **安全归档（Zero-Deletion）**：创建对应 `_archive/` 子目录并完成上述移动（注意保护 Git `sparse-checkout` 索引，不要运行 `git sparse-checkout disable`）。检查 `src/content/config.ts` 与 `src/content.config.ts` 是否重复，若有冗余旧配置文件一并归档至 `_archive/legacy-astro/`。
2. **同步简历 Markdown 备份**：按 `src/lib/resume.ts` 将 `docs/resume-draft.md` 更新为最新内容（网易雷火 CoreTechTeam3、光子工作室 TA 四组、大连理工大学 HPC 实验室、职业技能、校园项目）。
3. **构建与测试门禁**：
   - 运行 `npm.cmd run build`，确保零报错通过。
   - 检查并更新 `tests/` 中涉及旧导航或首页旧画廊选择器的断言（现导航为 `首页 · 作品集 · 简历 · 技术贴 · 照片墙`，首页精选作品区为 `#works` / `.work-card`，照片墙仅在 `/gallery/`），运行 `npm.cmd run test:site`。

## 验收清单
- [ ] 旧 Next.js `.tsx` 组件与过时文档均已移入 `_archive/`，`.codebuddy/instructions.md` 已指向最新规范
- [ ] `docs/resume-draft.md` 与 `src/lib/resume.ts` 内容一致
- [ ] `npm.cmd run build` 零错误通过
- [ ] `npm.cmd run test:site` 通过（或记录环境阻塞原因）
- [ ] 未执行自动 `git commit` / `git push`，且 `git status` 无误删远端稀疏检出文件

## 回写（执行方填写）
- 改动文件：
- 验证输出：
- 遗留问题：

### Codex 执行记录（2026-12-04）
- 远端预检：`git fetch --filter=blob:none origin` 成功，`HEAD...origin/main` 为 `0 0`，无需 stash 或合并。
- 归档：`.next/`、`out/` 移入 `_archive/legacy-nextjs/`；`leihuo.png`、`lightspeed.png`、`dlut.png` 移入 `_archive/unused-assets/`。`src/app` 和 `src/components/*.tsx` 本地不存在。`src/content/config.ts` 是兼容转出入口，保留。`.gitignore` 已含忽略项。
- 修改：`tests/content-collections.spec.ts`、`tests/gallery.spec.ts`、`tests/immersive-gallery.spec.ts`、`tests/photo-gallery.spec.ts`、`tests/site.spec.ts`、`tests/world-transition.spec.ts`；本任务记录及进度。简历备份已有设计方更新，本轮未改。
- 构建：`npm.cmd run build` 退出 0，生成 50 页；有大量 KaTeX Unicode 警告及空集合警告。
- 测试首轮：20 通过、9 失败；已更新部分过期断言，第二轮结果见后续记录。测试输出保存在 `_archive/t0001-test-output.log`。
- 原有工作区已存在 `.codebuddy/instructions.md`、`CONTENT_GUIDE.md`、`PERSONALIZE.md` 的删除状态；本轮未删除这些文件。未提交或推送。

- 复测：`npm.cmd run test:site` 未通过；已确认首页、照片墙和主题色相关用例通过，内容集合、gallery、NTC、编辑器及转场仍有失败。转场连续出现 60 秒超时后中止复测，故无完整复测统计。首轮 20 通过、9 失败；需继续排查并完整重跑，不能勾选验收通过。
