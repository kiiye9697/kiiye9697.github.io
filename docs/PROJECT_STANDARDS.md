# 项目总规范与标准更新手册（PROJECT STANDARDS & SOP）

> **唯一权威规范**：无论是由 **Gemini**（负责规划、前端视觉、文案与任务单）还是 **Codex / GPT / DSH**（负责代码落地、数据维护、构建与测试）操作本仓库，**必须以本文件与根目录 `AGENTS.md` / `GEMINI.md` 为最高准则**。旧版分散文档若与本文冲突，一律以本文为准。

---

## 一、五大防回退铁律（Anti-Regression Invariants）

历史上反复出现过导航丢失、画廊串位、简历不一、拉取卡死、样式割裂等问题。以下 5 条为**永久不可违背的铁律**：

1. **信息架构与页面职责固定**：
   - 顶部主导航固定为：**`首页 (/) · 作品集 (/portfolio/) · 简历 (/resume/) · 技术贴 (/writing/) · 照片墙 (/gallery/)`** + 右侧 **「下载简历」**。
   - **照片墙（`PhotoGallery`）严禁出现在首页**，永远只保留在 `/gallery/` 独立页面。
   - **作品集页（`/portfolio/`）保留 `Selected works.`（`GalleryCollection.astro` + `src/lib/gallery.ts`）Showcase 展陈逻辑**，不得退化为普通文字列表或空白占位框。
2. **简历「四处同源」同步铁律**：
   - 每次更新简历，必须同时保证以下四处完全一致，绝不允许只改网页不换 PDF（或只换 PDF 不改网页）：
     1. 网页数据源：`src/lib/resume.ts`（`experiences`、`lab`、`education`、`resumeSkills`、`campusProjects`）
     2. 站内主下载文件：`public/pdfs/resume.pdf`
     3. 备用直链文件：`public/resume-2028.pdf`
     4. 纯文本备份：`docs/resume-draft.md`
   - 凡简历中出现的知名企业、工作室、高校、赛事，必须在 `public/images/logos/` 下配备高清矢量 `.svg` 或透明高清徽标，严禁使用模糊的 `favicon.ico` 充数。
3. **视觉母题单一出口铁律**：
   - 全站统一采用 **「暗夜安菲尔德红金社论风（Anfield Night Editorial）」**：深黑曜石底（`#0a0809`）+ 利物浦红（`#d81933`）+ 香槟暖金（`#e4be74`）+ 暖白正文（`#f4efe6`）。
   - 所有跨页主题色与组件美化统一收敛在 **`src/styles/liverpool.css`**（在 `BaseLayout.astro` 最末加载），所有一级页面统一传入 `<BaseLayout gallery ...>`。禁止在新组件中硬编码早期的刺眼荧光绿（`#b5f36a`）或旧版大面积暗酒红底板。
4. **大体积媒体走 OSS CDN 铁律（严禁塞爆 Git）**：
   - 严禁将 `> 10MB` 的视频、压缩包、3DGS `.ksplat`、高清原图集直接提交进 Git 仓库。
   - 大体积展示资源一律上传至阿里云 OSS / CDN（通过 `scripts/publish-*-media.mjs`），仓库内仅在 `src/lib/*-media.json` 中记录公开 URL、尺寸与 SHA-256。
5. **废弃文件清理与推送授权**：
   - 废弃文件确认无引用后可直接清理，依托 Git 历史留存，并在 `docs/harness/PROGRESS.md` 登记。
   - **禁止自动 `git commit` / `git push`**。所有修改在本地构建与测试通过后停下汇报，仅在用户明确说出“提交 / push / 上线”时才执行推送。

---

## 二、日常内容更新标准流程（SOP）

后续你需要更新网站任何内容时，由 **Gemini 拆解需求（如涉及视觉则直接改样式/模板，如涉及数据/脚本则生成 `docs/harness/tasks/T-xxxx.md` 任务单）→ Codex 按对应 SOP 执行并跑门禁**。

### SOP-01：更新个人简历 / 新增实习或项目经历
1. **准备文件**：将新版 PDF 简历复制覆盖到 `public/pdfs/resume.pdf` 与 `public/resume-2028.pdf`。
2. **新增机构徽标**（如有新公司/工作室/学校）：
   - 由 Gemini 在 `public/images/logos/` 下增补高清 `.svg` 徽标（命名规范：`<org>-<studio>.svg`，高度基准 `44~48px`）。
3. **同步结构化数据**：更新 `src/lib/resume.ts` 中对应的 `experiences` / `lab` / `education` / `resumeSkills` / `campusProjects`，并同步更新 `docs/resume-draft.md`。
4. **门禁验证**：运行 `npm.cmd run build`，检查 `/` 与 `/resume/` 渲染及下载链接。

### SOP-02：新增或更新作品集项目（Portfolio / Showcase）
1. **上传媒体资源**：
   - 单张轻量封面图（`< 500KB` WebP）可放入 `public/images/projects/`；多图对比、视频或可执行包必须走 OSS 脚本上传并写入 `src/lib/<project>-media.json`。
