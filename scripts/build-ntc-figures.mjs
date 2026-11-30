import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const media=process.argv[2];
if(!media)throw new Error('Supply the verified portfolio media snapshot directory.');
const manifest=JSON.parse(await fs.readFile(path.join(root,'src/lib/ntc-media.json'),'utf8'));
const report=JSON.parse(await fs.readFile(path.join(media,'review-data.json'),'utf8'));
const inventory=JSON.parse(await fs.readFile(path.join(media,'material-inventory.json'),'utf8'));
if(report.modelIdentitySource!=='decode')throw new Error('Missing decode-time identity.');
const m=report.materials.find(m=>m.name==='Curtain_Red');
const binding=inventory.find(b=>b.material===m?.name);
if(!binding||binding.stableId!==m.stableId||binding.sha256!==m.ntcSha256)throw new Error('Material identity mismatch.');
const used=new Set(['review-data.json','material-inventory.json']);
const url=name=>{used.add(name);if(!manifest[name])throw new Error(`Missing manifest entry: ${name}`);return manifest[name].url;};
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const palette={ink:'#dce2d7',dim:'#97a394',line:'#415046',green:'#c1d795',blue:'#86b6c1',red:'#c69580'};
const text=(x,y,s,size=20,color=palette.ink,anchor='start')=>`<text x="${x}" y="${y}" fill="${color}" font-family="'Noto Sans SC','Microsoft YaHei',sans-serif" font-size="${size}" text-anchor="${anchor}">${esc(s)}</text>`;
const line=(points,color=palette.line,width=1)=>`<path d="M${points.map(p=>p.join(',')).join(' L')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const arrow=(x,y,u,v,color=palette.dim)=>{const d=Math.hypot(u-x,v-y),a=(u-x)/d,b=(v-y)/d;return line([[x,y],[u,v]],color,1.3)+line([[u-5*a-3*b,v-5*b+3*a],[u,v],[u-5*a+3*b,v-5*b-3*a]],color,1.3);};
const circle=(x,y,r=3,color=palette.blue)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const output=path.join(root,'public/images/ntc');await fs.mkdir(output,{recursive:true});
const svgUrls={},svgSizes={};
async function svg(name,title,w,h,body){
 const data=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title><style>:root{color-scheme:dark}</style>${body}</svg>`;
 await fs.writeFile(path.join(output,name+'.svg'),data);svgUrls[name]=`/images/ntc/${name}.svg?v=${createHash('sha256').update(data).digest('hex').slice(0,10)}`;
 svgSizes[name]={width:w,height:h};
}
// Five layer widths are labels, dots show connectivity rather than neuron counts.
let s='';
for(const [i,n] of [48,64,48,32,16].entries()){
 const x=35+i*56;
 for(let j=0;j<5;j++){
  const y=40+j*16;s+=circle(x,y,2.5,i===4?palette.green:palette.blue);
  if(i<4)for(let k=0;k<5;k++)s+=line([[x+4,y],[x+52,40+k*16]],palette.line,.6);
 }
 s+=text(x,143,n,17,palette.dim,'middle');
}
s+=text(147,184,'INT8 权重 · scale / bias',16,palette.dim,'middle');
await svg('ntc-network','当前 Unity 解码网络的层宽',294,200,s);

s=text(35,58,'材质采样',23)+text(35,91,'UV / mip · 原始通道',17,palette.dim);
s+=arrow(196,69,244,69);
s+=text(272,58,'latent + 网络',23,palette.blue)+text(272,91,'可训练特征与权重',17,palette.dim);
s+=arrow(456,69,503,69);
s+=text(529,58,'解码',23)+text(529,91,'预测整组 PBR',17,palette.dim);
s+=arrow(692,69,737,69);
s+=text(761,58,'重建误差',23,palette.green)+text(761,91,'按通道权重累计',17,palette.dim);
s+=line([[829,111],[829,151],[355,151],[355,111]],palette.green,1.2)+arrow(355,130,355,108,palette.green);
s+=text(592,181,'反向传播：同时更新 latent 与解码权重',17,palette.green,'middle');
s+=text(35,226,'训练阶段（非等比例）',16,palette.dim);
s+=line([[35,252],[945,252]],palette.line,1);
for(const [x,label,detail] of [[35,'0','共同优化'],[735,'95%','latent 冻结阈值'],[814,'96%','FP8'],[910,'98%','INT8']]){
 s+=line([[x,245],[x,259]],palette.dim,1)+text(x,289,label,18,palette.ink,x===35?'start':'middle')+text(x,320,detail,16,palette.dim,x===35?'start':'middle');
}
s+=text(35,364,'SDK 默认阶段阈值；历史 PSNR 曲线记录于独立训练轮次。',16,palette.dim);
await svg('ntc-training','训练数据流与 SDK 阶段阈值',980,390,s);

