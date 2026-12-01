import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';

const mediaRoot=path.resolve(process.argv[2]||'');
const templatePath=process.argv[3];
if(!process.argv[2]||!templatePath)throw new Error('Supply exported media directory and NTC review HTML template.');
const preview=process.env.NTC_PREVIEW_MEDIA;
const manifest=preview?{}:JSON.parse(await fs.readFile('src/lib/ntc-media.json','utf8'));
const url=name=>preview?new URL(name,preview).href:manifest[name]?.url||(()=>{throw new Error(`Missing uploaded media: ${name}`)})();
const report=JSON.parse(await fs.readFile(path.join(mediaRoot,'review-data.json'),'utf8'));
const inventory=JSON.parse(await fs.readFile(path.join(mediaRoot,'material-inventory.json'),'utf8'));
const correspondence=JSON.parse(await fs.readFile(path.join(mediaRoot,'sampling-correspondence.json'),'utf8'));
if(report.modelIdentitySource!=='decode')throw new Error('Review lacks decode-time model identity');
const unique=(rows,key)=>{const values=rows.map(r=>r[key]);if(new Set(values).size!==values.length)throw new Error(`Duplicate ${key} in NTC data`);};
unique(report.materials,'name');unique(inventory,'material');unique(inventory,'stableId');unique(correspondence,'material');
if(correspondence.length!==report.materials.length)throw new Error('Incomplete NTC comparison set');
for(const material of report.materials){
  const binding=inventory.find(m=>m.material===material.name);
  const comparison=correspondence.find(c=>c.material===material.name);
  const channel=material.channels.find(c=>c.name==='Color');
  if(!binding||!comparison||!channel||!material.stableId||!material.ntcSha256||
    !/^[a-f0-9]{64}$/.test(material.ntcSha256)||
    material.stableId!==binding.stableId||material.stableId!==comparison.stableId||
    material.ntcSha256!==binding.sha256||material.ntcSha256!==comparison.ntcSha256||
    comparison.channel!=='Color'||comparison.mip!==0||
    comparison.original!==channel.input||comparison.ntc!==channel.output||
    comparison.originalPreview!==channel.inputPreview||comparison.ntcPreview!==channel.outputPreview||
    JSON.stringify(comparison.sourceSize)!==JSON.stringify(channel.sourceSize)||
    JSON.stringify(comparison.comparisonSize)!==JSON.stringify(channel.outputSize))
    throw new Error(`Mismatched image/model/curve data: ${material.name}`);
}
// Uploaded URLs must describe the exact local bytes used by this build.
if(!preview)for(const name of new Set(['review-data.json','material-inventory.json','sampling-correspondence.json',
  ...correspondence.flatMap(c=>[c.curve,c.original,c.ntc,c.originalPreview,c.ntcPreview])])){
  const hash=createHash('sha256').update(await fs.readFile(path.join(mediaRoot,name))).digest('hex');
  if(manifest[name]?.sha256!==hash)throw new Error(`Uploaded media differs from local snapshot: ${name}`);
}
const comparisons=correspondence.map(c=>({
  ...c,curve:url(c.curve),original:url(c.original),ntc:url(c.ntc),originalPreview:url(c.originalPreview),ntcPreview:url(c.ntcPreview)
}));
for(const m of report.materials){for(const c of m.channels)for(const k of ['input','output','diff','inputPreview','outputPreview','diffPreview'])if(c[k])c[k]=url(c[k]);m.latentImages=m.latentImages.map(url);if(m.latentPreviews)m.latentPreviews=m.latentPreviews.map(url);m.weights=url(m.weights);if(m.layers)m.layers=m.layers.map(layer=>(String(layer).match(/\d+/g)||[]).join(' → '));}
let html=await fs.readFile(templatePath,'utf8');
html=html.replace('__REVIEW_DATA__',JSON.stringify(report).replaceAll('<','\\u003c'));
html=html.replace('<title>NTC · A/B</title>','<title>NTC 材质纹理压缩 · 孙浩然</title><meta name="description" content="Unity URP 神经纹理压缩：同机位 A/B、输入输出原理图、通道画质、训练曲线、插值误差和训练参数。">');
if(!preview)html=html.replace('<style>',`<link rel="preconnect" href="${new URL(url('cover.webp')).origin}" crossorigin><style>`);
html=html.replace('<main>','<main><nav class="project-nav" aria-label="项目导航"><a href="/portfolio/#ntc-texture-compression">← 作品集</a><span class="spacer"></span><a href="#viewer">画面对比</a><a href="#materials">材质数据</a><a href="#principle">原理</a><a href="#case">实现</a><a href="https://github.com/kiiye9697/NTCinUnity">源码 ↗</a></nav>');
html=html.replace('preload="auto"','preload="metadata"').replace('preload="auto"','preload="metadata"');
for(const name of ['Original','NTC-Direct'])html=html.replace(`media/${name}.mp4?range=1`,url(`media/${name}.mp4`));
for(const name of ['original','ntc-direct'])html=html.replaceAll(`media/${name}.png`,url(`media/${name}.webp`));
for(const name of ['compressed-size','latent-layout','channel-quality'])html=html.replace(`figures/${name}.svg`,url(`figures/${name}.svg`));
html=html.replaceAll('<img ','<img loading="lazy" decoding="async" ');
html=html.replace('点击图片查看全尺寸。','页面使用轻量缩略预览，点击通道图查看无损全尺寸结果。');
const link=(file,label)=>`<a href="${url(file)}" target="_blank" rel="noreferrer">${label}</a>`;
const figure=(file,caption)=>`<figure class="research-figure"><a href="${url(file)}"><img loading="lazy" decoding="async" src="${url(file)}" alt="${caption}"></a><figcaption>${caption}</figcaption></figure>`;
const sections=`
<section class="research-section" id="training"><h2>训练记录与参数</h2><p>每一步训练都会用一批像素检查重建结果，再调整特征网格和网络。横轴是已经调整了多少步；左图 PSNR 越高，表示还原得越接近原图；右图 MSE 越低，表示像素差异越小。这两条记录来自 SponzaBricks 和 MetalPlates013，各训练了 10 万步。上方三组材质的画质看各自的对照图。</p>
${figure('training-curves.svg','历史训练 PSNR 与归一化 MSE · 200 个原始记录点')}
<details><summary>训练参数分别控制什么</summary><div class="table-scroll"><table><thead><tr><th>参数</th><th>含义</th><th>本案例中的记录</th></tr></thead><tbody>
<tr><td>表示预算：16 bpp</td><td>每个像素的整组通道目标预算为 16 bit</td><td>烘焙窗口默认值；最终文件还包含权重等信息</td></tr>
<tr><td>训练步数：100,000</td><td>执行 10 万次参数更新</td><td>更多步数会增加训练时间，质量是否继续提升看曲线</td></tr>
<tr><td>金属度 / 光滑度误差权重：24 / 16</td><td>训练时更重视这两个通道的差异</td><td>用于保留材质分界和高光；不是误差缩小倍数</td></tr>
<tr><td>生成 mip：开启</td><td>同时保存远距离使用的小尺寸层级</td><td>烘焙窗口默认值</td></tr>
<tr><td>额外文件压缩 GDeflate：关闭</td><td>输出当前 Unity 读取器支持的格式</td><td>烘焙命令</td></tr>
<tr><td>学习率：网络 0.005 / 网格 0.1</td><td>控制每次更新参数的幅度</td><td>配套 SDK 默认值；两类参数使用不同尺度</td></tr>
<tr><td>每批上限：64K 像素</td><td>一次更新最多抽取 65,536 个像素</td><td>实际数量也受纹理大小限制</td></tr>
<tr><td>随机种子 0 / stableTraining 关闭</td><td>固定抽样起点；未启用 SDK 的稳定训练选项</td><td>SDK 默认值，不表示跨设备逐位一致</td></tr>
<tr><td>两次历史训练的完整配置</td><td>日志未记录学习率、种子和通道权重</td><td>上表默认值不能当成历史运行参数</td></tr></tbody></table></div><p>表中默认配置与具体训练轮次分开记录。当前容器中的网络结构、mip、特征布局和通道信息见材质清单。</p></details>
<p class="data-links">${link('training-curves.csv','训练曲线 CSV')} · ${link('training-parameters.json','训练参数 JSON')}</p></section>
<section class="research-section" id="interpolation"><h2>采样误差：图片与曲线逐组对应</h2><p><label>材质 <select id="curveMaterial">${comparisons.map(c=>`<option value="${c.material}">${({Curtain_Red:"红色挂毯",Floor:"地面",Column_A:"石柱"})[c.material]||c.material} · ${c.material}</option>`).join('')}</select></label> · Color · mip 0 <span class="muted" id="curveStatus" role="status"></span></p>
<div class="curve-pair"><figure><a id="curveOriginalLink"><img id="curveOriginal" width="640" height="640" loading="lazy" decoding="async" alt="所选材质的 Original 源贴图，无 NTC"></a><figcaption>原始贴图</figcaption></figure><figure><a id="curveNtcLink"><img id="curveNtc" width="640" height="640" loading="lazy" decoding="async" alt="同一材质的 NTC Color 重建"></a><figcaption>NTC 还原</figcaption></figure></div>
<figure class="research-figure"><a id="curveLink"><img id="curvePlot" loading="lazy" decoding="async" alt="所选材质的 Original 与 NTC 采样对照曲线"></a><figcaption id="curveCaption"></figcaption><button id="curveRetry" hidden>重新加载</button></figure>
<p>把取样点从一个像素中心逐渐移向旁边的像素，每组都检查相同的 2,048 个位置，共移动 65 次。Point 只取最近的像素，Bilinear 混合周围四个像素。左图看两种取样方式与原图双线性结果相差多少；右图让两边使用相同的取样方式，单独观察 NTC 重建带来的误差。曲线越低越接近参考。</p>
<p class="muted">这里的 Original 指源贴图；尺寸不同时先按记录缩放到 NTC 分辨率，指标在 8-bit 存储 RGB 域计算。场景 A/B 中的 Original 是 Unity 导入后的原材质，两组对照分别记录。</p>
${figure('figures/channel-mse.svg','三组材质各通道的重建 MSE；Original 源图自比较为 0')}
<p class="data-links">${link('sampling-correspondence.json','图像、模型与曲线对应清单')} · ${link('interpolation-loss.csv','四条采样曲线 CSV')} · ${link('channel-mse.csv','Original / NTC 通道误差 CSV')} · ${link('training-parameters.json','探针参数')}</p>
<script>
(()=>{const records=${JSON.stringify(comparisons).replaceAll('<','\\u003c')};
const byId=id=>document.getElementById(id);
let loadVersion=0;
async function show(name){const c=records.find(r=>r.material===name);if(!c)return;const version=++loadVersion;
const images=['curveOriginal','curveNtc','curvePlot'].map(byId);for(const img of images){img.style.visibility='hidden';img.loading='eager';}byId('curveRetry').hidden=true;
byId('curveCaption').textContent=c.material+' / Color / 正在加载对应图片与曲线…';
byId('curveStatus').textContent='正在加载 '+c.material+' 的对应图片与曲线…';
byId('curveMaterial').value=name;byId('curveOriginal').src=c.originalPreview;byId('curveOriginalLink').href=c.original;
byId('curveNtc').src=c.ntcPreview;byId('curveNtcLink').href=c.ntc;byId('curvePlot').src=c.curve;byId('curveLink').href=c.curve;
try{await Promise.all(images.map(img=>img.decode()));if(version!==loadVersion)return;for(const img of images)img.style.visibility='visible';
byId('curveStatus').textContent='';byId('curveCaption').textContent=c.material+' / '+c.channel+' / mip '+c.mip+' / '+c.comparisonSize.join(' × ')+' · 图片和曲线来自同一组配对数据';}
catch{if(version===loadVersion){byId('curveStatus').textContent='加载失败，请点击下方重试';byId('curveCaption').textContent=c.material+' / 对应图片或曲线加载失败';byId('curveRetry').hidden=false;}}}
window.addEventListener('ntc-material-change',event=>show(event.detail.name));
byId('curveMaterial').onchange=event=>{const main=byId('material');const names=${JSON.stringify(report.materials.map(m=>m.name))};main.value=String(names.indexOf(event.target.value));main.dispatchEvent(new Event('change'));};
byId('curveRetry').onclick=()=>show(byId('curveMaterial').value);
show(records[0].material);})();
</script></section>
<section class="research-section" id="data"><h2>纹理数据与图表</h2><p>下载配对贴图、曲线和原始测量数据。24 组材质清单同时记录文件大小、分辨率、通道、采样设置和模型标识。</p>
<details><summary>查看 24 组材质的文件大小与解码方式</summary><div class="table-scroll"><table><thead><tr><th>材质</th><th>分辨率</th><th>.ntc</th><th>mip</th><th>解码方式</th></tr></thead><tbody>${inventory.map(m=>`<tr><td>${m.material}</td><td>${m.width} × ${m.height}</td><td>${(m.fileBytes/1048576).toFixed(2)} MiB</td><td>${m.mips}</td><td>${m.directUnsupportedReason?'保留原材质':'NTC 实时解码'}</td></tr>`).join('')}</tbody></table></div></details>
<p class="data-links">${link('experiment-data.zip','下载图表与实验数据包')} · ${link('review-data.json','通道质量数据')} · ${link('material-inventory.json','24 组材质清单')} · ${link('historical-metalplates-quality.csv','MetalPlates 逐通道质量')}</p>
<div class="figure-links">${link('figures/compressed-size.svg','压缩大小图')} · ${link('figures/channel-quality.svg','通道质量图')} · ${link('figures/latent-layout.svg','特征格式图')}<br>${report.materials.map(m=>link(`figures/${m.name}-pipeline.svg`,m.name+' 数据流程')).join(' · ')}</div></section>
<section class="research-section"><h2>源码与参考</h2><p>算法与离线训练基于论文和 NVIDIA RTXNTC；Unity 接入、资源管理、过滤及烘焙与展示工具的实现见工程源码。</p><p><a href="https://github.com/kiiye9697/NTCinUnity">Unity 实现与烘焙工具</a> · <a href="https://github.com/kiiye9697/NTCinUnity/blob/main/docs/%E5%B7%A5%E5%85%B7%E8%AF%B4%E6%98%8E.md">工具链说明</a></p><p>算法参考 Vaidyanathan、Salvi、Wronski、Akenine-Möller、Ebelin、Lefohn 的 <a href="https://research.nvidia.com/labs/rtr/neural_texture_compression/">Random-Access Neural Compression of Material Textures</a>（SIGGRAPH 2023）；离线压缩使用 <a href="https://github.com/NVIDIA-RTX/RTXNTC">NVIDIA RTXNTC</a>。</p><p class="muted">Sponza 场景与纹理：Frank Meinl / Crytek；原始模型 Marko Dabrovic；Morgan McGuire 整理；Kristijonas Jalnionis 的 PBR 转换与模型修正。本项目负责 NTC 烘焙、Unity 接入、调优、采样与展示工具。</p></section>`;
const explanation=`<div class="explanation-grid">
<section class="research-section" id="principle"><p class="section-kicker">原理</p><h2>用特征与网络表示整组贴图</h2><p>同一表面的颜色、法线和表面参数有共同结构。NTC 通过离线训练，把它们写进特征网格和一个小网络。运行时输入 UV 和细节层级，网络还原该位置的一组材质通道。</p><p>压缩后保存的是特征与权重。纹理访问增加了解码计算，存储大小、显存和帧耗分别测量。</p></section>
<section class="research-section" id="case"><p class="section-kicker">本案例的实现</p><h2>接入 Unity 的材质纹理访问</h2><p>烘焙工具收集 URP 材质的通道与采样设置，调用 RTXNTC 训练，输出 .ntc。Unity 用 GUID 绑定资产，加载特征与权重；Shader 从统一纹理入口解码整组通道，交给 URP Lit 计算光照。</p><p>本项目实现资产绑定、通道还原、过滤、原图卸载与恢复，以及烘焙和展示工具。<a href="/writing/31-ntc-unity-material-texture-compression/">技术报告</a>展开说明代码调用和实测开销。</p></section></div>
<section class="research-section" id="reading"><h2>误差怎么看</h2><p>差值图将像素差异放大 8 倍，越亮表示差异越大。PSNR 越高、MSE 越低，表示还原结果越接近原图。先看实际材质，再用数值定位差异。</p><details><summary>指标的计算方式与比较范围</summary><p>本页先把像素缩放到 0～1，再计算差值的平方平均值（MSE）。PSNR 将同一误差换成 dB：MSE 为 0.0001 时，PSNR 为 40dB，均方根误差约为 2.55/255。相同像素误差落在法线、光滑度或颜色上，最终画面可能有不同变化。</p><p>原图与自己比较时误差为 0。训练图中的 MSE 由日志 PSNR 换算，不是训练器的加权 loss；采样曲线由配对图片计算，是离线像素测试，不是 Shader 耗时。</p></details></section>`;
const interpolationStart=sections.indexOf('<section class="research-section" id="interpolation">');
const dataStart=sections.indexOf('<section class="research-section" id="data">');
const orderedSections=sections.slice(interpolationStart,dataStart)+sections.slice(0,interpolationStart)+sections.slice(dataStart);
html=html.replace('<footer>',explanation+orderedSections+'<footer>');
if(!preview){
 const figures=JSON.parse(await fs.readFile(new URL('../src/generated/ntc-figures.json',import.meta.url),'utf8'));
 const styles=await fs.readFile(new URL('../src/styles/ntc-report.css',import.meta.url),'utf8');
 const materialFigures=JSON.stringify(figures.overviewByMaterial).replaceAll('<','\\u003c');
 const materialFigureScript=await fs.readFile(new URL('../src/scripts/ntc-material-figure.js',import.meta.url),'utf8');
 const figureViewer=await fs.readFile(new URL('../src/scripts/ntc-figure-viewer.js',import.meta.url),'utf8');
 html=html.replace('<section class="research-section" id="reading">',`<section class="research-section" id="representation"><h2>共享表示与通道还原</h2>${figures.overview}</section><section class="research-section" id="shader-call"><h2>Unity 材质访问位置</h2>${figures.urp}<p><a href="/writing/31-ntc-unity-material-texture-compression/">技术报告：训练、解码、过滤与测量方法 →</a></p></section><section class="research-section" id="reading">`);
 html=html.replace('<section class="research-section" id="training"><h2>训练记录与参数</h2>',`<section class="research-section" id="training"><h2>训练记录与参数</h2>${figures.training}`);
 html=html.replace(figures.overview,`<div id="representationFigure">${figures.overview}</div><script type="application/json" id="ntcMaterialFigures">${materialFigures}</script><script>${materialFigureScript}</script>`);
 html=html.replace('</html>',`<script>${figureViewer}</script></html>`);
 html=html.replace("document.addEventListener('keydown',e=>{if(","document.addEventListener('keydown',e=>{if(document.querySelector('dialog[open]'))return;if(");
 html=html.replace("['network','采样解码',m.channels[0].outputPreview||m.channels[0].output,'UV / LOD → PBR']",`['network','采样解码','${figures.assets['ntc-network']}','UV / LOD → PBR']`);
 html=html.replace('</style>',`${styles}
 .pipeline{gap:28px}.node{border:0;border-bottom:1px solid #344137;border-radius:0;background:transparent;padding:6px 10px 18px 0}.node>svg{display:none}.node strong{font-size:14px}.node[aria-pressed=true]{border-color:#c1d795}.node[aria-pressed=true] strong{color:#c1d795}.node img,.file-preview{background:transparent;border-radius:0;height:132px}.node:not(:last-child):after{right:-23px;color:#7f8c83}.stage-previews img,.texture-grid img{border:0;border-radius:0;background:transparent}.node:hover{background:transparent}.node:focus-visible{outline-offset:5px}
 </style>`);
}
html=html.replace('</style>',`.curve-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin:24px 0}.curve-pair figure{margin:0}.curve-pair img{width:100%;height:auto}.curve-pair figcaption{color:#aeb7be;font-size:13px;margin-top:8px}.project-nav{display:flex;gap:22px;align-items:center;padding:20px 0;border-bottom:1px solid #343c40;font-size:12px}.project-nav a,.research-section a{color:#bacbd7;text-decoration:underline;text-underline-offset:4px}.research-section{margin-top:48px;padding-top:24px;border-top:1px solid #41464b;scroll-margin-top:20px}.research-section h2{font-size:20px}.research-section p{font-size:14px;line-height:1.85;max-width:1040px}.research-figure{margin:24px 0}.research-figure img{width:100%;height:auto;background:white}.research-figure figcaption{color:#aeb7be;font-size:13px;margin-top:8px}.research-section summary{cursor:pointer;padding:14px 0;font-size:16px}.table-scroll{overflow-x:auto;max-height:460px}table{border-collapse:collapse;width:100%;font-size:14px}th,td{padding:10px 12px;text-align:left;border-bottom:1px solid #343b40}th{background:#22272b;position:sticky;top:0}.data-links,.figure-links{line-height:2.2}.project-nav .spacer{min-width:0;flex:1}.project-nav a{text-decoration:none;color:#b3bfb9}.project-nav a:hover{color:#fff}.explanation-grid{display:grid;grid-template-columns:1fr 1fr;gap:40px}.section-kicker{font-size:11px!important;color:#99afa0;letter-spacing:.1em;margin:0 0 10px}.explanation-grid .research-section h2{font-size:19px}.research-section summary{font-size:14px}.research-section details{border:1px solid #343c40;border-radius:5px;padding:0 16px}.research-section details p{font-size:13px}.research-section h2{margin-bottom:14px}@media(max-width:600px){.explanation-grid{grid-template-columns:1fr;gap:0}.project-nav{gap:14px;flex-wrap:wrap;padding:14px 0}.research-section{margin-top:32px}.research-section h2{font-size:18px}.project-nav .spacer{display:none}} </style>`);
// The final page may only contain public media URLs, never local credentials or paths.
if(!preview&&/127\.0\.0\.1|file:\/\/|AppData|accessKeySecret/.test(html))throw new Error('Local configuration leaked into page.');
await fs.mkdir('src/generated',{recursive:true});await fs.writeFile('src/generated/ntc.html',html);
console.log(`Built /ntc/ with ${preview?'preview':'OSS'} media URLs.`);
