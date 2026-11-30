---
title: "Signed Heat Method：把网格烘焙成距离场"
course: "SDF 研究笔记"
source: "https://github.com/kiiye9697/SDF-Generator"
project: "sdf-baker"
order: 23
---

我用 Signed Heat Method 做了一个网格 SDF 烘焙工具。导入模型或带法线的点云后，可以查看距离切片和零等值面，再导出体积纹理。

SDF 记录的是“离表面有多远”，用正负号区分内外。模型闭合时，这件事比较好办；有洞、自相交，或者只剩下一堆点时，内外就没那么明确了。[Feng 与 Crane 的论文](https://nzfeng.github.io/research/SignedHeatMethod/)（SIGGRAPH 2024）提供了一种处理办法：把输入法线扩散到周围，用这些方向恢复距离场。

## 先在线试一试

[打开 Heat Method 交互演示](https://geometrycollective.github.io/geometry-processing-js/projects/geodesic-distance/index.html)。这是 [Crane 的项目主页](https://www.cs.cmu.edu/~kmcrane/Projects/HeatMethod/index.html)推荐的浏览器版本：在兔子模型上点一下，能看到从该点向外变化的距离等值线；按住 Shift 点击可以移除源点。

这个演示计算沿曲面的距离，适合先理解 Heat Method。本文的 Signed Heat Method 进一步使用法向信息，工具输出的是三维距离体积。2024 年论文对应的交互程序见作者的 [曲面 demo](https://github.com/nzfeng/signed-heat-demo)和 [体积 demo](https://github.com/nzfeng/signed-heat-demo-3d)，这两个需要下载运行。

## 先求方向，再求距离

从输入表面的法线开始，把方向信息扩散到附近。扩散后的向量长短不一，先将长度统一为 1，再求一个距离场，让它的梯度尽量沿着这些方向。

```text
有向曲线、曲面或带法线点云
  → 扩散法向量
  → 归一化为单位方向场
  → 用 Poisson 方程拟合标量场
  → 处理零空间与等值面约束
  → 广义有符号距离
```

模型有缺口时，周围的方向信息会一起影响缺口附近的结果，所以得到的形状取决于输入法线、扩散范围和约束。对于开曲面，正负值表示算法划分的两侧。

### 这里计算的是哪一种距离

曲面域计算的是沿表面到曲线或点集的距离，常用 `geometry-central::surface::SignedHeatSolver`。这里需要在相邻三角形的切空间之间传递方向。

网格 SDF 烘焙计算的是三维空间到输入表面的距离，输出规则体素网格。工具使用 `signed-heat-3d` 中的 `SignedHeatGridSolver`。后面展示的网格烘焙都属于这一种。

### 第一步：扩散法向量

在曲面域，常见离散形式是：

$$(M + t L_\nabla)X = X_0$$

$X_0$ 存源曲线的有向信息；$M$ 是质量矩阵；$L_\nabla$ 是处理方向传递的联络拉普拉斯；$t$ 控制扩散范围。曲面上的向量属于不同切平面，不能直接按全局坐标相加，平行传输负责把它们转到可比较的坐标系。

Crouzeix–Raviart（CR）离散以边为自由度。二维切向量可以用复数表示，复数旋转对应局部坐标系之间的方向转换。三维体素实现使用另一套离散方式。

体积域采用源几何对空间节点的 Yukawa 场卷积来计算方向场。源法线和采样权重参与累加；这一步也是工具中 GPU 卷积加速的位置。

### 第二步：归一化

将扩散后的向量除以它的模长，得到单位方向场 $Y$。距离函数在远离奇异点处通常满足 $\|\nabla\phi\|\approx1$，因此我们用 $Y$ 作为待拟合的梯度方向。

实现时要检查接近零的向量，否则归一化会除以零。远离输入的地方，扩散场可能很弱，尤其需要注意。

### 第三步：积分成距离

求解下面的最小二乘问题：

$$\min_\phi \int \|\nabla\phi-Y\|^2$$

它对应带边界条件的 Poisson 问题。离散矩阵的正负号取决于拉普拉斯的定义；选择求解器前，需要确认矩阵的对称性、边界条件和零空间。

积分还没有确定“哪里算零”。mean shift 会把源几何上的平均值平移到零；ZeroSet 则要求指定的源约束逐个满足零值。两种做法解的是不同问题，零等值面也可能不同。

### 哪些计算可以复用

几何、扩散时间和约束结构不变时，可以复用算子和分解。如果移动顶点或调整 $t$，就需要检查哪些矩阵要重新构建。

后续求解可以省掉分解这一步。前代和回代还要遍历分解后的非零项，具体成本取决于矩阵结构。

## 2D 图像里的 EDT，与 SHM 有什么区别

二值图已经给出了前景和背景。分别计算到两类像素的距离再相减，就能得到有符号场。距离是到像素中心还是到连续边界，也需要在比较时统一。

| 方法 | 实际计算 | 本工具中的用途 |
| --- | --- | --- |
| 暴力 EDT | 每个像素检查候选特征点 | 小图正确性对照 |
| 可分离精确 EDT | 将多维距离变换拆成一维问题 | 精确欧氏距离参考 |
| 8SSEDT | 扫描传播最近特征点的偏移向量 | 快速的二维距离近似 |
| Signed Heat Method | 从法向信息拟合连续距离场 | 研究开口、缺损输入及等值面约束的影响 |

8SSEDT 用邻居扫描传播偏移向量；Felzenszwalb–Huttenlocher 算法用抛物线下包络求距离变换。这是两种算法。对于 $n\times n$ 图像，按像素数线性的计算量写作 $O(n^2)$。

已有二值掩码时，我会先用精确 EDT 做对照。网格输入还需要判断内外，这一步可以采用射线或其他分类方法。SHM 则从带方向的几何直接拟合距离场；对有缺口的输入，我更关心它最后补成了什么形状，所以工具里保留了切片和零等值面预览。

## 烘焙工具怎么做

[下载 Windows x64 工具（1.0.3，ZIP）](https://oss.kiiye9697.cn/portfolio/sdf/41c818eccd3e316f/SDFGenerator-1.0.3-win64.zip)，解压后运行 `SDF Generator.exe`。

C++ 桌面程序放在 `SignedHeatSDFBaker/`，Python 实验放在 `paper_industry/`。烘焙交给后台进程，界面负责显示进度、预览结果和取消任务。

```text
加载 OBJ / PLY / OFF / STL / PC
  → 检查几何、法线和烘焙参数
  → SHM 或三角距离参考后端
  → float32 规则体积 + JSON 元数据
  → 零等值面、体积和切片预览
  → DDS / KTX 体积纹理
```

### 两个三维后端

SHM 后端调用 `nzfeng/signed-heat-3d`。网格输入使用面片法向信息；点云需要法线，缺失时可启用 kNN-PCA 估计。估计后还要统一法线方向。目前按质心决定朝向，凹形和多个部件的模型需要检查结果。

三角距离参考后端计算最近三角形距离，再用射线交点奇偶判断内外。它适合闭合网格上的对照，破损网格的符号需要谨慎解释。两个后端输出相同布局的体积，便于比较距离值和零等值面。

### 卷积与积分

Yukawa 卷积先把源分桶，查询时只累加截断范围内的源。它可以使用 Vulkan compute，GPU 路径不可用时转到 CPU。截断会省略远处贡献；Kahan 求和用来减轻浮点累加误差。

默认积分使用 CG 求解无约束 Poisson 问题，然后平移源上的均值。需要快速看形状时，也可以选择贪心积分。ZeroSet 约束的 KKT 路径是另一种求解方式；下面用实际切片检查当前 CG 路径的结果。

### 用球体检查结果

下面两组体积都由 960 个三角形的球体烘焙得到，原生分辨率为 $32^3$。图中在相同的空间坐标采样 $z=0$ 切片，线性插值到同一显示网格；黑线是各自的零等值线，颜色表示带符号距离。

![三角距离参考、SHM 与二者的绝对差值](https://oss.kiiye9697.cn/portfolio/sdf/b15bfa165c5a8592/sdf-slice-comparison.webp)

这次 SHM 使用 CG 积分、扩散系数 1，卷积在 CPU 上运行。球体内部为负、外部为正，两种结果的零等值线有一些偏移。右边的差值图能看出偏差集中在哪里。

### 加速参考后端的内外判断

三角距离参考后端原本只对最近面查询使用 BVH；判断内外时，每个体素仍检查全部三角形。现在射线交点查询也复用同一棵 BVH，只进入与射线相交的节点，并在线程内复用交点数组。

在 Ryzen 9 9950X、Windows x64、VS2022 Release 下，对 960 面球体烘焙 $64^3$，交替运行两条路径各三次，烘焙内核耗时中位数为：

| 符号查询 | 中位耗时 |
| --- | ---: |
| 逐三角形检查 | 135.46 ms |
| BVH 射线查询 | 21.97 ms |

这组样例约快 6.16 倍，三轮导出的体素逐字节一致。这里只计三角距离参考后端的烘焙内核，文件加载和导出另计。SHM 的求解器保持原样。复现脚本为 `SignedHeatSDFBaker/tools/verify_mesh_backend.py`，其中 `--brute-force-sign` 保留原查询作为对照。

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
<summary>展开曲面域伪代码</summary>

这段伪代码展示曲面域的数据流，省略了边界条件和约束装配。算子复用的条件与求解成本见上文；工具的实际实现请看源码。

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
