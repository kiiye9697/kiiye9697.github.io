import anfieldMedia from "./anfield-media.json";
import ntcMedia from "./ntc-media.json";
import sdfMedia from "./sdf-media.json";
import sponzaMedia from "./sponza-media.json";

export const profile = {
  name: "Kiiye9697",
  nameReal: "孙浩然",
  title: "引擎技术美术 · 渲染 / 地形 / PCG",
  subtitle: "Engine Rendering, Large-Scale Terrain Systems, and Procedural Content Generation.",
  summary:
    "引擎向技术美术，专注实时渲染管线开发、大世界地形系统与程序化内容生成。",
  email: "1916954944@qq.com",
  phone: "18640144621",
  location: "China",
  birthday: "2006.01",
  availability: "2028 Intern Track",
  avatarInitials: "SH",
  currentFocus: "引擎技术美术 / 实时渲染与 PCG",
  sitePosition: "Technical Art & Rendering Portfolio",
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
  { id: "portfolio", label: "作品集", href: "/portfolio/" },
  { id: "resume", label: "简历", href: "/resume/" },
  { id: "articles", label: "技术贴", href: "/writing/" },
  { id: "gallery", label: "照片墙", href: "/gallery/" },
];

export const education: {
  school: string;
  badge: string;
  degree: string;
  period: string;
  logo?: string;
}[] = [
  {
    school: "大连理工大学（985）",
    badge: "2028 届本科",
    degree: "本科 · 计算机科学与技术",
    period: "2024.06 - 2028.07",
    logo: "/images/logos/dlut-crest.svg",
  },
];

export const resumeSummary = [
  "引擎向技术美术，专注实时渲染管线、大世界地形系统与程序化资产管线。",
  "大连理工大学计算机科学与技术 2028 届本科在读，现于网易雷火 CoreTechTeam3 实习。",
];

export const experiences = [
  {
    company: "网易雷火工作室",
    department: "CoreTechTeam3",
    role: "引擎技术美术",
    period: "2026.08 - 至今",
    icon: "/images/logos/netease-leihuo.svg",
    brand: "NETEASE · 雷火",
    highlights: [
      "地形 RCSM：负责地形 RCSM 方案的工程迭代与运行时开销优化。",
      "性能与分级：定位渲染性能瓶颈，完成视差材质选型与多档位画质分级优化，开发各档位分支实时预览功能。",
      "渲染特性：基于 UE5 RDG 开发自定义渲染 Feature，落地 VSM 虚拟阴影贴图并优化 UDS 动态天气系统。",
      "工程工具：开发面向 Codex 的 DS-Harness Review 自动化审查流程工具。",
    ],
  },
  {
    company: "腾讯 · 光子工作室",
    department: "TA 四组",
    role: "技术美术",
    period: "2026.05 - 2026.08",
    icon: "/images/logos/tencent-lightspeed.svg",
    secondaryIcon: "/images/logos/tencent.png",
    brand: "LIGHTSPEED STUDIOS",
    project: "《和平精英》 / 代号期 FPS 项目（UE5）",
    highlights: [
      "PCG 预研：拆解《三角洲行动》与内部大世界地形架构，完成程序化地形生成效果预研与验证。",
      "地形材质：梳理项目地形材质管线，开发 ID Map 地形混合方案，接入 Houdini 湿润度程序化控制。",
      "地形渲染：修正 CDLOD 网格层级过渡算法，基于 RVT 开发类 AVT 自适应虚拟纹理特性。",
      "贴图管线：迭代写实地形孔隙度（Porosity）贴图的制作规范与资产烘焙流程。",
      "数据迁移：维护 Splat Map 转 ID Map 转换工具链，抑制通道转换过程中的地表细节损失。",
    ],
  },
];

export const lab = {
  name: "大连理工大学 HPC 实验室",
  logo: "/images/logos/dlut-crest.svg",
  direction: "神经渲染（3DGS）与高性能流体物理仿真",
  items: [
    "在投工作：稀疏视角输入下 3DGS 重建的跨视角几何关联性优化。",
    "未发布工作：多极展开框架下的不可压缩流体仿真加速。",
  ],
};

