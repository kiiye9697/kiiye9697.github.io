# 跨模型协作进度看板（PROGRESS）

## 已完成（Gemini 前端与规划层 · 本地未提交）
- **远端同步与 PDF 对齐**：仓库已 fast-forward 至 `origin/main`（`704c2e7`），新版《孙浩然-28届技术美术.pdf》已写入 `public/pdfs/resume.pdf` 与 `public/resume-2028.pdf`，`src/lib/resume.ts` 与网页简历 1:1 完整同步（网易雷火 CoreTechTeam3、光子工作室 TA 四组、大连理工 HPC 实验室、职业技能、校园项目）。
- **品牌与高校矢量徽标体系（`public/images/logos/`）**：
  - 提取历史提交中的利物浦 `liverbird-icon.png` 与 `liverbird-crest.png`
  - 绘制高清矢量标：`netease-leihuo.svg`（网易雷火）、`tencent-lightspeed.svg`（光子工作室群）+ `tencent.png`、`dlut-crest.svg`（大连理工大学 1949 校徽）、`taptap-spotlight.svg`（TapTap 聚光灯）
- **信息架构与页面边界梳理**：
  - 导航栏规整为：`首页 · 作品集 · 简历 · 技术贴 · 照片墙` + 右侧红金渐变「下载简历」
  - 照片墙仅保留在 `/gallery/` 独立页（修正 `Gallary` 拼写）
  - `/portfolio/` 完整保留原 `Selected works.` Showcase 展示逻辑，首页新增 `01 / SELECTED WORKS` 四宫格精选导览卡片
- **全站「暗夜安菲尔德红金社论风」统一重构（`src/styles/liverpool.css`）**：
  - 压暗旧版杂乱背景网格，统一为黑曜石底色（`#0a0809`）+ 利物浦红（`#d81933`）+ 香槟暖金（`#e4be74`）聚光氛围
  - 顶部导航嵌入 Liverbird 徽章，页脚统一为 `TECHNICAL ART & RENDERING · YNWA` 社论风，去除重复入口与维基百科杂乱外链
  - 简历页加入 Liverbird 暗纹水印、双栏时间轴与矢量机构徽标；技术贴页接入暗黑红金搜索与分类筛选栏
- **目录规范与 Harness 交接**：
  - 已建立 `AGENTS.md`、`GEMINI.md`、`docs/architecture/DIRECTORY_STRUCTURE.md`
  - 已下发首个执行任务单 `docs/harness/tasks/T-0001-archive-legacy-and-verify.md`

## 待执行（交由 Codex / DSH 处理）
- [ ] 执行 `T-0001`：将旧版 Next.js 遗留文件（`src/app`、`src/components/*.tsx`、`.next`、`out`）及 3 个未引用 `.ico` 临时文件移入 `_archive/`
- [ ] 执行 `T-0001`：运行 `npm.cmd run build` 与 `npm.cmd run test:site` 完成自动化回归验证

### Codex 执行记录（2026-12-04）
- 远端预检：`git fetch --filter=blob:none origin` 成功，`HEAD...origin/main` 为 `0 0`，无需 stash 或合并。
- 归档：`.next/`、`out/` 移入 `_archive/legacy-nextjs/`；`leihuo.png`、`lightspeed.png`、`dlut.png` 移入 `_archive/unused-assets/`。`src/app` 和 `src/components/*.tsx` 本地不存在。`src/content/config.ts` 是兼容转出入口，保留。`.gitignore` 已含忽略项。
- 修改：`tests/content-collections.spec.ts`、`tests/gallery.spec.ts`、`tests/immersive-gallery.spec.ts`、`tests/photo-gallery.spec.ts`、`tests/site.spec.ts`、`tests/world-transition.spec.ts`；本任务记录及进度。简历备份已有设计方更新，本轮未改。
- 构建：`npm.cmd run build` 退出 0，生成 50 页；有大量 KaTeX Unicode 警告及空集合警告。
- 测试首轮：20 通过、9 失败；已更新部分过期断言，第二轮结果见后续记录。测试输出保存在 `_archive/t0001-test-output.log`。
- 原有工作区已存在 `.codebuddy/instructions.md`、`CONTENT_GUIDE.md`、`PERSONALIZE.md` 的删除状态；本轮未删除这些文件。未提交或推送。

