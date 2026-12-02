---
title: "NTC 材质纹理压缩：原理与 Unity 实现"
course: "图形工程 · 神经纹理压缩"
source: "https://research.nvidia.com/labs/rtr/neural_texture_compression/"
project: "ntc-texture-compression"
order: 31
---

## Introduction

本项目将神经纹理压缩（Neural Texture Compression，NTC）接入 Unity URP 的材质纹理访问。颜色、法线、金属度等通道联合压缩为 `.ntc`，运行时按纹理位置解码，重建结果进入 URP Lit 的光照计算。

离线训练采用 NVIDIA RTXNTC。本项目实现材质输入提取、烘焙调度、资产绑定、GPU 资源管理及 Shader 解码与过滤。[A/B 展示页](/ntc/)提供同机位画面对照，本文分别说明算法表示、Unity 调用链路与测量结果。

## KeyWords

Neural Texture Compression；Material Textures；Random Access；Latent Features；Unity URP；PBR。

## Method

同一表面的 PBR 通道具有相关结构，例如颜色、法线与光滑度中的接缝及材质边界。NTC 使用共享特征网格和解码网络，联合拟合这些通道。

采样时，输入纹理位置和 mip，读出附近特征，再结合位置编码与 LOD 运行网络，得到这个位置的材质通道。

训练反复比较输出与原图，调整特征和权重。运行时只执行解码，所以每次纹理访问会多做一些计算。后面的测量记录了这条实现的帧耗和内存开销。

<figure class="ntc-figure ntc-material-flow" data-ntc-model="d8c798734790a5304d35d755fecdcf1bf7f72dc136cebc85c97ac3f7a1faeac8"><div class="ntc-flow-columns"><div><p class="ntc-stage-label">原始 PBR 通道</p><div class="ntc-map-set"><a href="https://oss.kiiye9697.cn/portfolio/ntc/b129ee894f25c71e/Color-input.webp" aria-label="BaseColor 原图完整贴图"><img src="https://oss.kiiye9697.cn/portfolio/ntc/e6e1c6d9640cfbd9/Color-input.webp" alt="Curtain_Red BaseColor 原图" width="640" height="640" loading="lazy" decoding="async"><span>BaseColor</span></a><a href="https://oss.kiiye9697.cn/portfolio/ntc/da5a85a1e42efe16/Normal-input.webp" aria-label="Normal 原图完整贴图"><img src="https://oss.kiiye9697.cn/portfolio/ntc/86b774a7d8ef4214/Normal-input.webp" alt="Curtain_Red Normal 原图" width="640" height="640" loading="lazy" decoding="async"><span>Normal</span></a><a href="https://oss.kiiye9697.cn/portfolio/ntc/1da1b4c3d79de709/Metalness-input.webp" aria-label="Metalness 原图完整贴图"><img src="https://oss.kiiye9697.cn/portfolio/ntc/92716085dbb21f8c/Metalness-input.webp" alt="Curtain_Red Metalness 原图" width="640" height="640" loading="lazy" decoding="async"><span>Metalness</span></a><a href="https://oss.kiiye9697.cn/portfolio/ntc/9be03009a6d109f3/Smoothness-input.webp" aria-label="Smoothness 原图完整贴图"><img src="https://oss.kiiye9697.cn/portfolio/ntc/7785b26d570b1ace/Smoothness-input.webp" alt="Curtain_Red Smoothness 原图" width="640" height="640" loading="lazy" decoding="async"><span>Smoothness</span></a><a href="https://oss.kiiye9697.cn/portfolio/ntc/4226473620d8a226/AO-input.webp" aria-label="AO 原图完整贴图"><img src="https://oss.kiiye9697.cn/portfolio/ntc/c2a22dc5d8ddd8d8/AO-input.webp" alt="Curtain_Red AO 原图" width="640" height="640" loading="lazy" decoding="async"><span>AO</span></a></div></div><div class="ntc-shared"><p class="ntc-stage-label">共享表示 <span>2.02 MiB .ntc</span></p><div class="ntc-latent-set"><a href="https://oss.kiiye9697.cn/portfolio/ntc/5c5272d87eba8d91/latent-0.png"><img src="https://oss.kiiye9697.cn/portfolio/ntc/57b9379e3c01f48d/latent-0.webp" alt="Curtain_Red latent 0 的前三分量伪彩预览" width="160" height="160" loading="lazy" decoding="async"><span>latent 0</span></a><a href="https://oss.kiiye9697.cn/portfolio/ntc/32488f021e8aa815/latent-1.png"><img src="https://oss.kiiye9697.cn/portfolio/ntc/643d71a43699151a/latent-1.webp" alt="Curtain_Red latent 1 的前三分量伪彩预览" width="160" height="160" loading="lazy" decoding="async"><span>latent 1</span></a><a href="https://oss.kiiye9697.cn/portfolio/ntc/1e3435658da06501/latent-2.png"><img src="https://oss.kiiye9697.cn/portfolio/ntc/56f731febe63c3f5/latent-2.webp" alt="Curtain_Red latent 2 的前三分量伪彩预览" width="160" height="160" loading="lazy" decoding="async"><span>latent 2</span></a></div><p class="ntc-figure-note">实际特征预览 · 每层前三分量伪彩</p><img class="ntc-network" src="/images/ntc/ntc-network.svg?v=c9ac3d89ad" alt="Unity 解码网络层宽 48、64、48、32、16；连线节点为结构示意" width="294" height="200" loading="lazy" decoding="async"><p class="ntc-figure-note">特征 + UV / LOD → 整组材质通道</p></div><div><p class="ntc-stage-label">NTC 重建</p><div class="ntc-map-set"><a href="https://oss.kiiye9697.cn/portfolio/ntc/fb7e89ea48163ec1/Color-output.webp" aria-label="BaseColor 重建完整贴图"><img src="https://oss.kiiye9697.cn/portfolio/ntc/7c540df57660302b/Color-output.webp" alt="Curtain_Red BaseColor NTC 重建" width="640" height="640" loading="lazy" decoding="async"><span>BaseColor</span></a><a href="https://oss.kiiye9697.cn/portfolio/ntc/6c7249e0a66a0a42/Normal-output.webp" aria-label="Normal 重建完整贴图"><img src="https://oss.kiiye9697.cn/portfolio/ntc/66245a915546628f/Normal-output.webp" alt="Curtain_Red Normal NTC 重建" width="640" height="640" loading="lazy" decoding="async"><span>Normal</span></a><a href="https://oss.kiiye9697.cn/portfolio/ntc/8d71e5c933de5008/Metalness-output.webp" aria-label="Metalness 重建完整贴图"><img src="https://oss.kiiye9697.cn/portfolio/ntc/18d31fc11336a87d/Metalness-output.webp" alt="Curtain_Red Metalness NTC 重建" width="640" height="640" loading="lazy" decoding="async"><span>Metalness</span></a><a href="https://oss.kiiye9697.cn/portfolio/ntc/0bc19a34803f635f/Smoothness-output.webp" aria-label="Smoothness 重建完整贴图"><img src="https://oss.kiiye9697.cn/portfolio/ntc/9836f1922000c848/Smoothness-output.webp" alt="Curtain_Red Smoothness NTC 重建" width="640" height="640" loading="lazy" decoding="async"><span>Smoothness</span></a><a href="https://oss.kiiye9697.cn/portfolio/ntc/d37f19f055536af9/AO-output.webp" aria-label="AO 重建完整贴图"><img src="https://oss.kiiye9697.cn/portfolio/ntc/1e4ec3f4b12d3424/AO-output.webp" alt="Curtain_Red AO NTC 重建" width="640" height="640" loading="lazy" decoding="async"><span>AO</span></a></div></div></div><figcaption>图 1. Curtain_Red 的配对通道与实际 latent 预览，来自同一份解码模型。通道图可打开完整图；网络连线仅示意层间连接。</figcaption></figure>