2. **注册项目数据**：在 `src/lib/resume.ts` 的 `activeProjects` 数组中添加项目条目（必填：`slug`、`category`、`eyebrow`、`status`、`title`、`summary`、`cover`、`tags`、`highlights`、`links`）。
3. **配置展示层级**：
   - 若作为**主打大作**（进入首页四宫格精选 + `/portfolio/` 顶部大图展位）：在 `src/lib/gallery.ts` 的 `featuredEntries` 中加入 `{ mode: "featured", slug: "<slug>", displayLines: ["Line1", "Line2."] }`。
   - 若作为**研究 / 工具 / 实验项目**：无需改动 `featuredEntries`，`gallery.ts` 会自动将其归入 `/portfolio/#research`（`02 / STUDIES & SYSTEMS`）目录中。
4. **绑定技术报告（可选）**：若该项目有配套深度技术贴，在对应文章 frontmatter 中加 `project: "<slug>"`，并在 `activeProjects` 条目的 `techPosts` 中双向关联。

### SOP-03：发布或更新技术贴（Writing / 课程笔记）
* **方式 A：通过本机可视化编辑器导入包发布（推荐，含自动图床归档）**
  1. 启动本地服务访问 `http://127.0.0.1:4321/editor/` 编辑并导出 `.zip` 发布包。
  2. 先做空跑检查：`npm.cmd run note:publish -- <zip路径> --dry-run`
  3. 正式写入并构建（不自动推送）：`npm.cmd run note:publish -- <zip路径>`（更新已有同名文章加 `--overwrite`）。
* **方式 B：直接新增 Markdown 笔记（由 Codex 执行）**
  1. 在 `src/content/writing/` 下新建 `<两位序号>-<英文slug>.md`（如 `32-urp-virtual-shadow-maps.md`）。
  2. Frontmatter 必填字段：
     ```yaml
     ---
     title: "文章标题"
     course: "所属专栏分类名（同名自动聚合）"
     order: 32
     project: "可选，关联 activeProjects 中的 slug"
     ---
     ```
  3. **LaTeX 公式排版规范（防构建/渲染报错）**：
     - 行内公式用 `$...$`（紧贴内容，首尾不留多余空格，同段普通美元符号必须转义 `\$`）。
     - 块级公式必须使用**独立多行**格式，前后空行：
       ```markdown
       $$
       L_o(p, \omega_o) = L_e(p, \omega_o) + \int_{\Omega} f_r(p, \omega_i, \omega_o) L_i(p, \omega_i) (n \cdot \omega_i)\, \mathrm{d}\omega_i
       $$
       ```
  4. 运行 `npm.cmd run build` 验证 KaTeX 编译零告警。

### SOP-04：新增或更新照片墙图像（Gallery）
1. 照片墙图像资源走 OSS 转码多尺寸 WebP（`640w` / `1280w` / `1920w` / `full`），元数据写入 `src/lib/place-media.json` 与 `src/lib/places.ts`。
2. 明确分类 `category: "travel" | "game"`，并完整填写拍摄者 / 版权方（`credit`）、协议（`license`）与原始出处（`source`）。
3. 照片墙仅在 `/gallery/` 展示，切勿挂载回首页。

---

## 三、本机工程环境与 Git 操作规范（必读防坑）

### 1. Windows PowerShell 命令规范
- 本机 PowerShell 执行策略拦截 `.ps1`，所有 npm 命令**必须使用 `npm.cmd`**（例如 `npm.cmd run dev`、`npm.cmd run build`、`npm.cmd run test:site`）。
- Node 环境要求 `v22+`（本机 PATH 已带 `v22.13.0`）。

### 2. Git 部分克隆与 Sparse-Checkout 保护（极其重要！）
- 为避免拉取历史数 GB 二进制阻塞网络，本机仓库启用了 **Blobless Clone（`--filter=blob:none`）** 与 **Sparse-Checkout**（工作区跳过了 `public/anfield/assets/anfield.ksplat`、`public/pdfs/portfolio.pdf` 等超大静态包，但它们在 **Git Index 与远端仓库中完好无损**）。
- **同步远端正确命令**：
  ```powershell
  git fetch --filter=blob:none origin
  git merge --ff-only origin/main
  ```
- **严禁事项**：
  - 严禁运行 `git sparse-checkout disable`（会触发数十大体积二进制阻塞下载）。
  - 提交代码时优先按显式路径暂存（`git add src/ public/images/ public/pdfs/resume.pdf docs/ AGENTS.md GEMINI.md`），提交前用 `git status` 和 `git diff --cached --name-status` 确认**没有任何 `D`（误删远端文件）记录**！

### 3. 标准验收与上线流程
1. **本地门禁**：每次改动结束必须运行 `npm.cmd run build`（零报错生成 50+ 静态页）及 `npm.cmd run test:site`。
2. **人工预览**：`npm.cmd run dev -- --host 127.0.0.1 --port 4321` 检查视觉表现。
3. **授权上线**：收到用户明确指令后，按规范提交（`feat:` / `style:` / `content:` / `fix:` / `chore:`）并 `git push origin main`，由 `.github/workflows/deploy.yml` 自动部署至 `www.kiiye9697.cn`。
