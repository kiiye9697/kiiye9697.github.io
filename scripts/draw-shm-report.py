"""Explanatory geometry for the SHM report; these are schematics, not solver captures."""
from pathlib import Path
from math import sin, cos, pi, hypot, exp
from html import escape
import hashlib
import re

OUT = Path(__file__).resolve().parents[1] / 'public/images/shm'
PAPER, DIM, LINE = '#dce2d7', '#97a394', '#415046'
LIME, CYAN, RED = '#c1d795', '#86b6c1', '#c69580'

def txt(x,y,value,size=20,color=PAPER,anchor='start',math=False):
    face='Georgia,serif' if math else "'Noto Sans SC','Microsoft YaHei',sans-serif"
    return f'<text x="{x}" y="{y}" fill="{color}" font-family="{face}" font-size="{size}" text-anchor="{anchor}"'+(' font-style="italic"' if math else '')+f'>{escape(value)}</text>'

def path(points,color=LINE,width=1,closed=False,dash=False):
    d='M'+' L'.join(f'{x:.2f},{y:.2f}' for x,y in points)+(' Z' if closed else '')
    return f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{width}" stroke-linejoin="round" stroke-linecap="round"'+(' stroke-dasharray="3 5"' if dash else '')+'/>'

def arrow(x,y,u,v,color=DIM,width=1.3):
    d=hypot(u-x,v-y)
    if d<.01:return ''
    a,b=(u-x)/d,(v-y)/d
    return path([(x,y),(u,v)],color,width)+path([(u-5*a-3*b,v-5*b+3*a),(u,v),(u-5*a+3*b,v-5*b-3*a)],color,width)

def dot(x,y,r=2,color=PAPER):
    return f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{r}" fill="{color}"/>'

def ring(x,y,r,color=LINE):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="{color}" stroke-width="1" stroke-dasharray="3 5"/>'

def curve(t):
    r=52*(1+.19*cos(3*t)+.1*sin(2*t))
    return r*cos(t),r*sin(t)

def shape(x,y,scale=1,color=LIME,width=1.6):
    return path([(x+scale*curve(i*pi/60)[0],y+scale*curve(i*pi/60)[1]) for i in range(121)],color,width,True)

def normal(t):
    p,q=curve(t-.001),curve(t+.001)
    nx,ny=q[1]-p[1],p[0]-q[0];m=hypot(nx,ny)
    return nx/m,ny/m

def field(x,y,normalized=False):
    vx=vy=0
    for i in range(48):
        t=i*pi/24;px,py=curve(t);nx,ny=normal(t)
        w=exp(-hypot(x-px,y-py)/28);vx+=nx*w;vy+=ny*w
    m=hypot(vx,vy)
    if m<.05:return 0,0
    length=15 if normalized else min(26,m*11)
    return vx/m*length,vy/m*length

def save(name,title,w,h,s):
    (OUT/name).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img" aria-label="{escape(title)}"><title>{escape(title)}</title><style>:root{{color-scheme:dark}}</style>{s}</svg>',encoding='utf-8',newline='\n')

