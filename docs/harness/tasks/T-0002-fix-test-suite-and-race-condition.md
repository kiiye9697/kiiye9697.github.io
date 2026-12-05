# 任务单：修复测试套件缓存竞态与历史陈旧断言，全量跑通门禁

- 编号：T-0002
- 发起方：Gemini（规划与根因定位）
- 执行方：Codex / GPT / DSH
- 状态：done

## 前置检查（Step 0 · 必做）
- [x] 执行 `git fetch --filter=blob:none origin` 并检查 `git rev-list --left-right --count HEAD...origin/main`（本地含未提交改动，若为 `0 0` 直接继续）。

## 目标
根据 `T-0001` 日志已定位出的全部精确根因，修复测试套件自身的文件缓存竞态（消除 60 秒转场超时）与 4 处历史陈旧断言，完整跑通 `npm.cmd run build` 与 `npm.cmd run test:site`。

## 范围
- **可修改**：
  - `tests/site.spec.ts`
  - `tests/content-collections.spec.ts`
  - `tests/gallery.spec.ts`
  - `tests/ntc-showcase.spec.ts`
  - `tests/world-transition.spec.ts`（如需创建截图输出目录或微调等待条件）
  - `playwright.config.ts`（仅在需要改用 `npm.cmd` 或优化测试服务稳定性时调整）
  - 如 `/editor/` 页面因非 `gallery` 模式受旧 `global.css` 影响导致微小溢出或底部重叠，允许在 `src/pages/editor.astro` 为 `<BaseLayout>` 补上 `gallery` 属性或在编辑器局部容器做最小高度/间距修正（不得改动其他页面的 `liverpool.css` 视觉设计）。
- **禁止修改**：
  - 首页、作品集、简历、技术贴、照片墙的现有视觉样式与配色
  - 禁止删除仓库正式文件，禁止运行 `git sparse-checkout disable`，禁止自动 commit / push

## 已定位根因与具体修复指令

1. **修复 `world-transition.spec.ts` 连续 60s 超时（根因：`ENOENT: publish-check-*.md`）**：
   - **原因**：`tests/site.spec.ts` 末尾的 `publisher validates assets...` 用例运行 `scripts/publish-note.mjs` 触发了 `astro build`，把临时文件 `src/content/writing/publish-check-*.md` 写进了 `.astro/data-store.json`；但 `finally` 块只删除了 `.md` 文件而未同步刷新 `.astro` 存储，导致紧随其后运行的 `world-transition.spec.ts` 点击 `/writing/` 时，运行中的 `astro dev` 持续抛出 `ENOENT: no such file or directory, open '...publish-check-*.md'`（HTTP 500），使转场等待超时！
   - **修法**：在 `tests/site.spec.ts` 该用例 `finally` 块删除临时文件之后，补跑一次 `execFileSync(process.execPath, ["node_modules/astro/astro.js", "build", "--force"], { stdio: "pipe" })`（与 `content-collections.spec.ts` 第 37 行做法一致），确保 `.astro` 内容索引恢复干净；同时确认 `world-transition.spec.ts` 中截图输出目录 `path.resolve("../../outputs")` 预先 `fs.mkdir(..., { recursive: true })`。
2. **更新 `tests/content-collections.spec.ts` 文章数量陈旧断言**：
   - 第 41 行 `expect(writing).toHaveLength(29)` 为新增第 30、31 篇文章前的旧硬编码，当前 `src/content/writing/` 实有 `31` 篇，请更新为 `31`（或 `expect(writing.length).toBeGreaterThanOrEqual(31)`）。
3. **更新 `tests/gallery.spec.ts` 旧项目名与跳转断言**：
   - 第 25–26 行仍在查找旧英文名 `/SDF Baker/`。该项目现标题为 `基于SHM方法的SDF烘焙工具`（且在 `gallery.ts` 中已升格为 `.gallery-feature`，在 `/projects/` 上有指向 `/projects/sdf-baker/` 的「项目介绍 ↗」入口），请更新点击入口与详情页 `h1` 文本断言（`基于SHM方法的SDF烘焙工具`）。
   - 设计方已在 `src/styles/liverpool.css` 补充了 `<= 640px`（含 `320px` 超窄屏）导航折行样式，复测确认 `320px` 宽度无横向滚动溢出。
4. **更新 `tests/ntc-showcase.spec.ts` 卡片类名陈旧断言**：
   - 第 33 行仍在 `.gallery-study` 中查找 `NTC 材质纹理压缩与 Unity 接入`。NTC 现已位于 `/portfolio/` 的主展项 `.gallery-feature#ntc-texture-compression` 中（主封面链接 `.gallery-artwork` 的 `href` 即为 `/ntc/`），请同步更新定位器。
5. **检查并跑通 `editor` 相关用例**：
   - 单独验证 `tests/site.spec.ts` 中的 `editor image persistence...` 用例；若仍有失败，定位具体断言行并做最小修复。

## 验收清单
- [x] `npm.cmd run build` 零错误通过（KaTeX Unicode 提示为既有笔记正文历史警告，属预期非阻塞项）
- [x] `npm.cmd run test:site` **全量用例完整跑完且 0 失败**
- [x] 将完整测试通过统计（如 `X passed`）回写至本任务单末尾及 `docs/harness/PROGRESS.md`
- [x] 不自动执行 `git commit` 或 `git push`

## 回写（执行方填写）
- 改动文件：
- 验证输出：
- 遗留问题：

## 2026-12-04 · T-0002 验收通过

- 远端预检成功，HEAD 与 origin/main 相差 0 / 0。
- 修改 tests/site.spec.ts、tests/world-transition.spec.ts，发布器测试清理临时内容后强制重建 Astro 索引，并为转场截图预建目录。
- 修改 tests/content-collections.spec.ts、tests/gallery.spec.ts、tests/ntc-showcase.spec.ts，核对 31 篇文章、SDF 项目介绍入口、NTC 主展项与报告章节。
- 修改 playwright.config.ts，测试构建后启动独立静态预览。开发服务上编辑器单测通过，但在全量运行中曾停留于草稿恢复状态。
- npm.cmd run build 退出 0，50 页，16.59 秒。保留已有 KaTeX Unicode 警告。编辑器单测 1 passed。最终 npm.cmd run test:site 退出 0，29 passed (2.8m)，0 失败。包含 320px 横向溢出检查及发布器清理后的五个转场用例。
- 本轮未提交或推送。