export const campusProjects = [
  {
    year: "2025",
    title: "TowerDefense · Unity 肉鸽塔防",
    role: "技术美术",
    logo: null,
    items: [
      "渲染与特效：基于 Unity URP 实现北欧卡通 NPR 材质、溶解出场、VFX 闪电环绕攻击及卡牌磨砂玻璃 Shader；使用 Animation Rigging 与 Humanoid 完成角色及武器动画绑定。",
      "资产管线：基于 ComfyUI 与 Hunyuan3D 搭建原型资产生产工作流，制定地块、角色与武器卡牌的项目接入规范。",
    ],
  },
  {
    year: "2026",
    title: "聚光灯 Gamejam · 代号「香巴拉」",
    role: "技术美术",
    logo: "/images/logos/taptap-spotlight.svg",
    items: [
      "渲染与地编工具：基于 URP RenderFeature 实现流动描边；开发全场景覆雪、角色可交互压雪材质系统，编写地编批量导入、贴图通道打包与材质自动引用工具。",
    ],
  },
  {
    year: "2026",
    title: "计算机设计大赛",
    role: "渲染开发",
    logo: null,
    items: [
      "渲染特性：基于 URP RenderFeature 开发屏幕空间 GTAO；设计 Ramp 驱动的水墨扰动 NPR Shader，并基于云贴图 SDF 实现轻量化贴片云。",
    ],
  },
];

export const resumeSkills = [
  {
    category: "核心方向",
    items: ["实时渲染管线", "大世界地形系统", "PCG 与 DCC 工具链"],
  },
  {
    category: "Unreal Engine",
    items: ["UE5（RDG / RVT / VSM）", "UE5 在研 / UE4 已上线", "引擎版本升级经验"],
  },
  {
    category: "Unity",
    items: ["URP 管线扩展", "RenderFeature", "NPR Shader", "VFX"],
  },
  {
    category: "DCC 与程序化",
    items: ["Houdini（程序化 / 流体）", "Substance Designer"],
  },
  {
    category: "编程与图形学",
    items: ["C++（专业课 90+）", "C#", "HLSL", "实时 / 离线渲染", "多体涡流方法"],
  },
  {
    category: "工具与资产流程",
    items: ["资产 / 材质 / 项目规范", "角色 AIGC 工作流", "ComfyUI · Meshy · Tripo"],
  },
  {
    category: "外语水平",
    items: ["CET-4 608", "CET-6 500+"],
  },
];

export const skills = resumeSkills;

export const writingLinks = [
  {
    title: "站内技术贴",
    href: "/writing/",
    meta: "Tech Notes",
    excerpt: "URP 渲染特性实现、神经纹理压缩、SHM 距离场与 GAMES101 / 202 / 104 推导归档。",
    external: false,
  },
  {
    title: "知乎专栏",
    href: profile.zhihu,
    meta: "Zhihu",
    excerpt: "同步发布的图形学与技术美术实现笔记。",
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
    description: "用于简历投递与技术交流的离线排版版本。",
    href: profile.portfolioPdf,
  },
  {
    title: "项目索引",
    description: "按游戏、渲染作品与预研工具分类的完整目录。",
    href: "/projects/",
  },
  {
    title: "技术贴",
    description: "渲染特性源码拆解与图形学推导记录。",
    href: "/writing/",
  },
];

export const projectCategories = [
  {
    id: "game",
    kicker: "Game",
    label: "游戏项目",
    description: "参与研发的游戏项目与实机表现制作。",
  },
  {
    id: "portfolio",
    kicker: "Portfolio",
    label: "渲染与管线工程",
    description: "实时渲染管线扩展、神经渲染接入与场景重建代表作。",
  },
  {
    id: "research",
    kicker: "Research & Tooling",
    label: "算法预研与工具链",
    description: "图形学算法复现、离线几何工具与技术归档。",
  },
];

