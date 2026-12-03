import anfieldMedia from "./anfield-media.json";
import ntcMedia from "./ntc-media.json";
import sdfMedia from "./sdf-media.json";
import sponzaMedia from "./sponza-media.json";

export const profile = {
  name: "Kiiye9697",
  nameReal: "孙浩然",
  title: "综合向技术美术 / 引擎-渲染开发",
  subtitle: "Technical art notes, project breakdowns, and portfolio staging.",
  summary:
    "综合向技术美术，聚焦引擎渲染开发与程序化内容生成。",
  email: "1916954944@qq.com",
  phone: "18640144621",
  location: "China",
  birthday: "2006.01",
  availability: "2028 Intern Track",
  avatarInitials: "SH",
  currentFocus: "综合向技术美术 / 引擎-渲染开发",
  sitePosition: "Liverpool-style personal portfolio",
  domain: "kiiye9697.github.io",
  homepage: "https://kiiye9697.github.io",
  zhihu: "https://www.zhihu.com/people/he-xian-wen-lu-xian-ying",
  github: "https://github.com/kiiye9697",
  resumePdf: "/pdfs/resume.pdf",
  resumePdfDirect: "/pdfs/resume.pdf",
  portfolioPdf: "/pdfs/portfolio.pdf",
};

export const navSections = [
  { id: "home", label: "首页", href: "/" },
  { id: "resume", label: "简历", href: "/resume/" },
  { id: "articles", label: "技术贴", href: "/writing/" },
  { id: "gallery", label: "照片墙", href: "/gallery/" },
];

export const education: {
  school: string;
  badge: string;
  degree: string;
  period: string;
}[] = [
  {
    school: "大连理工大学（985）",
    badge: "计算机方向",
    degree: "本科 · 计算机科学与技术",
    period: "2024 - 2028",
  },
];

export const resumeSummary = [
  "综合向技术美术，聚焦引擎渲染开发与程序化内容生成。",
  "大连理工大学计算机科学与技术本科在读，2028 届。",
];

export const experiences = [
  {
    company: "腾讯科技",
    department: "光子工作室",
    role: "技术美术实习生",
    period: "2026.05 - 2026.08",
    icon: null,
    iconWidth: 0,
    iconHeight: 0,
    iconDisplayHeight: 0,
    highlights: [
      "S工作室：支持和平精英以及3A预研项目。",
      "支持类三角洲的端手一体地形方案，解决 weightmap-splatmap-idmap 工作流中的算法损失问题。",
      "整理项目中材质分类评估性能开销，根据预算优化材质。",
    ],
  },
];

export const resumeSkills = [
  {
    category: "语言",
    items: ["C# / C++", "Python", "GLSL / HLSL"],
  },
  {
    category: "使用引擎",
    items: ["Unity", "Unreal", "Mitsuba"],
  },
  {
    category: "DCC",
    items: ["Houdini"],
  },
];

export const skills = resumeSkills;

export const writingLinks = [
  {
    title: "个人博客",
    href: "/writing/",
    meta: "Blog",
    excerpt: "GAMES101 / GAMES202 / GAMES104 课程笔记与图形学技术整理。",
    external: false,
  },
  {
    title: "知乎技术贴",
    href: profile.zhihu,
    meta: "Zhihu",
    excerpt: "对外公开的技术整理入口。",
    external: true,
  },
];

export const portfolioSceneSets = [
  {
    title: "Scene Set 01",
    meta: "待补充",
    description: "",
  },
  {
    title: "Scene Set 02",
    meta: "待补充",
    description: "",
  },
  {
    title: "Scene Set 03",
    meta: "待补充",
    description: "",
  },
];

export const portfolioHighlights = [
  {
    title: "作品集 PDF",
    description: "投递与交流用的完整版本。",
    href: profile.portfolioPdf,
  },
  {
    title: "项目",
    description: "按游戏、作品集、研究分类的项目库。",
    href: "/projects/",
  },
  {
    title: "技术笔记",
    description: "课程笔记与图形学研究。",
    href: "/writing/",
  },
];