### 误差指标怎么读

MSE 是像素差值的平方平均数，越小越接近原图。PSNR 将同一误差换成 dB，越高越好。本页将像素缩放到 0～1：MSE 为 0.0001 时，PSNR 为 40dB，均方根误差约为 2.55/255。

差值图将像素差异放大 8 倍，亮度表示偏差大小。法线和光滑度误差会改变高光与材质边界，因此逐通道指标需要与最终光照结果一起分析。

训练时可以提高某些通道的 loss 权重，让优化器更重视它们。PSNR 则用来统计还原误差，二者各有用途。

## Implementation

### 从原始贴图到运行时材质

```text
Unity 材质及贴图
  → 收集通道、颜色空间和采样设置
  → PNG + manifest：明确每张图的通道语义
  → RTXNTC CLI：共同优化 latent 网格与解码网络
  → .ntc：mip 映射、latent、INT8 权重、scale、bias
  → 模型校验与 GPU 资源创建
  → 纹理组资产 + Renderer/材质槽绑定
  → 材质访问入口：解码、过滤、组装 SurfaceData
  → URP 光照、阴影和后处理
```

输入按材质组组织。BaseColor 的 RGB 按源贴图的 sRGB 设置处理；Normal、Metallic、Smoothness 和 AO 作为数值通道处理。URP 的 MetallicGlossMap 从 R 取金属度、A 取光滑度，OcclusionMap 从 G 取 AO。若材质使用 BaseMap alpha 存光滑度，绑定时保留这一约定，避免把它同时解释为透明度。

烘焙会保留 alpha，包括带调色板透明度的 PNG，以及第四个分量标记为 RGBX 的部分 TIFF。通道提取完成后，manifest 写入 `channelSwizzle`、`isSRGB`、`semantics` 和可选的 `lossFunctionScale`，让训练输入与 Unity 的材质含义一致。

纹理组用源材质的 GUID 与 local ID 建立身份，场景保存 Renderer 和材质槽的资产引用。移动资源文件后仍可找到对应组。每组还保存原材质的恢复路径、Direct 材质模板和各贴图的 wrap、filter、aniso、mip bias；UV 变换沿用 URP/Lit 共用 BaseMap ST 的约定。