s=text(24,40,'显式纹理访问',19,palette.dim)+text(24,76,'texel / mip',23,palette.blue);
s+=arrow(195,66,243,66);
s+=text(267,52,'neuralMip 映射',21)+text(267,85,'相邻特征层 → 32 个输入',17,palette.dim);
s+=arrow(515,66,557,66);
s+=text(582,52,'位置编码 + LOD',21)+text(582,85,'合并为 48 个网络输入',17,palette.dim);
s+=line([[823,66],[930,66],[930,126],[125,126],[125,144]],palette.line)+arrow(125,144,125,157);
s+=text(24,185,'48 → 64 → 48 → 32 → 16',25,palette.blue)+text(24,216,'四层 MLP · INT8 数值约定 · HGELUClamp',17,palette.dim);
s+=arrow(515,180,632,180);
s+=text(680,185,'16 个输出槽',24,palette.green)+text(680,216,'按布局提取 PBR 通道',17,palette.dim);
s+=line([[24,246],[946,246]],palette.line);
s+=text(24,282,'LoadMaterialTexel',20,palette.blue)+text(24,314,'整组通道的一次推理',17,palette.dim);
s+=text(362,282,'SampleMaterialTextures',20,palette.green)+text(362,314,'过滤、颜色空间、通道语义',17,palette.dim);
s+=text(746,282,'SurfaceData',20)+text(746,314,'交给 URP Lit',17,palette.dim);
s+=arrow(262,277,332,277)+arrow(661,277,716,277);
await svg('ntc-decode','Unity 中一次 texel 访问的数据路径',980,345,s);

s=text(24,34,'纹理读取与材质还原',18,palette.dim)+text(655,34,'URP 光照计算',18,palette.dim);
s+=text(24,87,'SampleMaterialTextures',23,palette.blue)+text(24,120,'UV / ddx / ddy',17,palette.dim)+arrow(304,85,350,85);
s+=text(379,87,'SurfaceData',24,palette.green)+text(379,120,'Color / Normal / Mask / AO',17,palette.dim)+arrow(609,85,650,85);
s+=text(680,87,'UniversalFragmentPBR',22)+text(680,120,'光源 · 阴影 · BRDF',17,palette.dim);
s+=line([[24,169],[946,169]],palette.line)+text(24,213,'其他 Pass 的按需纹理访问',17,palette.dim);
s+=text(24,275,'DepthOnly / ShadowCaster',20)+text(24,309,'Alpha Clip 时读取 alpha',17,palette.dim);
s+=text(579,275,'DepthNormals',20)+text(579,309,'还原切线空间法线',17,palette.dim);
await svg('ntc-urp','NTC 在 URP 材质与各 pass 中的调用位置',980,340,s);

s='';
for(const [ox,title,mip] of [[40,'Bilinear',0],[380,'Trilinear',1]]){
 const y=70,pts=[[ox,y],[ox+95,y],[ox,y+95],[ox+95,y+95]];
 s+=line([pts[0],pts[1],pts[3],pts[2],pts[0]],palette.line);
 for(const p of pts)s+=circle(...p,4,palette.blue);
 s+=circle(ox+35,y+60,4,palette.green);
 for(const p of pts)s+=line([p,[ox+35,y+60]],palette.line);
 if(mip){s+=line([[ox+25,y+25],[ox+120,y+25],[ox+120,y+120],[ox+25,y+120],[ox+25,y+25]],palette.dim);for(const [x,z] of [[ox+25,y+25],[ox+120,y+25],[ox+120,y+120],[ox+25,y+120]])s+=circle(x,z,4,palette.green);s+=text(ox+144,112,'mip L',17,palette.dim)+text(ox+144,152,'mip L+1',17,palette.dim);}
 s+=text(ox,237,title,23)+text(ox,272,mip?'两个 mip · 8 次 texel 重建':'同一 mip · 4 次 texel 重建',17,palette.dim);
}
s+=text(735,83,'整组复用',23,palette.green)+text(735,123,'BaseColor',19)+text(735,155,'Normal',19)+text(735,187,'Mask / AO',19);
s+=text(735,245,'采样约定相同：共用过滤结果',17,palette.dim)+text(735,278,'约定不同：分别访问',17,palette.dim);
await svg('ntc-filtering','纹理过滤与材质组复用',1000,305,s);

