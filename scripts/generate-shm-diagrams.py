from pathlib import Path
from math import sin, cos, pi, hypot, exp
from html import escape
import re

root = Path(__file__).resolve().parents[1]
out = root / 'public/images/shm'
out.mkdir(parents=True, exist_ok=True)
ink, muted, teal, blue = '#e0e5dc', '#a0ac9b', '#b8cf8b', '#a5b5bb'

def text(x,y,s,size=23,color=ink,anchor='start',weight=400):
    s = re.sub(r'^0[1-4]  ', '', s)
    size = min(size, 24)
    weight = 400
    return f'<text x="{x}" y="{y}" font-size="{size}" fill="{color}" text-anchor="{anchor}" font-weight="{weight}">{escape(s)}</text>'
def line(x1,y1,x2,y2,color=muted,width=2,dash=False):
    return f'<path d="M{x1:.2f},{y1:.2f} L{x2:.2f},{y2:.2f}" stroke="{color}" stroke-width="{width}" fill="none"'+(' stroke-dasharray="6 5"' if dash else '')+'/>'
def arrow(x1,y1,x2,y2,color=teal,width=2.2):
    dx,dy=x2-x1,y2-y1
    m=hypot(dx,dy)
    if m<.001:return ''
    ux,uy=dx/m,dy/m
    return line(x1,y1,x2,y2,color,width)+f'<path d="M{x2-7*ux+4*uy:.2f},{y2-7*uy-4*ux:.2f} L{x2:.2f},{y2:.2f} L{x2-7*ux-4*uy:.2f},{y2-7*uy+4*ux:.2f}" stroke="{color}" stroke-width="{width}" fill="none"/>'
def circle(x,y,r,fill='none',stroke=teal,width=2):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{width}"/>'
def box(x,y,w,h,title,sub='',color=teal):
    s=''
    s+=text(x+w/2,y+36,title,24,color,'middle',600)
    if sub:s+=text(x+w/2,y+69,sub,20,muted,'middle')
    return s
def save(name,title,desc,w,h,body):
    svg=f'''<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img" aria-labelledby="title desc"><title id="title">{escape(title)}</title><desc id="desc">{escape(desc)}</desc><style>:root{{color-scheme:dark}}</style><g font-family="'Noto Sans SC','Microsoft YaHei',sans-serif">{body}</g></svg>'''
    (out/name).write_text(svg,encoding='utf-8')

# Diagram 1: illustrative circular source, screened field, normalization, scalar field.
s=text(32,43,'SHM · 法向扩散与距离恢复',29,ink,weight=600)
s+=text(32,77,'二维圆形源示意；各阶段对应不同的中间量',21,muted)
for k,(heading,details) in enumerate([
    ('01  有向源几何', ['输入表面位置及法向 n', '法向携带源几何的方向信息']),
    ('02  扩散向量场 X', ['向求解域传播法向信息', '方向与模长共同随位置变化']),
    ('03  单位方向场 Y', ['Y = X / ‖X‖', '保留方向，统一非零向量模长']),
    ('04  标量距离场 φ', ['拟合 ∇φ ≈ Y', '积分后确定零等值面偏移'])]):
    cy=202+k*221
    if k:s+=line(32,cy-107,788,cy-107,'#344137',1)
    s+=text(305,cy-32,heading,27,ink,weight=600)
    for j,t in enumerate(details):s+=text(305,cy+11+j*34,t,23,muted)
    cx=151
    if k==0:
        s+=circle(cx,cy,53)
        for a in range(0,360,40):
            t=a*pi/180
            s+=arrow(cx+53*cos(t),cy+53*sin(t),cx+82*cos(t),cy+82*sin(t))
    elif k in [1,2]:
        s+=circle(cx,cy,53,stroke='#647164',width=1)
        for ix in range(-3,4):
            for iy in range(-3,4):
                x,y=ix*27,iy*27
                d=hypot(x,y)
                if d<12:continue
                length=21 if k==2 else 25*exp(-abs(d-53)/57)
                s+=arrow(cx+x-length*x/d/2,cy+y-length*y/d/2,cx+x+length*x/d/2,cy+y+length*y/d/2,blue,1.7)
    else:
        for radius in [25, 76, 96]:
            s+=circle(cx,cy,radius,stroke=blue,width=1)
        s+=circle(cx,cy,53,stroke=teal,width=2)
        s+=text(cx,cy+5,'φ < 0',18,ink,'middle')
        s+=text(cx+81,cy-64,'φ > 0',17,ink,'middle')
save('shm-algorithm.svg','SHM 算法阶段','有向源、扩散向量、单位方向场和距离场的二维示意。',820,1020,s)