- 复测：`npm.cmd run test:site` 未通过；已确认首页、照片墙和主题色相关用例通过，内容集合、gallery、NTC、编辑器及转场仍有失败。转场连续出现 60 秒超时后中止复测，故无完整复测统计。首轮 20 通过、9 失败；需继续排查并完整重跑，不能勾选验收通过。

## 2026-12-04 · T-0002 验收通过

- 远端预检成功，HEAD 与 origin/main 相差 0 / 0。
- 修改 tests/site.spec.ts、tests/world-transition.spec.ts，发布器测试清理临时内容后强制重建 Astro 索引，并为转场截图预建目录。
- 修改 tests/content-collections.spec.ts、tests/gallery.spec.ts、tests/ntc-showcase.spec.ts，核对 31 篇文章、SDF 项目介绍入口、NTC 主展项与报告章节。
- 修改 playwright.config.ts，测试构建后启动独立静态预览。开发服务上编辑器单测通过，但在全量运行中曾停留于草稿恢复状态。
- npm.cmd run build 退出 0，50 页，16.59 秒。保留已有 KaTeX Unicode 警告。编辑器单测 1 passed。最终 npm.cmd run test:site 退出 0，29 passed (2.8m)，0 失败。包含 320px 横向溢出检查及发布器清理后的五个转场用例。
- 本轮未提交或推送。

## 2026-12-05 · 新版页面验证

- 远端预检：fetch 成功，HEAD 与 origin/main 为 0 / 0。保留既有工作区改动。
- 构建：`npm.cmd run build` 成功生成 50 页，含项目、文章和照片墙；既有 KaTeX Unicode 与空集合警告仍存在。
- 归档：无源码引用的 `home-editorial.css` 和 `EchoSignal.astro` 移入 `_archive/legacy-styles/`；`echo.css` 仍被 BaseLayout 引用，保留。
- 测试适配新版首页和作品集结构、标题及页尾，保留导航、PDF、锚点、机构徽标和图片检查。测试预览改用 4322 端口，避免干扰已有 4321 服务。
- 第一轮完整复测 28 通过、1 失败：自然转场等待浏览器事件超时；同轮转场遮罩检查通过。再次完整运行 `npm.cmd run test:site` 退出 0，29 passed（7.6 分钟）；此前转场超时未复现，存在间歇性风险。

## 2026-12-05 · 个人站视觉更新

首页改用 Classic Sponza 实机图与暗部遮罩，动效尊重减少动态偏好。安菲尔德独立漫游从作品集移至页脚。学校与工作室标识分别取自[大工校徽说明](https://www.dlut.edu.cn/info/1364/35309.htm)、[光子官网导航原图](https://image.lightspeed-studios.com/byXBcPzu/index/images/logo.png)、[网易雷火官网页脚原图](https://nie.res.netease.com/comm/NIE_copyRight/images/leihuo.2.png)。实验室经历使用所属学校校徽。

首页顶部站名改为隐者留名。首次进站桌面沿用 stack.jpg，手机竖屏使用 back.jpg。冠军之日相册含 5 张 Liverpool FC 官方比赛日照片，保留 1920 × 1280 大图并另存 WebP 缩略图。原图地址见 src/lib/champions.json。固定背景与首页可暂停轮播独立。已从 public 移出带 AI 生成水印的 backgroundA.png。
主站固定背景改用 Liverpool FC 官网矢量队徽，首页合照单独轮播，使用横纵渐变蒙版柔化边缘。已核对桌面及手机截图。