const names={Color:'BaseColor',Normal:'Normal',Metalness:'Metalness',Smoothness:'Smoothness',AO:'AO'};
const order=['Color','Normal','Metalness','Smoothness','AO'];
function overviewFor(m){
 const binding=inventory.find(b=>b.material===m.name);
 if(binding?.stableId!==m.stableId||binding?.sha256!==m.ntcSha256)throw new Error('Material identity mismatch: '+m.name);
 const widths=m.layers.flatMap(layer=>(String(layer).match(/\d+/g)||[]).map(Number));
 if(JSON.stringify(widths)!==JSON.stringify([48,64,64,48,48,32,32,16]))throw new Error('Network figure does not match model: '+m.name);
const tile=(c,key)=>`<a href="${url(c[key])}" aria-label="${names[c.name]} ${key==='input'?'原图':'重建'}完整贴图"><img src="${url(c[key+'Preview'])}" alt="${m.name} ${names[c.name]} ${key==='input'?'原图':'NTC 重建'}" width="640" height="640" loading="lazy" decoding="async"><span>${names[c.name]}</span></a>`;
const tiles=key=>order.map(name=>tile(m.channels.find(c=>c.name===name),key)).join('');
const features=m.latentImages.map((full,i)=>`<a href="${url(full)}"><img src="${url(m.latentPreviews[i])}" alt="${m.name} latent ${i} 的前三分量伪彩预览" width="160" height="160" loading="lazy" decoding="async"><span>latent ${i}</span></a>`).join('');
const overview=`<figure class="ntc-figure ntc-material-flow" data-ntc-model="${esc(m.ntcSha256)}"><div class="ntc-flow-columns"><div><p class="ntc-stage-label">原始 PBR 通道</p><div class="ntc-map-set">${tiles('input')}</div></div><div class="ntc-shared"><p class="ntc-stage-label">共享表示 <span>${(m.ntcBytes/1048576).toFixed(2)} MiB .ntc</span></p><div class="ntc-latent-set">${features}</div><p class="ntc-figure-note">实际特征预览 · 每层前三分量伪彩</p><img class="ntc-network" src="${svgUrls['ntc-network']}" alt="Unity 解码网络层宽 48、64、48、32、16；连线节点为结构示意" width="294" height="200" loading="lazy" decoding="async"><p class="ntc-figure-note">特征 + UV / LOD → 整组材质通道</p></div><div><p class="ntc-stage-label">NTC 重建</p><div class="ntc-map-set">${tiles('output')}</div></div></div><figcaption>图 1. ${m.name} 的配对通道与实际 latent 预览，来自同一份解码模型。通道图可打开完整图；网络连线仅示意层间连接。</figcaption></figure>`;
return overview;
}
const overviewByMaterial=Object.fromEntries(report.materials.map(m=>[m.name,overviewFor(m)]));
const overview=overviewByMaterial.Curtain_Red;
const diagram=(name,caption)=>`<figure class="report-figure ntc-figure"><a href="${svgUrls[name]}" aria-label="查看完整示意图"><img src="${svgUrls[name]}" width="${svgSizes[name].width}" height="${svgSizes[name].height}" alt="${caption}" loading="lazy" decoding="async"></a><figcaption>${caption}</figcaption></figure>`;
const scenes=`<figure class="ntc-figure"><div class="ntc-scene-pair">${[['original','Original 原材质'],['ntc-direct','NTC Direct']].map(([key,label])=>`<a href="/ntc/#viewer"><img src="${url('media/'+key+'.webp')}" alt="Unity Sponza 同机位 ${label}" width="1280" height="720" loading="lazy" decoding="async"><span>${label}</span></a>`).join('')}</div><figcaption>图 5. Unity 录制的同机位画面。左为原材质，右为 NTC Direct；点击进入可拖动的 A/B 对比。</figcaption></figure>`;
for(const name of used){
 const bytes=await fs.readFile(path.join(media,name));
 if(createHash('sha256').update(bytes).digest('hex')!==manifest[name]?.sha256)throw new Error(`Stale media: ${name}`);
}
const figures={overview,overviewByMaterial,training:diagram('ntc-training','图 2. 训练中同时优化特征与网络。下方为配套 SDK 默认阶段阈值，与历史训练曲线分开记录。'),decode:diagram('ntc-decode','图 3. 当前 Unity 解码器的数据路径。一次显式 texel 访问返回整组通道。'),filtering:diagram('ntc-filtering','图 4. 双线性与三线性过滤的 texel 重建次数；相同采样约定的材质角色复用过滤结果。'),urp:diagram('ntc-urp','图 5. NTC 在 URP 中的调用位置：纹理访问、SurfaceData 和光照计算。'),scenes:scenes.replace('图 5.','图 6.'),assets:svgUrls};
const generatedPath=path.join(root,'src/generated/ntc-figures.json');
const previous=JSON.parse(await fs.readFile(generatedPath,'utf8').catch(()=>'{}'));
const articlePath=path.join(root,'src/content/writing/31-ntc-unity-material-texture-compression.md');
let article=await fs.readFile(articlePath,'utf8');
for(const [key,value] of Object.entries(previous))if(typeof value==='string'&&typeof figures[key]==='string')article=article.replaceAll(value,figures[key]);
await fs.writeFile(articlePath,article);
await fs.writeFile(generatedPath,JSON.stringify(figures,null,2)+'\n');
console.log(`Generated 5 diagrams and 2 image compositions; verified ${used.size} media files against the manifest.`);