def algorithm(columns):
    s=''
    stages=[('源几何','Γ, n','位置与有向法线'),('向量扩散','X','方向延拓至求解域'),('单位方向场','Y = X / ‖X‖','模长归一化'),('距离恢复','∇φ ≈ Y','Poisson 积分与零值偏移')]
    for i,(title,formula,detail) in enumerate(stages):
        ox=(i%columns)*250;oy=(i//columns)*370;cx,cy=ox+125,oy+140
        if i==0:
            s+=shape(cx,cy)
            for j in range(16):
                t=j*pi/8;px,py=curve(t);nx,ny=normal(t)
                s+=dot(cx+px,cy+py,1.9,LIME)+arrow(cx+px,cy+py,cx+px+nx*22,cy+py+ny*22,LIME)
        elif i in [1,2]:
            s+=shape(cx,cy,color=LINE,width=.9)
            for a in range(-4,5):
                for b in range(-4,5):
                    x,y=a*21,b*21;vx,vy=field(x,y,i==2)
                    s+=arrow(cx+x-vx/2,cy+y-vy/2,cx+x+vx/2,cy+y+vy/2,CYAN,1)
        else:
            for scale in [.36,.68,1.32,1.65]:s+=shape(cx,cy,scale,CYAN,.9)
            s+=shape(cx,cy,1,LIME,1.8)+txt(cx,cy+5,'−',23,DIM,'middle')+txt(cx+86,cy-69,'+',20,DIM,'middle')
            s+=path([(cx+49,cy+43),(cx+78,cy+63),(cx+103,cy+63)],LIME)+txt(cx+103,cy+84,'φ = 0',16,LIME,'end',True)
        s+=txt(cx,oy+278,title,22,PAPER,'middle')+txt(cx,oy+310,formula,22,CYAN,'middle',True)+txt(cx,oy+343,detail,17,DIM,'middle')
        if i%columns<columns-1:s+=arrow(ox+228,oy+140,ox+246,oy+140)
    return s

save('shm-algorithm.svg','从有向几何到距离场的四个阶段',1000,375,algorithm(4))
save('shm-algorithm-mobile.svg','从有向几何到距离场的四个阶段，逐行阅读',500,745,algorithm(2))

def mesh(x,y):
    p=[(x,y-48),(x+48,y-7),(x+29,y+43),(x-32,y+39),(x-48,y-10)]
    return path(p,CYAN,1.3,True)+''.join(path([a,(x+3,y+5)]) for a in p)+path([p[0],p[2]])

def volume(x,y):
    a,b,c,d=(x-46,y-25),(x+12,y-48),(x+54,y-17),(x-4,y+7)
    s=path([a,b,c,d,a],CYAN,1.1)+path([a,(a[0],a[1]+61),(d[0],d[1]+61),(c[0],c[1]+61),c],CYAN,1.1)+path([d,(d[0],d[1]+61)],CYAN,1.1)
    for t in [.25,.5,.75]:
        s+=path([(a[0],a[1]+61*t),(d[0],d[1]+61*t),(c[0],c[1]+61*t)],LINE,.8)
        s+=path([(a[0]+(d[0]-a[0])*t,a[1]+(d[1]-a[1])*t),(a[0]+(d[0]-a[0])*t,a[1]+(d[1]-a[1])*t+61)],LINE,.8)
    return s+path([(a[0],a[1]+31),(b[0],b[1]+31),(c[0],c[1]+31),(d[0],d[1]+31)],LIME,1.5,True)

s=mesh(78,108)+txt(78,187,'网格',21,PAPER,'middle')
for i in range(29):
    t=i*2.399963;r=46*(i/29)**.5;s+=dot(78+r*cos(t),302+r*sin(t),1.8,CYAN)
s+=txt(78,379,'点云 + 法线',20,PAPER,'middle')
s+=path([(145,108),(190,108),(190,126),(232,126)])+path([(145,302),(190,302),(190,126)])+arrow(214,126,250,126,LIME)
s+=txt(280,117,'SHM',26,LIME)+txt(280,148,'法向卷积 → 归一化 → 积分',18,DIM)
s+=path([(145,108),(171,108),(171,287),(232,287)])+arrow(214,287,250,287,CYAN)
s+=txt(280,278,'三角距离参考',23,CYAN)+txt(280,310,'最近面距离 / 射线奇偶符号',18,DIM)+txt(280,340,'仅网格输入',16,DIM)
s+=path([(540,126),(586,126),(586,207)])+path([(540,287),(586,287),(586,207)])+arrow(586,207,630,207,LIME)
s+=volume(704,191)+txt(704,304,'距离体积',22,PAPER,'middle')+txt(704,335,'RAW + JSON',17,DIM,'middle')
s+=path([(775,207),(812,207),(812,110),(850,110)])+path([(812,207),(812,306),(850,306)])+arrow(834,110,859,110,LIME)+arrow(834,306,859,306,LIME)
s+=txt(885,105,'预览',22)+txt(885,138,'切片 / 等值面',17,DIM)+txt(885,301,'导出',22)+txt(885,334,'DDS / KTX',17,DIM)
s+=path([(30,421),(1005,421)],LINE,.7)
for x,t in [(30,'输入几何'),(280,'求解后端'),(655,'统一数据布局'),(885,'使用端')]:s+=txt(x,457,t,16,DIM)
save('shm-baking-pipeline.svg','三维烘焙工具数据流',1040,480,s)

s=txt(34,35,'局部估计',20)+txt(548,35,'全局定向',20);cx,cy=186,163
s+=f'<ellipse cx="{cx}" cy="{cy}" rx="123" ry="44" transform="rotate(-23 {cx} {cy})" fill="none" stroke="{LINE}" stroke-dasharray="3 5"/>'
for i in range(43):
    u=(i-21)*5;v=sin(i*2.7)*17*(1-abs(i-21)/28)
    s+=dot(cx+u*cos(-.4)-v*sin(-.4),cy+u*sin(-.4)+v*cos(-.4),2,CYAN)
s+=arrow(cx-126,cy+53,cx+126,cy-53)+arrow(cx,cy,cx-34,cy-85,LIME,1.7)+arrow(cx,cy,cx+34,cy+85,LIME,1.7)
s+=dot(cx,cy,4,LIME)+txt(cx-52,cy-91,'n',22,LIME,math=True)+txt(cx+38,cy+103,'−n',22,LIME,math=True)
s+=txt(34,312,'C n = λmin n',24,CYAN,math=True)+txt(34,348,'最小特征向量确定法线轴',19,DIM)
s+=shape(700,173,1.5,LINE,1.1)+dot(700,173,3,PAPER)
px,py=curve(-.65);px,py=700+px*1.5,173+py*1.5
s+=arrow(700,173,px,py)+dot(px,py,4,LIME)+arrow(px,py,px+38,py-30,LIME,1.7)+arrow(px,py,px-32,py+25,RED,1)
s+=path([(px-24,py+5),(px-7,py+22)],RED)+path([(px-22,py+23),(px-8,py+6)],RED)
s+=txt(681,202,'c',22,PAPER,math=True)+txt(px+7,py+26,'p',22,LIME,math=True)+txt(px+44,py-31,'n',22,LIME,math=True)
s+=txt(548,312,'n · (p − c) ≥ 0',24,LIME,math=True)+txt(548,348,'按相对质心方向选择符号',19,DIM)+txt(548,393,'凹形与多部件输入可能定向不一致',16,DIM)
save('shm-point-normals.svg','点云法线的局部估计与全局定向',1000,420,s)

s=''
for a in range(6):s+=path([(45+a*25,72),(45+a*25,222)],LINE,.8)+path([(45,72+a*25),(170,72+a*25)],LINE,.8)
s+=ring(109,147,51,CYAN)
for i in range(17):
    x=61+(i*37)%103;y=86+(i*29)%122;s+=dot(x,y,2,LIME if hypot(x-109,y-147)<51 else LINE)
s+=dot(109,147,3,PAPER)+txt(156,104,'rcut',17,CYAN,math=True)+arrow(188,147,230,147)
s+=path([(258,215),(258,80)])+path([(258,215),(395,215)])+path([(258+i*2,214-115*exp(-i/17)) for i in range(68)],CYAN,1.8)
s+=txt(283,98,'K(r)',21,CYAN,math=True)+txt(380,236,'r',17,DIM,math=True)+arrow(413,147,456,147)
for a in range(-2,3):
    for b in range(-2,3):
        x,y=a*23,b*23;d=hypot(x,y)
        if d:s+=arrow(534+x-x/d*7,147+y-y/d*7,534+x+x/d*7,147+y+y/d*7,CYAN,1)
s+=arrow(609,147,652,147)
for k in range(5):s+=shape(752,147,.3+k*.3,LIME if k==2 else LINE,1.4 if k==2 else 1)
s+=txt(899,138,'φ',36,LIME,'middle',True)+txt(899,173,'− φ̄Γ',23,DIM,'middle',True)+arrow(825,147,866,147)
for x,title,detail,formula in [(109,'空间分桶','邻域截断','r ≤ rcut'),(327,'Yukawa 卷积','CPU / Vulkan','X'),(534,'归一化','保留向量方向','Y'),(752,'Poisson 积分','共轭梯度法','∇φ ≈ Y'),(899,'均值平移','确定零值偏移','φ̄Γ → 0')]:
    s+=txt(x,288,title,21,PAPER,'middle')+txt(x,320,detail,17,DIM,'middle')+txt(x,362,formula,23,CYAN if x<750 else LIME,'middle',True)
save('shm-numerical-pipeline.svg','默认 SHM 数值路径',1000,390,s)

# Public SVGs are cached by browsers; update every article reference by content.
article = OUT.parents[2] / 'src/content/writing/23-signed-heat-method.md'
body = article.read_text(encoding='utf-8')
for asset in OUT.glob('*.svg'):
    digest = hashlib.sha256(asset.read_bytes()).hexdigest()[:10]
    url = '/images/shm/' + asset.name
    body = re.sub(re.escape(url) + r'(?:\?v=[a-zA-Z0-9]+)?', url + '?v=' + digest, body)
article.write_text(body, encoding='utf-8', newline='\n')
print('Generated five explanatory SVGs.')