### 烘焙与训练参数

<figure class="report-figure ntc-figure"><a href="/images/ntc/ntc-training.svg?v=9a02aa4511" aria-label="查看完整示意图"><img src="/images/ntc/ntc-training.svg?v=9a02aa4511" width="980" height="390" alt="图 2. 训练中同时优化特征与网络。下方为配套 SDK 默认阶段阈值，与历史训练曲线分开记录。" loading="lazy" decoding="async"></a><figcaption>图 2. 训练中同时优化特征与网络。下方为配套 SDK 默认阶段阈值，与历史训练曲线分开记录。</figcaption></figure>

烘焙窗口当前的参数如下。

| 参数 | 数值 | 在链路中的作用 |
| --- | ---: | --- |
| 训练步数 | 100,000 | 调整参数 10 万次；质量是否继续改善看训练曲线 |
| 表示预算 | 16 bpp | 每个像素整组通道的目标 bit 数；SDK 据此选择网格，文件还包含权重等信息 |
| Metalness loss scale | 24 | 让训练更重视金属度误差，不表示误差缩小 24 倍 |
| Smoothness loss scale | 16 | 让训练更重视光滑度误差，帮助保留高光变化 |
| Generate mips | 开启 | 训练并保存 mip 链的映射 |
| GDeflate | 关闭 | 输出 Unity 当前容器读取路径支持的数据 |

每次烘焙会保存参数、manifest、训练日志和输入输出的哈希，方便以后找到生成这份 `.ntc` 的那次任务。

`lossFunctionScale` 会乘到对应通道误差的梯度上。这里提高金属度和光滑度的权重，是为了更重视高光和材质分界；调整后仍要查看各通道和最终材质的效果。

烘焙工具调用形式为：

```text
ntc-cli --loadManifest manifest.json -g -c -S 100000 -b 16 --gdeflate off -D -o material.ntc
```

