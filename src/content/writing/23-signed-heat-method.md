---
title: "基于SHM方法的SDF烘焙工具"
course: "SDF 研究笔记"
source: "https://github.com/kiiye9697/SDF-Generator"
project: "sdf-baker"
order: 23
---

## Introduction

有符号距离函数（Signed Distance Function，SDF）以到几何表面的距离绝对值及其符号描述空间位置。对于闭合且定向一致的表面，符号通常由内外关系确定；当输入存在孔洞、自相交或不完整采样时，传统内外分类不再具有唯一解释。

Feng 与 Crane 提出的 Signed Heat Method（SHM）通过扩散源几何的法向量、归一化向量场及 Poisson 积分，构造广义有符号距离函数。该方法将输入的方向信息传播至求解域，并隐式确定缺损区域附近的等值面形状。本文依据论文及公开实现介绍其计算过程，随后讨论三维 SDF 烘焙工具的后端集成、数据导出与实验结果。

## KeyWords

Signed Distance Function；Signed Heat Method；Vector Diffusion；Poisson Integration；Volume Texture；Geometry Processing。

## Method

### 求解域与距离定义

SHM 可用于曲面域与三维体积域。曲面域求解沿表面到源曲线或点集的距离，`geometry-central::surface::SignedHeatSolver` 采用相应的曲面离散算子。三维体积域求解空间位置到输入表面的距离，本文烘焙工具使用 `signed-heat-3d` 中的 `SignedHeatGridSolver`，输出规则体素网格。

两类问题具有相同的扩散、归一化和积分流程，但使用不同的空间离散。下文的联络拉普拉斯公式用于说明曲面域方法；工具中的三维卷积与网格积分单独列于 Implementation。

<figure class="report-figure">
<a href="/images/shm/shm-algorithm.svg?v=ef1422198c" aria-label="查看完整示意图"><picture><source media="(max-width: 600px)" srcset="/images/shm/shm-algorithm-mobile.svg?v=fe557a9e50" width="500" height="745" /><img src="/images/shm/shm-algorithm.svg?v=ef1422198c" alt="同一条闭合曲线的有向法线、扩散向量、单位方向场和距离等值线示意" width="1000" height="375" loading="lazy" decoding="async" /></picture></a>
<figcaption>图 1. 二维闭合曲线的算法示意。源法线扩散至求解域，经归一化构成目标梯度方向，再通过积分恢复标量场。右图以等值线示意距离结构，绿色曲线表示零等值线。</figcaption>
</figure>

对于开曲面，函数符号表示由输入方向与求解约束确定的两侧。缺损区域的重建结果受源法线、扩散范围及等值面约束共同影响。

### 法向量扩散

曲面域中，向量扩散的离散系统可写为：

$$(M + t L_\nabla)X = X_0$$

其中，$X_0$ 为源几何的有向信息，$M$ 为质量矩阵，$L_\nabla$ 为联络拉普拉斯，$t$ 为扩散时间参数。联络拉普拉斯通过平行传输处理相邻切空间之间的方向变换。

Crouzeix–Raviart（CR）离散以边为自由度，使用复数表示局部二维切向量，并以复数旋转描述局部坐标系之间的转换。三维体积实现通过 Yukawa 核对源法线及采样权重进行卷积，计算空间中的方向场。

### 方向场归一化

将扩散向量归一化后得到单位方向场 $Y$，用于近似距离函数的梯度方向。距离函数在可微且最近点唯一的位置满足 $\|\nabla\phi\|=1$；归一化为后续梯度拟合提供单位模长的目标场。实现中需对接近零的向量设置阈值，避免弱扩散区域中的数值不稳定。

### Poisson 积分与约束

距离场由梯度拟合问题恢复：

$$\min_\phi \int \|\nabla\phi-Y\|^2$$

该变分问题对应带边界条件的 Poisson 方程。离散系统的符号、对称性与零空间处理取决于算子定义和边界条件。

积分所得标量场还需确定常数偏移。mean shift 将源几何上的平均函数值平移至零；ZeroSet 则逐项施加源几何零值约束。二者对应不同的约束问题，可能产生不同的零等值面。