export const projectCategories = [
  {
    id: "game",
    kicker: "Game",
    label: "游戏项目",
    description: "参与或主导的游戏项目。",
  },
  {
    id: "portfolio",
    kicker: "Portfolio",
    label: "作品集用",
    description: "用于作品集展示的工程项目。",
  },
  {
    id: "research",
    kicker: "Research",
    label: "论文以及探索/研究项目",
    description: "论文、技术研究和探索性项目。",
  },
];

export const activeProjects = [
  {
    slug: "anfield-3dgs",
    category: "portfolio",
    eyebrow: "3D Gaussian Splatting",
    status: "Completed",
    title: "安菲尔德 · 3DGS 球场漫游",
    showcaseHref: "/anfield/",
    showcaseLabel: "进入球场",
    summary: "从完整球场模型采集多视角图像，训练可自由观察的高斯场景。沿看台和草坪探索安菲尔德，也可以回到训练时的相机位置。",
    cover: anfieldMedia["cover.webp"].url,
    coverAlt: "安菲尔德球场的 3DGS 训练结果，展示红色看台、顶棚与草坪",
    coverCaption: "3DGS 实际画面；基于 2017 年球场模型，固定日光照明。",
    tags: ["3DGS", "gsplat", "Blender", "WebGL"],
    highlights: [
      "保留完整球场几何和原有贴图，修正透明度，并调整金属、混凝土与顶棚的材质表现。",
      "使用 224 个训练视角，另留 16 个独立视角检查还原效果。",
      "浏览器支持旋转、平移、缩放、机位切换及采集原图查看；开场由真实高斯点聚成球场。",
    ],
    links: [
      { label: "进入交互展示", href: "/anfield/" },
      { label: "观看漫游视频", href: anfieldMedia["tour.mp4"].url },
      { label: "原始球场模型 · Igniz", href: "https://3dwarehouse.sketchup.com/model/9b7885dd-fa2f-466e-a59c-f65bab95acb0/Anfield-Stadium-New-Main-Stand" },
    ],
  },
  {
    slug: "ntc-texture-compression",
    category: "portfolio",
    eyebrow: "Material Textures",
    status: "Ongoing",
    title: "NTC 材质纹理压缩与 Unity 接入",
    showcaseHref: "/ntc/",
    showcaseLabel: "查看 A/B",
    summary: "在 Unity URP 中接入神经纹理压缩。拖动分割线查看原材质与 NTC 的同机位效果，逐组检查颜色、法线和表面参数的还原。",
    cover: ntcMedia["media/ntc-direct.webp"].url,
    coverAlt: "Sponza 场景中的 NTC 材质实际画面",
    coverCaption: "Unity URP 中的 NTC 材质；同机位原材质对照见 A/B 展示。",
    tags: ["Unity URP", "Neural Texture Compression", "HLSL", "PBR"],
    highlights: [
      "在材质纹理访问处接入解码，一次返回整组 PBR 通道，并保留各贴图的采样设置。",
      "完成材质烘焙、GUID 资产绑定、GPU 数据加载，以及原图卸载和恢复。",
      "提供同机位 A/B、通道差值与配对曲线；技术报告记录训练配置、调用关系和实测开销。",
    ],
    techPosts: [{ title: "NTC 材质纹理压缩：原理与 Unity 实现", href: "/writing/31-ntc-unity-material-texture-compression/" }],
    links: [
      { label: "查看 A/B 展示", href: "/ntc/" },
      { label: "阅读技术报告", href: "/writing/31-ntc-unity-material-texture-compression/" },
      { label: "GitHub 工程与工具链", href: "https://github.com/kiiye9697/NTCinUnity" },
    ],
  },
  {
    slug: "renderformer-study",
    category: "research",
    eyebrow: "Neural Rendering",
    status: "Ongoing",
    title: "RenderFormer：三角网格神经渲染",
    summary: "官方模型推理、Cycles参考渲染与Cornell场景族训练，观察注意力网络如何恢复颜色、轮廓和阴影。",
    cover: "https://www.kiiye9697.cn/renderformer-study/assets/course-control/cornell-reference.png",
    tags: ["Transformer", "Neural Rendering", "PyTorch", "Blender"],
    highlights: [
      "官方Cornell示例：预训练模型PSNR 38.30 dB、SSIM 0.9771。",
      "192组Cornell配置；从头训练10000步，128张验证图PSNR 21.46 dB，训练暂因硬件故障暂停。",
      "原生Sponza保留完整几何与材质，用于分析复杂输入的表示限制。",
    ],
    links: [
      { label: "学习入口", href: "https://www.kiiye9697.cn/renderformer-study/" },
      { label: "技术文章", href: "/writing/30-renderformer-study/" },
      { label: "GitHub 仓库", href: "https://github.com/kiiye9697/renderformer-study" },
    ],
    techPosts: [
      { title: "RenderFormer：从三角网格到 HDR 图像", href: "/writing/30-renderformer-study/" },
    ],
  },
  {
    slug: "classic-sponza-urp",
    category: "portfolio",
    eyebrow: "Rendering",
    status: "Completed",
    title: "Classic Sponza URP 渲染管线扩展",
    summary: "Classic Sponza 的 URP 渲染实验，包含 GTAO、SSR、TAA、体积光、Bloom 与高度雾。提供 Windows 演示和同机位反射对照。",
    cover: sponzaMedia["ClassicSponza_Portfolio.webp"].url,
    coverAlt: "独立 Windows Player 实拍的 Sponza 拱廊、彩色灯光与地面反射",
    coverCaption: "默认机位实拍；项目工程、Windows 演示和此图使用相同配置。",
    tags: ["Unity URP", "C#", "HLSL", "Compute Shader"],
    highlights: [
      "GTAO：Compute Shader 计算环境光遮蔽，GBuffer 后延迟光前运行，支持多反弹 SSDO 合成与调试视图。",
      "SSR：固定步长光线步进与二分细化，按实际渲染路径读取法线，支持降采样、命中遮罩和反射结果调试。",
      "TAA：Halton 序列抖动、AABB 历史帧约束与速度拒绝；相机切换时重置历史帧。",
      "体积光：Ray Marching + Henyey-Greenstein 相位函数各向异性散射 + 高度雾遮罩 + 降采样双边模糊。",
      "Bloom：多级金字塔泛光，Prefilter → Downsample → Upsample → Composite 四阶段管线。",
      "高度雾：后处理高度雾 + 方向光散射 + 天空盒地平线过渡 + 近距离淡出。",
    ],
    links: [
      { label: "GTAO 技术贴", href: "/writing/24-gtao-implementation/" },
      { label: "下载 Windows 演示", href: sponzaMedia["ClassicSponzaShowcase-win64.zip"].url },
      { label: "SSR 关闭对照图", href: sponzaMedia["ClassicSponza_SSR_Off.webp"].url },
      { label: "GitHub 工程（私有）", href: "https://github.com/kiiye9697/Classic-Sponza-URP-Portfolio" },
      { label: "返回项目列表", href: "/projects/#portfolio" },
    ],
    techPosts: [
      { title: "Unity URP：GTAO实现（Plus：Multi-Bounce&SSDO）", href: "/writing/24-gtao-implementation/" },
      { title: "Unity URP：SSR 实现", href: "/writing/25-ssr-implementation/" },
      { title: "Unity URP：高度雾实现", href: "/writing/26-height-fog-implementation/" },
      { title: "Unity URP：体积光实现", href: "/writing/27-volumetric-light-implementation/" },
      { title: "Unity URP：Bloom实现", href: "/writing/28-bloom-implementation/" },
      { title: "Unity URP：TAA实现", href: "/writing/29-taa-implementation/" },
    ],
  },
  {
    slug: "sdf-baker",
    category: "research",
    eyebrow: "Research",
    status: "Completed",
    title: "基于SHM方法的SDF烘焙工具",
    showcaseHref: "/writing/23-signed-heat-method/",
    showcaseLabel: "阅读实现",
    summary: "基于 Signed Heat Method，将网格或带法线点云烘焙成距离体积。支持切片与零等值面预览，可导出 RAW、DDS 和 KTX。",
    cover: sdfMedia["sdf-project-hero.webp"].url,
    coverAlt: "球体源网格与工具烘焙的 SHM 距离切片",
    coverCaption: "本工具的球体样例：左为输入网格，右为 32³ SHM 体积的 z=0 切片；黑线表示零等值线。",
    tags: ["SDF", "SHM", "C++", "Vulkan", "Eigen"],
    highlights: [
      "二维提供暴力 EDT、Meijster EDT、8SSEDT 和 SHM；三维包装 signed-heat-3d，并提供三角距离参考后端。",
      "Yukawa 卷积支持 Vulkan compute 和 CPU 回退；后台烘焙期间可以查看阶段进度和取消任务。",
      "默认使用无约束 Poisson 积分；文章说明它与 ZeroSet 硬约束的区别，以及分辨率、编码和预览的选择。",
    ],
    techPosts: [{ title: "基于SHM方法的SDF烘焙工具", href: "/writing/23-signed-heat-method/" }],
    links: [
      { label: "下载 Windows 工具", href: sdfMedia["SDFGenerator-1.0.3-win64.zip"].url },
      { label: "GitHub 仓库", href: "https://github.com/kiiye9697/SDF-Generator" },
      { label: "技术贴", href: "/writing/23-signed-heat-method/" },
      { label: "返回项目列表", href: "/projects/#research" },
    ],
  },
  {
    slug: "graphics-notes-hub",
    category: "research",
    eyebrow: "Research",
    status: "Ongoing",
    title: "Graphics Notes Hub",
    summary: "GAMES 系列课程笔记与图形学研究输出。",
    cover: "/images/portfolio/portfolio-graphics.svg",
    tags: ["Rendering", "Notes", "Research"],
    highlights: [
      "GAMES101 / GAMES202 / GAMES104 课程笔记。",
      "支持站内浏览、LaTeX 公式与代码块。",
    ],
    links: [
      { label: "阅读技术贴", href: "/writing/" },
      { label: "返回项目列表", href: "/projects/#research" },
    ],
  },
  {
    slug: "deepshield",
    category: "research",
    eyebrow: "AI",
    status: "Completed",
    title: "DeepShield — 深度伪造检测平台",
    summary: "基于深度学习的图像/视频伪造检测可视化平台。",
    cover: "/images/portfolio/portfolio-vision.svg",
    tags: ["AI", "Detection", "Deep Learning", "HuggingFace"],
    highlights: [
      "基于深度学习的伪造检测模型。",
      "HuggingFace Spaces 在线演示平台。",
    ],
    links: [
      { label: "在线演示", href: "https://huggingface.co/spaces/kiiye/deepshield" },
      { label: "返回项目列表", href: "/projects/#research" },
    ],
  },
  {
    slug: "huaqi",
    category: "research",
    eyebrow: "Visualization",
    status: "Completed",
    title: "HuaQi — 波动率可视化与风险预测系统",
    summary: "金融波动率可视化与风险预测的交互式平台。",
    cover: "/images/portfolio/portfolio-vision.svg",
    tags: ["Visualization", "Finance", "HuggingFace"],
    highlights: [
      "波动率可视化与风险预测。",
      "HuggingFace Spaces 在线演示平台。",
    ],
    links: [
      { label: "在线演示", href: "https://huggingface.co/spaces/kiiye/HuaQi" },
      { label: "返回项目列表", href: "/projects/#research" },
    ],
  },
  {
    slug: "liner-backwards",
    category: "research",
    eyebrow: "Visualization",
    status: "Completed",
    title: "LinerBackwards — 线性模型反向传播可视化",
    summary: "线性模型反向传播过程的交互式可视化工具。",
    cover: "/images/portfolio/portfolio-vision.svg",
    tags: ["Visualization", "Education", "HuggingFace"],
    highlights: [
      "线性模型反向传播过程可视化。",
      "HuggingFace Spaces 在线演示平台。",
    ],
    links: [
      { label: "在线演示", href: "https://huggingface.co/spaces/kiiye/LinerBackwards" },
      { label: "返回项目列表", href: "/projects/#research" },
    ],
  },
];

export const siteConfig = {
  navSections: [
    { id: "home", label: "Home" },
    { id: "projects", label: "Projects" },
    { id: "experience", label: "Experience" },
    { id: "skills", label: "Skills" },
    { id: "articles", label: "Writing" },
  ],
  heroActions: [
    { label: "Open Portfolio", href: "/portfolio/" },
    { label: "Browse Projects", href: "/projects/" },
    { label: "Read Writing", href: "/writing/" },
  ],
};