未在窗口单独覆盖的参数来自配套 SDK：网络学习率 0.005、网格学习率 0.1、batch 上限 64 KPixels、randomSeed 0、stableTraining false。实际 batch 还受当前纹理像素数限制。学习率采用 cosine schedule；配套实现以 95% 步数作为 latent 冻结阈值，以 96% 和 98% 作为 FP8、INT8 细化阈值，Unity 读取其中受支持的 INT8 表示。对应代码见 [SDK 的训练循环](https://github.com/NVIDIA-RTX/RTXNTC-Library/blob/7ab602cb9b42ee3856e63c7a6b5e9575af051a4c/src/TextureSet.cpp) 和 [训练参数定义](https://github.com/NVIDIA-RTX/RTXNTC-Library/blob/7ab602cb9b42ee3856e63c7a6b5e9575af051a4c/include/libntc/ntc.h)。

两份早期训练日志分别对应 SponzaBricks 和 MetalPlates013，各记录 100 个检查点，训练到 100,000 步时的 PSNR 分别为 51.37 dB 和 46.50 dB。日志未保存学习率、seed 和通道权重；图中的两条曲线只对应这两次运行，当前场景三组材质的还原结果在后文单独展示。

![两组历史训练的 PSNR 与归一化重建误差](https://oss.kiiye9697.cn/portfolio/ntc/7b75951b6d0c52e9/training-curves.svg)

曲线中的 MSE 用 `10^(-PSNR/10)` 从日志 PSNR 换算，表示归一化重建误差；原始优化器的加权 loss 没有记录。参数表、原始检查点和图表数据在页面的数据下载中保留。

### 解码与纹理过滤

当前 Unity 解码器读取的模型为 `48 → 64 → 48 → 32 → 16`，使用 RowMajor INT8 权重、每层 scale/bias 和 HGELUClamp 激活。创建 GPU 资源前检查拓扑、布局、通道数和容器编码，避免把不匹配的模型送入固定尺寸的 Shader。

一次 texel 访问经过以下步骤：

1. 从目标图像 mip 的描述找到 `neuralMip`、位置缩放和位置 LOD。
2. 在 `neuralMip` 与下一层读取 latent 特征，合并为 32 个输入。
3. 加入多频位置编码和 LOD，形成 48 个网络输入。
4. 依次执行四层网络，并在隐藏层复现量化与 HGELUClamp。
5. 返回 16 个输出槽，再按布局取出材质需要的通道。

<figure class="report-figure ntc-figure"><a href="/images/ntc/ntc-decode.svg?v=e6605d876b" aria-label="查看完整示意图"><img src="/images/ntc/ntc-decode.svg?v=e6605d876b" width="980" height="345" alt="图 3. 当前 Unity 解码器的数据路径。一次显式 texel 访问返回整组通道。" loading="lazy" decoding="async"></a><figcaption>图 3. 当前 Unity 解码器的数据路径。一次显式 texel 访问返回整组通道。</figcaption></figure>

INT8 描述的是权重存储与隐藏层的数值约定。当前可移植 HLSL 路径把 INT8 权重展开成 float 做点积，没有接入 Tensor Core 或 cooperative vector 指令。

`LoadMaterialTexel` 对应显式 texel/mip 访问，一次推理返回整组通道。`SampleMaterialTextures` 在其外处理过滤、颜色空间与材质语义，返回 `NtcMaterialSamples`。因此双线性过滤需要重建邻近四个 texel；三线性还需要两个 mip。各向异性会进一步增加采样次数。采样约定相同的 BaseColor、Normal、Mask、AO 共用一次过滤结果，约定不同的贴图分别访问。

早期实现分别展开每个 corner、mip 和材质角色的网络，产生了大量重复 Shader 代码，增加首次驱动编译成本。当前实现通过循环共用一个解码调用点；过滤所需的推理次数保持不变。整场景开销见 Results。

latent 在支持采样与线性过滤时使用 BGRA4 16-bit 存储，否则展开成 RGBA32。展开只改变 GPU 存储，每个 4-bit 值按相同特征顺序还原。运行时显存应按实际创建的格式统计，不能直接用 `.ntc` 文件大小替代。

<figure class="report-figure ntc-figure"><a href="/images/ntc/ntc-filtering.svg?v=2f75b6768b" aria-label="查看完整示意图"><img src="/images/ntc/ntc-filtering.svg?v=2f75b6768b" width="1000" height="305" alt="图 4. 双线性与三线性过滤的 texel 重建次数；相同采样约定的材质角色复用过滤结果。" loading="lazy" decoding="async"></a><figcaption>图 4. 双线性与三线性过滤的 texel 重建次数；相同采样约定的材质角色复用过滤结果。</figcaption></figure>

### Shader 的调用位置

<figure class="report-figure ntc-figure"><a href="/images/ntc/ntc-urp.svg?v=60b8eaaa0f" aria-label="查看完整示意图"><img src="/images/ntc/ntc-urp.svg?v=60b8eaaa0f" width="980" height="340" alt="图 5. NTC 在 URP 中的调用位置：纹理访问、SurfaceData 和光照计算。" loading="lazy" decoding="async"></a><figcaption>图 5. NTC 在 URP 中的调用位置：纹理访问、SurfaceData 和光照计算。</figcaption></figure>

Forward 路径的调用关系是：

```text
NtcLitDirect_URP.shader / NtcForward
  → InitializeStandardLitSurfaceData
    → SampleMaterialTextures(uv, ddx(uv), ddy(uv))
      → NtcSampleFiltered
        → LoadMaterialTexel
          → NtcSampleTextureSet
            → NtcPrepareNetworkInputs + NtcEvaluateLayer0…3
  → InitializeInputData
  → UniversalFragmentPBR
  → Fog 与后续后处理
```

NTC 接在材质纹理读取与还原处，之后仍由 URP 计算 PBR 光照。BaseColor tint、法线强度、Metallic、Smoothness、AO 强度及相应材质开关继续作用于重建结果。

Shader 还提供 ShadowCaster、DepthOnly、DepthNormals。普通不透明材质的 DepthOnly 与 ShadowCaster 不需要解码纹理；Alpha Clip 需要读取 alpha 决定裁剪，DepthNormals 需要还原切线空间法线。评估成本时需要把这些 pass 一起计入。

| 源码入口 | 负责的工作 |
| --- | --- |
| [NtcBakeWindow](https://github.com/kiiye9697/NTCinUnity/blob/0439050/unity-plugin/Editor/NtcBakeWindow.cs) | 提取输入、生成 manifest、启动训练队列 |
| [NtcTextureSetAsset](https://github.com/kiiye9697/NTCinUnity/blob/0439050/unity-plugin/Runtime/NtcTextureSetAsset.cs) | 组身份、模板、恢复路径与采样设置 |
| [NtcContainerReader](https://github.com/kiiye9697/NTCinUnity/blob/0439050/unity-plugin/Runtime/NtcContainerReader.cs) / [NtcAssetBuilder](https://github.com/kiiye9697/NTCinUnity/blob/0439050/unity-plugin/Runtime/NtcAssetBuilder.cs) | 读取容器、校验模型、上传 latent 和权重 |
| [NtcMaterialSampling.cs](https://github.com/kiiye9697/NTCinUnity/blob/0439050/unity-plugin/Runtime/NtcMaterialSampling.cs) | 绑定 GPU 数据与 URP 材质参数 |
| [NtcMaterialSampling.hlsl](https://github.com/kiiye9697/NTCinUnity/blob/0439050/unity-plugin/Shaders/NtcMaterialSampling.hlsl) | 统一访问、过滤和通道组装 |
| [NtcInference.hlsl](https://github.com/kiiye9697/NTCinUnity/blob/0439050/unity-plugin/Shaders/NtcInference.hlsl) | 特征采样、位置编码、固定网络推理 |
| [NtcLitDirect_URP.shader](https://github.com/kiiye9697/NTCinUnity/blob/0439050/unity-plugin/Shaders/NtcLitDirect_URP.shader) | 将纹理组接入 SurfaceData 和 URP 各 pass |
| [NtcSceneController](https://github.com/kiiye9697/NTCinUnity/blob/0439050/unity-plugin/Runtime/NtcSceneController.cs) | 模式切换、组生命周期与原材质恢复 |

### 四种运行方式与内存生命周期

| 模式 | 解码时机 | 常驻内容 |
| --- | --- | --- |
| Original | 普通纹理采样 | 原图与原材质 |
| InferenceOnLoad | 加载后整图 Compute 解码 | 解码后的 PBR 纹理与必要数据 |
| InferenceOnSample | 根据可见性和预算调度 tile Compute 解码 | latent、权重、受预算限制的 tile cache |
| InferenceOnSampleDirect | fragment 访问时直接推理 | latent、权重、回退材质需要的原图 |

Direct 材质准备好后，可解除对应原材质的引用，再调用 `Resources.UnloadUnusedAssets` 回收原图。仍被其他材质使用的共享纹理继续保留。恢复 Original 时先加载恢复材质，确认恢复成功后再替换 Renderer、释放 NTC 资源。

当前 Direct 接入标准 URP/Lit 的不透明与 Alpha Clip Metallic 材质。透明、视差、Specular 工作流、detail、clear coat、纹理 emission 等组使用原材质。Sponza 示例包含 24 组，其中 22 组使用 Direct，2 组保留原材质。

## Results

A/B 页面使用同一路径逐帧导出的两段画面，拖动条只改变两幅画面的可见区域。固定机位向前移动 1.5m，16 秒、30fps；相机、打光、曝光及后处理保持一致。录像用于查看重建效果，帧耗由独立 Player 测量。

<figure class="ntc-figure"><div class="ntc-scene-pair"><a href="/ntc/#viewer"><img src="https://oss.kiiye9697.cn/portfolio/ntc/7fcfa689f84fba49/original.webp" alt="Unity Sponza 同机位 Original 原材质" width="1280" height="720" loading="lazy" decoding="async"><span>Original 原材质</span></a><a href="/ntc/#viewer"><img src="https://oss.kiiye9697.cn/portfolio/ntc/833d9742db6670bd/ntc-direct.webp" alt="Unity Sponza 同机位 NTC Direct" width="1280" height="720" loading="lazy" decoding="async"><span>NTC Direct</span></a></div><figcaption>图 6. Unity 录制的同机位画面。左为原材质，右为 NTC Direct；点击进入可拖动的 A/B 对比。</figcaption></figure>

通道示例保留输入、重建和差值图，以及逐通道 PSNR。浏览器先加载缩略图，放大时加载无损通道图。图片、视频和原始数据使用内容哈希 URL 通过 OSS/CDN 分发。

### 三组材质的还原结果

下面三组都比较 Color 的 mip 0。原图与还原图一一配对，曲线也从这组像素计算；模型和图像的哈希保存在[对应清单](https://oss.kiiye9697.cn/portfolio/ntc/5a74755a4459988b/sampling-correspondence.json)。这里比较源贴图；场景 A/B 比较 Unity 导入后的材质。

这项测试把取样点从一个像素中心移向相邻像素。Point 只取最近像素，Bilinear 混合周围四个像素。左图都与原图的双线性结果比较，包含取样方式本身的差异；右图让两边用相同方式，单独看 NTC 重建误差。曲线越低越接近参考，纵轴表示像素误差。

#### 红色挂毯 · Curtain_Red / Color

源文件：`Fabric_Curtain_Diffuse_Red.tif`；比较尺寸：1024 × 1024。

<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px">
<figure style="margin:0"><a href="https://oss.kiiye9697.cn/portfolio/ntc/b129ee894f25c71e/Color-input.webp"><img loading="lazy" decoding="async" width="640" height="640" style="width:100%;height:auto" src="https://oss.kiiye9697.cn/portfolio/ntc/e6e1c6d9640cfbd9/Color-input.webp" alt="Curtain_Red Color Original 源贴图（无 NTC）"></a><figcaption>原始贴图</figcaption></figure>
<figure style="margin:0"><a href="https://oss.kiiye9697.cn/portfolio/ntc/fb7e89ea48163ec1/Color-output.webp"><img loading="lazy" decoding="async" width="640" height="640" style="width:100%;height:auto" src="https://oss.kiiye9697.cn/portfolio/ntc/7c540df57660302b/Color-output.webp" alt="Curtain_Red Color NTC 重建"></a><figcaption>NTC 还原</figcaption></figure>
</div>

![Curtain_Red 的无 NTC 与 NTC 采样对照，以及相同过滤方式的重建误差](https://oss.kiiye9697.cn/portfolio/ntc/860490de4c9cf381/Curtain_Red-sampling-comparison.svg)

#### 地面 · Floor / Color

源文件：`Floor_Diffuse.tif`；比较尺寸：2048 × 2048。

<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px">
<figure style="margin:0"><a href="https://oss.kiiye9697.cn/portfolio/ntc/a43b056e64e21781/Color-input.webp"><img loading="lazy" decoding="async" width="640" height="640" style="width:100%;height:auto" src="https://oss.kiiye9697.cn/portfolio/ntc/236208ad2775ca6a/Color-input.webp" alt="Floor Color Original 源贴图（无 NTC）"></a><figcaption>原始贴图</figcaption></figure>
<figure style="margin:0"><a href="https://oss.kiiye9697.cn/portfolio/ntc/65332ec9dfd44cd8/Color-output.webp"><img loading="lazy" decoding="async" width="640" height="640" style="width:100%;height:auto" src="https://oss.kiiye9697.cn/portfolio/ntc/ded43a3c3cb200bf/Color-output.webp" alt="Floor Color NTC 重建"></a><figcaption>NTC 还原</figcaption></figure>
</div>

![Floor 的无 NTC 与 NTC 采样对照，以及相同过滤方式的重建误差](https://oss.kiiye9697.cn/portfolio/ntc/51a8cbadb39d577d/Floor-sampling-comparison.svg)

#### 石柱 · Column_A / Color

源文件：`Column_A_Diffuse.tif`；比较尺寸：2048 × 2048。

<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px">
<figure style="margin:0"><a href="https://oss.kiiye9697.cn/portfolio/ntc/edd04d70a14e2687/Color-input.webp"><img loading="lazy" decoding="async" width="640" height="640" style="width:100%;height:auto" src="https://oss.kiiye9697.cn/portfolio/ntc/92dfef14f2d4e7b3/Color-input.webp" alt="Column_A Color Original 源贴图（无 NTC）"></a><figcaption>原始贴图</figcaption></figure>
<figure style="margin:0"><a href="https://oss.kiiye9697.cn/portfolio/ntc/0981482f32dda888/Color-output.webp"><img loading="lazy" decoding="async" width="640" height="640" style="width:100%;height:auto" src="https://oss.kiiye9697.cn/portfolio/ntc/51a494d196f89468/Color-output.webp" alt="Column_A Color NTC 重建"></a><figcaption>NTC 还原</figcaption></figure>
</div>

![Column_A 的无 NTC 与 NTC 采样对照，以及相同过滤方式的重建误差](https://oss.kiiye9697.cn/portfolio/ntc/b43d145cfda91363/Column_A-sampling-comparison.svg)

![各材质、各通道相对 Original 源图的 MSE，无 NTC 的自比较误差为零](https://oss.kiiye9697.cn/portfolio/ntc/4af3d7ec5f2f247c/channel-mse.svg)

每组固定 2048 个采样位置、65 个横向亚像素相位，纵向相位为 0.37，seed 为 20261127。指标在存储 RGB 的 UNORM8 域计算；尺寸不同时，源图先双线性缩放到 NTC 分辨率。原始数据：[采样曲线 CSV](https://oss.kiiye9697.cn/portfolio/ntc/d017ecca8067ce71/interpolation-loss.csv)、[通道 MSE CSV](https://oss.kiiye9697.cn/portfolio/ntc/e3ac1e531ca1ee66/channel-mse.csv)。

### 阶段一：四条运行路径的 GPU 成本

2026-12-02，重新构建启用 Frame Timing Stats 的独立 Player。在 RTX 5080、Unity 2021.3.33f1、D3D12、640×360 下，每条路径启动三个独立进程，每次预热 10 帧、采样 30 帧。统一限到 5 FPS，以下耗时来自 GPU 时间戳；帧率限制引入的主线程等待不计为 GPU 绘制耗时。

| 运行路径 | GPU P50 / P95（ms） | 进程本地显存（MiB） | 解码纹理缓存（MiB） |
| --- | ---: | ---: | ---: |
| Original | 0.204 / 0.221 | 592.5 | 0 |
| 加载时全量解码 | 0.235 / 0.250 | 2214.1 | 1500.0 |
| 按需解码缓存 | 0.236 / 0.248 | 958.8 | 246.7 |
| Direct | 67.061 / 85.241 | 829.5 | 0 |

本轮三条 NTC 路径的 GPU 耗时和显存均高于 Original。缓存解码的绘制成本接近原材质，但会生成大块可写纹理；Direct 省去了这块缓存，却持续执行逐像素网络推理，成为当前实现的主要耗时来源。

按需缓存设置了 256MiB 预算，实际驻留 10 组材质，其余 14 组因预算不足回退原材质。相对全量解码减少的约 1255MiB 进程显存包含这一回退策略的影响，不代表 24 组材质全部采用 NTC 时的节省。

![四种运行路径的 GPU 时间、进程显存和解码缓存对照](https://kiiyeblog.oss-cn-beijing.aliyuncs.com/portfolio/ntc/stages/6808d59ec7e11dae/stage01-gpu-memory.svg)

统计采用三次独立测试各自 P50、P95 的中位数。测试保留本机驱动缓存，未注入 RenderDoc；UE 编辑器与间歇性 Godot 任务保持运行，整卡遥测随本地记录保存。本轮整卡最高 58°C、约 170W。这组数据用于当前实现的成本定位，不与旧测试的帧间隔直接比较。

现阶段的结论是：材质链路已经接通，运行成本仍需降低。`.ntc` 文件大小、运行时 GPU latent、解码缓存及回退原图分别统计，压缩文件较小不能直接推导为运行时更省显存。后续先检查缓存通道重复分配，再定位 Direct 的重复推理和过滤开销。

本阶段附件：[逐次结果](https://kiiyeblog.oss-cn-beijing.aliyuncs.com/portfolio/ntc/stages/3729fc649410dd8f/stage01-trials.csv)、[逐帧数据](https://kiiyeblog.oss-cn-beijing.aliyuncs.com/portfolio/ntc/stages/f3e804bb2cd17cbc/stage01-frames.csv)、[汇总](https://kiiyeblog.oss-cn-beijing.aliyuncs.com/portfolio/ntc/stages/90d522d940975377/stage01-summary.csv)、[测量条件](https://kiiyeblog.oss-cn-beijing.aliyuncs.com/portfolio/ntc/stages/fc48618dcc0592eb/stage01-method.json)。原始日志、截图、二进制校验值及中止记录保存在本地阶段档案。

### 阶段二：合并 AO 与 Mask 解码缓存

阶段一的全量解码缓存占 1500MiB。当前缓存分别存储 Color RGBA8、Normal RGBA8、Mask RGBA16 和 AO RGBA8，共 20 bytes/texel。Mask 仅使用 R 通道保存 Metallic、A 通道保存 Smoothness，G 通道空闲；URP 的 OcclusionMap 从 G 通道读取 AO。

本阶段将 AO 写入 Mask.G，让 MetallicGlossMap 与 OcclusionMap 共用一张缓存。Color、Normal、Metallic 和 Smoothness 的缓存精度保持不变，AO 则从单独 RGBA8 的通道改为 Mask 的 16-bit G 通道。同时处理共享引用的释放、mip 生成、显存去重统计和缓存预算预测。

同一份 Player 只切换打包开关，每种布局启动三个独立进程，其余条件保持 640×360、5 FPS、预热 10 帧、采样 30 帧。

| 测量 | 独立 AO 缓存 | AO 写入 Mask.G |
| --- | ---: | ---: |
| 完整解码缓存（MiB） | 1500.0 | 1200.0 |
| 进程本地显存中位数（MiB） | 2207.8 | 1906.8 |
| 256MiB 预算下驻留材质组 | 10 | 12 |
| 因预算不足回退的材质组 | 14 | 12 |

![AO 与 Mask 共用缓存前后的缓存占用及进程显存](https://kiiyeblog.oss-cn-beijing.aliyuncs.com/portfolio/ntc/stages/dda46aa13e7692a2/stage02-cache-packing.svg)

完整解码缓存减少 300MiB，即 20%；进程显存中位数减少约 301MiB，即 13.6%。两种全量解码布局覆盖相同 24 组材质，failedGroups=0。预算驻留另做同机位前后检查：在相同 256MiB 上限内，驻留组数从 10 增至 12；两种覆盖率不同的预算画面不用于计算纯压缩率。

打包前后截图相对同一基线的最大 RGB 字节差为 2/255，未打包布局重复截图的最大差也为 2/255。原始截图与共享缓存生命周期检查保留在本地。GPU 耗时同时记录，但本轮未打包样本波动较大，后台图形任务没有隔离，本阶段不把时间差写成神经网络加速比。

这项改动默认关闭，作为[缓存布局实验分支](https://github.com/kiiye9697/NTCinUnity/tree/codex/ntc-cache-packing-20261202)保留，`Run-NtcBenchmark.ps1 -PackAoInMask` 可启用。打包后的全量解码显存仍约 1907MiB，高于 Original 的约 593MiB；它减少了一项重复分配，整体收益尚未成立。数据：[逐次结果](https://kiiyeblog.oss-cn-beijing.aliyuncs.com/portfolio/ntc/stages/24d0484751fa5b7f/stage02-trials.csv)、[汇总](https://kiiyeblog.oss-cn-beijing.aliyuncs.com/portfolio/ntc/stages/3d5edc8185a87daf/stage02-summary.csv)、[实验条件与截图差异](https://kiiyeblog.oss-cn-beijing.aliyuncs.com/portfolio/ntc/stages/e95fe308d4606bb6/stage02-method.json)。

下一阶段单独定位 Direct。当前 [Direct 层评估源码](https://github.com/kiiye9697/NTCinUnity/blob/6c37a0c/unity-plugin/Shaders/NtcInference.hlsl)把 INT8 权重解包为浮点再执行点积；过滤又会对多个 texel 和 mip 调用网络。Compute 解码有独立的 DP4A 编译分支，不能把该分支的效率视为当前 Direct 的效率。实际 GPU 指令和过滤调用次数仍需分别测量。

### 历史阶段：原图卸载与容器按需读取

Unity 2021.3.33f1、Windows x64、D3D12、RTX 5080；相机输出为 960×540 的 RenderTexture。固定机位 `(1, 2.1, 7.5)`、Euler `(0, 199, 0)`、FOV 50，使用场景原始光照；展示录像使用前文的日光方案。前后测试包的场景、Shader 和贴图数据相同，仅替换 Runtime 程序集测试容器读取方式，并核对场景资源哈希。

每种配置使用三个独立 Player 进程，每轮预热 60 帧、采样 120 帧，共 360 个样本。关闭 VSync 与目标帧率限制，驱动磁盘缓存沿用本机状态。计时阶段不注入 RenderDoc；截图和读回在采样结束后执行。

| 配置 | 帧间隔 P50 / P95（ms） | 进程显存（MiB） | 进程私有内存（MiB） |
| --- | ---: | ---: | ---: |
| Original | 0.86 / 1.02 | 632.0 | 1029.7 |
| Direct，保留原图 | 170.25 / 202.36 | 953.7 | 1554.7 |
| Direct，卸载原图 | 167.79 / 205.07 | 877.4 | 1468.8 |
| Direct，卸载原图 + 容器按需读取 | 178.83 / 205.52 | 877.5 | 1341.1 |

帧间隔为 Player 连续样本之间的实际墙钟时间，包含调度与 GPU 回压；本次包未返回独立 GPU 时间戳。显存取 Player 内 DXGI local CurrentUsage，私有内存取 Windows PrivateUsage，表中内存为三轮采样后用量的中位数。

![独立 Player 的帧间隔、进程显存与私有内存对照](https://oss.kiiye9697.cn/portfolio/ntc/7f6280bd067da118/performance-comparison.svg)

卸载原图后，进程显存减少约 76.25 MiB。容器按需读取进一步减少约 127.70 MiB 私有内存和 119.83 MiB Working Set，显存基本不变。上传时只读取选定网络与 latent 的 BufferView，GPU 数据创建后不再持有整份二进制 chunk。

24 份容器、1080 个数据区段的 eager 与按需读取结果逐字节一致。场景前后截图的最大 RGB 字节差为 2/255，与基线重复拍摄的最大差相同；`Original → Direct → Original → Direct` 连续切换完成了资源回收、恢复及实际绘制。

这条 Direct 实现目前比原材质慢，显存也更高。卸载原图和按需读取容器已经减少了驻留资源，接下来仍要优化逐像素解码与过滤。

抓帧单独执行。留存的 Original 帧包含 492 个 draw、8 个 dispatch，Direct 帧包含 482 个 draw、8 个 dispatch；原始 `.rdc` 与运行日志保存在本地。公开附件保留[逐轮结果](https://oss.kiiye9697.cn/portfolio/ntc/54b908fc0bbb49e0/performance-trials.csv)、[逐帧数据](https://oss.kiiye9697.cn/portfolio/ntc/a50969c34ff457d5/performance-frames.csv)、[测量方法](https://oss.kiiye9697.cn/portfolio/ntc/92f22a9683cc6012/performance-method.json)和[前后截图误差](https://oss.kiiye9697.cn/portfolio/ntc/f8883cede98e7e9c/render-comparison.json)。


## Tools

| 工具 | 输入与输出 | 用途 |
| --- | --- | --- |
| `NtcBakeWindow` | Unity 材质 → 训练任务与纹理组资产 | 离线数据准备及烘焙 |
| `Prepare-NtcShowcase.ps1` | 插件源码与现有场景 → 可复现的项目配置 | 同步源码、准备绑定和构建输入 |
| `NtcShowcasePresenter` / `Record-NtcShowcase.ps1` | 相同相机路径 → Original、Direct 成对录像 | 实际画面与 A/B |
| `Build-NtcReview.py` | 重建结果 → 通道图、差值和指标 | 检查重建含义和误差 |
| `Export-NtcPortfolio.py` | 本地结果与训练日志 → 公开媒体和 CSV/JSON | 整理技术报告附件 |
| `Run-NtcBenchmark.ps1` | 独立 Player → 帧样本、内存、截图与可选 `.rdc` | 性能与内存对照 |
| `Analyze-NtcCapture.py` | `.rdc` → draw/dispatch 耗时、纹理列表、Shader 反汇编 | 定位具体 GPU 成本 |

## References

### Paper & Talk

算法起点是 Vaidyanathan 等人的 SIGGRAPH 2023 论文 [Random-Access Neural Compression of Material Textures](https://research.nvidia.com/labs/rtr/neural_texture_compression/)。论文提出联合压缩材质贴图并支持随机访问的表示；本文的容器、网络布局和量化流程以配套 [NVIDIA RTXNTC](https://github.com/NVIDIA-RTX/RTXNTC) 与 [RTXNTC-Library](https://github.com/NVIDIA-RTX/RTXNTC-Library) 实现为准。

### Other Posts

显存采集使用 Windows [IDXGIAdapter3::QueryVideoMemoryInfo](https://learn.microsoft.com/en-us/windows/win32/api/dxgi1_4/nf-dxgi1_4-idxgiadapter3-queryvideomemoryinfo) 的进程用量；抓帧分析使用 [RenderDoc](https://github.com/baldurk/renderdoc)。