几何、扩散时间及约束结构固定时，可复用离散算子和矩阵分解。修改顶点位置或扩散参数后，相关矩阵及分解需相应更新。复用分解后的求解成本取决于分解因子的非零结构。

### 与二维距离变换的关系

二值图像已给定前景与背景，可分别计算到两类像素的距离并构造有符号场。比较不同算法时，需要统一距离对象：像素中心与连续几何边界对应不同的参考定义。

| 方法 | 计算方式 | 对照用途 |
| --- | --- | --- |
| 暴力 EDT | 对每个像素遍历候选特征点 | 小规模正确性验证 |
| 可分离精确 EDT | 将多维距离变换分解为一维问题 | 精确欧氏距离参考 |
| 8SSEDT | 通过扫描传播最近特征点的偏移向量 | 二维距离近似 |
| Signed Heat Method | 由方向场拟合广义距离函数 | 缺损几何及等值面约束研究 |

8SSEDT 的邻域传播与 Felzenszwalb–Huttenlocher 算法的抛物线下包络构造属于不同算法。对于 $n\times n$ 图像，按像素数线性的计算复杂度记为 $O(n^2)$。

本文以三角形最近距离和射线奇偶分类作为闭合网格的体积参考，用于比较 SHM 距离值及零等值面的位置。

## Implementation

### 系统组成

工具提供几何导入、后台烘焙、切片与零等值面预览，以及体积纹理导出。C++ 桌面程序位于 `SignedHeatSDFBaker/`，Python 实验位于 `paper_industry/`。烘焙由后台进程执行，界面负责阶段进度、预览和任务取消。