export const activeProjects = [
  {
    slug: "anfield-3dgs",
    category: "portfolio",
    eyebrow: "3D Gaussian Splatting",
    status: "Completed",
    title: "安菲尔德 · 3DGS 球场实时漫游",
    showcaseHref: "/anfield/",
    showcaseLabel: "进入实时漫游",
    summary:
      "基于 224 组多视角图像训练安菲尔德球场 3DGS 场景，封装 WebGL 实时漫游器，支持看台与草坪自由浏览及训练机位回切校验。",
    cover: anfieldMedia["cover.webp"].url,
    coverAlt: "安菲尔德球场的 3DGS 实时渲染画面，展示红色看台、顶棚与草坪",
    coverCaption: "WebGL 实时渲染画面 · 基于 2017 版球场几何与固定日光烘焙训练。",
    tags: ["3DGS", "gsplat", "Blender", "WebGL"],
    highlights: [
      "资产预处理：清理源球场模型半透明排序与几何瑕疵，重调看台混凝土、钢桁架与顶棚材质响应。",
      "重建与验证：采集 224 组环绕与近景训练机位，预留 16 组独立测试机位定量检查高频结构还原度。",
      "WebGL 漫游端：支持轨道旋转、平移缩放、机位快速跳转与采集原图同视角比对，实装高斯点云聚合成景过渡。",
    ],
    links: [
      { label: "进入交互展示", href: "/anfield/" },
      { label: "观看漫游视频", href: anfieldMedia["tour.mp4"].url },
      {
        label: "原始球场模型 · Igniz",
        href: "https://3dwarehouse.sketchup.com/model/9b7885dd-fa2f-466e-a59c-f65bab95acb0/Anfield-Stadium-New-Main-Stand",
      },
    ],
  },
  {
    slug: "ntc-texture-compression",
    category: "portfolio",
    eyebrow: "Neural Texture Compression",
    status: "Ongoing",
    title: "NTC 材质纹理压缩与 Unity URP 接入",
    showcaseHref: "/ntc/",
    showcaseLabel: "查看 A/B 对照",
    summary:
      "在 Unity URP 中集成神经纹理压缩（NTC）管线，将整组 PBR 贴图联合编码并在 Shader 采样阶段实时解码，提供同机位 A/B 画质与性能对照。",
    cover: ntcMedia["media/ntc-direct.webp"].url,
    coverAlt: "Sponza 场景中的 Unity URP NTC 材质实时解码画面",
    coverCaption: "Unity URP 实时解码画面（Sponza）· 同机位原材质分割比对见 A/B 视口。",
    tags: ["Unity URP", "Neural Texture Compression", "HLSL", "PBR"],
    highlights: [
      "Shader 实时解码：接管材质纹理访问入口，单次推理输出完整 PBR 通道组，保留各通道独立采样与滤波参数。",
      "编辑器工具链：打通离线材质烘焙、GUID 资源绑定、GPU 权重缓冲加载及原贴图卸载与一键回退。",
      "精度与开销评估：搭建同机位 A/B 对比视口、逐通道误差图与训练曲线，完整记录显存压缩率与 GPU 帧耗。",
    ],
    techPosts: [
      {
        title: "NTC 材质纹理压缩：原理与 Unity 实现",
        href: "/writing/31-ntc-unity-material-texture-compression/",
      },
    ],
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
    title: "RenderFormer：三角网格神经渲染评估",
    summary:
      "复现并评估基于 Transformer 的三角网格直接神经渲染架构，以 Cycles 路径追踪为基准量化全局光照、软阴影与复杂几何的重建边界。",
    cover: "https://www.kiiye9697.cn/renderformer-study/assets/course-control/cornell-reference.png",
    tags: ["Transformer", "Neural Rendering", "PyTorch", "Blender"],
    highlights: [
      "基准推理校验：官方预训练权重于 Cornell 标准场景达 PSNR 38.30 dB、SSIM 0.9771。",
      "自建数据集训练：构建 192 组参数化 Cornell 场景从零训练 10,000 步，128 张验证集 PSNR 21.46 dB（因算力硬件故障暂缓）。",
      "复杂网格压力测试：输入完整 Sponza 几何与材质，定位序列长度与高频表面细节在注意力表示下的瓶颈。",
    ],
    links: [
      { label: "实验记录页", href: "https://www.kiiye9697.cn/renderformer-study/" },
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
    eyebrow: "Real-Time Rendering",
    status: "Completed",
    title: "Classic Sponza · Unity URP 渲染管线扩展",
    summary:
      "基于 Unity URP 定制的渲染特性扩展工程，完整实现 GTAO、SSR、TAA、各向异性体积光、金字塔 Bloom 与大气高度雾，附带 Windows 实机演示包。",
    cover: sponzaMedia["ClassicSponza_Portfolio.webp"].url,
    coverAlt: "Windows Standalone 实机运行的 Sponza 拱廊光照、体积光与地面 SSR 反射",
    coverCaption: "Windows Standalone 默认机位实机画面 · 工程与可执行演示包配置一致。",
    tags: ["Unity URP", "C#", "HLSL", "Compute Shader"],
    highlights: [
      "GTAO：Compute Shader 在 GBuffer 后、延迟光照前计算环境光遮蔽，支持多反弹近似、SSDO 合成与通道调试视图。",
      "SSR：屏幕空间固定步长步进结合二分细化求交，自适应渲染路径法线读取，支持降采样追踪与命中遮罩调试。",
      "TAA：Halton 亚像素抖动、AABB 历史帧色彩钳制与速度矢量拒绝，切镜时自动重置历史缓冲。",
      "体积光：Ray Marching 结合 Henyey-Greenstein 各向异性散射、高度雾遮罩与降采样双边滤波降噪。",
      "Bloom & 高度雾：四阶段多级金字塔泛光（Prefilter → Downsample → Upsample → Composite）与带方向光散射的后处理高度雾。",
    ],
    links: [
      { label: "GTAO 技术贴", href: "/writing/24-gtao-implementation/" },
      { label: "下载 Windows 演示", href: sponzaMedia["ClassicSponzaShowcase-win64.zip"].url },
      { label: "SSR 开关对照图", href: sponzaMedia["ClassicSponza_SSR_Off.webp"].url },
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
    eyebrow: "Geometry & Vulkan Tooling",
    status: "Completed",
    title: "基于 SHM 方法的网格 SDF 烘焙工具",
    showcaseHref: "/writing/23-signed-heat-method/",
    showcaseLabel: "阅读技术实现",
    summary:
      "基于 Signed Heat Method（SHM）开发的 C++ / Vulkan 离线距离场烘焙工具，支持任意网格与有向点云输入、截面与零等值面预览，导出 RAW / DDS / KTX 体积纹理。",
    cover: sdfMedia["sdf-project-hero.webp"].url,
    coverAlt: "球体输入网格与工具烘焙输出的 SHM 有向距离场截面",
    coverCaption: "球体测试样例：左侧为源网格，右侧为 32³ SHM 体积 z=0 截面与零等值线。",
    tags: ["SDF", "SHM", "C++", "Vulkan", "Eigen"],
    highlights: [
      "多维距离场后端：2D 实现暴力 EDT、Meijster EDT、8SSEDT 与 SHM；3D 封装 signed-heat-3d 并内置精确三角距离基准。",
      "Vulkan Compute 加速：Yukawa 卷积核支持 Vulkan GPU 并行计算与 CPU 自动回退，异步烘焙支持阶段进度监控与中断。",
      "求解与导出管线：默认采用无约束 Poisson 积分求解，对比分析 ZeroSet 硬约束差异，支持多精度编码与三维纹理直出。",
    ],
    techPosts: [{ title: "基于SHM方法的SDF烘焙工具", href: "/writing/23-signed-heat-method/" }],
    links: [
      { label: "下载 Windows 工具", href: sdfMedia["SDFGenerator-1.0.3-win64.zip"].url },
      { label: "GitHub 仓库", href: "https://github.com/kiiye9697/SDF-Generator" },
      { label: "技术实现详解", href: "/writing/23-signed-heat-method/" },
      { label: "返回项目列表", href: "/projects/#research" },
    ],
  },
  {
    slug: "graphics-notes-hub",
    category: "research",
    eyebrow: "Technical Notes",
    status: "Ongoing",
    title: "Graphics Notes Hub · 图形学与渲染笔记库",
    summary: "实时渲染特性实现拆解、图形学论文阅读与 GAMES101 / 202 / 104 核心推导笔记归档。",
    cover: "/images/portfolio/portfolio-graphics.svg",
    tags: ["Rendering", "Notes", "Mathematics"],
    highlights: [
      "涵盖 GAMES101 / GAMES202 / GAMES104 课程体系笔记与实时渲染专题。",
      "支持站内检索、LaTeX 公式排版与 HLSL / C++ 核心代码对照。",
    ],
    links: [
      { label: "阅读技术贴", href: "/writing/" },
      { label: "返回项目列表", href: "/projects/#research" },
    ],
  },
  {
    slug: "deepshield",
    category: "research",
    eyebrow: "Computer Vision",
    status: "Completed",
    title: "DeepShield — 深度伪造检测平台",
    summary: "面向图像与视频流的深度伪造检测推理与置信度可视化系统。",
    cover: "/images/portfolio/portfolio-vision.svg",
    tags: ["AI", "Detection", "Deep Learning", "HuggingFace"],
    highlights: [
      "封装图像/视频伪造检测深度学习推理管线。",
      "基于 HuggingFace Spaces 部署在线交互测试端。",
    ],
    links: [
      { label: "在线演示", href: "https://huggingface.co/spaces/kiiye/deepshield" },
      { label: "返回项目列表", href: "/projects/#research" },
    ],
  },
  {
    slug: "huaqi",
    category: "research",
    eyebrow: "Data Visualization",
    status: "Completed",
    title: "HuaQi — 波动率可视化与风险预测系统",
    summary: "金融时序波动率建模与多维风险指标交互式可视化面板。",
    cover: "/images/portfolio/portfolio-vision.svg",
    tags: ["Visualization", "Finance", "HuggingFace"],
    highlights: [
      "实现波动率曲面展示与风险指标预测图表联动。",
      "部署于 HuggingFace Spaces 在线环境。",
    ],
    links: [
      { label: "在线演示", href: "https://huggingface.co/spaces/kiiye/HuaQi" },
      { label: "返回项目列表", href: "/projects/#research" },
    ],
  },
  {
    slug: "liner-backwards",
    category: "research",
    eyebrow: "Interactive Tool",
    status: "Completed",
    title: "LinerBackwards — 反向传播计算图可视化",
    summary: "线性模型前向传播与反向梯度更新过程的逐层数值可视化工具。",
    cover: "/images/portfolio/portfolio-vision.svg",
    tags: ["Visualization", "Education", "HuggingFace"],
    highlights: [
      "动态展示参数梯度流向与单步权重更新过程。",
      "部署于 HuggingFace Spaces，支持超参数实时调节。",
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
