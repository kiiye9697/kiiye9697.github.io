---
title: "Signed Heat Method：从法向扩散到网格 SDF 烘焙"
course: "SDF 研究笔记"
source: "https://github.com/kiiye9697/SDF-Generator"
order: 23
---

SDF 给空间中的每个位置存一个数：绝对值表示到表面的距离，正负号区分两侧。闭合网格的内外比较明确；模型有缺口、自相交，或者只有一组带法线的点时，符号就需要额外约定。

Feng 与 Crane 的 [A Heat Method for Generalized Signed Distance](https://nzfeng.github.io/research/SignedHeatMethod/)（SIGGRAPH 2024）从法向量出发，用扩散得到方向场，再积分成距离。本文先解释算法，再说明我在 [SDF Generator](https://github.com/kiiye9697/SDF-Generator) 中如何把它接到网格烘焙、预览和体积纹理导出。

## 算法：先求方向，再恢复距离

设想在表面附近放一些箭头，每支箭头沿着输入法线。扩散将这些方向传到周围；归一化保留方向、去掉长度；最后求一个标量场，让它的梯度尽量贴近这些箭头。

```text
有向曲线、曲面或带法线点云
  → 扩散法向量
  → 归一化为单位方向场
  → 用 Poisson 方程拟合标量场
  → 处理零空间与等值面约束
  → 广义有符号距离
```

这给破损几何提供了一种连续的距离定义。输出近似的是算法隐式补全后的形状，法线方向、扩散尺度和约束都会影响它。开曲面的两侧也能得到符号，但这种符号不能直接解释成一个原本就存在的封闭实体的内外。

### 曲面距离与体积距离要分开

曲面域计算的是沿表面到曲线或点集的距离，常用 `geometry-central::surface::SignedHeatSolver`。这里需要在相邻三角形的切空间之间传递方向。

网格 SDF 烘焙计算的是三维空间到输入表面的距离，输出规则体素网格。本工具包装 `signed-heat-3d::SignedHeatGridSolver`。两条路线都包含扩散、归一化和积分，数据结构与离散算子各不相同。下文的三维烘焙讨论体积域。

### 第一步：扩散法向量

在曲面域，常见离散形式是：

$$(M + t L_\nabla)X = X_0$$

$X_0$ 存源曲线的有向信息；$M$ 是质量矩阵；$L_\nabla$ 是处理方向传递的联络拉普拉斯；$t$ 控制扩散范围。曲面上的向量属于不同切平面，不能直接按全局坐标相加，平行传输负责把它们转到可比较的坐标系。

Crouzeix–Raviart（CR）离散以边为自由度。二维切向量可以用复数表示，复数旋转对应局部坐标系之间的方向转换。这是曲面实现的选择，不是三维体素烘焙必须使用的表示。

体积域采用源几何对空间节点的 Yukawa 场卷积来计算方向场。源法线和采样权重参与累加；这一步也是工具中 GPU 卷积加速的位置。

### 第二步：归一化

将扩散后的向量除以它的模长，得到单位方向场 $Y$。距离函数在远离奇异点处通常满足 $\|\nabla\phi\|\approx1$，因此我们用 $Y$ 作为待拟合的梯度方向。

向量接近零时必须处理数值退化，不能无条件除以长度。扩散很弱的远场区域也需要单独检查。

### 第三步：积分成距离

求解下面的最小二乘问题：

$$\min_\phi \int \|\nabla\phi-Y\|^2$$

它对应带边界条件的 Poisson 问题。离散矩阵的正负号取决于拉普拉斯的定义；选择求解器前，需要确认矩阵的对称性、边界条件和零空间。

整体加一个常数不会改变梯度，因此距离场还需要确定零点。将源几何上的平均值平移到零，只固定一个整体偏移；要求源上的每个约束值都为零，则是更强的条件。两者会给出不同的优化问题，不能因为最后做了 mean shift，就把 ZeroSet 约束视为冗余。

### 哪些计算可以复用

对于固定的曲面离散，几何、边长、扩散时间和约束结构都不变时，可以复用算子与分解。仅仅保持顶点、边、面的连接关系不变还不够：移动顶点或改变 $t$，通常也会改变矩阵。

预分解能减少后续求解的工作，但稀疏前代、回代的成本取决于分解后的非零项数量；不应统一写成严格的 $O(n)$。

## 2D 图像里的 EDT，与 SHM 有什么区别

二值图已经给出了前景和背景。分别计算到两类像素的距离再相减，就能得到有符号场。距离是到像素中心还是到连续边界，也需要在比较时统一。

| 方法 | 实际计算 | 本工具中的用途 |
| --- | --- | --- |
| 暴力 EDT | 每个像素检查候选特征点 | 小图正确性对照 |
| 可分离精确 EDT | 将多维距离变换拆成一维问题 | 精确欧氏距离参考 |
| 8SSEDT | 扫描传播最近特征点的偏移向量 | 快速的二维距离近似 |
| Signed Heat Method | 从法向信息拟合连续距离场 | 研究开口、缺损输入及等值面约束的影响 |

8SSEDT 的邻居扫描，与 Felzenszwalb–Huttenlocher 的抛物线下包络算法是不同方法。后者支持对采样函数做线性时间的距离变换，不能当作 8SSEDT 的原始论文。对于 $n\times n$ 图像，按像素数线性的算法写作 $O(n^2)$；这也不能直接换算成固定的“快一百万倍”。

图像 EDT 可以推广到三维规则网格。它不负责从一张有缺口的三角网格判断内外；这个问题与距离变换本身要分开。JFA 同样是传播距离候选的近似方法，符号需要由输入或额外的分类步骤提供。

选方法时先看输入：已有二值掩码时，精确 EDT 很直接；对带方向的曲线、曲面或点云，需要研究它们在空间中定义怎样的距离，SHM 才是这里关注的路线。

## 本工具：网格到体积纹理

[下载 Windows x64 工具（1.0.3，ZIP）](https://oss.kiiye9697.cn/portfolio/sdf/41c818eccd3e316f/SDFGenerator-1.0.3-win64.zip)，解压后运行 `SDF Generator.exe`。

`SignedHeatSDFBaker/` 是 C++ 桌面工具，`paper_industry/` 保留 Python 算法实验。桌面工具通过后台进程调用三维后端，让界面在烘焙时继续响应。

```text
加载 OBJ / PLY / OFF / STL / PC
  → 检查几何、法线和烘焙参数
  → SHM 或三角距离参考后端
  → float32 规则体积 + JSON 元数据
  → 零等值面、体积和切片预览
  → DDS / KTX 体积纹理
```

### 两个三维后端

SHM 后端调用 `nzfeng/signed-heat-3d`。网格输入使用面片法向信息；点云需要法线，缺失时可启用 kNN-PCA 估计。估计后的法线还需要定向，当前质心启发式对凹形或多个部件的输入并不保证正确。

三角距离参考后端计算最近三角形距离，再用射线交点奇偶判断内外。它适合闭合网格上的对照，破损网格的符号需要谨慎解释。两个后端输出相同布局的体积，便于比较距离值和零等值面。

### 卷积与积分的实现取舍

Yukawa 卷积使用空间分桶，只累加截断范围内的源，并支持 Vulkan compute 与 CPU 回退。指数衰减可以帮助选择截断范围，但省略远处源仍然是近似；Kahan 求和减少浮点累加误差，也不保证 float32 与 double 逐位一致。

工具默认用 CG 求解无约束 Poisson 积分，再平移源上的均值；另有用于粗略预览的贪心积分。它们与保留完整 ZeroSet 约束的 KKT 求解不同。旧版本记录过 $64^3$ 的 KKT 路径超过 120 秒、CG 路径约 1.3 秒，但缺少完整测试环境，这组数字仅保留为早期实现记录，不能说明两个解在精度上等价。

### 实际切片：同一个球体的两种距离场

下面两组体积都由 960 个三角形的球体烘焙得到，原生分辨率为 $32^3$。图中在相同的空间坐标采样 $z=0$ 切片，线性插值到同一显示网格；黑线是各自的零等值线，颜色表示带符号距离。

![三角距离参考、SHM 与二者的绝对差值](https://oss.kiiye9697.cn/portfolio/sdf/b15bfa165c5a8592/sdf-slice-comparison.webp)

SHM 使用默认 CG 积分与扩散系数 1，卷积强制走 CPU。两者都恢复出了球体的内负外正结构，零等值线和距离值仍有偏差，右图显示差异的位置。这组图用于检查当前实现，不将无约束 SHM 与三角距离当成等价结果。

### 这次优化了哪里

三角距离参考后端原本只对最近面查询使用 BVH；判断内外时，每个体素仍检查全部三角形。现在射线交点查询也复用同一棵 BVH，只进入与射线相交的节点，并在线程内复用交点数组。

在 Ryzen 9 9950X、Windows x64、VS2022 Release 下，对 960 面球体烘焙 $64^3$，交替运行两条路径各三次，烘焙内核耗时中位数为：

| 符号查询 | 中位耗时 |
| --- | ---: |
| 逐三角形检查 | 135.46 ms |
| BVH 射线查询 | 21.97 ms |

这组样例约快 6.16 倍，三轮导出的体素逐字节一致。计时不包含文件加载和导出；加速针对三角距离参考后端，SHM 的求解器保持原样。复现脚本为 `SignedHeatSDFBaker/tools/verify_mesh_backend.py`，其中 `--brute-force-sign` 保留原查询作为对照。

工具同时补上了分辨率与扩散参数检查、Windows 路径的 JSON 转义和导出失败返回值。界面显示体素数与 float32 输出容量，只在收到后端阶段信息后更新进度；无效于当前算法的平滑与扩散控件按需隐藏。

### 分辨率和导出格式怎么选

先用 $32^3$ 或 $64^3$ 查看形状、符号和切片。确认无误后再增加分辨率。每个轴翻倍，体素数会变成八倍；仅 float32 输出体积，$128^3$ 就需要 8 MiB，$512^3$ 需要 512 MiB，求解器和预览还会另占内存。

| 格式 | 每体素大小 | 使用时要保留的信息 |
| --- | --- | --- |
| R32_FLOAT | 4 字节 | 距离单位与包围盒 |
| R16_FLOAT | 2 字节 | 距离单位、半精度量化范围 |
| R8_UNORM | 1 字节 | `spread`，用于将 0～1 还原成有符号距离 |

体积按 X 最快、再 Y、再 Z 排列。JSON 保存分辨率、包围盒、数值范围与编码信息。mip 由距离值平均降采样得到，适合 LOD 和预览，不能当成重新求解得到的精确粗层 SDF。DDS/KTX 是输出容器，在目标引擎中仍需对应的体积纹理导入和采样设置。

## 源码阅读与伪代码

| 入口 | 负责的工作 |
| --- | --- |
| `src/app/gui_main.cpp` | 参数、后台任务、预览与取消 |
| `src/app/sh3d_backend.cpp` | SHM 三维输入、求解和导出 |
| `src/app/fast_sdf_backend.cpp` | 三角距离与射线符号参考 |
| `src/gpu/` | Yukawa 卷积的 CPU / Vulkan 路径 |
| `src/io/volume_texture.h` | DDS / KTX 编码与 mip |

<details>
<summary>曲面域的步骤示意：原有 C++ 伪代码</summary>

以下代码用于对照源项、扩散、归一化和积分的关系，不是可直接编译的实现。它省略了边界条件、约束装配和求解器失败处理；其中“网格拓扑不变即可复用”和“前代回代为 O(n)”等注释，应以上文的适用条件为准。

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

## 参考

- Feng 与 Crane，2024：[论文](https://nzfeng.github.io/research/SignedHeatMethod/SignedDistance.pdf)、[项目与演讲](https://nzfeng.github.io/research/SignedHeatMethod/)、[补充伪代码与实现入口](https://nzfeng.github.io/research/SignedHeatMethod/)。
- [geometry-central 曲面域 API](https://geometry-central.net/surface/algorithms/signed_heat_method/)，以及作者的 [曲面 demo](https://github.com/nzfeng/signed-heat-demo)、[体积 demo](https://github.com/nzfeng/signed-heat-demo-3d) 和 [三维文档](https://nzfeng.github.io/signed-heat-docs/)。
- Crane、Weischedel 与 Wardetzky，2013：[Geodesics in Heat](https://ddg.math.uni-goettingen.de/pub/GeodesicsInHeat.pdf)。
- Felzenszwalb 与 Huttenlocher，2012：[Distance Transforms of Sampled Functions](https://www.cs.cornell.edu/people/dph/papers/dt.pdf)。
- [本项目源码与烘焙工具](https://github.com/kiiye9697/SDF-Generator)。