[下载 Windows x64 工具（1.0.3，ZIP）](https://oss.kiiye9697.cn/portfolio/sdf/41c818eccd3e316f/SDFGenerator-1.0.3-win64.zip)，解压后运行 `SDF Generator.exe`。

<figure class="report-figure">
<a href="/images/shm/shm-baking-pipeline.svg?v=81143a2dba" aria-label="查看完整示意图"><img src="/images/shm/shm-baking-pipeline.svg?v=81143a2dba" alt="网格与点云输入、SHM 和三角距离后端、体积预览及导出的数据流" width="1040" height="480" loading="lazy" decoding="async" /></a>
<figcaption>图 2. 工具的三维烘焙流程。点云进入 SHM 后端；网格可选择 SHM 或三角距离参考后端。两条路径输出相同布局的体积。</figcaption>
</figure>

### 输入几何与法线处理

三维 SHM 后端基于 `nzfeng/signed-heat-3d` 的 `SignedHeatGridSolver`。网格输入使用面片法向信息；点云输入使用逐点法线构建有向源项。

对于未提供法线的点云，工具可启用 kNN-PCA 估计：在局部邻域内构造位置协方差矩阵，取最小特征值对应的特征向量作为法线。法线符号由其与全局质心指向当前采样点的向量之间的点积确定，使估计方向朝向质心外侧。这一启发式判据对凹形结构及包含多个连通分量的点云不保证法线方向的一致性。

<figure class="report-figure">
<a href="/images/shm/shm-point-normals.svg?v=1b6ad8e692" aria-label="查看完整示意图"><img src="/images/shm/shm-point-normals.svg?v=1b6ad8e692" alt="局部邻域的 PCA 法线轴与相对全局质心的法线符号选择" width="1000" height="420" loading="lazy" decoding="async" /></a>
<figcaption>图 3. 点云法线预处理。PCA 确定局部法线轴，质心判据进一步选择符号；输入已有法线时保留输入方向。</figcaption>
</figure>

设邻域均值为 $\bar p$，局部协方差矩阵可写为：

$$C=\sum_{j\in\mathcal N(i)}(p_j-\bar p)(p_j-\bar p)^T$$

取 $C$ 的最小特征值对应的单位特征向量 $n_i$。设全局质心为 $c$，当 $n_i\cdot(p_i-c)<0$ 时翻转法线符号。

三角距离参考后端计算到最近三角形的距离，并通过射线交点奇偶性判定符号。该参考适用于闭合网格；对于开口或破损网格，射线分类结果依赖几何缺口。两个后端采用相同的体积布局，支持逐体素及等值面对照。

### 卷积与积分实现

Yukawa 卷积对源几何建立空间分桶，仅累加截断范围内的贡献。卷积支持 Vulkan compute，GPU 路径不可用时回退至 CPU。距离截断引入远场近似；Kahan 求和用于降低浮点累加误差。

默认积分路径使用共轭梯度法（CG）求解无约束 Poisson 系统，随后对源上的平均函数值进行平移。工具另提供用于快速预览的贪心积分。施加 ZeroSet 约束的 KKT 路径对应另一类约束系统；本文实验采用默认 CG 路径。

<figure class="report-figure">
<a href="/images/shm/shm-numerical-pipeline.svg?v=4140d57ccb" aria-label="查看完整示意图"><img src="/images/shm/shm-numerical-pipeline.svg?v=4140d57ccb" alt="空间分桶的邻域查询、衰减卷积核、单位方向场、Poisson 积分与均值平移示意" width="1000" height="390" loading="lazy" decoding="async" /></a>
<figcaption>图 4. 当前工具采用的默认 SHM 路径。卷积可由 GPU 或 CPU 执行，积分使用 CG，常数偏移由源上均值确定。</figcaption>
</figure>

### 体积布局与导出

体积按 X、Y、Z 顺序排列，其中 X 为连续维。JSON 元数据记录分辨率、包围盒、数值范围及编码信息。DDS / KTX 文件用于存储体积纹理，目标引擎需配置对应的导入格式与采样方式。

| 格式 | 每体素大小 | 解码所需信息 |
| --- | --- | --- |
| R32_FLOAT | 4 字节 | 距离单位与包围盒 |
| R16_FLOAT | 2 字节 | 距离单位、半精度量化范围 |
| R8_UNORM | 1 字节 | `spread`，用于将 0～1 还原成有符号距离 |

分辨率可先设为 $32^3$ 或 $64^3$，用于检查符号与重建形状。各轴分辨率翻倍后，体素数增加至八倍。float32 输出在 $128^3$ 时占用 8 MiB，在 $512^3$ 时占用 512 MiB；求解器及预览缓冲另行占用内存。mip 层通过距离值平均降采样生成，属于滤波结果，不等同于在粗网格上重新求解的 SDF。

参数检查覆盖分辨率与扩散参数，导出路径支持 Windows 路径的 JSON 转义，写入失败返回错误状态。界面显示体素数与 float32 输出容量，依据后端阶段信息更新进度，并按当前算法显示适用参数。

### 源码组织

| 入口 | 功能 |
| --- | --- |
| `src/app/gui_main.cpp` | 参数、后台任务、预览与取消 |
| `src/app/sh3d_backend.cpp` | SHM 三维输入、求解和导出 |
| `src/app/fast_sdf_backend.cpp` | 三角距离与射线符号参考 |
| `src/gpu/` | Yukawa 卷积的 CPU / Vulkan 路径 |
| `src/io/volume_texture.h` | DDS / KTX 编码与 mip |

## Results

### 距离切片与零等值面对照

实验输入为包含 960 个三角形的球体，两个后端的原生输出分辨率均为 $32^3$。图中在相同空间坐标采样 $z=0$ 切片，并线性插值至相同显示网格；颜色表示有符号距离，黑线表示零等值线。

![三角距离参考、SHM 与二者的绝对差值](https://oss.kiiye9697.cn/portfolio/sdf/b15bfa165c5a8592/sdf-slice-comparison.webp)

图 5. 球体距离切片对照。左、中分别为参考后端与 SHM 结果，右侧为同坐标采样的绝对差值。

SHM 采用 CG 积分，扩散系数设为 1，卷积在 CPU 上执行。两种结果均表现为球体内部为负、外部为正，零等值线位置存在偏移。右侧绝对差值图展示相同采样位置上的距离偏差。

### 参考后端的符号查询优化

三角距离参考后端原先仅在最近三角形查询中使用 BVH，符号判定仍逐体素遍历全部三角形。优化后，射线查询复用同一 BVH，对节点执行射线相交筛选，并在线程内复用交点数组。

测试环境为 Ryzen 9 9950X、Windows x64、VS2022 Release。输入为 960 面球体，输出分辨率为 $64^3$。两条路径交替执行，各重复三次，以烘焙内核耗时中位数进行比较。

| 符号查询 | 中位耗时 |
| --- | ---: |
| 逐三角形检查 | 135.46 ms |
| BVH 射线查询 | 21.97 ms |

该样例的内核加速比为 6.16，三轮导出的体素数据均逐字节一致。计时范围不含文件加载与导出。此项优化作用于三角距离参考后端，SHM 求解器未作修改。复现脚本为 `SignedHeatSDFBaker/tools/verify_mesh_backend.py`，使用 `--brute-force-sign` 保留原符号查询作为基线。

## Appendix：曲面域伪代码

<details>
<summary>展开曲面域伪代码</summary>

以下伪代码用于说明曲面域的数据流，省略边界条件、约束装配及数值保护，不作为可直接编译的实现。代码中的复用与复杂度注释采用简化表述：实际复用要求几何、扩散参数和约束结构固定，回代成本取决于分解因子的非零结构。三维烘焙工具采用 Implementation 中列出的体积域路径。

```cpp
// ============================================================================
// Signed Heat Method (SHM) — 广义有符号距离计算
// 输入: 三角形网格 M = (V, E, F)，源几何 Omega（有向曲线/点集）
// 输出: 顶点上的广义 SDF phi
// ============================================================================

// ---------------------------------------------------------------------------
// STEP I-a: 构建稀疏算子（OFFLINE，网格拓扑不变时只做一次）
// ---------------------------------------------------------------------------

// Algorithm 5 (Paper Section 5.4): 构建 Connection Laplacian
// 输入: halfedge mesh M（含内蕴量：边长、角）
// 输出: L_grad ∈ C^{|E| x |E|}，复数 Hermitian 稀疏矩阵
SparseMatrix<complex<double>> buildConnectionLaplacian(const Mesh& M) {
    SparseMatrix<complex<double>> L_grad(M.E, M.E);
    
    for (Face f : M.faces) {           // 遍历每个三角形面 pqr
        for (EdgeCirculator ec(f); ec; ++ec) {  // 面的三条边 ijk 的循环移位
            Edge ij = ec.current();
            Edge jk = ec.next();
            
            // cotan 权重：与普通 cotan Laplacian 计算方式相同
            double w = 2.0 * cot(angle_opposite(ij, f));  // Equation 6
            
            // edge rotation：边 ij 到边 jk 的最小旋转，复数编码
            complex<double> r = edgeRotation(ij, jk, f);   // Equation 8
            
            // 组装矩阵（Hermitian：L(i,j) = conj(L(j,i))）
            L_grad(ij, ij) += w;        // 对角元 += cotan 权重
            L_grad(jk, jk) += w;
            L_grad(ij, jk) -= w * r;    // 非对角元：权重 * 旋转
            L_grad(jk, ij) -= w * conj(r);  // Hermitian 对称
        }
    }
    return L_grad;
}

// Algorithm 6 (Paper Section 5.3): 构建 CR 质量矩阵
// 输出: M ∈ C^{|E| x |E|}，对角阵
SparseMatrix<complex<double>> buildCRMassMatrix(const Mesh& F) {
    SparseMatrix<complex<double>> Mmat(M.E, M.E);
    for (Face f : M.faces) {
        for (Edge e : f.edges) {
            Mmat(e, e) += area(f) / 3.0;  // Equation 7: 每个面贡献 1/3 面积给邻边
        }
    }
    return Mmat;
}

// Algorithm 7 (Paper Section 5.5): 构建 Cotan Laplacian
// 输出: C ∈ R^{|V| x |V|}，实数对称半正定
SparseMatrix<double> buildCotanLaplacian(const Mesh& M) {
    SparseMatrix<double> C(M.V, M.V);
    for (Face f : M.faces) {
        for (Halfedge h : f.halfedges) {
            Vertex i = h.tail(), j = h.tip();
            double w = 0.5 * cot(angle_opposite(h, f));  // Equation 10
            C(i, j) -= w;  // 非对角元
            C(i, i) += w;  // 对角元累加
        }
    }
    return C;
}

// 离线预分解（两个矩阵各分解一次）
SimplicialLDLT<SparseMatrix<complex<double>>> solver1(Mmass + t * L_grad);
SimplicialLDLT<SparseMatrix<double>> solver2(C_lap);

// ---------------------------------------------------------------------------
// STEP I-b: 求解向量热扩散（RUNTIME，每次源曲线变化时执行）
// ---------------------------------------------------------------------------

// Algorithm 11 (Paper Section 5.6): 构建源项 X_0
// 将有向曲线的法向量投影到 CR 边基上
Vector<complex<double>> buildSourceTerm(const Mesh& M, const Curves& Omega) {
    Vector<complex<double>> X0(M.E);
    X0.setZero();
    
    for (CurveSeg gamma : Omega.curves) {  // 遍历每条曲线段
        double len = barycentricLength(gamma, M);   // 曲线段长度
        complex<double> n = curveNormal(gamma, M);  // 法向量（复数编码）
        
        Halfedge h = sharedHalfedge(gamma.start, gamma.end, M);
        if (h.isValid()) {
            // 曲线沿边：仅贡献给该边
            X0[h.edge] += len * n;
        } else {
            // 曲线穿面：贡献给所在面的三条边（Algorithm 11, Eq. 11）
            Face f = sharedFace(gamma.start, gamma.end, M);
            BaryPoint mid = midpoint(gamma);
            for (Edge e : f.edges) {
                double phi_val = crBasisValue(e, mid, f);  // CR 基函数在中点值
                X0[e] += (len / area(f)) * n * phi_val;
            }
        }
    }
    return X0;
}

// Algorithm 2 (Paper Equation 12): 向量热扩散主求解
Vector<complex<double>> solveVectorHeatFlow(
    const Vector<complex<double>>& X0,
    SimplicialLDLT<...>& precomputed_solver   // 复用预分解器
) {
    // 单次前代/回代：O(n) 时间
    return precomputed_solver.solve(X0);  // 解: X_t ∈ C^{|E|}
}

// ---------------------------------------------------------------------------
// STEP II: 归一化（逐元素操作，完全可并行）
// ---------------------------------------------------------------------------

// Algorithm 3 (Paper Section 3.1): 面内平均 + 归一化
MatrixXd normalizeToFaces(const Mesh& M, const Vector<complex<double>>& X_t) {
    MatrixXd Y(M.F, 3);  // |F| x 3 实数矩阵
    
    for (Face f : M.faces) {
        Vector3d avg = Vector3d::Zero();
        for (Edge e : f.edges) {
            // 将复数 X_t[e] 解码为面 f 上的 3D 向量
            Vector3d tangent = edgeDirection(e, f);       // 沿边方向
            Vector3d normal = perpToFace(tangent, f);      // 垂直于边（在切平面内）
            Vector3d X_3d = X_t[e].real() * tangent + X_t[e].imag() * normal;
            avg += X_3d;
        }
        avg /= 3.0;
        Y.row(f.index) = avg.normalized();  // ||Y|| = 1，即近似距离梯度
    }
    return Y;
}

// ---------------------------------------------------------------------------
// STEP III: Poisson 求解（RUNTIME，复用预分解器）
// ---------------------------------------------------------------------------

// Algorithm 8 (Paper Section 5.5): 离散散度
Vector<double> computeDivergence(const Mesh& M, const MatrixXd& Y) {
    Vector<double> b(M.V);
    b.setZero();
    
    for (Vertex v : M.vertices) {
        for (Face f : v.faces) {
            Halfedge h_ij = halfedgeFrom(v, f);
            Halfedge h_ki = h_ij.prev();
            
            // 公式: 0.5 * (cot(θ_k) * e_ij + cot(θ_j) * e_ki) · Y_f
            double cot_k = cot(angle_opposite(h_ij, f));
            double cot_j = cot(angle_opposite(h_ki, f));
            Vector3d e_ij = edgeVector(h_ij);
            Vector3d e_ki = edgeVector(h_ki);
            
            b[v] += 0.5 * (cot_k * e_ij + cot_j * e_ki).dot(Y.row(f.index));
        }
    }
    return b;
}

// Algorithm 4 (Paper Equation 13): Poisson 主求解
Vector<double> solvePoisson(
    const Vector<double>& b,
    SimplicialLDLT<SparseMatrix<double>>& precomputed_solver
) {
    // 单次前代/回代：O(n) 时间
    Vector<double> phi = precomputed_solver.solve(b);
    
    // 处理零空间：将源曲线上的平均值归零（Algorithm 13）
    phi = shiftZeroLevelset(phi, Omega, M);
    return phi;  // 解: φ ∈ R^{|V|}
}

// ---------------------------------------------------------------------------
// 主入口（Algorithm 1）
// ---------------------------------------------------------------------------
Vector<double> computeSignedDistance(
    const Mesh& M, const Curves& Omega, double t,
    const SimplicialLDLT<...>& heat_solver,    // 预分解的 (M + t*L_∇)
    const SimplicialLDLT<...>& poisson_solver   // 预分解的 C
) {
    // Step I
    Vector<complex<double>> X0 = buildSourceTerm(M, Omega);
    Vector<complex<double>> X_t = heat_solver.solve(X0);
    
    // Step II
    MatrixXd Y_t = normalizeToFaces(M, X_t);
    
    // Step III
    Vector<double> b = computeDivergence(M, Y_t);
    Vector<double> phi = poisson_solver.solve(b);
    phi = shiftZeroLevelset(phi, Omega, M);
    
    return phi;  // 广义 SDF，存储在每个顶点上
}
```

</details>

## References

### Paper & Talk

1. Nicole Feng, Keenan Crane. [A Heat Method for Generalized Signed Distance](https://nzfeng.github.io/research/SignedHeatMethod/SignedDistance.pdf). ACM Transactions on Graphics, 43(4), Article 92, 2024. [项目主页与 SIGGRAPH 演讲](https://nzfeng.github.io/research/SignedHeatMethod/) · [演讲幻灯片](https://nzfeng.github.io/research/SignedHeatMethod/SIGGRAPHSlidesReducedSize.pdf)。
2. Keenan Crane, Clarisse Weischedel, Max Wardetzky. [Geodesics in Heat](https://ddg.math.uni-goettingen.de/pub/GeodesicsInHeat.pdf). 2013. [项目主页](https://www.cs.cmu.edu/~kmcrane/Projects/HeatMethod/index.html)。
3. Pedro F. Felzenszwalb, Daniel P. Huttenlocher. [Distance Transforms of Sampled Functions](https://www.cs.cornell.edu/people/dph/papers/dt.pdf). 2012.

### Other Posts

- [geometry-central：Signed Heat Method](https://geometry-central.net/surface/algorithms/signed_heat_method/)：曲面域 API 与使用说明。
- [Signed Heat 3D 文档](https://nzfeng.github.io/signed-heat-docs/)：三维体积域实现与求解选项。
- [曲面交互程序](https://github.com/nzfeng/signed-heat-demo)与[体积交互程序](https://github.com/nzfeng/signed-heat-demo-3d)：2024 年论文对应的 C++ 演示，需下载运行。
- [Heat Method 浏览器演示](https://geometrycollective.github.io/geometry-processing-js/projects/geodesic-distance/index.html)：计算曲面测地距离；点击添加源点，Shift + 点击移除源点。该演示对应原始 Heat Method，不包含本文的三维有符号距离烘焙。
- [SDF-Generator](https://github.com/kiiye9697/SDF-Generator)：本文工具源码、构建入口与实验脚本。