# Diagram 2: actual tool topology; mesh-reference branch bypasses SHM normal stages.
s=text(32,44,'三维烘焙 · 输入、后端与输出',29,ink,weight=600)
s+=box(35,85,350,90,'三角网格','OBJ / PLY / OFF / STL')
s+=box(435,85,350,90,'点云','PC · 逐点位置与法线')
s+=arrow(210,175,310,211)+arrow(610,175,510,211)
s+=box(100,215,620,90,'输入检查与有向源准备','网格：面片法向 · 点云：保留法线 / 可选 PCA')
s+=arrow(310,305,210,352)+arrow(510,305,610,352)
s+=box(35,360,350,105,'SHM 后端','卷积 → 归一化 → Poisson 积分')
s+=box(435,360,350,105,'三角距离参考后端','最近面距离 + 射线奇偶分类',blue)
s+=text(674,337,'仅网格输入',18,muted,'middle')
s+=arrow(210,465,410,505)+arrow(610,465,410,505)
s+=box(160,515,500,100,'统一体积布局','float32 RAW + JSON 元数据')
s+=arrow(410,615,410,655)
s+=box(160,665,500,100,'结果预览','距离切片 · 零等值面 · 体积显示')
s+=arrow(410,765,410,805)
s+=box(160,815,500,100,'体积纹理导出','DDS / KTX · R32F / R16F / R8')
s+=text(410,958,'JSON 保留包围盒、分辨率、数值范围及编码',21,muted,'middle')
save('shm-baking-pipeline.svg','烘焙工具数据流','网格和点云输入进入不同后端，随后汇合到相同体积布局、预览与导出。',820,990,s)

# Diagram 3: PCA axis ambiguity and the implementation's centroid-based sign rule.
s=text(32,44,'点云法线 · 局部估计与符号选择',29,ink,weight=600)
s+=text(32,89,'01  局部 PCA：确定法线轴',25,ink,weight=600)
cx,cy=180,215
for i in range(-5,6):
    x=i*19;y=-i*7+sin(i*2)*7
    s+=circle(cx+x,cy+y,4,blue,blue,1)
s+=line(65,257,295,171,'#647164',1,True)
s+=circle(cx,cy,7,teal,teal)+arrow(cx,cy,cx-28,cy-76)+arrow(cx,cy,cx+28,cy+76)
s+=text(142,126,'+n',20,teal)+text(215,308,'−n',20,teal)
s+=text(365,164,'邻域点构造协方差矩阵 C',22)
s+=text(365,204,'取最小特征值对应的特征向量',22)
s+=text(365,244,'PCA 得到法线轴，符号仍有二义性',21,muted)
s+=line(32,337,788,337,'#344137',1)
s+=text(32,382,'02  质心定向：选择朝向外侧的符号',25,ink,weight=600)
s+=circle(165,510,77,stroke='#647164',width=1)
s+=circle(165,510,5,ink,ink)+circle(224,460,5,teal,teal)
s+=arrow(165,510,224,460,muted)+arrow(224,460,270,422)
s+=text(143,542,'c',22)+text(230,490,'p',22)+text(279,424,'n',22,teal)
s+=text(365,461,'r = p − c',24)
s+=text(365,505,'若 n · r < 0，则 n ← −n',23)
s+=text(365,549,'c 为整个输入点云的质心',21,muted)
s+=text(32,628,'该判据为启发式定向，凹形及多部件输入可能出现不一致。',22,muted)
save('shm-point-normals.svg','点云法线处理','局部 PCA 估计法线轴，并依据全局质心外向判据确定符号。',820,670,s)

# Diagram 4: actual default SHM numerical path.
s=text(32,44,'SHM 后端 · 默认计算路径',29,ink,weight=600)
stages=[('输入有向源','网格面片 / 带法线点云'),('空间分桶与邻域截断','按查询位置访问有限范围内的源'),('Yukawa 卷积','Vulkan compute / CPU 回退 · Kahan 求和'),('方向场归一化','由扩散向量 X 构造单位方向场 Y'),('Poisson 积分','共轭梯度法 CG · 拟合目标梯度'),('源上均值平移','确定常数偏移，生成距离体积 φ')]
for i,(a,b) in enumerate(stages):
    y=85+i*137
    s+=box(80,y,660,96,a,b)
    if i<len(stages)-1:s+=arrow(410,y+96,410,y+132)
s+=text(410,930,'截断范围控制卷积近似；体素分辨率决定空间采样密度。',21,muted,'middle')
s+=text(410,966,'ZeroSet / KKT 属于另一约束路径，未包含在此默认流程中。',21,muted,'middle')
save('shm-numerical-pipeline.svg','SHM 默认数值路径','分桶截断、卷积、归一化、CG 积分和均值平移。',820,1000,s)

